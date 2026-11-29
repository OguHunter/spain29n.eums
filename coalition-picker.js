const pollBaseRows = CO.rows.map(r => [...r]);
const coalitionPolls = [{ name: 'ElectoPromedio', media: 'Electomanía', date: '23 Nov', group: 'Averages', source: CO.source, note: 'Original V17 baseline. Separate UPN allocation retained.', data: Object.fromEntries(pollBaseRows.map(r => [r[0], [r[2], [r[1]]]])) }, ...window.COALITION_POLLS];
let pollChoice = 0, pollCompare = false;
const customPolls = new Map();
const extraCustomParties = new Map();
let otherMenuOpen = false;
const chosenPoll = () => coalitionPolls[pollChoice];
const histBias = d => {
    const aliases = { 'ElectoPanel': 'EM-Analytics', '40dB — final wave': '40dB', 'GESOP — Prensa Ibérica': 'GESOP', 'GESOP — Adelaide Review': 'GESOP' };
    const n = (aliases[d.name] || d.name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const r = window.POLL_DATA.rows.find(x => x.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '') === n);
    return r?.final23 != null ? r.final23 - window.POLL_DATA.actual23 : null;
};
const pollGap = d => d.data.PP?.[0] != null && d.data.PSOE?.[0] != null ? d.data.PP[0] - d.data.PSOE[0] : null;
const rightShare = d => d.data.PP?.[0] != null && d.data.Vox?.[0] != null ? d.data.PP[0] + d.data.Vox[0] : null;
function orderedPolls() {
    return coalitionPolls.map((d, i) => ({ d, i })).sort((a, b) => {
        const g = x => x.group === 'Averages' ? 0 : 1;
        return g(a.d) - g(b.d) || (g(a.d) === 0 ? a.i - b.i : (rightShare(b.d) ?? -1) - (rightShare(a.d) ?? -1) || a.d.name.localeCompare(b.d.name));
    });
}
function pollEntries(d) {
    return pollBaseRows.map(r => {
        let x = d.data[r[0]];
        return { id: r[0], v: x?.[0] ?? null, s: x?.[1] ?? null };
    });
}
function pollAllocation(d) {
    let list = pollEntries(d), m = {};
    for (let x of list) {
        m[x.id] = x.s ? (d.central?.[x.id] ?? Math.round((x.s[0] + x.s.at(-1)) / 2)) : 0;
    }
    let total = sum(Object.values(m));
    if (list.some(x => x.s?.length > 1)) {
        let flexible = list.filter(x => x.s?.length > 1 && d.central?.[x.id] == null);
        while (total > 350) {
            let x = flexible.find(x => m[x.id] > x.s[0]);
            if (!x)
                break;
            m[x.id]--;
            total--;
        }
        while (total < 350 && list.filter(x => !x.s && x.id !== 'Other' && x.id !== 'UPN').length === 0) {
            let x = flexible.find(x => m[x.id] < x.s.at(-1));
            if (!x)
                break;
            m[x.id]++;
            total++;
        }
    }
    return m;
}
function loadCoalPoll() {
    let d = chosenPoll(), m = pollAllocation(d);
    coal.rows = pollBaseRows.map(r => {
        let x = d.data[r[0]];
        let label = r[3];
        if (pollChoice !== 0 && r[0] === 'PP' && ['DatosRTVE average', 'El País average', '40dB', '40dB — final wave'].includes(d.name))
            label = 'PP–UPN';
        if (d.name === 'El País average' && r[0] === 'FA')
            label = 'Frentes (combined)';
        if (pollChoice !== 0 && r[0] === 'Other')
            label = 'Other / unreported';
        return [r[0], m[r[0]], x?.[0] ?? 0, label, r[4]];
    });
    coal.custom = false;
    coal.edit = false;
    otherMenuOpen = false;
    coal.selected = new Set([...coal.selected].filter(k => coal.rows.some(r => r[0] === k)));
}
const customCatalog = () => {
    const m = new Map(pollBaseRows.filter(r => r[0] !== 'Other').map(r => [r[0], [r[0], 0, 0, r[3], r[4]]]));
    for (const p of window.PARLIAMENT_DATA.parties) {
        const k = p.eu || p.id;
        if (!m.has(k))
            m.set(k, [k, 0, 0, p.name, p.logo]);
    }
    for (const [k, r] of extraCustomParties)
        m.set(k, r);
    return [...m.values()];
};
function startCustomPoll() {
    let draft = customPolls.get(pollChoice);
    if (!draft) {
        const d = chosenPoll();
        draft = coal.rows.filter(r => r[0] === 'Other' || d.data[r[0]]?.[0] != null || d.data[r[0]]?.[1] != null).map(r => [...r]);
        customPolls.set(pollChoice, draft);
    }
    coal.rows = draft;
    coal.custom = true;
    coal.edit = true;
    coal.selected = new Set([...coal.selected].filter(k => draft.some(r => r[0] === k)));
}
function openCustomPoll(i) {
    pollChoice = i;
    loadCoalPoll();
    startCustomPoll();
    coal.edit = false;
}
function availableParties() {
    const d = chosenPoll();
    return customCatalog().filter(r => coal.custom ? !coal.rows.some(x => x[0] === r[0]) : d.data[r[0]]?.[0] == null && d.data[r[0]]?.[1] == null).sort((a, b) => a[3].localeCompare(b[3]));
}
function otherPartyMenu() {
    let list = availableParties();
    return `<div class="other-party-menu" ${otherMenuOpen ? '' : 'hidden'}><label for="coal-add-party">Add a party</label><select id="coal-add-party"><option value="">Choose a party…</option>${list.map(r => `<option value="${E(r[0])}">${E(r[3])}</option>`).join('')}<option value="__new__">+ Another party…</option></select><div class="custom-party-name" hidden><input type="text" id="coal-new-party" placeholder="Party name or abbreviation" maxlength="70" aria-label="New party name"><button type="button" id="coal-add-new-party">Add</button></div><small>${list.length ? 'New parties start at 0 seats and 0%; adjust the figures yourself.' : 'All catalogue parties are included; you can still add another party.'}</small><button type="button" id="coal-select-other">${coal.selected.has('Other') ? 'Deselect' : 'Select'} Other votes</button></div>`;
}
function patchCustomControls() {
    for (const b of app.querySelectorAll('.party-select')) {
        const r = coal.rows[+b.dataset.coalParty], tile = b.closest('.party-tile');
        if (r[0] === 'Other') {
            b.setAttribute('aria-expanded', String(otherMenuOpen));
            b.setAttribute('aria-label', 'Other votes – add parties');
            b.querySelector('.party-check').textContent = otherMenuOpen ? '▴' : '▾';
            if (!tile.querySelector('.other-party-menu'))
                tile.insertAdjacentHTML('beforeend', otherPartyMenu());
        }
        else if (coal.custom && coal.edit && !tile.querySelector('.remove-custom-party')) {
            tile.insertAdjacentHTML('beforeend', `<button type="button" class="remove-custom-party" data-remove-custom="${E(r[0])}" title="Move figures to Other and remove">Remove ×</button>`);
        }
    }
}
function addCustomParty(k) {
    const r = customCatalog().find(r => r[0] === k);
    if (!r)
        return;
    if (!coal.custom)
        startCustomPoll();
    if (coal.rows.some(x => x[0] === k))
        return;
    coal.edit = true;
    const i = coal.rows.findIndex(x => x[0] === 'Other');
    coal.rows.splice(i < 0 ? coal.rows.length : i, 0, [...r]);
    otherMenuOpen = false;
    redraw(coalitionPage);
    app.querySelector(`[data-coal-edit="${coal.rows.findIndex(x => x[0] === k)}"][data-field="1"]`)?.focus({ preventScroll: true });
}
function removeCustomParty(k) {
    if (!coal.custom || !coal.edit || k === 'Other')
        return;
    let i = coal.rows.findIndex(r => r[0] === k), other = coal.rows.find(r => r[0] === 'Other');
    if (i < 0 || !other)
        return;
    const r = coal.rows[i];
    other[1] += r[1];
    other[2] = Math.round((other[2] + r[2]) * 10) / 10;
    coal.rows.splice(i, 1);
    coal.selected.delete(k);
    redraw(coalitionPage);
}
function pollValue(k, f) {
    if (coal.custom)
        return null;
    let x = chosenPoll().data[k];
    return f === 1 ? x?.[1] ?? null : x?.[0] ?? null;
}
function valueText(k, f) {
    let p = coal.rows.find(r => r[0] === k);
    if (coal.custom)
        return f === 1 ? String(p[1]) : fmt(p[2]) + '%';
    let v = pollValue(k, f);
    return v === null ? '—' : f === 1 ? v.length > 1 ? v[0] + '–' + v.at(-1) : String(v[0]) : fmt(v) + '%';
}
function pollBounds(d, ids, f) {
    let a = pollEntries(d);
    for (const k of ids)
        if (!a.some(x => x.id === k))
            a.push({ id: k, v: null, s: null });
    let sel = a.filter(x => ids.has(x.id)), vals = sel.map(x => f === 1 ? x.s : x.v), missing = vals.some(v => v == null);
    let lo = sum(vals.map(v => v == null ? 0 : f === 1 ? v[0] : v)), hi = sum(vals.map(v => v == null ? 0 : f === 1 ? v.at(-1) : v));
    let totalLo = sum(a.map(x => f === 1 ? (x.s?.[0] ?? 0) : (x.v ?? 0))), cap = f === 1 ? 350 : 100;
    let otherLo = totalLo - lo;
    if (totalLo > cap + (f === 1 ? 0 : .1))
        return { label: 'Check totals', verdict: 'Published totals inconsistent', pass: false };
    if (missing)
        hi = cap - otherLo;
    else
        hi = Math.min(hi, cap - otherLo);
    if (f === 1 && sel.some(x => x.s?.length > 1)) {
        let unselected = a.filter(x => !ids.has(x.id));
        if (unselected.every(x => x.s))
            lo = Math.max(lo, cap - sum(unselected.map(x => x.s.at(-1))));
    }
    let form = v => f === 1 ? String(v) : fmt(v) + '%';
    let label = !sel.length ? form(0) : Math.abs(lo - hi) < .00001 ? form(lo) : missing ? (lo > 0 ? '≥ ' + form(lo) : '—') : form(lo) + '–' + form(hi);
    let pass = f === 1 ? lo >= 176 : lo > 50 + 1e-8, fail = f === 1 ? hi < 176 : hi <= 50 + 1e-8;
    return { label, verdict: pass ? 'Majority in reported figures' : fail ? 'Below majority' : missing ? 'Incomplete data' : 'Range crosses majority', pass, lo, hi, missing };
}
function pickerHTML() {
    let d = chosenPoll(), ordered = orderedPolls();
    return `<div class="poll-picker"><div class="poll-picker-top"><label>Polling source<select id="coal-poll-select">${['Averages', 'Individual polls'].map(g => `<optgroup label="${g}">${ordered.filter(x => g === 'Averages' ? x.d.group === 'Averages' : x.d.group !== 'Averages').map(({ d, i }) => `<option value="${i}" ${i === pollChoice && !coal.custom ? 'selected' : ''}>${E(d.name)} · ${E(d.media)}${rightShare(d) != null ? ' · PP + Vox ' + rightShare(d).toFixed(1) + '%' : ''}${d.group === 'Later / unverified' ? ' · unverified' : ''}</option>`).join('')}</optgroup>`).join('')}${customPolls.size ? `<optgroup label="Your custom polls">${[...customPolls.keys()].map(i => `<option value="custom-${i}" ${coal.custom && i === pollChoice ? 'selected' : ''}>Custom poll · ${E(coalitionPolls[i].name)}</option>`).join('')}</optgroup>` : ''}</select></label><button id="coal-compare" aria-expanded="${pollCompare}">${pollCompare ? 'Hide comparison' : 'Compare all polls'}</button></div><div class="poll-picker-meta"><b>${coal.custom ? 'Custom poll · based on ' + E(d.name) : E(d.name)}</b> · ${E(d.date)}${d.sample ? ' · n=' + d.sample.toLocaleString('en-GB') : ''}${d.source ? ` · <a href="${E(d.source)}" target="_blank" rel="noopener">Source ↗</a>` : ''}<span>${coal.custom ? 'Your editable scenario, separate from the published poll. Missing figures start at zero; adjust seats and vote shares manually. Removing a party moves its figures into Other.' : E(d.note)}</span></div><small class="poll-picker-note">${coal.custom ? 'Custom figures are assumptions, not a published poll or an automatic seat projection.' : 'Individual polls ordered by combined PP + Vox vote share (highest first). Chart uses published points or illustrative midpoints; original ranges remain on party tiles. — = unavailable.'}</small></div>`;
}
function comparisonHTML() {
    if (!pollCompare)
        return '';
    let ids = coal.selected.size ? coal.selected : new Set(['PP', 'Vox']);
    return `<div class="card poll-comparison"><h2>Compare polling sources</h2><p class="sub">${coal.selected.size ? 'Selected parties: ' + E([...ids].join(' + ')) : 'Default comparison: PP + Vox'} · ranges are arithmetic bounds, not joint probabilities.</p><div class="poll-table-wrap"><table><thead><tr><th>Poll / commissioner</th><th>PP</th><th>PSOE</th><th>Vox</th><th>PP + Vox</th><th>Selected seats</th><th>Selected votes</th></tr></thead><tbody>${orderedPolls().map(({ d, i }) => {
        let gap = pollGap(d), s = pollBounds(d, ids, 1), v = pollBounds(d, ids, 2);
        return `<tr class="${i === pollChoice ? 'current-poll' : ''}"><td><button data-load-poll="${i}">${E(d.name)}</button><small>${E(d.media)} · ${E(d.date)}</small></td>${['PP', 'PSOE', 'Vox'].map(k => `<td>${d.data[k]?.[0] == null ? '—' : fmt(d.data[k][0]) + '%'}</td>`).join('')}<td>${rightShare(d) == null ? '—' : rightShare(d).toFixed(1) + '%'}</td><td>${E(s.label)}</td><td>${E(v.label)}</td></tr>`;
    }).join('')}</tbody></table></div></div>`;
}
const originalCoalPage = window.coalitionPage, originalCoalResult = window.coalResult;
window.coalitionPage = function () {
    originalCoalPage();
    let tools = app.querySelector('.coalition-tools');
    tools?.insertAdjacentHTML('afterbegin', pickerHTML());
    app.querySelector('.coalitionlayout')?.insertAdjacentHTML('afterend', comparisonHTML());
    patchCoalPoll();
};
function patchCoalPoll() {
    let d = chosenPoll(), seat = coal.measure === 'seats', f = seat ? 1 : 2;
    let src = app.querySelector('.coal-source');
    if (src)
        src.textContent = coal.custom ? 'Custom scenario' : d.name + ' · ' + d.date;
    let sub = app.querySelector('#coal-result .sub');
    if (sub)
        sub.textContent = coal.custom ? 'Custom scenario' : d.name + ' · ' + d.date;
    let link = app.querySelector('.coal-source-link');
    if (link)
        link.innerHTML = d.source ? `<a href="${E(d.source)}" target="_blank" rel="noopener">${E(d.name)} ↗</a>` : 'Supplied polling table';
    if (coal.custom && link)
        link.innerHTML = `Custom poll · original source: ${d.source ? `<a href="${E(d.source)}" target="_blank" rel="noopener">${E(d.name)} ↗</a>` : E(d.name)}`;
    patchCustomControls();
    if (coal.custom || pollChoice === 0)
        return;
    for (let b of app.querySelectorAll('.party-select')) {
        let p = coal.rows[+b.dataset.coalParty];
        b.querySelector('.party-main-value').textContent = valueText(p[0], f);
        b.querySelector('.party-sub').textContent = valueText(p[0], seat ? 2 : 1) + (seat ? ' vote' : ' seats');
        b.title = 'Published figures; — = unavailable';
    }
    let result = app.querySelector('#coal-result');
    if (!result)
        return;
    let s = pollBounds(d, coal.selected, 1), v = pollBounds(d, coal.selected, 2), m = seat ? s : v;
    let chart = result.querySelector('#hemicycle');
    let chartLabel = chart?.querySelector('text[font-size="12"][y="208"]');
    if (chartLabel)
        chartLabel.textContent = coal.selected.size ? 'Illustrated selected amount' : seat ? 'Illustrative / reported seats' : 'Reported vote shares';
    let big = result.querySelector('.coal-big strong');
    if (big)
        big.innerHTML = E(m.label) + `<span> / ${seat ? '350' : '100%'}</span>`;
    let verdict = result.querySelector('.coal-big .coal-verdict');
    if (verdict) {
        verdict.textContent = coal.selected.size ? m.verdict : 'Select parties';
        verdict.classList.toggle('pass', coal.selected.size > 0 && m.pass);
    }
    for (let row of result.querySelectorAll('.dual-row')) {
        let q = +row.dataset.dualField === 1 ? s : v;
        row.querySelector('.dual-label strong').textContent = q.label + (+row.dataset.dualField === 1 ? ' / 350' : '');
        let vd = row.querySelector('.dual-verdict');
        vd.textContent = coal.selected.size ? q.verdict : 'Select parties';
        vd.classList.toggle('pass', coal.selected.size > 0 && q.pass);
    }
    let detail = result.querySelector('.coal-detail');
    if (detail)
        detail.textContent = 'Chart: published points / illustrative midpoints' + '. Missing values are not zero; grey space is unallocated. Range sums are not joint probabilities.';
    for (let b of result.querySelectorAll('.selected-pill')) {
        let p = coal.rows[+b.dataset.coalParty];
        b.querySelector('b').textContent = valueText(p[0], f);
    }
}
window.coalResult = function () {
    originalCoalResult();
    patchCoalPoll();
    let old = app.querySelector('.poll-comparison');
    if (old)
        old.outerHTML = comparisonHTML();
};
app.addEventListener('change', e => {
    let t = e.target;
    if (t.id === 'coal-poll-select') {
        if (t.value.startsWith('custom-'))
            openCustomPoll(+t.value.slice(7));
        else {
            pollChoice = +t.value;
            loadCoalPoll();
        }
        redraw(coalitionPage);
    }
    else if (t.id === 'coal-add-party' && t.value) {
        if (t.value === '__new__') {
            let field = t.closest('.other-party-menu').querySelector('.custom-party-name');
            field.hidden = false;
            field.querySelector('input').focus();
        }
        else
            addCustomParty(t.value);
    }
});
app.addEventListener('click', e => {
    let b = e.target.closest('button');
    if (!b)
        return;
    if (b.classList.contains('party-select') && coal.rows[+b.dataset.coalParty]?.[0] === 'Other') {
        e.preventDefault();
        e.stopImmediatePropagation();
        otherMenuOpen = !otherMenuOpen;
        const menu = b.closest('.party-tile').querySelector('.other-party-menu');
        if (menu)
            menu.hidden = !otherMenuOpen;
        b.setAttribute('aria-expanded', String(otherMenuOpen));
        b.querySelector('.party-check').textContent = otherMenuOpen ? '▴' : '▾';
        if (otherMenuOpen)
            menu?.querySelector('select')?.focus({ preventScroll: true });
        return;
    }
    if (b.id === 'coal-add-new-party') {
        const input = app.querySelector('#coal-new-party'), name = input.value.trim();
        if (!name)
            return;
        const match = customCatalog().find(r => r[0].toLowerCase() === name.toLowerCase() || r[3].toLowerCase() === name.toLowerCase());
        if (match) {
            if (!availableParties().some(r => r[0] === match[0])) {
                input.setCustomValidity('This party is already included');
                input.reportValidity();
                return;
            }
            addCustomParty(match[0]);
            return;
        }
        const k = 'custom-party-' + (extraCustomParties.size + 1);
        extraCustomParties.set(k, [k, 0, 0, name, null]);
        addCustomParty(k);
        return;
    }
    if (b.id === 'coal-select-other') {
        coal.selected.has('Other') ? coal.selected.delete('Other') : coal.selected.add('Other');
        coalResult();
        b.textContent = (coal.selected.has('Other') ? 'Deselect' : 'Select') + ' Other votes';
        return;
    }
    if (b.dataset.removeCustom != null) {
        removeCustomParty(b.dataset.removeCustom);
        return;
    }
    if (b.id === 'coal-compare') {
        pollCompare = !pollCompare;
        redraw(coalitionPage);
    }
    else if (b.dataset.loadPoll != null) {
        pollChoice = +b.dataset.loadPoll;
        loadCoalPoll();
        redraw(coalitionPage);
    }
}, true);
if (location.hash === '#coalition')
    redraw(coalitionPage);
