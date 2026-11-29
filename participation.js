const participationData = window.PARTICIPATION_DATA;
const participationState = { time: 0, measure: 'turnout', final: null, selected: null };
const participationTimes = ['14:00', '18:00', '20:00'];

function participationHistory() {
    const time = participationState.time;
    const rows = participationData.history.map(row => ({ year: row.year, value: row.year === '2026' && time === 2 ? participationState.final : row.values[time] }));
    const W = 1160, H = 385, L = 55, R = 1141, T = 38, B = 326;
    const step = (R - L) / rows.length, width = step * .76, Y = n => B - n / 100 * (B - T);
    let body = '';
    for (let n = 0; n <= 100; n += 20) {
        body += line(L, Y(n), R, Y(n), '#83abc9', 'stroke-opacity=".19"') + txt(L - 9, Y(n) + 4, n + '%', { anchor: 'end', size: 13, fill: '#b9d1e6' });
    }
    const pastRecord = Math.max(...rows.slice(0, -1).map(r => r.value ?? -1));
    rows.forEach((row, i) => {
        const x = L + step * i + (step - width) / 2;
        const current = row.year === '2026', last = row.year === '2023', record = row.value === pastRecord && !current;
        const fill = current ? '#eab00f' : last ? '#50bde4' : record ? '#8eb9dc' : '#477eaa';
        if (row.value !== null) {
            const y = Y(row.value);
            body += `<rect x="${x}" y="${y}" width="${width}" height="${B-y}" rx="5" fill="${fill}" tabindex="0" data-tip="${E(row.year + ' · ' + fmt(row.value, current ? 2 : 1) + '%')}"/>`;
            body += txt(x + width / 2, y - 9, fmt(row.value, current && time === 0 ? 2 : 1) + '%', { anchor: 'middle', size: 13, weight: current ? 800 : 600, fill: current ? '#f4ce65' : '#e4f1fc' });
        } else {
            body += txt(x + width / 2, B - 12, current ? 'Pending' : '—', { anchor: 'middle', size: 11, fill: '#a6c0d8' });
        }
        body += txt(x + width / 2, B + 22, row.year, { anchor: 'middle', size: 12, weight: current ? 800 : 500, fill: current ? '#f4ce65' : '#c7dbeb' });
    });
    return `<div class="card turnout-history-card"><div class="charthead"><h2>${time === 2 ? 'Turnout at close · resident electorate' : 'Turnout at ' + participationTimes[time]}</h2>${exportButton('turnout-time-chart')}</div><div class="turnout-chart-scroll">${svg('turnout-time-chart', W, H, body)}</div>${time === 2 ? `<div class="turnout-entry"><label for="turnout-final-input">2026 turnout (%)</label><input id="turnout-final-input" type="number" min="0" max="100" step="0.01" placeholder="Pending" value="${participationState.final ?? ''}"><button type="button" class="secondary" data-turnout-final>Update</button><button type="button" class="secondary" data-turnout-reset>Clear</button><span>${participationState.final === null ? 'Awaiting results' : 'Manually entered · not live data'}</span></div>` : '<div class="turnout-mini-note">In-person votes · excludes postal votes</div>'}</div>`;
}

function participationColor(value, measure, time) {
    if (!Number.isFinite(value)) return '#52677d';
    const colors = measure === 'turnout' ? ['#e2eff9', '#c6def2', '#a1c5e5', '#78a9d5', '#508fc5', '#3075b0', '#205d97', '#16487c', '#103560'] : ['#d47c78', '#edb1a7', '#dbe8ee', '#a8d4d0', '#52b1aa', '#19877f', '#085d58'];
    const bounds = measure === 'turnout' ? [35, 40, 45, 50, 55, 60, 65, 70] : time === 0 ? [-2, 0, 2, 5, 8, 11] : [-5, 0, 5, 10, 15, 20];
    return colors[bounds.findIndex(n => value < n) < 0 ? colors.length - 1 : bounds.findIndex(n => value < n)];
}

function participationMap() {
    const { time, measure, selected } = participationState;
    installProvinceDefs();
    const idx = (time === 0 ? 0 : 2) + (measure === 'change' ? 1 : 0);
    const rows = Object.entries(participationData.provinces).filter(([,v]) => Number.isFinite(v[idx])).sort((a,b) => b[1][idx] - a[1][idx]);
    const labels = measure === 'turnout' ? ['Below 35%', '35–40%', '40–45%', '45–50%', '50–55%', '55–60%', '60–65%', '65–70%', '70%+'] : time === 0 ? ['Below −2', '−2 to 0', '0 to +2', '+2 to +5', '+5 to +8', '+8 to +11', '+11+'] : ['Below −5', '−5 to 0', '0 to +5', '+5 to +10', '+10 to +15', '+15 to +20', '+20+'];
    const samples = measure === 'turnout' ? [32,37,42,47,52,57,62,67,72] : time === 0 ? [-3,-1,1,3,6,9,12] : [-6,-1,2,7,12,17,22];
    const formatValue = (n, values) => measure === 'turnout' ? fmt(n,2) + '%' : sign(n,time === 0 && values.length === 2 ? 1 : 2) + ' pp';
    const legend = labels.map((label,i) => `<span><i style="background:${participationColor(samples[i],measure,time)}"></i>${E(label)}</span>`).join('');
    const shapes = PROV.map((p,i) => {
        const values = participationData.provinces[p.name] || [], v = values[idx];
        const desc = Number.isFinite(v) ? `${p.name}\nTurnout: ${fmt(values[time === 0 ? 0 : 2],2)}%\nChange: ${sign(values[time === 0 ? 1 : 3],time === 0 && values.length === 2 ? 1 : 2)} pp${time === 1 ? '\nStations reported: ' + fmt(values[4],2) + '%' : ''}` : p.name + '\nNo data in snapshot';
        return `<use href="#province-geo-${i}" class="province-shape turnout-province ${selected === p.name ? 'turnout-selected' : ''}" data-turnout-province="${E(p.name)}" fill="${participationColor(v,measure,time)}" tabindex="0" role="button" aria-label="${E(desc)}" data-tip="${E(desc)}"/>`;
    }).join('');
    return `<div class="card turnout-map-card"><div class="charthead"><h2>${measure === 'turnout' ? 'Turnout by province' : 'Change from 2023 by province'}</h2><div class="seg" role="group" aria-label="Map measure"><button data-turnout-measure="turnout" class="${measure === 'turnout' ? 'active' : ''}">Turnout %</button><button data-turnout-measure="change" class="${measure === 'change' ? 'active' : ''}">Change · pp</button></div></div>${time === 1 ? '<div class="turnout-warning">Preliminary provincial snapshot · national figure 67.71% at capture · 5–15% of stations reporting · 42 of 52 territories available</div>' : ''}<div class="turnout-map-legend">${legend}<span><i style="background:#52677d"></i>No data</span></div><div class="turnout-map-grid"><div><svg viewBox="0 0 569 392" class="turnout-map" role="img" aria-label="Provincial turnout map"><path d="M13.5 305 H187.5 V368" fill="none" stroke="#7295b6" stroke-width=".9" stroke-dasharray="3 3"/>${shapes}</svg></div><div class="turnout-ranking"><div class="turnout-rank-head"><span>Province</span><span>${measure === 'turnout' ? 'Turnout' : 'Change'}</span></div>${rows.map(([n,v],i) => `<button type="button" data-turnout-province="${E(n)}" class="turnout-rank-row ${selected === n ? 'turnout-selected' : ''}"><span><small>${i+1}</small><i style="background:${participationColor(v[idx],measure,time)}"></i>${E(n)}</span><b>${formatValue(v[idx],v)}</b></button>`).join('')}</div></div></div>`;
}

function participationPage() {
    const time = participationState.time;
    const now = time === 0 ? 45.74 : time === 1 ? 68.1 : participationState.final;
    const previous = [40.48,53.13,70.41][time];
    const max = Math.max(...participationData.history.slice(0,-1).map(r => r.values[time] ?? -1));
    const record = now !== null && now > max;
    app.innerHTML = hero('SPAIN · ELECTION NIGHT','Participation','','29 NOVEMBER 2026') + `<div class="card turnout-controls sticky-tools"><div class="seg" role="group" aria-label="Turnout report">${participationTimes.map((t,i) => `<button data-turnout-time="${i}" class="${time === i ? 'active' : ''}" aria-pressed="${time === i}">${t}</button>`).join('')}</div></div><div class="metricgrid turnout-summary-grid">${metric('2026',now === null ? 'Pending' : fmt(now,time === 1 ? 1 : 2) + '%',time === 1 ? 'Historical record · reported figure' : record ? 'Historical record' : time === 2 ? 'At close · residents' : '', '#f4ce65')}${metric('2023',fmt(previous,2)+'%','Same reporting time')}${metric('Change vs 2023',now === null ? '—' : sign(now-previous,time === 1 ? 1 : 2)+' pp','',now !== null && now >= previous ? '#79d7c5' : '')}${metric('Previous record',fmt(max,1)+'%',participationData.history.find(r=>r.values[time]===max)?.year || '')}</div>` + participationHistory() + (time === 2 ? '' : participationMap());
}

const peState = { sort: 'total' };
function peLogo(k) {
    const src = window.CAMPAIGN_ASSETS?.parties?.[k]?.logo || window.LOCAL_LOGOS?.[k];
    return src ? `<img class="pe-logo" style="--c:${color(k)}" src="${E(src)}" alt="" loading="eager">` : `<span class="pe-logo pe-letter" style="--c:${color(k)}">${E(k[0])}</span>`;
}
function pollErrorPage() {
    const actual = participationData.actual;
    const cols = [['PP', ['PP']], ['PSOE', ['PSOE']], ['Vox', ['Vox']], ['Sumar', ['Sumar']], ['PP + Vox', ['PP', 'Vox']], ['PSOE + Sumar', ['PSOE', 'Sumar']]];
    const errors = participationData.polls.map(([name, ...v]) => {
        const e = v.map((x, i) => x - actual[i]);
        return { name, e: [...e, e[0] + e[2], e[1] + e[3]], total: e.reduce((a, b) => a + Math.abs(b), 0) };
    });
    const avg = Array.from({ length: 6 }, (_, i) => mean(errors.map(r => r.e[i])));
    const scale = Math.ceil(Math.max(...errors.flatMap(r => r.e.map(Math.abs)), ...avg.map(Math.abs)));
    const sorts = { total: (a, b) => a.total - b.total, bloc: (a, b) => Math.abs(b.e[4]) - Math.abs(a.e[4]), name: (a, b) => a.name.localeCompare(b.name) };
    const rows = [...errors].sort(sorts[peState.sort]);
    const val = n => Math.abs(n) < .05 ? '0.0' : sign(n, 1);
    const cell = (n, i) => {
        const w = Math.abs(n) / scale * 100, dir = n >= 0 ? 'over' : 'under';
        return `<div class="pe-cell ${i === 4 ? 'pe-bloc' : ''}" style="--w:${w.toFixed(1)}%" data-tip="${E(`${cols[i][0]}: ${val(n)} pp ${Math.abs(n) < .05 ? '' : n > 0 ? '· overestimated' : '· underestimated'}`)}"><i class="pe-axis"></i><b class="pe-bar ${dir}"></b><span class="pe-val ${dir}">${val(n)}</span></div>`;
    };
    const best = [...errors].sort(sorts.total)[0];
    const miss = errors.flatMap(r => r.e.slice(0, 4).map((n, i) => ({ name: r.name, party: cols[i][0], n }))).sort((a, b) => Math.abs(b.n) - Math.abs(a.n))[0];
    const tile = (label, big, cls, sub) => `<div class="pe-tile"><span>${label}</span><strong class="${cls}">${big}</strong><small>${sub}</small></div>`;
    const tiles = tile('Average PP + Vox error', val(avg[4]) + ' pp', avg[4] >= 0 ? 'over' : 'under', avg[4] >= 0 ? 'the polls overestimated the right bloc' : 'the polls underestimated the right bloc')
        + tile('Most accurate poll', E(best.name), 'gold', `${fmt(best.total / 4, 1)} pp average miss per party`)
        + tile('Biggest single miss', val(miss.n) + ' pp', miss.n >= 0 ? 'over' : 'under', `${E(miss.name)} · ${E(miss.party)}`);
    const head = cols.map(([name, keys], i) => `<div class="pe-hcell ${i === 4 ? 'pe-bloc' : ''}" style="--c:${color(keys[0])}"><span class="pe-logos">${keys.map(peLogo).join('')}</span><b>${E(name)}</b><small>Actual ${fmt(i < 4 ? actual[i] : i === 4 ? actual[0] + actual[2] : actual[1] + actual[3], 1)}%</small></div>`).join('');
    const ruler = cols.map((_, i) => `<div class="pe-ruler ${i === 4 ? 'pe-bloc' : ''}"><span>−${scale}</span><span>0</span><span>+${scale}</span></div>`).join('');
    const body = rows.map(r => `<div class="pe-row" data-name="${E(r.name)}"><div class="pe-name">${E(r.name)}</div>${r.e.map(cell).join('')}</div>`).join('');
    const sortBtn = (id, label) => `<button type="button" data-pe-sort="${id}" class="${peState.sort === id ? 'on' : ''}" aria-pressed="${peState.sort === id}">${label}</button>`;
    app.innerHTML = hero('SPAIN · POLLING ANALYSIS', 'Polling error in 2023', '', '23 JULY 2023') + pollNavigation('error')
        + `<div class="pe-tiles">${tiles}</div><div class="card poll-error-card pe-card"><div class="charthead"><h2>Final polls vs the actual result</h2><div class="tr-seg" data-ind="pesort" role="group" aria-label="Sort polls"><i class="tr-ind"></i>${sortBtn('total', 'Most accurate')}${sortBtn('bloc', 'Biggest PP + Vox miss')}${sortBtn('name', 'A–Z')}</div></div>`
        + `<div class="pe-key"><span><i class="under"></i> Underestimated · bar goes left</span><span><i class="over"></i> Overestimated · bar goes right</span><span>Percentage points · same scale in every column</span></div>`
        + `<div class="pe-scroll"><div class="pe-board"><div class="pe-row pe-headrow"><div class="pe-name pe-corner">Pollster</div>${head}</div><div class="pe-row pe-rulerrow"><div class="pe-name"></div>${ruler}</div><div class="pe-body">${body}</div>`
        + `<div class="pe-row pe-avgrow"><div class="pe-name">Average · ${errors.length} polls</div>${avg.map(cell).join('')}</div></div></div></div>`;
    window.peAfter && window.peAfter(window.__peSnap || null);
    window.__peSnap = null;
}

document.addEventListener('click',e=>{
    const so = e.target.closest('[data-pe-sort]');
    if (so) { if (so.dataset.peSort === peState.sort) return; window.__peSnap = window.peSnap && window.peSnap(); peState.sort = so.dataset.peSort; pollErrorPage(); return; }
    const t = e.target.closest('[data-turnout-time],[data-turnout-measure],[data-turnout-final],[data-turnout-reset],[data-turnout-province]');
    if (!t) return;
    if (t.hasAttribute('data-turnout-time')) {
        participationState.time = +t.dataset.turnoutTime;
        participationState.selected = null;
    } else if (t.hasAttribute('data-turnout-measure')) {
        participationState.measure = t.dataset.turnoutMeasure;
    } else if (t.hasAttribute('data-turnout-final')) {
        const field = document.getElementById('turnout-final-input');
        if (field.value === '' || !field.checkValidity()) { field.reportValidity(); return; }
        participationState.final = +field.value;
    } else if (t.hasAttribute('data-turnout-reset')) {
        participationState.final = null;
    } else {
        const name = t.dataset.turnoutProvince;
        participationState.selected = participationState.selected === name ? null : name;
        document.querySelectorAll('[data-turnout-province]').forEach(el=>el.classList.toggle('turnout-selected',el.dataset.turnoutProvince===participationState.selected));
        document.querySelector('.turnout-rank-row.turnout-selected')?.scrollIntoView({block:'nearest'});
        return;
    }
    redraw(participationPage);
});

document.addEventListener('keydown',e=>{
    if (e.target.matches('use[data-turnout-province]') && ['Enter',' '].includes(e.key)) {
        e.preventDefault();
        e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
});
