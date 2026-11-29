const trendSources = ['40dB', 'Sigma Dos', 'Sociométrica', 'NC Report', 'CIS', 'Target Point', 'ElectoPanel'];
const trendNames = { '40dB': '40dB · El País / SER', 'Sigma Dos': 'Sigma Dos', 'Sociométrica': 'Sociométrica', 'NC Report': 'NC Report', 'CIS': 'CIS', 'Target Point': 'Target Point', 'ElectoPanel': 'ElectoPanel' };
const pollTrendState = { source: '40dB' };
function trendCurve(points) {
    if (points.length < 2)
        return '';
    const slopes = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
    const m = points.map((_, i) => {
        if (i === 0)
            return slopes[0];
        if (i === points.length - 1)
            return slopes.at(-1);
        const a = slopes[i - 1], b = slopes[i];
        return a * b > 0 ? 2 * a * b / (a + b) : 0;
    });
    slopes.forEach((d, i) => {
        if (d === 0) {
            m[i] = m[i + 1] = 0;
            return;
        }
        const a = m[i] / d, b = m[i + 1] / d, n = Math.hypot(a, b);
        if (n > 3) {
            m[i] *= 3 / n;
            m[i + 1] *= 3 / n;
        }
    });
    let path = `M ${points[0].join(' ')}`;
    points.slice(1).forEach((p, i) => {
        const q = points[i], h = (p[0] - q[0]) / 3;
        path += ` C ${q[0] + h} ${q[1] + m[i] * h}, ${p[0] - h} ${p[1] - m[i + 1] * h}, ${p[0]} ${p[1]}`;
    });
    return path;
}
function pollTrendComparison(source, keys) {
    const W = 1500, H = 490, L = 66, R = 1330, T = 56, B = 432, start = '2026-01-01', end = '2026-11-23', call = '2026-10-05';
    const t = d => Date.parse(d + 'T00:00:00Z'), X = d => L + (t(d) - t(start)) / (t(end) - t(start)) * (R - L), Y = v => B - v / 40 * (B - T);
    const series = Object.fromEntries(trendSources.map(n => [n, (window.POLL_TRENDS[n] || []).filter(r => r.date >= start && r.date <= end).slice().sort((a, b) => a.date.localeCompare(b.date))]));
    const rows = series[source], dateLabel = d => new Date(t(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    let body = `<rect x="5" y="5" width="1490" height="480" rx="13" fill="#103e67" stroke="#315b7e" stroke-opacity=".5"/>`;
    body += txt(L, 29, trendNames[source], { size: 19, weight: 700, fill: '#f0f6fc' }) + txt(R, 29, 'Other pollsters · faint lines', { size: 14, anchor: 'end', fill: '#b9d1e6' });
    body += `<rect x="${X(call)}" y="${T}" width="${R - X(call)}" height="${B - T}" fill="#f6bb36" opacity=".045"/>`;
    for (let v = 0; v <= 40; v += 5) {
        const y = Y(v);
        body += line(L, y, R, y, '#a9cfe8', 'stroke-opacity=".14"') + txt(L - 13, y + 5, `${v}%`, { size: 15, anchor: 'end', fill: '#b9d1e6' });
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    months.forEach((m, i) => {
        const x = X(`2026-${String(i + 1).padStart(2, '0')}-01`);
        body += line(x, T, x, B, '#a9cfe8', 'stroke-opacity=".07"') + txt(x, B + 27, m, { size: 14, anchor: i === 0 ? 'start' : 'middle', fill: '#b9d1e6' });
    });
    body += txt(R, B + 27, '23 Nov', { size: 14, anchor: 'end', fill: '#b9d1e6' });
    const xc = X(call);
    body += line(xc, T, xc, B, '#eab00f', 'stroke-width="1.8" stroke-dasharray="6 6"') + txt(xc, T - 10, '5 Oct · Snap election', { size: 13, anchor: 'middle', weight: 700, fill: '#f1c34b' });
    const draw = (name, key, active) => {
        const c = color(key), pts = series[name].filter(r => Number.isFinite(r.values[key]));
        let html = `<g class="trend-comparison-series ${active ? 'is-active' : 'is-muted'}" data-source="${E(name)}" data-party="${E(key)}" opacity="${active ? 1 : .23}" pointer-events="none">`, segment = [], prev = null;
        const flush = () => {
            if (segment.length > 1)
                html += `<path d="${trendCurve(segment.map(q => [X(q.date), Y(q.values[key])]))}" fill="none" stroke="${c}" stroke-width="${active ? 4 : 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
            else if (segment.length === 1)
                html += `<circle cx="${X(segment[0].date)}" cy="${Y(segment[0].values[key])}" r="${active ? 3.5 : 2}" fill="${c}"/>`;
        };
        pts.forEach(row => {
            if (prev && (key === 'FA' || key === 'Podemos') && row.group !== prev.group) {
                flush();
                segment = [];
                html += line(X(prev.date), Y(prev.values[key]), X(row.date), Y(row.values[key]), c, `stroke-width="${active ? 2.8 : 1.6}" stroke-dasharray="4 6" stroke-linecap="round"`);
            }
            segment.push(row);
            prev = row;
        });
        flush();
        if (active)
            pts.forEach(row => {
                html += `<circle cx="${X(row.date)}" cy="${Y(row.values[key])}" r="${row === pts.at(-1) ? 5 : 2.6}" fill="${c}" stroke="#103e67" stroke-width="1.1"/>`;
            });
        return html + '</g>';
    };
    trendSources.filter(n => n !== source).forEach(n => keys.forEach(k => body += draw(n, k, false)));
    keys.forEach(k => body += draw(source, k, true));
    const labels = keys.map(k => {
        const row = rows.filter(r => Number.isFinite(r.values[k])).at(-1);
        return row ? { k, row, y: Y(row.values[k]), x: X(row.date) } : null;
    }).filter(Boolean).sort((a, b) => a.y - b.y);
    labels.forEach((q, i) => q.ly = Math.max(q.y, i ? labels[i - 1].ly + 24 : T + 8));
    if (labels.length && labels.at(-1).ly > B - 4) {
        labels.at(-1).ly = B - 4;
        for (let i = labels.length - 2; i >= 0; i--)
            labels[i].ly = Math.min(labels[i].ly, labels[i + 1].ly - 24);
    }
    labels.forEach(q => {
        const c = color(q.k), label = q.k === 'FA' ? (source === '40dB' ? 'FA + allies' : 'FA') : q.k;
        body += `<path d="M ${q.x + 6} ${q.y} L ${R + 8} ${q.y} L ${R + 19} ${q.ly}" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="1.2" stroke-dasharray="2 4"/>` + txt(R + 24, q.ly + 5, `${label}  ${q.row.values[q.k].toFixed(1)}%`, { size: 16, weight: 700, fill: c });
    });
    rows.forEach((row, j) => {
        const x = X(row.date), left = j === 0 ? Math.max(L, x - 8) : (X(rows[j - 1].date) + x) / 2, right = j === rows.length - 1 ? Math.min(R + 4, x + 8) : (x + X(rows[j + 1].date)) / 2, desc = row.precision === 'month' ? row.label : dateLabel(row.date) + ' 2026';
        body += `<g class="trend-point comparison-point" tabindex="0" data-tip="${E([trendNames[source], desc, ...keys.filter(k => Number.isFinite(row.values[k])).map(k => `${k}: ${row.values[k].toFixed(1)}%`)].join('\n'))}" aria-label="${E([trendNames[source], desc, ...keys.filter(k => Number.isFinite(row.values[k])).map(k => `${k}: ${row.values[k].toFixed(1)}%`)].join(', '))}"><rect x="${left}" y="${T}" width="${right - left}" height="${B - T}" fill="transparent"/><line class="trend-hover-line" x1="${x}" x2="${x}" y1="${T}" y2="${B}" stroke="#c3d8eb" stroke-opacity=".5" stroke-dasharray="4 5"/>`;
        keys.filter(k => Number.isFinite(row.values[k])).forEach(k => body += `<circle class="comparison-marker" cx="${x}" cy="${Y(row.values[k])}" r="5.5" fill="${color(k)}" stroke="#fff" stroke-width="1.5"/>`);
        body += '</g>';
    });
    return `<div class="card trend-card trend-compact trend-comparison"><div class="charthead trend-heading"><h2>All pollsters · shared scale</h2><div class="trend-controls"><label class="trend-source-label"><span>Highlight pollster</span><select id="trend-comparison-source">${trendSources.map(n => `<option value="${E(n)}" ${n === source ? 'selected' : ''}>${E(trendNames[n])}</option>`).join('')}</select></label>${exportButton('poll-comparison-chart')}</div></div><div class="legend trend-key"><span>Highlighted: ${E(trendNames[source])}</span><span><i class="trend-dash"></i> Snap election called · 5 October</span><span><i class="trend-definition"></i> Candidacy definition changes</span></div><div class="trend-viewport">${svg('poll-comparison-chart', W, H, body)}</div></div>`;
}
function pollTrendsPage() {
    const source = pollTrendState.source, rows = (window.POLL_TRENDS[source] || []).filter(r => r.date <= '2026-11-23').slice().sort((a, b) => a.date.localeCompare(b.date));
    const keys = ['PP', 'PSOE', 'Vox', 'FA', 'Podemos'], call = '2026-10-05', start = '2026-01-01', end = '2026-11-23';
    const W = 1500, H = 390, top = 108, bottom = 328, panelW = 296;
    const t = d => Date.parse(d + 'T00:00:00Z'), X = (d, l, r) => l + (t(d) - t(start)) / (t(end) - t(start)) * (r - l);
    const dateLabel = d => new Date(t(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const ticks = [['2026-01-01', 'Jan'], ['2026-04-01', 'Apr'], ['2026-07-01', 'Jul']];
    const vals = k => rows.map(r => r.values[k]).filter(Number.isFinite);
    const span = Math.max(8, Math.ceil((Math.max(...keys.map(k => Math.max(...vals(k)) - Math.min(...vals(k)))) + 1) / 4) * 4);
    let body = '';
    keys.forEach((key, i) => {
        const p = 10 + i * panelW, l = p + 38, r = p + panelW - 13, pts = rows.filter(x => Number.isFinite(x.values[key])), values = pts.map(x => x.values[key]), latest = pts.at(-1), c = color(key);
        const min = Math.min(...values), max = Math.max(...values), low = Math.max(0, Math.floor((min + max - span) / 2)), high = low + span, Y = v => bottom - (v - low) / span * (bottom - top);
        const label = key === 'FA' ? 'Sumar / FA + allies' : key;
        body += `<rect x="${p + 1}" y="5" width="${panelW - 5}" height="374" rx="13" fill="#103e67" stroke="#315b7e" stroke-opacity=".5"/>`;
        body += txt(p + 17, 32, label, { size: 20, weight: 700 }) + txt(p + 17, 71, latest ? `${Number(latest.values[key]).toFixed(1)}%` : '—', { size: 36, weight: 800, fill: c });
        body += `<rect x="${X(call, l, r)}" y="${top}" width="${r - X(call, l, r)}" height="${bottom - top}" fill="#f6bb36" opacity=".05"/>`;
        for (let j = 0; j <= 4; j++) {
            const v = low + span * j / 4, y = Y(v);
            body += line(l, y, r, y, '#a9cfe8', 'stroke-opacity=".12"') + txt(l - 7, y + 4, `${Number(v.toFixed(1))}%`, { size: 12, anchor: 'end', fill: '#b9d1e6' });
        }
        const xc = X(call, l, r);
        body += line(xc, top, xc, bottom, '#eab00f', 'stroke-width="1.7" stroke-dasharray="5 5"') + txt(xc, top - 8, '5 Oct', { size: 11, anchor: 'middle', weight: 700, fill: '#f1c34b' });
        ticks.forEach(([d, label], j) => {
            body += txt(X(d, l, r), bottom + 23, label, { size: 12, anchor: j === 0 ? 'start' : 'middle', fill: '#b9d1e6' });
        });
        body += txt(r, bottom + 23, '23 Nov', { size: 12, anchor: 'end', fill: '#b9d1e6' });
        let prev = null, segment = [];
        const flush = () => {
            if (segment.length > 1)
                body += `<path d="${trendCurve(segment.map(q => [X(q.date, l, r), Y(q.values[key])]))}" fill="none" stroke="${c}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
        };
        pts.forEach(row => {
            if (prev && (key === 'FA' || key === 'Podemos') && row.group !== prev.group) {
                flush();
                segment = [];
                body += line(X(prev.date, l, r), Y(prev.values[key]), X(row.date, l, r), Y(row.values[key]), c, 'stroke-width="2.2" stroke-dasharray="3 5" stroke-linecap="round" opacity=".65"');
            }
            segment.push(row);
            prev = row;
        });
        flush();
        pts.forEach((row, j) => {
            const v = row.values[key], x = X(row.date, l, r), y = Y(v), description = row.precision === 'month' ? row.label : dateLabel(row.date) + ' 2026';
            const left = j === 0 ? Math.max(l, x - 7) : (X(pts[j - 1].date, l, r) + x) / 2;
            const right = j === pts.length - 1 ? Math.min(r + 3, x + 7) : (x + X(pts[j + 1].date, l, r)) / 2;
            body += `<g class="trend-point" tabindex="0" data-tip="${E(`${description}\n${label}: ${v.toFixed(1)}%`)}" aria-label="${E(`${description}, ${label}: ${v.toFixed(1)}%`)}"><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="transparent"/><line class="trend-hover-line" x1="${x}" x2="${x}" y1="${top}" y2="${bottom}" stroke="#c3d8eb" stroke-opacity=".32" stroke-dasharray="3 4"/><circle class="trend-marker" cx="${x}" cy="${y}" r="${row === latest ? 5.3 : 2.7}" fill="${c}" stroke="#103e67" stroke-width="1.3"/></g>`;
        });
    });
    const dateRange = 'January–November 2026';
    app.innerHTML = hero('SPAIN · POLLING ANALYSIS', 'How have the polls moved?', '', '2026 · VOTE ESTIMATES') + pollNavigation('trends') + `<div class="card trend-card trend-compact"><div class="charthead trend-heading"><div><h2>Polling trends</h2><div class="trend-range">${dateRange} · Latest: ${dateLabel(rows.at(-1).date)} · ${span}-point axes · curves connect observations</div></div><div class="trend-controls"><label class="trend-source-label"><span>Pollster</span><select id="trend-source">${trendSources.map(n => `<option value="${E(n)}" ${n === source ? 'selected' : ''}>${E(trendNames[n])}</option>`).join('')}</select></label>${exportButton('poll-trend-chart')}</div></div><div class="legend trend-key"><span><i class="trend-dash"></i> Snap election called · 5 October</span><span><i class="trend-definition"></i> Candidacy definition changes</span></div><div class="trend-viewport">${svg('poll-trend-chart', W, H, body)}</div></div>` + pollTrendComparison(source, keys);
}
document.addEventListener('change', e => {
    if (!['trend-source', 'trend-comparison-source'].includes(e.target.id) || !trendSources.includes(e.target.value))
        return;
    const controlId = e.target.id, scrollY = window.scrollY;
    pollTrendState.source = e.target.value;
    pollTrendsPage();
    window.scrollTo(0, scrollY);
    const tip = document.querySelector('#tooltip');
    if (tip)
        tip.hidden = true;
    document.getElementById(controlId)?.focus({ preventScroll: true });
});
