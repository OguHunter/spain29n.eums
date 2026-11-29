'use strict';
const D = window.ELECTION_DATA, app = document.querySelector('#app');
const C = { Left: '#e94352', Right: '#368bd6', Others: '#8295ae', PSOE: '#ee3b48', PP: '#2685df', Vox: '#65c64a', FA: '#ff8354', 'FA + Podemos': '#ff8354', Podemos: '#a98bea', Compromís: '#f5b650', 'Regional left': '#e7ab39', SALF: '#9b7561', Other: '#8d9daf', 'Other / blank / null': '#9aaab9', 'Blank / null': '#c3cbd5', Abstain: '#687c91', Undecided: '#435a75', ERC: '#eac34e', 'EH Bildu': '#1ebf95', AA: '#28b790', Junts: '#24aeb3', BNG: '#67add3', 'Nationalist / regional': '#e9b64e', 'Very good': '#1489b8', Good: '#75caee', Neutral: '#9aa9b8', Bad: '#f4a5a5', 'Very bad': '#ed626b', 'Unshown / rounding': '#536d85', Sánchez: '#ee3b48', Feijóo: '#2685df', Abascal: '#65c64a', PNV: '#369d75', CC: '#dec55e', UPN: '#4380b6', Sumar: '#d96c9b', D21: '#e8d636' };
const E = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 1) => Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
const sign = (n, d = 1) => (n > 0 ? '+' : '') + fmt(n, d);
const color = k => C[k] || '#8b9db0';
const sum = a => a.reduce((x, y) => x + y, 0);
const mean = a => a.length ? sum(a) / a.length : NaN;
let h = { off: new Set(), cls: 'rtve', measure: 'vote', type: 'bars', include: true, trend: false, tieVote: 1, tieSeats: 3 };
let profile = { topic: 'Transfers', hidden: {}, source: 'Cluster17', gapOpen: false };
function hero(k, title, desc, tag = '29 NOVEMBER · POLLING SCENARIO') {
    return `<div class="hero"><div><div class="eyebrow">${E(k)}</div><h1>${E(title)}</h1>${desc && desc.length < 30 ? `<p class="sub">${E(desc)}</p>` : ''}</div><span class="tag">${E(tag)}</span></div>`;
}
function seg(key, items, current) {
    return `<div class="seg" role="group">${items.map(([v, l]) => `<button data-h="${key}" data-val="${v}" aria-pressed="${v === current}" class="${v === current ? 'active' : ''}">${E(l)}</button>`).join('')}</div>`;
}
function metric(label, value, detail = '', col = '') {
    return `<div class="metric"><small>${E(label)}</small><strong style="color:${col || 'inherit'}">${E(value)}</strong><div class="detail">${E(detail)}</div></div>`;
}
function legend(keys, id) {
    return `<div class="legend">${keys.map(k => id ? `<button data-legend="${id}" data-key="${E(k)}" class="${(profile.hidden[id] || []).includes(k) ? 'off' : ''}" aria-pressed="${!(profile.hidden[id] || []).includes(k)}"><i class="swatch" style="background:${color(k)}"></i>${E(k)}</button>` : `<span class="item"><i class="swatch" style="background:${color(k)}"></i>${E(k)}</span>`).join('')}</div>`;
}
function svg(id, w, hh, body) {
    return `<div class="svgwrap"><svg class="chart" xmlns="http://www.w3.org/2000/svg" id="${id}" viewBox="0 0 ${w} ${hh}" role="img" aria-label="${E(id.replaceAll('-', ' '))}"><rect width="${w}" height="${hh}" fill="#0b3b68" rx="7"/>${body}</svg></div>`;
}
function txt(x, y, s, opts = {}) {
    let { fill = '#dce7f2', size = 13, anchor = 'start', weight = 400, extra = '' } = opts;
    return `<text x="${x}" y="${y}" font-size="${size}" font-family="Poppins,Arial,sans-serif" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}" ${extra}>${E(s)}</text>`;
}
function rect(x, y, w, hh, fill, tip = '', extra = '') {
    return `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${hh}" fill="${fill}" ${tip ? `class="hoverable" tabindex="0" data-tip="${E(tip)}" aria-label="${E(tip)}"` : ''} ${extra}/>`;
}
function line(x1, y1, x2, y2, stroke = '#42617d', extra = '') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${extra}/>`;
}
function exportButton(id) {
    return `<div class="chartactions"><button class="secondary present-btn" data-present="${id}"><span aria-hidden="true">⛶</span> Present</button></div>`;
}
function chartHead(title, subtitle, id) {
    return `<div class="charthead"><div><h2>${E(title)}</h2>${subtitle ? `<p class="sub">${E(subtitle)}</p>` : ''}</div>${exportButton(id)}</div>`;
}
function getRows(cls = h.cls, measure = h.measure, include = h.include) {
    return D.history.filter(r => include || r[0] !== '2026').map(r => {
        const seat = measure === 'seats', i = cls === 'rtve' ? (seat ? 4 : 2) : (seat ? 8 : 6);
        const l = r[i], right = r[i + 1], total = seat ? 350 : 100;
        return { year: r[0], turnout: r[0] === '2026' ? null : r[1], l, r: right, o: total - l - right, gap: right - l, poll: r[0] === '2026' };
    });
}
function barseg(x, y, w, hh, fill, tip, key, n, denom = 100, extra = '') {
    return rect(x, y, w, hh, fill, tip, `data-motion="${E(key)}" data-width="${w}" data-x="${x}" data-number="${n}" ${extra}`);
}
function barlabel(x, y, n, key, seat = false, size = 13) {
    let d = seat ? 0 : (/^(hist-|two-)/.test(key) ? 0 : (Math.abs(n - Math.round(n)) < 1e-7 ? 0 : 1));
    return txt(x, y, fmt(n, d) + (seat ? '' : '%'), { anchor: 'middle', size, weight: 600, fill: '#fff', extra: `pointer-events="none" data-label="${E(key)}" data-value="${n}" data-decimals="${d}" data-suffix="${seat ? '' : '%'}"` });
}
function capsule(id, x, y, w, hh, body) {
    return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${hh / 2}"/></clipPath></defs><g clip-path="url(#${id})">${body}</g>`;
}
function roundedStack(id, x, y, w, hh, body) {
    return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="7"/></clipPath></defs><g clip-path="url(#${id})">${body}</g>`;
}
function histBars(rows) {
    const seat = h.measure === 'seats', max = seat ? 350 : 100, W = 1120, x = 148, bw = 944, step = 27, top = 35, H = top + rows.length * step + 22;
    let out = '';
    const ticks = seat ? [0, 50, 100, 150, 200, 250, 300, 350] : [0, 25, 50, 75, 100];
    for (const v of ticks) {
        const X = x + bw * v / max;
        out += txt(X, 19, `${v}${seat ? '' : '%'}`, { anchor: 'middle', size: 12, fill: '#b7d2e9' }) + line(X, 25, X, H - 16, '#69B2CA', 'stroke-opacity=".13"');
    }
    out += txt(10, 19, 'Election', { size: 12, fill: '#b7d2e9' }) + txt(119, 19, 'Turnout', { size: 12, anchor: 'end', fill: '#b7d2e9' });
    rows.forEach((r, i) => {
        let y = top + i * step;
        if (r.poll)
            out += rect(0, y - 3, W, step, '#EAB00F', '', 'rx="8" fill-opacity=".12"');
        out += txt(10, y + 16, r.year + (r.poll ? '*' : ''), { weight: r.poll ? 700 : 500, fill: r.poll ? '#EAB00F' : '#f1f5fa', size: 13 }) + txt(119, y + 16, r.poll ? '?' : fmt(r.turnout, 0) + '%', { anchor: 'end', size: 12, fill: r.poll ? '#EAB00F' : '#c2d9eb' });
        let start = x, body = '';
        for (const [k, n] of [['Left', r.l], ['Others', r.o], ['Right', r.r]]) {
            let w = bw * n / max, key = `hist-${r.year}-${k}`, val = fmt(n, seat ? 0 : 1) + (seat ? '' : '%'), tip = `${r.year}${r.poll ? ' · poll' : ''}\n${k}: ${val}\nTurnout: ${r.poll ? 'Unknown' : fmt(r.turnout) + '%'}\nRight minus left: ${sign(r.gap, seat ? 0 : 1)} ${seat ? 'seats' : 'pp'}`;
            body += barseg(start, y, w, 23, color(k), tip, key, n, max);
            if (w > 39)
                body += barlabel(start + w / 2, y + 16, n, key, seat, 12);
            start += w;
        }
        out += capsule('histclip' + i, x, y, bw, 23, body);
    });
    {
        let X = x + bw * (seat ? 176 / 350 : .5);
        out += line(X, 26, X, H - 17, '#003366', 'stroke-width="4.5" stroke-opacity=".65" stroke-dasharray="5 5" pointer-events="none"') + line(X, 26, X, H - 17, '#EAB00F', 'class="majority-guide" stroke-width="2.5" stroke-dasharray="5 5" pointer-events="none"') + txt(X + 5, H - 3, seat ? '176 majority' : '50%', { size: 11, fill: '#EAB00F', weight: 700 });
    }
    return svg('history-bars', W, H, out);
}
function stats(rows) {
    const r = rows.filter(x => !x.poll), xs = r.map(x => x.gap), ys = r.map(x => x.turnout), mx = mean(xs), my = mean(ys), sxx = sum(xs.map(x => (x - mx) ** 2)), syy = sum(ys.map(y => (y - my) ** 2)), sxy = sum(xs.map((x, i) => (x - mx) * (ys[i] - my)));
    let threshold = h.measure === 'seats' ? h.tieSeats : h.tieVote;
    let groups = [r.filter(x => x.gap < -threshold - 1e-8), r.filter(x => Math.abs(x.gap) <= threshold + 1e-8), r.filter(x => x.gap > threshold + 1e-8)];
    return { r: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, intercept: my - sxy / sxx * mx, groups };
}
function scatter(rows) {
    const seat = h.measure === 'seats', lim = seat ? 90 : 20, W = 1000, H = 680, x0 = 78, x1 = 942, y0 = 55, y1 = 620, Ymin = 60, Ymax = 82, X = n => x0 + (n + lim) / (2 * lim) * (x1 - x0), Y = n => y1 - (n - Ymin) / (Ymax - Ymin) * (y1 - y0);
    const sel = rows.filter(r => r.poll || !h.off.has(String(r.year))), st = stats(sel);
    let out = rect(x0, y0, X(0) - x0, y1 - y0, '#a93043', '', 'fill-opacity=".12"') + rect(X(0), y0, x1 - X(0), y1 - y0, '#2c76b6', '', 'fill-opacity=".15"');
    out += txt(x0, 35, '← Left-wing lead', { fill: '#ff8994', weight: 600, size: 17 }) + txt(x1, 35, 'Right-wing lead →', { fill: '#85bdff', anchor: 'end', weight: 600, size: 17 }) + txt(X(0), 35, 'Higher turnout', { anchor: 'middle', size: 14 });
    for (let y = 60; y <= 80; y += 5) {
        out += line(x0, Y(y), x1, Y(y), y === 70 ? '#9bb1c5' : '#40617e', y === 70 ? 'stroke-width="1.5"' : 'stroke-opacity=".55"') + txt(x0 - 11, Y(y) + 5, y + '%', { anchor: 'end', size: 15 });
    }
    const tick = seat ? 20 : 5;
    for (let a = -Math.floor(lim / tick) * tick; a <= lim; a += tick) {
        out += line(X(a), y0, X(a), y1, a === 0 ? '#a8bdd3' : '#40617e', a === 0 ? 'stroke-width="1.6"' : 'stroke-opacity=".55"') + txt(X(a), y1 + 28, sign(a, 0), { anchor: 'middle', size: 15 });
    }
    out += txt((x0 + x1) / 2, H - 16, `Right minus left (${seat ? 'seats' : 'percentage points'})`, { anchor: 'middle', size: 16, fill: '#c2d9eb' });
    if (h.trend && sel.filter(r => !r.poll).length >= 3) {
        let xa = -lim, xb = lim;
        let ya = st.intercept + st.slope * xa, yb = st.intercept + st.slope * xb;
        out += `<defs><clipPath id="plotclip"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath></defs>` + line(X(xa), Y(ya), X(xb), Y(yb), '#EAB00F', 'stroke-width="2.3" stroke-dasharray="7 5" clip-path="url(#plotclip)"');
    }
    const forecast = rows.find(r => r.poll);
    if (forecast) {
        const fx = X(forecast.gap);
        out += line(fx, y0, fx, y1, '#EAB00F', 'class="forecast-guide" stroke-width="2.6" stroke-dasharray="6 5"') + txt(fx - 8, y0 + 18, '2026*', { anchor: 'end', fill: '#EAB00F', weight: 700, size: 15 });
    }
    let points = rows.filter(r => !r.poll).map(r => ({ ...r, x: X(r.gap), y: Y(r.turnout) }));
    let used = [];
    for (const p of points) {
        let fill = p.gap < 0 ? C.Left : p.gap > 0 ? C.Right : C.Others;
        const ghost = h.off.has(String(p.year));
        const tip = `${p.year}
Turnout: ${fmt(p.turnout)}%
Left: ${fmt(p.l, seat ? 0 : 1)}${seat ? '' : '%'} · Right: ${fmt(p.r, seat ? 0 : 1)}${seat ? '' : '%'}
Gap: ${sign(p.gap, seat ? 0 : 1)} ${seat ? 'seats' : 'pp'}`;
        out += `<circle cx="${p.x}" cy="${p.y}" r="8" fill="${fill}" stroke="#0b3b68" stroke-width="2" class="hoverable${ghost ? ' ghost' : ''}"${ghost ? ' opacity=".14"' : ''} data-point="${E(p.year)}" tabindex="0" data-tip="${E(tip)}" aria-label="${E(tip)}"/>`;
        let label = p.year, w = label.length * 9.0, candidates = [[10, -12], [-w - 10, -10], [10, 21], [-w - 10, 21], [-w / 2, -18], [-w / 2, 30], [14, -29], [-w - 14, -29]];
        let [dx, dy] = candidates.find(([dx, dy]) => {
            let lx = p.x + dx, ly = p.y + dy;
            return lx >= x0 && lx + w <= x1 && ly > y0 + 6 && ly < y1 + 8 && !used.some(u => Math.abs(ly - u.y) < 19 && lx < u.x + u.w + 3 && lx + w > u.x - 3) && !points.some(q => q !== p && q.x > lx - 6 && q.x < lx + w + 6 && Math.abs(q.y - (ly - 4)) < 11);
        }) || candidates[0];
        used.push({ x: p.x + dx, y: p.y + dy, w });
        out += txt(p.x + dx, p.y + dy, label, { size: 17, weight: 600, fill: '#e7eff7', extra: `pointer-events="none" data-ylabel="${E(p.year)}"${ghost ? ' opacity=".16"' : ''}` });
    }
    return svg('turnout-balance', W, H, out);
}
function historyPage() {
    const rows = getRows(), seat = h.measure === 'seats', scenario = getRows(h.cls, h.measure, true).at(-1), st = stats(rows.filter(r => r.poll || !h.off.has(String(r.year)))), name = h.cls === 'rtve' ? 'Modified RTVE blocs' : 'Expanded ideological blocs', unit = seat ? ' seats' : '%', type = h.type === 'bars' ? 'Stacked bars' : 'Turnout vs balance', round = seat ? 0 : 1;
    const controls = `<div class="history-controls sticky-tools"><div class="controls"><div class="control"><label>Blocs</label>${seg('cls', [['rtve', 'Modified RTVE'], ['expanded', 'Expanded blocs']], h.cls)}</div><div class="control"><label>Measure</label>${seg('measure', [['vote', 'Vote share'], ['seats', 'Seats']], h.measure)}</div><div class="control"><label>View</label>${seg('type', [['bars', 'Stacked bars'], ['scatter', 'Turnout vs balance']], h.type)}</div></div><div class="optionline"><label><input id="include-poll" type="checkbox" ${h.include ? 'checked' : ''}> 2026 poll</label>${h.type === 'scatter' ? `<label><input type="checkbox" id="trend" ${h.trend ? 'checked' : ''}> Trend line</label><label>Tie ≤ <select id="tie" aria-label="Tie threshold" style="width:78px">${(seat ? [0, 1, 3, 5, 10] : [0, .5, 1, 2, 3]).map(n => `<option value="${n}" ${n === (seat ? h.tieSeats : h.tieVote) ? 'selected' : ''}>${n} ${seat ? 'seats' : 'pp'}</option>`).join('')}</select></label>` : ''}</div></div>`;
    app.innerHTML = hero('SPAIN · GENERAL ELECTIONS', 'Electoral history', '1977–2026', '29 NOVEMBER 2026') + `<div class="card history-card">${chartHead((seat ? 'Parliamentary seats' : 'Vote share') + ' — ' + name, '', h.type === 'bars' ? 'history-bars' : 'turnout-balance')}${controls}<div class="history-summary">${legend(['Left', 'Others', 'Right'])}${h.include ? `<span class="poll-gap">2026 · ${scenario.gap >= 0 ? 'Right' : 'Left'} +${fmt(Math.abs(scenario.gap), round)} ${seat ? 'seats' : 'pp'}</span>` : ''}</div>${h.type === 'scatter' ? yearFilter(rows) : ''}<div id="history-chart">${h.type === 'bars' ? histBars(rows) : scatter(rows)}</div></div>` + (h.type === 'scatter' ? `<div class="card turnout-summary"><h2>Average turnout by leading ideological bloc</h2><div class="metricgrid">${st.groups.map((g, i) => metric(['Left-wing lead', 'Approximately tied', 'Right-wing lead'][i], g.length ? fmt(mean(g.map(x => x.turnout))) + '%' : '—', g.length + ' election' + (g.length === 1 ? '' : 's'), [C.Left, C.Others, C.Right][i])).join('')}</div></div>` : historyInsights()) + historicalExtras();
}
function yearFilter(rows) {
    const ys = rows.filter(r => !r.poll).map(r => String(r.year)), on = y => !h.off.has(y), n = ys.filter(on).length;
    return `<div class="year-filter"><div class="yf-head"><b>Elections shown</b><span class="yf-count">${n} of ${ys.length}</span>${h.trend && n < 3 ? '<span class="yf-warn">Trend needs 3+ elections</span>' : ''}</div><div class="yf-chips">${ys.map(y => `<button type="button" class="year-chip ${on(y) ? 'on' : ''}" data-year="${y}" aria-pressed="${on(y)}">${y}</button>`).join('')}</div><div class="yf-presets"><button type="button" data-yf="all">All</button><button type="button" data-yf="1977-1989">1977–89</button><button type="button" data-yf="1993-2008">1993–2008</button><button type="button" data-yf="2000-2100">2000 →</button><button type="button" data-yf="2011-2023">2011–23</button></div></div>`;
}
function historyInsights() {
    const v = getRows(h.cls, 'vote', true), s = getRows(h.cls, 'seats', true), a = v.at(-1), b = s.at(-1);
    const mismatch = v.slice(0, -1).map((r, i) => ({ v: r, s: s[i] })).filter(({ v, s }) => Math.abs(v.gap) > 1e-8 && Math.sign(v.gap) !== Math.sign(s.gap));
    let bars = (r, total) => `<div class="bar-compare">${[['Left', r.l], ['Others', r.o], ['Right', r.r]].map(([k, n]) => `<span style="background:${color(k)};width:${n / total * 100}%">${n / total * 100 > 7 ? fmt(n / total * 100, 0) + '%' : ''}</span>`).join('')}</div>`;
    return `<div class="analysisgrid sectionspace"><div class="card"><h2>When votes and seats diverge</h2><div class="tablewrap"><table class="data-table"><thead><tr><th>Election</th><th>Vote lead</th><th>Seat lead</th></tr></thead><tbody>${mismatch.map(({ v, s }) => `<tr><td>${v.year}</td><td>${v.gap < 0 ? 'Left' : 'Right'} +${fmt(Math.abs(v.gap))} pp</td><td>${s.gap === 0 ? 'Tie' : (s.gap < 0 ? 'Left' : 'Right') + ' +' + Math.abs(s.gap)}</td></tr>`).join('') || '<tr><td colspan="3">No reversals or ties in this dataset.</td></tr>'}</tbody></table></div></div><div class="card"><h2>2026 representation bonus</h2><p class="tip">Vote share</p>${bars(a, 100)}<p class="tip">Seat share</p>${bars(b, 350)}<table class="data-table"><thead><tr><th>Bloc</th><th>Votes</th><th>Seats</th><th>Bonus</th></tr></thead><tbody>${[['Left', 'l'], ['Others', 'o'], ['Right', 'r']].map(([k, key]) => `<tr><td>${k}</td><td>${fmt(a[key], 0)}%</td><td>${b[key]}</td><td>${sign(b[key] / 350 * 100 - a[key])} pp</td></tr>`).join('')}</tbody></table></div></div>`;
}
function demoBars(chart, id) {
    const ordering = chart.topic === 'Gender' ? ['Men', 'Women'] : chart.topic === 'Transfers' ? ['PP', 'PSOE', 'Vox', 'Sumar', 'Did not vote', 'Abstained', 'Too young'] : null;
    if (ordering)
        chart = { ...chart, rows: [...chart.rows].sort((a, b) => (ordering.indexOf(a.label) + 100) % 100 - (ordering.indexOf(b.label) + 100) % 100) };
    const hidden = profile.hidden[id] || [], W = 1100, x = chart.topic === 'Occupation' ? 288 : chart.topic === 'Birthplace' ? 245 : chart.topic === 'Income & class' ? 255 : 218, bw = W - x - 24, step = chart.topic === 'Occupation' ? 43 : 62, barH = chart.topic === 'Occupation' ? 31 : 44, top = 40, H = top + chart.rows.length * step + 18;
    let out = '';
    [0, 25, 50, 75, 100].forEach(t => {
        let X = x + bw * t / 100;
        out += line(X, 24, X, H - 10, '#69B2CA', 'stroke-opacity=".16"') + txt(X, 16, t + '%', { anchor: 'middle', size: 12, fill: '#c2d9eb' });
    });
    chart.rows.forEach((r, i) => {
        const y = top + i * step, all = sum(Object.values(r.values)), label = r.label;
        out += txt(x - 12, y + (r.population || r.sample ? barH / 2 - 1 : barH / 2 + 5), label, { anchor: 'end', size: chart.topic === 'Occupation' ? 12 : 14, weight: 500 });
        if (r.population || r.sample)
            out += txt(x - 12, y + barH / 2 + 13, fmt(r.population || r.sample, 0) + (r.sample ? ' surveyed' : ' adults'), { anchor: 'end', size: 10, fill: '#c2d9eb' });
        let start = x, body = '';
        chart.order.forEach(k => {
            let n = r.values[k] || 0;
            if (n <= 0)
                return;
            let w = n / all * bw, key = `demo-${chart.topic}-${label}-${k}`, tip = `${label}
${k}: ${fmt(n)}%${chart.quality.startsWith('Digitised') ? ' · approximate' : ''}${r.population ? `\nAdults: ${fmt(r.population, 0)}` : ''}`;
            body += barseg(start, y, w, barH, hidden.includes(k) ? '#153b5d' : color(k), tip, key, n, 100, hidden.includes(k) ? 'opacity=".42"' : '');
            if (w > 52 && !hidden.includes(k))
                body += barlabel(start + w / 2, y + barH / 2 + 4, n, key, false, 13);
            start += w;
        });
        out += roundedStack(`${id}-clip-${i}`, x, y, bw, barH, body);
    });
    out += line(x + bw / 2, 24, x + bw / 2, H - 10, '#003366', 'stroke-width="4.5" stroke-opacity=".65" stroke-dasharray="5 5" pointer-events="none"') + line(x + bw / 2, 24, x + bw / 2, H - 10, '#EAB00F', 'class="majority-guide" stroke-width="2.5" stroke-dasharray="5 5" pointer-events="none"');
    return svg(id, W, H, out);
}
function mosaic(chart, id) {
    const hidden = profile.hidden[id] || [], W = 1100, H = 375, x = 45, y = 34, w = 1035, hh = 300;
    const total = sum(chart.rows.map(r => r.weight));
    let out = '', start = x;
    [0, 25, 50, 75, 100].forEach(n => out += txt(x - 9, y + hh - hh * n / 100 + 4, n + '%', { anchor: 'end', size: 11 }));
    chart.rows.forEach(r => {
        let cw = w * r.weight / total, cy = y + hh;
        let all = sum(Object.values(r.values));
        out += txt(start + cw / 2, 20, r.label.length > 20 ? 'Remaining' : r.label, { anchor: 'middle', size: Math.min(12, cw / 7), weight: 500 });
        chart.order.forEach(k => {
            let n = r.values[k] || 0;
            if (n <= 0)
                return;
            let ch = hh * n / all;
            cy -= ch;
            out += rect(start, cy, cw, ch, hidden.includes(k) ? '#153b5d' : color(k), `${r.label}\n${k}: ${fmt(n)}% (approx.)\nSurvey group width: ${fmt(r.weight)}%`, 'stroke="#0b3b68" stroke-width=".9"');
            if (ch > 22 && cw > 60 && !hidden.includes(k))
                out += txt(start + cw / 2, cy + ch / 2 + 4, fmt(n, 0) + '%', { anchor: 'middle', size: 11, weight: 600, fill: '#fff', extra: 'pointer-events="none"' });
        });
        out += txt(start + cw / 2, y + hh + 20, fmt(r.weight) + '%', { anchor: 'middle', size: 10, fill: '#c2d9eb' });
        start += cw;
    });
    return svg(id, W, H, out);
}
function genderGap(chart, id) {
    let men = chart.rows.find(r => r.label === 'Men'), women = chart.rows.find(r => r.label === 'Women');
    if (!men || !women)
        return '';
    let keys = ['PSOE', 'PP', 'Vox', 'FA', 'Podemos', 'SALF'].filter(k => men.values[k] != null || women.values[k] != null);
    let W = 1100, H = keys.length * 29 + 37, X = 550, bw = 410, lim = Math.max(8, ...keys.map(k => Math.abs((women.values[k] || 0) - (men.values[k] || 0))));
    let out = txt(140, 17, '← More support among men', { size: 12, fill: '#a9c6e4' }) + txt(960, 17, 'More support among women →', { size: 12, anchor: 'end', fill: '#a9c6e4' }) + line(X, 26, X, H - 5, '#c2d9eb');
    keys.forEach((k, i) => {
        let n = (women.values[k] || 0) - (men.values[k] || 0), y = 29 + i * 29, w = Math.abs(n) / lim * bw;
        out += txt(10, y + 15, k, { size: 12, weight: 500 }) + rect(n >= 0 ? X : X - w, y, w, 19, color(k), `${k}: women minus men ${sign(n)} pp`, 'rx="9.5"') + txt(n >= 0 ? X + w + 7 : X - w - 7, y + 14, sign(n) + ' pp', { anchor: n >= 0 ? 'start' : 'end', size: 11, weight: 600 });
    });
    return `<div class="gender-disclosure ${profile.gapOpen ? 'open' : ''}"><button class="gender-toggle" data-gap-toggle="1" aria-expanded="${profile.gapOpen}"><span>Gender gap <small>· women minus men</small></span><span class="chevron" aria-hidden="true">⌄</span></button><div class="gender-reveal" ${profile.gapOpen ? '' : 'inert'}><div class="gender-inner">${svg(id + '-gap', W, H, out)}</div></div></div>`;
}
function birthplaceWeight() {
    const ch = D.charts.find(c => c.name === 'Voting preference by birthplace region'), total = ch.rows[0].population + ch.rows[1].population, rs = ch.rows.filter(r => r.label !== 'Born abroad (total)'), W = 1100, x = 230, bw = 840, H = rs.length * 38 + 42;
    let out = '';
    rs.forEach((r, i) => {
        const n = r.population / total * 100, y = 28 + i * 38;
        out += txt(x - 12, y + 15, r.label, { anchor: 'end', size: 13 }) + rect(x, y, bw * n / 100, 24, ['#5388cc', '#EAB00F', '#a98bea', '#e98d55', '#92a9ba'][i], `${r.label}\n${fmt(r.population, 0)} adults\n${fmt(n, 2)}% of resident adult Spanish citizens`, 'rx="12"') + txt(x + bw * n / 100 + 8, y + 16, fmt(n, 2) + '%', { size: 12, weight: 600 });
    });
    let lat = rs.find(r => r.label === 'Latin America'), af = rs.find(r => r.label === 'Africa');
    return `<div class="card">${chartHead('Demographic weight by birthplace', 'All adult Spanish citizens resident in Spain · denominator ' + fmt(total, 0), 'birthplace-weight')}<div class="metricgrid">${metric('Born in Spain', fmt(rs[0].population / total * 100) + '%', fmt(rs[0].population, 0) + ' adults')}${metric('Born abroad', fmt(ch.rows[1].population / total * 100) + '%', fmt(ch.rows[1].population, 0) + ' adults', '#EAB00F')}${metric('Latin America vs Africa', fmt(lat.population / af.population) + '×', 'Ratio of adult citizen populations')}</div>${svg('birthplace-weight', W, H, out)}</div>`;
}
function pmTable() {
    return `<div class="card"><h2>Preferred prime minister by occupation</h2><p class="sub">CIS · El País</p><div class="tablewrap"><table class="data-table"><thead><tr><th>Occupation</th><th>Favourite</th><th>Support</th></tr></thead><tbody>${D.pm.map(([job, p, n]) => `<tr><td>${E(job)}</td><td style="color:${color(p)};font-weight:600">${E(p)}</td><td>${n}%</td></tr>`).join('')}</tbody></table></div></div>`;
}
function approvalSummary() {
    return `<div class="metricgrid">${metric('Government · positive', '28%', '50% negative')}${metric('Opposition · positive', '30%', '41% negative')}${metric('Approval difference', '+2 pp', 'Opposition minus Government', '#EAB00F')}</div>`;
}
const UNDECIDED_SOURCES = [
    ['Voter profiles', '40dB / El País — gender and indecision', '24 Nov 2026 · undecided or unwilling to disclose, within each gender', 'https://elpais.com/espana/elecciones-generales/2026-11-24/el-trascendental-voto-de-las-mujeres-que-superan-en-12-millones-a-los-hombres-en-el-censo-y-son-mayoria-entre-los-indecisos.html'],
    ['Voter profiles', 'CIS / Cadena SER — previous vote of undecided voters', '16 Nov 2026 · corrected by recalled 2023 vote', 'https://cadenaser.com/nacional/2026/11/16/los-tres-frentes-de-batalla-de-las-elecciones-los-indecisos-los-convencidos-y-los-jovenes-cadena-ser/'],
    ['Voter profiles', '40dB / El País — indecision by previous party', '19 Nov 2026 · within each party’s 2023 electorate', 'https://elpais.com/espana/elecciones-generales/2026-11-19/90-minutos-cara-a-cara-sanchez-busca-remontar-los-dos-puntos-que-le-separan-del-pp-y-feijoo-repetir-el-exito-de-2023.html']
];
D.links.push(...UNDECIDED_SOURCES);
function undecidedBars(id, rows, unit) {
    const W = 1100, x = 170, bw = 850, top = 38, step = 54, H = top + rows.length * step + 10;
    let out = '';
    for (const n of [0, 5, 10, 15]) {
        let X = x + bw * n / 15;
        out += txt(X, 17, n + '%', { anchor: 'middle', size: 13, fill: '#b7d2e9' }) + line(X, 25, X, H - 10, '#69B2CA', 'stroke-opacity=".16"');
    }
    rows.forEach(([label, n, c], i) => {
        let y = top + i * step, w = bw * n / 15, key = id + '-' + label, d = unit;
        out += txt(x - 14, y + 23, label, { anchor: 'end', size: 17, weight: 600 }) + rect(x, y, bw, 34, '#224b70', '', 'rx="8"') + barseg(x, y, w, 34, c, label + ': ' + fmt(n, d) + '%', key, n, 15, 'rx="8"') + txt(x + w + 12, y + 23, fmt(n, d) + '%', { size: 17, weight: 700, fill: '#ffffff', extra: `data-label="${E(key)}" data-value="${n}" data-decimals="${d}" data-suffix="%" pointer-events="none"` });
    });
    return svg(id, W, H, out);
}
function undecidedPrevious() {
    const id = 'undecided-previous', W = 1100, x = 20, bw = 1060, y = 15, hh = 60, rows = [['2023 investiture bloc', 43, '#e94352'], ['Right-wing bloc', 21, '#368bd6'], ['Remaining categories', 36, '#8295ae']];
    let start = x, body = '', out = '';
    for (const [label, n, c] of rows) {
        let w = bw * n / 100, key = id + '-' + label;
        body += rect(start, y, w, hh, c, label + ': ' + n + '%');
        body += txt(start + w / 2, y + 37, n + '%', { anchor: 'middle', size: 23, weight: 700, fill: '#ffffff', extra: 'pointer-events="none"' });
        out += txt(start + w / 2, y + 85, label, { anchor: 'middle', size: 15, weight: 500 });
        start += w;
    }
    return svg(id, W, 111, roundedStack(id + '-clip', x, y, bw, hh, body) + out);
}
function undecidedPage(topics) {
    const tabs = `<div class="profile-tools sticky-tools"><div class="tabrow" role="group" aria-label="Demographic topic">${topics.map(t => `<button data-topic="${E(t)}" aria-pressed="${t === profile.topic}" class="${t === profile.topic ? 'active' : ''}">${E(t)}</button>`).join('')}</div></div>`;
    app.innerHTML = hero('SPAIN · VOTER PROFILES', 'Who votes for whom?', '', 'NOVEMBER 2026 · POLLS') + tabs + `<div class="profilegrid undecided-grid"><section class="card profile-card profile-panel">${chartHead('Undecided or non-disclosing voters by gender', '40dB / El País · 24 Nov · % within each gender', 'undecided-gender')}${undecidedBars('undecided-gender', [['Women', 11, '#d484b8'], ['Men', 7, '#4899df']], 0)}</section><section class="card profile-card profile-panel">${chartHead('Previous vote of undecided voters', 'CIS / Cadena SER · 16 Nov · adjusted by recalled 2023 vote', 'undecided-previous')}${undecidedPrevious()}</section><section class="card profile-card profile-panel">${chartHead('2023 party voters still undecided', '40dB / El País · 19 Nov · % of each party’s 2023 electorate', 'undecided-party')}${undecidedBars('undecided-party', [['Sumar', 11.3, '#d64a92'], ['PSOE', 4.3, color('PSOE')], ['PP', 2.7, color('PP')], ['Vox', 1, color('Vox')]], 1)}</section></div>`;
}
function profilePage() {
    const topics = ['Transfers', 'Gender', 'Age', 'Income & class', 'Occupation', 'Birthplace', 'Approval', 'Preferences', 'Undecided voters'];
    if (profile.topic === 'Preferences') {
        preferencesPage();
        return;
    }
    if (profile.topic === 'Undecided voters') {
        undecidedPage(topics);
        return;
    }
    let charts = D.charts.filter(c => c.topic === profile.topic);
    const sources = [...new Set(charts.map(c => c.source.split(' · ')[0])), 'All'];
    if (!sources.includes(profile.source))
        profile.source = sources[0];
    charts = charts.filter(c => profile.source === 'All' || c.source.startsWith(profile.source + ' ·'));
    app.innerHTML = hero('SPAIN · VOTER PROFILES', 'Who votes for whom?', '', 'NOVEMBER 2026 · POLLS') + `<div class="profile-tools sticky-tools"><div class="tabrow" role="group" aria-label="Demographic topic">${topics.map(t => `<button data-topic="${E(t)}" aria-pressed="${t === profile.topic}" class="${t === profile.topic ? 'active' : ''}">${E(t)}</button>`).join('')}</div><div class="profile-source-row"><span class="label">Source</span><div class="seg" role="group" aria-label="Polling source">${sources.map(s => `<button data-source="${E(s)}" aria-pressed="${s === profile.source}" class="${s === profile.source ? 'active' : ''}">${s === 'All' ? 'All sources' : E(s)}</button>`).join('')}</div></div></div>` + (profile.topic === 'Approval' ? approvalSummary() : '') + `<div class="profilegrid">${charts.map(c => {
        const id = 'demographic-' + D.charts.indexOf(c);
        return `<div class="card profile-card profile-panel">${chartHead(c.topic === 'Age' ? 'Voting intention by age' : c.name, c.source + (c.quality.startsWith('Digitised') ? ' · approx.' : ''), id)}${legend(c.order, id)}${demoBars(c, id)}${profile.topic === 'Gender' ? genderGap(c, id) : ''}</div>${profile.topic === 'Gender' && c.source.startsWith('40dB ·') ? genderAgeSection() : ''}`;
    }).join('')}</div>` + (profile.topic === 'Birthplace' ? birthplaceWeight() : '') + (profile.topic === 'Occupation' ? pmTable() : '');
}
const CO = window.COALITION_DATA;
let coal = { measure: 'seats', cls: 'rtve', edit: false, selected: new Set(), rows: CO.rows.map(r => [...r]), custom: false };
const blocLeft = ['PSOE', 'FA', 'Compromís', 'AA', 'Podemos'];
const blocRight = ['PP', 'Vox', 'SALF', 'UPN'];
function blocKeys(bloc) {
    return bloc === 'left' ? [...blocLeft, ...(coal.cls === 'expanded' ? ['ERC', 'EH Bildu', 'BNG'] : [])] : [...blocRight, ...(coal.cls === 'expanded' ? ['Junts'] : [])];
}
const coalPalette = { PSOE: '#f01e52', PP: '#116cc2', Vox: '#48a431', FA: '#f07534', Podemos: '#9454e6', BNG: '#2398c8', ERC: '#e5aa29', 'EH Bildu': '#08a686', AA: '#18b877', PNV: '#0a884f', Junts: '#03a99b', CC: '#09a7cc', SALF: '#ac3b54', Compromís: '#f07534', UPN: '#4380b6', Other: '#8295ae', Unassigned: '#294c6d' };
const coalColor = k => coalPalette[k] || window.CAMPAIGN_ASSETS?.parties[k]?.color || color(k);
function logo(p) {
    const src = window.CAMPAIGN_ASSETS?.parties[p[0]]?.logo || window.LOCAL_LOGOS[p[4]];
    return src ? `<img class="party-logo" style="--party:${coalColor(p[0])}" src="${E(src)}" alt="" loading="eager">` : `<span class="party-logo letter-logo" style="--party:${coalColor(p[0])}">${E(p[0] === 'Other' ? '…' : p[0].startsWith('custom-party-') ? p[3].slice(0, 4) : p[0])}</span>`;
}
function coalitionPage() {
    const seat = coal.measure === 'seats';
    app.innerHTML = hero('SPAIN · GOVERNMENT FORMATION', 'Coalition builder', '', '2026 POLLING SCENARIO') + `<div class="card coalition-tools"><div class="coal-tools-row"><div class="seg" role="group" aria-label="Measure"><button data-coal-mode="seats" class="${seat ? 'active' : ''}" aria-pressed="${seat}">Seats</button><button data-coal-mode="vote" class="${!seat ? 'active' : ''}" aria-pressed="${!seat}">Vote share %</button></div><div class="seg" role="group" aria-label="Blocs"><button data-coal-cls="rtve" class="${coal.cls === 'rtve' ? 'active' : ''}" aria-pressed="${coal.cls === 'rtve'}">Modified RTVE</button><button data-coal-cls="expanded" class="${coal.cls === 'expanded' ? 'active' : ''}" aria-pressed="${coal.cls === 'expanded'}">Expanded blocs</button></div><div class="coal-shortcuts"><button data-bloc="left" class="bloc-left">Select left</button><button data-bloc="right" class="bloc-right">Select right</button><button id="reset-selection">Reset</button><button id="edit-coal" aria-pressed="${coal.edit}">${coal.edit ? 'Done editing' : coal.custom ? 'Edit custom poll' : 'Edit / create custom poll'}</button>${coal.custom ? '<button id="restore-poll">Back to original poll</button>' : ''}</div></div><div class="invest-tools"><span>2023 investiture support</span><button data-invest-preset="sanchez">Sánchez · 179 in 2023</button><button data-invest-preset="feijoo">Feijóo · 172 in 2023</button></div></div><div class="coalitionlayout v3-coal"><div class="card"><div class="charthead"><h2>Parties</h2><span class="coal-source">${coal.custom ? 'Custom scenario' : 'ElectoPromedio · 23 Nov'}</span></div><div class="partytiles">${coal.rows.map((p, i) => `<div class="party-tile"><button data-coal-party="${i}" class="party-select ${coal.selected.has(p[0]) ? 'selected' : ''}" aria-pressed="${coal.selected.has(p[0])}" style="--party:${coalColor(p[0])}"><span class="party-identity">${logo(p)}</span><span class="party-name">${E(p[3])}</span><span class="tile-eu-groups">${(PARTY_EU[p[0]] || []).map(groupBadge).join('')}</span><strong class="party-main-value">${seat ? p[1] : fmt(p[2]) + '%'}</strong><small class="party-sub">${seat ? fmt(p[2]) + '% vote' : p[1] + ' seats'}</small><span class="party-check" aria-hidden="true">${coal.selected.has(p[0]) ? '✓' : '+'}</span></button>${coal.edit ? `<div class="party-edit"><label>Seats <input aria-label="${E(p[3])} seats" type="number" min="0" max="350" step="1" data-coal-edit="${i}" data-field="1" value="${p[1]}"></label><label>Vote % <input aria-label="${E(p[3])} vote share" type="number" min="0" max="100" step="0.1" data-coal-edit="${i}" data-field="2" value="${p[2]}"></label></div>` : ''}</div>`).join('')}</div><small class="eu-family-note">EU political families / alliances · * indicative or hypothetical link</small></div><div class="card sticky" id="coal-result"></div></div>`;
    coalResult();
}
function hemi() {
    const W = 620, H = 340, cx = 310, cy = 286, r = 224, sw = 74, seat = coal.measure === 'seats', field = seat ? 1 : 2, max = seat ? 350 : 100, total = sum(coal.rows.map(p => p[field])), scale = Math.max(max, total), any = coal.selected.size > 0;
    const order = ['PCTE', 'PH', 'Podemos', 'FA', 'AA', 'Compromís', 'ERC', 'EH Bildu', 'BNG', 'PACMA', 'PSOE', 'MJ', 'D21', 'TE', 'PNV', 'CC', 'Junts', 'UPN', 'Unassigned', 'Other', 'PP', 'SALF', 'Vox', 'FO', 'FEJONS'];
    let rows = [...coal.rows];
    if (total < max)
        rows.push(['Unassigned', max - total, max - total, 'Unassigned']);
    rows.sort((a, b) => (order.includes(a[0]) ? order.indexOf(a[0]) : order.indexOf('Other')) - (order.includes(b[0]) ? order.indexOf(b[0]) : order.indexOf('Other')));
    const pt = t => {
        const a = Math.PI - (t / scale) * Math.PI;
        return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    };
    let track = `M ${pt(0).join(' ')} A ${r} ${r} 0 0 1 ${pt(scale).join(' ')}`;
    let start = 0;
    let arcs = rows.filter(p => p[field] > 0).map(p => {
        const a = pt(start), b = pt(start + p[field]);
        const d = `M ${a.join(' ')} A ${r} ${r} 0 0 1 ${b.join(' ')}`;
        start += p[field];
        const tip = p[3] + ': ' + (seat ? p[field] + ' seats' : fmt(p[field]) + '%');
        return `<path d="${d}" stroke="${coalColor(p[0])}" stroke-width="${sw}" fill="none" stroke-linecap="butt" class="coal-dot" opacity="${any && !coal.selected.has(p[0]) ? .18 : 1}" ${p[0] !== 'Unassigned' ? `data-coal-dot="${E(p[0])}" tabindex="0" role="button" aria-label="${E(tip)}" aria-pressed="${coal.selected.has(p[0])}"` : ''} data-tip="${E(tip)}"/>`;
    }).join('');
    const midX = cx + (r - sw / 2) * Math.cos(Math.PI - (seat ? 176 : 50) / scale * Math.PI), midY = cy - (r - sw / 2) * Math.sin(Math.PI - (seat ? 176 : 50) / scale * Math.PI), outerX = cx + (r + sw / 2 + 4) * Math.cos(Math.PI - (seat ? 176 : 50) / scale * Math.PI), outerY = cy - (r + sw / 2 + 4) * Math.sin(Math.PI - (seat ? 176 : 50) / scale * Math.PI);
    const centerText = any ? sum(rows.filter(p => coal.selected.has(p[0])).map(p => p[field])) : total;
    let body = `<path d="${track}" stroke="#214a70" stroke-width="${sw}" fill="none" stroke-linecap="butt" opacity=".9"/>${arcs}<line x1="${outerX}" y1="${outerY}" x2="${midX}" y2="${midY}" stroke="#EAB00F" stroke-width="2" stroke-dasharray="4 5" opacity=".75"/><text x="${cx}" y="14" fill="#EAB00F" font-size="12" text-anchor="middle" font-weight="700">${seat ? '176 seats' : '50%'}</text><text x="${cx}" y="185" text-anchor="middle" fill="#fff" font-size="54" font-weight="800">${seat ? fmt(centerText, 0) : fmt(centerText) + '%'}</text><text x="${cx}" y="208" text-anchor="middle" fill="#adc2d8" font-size="12">${any ? 'Selected coalition' : seat ? 'Congress of Deputies' : 'National popular vote'}</text>`;
    return svg('hemicycle', W, H, body);
}
function coalDualBars(selected) {
    const ids = new Set(selected.map(p => p[0]));
    const order = ['PCTE', 'PH', 'Podemos', 'FA', 'AA', 'Compromís', 'ERC', 'EH Bildu', 'BNG', 'PACMA', 'PSOE', 'MJ', 'D21', 'TE', 'PNV', 'CC', 'Junts', 'UPN', 'Unassigned', 'Other', 'PP', 'SALF', 'Vox', 'FO', 'FEJONS'];
    const rows = [...coal.rows].sort((a, b) => (order.includes(a[0]) ? order.indexOf(a[0]) : order.indexOf('Other')) - (order.includes(b[0]) ? order.indexOf(b[0]) : order.indexOf('Other')));
    return `<div class="dual-progress">${[[1, 350, 176, 'Seats'], [2, 100, 50, 'Vote share']].map(([field, max, threshold, label]) => {
        let total = sum(rows.map(p => p[field])), yes = sum(selected.map(p => p[field])), scale = Math.max(max, total), valid = Math.abs(total - max) < (field === 1 ? .001 : .051), passes = field === 1 ? yes >= 176 : yes > 50 + 1e-8, start = 0;
        let last = rows.filter(p => ids.has(p[0]) && p[field] > 0).at(-1)?.[0];
        let segments = rows.map(p => {
            let value = ids.has(p[0]) ? p[field] : 0, w = value / scale * 100, left = start;
            start += w;
            return `<span class="coal-segment ${p[0] === last ? 'last' : ''}" data-coal-segment="${field}-${E(p[0])}" style="left:${left}%;width:${w}%;background:${coalColor(p[0])}" ${value ? `data-tip="${E(p[3] + ': ' + (field === 1 ? value + ' seats' : fmt(value) + '%'))}"` : ''}>${w >= 8 ? (field === 1 ? value : fmt(value) + '%') : ''}</span>`;
        }).join('');
        return `<div class="dual-row" data-dual-field="${field}"><div class="dual-label"><b>${label}</b><strong>${field === 1 ? yes + ' / 350' : fmt(yes) + '%'}</strong><span class="dual-verdict ${valid && passes ? 'pass' : ''}">${!valid ? 'Check totals' : passes ? 'Majority ✓' : 'No majority'}</span></div><div class="coal-progress dual-track"><div class="dual-clip">${segments}</div><i style="left:${threshold / scale * 100}%"></i></div><div class="coal-scale"><span>0</span><b>${field === 1 ? '176 seats' : '50%'}</b><span>${max}${field === 2 ? '%' : ''}</span></div></div>`;
    }).join('')}</div>`;
}
function coalResult() {
    const seat = coal.measure === 'seats', field = seat ? 1 : 2, max = seat ? 350 : 100, threshold = seat ? 176 : 50, selected = coal.rows.filter(p => coal.selected.has(p[0])), total = sum(coal.rows.map(p => p[field])), yes = sum(selected.map(p => p[field])), valid = Math.abs(total - max) < (seat ? .001 : .051), passes = seat ? yes >= 176 : yes > 50 + 1e-8, remaining = seat ? Math.max(0, 176 - yes) : Math.max(0, 50 - yes);
    let node = document.querySelector('#coal-result');
    if (!node)
        return;
    const oldDotOpacity = [...node.querySelectorAll('.coal-dot')].map(e => +e.getAttribute('opacity'));
    const oldProgress = new Map([...node.querySelectorAll('[data-coal-segment]')].map(el => [el.dataset.coalSegment, { left: el.style.left, width: el.style.width }]));
    let format = n => seat ? fmt(n, 0) : fmt(n) + '%';
    let chart = hemi();
    node.innerHTML = `<div class="charthead"><div><h2>${seat ? 'Congress of Deputies' : 'National popular vote'}</h2></div>${exportButton('hemicycle')}</div>${chart}<div class="coal-big"><div><small>Selected ${seat ? 'seats' : 'vote share'}</small><strong>${format(yes)}<span> / ${max}${seat ? '' : '%'}</span></strong></div><div class="coal-verdict ${valid && passes ? 'pass' : ''}">${!valid ? 'Check totals' : passes ? 'Majority ✓' : 'No majority'}</div></div>${coalDualBars(selected)}<div class="coal-detail">${!valid ? `Assigned ${format(total)} · must total ${max}${seat ? '' : '%'}` : passes ? (seat ? `${yes - 176} seats above the threshold` : `${fmt(yes - 50)} pp above 50%`) : seat ? `${remaining} more seats needed` : (remaining < 1e-8 ? 'More than 50% required' : `${fmt(remaining)} pp to reach 50%; a majority requires more`)} </div><div class="selected-parties">${selected.length ? selected.map(p => `<button class="selected-pill" data-coal-party="${coal.rows.indexOf(p)}" style="--party:${coalColor(p[0])}">${logo(p)} ${E(p[3])} <b>${format(p[field])}</b> ×</button>`).join('') : '<span class="muted">Click a party to build a majority.</span>'}</div><div class="coal-source-link"><a href="${CO.source}" target="_blank" rel="noopener">ElectoPromedio ↗</a></div>`;
    if (!reduced()) {
        node.querySelectorAll('[data-coal-segment]').forEach(bar => {
            const old = oldProgress.get(bar.dataset.coalSegment);
            bar.animate([{ left: old?.left || bar.style.left, width: old?.width || '0%' }, { left: bar.style.left, width: bar.style.width }], { duration: 420, easing: 'cubic-bezier(.2,.75,.2,1)' });
        });
        node.querySelectorAll('.coal-dot').forEach((dot, i) => {
            const before = oldDotOpacity[i], after = +dot.getAttribute('opacity');
            if (before != null && before !== after)
                dot.animate([{ opacity: before }, { opacity: after }], { duration: 280, easing: 'ease-out' });
        });
    }
    updateCoalTiles();
}
function updateCoalTiles() {
    app.querySelectorAll('[data-invest-preset]').forEach(b => {
        const keys = INVEST_PRESETS[b.dataset.investPreset];
        const on = coal.selected.size === keys.length && keys.every(k => coal.selected.has(k));
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
    });
    app.querySelectorAll('.party-select').forEach(b => {
        const on = coal.selected.has(coal.rows[+b.dataset.coalParty][0]);
        b.classList.toggle('selected', on);
        b.setAttribute('aria-pressed', on);
        b.querySelector('.party-check').textContent = on ? '✓' : '+';
        let p = coal.rows[+b.dataset.coalParty];
        b.querySelector('.party-sub').textContent = coal.measure === 'seats' ? fmt(p[2]) + '% vote' : p[1] + ' seats';
        b.querySelector('.party-main-value').textContent = coal.measure === 'seats' ? p[1] : fmt(p[2]) + '%';
    });
    app.querySelectorAll('[data-bloc]').forEach(b => {
        let on = blocKeys(b.dataset.bloc).every(k => coal.selected.has(k));
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
    });
}
function sourcePage() {
    const newLinks = [
        ['Participation', 'Ministry of Interior · turnout reports', '2026 provincial snapshots and national updates.', 'https://resultados.29neleccionesgenerales.es/avances?territories.advance=14%3A00'],
        ['Participation', 'El País · 14:00', 'Historical series from 1979.', 'https://elpais.com/espana/elecciones-generales/2026-11-29/datos-de-participacion-de-las-elecciones-generales-del-29-n.html'],
        ['Participation', 'El País · 18:00', 'Historical series and reported 68.1% national figure.', 'https://elpais.com/espana/elecciones-generales/2026-11-29/datos-de-participacion-de-las-elecciones-generales-del-29-n-a-las-1800.html'],
        ['Participation', 'Mapa Electoral · province comparison', '14:00 changes for the ten provinces missing from the supplied snapshot; rounded to one decimal.', 'https://mapaelectoral.es/actualidad/participacion-elecciones-generales-2026/'],
        ['Participation', 'Estrella Digital · all provinces', '14:00 turnout for the ten provinces missing from the supplied snapshot.', 'https://www.estrelladigital.es/espana/participacion-elecciones-29n-comunidades-provincias-comparativa-2023/20261129150756454084.amp.html'],
        ['Participation', 'Mapa Electoral · historical resident turnout', 'Final resident-electorate series, 1977–2023, excluding CERA.', 'https://mapaelectoral.es/actualidad/participacion-elecciones-generales-29n-prevision/'],
        ['Polling error 2023', 'Polling Forecast · final polls', 'Last pre-election estimates for the four major parties.', 'https://www.pollingforecast.com/es/accuracy?lang=en&tab=regional'],
        ['Polling error 2023', 'Voto Municipal · 2023 polls', 'Cross-check and ElectoPanel estimate of 17 July.', 'https://votomunicipal.es/encuestas/2023/'],
        ['Polling error 2023', 'Electomanía · Encuestómetro', 'Historical comparison of polling errors.', 'https://electomania.es/encuestometro-23j23/'],
        ['Polling error 2023', 'Final election results · AS', 'National vote shares after the overseas count.', 'https://as.com/actualidad/politica/espana/elecciones/generales/2023/congreso/']
    ];
    const links = [...D.links, ...newLinks];
    let groups = [...new Set(links.map(l => l[0]))];
    app.innerHTML = hero('05 / Sources', 'Research library', 'Original charts, polling sources, historical results and tools.', 'SOURCE INDEX') + `` + groups.map(g => `<div class="sourcegroup"><h2>${E(g)}</h2><div class="sourcegrid">${links.filter(l => l[0] === g).map(([_, name, desc, url]) => `<a class="sourceitem" href="${E(url)}" target="_blank" rel="noopener"><b>${E(name)} ↗</b><small>${E(desc)}</small></a>`).join('')}</div></div>`).join('') + `<div class="sourcegroup"><h2>Historical governments and provincial maps</h2><div class="sourcegrid">${[['Congress — Investiture votes', 'Official totals for successful and unsuccessful investiture votes.', 'https://www.congreso.es/es/cem/sesiones-de-investidura'], ['Historia Electoral — Historical vote shares', 'National results and party-level parliamentary votes.', 'https://www.historiaelectoral.com/porcentaje.html'], ['Historia Electoral — Investiture and confidence votes', 'Party-by-party investiture votes and the 2018 motion of no confidence.', 'https://www.historiaelectoral.com/inv.html'], ['Mapa Electoral — Basque Country', 'Historical provincial winners used to cross-check the supplied maps.', 'https://mapaelectoral.es/actualidad/pais-vasco-historia-electoral/'], ['Mapa Electoral — Canary Islands', 'Historical winners by constituency.', 'https://mapaelectoral.es/actualidad/canarias-historia-electoral/'], ['Mapa Electoral — Balearic Islands', 'Historical winners by constituency.', 'https://mapaelectoral.es/actualidad/baleares-historia-electoral/'], ['Mapa Electoral — Ceuta and Melilla', 'Historical election winners in both autonomous cities.', 'https://mapaelectoral.es/actualidad/ceuta-melilla-participacion-29n/']].map(([n, d, u]) => `<a class="sourceitem" href="${E(u)}" target="_blank" rel="noopener"><b>${E(n)} ↗</b><small>${E(d)}</small></a>`).join('')}</div></div>`;
}
function calcPage() {
    app.innerHTML = hero('04 / Seat projection', 'ElectoCalculadora', 'Explore provincial seat allocation using Electomanía’s independent calculator.', 'EXTERNAL TOOL') + `<div class="card"><h2>Electomanía 29N election calculator</h2><div class="toolbar"><a class="primary" style="display:inline-block;background:var(--gold);color:#082c50;padding:12px 18px;border-radius:9px;font-weight:700" target="_blank" rel="noopener" href="https://electomania.es/electocalculadora29n/">Open ElectoCalculadora ↗</a></div></div>`;
}
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let animToken = 0;
function visualBox(el) {
    let tx = 0, ty = 0, sx = 1;
    if (el.getAnimations && el.getAnimations().length) {
        const t = getComputedStyle(el).transform;
        if (t && t !== 'none') { const m = new DOMMatrix(t); tx = m.e; ty = m.f; sx = m.a; }
    }
    return { tx, ty, sx };
}
function snapshot() {
    let m = new Map();
    for (const el of app.querySelectorAll('[data-motion],[data-label],[data-point]')) {
        const kind = el.hasAttribute('data-motion') ? 'motion' : el.hasAttribute('data-label') ? 'label' : 'point';
        let key = el.dataset[kind], id = el.closest('svg')?.id || '';
        const v = visualBox(el);
        let data = { x: +el.getAttribute('x') + v.tx, y: +el.getAttribute('y') + v.ty, w: +el.getAttribute('width') * v.sx, cx: +el.getAttribute('cx') + v.tx, cy: +el.getAttribute('cy') + v.ty, n: +(el.dataset.current ?? el.dataset.value) };
        m.set(id + '|' + kind + '|' + key, data);
        if (!m.has(kind + '|' + key))
            m.set(kind + '|' + key, data);
        else
            m.set(kind + '|' + key, null);
    }
    return m;
}
function animateCharts(old = new Map()) {
    ++animToken;
    if (reduced())
        return;
    const EASE = 'cubic-bezier(.215,.61,.355,1)', DUR = 540;
    const nodes = app.querySelectorAll('.chart [data-motion],.chart [data-label],.chart [data-point]');
    for (const el of nodes) {
        const kind = el.hasAttribute('data-motion') ? 'motion' : el.hasAttribute('data-label') ? 'label' : 'point', key = el.dataset[kind], id = el.closest('svg')?.id || '';
        const before = old.get(id + '|' + kind + '|' + key) || old.get(kind + '|' + key);
        if (kind === 'motion') {
            const x = +el.getAttribute('x'), w = +el.getAttribute('width');
            const a = before ? before.x : x, b = before ? before.w : 0;
            if (w <= 0 || (a === x && b === w))
                continue;
            el.style.transformBox = 'fill-box';
            el.style.transformOrigin = '0 50%';
            el.animate([{ transform: `translateX(${a - x}px) scaleX(${b / w})` }, { transform: 'none' }], { duration: DUR, easing: EASE });
        }
        else if (kind === 'label') {
            const x = +el.getAttribute('x');
            if (before) {
                const d = before.x - x;
                if (d)
                    el.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: DUR, easing: EASE });
            }
            else
                el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR / 2, easing: 'ease-out' });
        }
        else if (before) {
            const x = +el.getAttribute('cx'), y = +el.getAttribute('cy');
            if (before.cx !== x || before.cy !== y)
                el.animate([{ transform: `translate(${before.cx - x}px,${before.cy - y}px)` }, { transform: 'none' }], { duration: DUR, easing: EASE });
        }
    }
    for (const chart of app.querySelectorAll('.chart')) {
        if (!old.size)
            chart.animate([{ opacity: .70 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
        if (!chart.querySelector('[data-motion]')) {
            for (const [i, e] of [...chart.querySelectorAll('.hoverable')].entries()) {
                if (!e.hasAttribute('data-point') || !old.size)
                    e.animate([{ opacity: .1 }, { opacity: 1 }], { duration: 360, delay: Math.min(i * 8, 150), fill: 'backwards' });
            }
        }
    }
}
function redraw(fn) {
    document.querySelector('#tooltip').hidden = true;
    const old = snapshot(), tabs = tabSnapshot(), y = window.scrollY, focused = document.activeElement?.dataset;
    fn();
    if (focused) {
        let b = [...app.querySelectorAll('button')].find(x => Object.keys(focused).length && Object.keys(focused).every(k => x.dataset[k] === focused[k]));
        b?.focus({ preventScroll: true });
    }
    window.scrollTo({ top: Math.min(y, document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
    animateCharts(old);
    animateTabs(tabs);
}
function page() {
    let p = location.hash.slice(1) || 'history';
    if (!['history', 'profiles', 'coalition', 'sources', 'calculator', 'polls', 'systems', 'exit', 'trends', 'model', 'parties', 'participation', 'pollerror'].includes(p))
        p = 'history';
    document.querySelectorAll('.top nav a').forEach(a => {
        a.classList.toggle('active', (a.dataset.page === p || (['exit', 'trends', 'model', 'pollerror'].includes(p) && a.dataset.page === 'polls')));
        if ((a.dataset.page === p || (['exit', 'trends', 'model', 'pollerror'].includes(p) && a.dataset.page === 'polls')))
            a.setAttribute('aria-current', 'page');
        else
            a.removeAttribute('aria-current');
    });
    ({ history: historyPage, participation: participationPage, pollerror: pollErrorPage, profiles: profilePage, coalition: coalitionPage, sources: sourcePage, calculator: calcPage, polls: pollPage, systems: systemsPage, exit: exitPollPage, trends: pollTrendsPage, model: electoralModelPage, parties: V20.partiesPage }[p])();
    document.querySelector('#tooltip').hidden = true;
    animateCharts();
    animateTabs();
}
window.addEventListener('hashchange', () => {
    page();
    window.scrollTo({ top: 0 });
});
function present(id) {
    const el = document.getElementById(id);
    if (!el)
        return;
    const card = el.closest(".card"), dialog = document.createElement("dialog");
    dialog.className = "present-dialog";
    dialog.innerHTML = `<div class="present-header"><div><h2>${E(card?.querySelector("h2")?.textContent || "Chart")}</h2><p class="sub">${E(card?.querySelector(".sub")?.textContent || "")}</p></div><button aria-label="Close presentation">Close ×</button></div>${card?.querySelector(".legend")?.outerHTML || ""}<div class="present-chart"></div>`;
    const clone = el.cloneNode(true);
    clone.removeAttribute("id");
    const ids = new Map();
    clone.querySelectorAll('[id]').forEach(node => {
        ids.set(node.id, 'present-' + node.id);
        node.id = ids.get(node.id);
    });
    for (const node of [clone, ...clone.querySelectorAll('*')]) {
        for (const attr of [...node.attributes]) {
            let value = attr.value.replace(/url\(#([^)]*)\)/g, (match, id) => ids.has(id) ? `url(#${ids.get(id)})` : match);
            if ((attr.name === 'href' || attr.name === 'xlink:href') && value.startsWith('#') && ids.has(value.slice(1))) {
                value = '#' + ids.get(value.slice(1));
            }
            if (value !== attr.value)
                node.setAttribute(attr.name, value);
        }
    }
    dialog.querySelector(".present-chart").append(clone);
    dialog.querySelectorAll(".legend button").forEach(b => {
        b.disabled = true;
    });
    dialog.querySelector(".present-header button").onclick = () => dialog.close();
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
}
function exportSVG(id) {
    const el = document.getElementById(id);
    if (!el)
        return;
    let xml = new XMLSerializer().serializeToString(el);
    let blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = id + '.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 500);
}
app.addEventListener('click', e => {
    const province = e.target.closest('#province-map .province-shape');
    if (province) {
        let r = province.getBoundingClientRect();
        showtip(province, e.clientX || r.x + r.width / 2, e.clientY || r.y + r.height / 2);
        return;
    }
    const dot = e.target.closest('[data-coal-dot]');
    if (dot) {
        const k = dot.dataset.coalDot;
        coal.selected.has(k) ? coal.selected.delete(k) : coal.selected.add(k);
        coalResult();
        return;
    }
    let b = e.target.closest('button');
    if (!b)
        return;
    let d = b.dataset;
    if (d.govSupport) {
        let tabs = tabSnapshot();
        govSupport = d.govSupport === 'on';
        const slot = document.querySelector('#gov-history-slot');
        slot.innerHTML = governmentHistory();
        animateTabs(tabs);
    }
    else if (d.mapYear != null) {
        let tabs = tabSnapshot();
        mapState.mode = 'single';
        mapState.year = d.mapYear;
        document.querySelector('#map-history-slot').innerHTML = mapsHistory();
        animateTabs(tabs);
    }
    else if (d.mapMode) {
        let tabs = tabSnapshot();
        mapState.mode = d.mapMode;
        document.querySelector('#map-history-slot').innerHTML = mapsHistory();
        animateTabs(tabs);
    }
    else if (d.coalParty != null) {
        let k = coal.rows[+d.coalParty][0];
        coal.selected.has(k) ? coal.selected.delete(k) : coal.selected.add(k);
        coalResult();
    }
    else if (d.coalMode) {
        coal.measure = d.coalMode;
        redraw(coalitionPage);
    }
    else if (d.coalCls) {
        if (coal.cls !== d.coalCls) {
            const complete = ['left', 'right'].filter(k => blocKeys(k).every(x => coal.selected.has(x)));
            complete.forEach(k => blocKeys(k).forEach(x => coal.selected.delete(x)));
            coal.cls = d.coalCls;
            complete.forEach(k => blocKeys(k).forEach(x => coal.selected.add(x)));
        }
        redraw(coalitionPage);
    }
    else if (d.bloc) {
        let keys = blocKeys(d.bloc), on = keys.every(k => coal.selected.has(k));
        if (on) {
            keys.forEach(k => coal.selected.delete(k));
        }
        else {
            blocKeys(d.bloc === 'left' ? 'right' : 'left').forEach(k => coal.selected.delete(k));
            keys.forEach(k => coal.selected.add(k));
        }
        coalResult();
    }
    else if (b.id === 'reset-selection') {
        coal.selected.clear();
        coalResult();
    }
    else if (b.id === 'edit-coal') {
        if (!coal.custom)
            startCustomPoll();
        else
            coal.edit = !coal.edit;
        redraw(coalitionPage);
    }
    else if (b.id === 'restore-poll') {
        if (typeof loadCoalPoll === 'function')
            loadCoalPoll();
        else {
            coal.rows = CO.rows.map(r => [...r]);
            coal.custom = false;
        }
        redraw(coalitionPage);
    }
    else if (d.gapToggle) {
        profile.gapOpen = !profile.gapOpen;
        app.querySelectorAll('.gender-disclosure:not(.bx-gender-age)').forEach(el => {
            el.classList.toggle('open', profile.gapOpen);
            el.querySelector('button').setAttribute('aria-expanded', profile.gapOpen);
            el.querySelector('.gender-reveal').inert = !profile.gapOpen;
        });
    }
    else if (d.pollOrder) {
        pollState.order = d.pollOrder;
        redraw(pollPage);
    }
    else if (d.coalTab) {
        coalTab = d.coalTab;
        redraw(coalitionPage);
    }
    else if (d.investPreset) {
        let key = d.investPreset;
        coal.selected = new Set(INVEST_PRESETS[key]);
        coalResult();
    }
    else if (d.ideologyFilter) {
        ideologyFilter = d.ideologyFilter;
        redraw(coalitionPage);
    }
    else if (d.pollView) {
        pollState.view = d.pollView;
        redraw(pollPage);
    }
    else if (d.pollBase) {
        pollState.base = d.pollBase;
        redraw(pollPage);
    }
    else if (d.h) {
        h[d.h] = d.val;
        redraw(historyPage);
    }
    else if (d.topic) {
        profile.topic = d.topic;
        profile.source = '';
        redraw(profilePage);
    }
    else if (d.source) {
        profile.source = d.source;
        redraw(profilePage);
    }
    else if (d.legend) {
        let arr = profile.hidden[d.legend] || [];
        profile.hidden[d.legend] = arr.includes(d.key) ? arr.filter(k => k !== d.key) : [...arr, d.key];
        redraw(profilePage);
    }
    else if (d.present) {
        present(d.present);
    }
    else if (d.export) {
        exportSVG(d.export);
    }
});
app.addEventListener('change', e => {
    let t = e.target;
    if (t.id === 'include-poll') {
        h.include = t.checked;
        redraw(historyPage);
    }
    else if (t.id === 'trend') {
        h.trend = t.checked;
        redraw(historyPage);
    }
    else if (t.id === 'tie') {
        h[h.measure === 'seats' ? 'tieSeats' : 'tieVote'] = Number(t.value);
        redraw(historyPage);
    }
    else if (t.dataset.coalEdit != null) {
        t.value = coal.rows[+t.dataset.coalEdit][+t.dataset.field];
    }
});
app.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.coalEdit != null) {
        let p = coal.rows[+t.dataset.coalEdit], field = +t.dataset.field, n = Math.max(0, Math.min(field === 1 ? 350 : 100, Number(t.value) || 0));
        p[field] = field === 1 ? Math.trunc(n) : Math.round(n * 10) / 10;
        coal.custom = true;
        app.querySelector('.coal-source').textContent = 'Custom scenario';
        coalResult();
    }
});
const tooltip = document.querySelector('#tooltip');
function showtip(t, x, y) {
    tooltip.textContent = t.dataset.tip;
    tooltip.hidden = false;
    let w = tooltip.offsetWidth, hh = tooltip.offsetHeight;
    tooltip.style.left = Math.max(4, Math.min(innerWidth - w - 5, x + 13)) + 'px';
    tooltip.style.top = Math.max(4, Math.min(innerHeight - hh - 5, y + 13)) + 'px';
}
document.addEventListener('pointermove', e => {
    let t = e.target.closest('[data-tip]');
    if (t)
        showtip(t, e.clientX, e.clientY);
    else
        tooltip.hidden = true;
});
document.addEventListener('focusin', e => {
    let t = e.target.closest('[data-tip]');
    if (t) {
        let r = t.getBoundingClientRect();
        showtip(t, r.x + r.width / 2, r.y + r.height / 2);
    }
});
document.addEventListener('focusout', () => tooltip.hidden = true);
document.addEventListener('scroll', () => tooltip.hidden = true, true);
app.addEventListener('keydown', e => {
    if (e.target.matches('[data-coal-dot]') && ['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
});
const PD = window.POLL_DATA, pollState = { base: 'pre', view: 'compare', order: 'original' };
function pollRows() {
    if (pollState.view === 'error') {
        let rows = PD.rows.filter(r => r.final23 != null && r.latest != null);
        return pollState.order === 'accuracy' ? rows.sort((a, b) => Math.abs(a.final23 - PD.actual23) - Math.abs(b.final23 - PD.actual23) || a.name.localeCompare(b.name)) : rows;
    }
    return PD.rows.filter(r => r.latest != null && (pollState.base === 'pre' ? r.preEligible : r.final23 != null));
}
function pollPage() {
    const corrected = pollState.view === 'error', base = pollState.base;
    const rows = pollRows();
    let baseTitle = { pre: 'Election call · ≤ 5 Oct 2026', final23: 'Final 2023 polls' }[base];
    const controls = `<div class="poll-controls sticky-tools"><div class="seg" role="group" aria-label="Comparison view">${[['compare', 'Compare gaps'], ['error', 'Repeat 2023 errors']].map(([v, t]) => `<button data-poll-view="${v}" class="${pollState.view === v ? 'active' : ''}" aria-pressed="${pollState.view === v}">${t}</button>`).join('')}</div>${corrected ? `<div class="seg" role="group" aria-label="Sort by historical accuracy">${[['original', 'Original order'], ['accuracy', '2023 accuracy']].map(([v, t]) => `<button data-poll-order="${v}" class="${pollState.order === v ? 'active' : ''}" aria-pressed="${pollState.order === v}">${t}</button>`).join('')}</div>` : `<div class="seg" role="group" aria-label="Baseline">${[['pre', 'Election called'], ['final23', '2023 final vs 2026 final']].map(([v, t]) => `<button data-poll-base="${v}" class="${base === v ? 'active' : ''}" aria-pressed="${base === v}">${t}</button>`).join('')}</div>`}</div>`;
    let chart = pollChart();
    let meanLatest = mean(rows.map(r => r.latest)), meanAdjusted = mean(rows.filter(r => r.final23 != null && r.latest != null).map(r => r.latest - r.final23 + PD.actual23));
    app.innerHTML = hero('SPAIN · POLLING ANALYSIS', 'The race for first place', '', 'PP − PSOE · PERCENTAGE POINTS') + pollNavigation('gaps') + `<div class="card poll-card">${controls}<div class="charthead"><div><h2>${corrected ? 'What if pollsters repeat their 2023 errors?' : 'PP–PSOE gap by pollster'}</h2><p class="poll-caption">${corrected ? 'Hypothetical scenario · not a forecast' : baseTitle + ' vs latest by 23 Nov 2026'}</p></div>${exportButton('poll-gap-chart')}</div><div class="poll-legend">${corrected ? '<span><i style="background:#e94352"></i> PSOE lead</span><span><i style="background:#2685df"></i> PP lead</span>' : `<span><i style="background:linear-gradient(90deg,#b95669 50%,#3977bb 50%)"></i> ${E(baseTitle)}</span><span><i style="background:linear-gradient(90deg,#ff6274 50%,#69c5f0 50%)"></i> Latest 2026</span>${base !== 'pre' ? '<span><i class="dash"></i> Actual 2023: PP +1.37 pp</span>' : ''}`}</div>${chart}</div>`;
}
function pollChart() {
    const corrected = pollState.view === 'error', base = pollState.base, rows = pollRows(), W = 1100, L = corrected && pollState.order === 'accuracy' ? 295 : 232, R = 1030, T = 45, step = corrected ? 29 : 37, H = T + step * (rows.length + (corrected ? 1 : 0)) + 26, range = 12, X = n => L + (n + range) / (2 * range) * (R - L), zero = X(0);
    let body = txt(X(-7), 15, '◀ PSOE lead', { anchor: 'middle', weight: 700, fill: '#ff7781', size: 14 }) + txt(X(7), 15, 'PP lead ▶', { anchor: 'middle', weight: 700, fill: '#80caff', size: 14 });
    for (let n = -10; n <= 10; n += 5) {
        body += line(X(n), T - 8, X(n), H - 10, n === 0 ? '#dbe8f3' : '#42617d', `stroke-width="${n === 0 ? 1.8 : 0.7}" opacity="${n === 0 ? .85 : .55}"`) + txt(X(n), 34, sign(n, 0), { anchor: 'middle', size: 11, fill: '#aec9df' });
    }
    function addBar(r, v, y, series) {
        if (v == null)
            return txt(zero + 7, y + 10, '—', { fill: '#91a8bf', size: 11 });
        const x = X(Math.min(v, 0)), w = Math.abs(X(v) - zero), shade = series === 'old' ? (v < 0 ? '#b95669' : '#3977bb') : (v < 0 ? '#ff6274' : '#69c5f0'), c = corrected ? (v < 0 ? '#f45164' : '#54b5ed') : shade, tip = corrected ? `${r.name}: ${sign(r.latest)} − (${sign(r.final23)} − ${PD.actual23}) = ${sign(v)} pp` : `${r.name} · ${series === 'old' ? (base === 'pre' ? r.preDate + ' 2026' : base === 'week' ? r.weekDate + ' 2023' : 'Final 2023 reference') : r.latestDate + ' 2026 · Electomanía'}: ${sign(v)} pp`;
        return barseg(x, y, w, corrected ? 16 : 11, c, tip, r.name + '-' + series, v, 100, 'rx="4"') + txt(X(v) + (v < 0 ? -6 : 6), y + (corrected ? 12 : 9), sign(v), { anchor: v < 0 ? 'end' : 'start', size: 11, weight: 700, fill: v < 0 ? '#ff8c96' : '#a4dcff' });
    }
    if (corrected && pollState.order === 'accuracy')
        body += txt(L - 8, 34, '2023 error', { anchor: 'end', size: 10, fill: '#eac55e' });
    rows.forEach((r, i) => {
        let y = T + i * step;
        body += rect(12, y - 3, R + 11, step, '#ffffff', '', 'fill-opacity="' + (i % 2 ? .045 : .012) + '" rx="4"') + line(15, y + step - 3, R + 20, y + step - 3, '#81a6c6', 'stroke-width="1" opacity=".38"') + txt(20, y + (corrected ? 15 : 20), r.name, { size: 13, weight: 600 });
        if (corrected) {
            if (pollState.order === 'accuracy')
                body += txt(L - 8, y + 15, fmt(Math.abs(r.final23 - PD.actual23), 2) + ' pp', { anchor: 'end', size: 10, fill: '#eac55e' });
            body += addBar(r, r.latest - r.final23 + PD.actual23, y + 2, 'adjusted');
        }
        else {
            body += addBar(r, r[base], y, 'old') + addBar(r, r.latest, y + 15, 'latest');
        }
    });
    if (corrected) {
        let avg = mean(rows.map(r => r.latest - r.final23 + PD.actual23)), y = T + rows.length * step + 4;
        body += txt(20, y + 12, 'AVERAGE', { size: 14, weight: 800, fill: '#fff' }) + addBar({ name: 'Average', latest: mean(rows.map(r => r.latest)), final23: mean(rows.map(r => r.final23)) }, avg, y, 'adjusted');
    }
    else if (base !== 'pre') {
        body += line(X(PD.actual23), T - 7, X(PD.actual23), H - 9, '#EAB00F', 'stroke-width="2.5" stroke-dasharray="5 4" pointer-events="none"');
    }
    ;
    return svg('poll-gap-chart', W, H, body);
}
const TWO = [["1977", 29.315479040901515, 8.211873250720776], ["1979", 30.403195168227963, 5.893696902019713], ["1982", 48.11103903945447, 26.356755270465545], ["1986", 44.06154377988646, 25.974845516135563], ["1989", 39.60034121735665, 25.793178600116857], ["1993", 38.7849090686518, 34.763946587688025], ["1996", 37.6330517159517, 38.79221805269574], ["2000", 34.160100667391674, 44.52374307038133], ["2004", 42.58636463160848, 37.70820459800028], ["2008", 43.86786516019145, 39.93807932841919], ["2011", 28.76316805623058, 44.628596150148304], ["2015", 21.995343915646124, 28.70522848215006], ["2016", 22.63200070009859, 33.014537647032654], ["2019 A", 28.67461401161031, 16.692458574018893], ["2019 N", 27.999567816742427, 20.805476805643018], ["2023", 31.68215504101229, 33.05576896257697], ["2026*", 28.7, 31.3]];
const GOV = [
    ['1977', 'Adolfo Suárez', [['UCD', 165]], null, [], [], null, 'First appointed in 1976; formed a new government after the 1977 election, without a parliamentary investiture.'],
    ['1979', 'Adolfo Suárez', [['UCD', 168]], [['UCD', 168]], [['CD', 8], ['PSA', 5], ['UPN', 1], ['PAR', 1]], [['CiU', 8]], 176, '30 March 1979'],
    ['1981', 'Leopoldo Calvo-Sotelo', [['UCD', 165]], [['UCD', 165]], [['CD', 9], ['CiU', 9], ['PAR', 1], ['UPN', 1], ['UA', 1]], [], 176, '25 February 1981 · second vote after Suárez resigned; UCD group had 165 MPs, down from 168 elected in 1979'],
    ['1982', 'Felipe González', [['PSOE', 202]], [['PSOE', 200]], [['PCE', 4], ['CDS', 2], ['EE', 1]], [['CiU', 12], ['PNV', 8], ['ERC', 1]], 176, '1 December 1982 · 200 of 202 PSOE MPs voted yes; one absent, Congress president did not vote'],
    ['1986', 'Felipe González', [['PSOE', 184]], [['PSOE', 184]], [], [['PNV', 6]], 173, '23 July 1986 · 345 qualified MPs'],
    ['1989', 'Felipe González', [['PSOE', 175]], [['PSOE', 166]], [['AIC', 1]], [['PNV', 5], ['PAR', 1]], 167, '5 December 1989 · 332 seats available; 18 disputed seats; actual majority 167. Final PSOE result 175; full seat allocation restored in 1990'],
    ['1993', 'Felipe González', [['PSOE', 159]], [['PSOE', 159]], [['CiU', 17], ['PNV', 5]], [['PAR', 1]], 176, '9 July 1993'],
    ['1996', 'José María Aznar', [['PP', 156]], [['PP', 156]], [['CiU', 16], ['PNV', 5], ['CC', 4]], [['UV', 1]], 176, '4 May 1996'],
    ['2000', 'José María Aznar', [['PP', 183]], [['PP', 183]], [['CiU', 15], ['CC', 4]], [], 176, '26 April 2000'],
    ['2004', 'José Luis Rodríguez Zapatero', [['PSOE', 164]], [['PSOE', 164]], [['ERC', 8], ['IU', 5], ['CC', 3], ['BNG', 2], ['CHA', 1]], [['CiU', 10], ['PNV', 7], ['EA', 1], ['NaBai', 1]], 176, '16 April 2004'],
    ['2008', 'José Luis Rodríguez Zapatero', [['PSOE', 169]], [['PSOE', 169]], [], [['CiU', 10], ['PNV', 6], ['IU', 2], ['BNG', 2], ['CC', 2], ['NaBai', 1]], 176, '11 April 2008 · second vote'],
    ['2011', 'Mariano Rajoy', [['PP', 186]], [['PP', 186]], [['FAC', 1]], [['Amaiur', 7], ['PNV', 5], ['CC', 2]], 176, '20 December 2011 · PP electoral list includes 1 UPN MP; Foro Asturias supported separately; CC abstentions include Nueva Canarias'],
    ['2016', 'Mariano Rajoy', [['PP', 137]], [['PP', 137]], [['Cs', 32], ['CC', 1]], [['PSOE', 68]], 176, '29 October 2016 · second vote; PP electoral lists include 2 UPN and 1 Foro Asturias MP; 68 PSOE abstentions'],
    ['2018', 'Pedro Sánchez', [['PSOE', 85]], [['PSOE', 85]], [['UP', 71], ['ERC', 9], ['PDeCAT', 8], ['PNV', 5], ['EH Bildu', 2]], [['CC', 1]], 176, '1 June 2018 · successful no-confidence motion; PSOE electoral list includes 1 NC MP; UP electoral alliances include 4 Compromís MPs'],
    ['2019 N', 'Pedro Sánchez', [['PSOE', 120], ['UP', 35]], [['PSOE', 120], ['UP', 35]], [['PNV', 6], ['BNG', 1], ['Más País', 3], ['NC', 1], ['Teruel Existe', 1]], [['ERC', 13], ['EH Bildu', 5]], 176, '7 January 2020 · second vote; Más País includes 1 Compromís MP'],
    ['2023', 'Pedro Sánchez', [['PSOE', 121], ['Sumar', 31]], [['PSOE', 121], ['Sumar', 31]], [['ERC', 7], ['Junts', 7], ['EH Bildu', 6], ['PNV', 5], ['BNG', 1], ['CC', 1]], [], 176, '16 November 2023']
];
const HISTCOL = { UCD: '#18ad60', CDS: '#a8d450', AP: '#d9ce32', PP: color('PP'), PSOE: color('PSOE'), UP: '#8954bc', Sumar: '#d64b91', CiU: '#4859a0', PNV: '#268f60', PDPC: '#f7df2a', HB: '#e3a66a', Amaiur: '#91cfd9', Podemos: '#9852c0', ERC: '#e5aa29', 'Navarra Suma': '#ec9298', Vox: color('Vox'), 'Teruel Existe': '#36a77e', 'EH Bildu': color('EH Bildu'), CD: '#a4aeda', PSA: '#22af8b', PCE: '#d04248', EE: '#ce8769', PAR: '#d89558', UA: '#af96b7', AIC: '#54a8cf', UV: '#e0aa53', IU: '#bd5c72', CHA: '#ce884b', EA: '#73b48f', NaBai: '#a8b56b', FAC: '#5d9dcf', Cs: '#ef923b', PDeCAT: '#2ba8a5', NC: '#9cbc65', 'Más País': '#62b7a5', Compromís: '#f07534', UPN: '#4380b6', CC: '#09a7cc', Junts: '#03a99b', BNG: '#2398c8' };
const hc = k => HISTCOL[k] || color(k);
let govSupport = false;
let mapState = { mode: 'all', year: '2023' };
function twoPartyHistory() {
    const W = 1100, L = 115, bw = 962, top = 33, step = 29, H = top + TWO.length * step + 16;
    let out = '';
    for (let t = 0; t <= 100; t += 25) {
        let x = L + bw * t / 100;
        out += txt(x, 17, t + '%', { anchor: 'middle', size: 12, fill: '#c2d9eb' }) + line(x, 23, x, H - 10, '#69B2CA', 'stroke-opacity=".15"');
    }
    ;
    TWO.forEach(([y, s, p], i) => {
        let yy = top + i * step, start = L, body = '';
        out += txt(10, yy + 17, y, { size: 13, weight: y.endsWith('*') ? 700 : 500, fill: y.endsWith('*') ? '#EAB00F' : '#f1f5fa' });
        for (let [k, n] of [['PSOE', s], ['PP / AP', p], ['Others', 100 - s - p]]) {
            let w = bw * n / 100, key = 'two-' + y + '-' + k;
            body += rect(start, yy, w, 23, k === 'PP / AP' ? color('PP') : color(k), `${y} · ${k}: ${fmt(n, 1)}%`);
            if (w > 48)
                body += barlabel(start + w / 2, yy + 16, n, key, false, 12);
            start += w;
        }
        out += roundedStack('two-clip-' + i, L, yy, bw, 23, body);
    });
    out += line(L + bw * .5, 23, L + bw * .5, H - 9, '#EAB00F', 'stroke-width="2" stroke-dasharray="5 5" pointer-events="none"');
    return `<div class="card">${chartHead('The rise and decline of the two-party system', '', 'two-party-history')}<div class="legend"><span class="item"><i class="swatch" style="background:${color('PSOE')}"></i> PSOE</span><span class="item"><i class="swatch" style="background:${color('PP')}"></i> PP / AP</span><span class="item"><i class="swatch" style="background:${color('Others')}"></i> Others</span></div>${svg('two-party-history', W, H, out).replace('class="chart"', 'class="chart history-extra-chart"')}</div>`;
}
function governmentHistory() {
    const W = 1100, H = 435, L = 47, R = 1083, T = 30, B = 350, step = (R - L) / GOV.length, bw = step * .79, Y = n => B - (B - T) * n / 350;
    let out = '';
    for (let t of [0, 100, 176, 250, 350]) {
        out += line(L, Y(t), R, Y(t), t === 176 ? '#EAB00F' : '#69B2CA', t === 176 ? 'stroke-opacity=".95" stroke-dasharray="5 4" stroke-width="2"' : 'stroke-opacity=".18"') + txt(L - 7, Y(t) + 4, String(t), { anchor: 'end', size: 11, fill: t === 176 ? '#EAB00F' : '#c2d9eb' });
    }
    ;
    GOV.forEach((r, i) => {
        let [year, pm, elected, yes, external, abst, th, note] = r, x = L + i * step + (step - bw) / 2, base = 0, parts = govSupport ? (yes ? [...yes.map(p => [...p, 'government']), ...external.map(p => [...p, 'yes']), ...abst.map(p => [...p, 'abstain'])] : []) : elected.map(p => [...p, 'government']), g = sum((govSupport && yes ? yes : elected).map(p => p[1])), ycount = yes ? sum(yes.map(p => p[1])) + sum(external.map(p => p[1])) : null, abcount = sum(abst.map(p => p[1]));
        out += rect(x, T, bw, B - T, '#536b86', `${year} · ${pm}\n${govSupport && !yes ? 'No parliamentary investiture' : 'Other seats / absent / no votes'}`, 'rx="5" fill-opacity=".28"');
        let inner = '';
        parts.forEach(([k, n, status], j) => {
            let yy = Y(base + n), hh = (B - T) * n / 350, tip = `${year} · ${pm}\n${k}: ${n} ${status === 'abstain' ? 'abstentions' : status === 'yes' ? 'external yes votes' : govSupport && yes ? 'government yes votes' : 'government seats'}\n${note}`;
            inner += rect(x, yy, bw, hh, hc(k), tip, status === 'yes' ? 'stroke="#e6eef6" stroke-width=".7"' : '');
            if (status === 'abstain')
                inner += rect(x, yy, bw, hh, 'url(#gov-stripes)', '', 'pointer-events="none"');
            if (hh > 19)
                inner += txt(x + bw / 2, yy + hh / 2 + 4, String(n), { anchor: 'middle', size: 11, weight: 700, fill: '#fff', extra: 'pointer-events="none"' });
            base += n;
        });
        out += `<defs><clipPath id="gov-clip-${i}"><rect x="${x}" y="${T}" width="${bw}" height="${B - T}" rx="5"/></clipPath></defs><g clip-path="url(#gov-clip-${i})">${inner}</g>`;
        out += txt(x + bw / 2, B + 16, year, { anchor: 'middle', size: 11, weight: 600 });
        const names = { 'Adolfo Suárez': ['Suárez'], 'Leopoldo Calvo-Sotelo': ['Calvo-', 'Sotelo'], 'Felipe González': ['González'], 'José María Aznar': ['Aznar'], 'José Luis Rodríguez Zapatero': ['Zapatero'], 'Mariano Rajoy': ['Rajoy'], 'Pedro Sánchez': ['Sánchez'] };
        (names[pm] || [pm]).forEach((v, k) => out += txt(x + bw / 2, B + 33 + k * 12, v, { anchor: 'middle', size: 10, fill: '#c2d9eb' }));
        if (govSupport && yes) {
            out += txt(x + bw / 2, Math.max(T + 11, Y(base) - 6), String(ycount), { anchor: 'middle', size: 11, weight: 700, fill: '#fff', extra: `data-tip="${E(`${ycount} yes votes · ${abcount} abstentions · ${th !== 176 ? 'Actual majority threshold: ' + th + ' · ' : ''}${note}`)}"` });
        }
        else if (govSupport && !yes) {
            out += txt(x + bw / 2, Y(175), 'N/A', { anchor: 'middle', size: 11, weight: 700, fill: '#c2d9eb', extra: `data-tip="${E(note)}"` });
        }
        else if (!govSupport)
            out += txt(x + bw / 2, Math.max(T + 10, Y(g) - 5), String(g), { anchor: 'middle', size: 11, weight: 700, fill: '#fff' });
    });
    out += line(L, Y(176), R, Y(176), '#EAB00F', 'stroke-width="2" stroke-dasharray="5 4" pointer-events="none"');
    out = `<defs><pattern id="gov-stripes" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><path d="M0 0 V6" stroke="#fff" stroke-width="2.4" opacity=".7"/></pattern></defs>` + out;
    return `<div class="card"><div class="charthead"><h2>Parliamentary strength of Spanish governments since 1977</h2>${exportButton('government-history')}</div><div class="gov-controls"><div class="legend">${['UCD', 'PSOE', 'PP', 'UP', 'Sumar'].map(k => `<span class="item"><i class="swatch" style="background:${hc(k)}"></i>${k}</span>`).join('')}</div><div class="seg" aria-label="Government support"><button data-gov-support="off" class="${!govSupport ? 'active' : ''}" aria-pressed="${!govSupport}">Government seats</button><button data-gov-support="on" class="${govSupport ? 'active' : ''}" aria-pressed="${govSupport}">Investiture support</button></div></div><div class="gov-legend${govSupport ? ' on' : ''}"><span class="gov-key"><i></i> Government-list yes</span><span class="gov-key"><i class="yes"></i> External yes</span><span class="gov-key"><i class="abstain"></i> Abstained</span><span class="gov-support-label">Numbers above bars = yes votes</span></div>${svg('government-history', W, H, out).replace('class="chart"', 'class="chart history-extra-chart"')}</div>`;
}
const PROV = window.PROVINCE_GEOMETRY, WIN = window.MAP_WINNERS;
function installProvinceDefs() {
    if (document.querySelector('#province-defs'))
        return;
    const el = document.createElement('div');
    el.id = 'province-defs';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${PROV.map((p, i) => `<${p.tag} id="province-geo-${i}" ${Object.entries(p.attrs).map(([k, v]) => `${k}="${E(v)}"`).join(' ')}/>`).join('')}</defs></svg>`;
    document.body.append(el);
}
function provinceMap(y, mini = false) {
    const data = WIN[y];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 569 392" ${mini ? 'aria-hidden="true"' : 'role="img" aria-label="Most voted party by constituency, ' + E(y) + '"'} id="${mini ? 'map-mini-' + y.replace(' ', '-') : 'province-map'}"><path d="M13.5 305 H187.5 V368" fill="none" stroke="#7295b6" stroke-width=".9" stroke-dasharray="3 3"/>${PROV.map((p, i) => {
        let k = data[p.name];
        return `<use href="#province-geo-${i}" fill="${k ? hc(k) : '#536d85'}" class="province-shape" ${mini ? '' : `tabindex="0" role="img" aria-label="${E(p.name + ' · ' + (k || 'Unknown'))}" data-tip="${E(y + ' · ' + p.name + '\n' + (k || 'Unknown'))}"`}/>`;
    }).join('')}</svg>`;
}
function mapsHistory() {
    let years = D.history.filter(r => r[0] !== '2026').map(r => r[0]), visible = mapState.mode === 'all' ? years : [mapState.year], parties = [...new Set(visible.flatMap(y => Object.values(WIN[y])))].filter(Boolean);
    return `<div class="card"><div class="charthead"><h2>Most-voted party by province, 1977–2023</h2>${mapState.mode === 'single' ? exportButton('province-map') : ''}</div><div class="map-controls"><div class="seg" aria-label="Map view"><button data-map-mode="all" class="${mapState.mode === 'all' ? 'active' : ''}">All elections</button><button data-map-mode="single" class="${mapState.mode === 'single' ? 'active' : ''}">Single election</button></div></div>${mapState.mode === 'single' ? `<div class="map-year-strip" aria-label="Choose election">${years.map(y => `<button data-map-year="${E(y)}" class="${y === mapState.year ? 'active' : ''}" aria-pressed="${y === mapState.year}">${E(y)}</button>`).join('')}</div>` : ''}<div class="legend map-leg">${parties.map(k => `<span class="item"><i class="swatch" style="background:${hc(k)}"></i>${E(k)}</span>`).join('')}</div>${mapState.mode === 'all' ? `<div class="map-grid">${years.map(y => `<button class="map-tile" data-map-year="${E(y)}"><strong>${E(y)}</strong>${provinceMap(y, true)}</button>`).join('')}</div>` : `<div class="map-single">${provinceMap(mapState.year)}</div>`}</div>`;
}
const EU_COUNCIL_GROUPS = {
    'EPP': { color: '#3e97ff', code: 'EPP', countries: ['HR', 'DE', 'LU', 'FI', 'HU', 'PL', 'AT', 'GR', 'PT', 'SE', 'SI'] },
    'Renew': { color: '#f1c40f', code: 'Renew', countries: ['IE', 'RO', 'EE', 'FR', 'NL'] },
    'S&D': { color: '#f23e4f', code: 'S&D', countries: ['ES', 'MT', 'DK'] },
    'Unaffiliated': { color: '#b4b9c1', code: 'UNA', countries: ['BG', 'CY', 'LT'] },
    'ECR': { color: '#2149e4', code: 'ECR', countries: ['IT', 'BE', 'LV'] },
    'PfE': { color: '#1f1f1f', code: 'PfE', countries: ['CZ'] },
    'NI': { color: '#7e8795', code: 'NI', countries: ['SK'] },
    'The Left': { color: '#8d1730', code: 'The Left', countries: [] },
    'ESN': { color: '#8b4b26', code: 'ESN', countries: [] }
};
const EU_COUNTRY_GROUP = Object.fromEntries(Object.entries(EU_COUNCIL_GROUPS).flatMap(([group, info]) => info.countries.map(code => [code, group])));
const EU_COUNTRY_LINK = { LT: 'S&D', CY: 'EPP' };
function councilHemicycle() {
    const order = ['S&D', 'Renew', 'Unaffiliated', 'EPP',
        'ECR', 'PfE', 'NI'];
    const members = order.flatMap(group => EU_COUNCIL_GROUPS[group].countries);
    const seats = [
        { radius: 85, count: 7 },
        { radius: 128, count: 9 },
        { radius: 171, count: 11 }
    ].flatMap(({ radius, count }) => Array.from({ length: count }, (_, index) => {
        const angle = Math.PI - index * Math.PI / (count - 1);
        return { angle, radius, x: 200 + radius * Math.cos(angle), y: 195 - radius * Math.sin(angle) };
    })).sort((a, b) => b.angle - a.angle || b.radius - a.radius);
    const dots = seats.map(({ x, y }, index) => {
        const code = members[index], group = EU_COUNTRY_GROUP[code];
        const name = window.EUROPE_GEOMETRY.find(country => country.code === code).name;
        const link = EU_COUNTRY_LINK[code];
        const label = name + ' · ' + group + (link ? ` · ${link} political link` : '');
        return `<g class="eu-seat" data-eu-country="${code}" tabindex="0" role="button" aria-pressed="false" aria-label="${E(label)}">
            <circle cx="${x}" cy="${y}" r="16" fill="${EU_COUNCIL_GROUPS[group].color}" stroke="${link ? EU_COUNCIL_GROUPS[link].color : '#0b3b68'}" stroke-width="${link ? 3 : 1.5}"${link ? ' stroke-dasharray="5 3"' : ''}/>
            <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${['Renew', 'Unaffiliated'].includes(group) ? '#102e4b' : '#fff'}">${code}</text>
        </g>`;
    }).join('');
    return `<svg class="eu-council-svg" viewBox="0 0 400 225" role="group" aria-label="European Council, 27 members by political family">
        ${dots}
        <text x="200" y="175" text-anchor="middle" font-size="39" font-weight="800" fill="#fff">27</text>
        <text x="200" y="193" text-anchor="middle" font-size="10" letter-spacing="1.4" fill="#c2d9eb">MEMBERS</text>
    </svg>`;
}
function councilMap() {
    const paths = window.EUROPE_GEOMETRY.map(({ name, code, path }) => {
        const group = EU_COUNTRY_GROUP[code];
        const fill = group ? EU_COUNCIL_GROUPS[group].color : '#42617d';
        const link = EU_COUNTRY_LINK[code];
        const label = group ? `${name} · ${group}${link ? ` · ${link} political link` : ''}` : name;
        return `<path d="${path}" fill="${fill}" fill-rule="evenodd" class="eu-country${group ? ' eu-member' : ''}"
            ${group ? `data-eu-country="${code}" tabindex="0" role="button" aria-pressed="false" aria-label="${E(label)}"` : ''}/>`;
    }).join('');
    const links = window.EUROPE_GEOMETRY.filter(({ code }) => EU_COUNTRY_LINK[code]).map(({ code, path }) => {
        const group = EU_COUNTRY_LINK[code];
        return `<path d="${path}" class="eu-map-link" stroke="${EU_COUNCIL_GROUPS[group].color}" aria-hidden="true"/>`;
    }).join('');
    return `<svg class="eu-map-svg" viewBox="0 0 590 470" role="group" aria-label="Map of European countries coloured by European Council political family">${paths}${links}<path class="eu-map-outline" aria-hidden="true" fill="none" pointer-events="none"/></svg>`;
}
function euCouncilCard() {
    const legend = Object.entries(EU_COUNCIL_GROUPS).map(([name, info]) => `<div class="eu-legend-row">
        <span><i style="background:${info.color}"></i>${E(name)}</span>
        <span class="eu-legend-bar"><i style="width:${info.countries.length / 11 * 100}%;background:${info.color}"></i></span>
        <b>${info.countries.length}</b>
    </div>`).join('');
    return `<section class="card eu-council-card">
        <div class="charthead"><h2>European Council</h2><span class="coal-source">November 2026 · Europe Elects</span></div>
        <div class="eu-history-grid">
            <div class="eu-council-stage">${councilHemicycle()}<div class="eu-council-legend">${legend}</div><p class="eu-link-key">Dashed outline: political link, not affiliation</p></div>
            <div class="eu-map-stage">${councilMap()}</div>
        </div>
    </section>`;
}
function updateCouncilHighlight(card) {
    const active = card.dataset.hoveredCountry || card.dataset.focusedCountry || card.dataset.selectedCountry;
    card.querySelectorAll('[data-eu-country]').forEach(node => {
        const code = node.dataset.euCountry;
        node.classList.toggle('eu-highlighted', code === active);
        node.setAttribute('aria-pressed', String(code === card.dataset.selectedCountry));
    });
    const outline = card.querySelector('.eu-map-outline');
    const country = card.querySelector('.eu-member.eu-highlighted');
    if (country)
        outline.setAttribute('d', country.getAttribute('d'));
    else
        outline.removeAttribute('d');
}
function councilCountryTarget(target) {
    return target instanceof Element ? target.closest('.eu-council-card [data-eu-country]') : null;
}
app.addEventListener('pointerover', event => {
    const node = councilCountryTarget(event.target);
    if (!node || node.contains(event.relatedTarget))
        return;
    const card = node.closest('.eu-council-card');
    card.dataset.hoveredCountry = node.dataset.euCountry;
    updateCouncilHighlight(card);
});
app.addEventListener('pointerout', event => {
    const node = councilCountryTarget(event.target);
    if (!node || node.contains(event.relatedTarget))
        return;
    const card = node.closest('.eu-council-card');
    delete card.dataset.hoveredCountry;
    updateCouncilHighlight(card);
});
app.addEventListener('focusin', event => {
    const node = councilCountryTarget(event.target);
    if (!node || !node.matches(':focus-visible'))
        return;
    const card = node.closest('.eu-council-card');
    card.dataset.focusedCountry = node.dataset.euCountry;
    updateCouncilHighlight(card);
});
app.addEventListener('focusout', event => {
    const node = councilCountryTarget(event.target);
    if (!node)
        return;
    const card = node.closest('.eu-council-card');
    delete card.dataset.focusedCountry;
    updateCouncilHighlight(card);
});
function selectCouncilCountry(node) {
    const card = node.closest('.eu-council-card');
    const code = node.dataset.euCountry;
    if (card.dataset.selectedCountry === code)
        delete card.dataset.selectedCountry;
    else
        card.dataset.selectedCountry = code;
    updateCouncilHighlight(card);
}
app.addEventListener('click', event => {
    const node = councilCountryTarget(event.target);
    if (node)
        selectCouncilCountry(node);
});
app.addEventListener('keydown', event => {
    const node = councilCountryTarget(event.target);
    if (!node || !['Enter', ' '].includes(event.key))
        return;
    event.preventDefault();
    selectCouncilCountry(node);
});
function historicalExtras() {
    installProvinceDefs();
    return `<div class="extra-history">${twoPartyHistory()}<div id="gov-history-slot">${governmentHistory()}</div>${V20.historyPanel()}<div id="map-history-slot">${mapsHistory()}</div>${euCouncilCard()}</div>`;
}
function tabKey(el) {
    return [...el.querySelectorAll('button')].map(b => Object.keys(b.dataset).filter(k => !['val', 'h'].includes(k)).join(',') + ':' + (b.dataset.h || '') + ':' + b.textContent.trim()).join('|');
}
function tabSnapshot() {
    let m = new Map();
    document.querySelectorAll('.seg,.tabrow,.map-year-strip').forEach(g => {
        let b = g.querySelector('button.active');
        if (b) {
            let p = g.getBoundingClientRect(), q = b.getBoundingClientRect();
            m.set(tabKey(g), { x: q.left - p.left, y: q.top - p.top, w: q.width, h: q.height });
        }
    });
    return m;
}
function animateTabs(old = new Map()) {
    document.querySelectorAll('.seg,.tabrow,.map-year-strip').forEach(g => {
        let b = g.querySelector('button.active');
        if (!b)
            return;
        g.querySelector('.slide-indicator')?.remove();
        let p = g.getBoundingClientRect(), q = b.getBoundingClientRect(), next = { x: q.left - p.left - g.clientLeft, y: q.top - p.top - g.clientTop, w: q.width, h: q.height }, prev = old.get(tabKey(g));
        const dot = document.createElement('span');
        dot.className = 'slide-indicator';
        dot.setAttribute('aria-hidden', 'true');
        Object.assign(dot.style, { left: next.x + 'px', top: next.y + 'px', width: next.w + 'px', height: next.h + 'px' });
        g.prepend(dot);
        g.classList.add('has-slider');
        if (prev && !reduced())
            dot.animate([{ transform: `translate(${prev.x - next.x}px,${prev.y - next.y}px) scale(${prev.w / next.w},${prev.h / next.h})`, transformOrigin: 'top left' }, { transform: 'none', transformOrigin: 'top left' }], { duration: 370, easing: 'cubic-bezier(.22,.8,.2,1)' });
    });
}
window.addEventListener('resize', () => animateTabs());
const INVEST_PRESETS = { sanchez: ['PSOE', 'FA', 'Podemos', 'Compromís', 'ERC', 'Junts', 'EH Bildu', 'PNV', 'BNG', 'CC'], feijoo: ['PP', 'Vox', 'UPN', 'CC'] };
const PARTY_EU = { PP: ['EPP'], PSOE: ['S&D'], Vox: ['PfE'], FA: ['The Left', 'Greens/EFA'], Podemos: ['The Left'], ERC: ['Greens/EFA'], 'EH Bildu': ['The Left'], Junts: ['Renew'], PNV: ['Renew'], 'Compromís': ['Greens/EFA', 'The Left'], AA: ['Greens/EFA*', 'The Left*'], BNG: ['Greens/EFA'], UPN: ['EPP'], CC: ['Renew'], SALF: ['NI', 'ECR*'], D21: ['Renew'], TE: ['Renew*'], PACMA: ['The Left', 'Greens/EFA'], PCTE: ['ECA*'], MJ: ['Greens/EFA*'], FEJONS: ['APF', 'ESN*'], PH: ['The Left*'] };
const EU_GROUPS = { 'EPP': ['#2464b1', 'European People’s Party'], 'S&D': ['#d51b40', 'Progressive Alliance of Socialists & Democrats'], 'PfE': ['#254e86', 'Patriots for Europe'], 'The Left': ['#b82338', 'The Left – GUE/NGL'], 'Greens/EFA': ['#429a48', 'Greens / European Free Alliance'], 'Renew': ['#d1a62d', 'Renew Europe'], 'NI': ['#8493a5', 'Non-attached'], 'ECA': ['#790d1c', 'European Communist Action'], 'ECR': ['#286b9e', 'European Conservatives and Reformists'], 'APF': ['#C6203C', 'Alliance for Peace and Freedom'], 'ESN': ['#42639c', 'Europe of Sovereign Nations'] };
function groupBadge(g) {
    const starred = g.endsWith('*'), key = starred ? g.slice(0, -1) : g, d = EU_GROUPS[key];
    if (!d)
        return '';
    const desc = d[1] + (starred ? ' · indicative / hypothetical affiliation; not confirmed membership' : key === 'APF' || key === 'ECA' ? ' · European political alliance, not an EP group' : ' · European political-family label; not necessarily formal membership');
    return `<span class="eu-group" style="--group:${d[0]}" title="${E(desc)}">${E(g)}</span>`;
}
page();
