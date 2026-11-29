const BX = window.BROADCAST_EXTRA;
const bx = { exit: '2023-gad3', exitView: 'parties', prefs: 'government', prefSource: 'Ipsos', genderAge: false, system: 'senate', pact: 'left', dhPreset: 'small', dhStep: 0, dhPlaying: false };
const bxCol = k => ({ 'Unidas Podemos': '#9c6bca', 'Unidos Podemos': '#9c6bca', 'Ciudadanos': '#ff943f', 'Grand': '#a98bea', 'Unassigned': '#8193a5' }[k] || color(k));
const bxInt = n => Number(n).toLocaleString('en-GB', { maximumFractionDigits: 0 });
const bxLink = (url, label = 'Source') => `<a class="bx-source" href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(label)} ↗</a>`;
function bxSeg(key, opts, value) {
    return `<div class="seg bx-seg" role="group">${opts.map(([k, label]) => `<button data-bx="${key}" data-value="${E(k)}" class="${k === value ? 'active' : ''}" aria-pressed="${k === value}">${E(label)}</button>`).join('')}</div>`;
}
function pollNavigation(current) {
    return `<div class="bx-route-tabs" aria-label="Polling tools"><a href="#polls" class="${current === 'gaps' ? 'active' : ''}">Polling gaps</a><a href="#trends" class="${current === 'trends' ? 'active' : ''}">Polling trends</a><a href="#model" class="${current === 'model' ? 'active' : ''}">Electoral model</a><a href="#exit" class="${current === 'exit' ? 'active' : ''}">Election-night polls</a></div>`;
}
function exitPollPage() {
    let p = BX.exit.find(x => x.id === bx.exit), groups = bx.exitView === 'groups', rows = groups ? p.groups.map(([name, keys]) => {
        let matching = p.rows.filter(r => keys.includes(r[0]));
        return [name, sum(matching.map(r => r[1])), sum(matching.map(r => r[2])), sum(matching.map(r => r[3]))];
    }) : p.rows;
    let error = mean(p.rows.map(r => Math.abs((r[1] + r[2]) / 2 - r[3]))), right = rows[0];
    const W = 1100, L = 220, R = 1000, T = 55, step = groups ? 130 : 82, H = T + rows.length * step + 20, scale = groups ? 200 : 160, X = n => L + n / scale * (R - L);
    let out = '';
    for (let k = 0; k <= scale; k += 40) {
        out += line(X(k), T - 14, X(k), H - 10, '#69B2CA', 'stroke-opacity=".18"') + txt(X(k), 22, k, { anchor: 'middle', size: 12 });
    }
    rows.forEach((r, i) => {
        let [n, lo, hi, act] = r, y = T + i * step, m = (lo + hi) / 2, c = groups ? (i === 0 ? C.Right : C.Left) : bxCol(n), tip = `${n}: poll ${lo === hi ? lo : lo + '–' + hi}; final ${act}; midpoint error ${sign(m - act, 1)} seats`;
        out += txt(L - 14, y + 34, n, { anchor: 'end', size: 16, weight: 700 }) + barseg(L, y, X(m) - L, 25, c, tip, `exit-${n}-poll`, m, scale, 'rx="5" opacity=".52"') + barseg(L, y + 31, X(act) - L, 25, c, tip, `exit-${n}-actual`, act, scale, 'rx="5"') + txt(X(m) + 8, y + 17, lo === hi ? String(lo) : `${lo}–${hi}`, { size: 14, weight: 700, fill: '#e4edf7' }) + txt(X(act) + 8, y + 48, act, { size: 15, weight: 800, fill: '#fff' });
        if (lo !== hi) {
            out += line(X(lo), y + 12, X(hi), y + 12, '#fff', 'stroke-width="2" pointer-events="none"') + line(X(lo), y + 5, X(lo), y + 19, '#fff', 'stroke-width="2"') + line(X(hi), y + 5, X(hi), y + 19, '#fff', 'stroke-width="2"');
        }
        out += txt(R + 16, y + 36, sign(m - act, Math.abs(m - act) % 1 ? 1 : 0), { size: 14, weight: 700, fill: '#f4cd63' });
    });
    if (groups)
        out += line(X(176), T - 14, X(176), H - 10, '#EAB00F', 'stroke-dasharray="6 5" stroke-width="2" pointer-events="none"') + txt(X(176), 39, '176 seats', { anchor: 'middle', size: 12, weight: 700, fill: '#EAB00F' });
    app.innerHTML = hero('SPAIN · POLLING ANALYSIS', 'Election-night polls', '', 'HISTORICAL COMPARISON') + pollNavigation('exit') + `<div class="card bx-exit-card"><div class="bx-controls sticky-tools">${bxSeg('exit', BX.exit.map(x => [x.id, x.date + (x.id.includes('2023') ? ' · ' + x.source.split(' · ')[0] : '')]), bx.exit)}${bxSeg('exitView', [['parties', 'Parties'], ['groups', 'Major blocs']], bx.exitView)}</div><div class="charthead"><div><h2>${E(p.date)} — ${E(p.source)}</h2><p class="sub">${E(p.method)}</p></div>${exportButton('exit-comparison')}</div><div class="bx-inline-legend"><span><i style="opacity:.52"></i> Election-night estimate</span><span><i></i> Final result (including CERA)</span><span class="bx-gold">Error = estimate − result</span></div>${svg('exit-comparison', W, H, out)}<div class="metricgrid bx-exit-metrics">${metric('Average absolute party error', fmt(error, 1) + ' seats', 'Major parties shown')}${metric('Largest party error', fmt(Math.max(...p.rows.map(r => Math.abs((r[1] + r[2]) / 2 - r[3]))), 1) + ' seats', 'Using range midpoints')}${metric('PP + ' + (p.date === 'June 2016' ? 'Cs' : p.date === 'July 2023' ? 'Vox' : 'Vox + Cs'), String(sum(p.rows.filter(r => p.groups[0][1].includes(r[0])).map(r => r[3]))), 'Actual seats')}</div><div class="bx-foot">${bxLink(p.url, 'Original election-night poll')} ${bxLink('https://infoelectoral.interior.gob.es/es/elecciones-celebradas/datos-abiertos/', 'Official results')}</div>${groups ? '<p class="bx-small">Combined ranges sum individual party ranges; not a joint confidence interval.</p>' : ''}</div><div class="card bx-explainer"><h2>Not every election-night survey is an exit poll</h2><div class="bx-grid2"><div><b>2016 · traditional exit poll</b><p>Interviews outside polling stations, after voting.</p></div><div><b>2019–2023 · telephone tracking</b><p>Interviews during the final campaign days, released when voting closes. They estimate intentions rather than counting ballots.</p></div></div></div>`;
}
function bxHorizontal(id, rows, scale = 60) {
    const W = 1100, L = 310, R = 1020, T = 27, step = 48, H = T + rows.length * step + 14, X = n => L + n / scale * (R - L);
    let out = '';
    for (let k = 0; k <= scale; k += 10) {
        out += line(X(k), 19, X(k), H - 5, '#69B2CA', 'stroke-opacity=".15"') + txt(X(k), 12, k + '%', { anchor: 'middle', size: 12 });
    }
    rows.forEach(([label, n, k], i) => {
        let y = T + i * step, c = bxCol(k), key = `${id}-${label}`;
        out += txt(L - 14, y + 22, label, { anchor: 'end', size: label.length > 38 ? 10.5 : 14, weight: 600 }) + rect(L, y, R - L, 32, '#082e54', '', 'rx="6"') + barseg(L, y, X(n) - L, 32, c, `${label}: ${fmt(n, 1)}%`, key, n, scale, 'rx="6"') + txt(X(n) + 9, y + 22, fmt(n, Math.abs(n) % 1 < 1e-6 ? 0 : 1) + '%', { size: 15, weight: 800, fill: '#fff' });
    });
    return svg(id, W, H, out);
}
function preferencesPage() {
    const topics = ['Transfers', 'Gender', 'Age', 'Income & class', 'Occupation', 'Birthplace', 'Approval', 'Preferences', 'Undecided voters'];
    let all = BX.prefs[bx.prefs], sources = all.map(p => p.source);
    if (sources.length === 1 || (!sources.includes(bx.prefSource) && bx.prefSource !== 'All'))
        bx.prefSource = sources[0];
    let chosen = bx.prefSource === 'All' ? all : all.filter(p => p.source === bx.prefSource);
    app.innerHTML = hero('SPAIN · VOTER PROFILES', 'Who votes for whom?', '', 'NOVEMBER 2026 · POLLS') + `<div class="profile-tools sticky-tools"><div class="tabrow" role="group" aria-label="Demographic topic">${topics.map(t => `<button data-topic="${E(t)}" aria-pressed="${t === 'Preferences'}" class="${t === 'Preferences' ? 'active' : ''}">${E(t)}</button>`).join('')}</div><div class="profile-source-row">${bxSeg('prefs', [['government', 'Preferred government'], ['winner', 'Desired winner'], ['pm', 'Prime minister'], ['duel', 'Sánchez vs Feijóo']], bx.prefs)}</div><div class="profile-source-row"><span class="label">Source</span>${bxSeg('prefSource', [...sources.map(s => [s, s]), ...(sources.length > 1 ? [['All', 'All sources']] : [])], bx.prefSource)}</div></div><div class="profilegrid">${chosen.map((p, i) => {
        let id = 'preference-chart-' + (bx.prefSource === 'All' ? p.source.replace(/\W/g, '') : bx.prefs);
        return `<section class="card profile-card"><div class="charthead"><div><h2>${E(p.question)}</h2><p class="sub">${E(p.source + ' · ' + p.date)}</p></div>${exportButton(id)}</div>${bxHorizontal(id, p.rows)}${p.partial ? '<p class="bx-small">Selected published answers only; remaining responses not shown.</p>' : ''}<div class="bx-foot">${bxLink(p.url)}</div></section>`;
    }).join('')}</div>`;
}
function genderAgeSection() {
    let p = BX.genderAge, W = 1100, L = 160, R = 1030, T = 48, step = 96, H = T + step * p.rows.length + 8, X = n => L + n / 50 * (R - L), out = '';
    for (let n = 0; n <= 50; n += 10) {
        out += line(X(n), 26, X(n), H - 8, '#69B2CA', 'stroke-opacity=".16"') + txt(X(n), 17, n + '%', { anchor: 'middle', size: 12 });
    }
    p.rows.forEach(([k, m, w], i) => {
        let y = T + i * step, c = color(k);
        out += txt(L - 12, y + 34, k, { anchor: 'end', size: 16, weight: 700 }) + barseg(L, y, X(m) - L, 28, c, `Men under 35 · approximately ${m}%`, k + '-young-m', m, 50, 'rx="5" opacity=".55"') + barseg(L, y + 34, X(w) - L, 28, c, `Women under 35 · ${w}%`, k + '-young-w', w, 50, 'rx="5"') + txt(X(m) + 8, y + 19, m + '%', { size: 15, weight: 700 }) + txt(X(w) + 8, y + 53, w + '%', { size: 15, weight: 800, fill: '#fff' });
    });
    return `<div class="card gender-disclosure bx-gender-age ${bx.genderAge ? 'open' : ''}"><button class="gender-toggle" data-bx="genderAge" aria-expanded="${bx.genderAge}"><span>Gender gap by age <small>· under 35</small></span><span class="chevron" aria-hidden="true">⌄</span></button><div class="gender-reveal" ${bx.genderAge ? '' : 'inert'}><div class="gender-inner"><h2>Young voters · men vs women</h2><div class="bx-inline-legend"><span><i style="opacity:.55"></i> Men (approx.)</span><span><i></i> Women</span></div>${svg('gender-age-cross', W, H, out)}</div></div></div>`;
}
function systemsPage() {
    app.innerHTML = hero('SPAIN · ELECTORAL SYSTEM', 'How Spain elects its parliament', '', 'CONGRESS & SENATE') + `<div class="card bx-systems-control sticky-tools">${bxSeg('system', [['senate', 'Senate · limited vote'], ['dhondt', 'Congress · D’Hondt'], ['ballots', 'Ballots']], bx.system)}</div>` + (bx.system === 'senate' ? senatePageContent() : bx.system === 'ballots' ? ballotsPageContent() : dhondtPageContent());
}
function senatePageContent() {
    return `<div class="card bx-senate-animation"><div class="charthead"><h2>How the Senate is elected</h2>${bxLink('senate-animation.html', 'Open full screen')}</div><iframe class="bx-senate-frame" src="senate-animation.html" title="Animated explanation of Senate elections" allowfullscreen></iframe></div><div class="card"><div class="charthead"><h2>Why the 2026 alliances matter</h2></div><div class="bx-grid3"><div class="metric"><small>Typical mainland province</small><strong>4</strong><div class="detail">Senators elected</div></div><div class="metric"><small>Each voter</small><strong>≤ 3</strong><div class="detail">Candidates marked</div></div><div class="metric"><small>Result</small><strong>Top 4</strong><div class="detail">Candidates win</div></div></div><p class="bx-small">Islands and autonomous cities have different seat and vote limits. The example above assumes complete coordination, not an actual projection.</p></div><div class="card"><div class="charthead"><h2>Senate electoral agreements</h2>${bxSeg('pact', [['left', 'Left · PSOE + FA'], ['right', 'Right · PP + Vox']], bx.pact)}</div><div id="bx-pact-map">${pactMapContent()}</div></div><div class="card bx-explainer"><h2>Follow the Senate on election night</h2><div class="bx-links">${bxLink('https://29neleccionesgenerales.es/', 'Official results')}${bxLink('https://cadenaser.com/espana/elecciones/generales/senado/', 'Cadena SER Senate count')}${bxLink('https://electomania.es/calcusenado2026/', 'Electomanía Senate simulator')}${bxLink('https://www.el176.es/senado/', 'Seat projections')}</div></div>`;
}
function ballotFigure(src, title) {
    return `<figure class="bx-ballot-card">
        <button type="button" class="bx-ballot-zoom" data-bx-image="${E(src)}"
            data-bx-title="${E(title)}" aria-label="Enlarge ${E(title)}">
            <img src="${E(src)}" alt="${E(title)}">
        </button>
    </figure>`;
}
function ballotsPageContent() {
    return `<div class="card bx-ballots-panel">
        <div class="bx-ballot-gallery">
            ${ballotFigure('ballot-envelopes-example.png', 'Election envelopes')}
            ${ballotFigure('ballot-senate-example.png', 'Senate ballot')}
            ${ballotFigure('ballot-congress-example.png', 'Congress ballot')}
        </div>
    </div>`;
}
function pactStatusFor(n, side) {
    if (side === 'right') {
        if (BX.right.voxOut.includes(n))
            return ['Vox withdraws; PP list includes Vox-proposed independent', '#2685df'];
        if (BX.right.ppOut.includes(n))
            return ['PP withdraws; Vox stands', '#65c64a'];
        if (BX.right.oneVox.includes(n))
            return ['PP runs three; Vox runs one', '#69B2CA'];
        return ['No reported pact restriction', '#536d85'];
    }
    if (['Las Palmas', 'Santa Cruz de Tenerife'].includes(n))
        return ['Separate candidacies', '#7e94ac'];
    if (n === 'Barcelona')
        return ['PSC and Comuns compete separately', '#7e94ac'];
    if (['Girona', 'Lleida', 'Tarragona'].includes(n))
        return ['Comuns withdraw their list', '#ffb15f'];
    return ['Joint-list area in reported pact', '#ee3b48'];
}
function pactMapContent() {
    installProvinceDefs();
    let side = bx.pact, leg = side === 'left' ? [['Joint-list area', '#ee3b48'], ['Comuns withdraw', '#ffb15f'], ['Separate candidacies', '#7e94ac']] : [['Vox withdraws', '#2685df'], ['PP withdraws', '#65c64a'], ['Vox runs one candidate', '#69B2CA'], ['No reported restriction', '#536d85']];
    return `<div class="bx-map-layout"><div><div class="bx-inline-legend bx-map-legend">${leg.map(([n, c]) => `<span><i style="background:${c}"></i>${E(n)}</span>`).join('')}</div><svg class="bx-pact-svg" viewBox="0 0 569 392" role="img" aria-label="Senate electoral agreements by province"><path d="M13.5 305 H187.5 V368" fill="none" stroke="#7295b6" stroke-width=".9" stroke-dasharray="3 3"/>${PROV.map((p, i) => {
        const [text, c] = pactStatusFor(p.name, side);
        return `<use href="#province-geo-${i}" class="province-shape" fill="${c}" tabindex="0" role="img" data-tip="${E(p.name + ' · ' + text)}" aria-label="${E(p.name + ' · ' + text)}"/>`;
    }).join('')}</svg></div><div class="bx-pact-notes">${side === 'left' ? `<h3>Senado de Progreso</h3><p>PSOE and Frente Amplio coordinate candidates to avoid splitting their Senate support.</p><div class="bx-rule"><b>Joint candidacies</b><span>Most of Spain, with regional partners in some areas.</span></div><div class="bx-rule"><b>Catalonia</b><span>Separate lists in Barcelona; Comuns withdraw in Girona, Lleida and Tarragona.</span></div><div class="bx-rule"><b>Canary Islands</b><span>Frente Amplio and its allies run separately.</span></div>${bxLink('https://electomania.es/calcusenado2026/', 'Pact details')}` : `<h3>PP–Vox agreement</h3><div class="bx-rule"><b>6 provinces</b><span>Vox withdraws; an independent proposed by Vox appears on the PP list.</span></div><div class="bx-rule"><b>3 provinces</b><span>PP withdraws in Gipuzkoa, Girona and Tarragona.</span></div><div class="bx-rule"><b>14 provinces</b><span>Vox fields one candidate while PP fields three; voters may split their marks.</span></div>${bxLink('https://www.rtve.es/noticias/20261026/pp-vox-listas-electorales-senado/17283133.shtml', 'Pact details')}`}<p class="bx-small">Province-level overview. Islands have separate Senate constituencies; shading groups them by province. This map describes agreements, not predicted winners.</p></div></div>`;
}
function dhCalculate(p) {
    let total = sum(p.rows.map(r => r[1])) + p.blank + p.other, threshold = total * .03, eligible = p.rows.map(r => r[1] >= threshold), q = [];
    p.rows.forEach((r, i) => {
        if (eligible[i])
            for (let d = 1; d <= p.seats; d++)
                q.push({ i, d, value: r[1] / d, votes: r[1] });
    });
    q.sort((a, b) => b.value - a.value || b.votes - a.votes || a.i - b.i);
    return { total, threshold, eligible, order: q.slice(0, p.seats) };
}
function dhondtPageContent() {
    let p = BX.dhondt[bx.dhPreset];
    return `<div class="card"><div class="charthead"><div><h2>How votes become seats</h2></div>${bxLink('https://www.intenciondevoto.com/elecciones/generales/2026-29n/ley-dhondt', 'Original IDV calculator')}</div><div class="bx-grid3"><div class="metric"><small>Congress</small><strong>350</strong><div class="detail">Seats across 52 constituencies</div></div><div class="metric"><small>Legal threshold</small><strong>3%</strong><div class="detail">Valid votes per constituency</div></div><div class="metric"><small>Highest quotient</small><strong>÷1, ÷2…</strong><div class="detail">Allocate one seat at a time</div></div></div><div class="bx-controls">${bxSeg('dhPreset', [['small', 'Simple example'], ['madrid', 'Madrid · IDV projection']], bx.dhPreset)}</div><div id="bx-dh-result">${dhResult(p)}</div></div><div class="card bx-explainer"><h2>Why smaller parties can lose out</h2><p>In a district with few seats, the winning quotients can be far above the legal 3% threshold. In larger districts, more lists can win representation. Blank ballots count towards the threshold but do not win seats. Ceuta and Melilla each elect one deputy by plurality.</p>${bxLink('https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672', 'Electoral law · Article 163')}</div>`;
}
function dhResult(p) {
    let d = dhCalculate(p), step = Math.min(bx.dhStep, p.seats), won = d.order.slice(0, step), last = won.at(-1), counts = p.rows.map((_, i) => won.filter(q => q.i === i).length), cols = Math.min(p.seats, Math.max(...d.order.map(q => q.d)) + 1);
    let label = (q) => q ? `${p.rows[q.i][0]} wins seat ${step} · ${bxInt(q.value)} votes ÷ quotient rank ${q.d}` : 'Select Next to award the first seat';
    let table = `<div class="bx-table-scroll"><table class="bx-dh-table"><thead><tr><th>List</th><th>Votes</th>${Array.from({ length: cols }, (_, i) => `<th>÷${i + 1}</th>`).join('')}<th>Seats</th></tr></thead><tbody>${p.rows.map(([n, v, k], i) => `<tr style="--pc:${bxCol(k)}"><th><i></i>${E(n)}</th><td>${bxInt(v)}</td>${Array.from({ length: cols }, (_, j) => {
        let rank = won.findIndex(q => q.i === i && q.d === j + 1), active = last && last.i === i && last.d === j + 1;
        return `<td class="${rank >= 0 ? 'won' : ''} ${active ? 'just-won' : ''} ${d.eligible[i] ? '' : 'ineligible'}">${d.eligible[i] ? bxInt(v / (j + 1)) : '—'}${rank >= 0 ? `<small>#${rank + 1}</small>` : ''}</td>`;
    }).join('')}<td><b>${counts[i]}</b></td></tr>`).join('')}</tbody></table></div>`;
    return `<div class="bx-dh-title"><div><h2>${E(p.title)}</h2><p class="bx-small">${bxInt(d.total)} valid votes · ${bxInt(p.blank)} blank · ${bxInt(Math.ceil(d.threshold))} needed to qualify</p></div><strong class="bx-dh-counter">${step}<small> / ${p.seats} seats</small></strong></div><div class="bx-dh-controls"><button class="secondary" data-bx="dhAction" data-value="reset">Reset</button><button class="secondary" data-bx="dhAction" data-value="prev" ${step === 0 ? 'disabled' : ''}>← Previous</button><button class="secondary bx-primary" data-bx="dhAction" data-value="next" ${step === p.seats ? 'disabled' : ''}>Next seat →</button><button class="secondary" data-bx="dhAction" data-value="play" ${step === p.seats && !bx.dhPlaying ? 'disabled' : ''}>${bx.dhPlaying ? 'Pause' : 'Play animation'}</button><button class="secondary" data-bx="dhAction" data-value="all">Show all</button></div><div class="bx-dh-current" aria-live="polite">${last ? `${E(p.rows[last.i][0])} receives seat ${step} · ${bxInt(p.rows[last.i][1])} ÷ ${last.d} = ${bxInt(last.value)}` : 'Award the highest unused quotient.'}</div><div class="bx-seat-strip" aria-label="Allocated seats">${Array.from({ length: p.seats }, (_, i) => `<span class="${i < step ? 'filled' : ''} ${i === step - 1 ? 'new' : ''}" style="--seat-color:${i < step ? bxCol(p.rows[won[i].i][2]) : '#1b4b77'}" title="${i < step ? E(p.rows[won[i].i][0]) : 'Unassigned'}">${p.seats <= 10 ? i + 1 : ''}</span>`).join('')}</div><div class="bx-dh-totals">${p.rows.map(([n, v, k], i) => `<div><span><i style="background:${bxCol(k)}"></i>${E(n)}</span><b>${counts[i]}</b><small>${fmt(v / d.total * 100)}% votes${d.eligible[i] ? '' : ' · below 3%'}</small></div>`).join('')}</div>${table}<p class="bx-small">${bx.dhPreset === 'madrid' ? 'IDV projection (not a result). Other lists combined: ' + bxInt(p.other) + ' votes, below the threshold even in aggregate.' : 'Illustrative figures; not a poll.'} Quotients ranked before rounding; equal quotients favour the list with more votes.</p>`;
}
let bxTimer = null;
function stopDh() {
    if (bxTimer !== null)
        clearInterval(bxTimer);
    bxTimer = null;
    bx.dhPlaying = false;
}
function updateDh() {
    const el = document.querySelector('#bx-dh-result');
    if (!el) {
        stopDh();
        return;
    }
    const old = el.querySelector('.bx-table-scroll')?.scrollLeft || 0;
    el.innerHTML = dhResult(BX.dhondt[bx.dhPreset]);
    const table = el.querySelector('.bx-table-scroll');
    table.scrollLeft = old;
    const cell = el.querySelector('.just-won');
    if (cell && bx.dhPlaying && table.scrollWidth > table.clientWidth) {
        const a = cell.getBoundingClientRect(), b = table.getBoundingClientRect();
        if (a.right > b.right - 45)
            table.scrollLeft += a.right - b.right + 55;
    }
}
function bxClick(e) {
    const zoom = e.target.closest('[data-bx-image]');
    if (zoom) {
        let dlg = document.querySelector('.bx-image-dialog');
        if (!dlg) {
            dlg = document.createElement('dialog');
            dlg.className = 'bx-image-dialog';
            dlg.innerHTML = `<button aria-label="Close image">Close ×</button><figure><img alt=""></figure>`;
            dlg.querySelector('button').onclick = () => dlg.close();
            dlg.addEventListener('click', ev => { if (ev.target === dlg)
                dlg.close(); });
            document.body.appendChild(dlg);
        }
        dlg.querySelector('img').src = zoom.dataset.bxImage;
        dlg.querySelector('img').alt = zoom.dataset.bxTitle || '';
        dlg.showModal();
        return;
    }
    const b = e.target.closest('button[data-bx]');
    if (!b)
        return;
    const key = b.dataset.bx, val = b.dataset.value;
    if (key === 'genderAge') {
        bx.genderAge = !bx.genderAge;
        let el = b.closest('.gender-disclosure');
        el.classList.toggle('open', bx.genderAge);
        b.setAttribute('aria-expanded', bx.genderAge);
        el.querySelector('.gender-reveal').inert = !bx.genderAge;
        return;
    }
    if (key === 'exit' || key === 'exitView') {
        bx[key] = val;
        redraw(exitPollPage);
        return;
    }
    if (key === 'prefs' || key === 'prefSource') {
        bx[key] = val;
        if (key === 'prefs' && bx.prefSource !== 'All' && !BX.prefs[val].some(p => p.source === bx.prefSource))
            bx.prefSource = BX.prefs[val][0].source;
        redraw(preferencesPage);
        return;
    }
    if (key === 'system') {
        stopDh();
        bx.system = val;
        redraw(systemsPage);
        return;
    }
    if (key === 'pact') {
        bx.pact = val;
        const tabs = tabSnapshot();
        document.querySelectorAll('[data-bx="pact"]').forEach(x => {
            x.classList.toggle('active', x.dataset.value === val);
            x.setAttribute('aria-pressed', x.dataset.value === val);
        });
        const el = document.querySelector('#bx-pact-map');
        el.innerHTML = pactMapContent();
        if (!reduced())
            el.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 280 });
        animateTabs(tabs);
        return;
    }
    if (key === 'dhPreset') {
        stopDh();
        bx.dhPreset = val;
        bx.dhStep = 0;
        redraw(systemsPage);
        return;
    }
    if (key === 'dhAction') {
        const max = BX.dhondt[bx.dhPreset].seats;
        if (val === 'play') {
            if (bx.dhPlaying) {
                stopDh();
                updateDh();
                return;
            }
            bx.dhPlaying = true;
            bxTimer = setInterval(() => {
                bx.dhStep = Math.min(max, bx.dhStep + 1);
                if (bx.dhStep >= max)
                    stopDh();
                updateDh();
            }, bx.dhPreset === 'madrid' ? 330 : 850);
            updateDh();
            return;
        }
        stopDh();
        bx.dhStep = val === 'reset' ? 0 : val === 'all' ? max : val === 'prev' ? Math.max(0, bx.dhStep - 1) : Math.min(max, bx.dhStep + 1);
        updateDh();
    }
}
document.addEventListener('click', bxClick);
window.addEventListener('hashchange', stopDh);
