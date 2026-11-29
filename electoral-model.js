const electoralModelState = { view: 'overview', fullParliament: false };
const emViews = [['overview', 'Overview'], ['seats', 'Seat range'], ['first', 'Who finishes first'], ['scenarios', 'Scenarios'], ['check', '2023 check']];
const emData = window.ELECTORAL_MODEL;
const emBlue = '#2685df';
const emRed = '#ee3b48';
const emGold = '#eab00f';
const emMuted = '#9aabc0';

function emCard(title, id, content, actions = '') {
    return `<section class="card em-card"><div class="charthead"><h2>${E(title)}</h2><div class="em-card-actions">${actions}${id ? exportButton(id) : ''}</div></div>${content}</section>`;
}

function emMajorities(years) {
    const W = 1100, L = 100, R = 1060, H = years.length * 90 + 50;
    const categories = {
        '2023': [['PP alone', 1, '#174f8e'], ['PP + Vox', 55, emBlue], ['Right + regional allies', 5, '#739ac0'], ['Left majority', 16, emRed], ['Junts / CUP needed', 20, emMuted], ['Tie', 3, '#64778b']],
        '2026': [['PP + Vox', 87, emBlue], ['Left majority', 7, emRed], ['Junts needed', 6, emMuted]]
    };
    let body = '';
    years.forEach((year, i) => {
        const y = 12 + i * 90;
        let offset = 0;
        body += txt(L - 14, y + 34, year, { size: 23, weight: 800, anchor: 'end' });
        categories[year].forEach(([name, value, col]) => {
            const x = L + offset / 100 * (R - L), width = value / 100 * (R - L);
            body += rect(x, y, width, 53, col);
            if (value >= 6) body += txt(x + width / 2, y + 33, `${value}%`, { size: 21, weight: 800, anchor: 'middle', fill: '#fff' });
            offset += value;
        });
        if (year === '2026') body += txt(L, y + 76, '87% model → 83% final forecast', { size: 18, weight: 700, fill: emGold });
    });
    const keys = [['PP + Vox', emBlue], ['Left majority', emRed], ['Junts / CUP needed', emMuted], ...(years.includes('2023') ? [['Other right majorities', '#739ac0'], ['Tie', '#64778b']] : [])];
    keys.forEach(([name, col], i) => {
        const x = 100 + i * (900 / keys.length);
        body += rect(x, H - 23, 12, 12, col) + txt(x + 18, H - 12, name, { size: 12, weight: 600 });
    });
    return emCard('Probability of a parliamentary majority', 'em-majority', svg('em-majority', W, H, body));
}

function emHistogramBody(rows, range, threshold, ticks, binWidth, series, bounds) {
    const { L, R, T, B } = bounds;
    const X = v => L + (v - range[0]) / (range[1] - range[0]) * (R - L);
    const peak = Math.max(...rows.map(row => row.slice(1).reduce((a, b) => a + b, 0)), 1);
    let body = '';
    ticks.forEach(n => {
        body += line(X(n), T, X(n), B, '#466784', 'stroke-opacity=".45"');
        body += txt(X(n), B + 22, n > 0 && threshold === 0 ? '+' + n : n, { anchor: 'middle', size: 15 });
    });
    rows.forEach(([v, ...weights]) => {
        let bottom = B;
        series.forEach(([index, col]) => {
            const height = (weights[index] || 0) / peak * (B - T);
            if (height <= 0) return;
            const x = X(Math.max(range[0], v - binWidth / 2));
            const right = X(Math.min(range[1], v + binWidth / 2));
            body += rect(x, bottom - height, Math.max(0, right - x - .15), height, col);
            bottom -= height;
        });
    });
    body += line(X(threshold), T - 5, X(threshold), B, emGold, 'stroke-width="2" stroke-dasharray="5 4"');
    body += txt(X(threshold), T - 10, threshold === 0 ? 'Equal votes' : '176 seats', { anchor: 'middle', size: 15, fill: emGold, weight: 700 });
    return body;
}

const emSeatScenarios = [
    { label: 'Polling average', vote: 49, pp: 130, vox: 60, psoe: 115, allies: 156, junts: 4, winner: 'right' },
    { label: 'Progressive government', vote: 45, pp: 120, vox: 48, psoe: 137, allies: 177, junts: 5, winner: 'left' },
    { label: '2023-style investiture', vote: 46, pp: 117, vox: 55, psoe: 135, allies: 174, junts: 4, winner: 'junts' },
    { label: 'Right-wing wave', vote: 51, pp: 138, vox: 64, psoe: 106, allies: 144, junts: 4, winner: 'right' }
];

function emReference() {
    return `<section class="card em-card em-reference"><div class="charthead"><h2>2023 · Polls vs actual result</h2></div><div class="metricgrid em-reference-grid">${metric('PP + Vox vote share', '47% → 45%', '2 points lower than the polls', emGold)}${metric('PP + Vox seats', '177 → 170', '−7 seats · No majority', emGold)}</div></section>`;
}

function emScenarioSegments(scenario, full) {
    const allies = scenario.allies - scenario.psoe;
    if (full) return [['Other 2023 allies', allies, '#ba8aac'], ['PSOE', scenario.psoe, emRed], ['Junts', scenario.junts, color('Junts')], ['PP', scenario.pp, emBlue], ['Vox', scenario.vox, color('Vox')]];
    if (scenario.winner === 'right') return [['PP + Vox', scenario.pp + scenario.vox, emBlue]];
    if (scenario.winner === 'left') return [['PSOE + allies', scenario.allies, emRed]];
    return [['PSOE + allies', scenario.allies, emRed], ['Junts', scenario.junts, color('Junts')]];
}

function emScenarios() {
    const full = electoralModelState.fullParliament;
    const W = 1100, H = 468, L = 278, R = 1054, max = full ? 350 : 225;
    const X = seats => L + seats / max * (R - L);
    let body = txt(15, 23, 'PP + Vox vote', { size: 15, weight: 700 }) + txt(X(176), 23, '176 · Majority', { anchor: 'middle', size: 15, weight: 800, fill: emGold });
    emSeatScenarios.forEach((scenario, i) => {
        const y = 44 + i * 94;
        const segments = emScenarioSegments(scenario, full);
        const total = segments.reduce((n, segment) => n + segment[1], 0);
        const majority = scenario.winner === 'right' ? scenario.pp + scenario.vox : scenario.allies + (scenario.winner === 'junts' ? scenario.junts : 0);
        const voteLabel = scenario.vote === 49 ? '49%' : `49% → ${scenario.vote}%`;
        const caption = scenario.winner === 'right' ? 'PP + Vox' : scenario.winner === 'left' ? 'PSOE + allies, without Junts' : 'PSOE + allies, with Junts';
        body += txt(15, y + 15, scenario.label, { size: 18, weight: 700 });
        body += txt(15, y + 45, voteLabel, { size: 26, weight: 800, fill: scenario.vote === 49 ? '#fff' : emGold });
        body += rect(L, y, R - L, 42, '#123e65', '', 'rx="4"');
        let offset = 0;
        segments.forEach(([name, seats, col]) => {
            const x = X(offset), width = X(offset + seats) - x;
            body += rect(x, y, width, 42, col, '', 'stroke="#0b3b68" stroke-width="1"');
            if (width > 64) body += txt(x + width / 2, y + 27, full ? `${name === 'Other 2023 allies' ? 'Allies' : name} ${seats}` : caption, { anchor: 'middle', size: width > 110 ? 16 : 13, weight: 700, fill: '#fff' });
            offset += seats;
        });
        if (!full) body += txt(X(total) + 9, y + 28, total, { size: 25, weight: 800, fill: '#fff' });
        const detail = full ? `${caption}: ${majority} seats · Junts ${scenario.junts}` : scenario.winner === 'right' ? '' : `PP + Vox: ${scenario.pp + scenario.vox} seats`;
        body += txt(L, y + 65, detail, { size: 14, weight: 600 });
    });
    body += line(X(176), 31, X(176), 378, emGold, 'stroke-width="2.5" stroke-dasharray="6 5"');
    const ticks = full ? [0, 100, 176, 250, 350] : [0, 50, 100, 150, 176, 225];
    ticks.forEach(n => body += txt(X(n), 425, n, { anchor: 'middle', size: 14, fill: n === 176 ? emGold : '#dce7f2' }));
    body += txt((L + R) / 2, 449, 'Seats', { anchor: 'middle', size: 14 });
    const toggle = `<div class="tr-seg em-mode" data-ind="emmode" role="group" aria-label="Scenario view"><i class="tr-ind"></i><button type="button" data-em-view="majority" aria-pressed="${!full}" class="${!full ? 'on' : ''}">Majority</button><button type="button" data-em-view="full" aria-pressed="${full}" class="${full ? 'on' : ''}">Full parliament</button></div>`;
    const key = full ? `<div class="em-scenario-key">${[['Other 2023 allies', '#ba8aac'], ['PSOE', emRed], ['Junts', color('Junts')], ['PP', emBlue], ['Vox', color('Vox')]].map(([name, col]) => `<span><i style="background:${col}"></i>${E(name)}</span>`).join('')}</div><div class="em-data-note">Smaller 2023 allies grouped; individual seat counts unavailable.</div>` : '';
    return emCard('Possible outcomes', 'em-scenarios', svg('em-scenarios', W, H, body) + key, toggle);
}

function emMajorityDistribution() {
    const W = 1100, H = 348, bounds = { L: 52, R: 1052, T: 42, B: 263 };
    let body = emHistogramBody(emData.histograms.majority_stacked, [139.5, 240.5], 176, [140, 160, 176, 190, 210, 230], 1, [[0, emRed], [1, emMuted], [3, emBlue], [2, '#8aaddf'], [4, '#154c86']], bounds);
    body += txt(bounds.L, 21, '13% no majority', { size: 19, weight: 700, fill: '#f7c1c6' });
    body += txt(bounds.R, 21, '87% majority', { size: 19, weight: 700, fill: '#a8d3ff', anchor: 'end' });
    body += txt((bounds.L + bounds.R) / 2, 307, 'Combined PP + Vox seats (incl. UPN–PP)', { size: 16, anchor: 'middle' });
    const legend = [['Left majority', emRed], ['Junts needed', emMuted], ['Central scenario', emBlue], ['PSOE first', '#8aaddf'], ['Right-wing wave', '#154c86']];
    legend.forEach(([name, col], i) => { const x = 42 + i * 213; body += rect(x, 325, 13, 13, col, '', 'rx="2"') + txt(x + 20, 337, name, { size: 13, weight: 600 }); });
    const chart = svg('em-seat-distribution', W, H, body);
    return emCard('2026 · PP + Vox seat distribution', 'em-seat-distribution', `<div class="em-threshold"><div><span>Final polling average</span><strong>49%</strong></div><span aria-hidden="true">→</span><div><span>Majority threshold</span><strong>46–47%</strong></div></div>${chart}`);
}

function emGap() {
    const W = 1100, H = 382, bounds = { L: 52, R: 1052, T: 103, B: 327 };
    let body = '';
    const stats = [['PP first in seats', '73%', emBlue], ['PSOE first in seats', '25%', emRed], ['Seat tie', '1%', emMuted], ['PSOE wins votes, PP wins seats', '4%', '#f6d36a']];
    stats.forEach(([label, value, col], i) => {
        const x = 15 + i * 272;
        body += rect(x, 8, 258, 67, '#123e65', '', 'rx="8"');
        body += txt(x + 129, 37, value, { anchor: 'middle', size: 27, weight: 800, fill: col });
        body += txt(x + 129, 59, label, { anchor: 'middle', size: 13, weight: 600 });
    });
    body += emHistogramBody(emData.histograms.gap_stacked, [-15, 20], 0, [-15, -10, -5, 0, 5, 10, 15, 20], .5, [[1, emBlue], [2, emMuted], [0, emRed]], bounds);
    body += txt(52, 373, '← PSOE leads in votes', { size: 15, weight: 600, fill: '#ff9099' });
    body += txt(1052, 373, 'PP leads in votes →', { size: 15, weight: 600, fill: '#9bc9f8', anchor: 'end' });
    return emCard('2026 · Who finishes first?', 'em-gap', svg('em-gap', W, H, body));
}

function emHistoricalRace() {
    const W = 1100, H = 236, L = 240, R = 1030, X = v => L + v / 160 * (R - L);
    let body = '';
    [['PP', 142, 137, emBlue], ['PSOE', 108, 121, emRed]].forEach(([name, poll, result, col], i) => {
        const y = 28 + i * 94;
        body += txt(16, y + 29, name, { size: 24, weight: 800, fill: col });
        body += txt(L - 12, y + 17, 'Model', { anchor: 'end', size: 15 });
        body += txt(L - 12, y + 51, 'Result', { anchor: 'end', size: 15 });
        body += rect(L, y, X(poll) - L, 26, col, '', 'opacity=".55" rx="4"');
        body += rect(L, y + 34, X(result) - L, 26, col, '', 'rx="4"');
        body += txt(X(poll) + 8, y + 19, poll, { size: 18, weight: 700 });
        body += txt(X(result) + 8, y + 53, result, { size: 18, weight: 700 });
    });
    body += txt(L, 226, 'Seat lead: PP +34 model → PP +16 result', { size: 19, weight: 700, fill: emGold });
    return emCard('2023 · Who finished first?', 'em-2023-race', svg('em-2023-race', W, H, body));
}

const emQuestion = { overview: 'Can PP + Vox win a majority on their own?', seats: 'How many seats could PP + Vox win?', first: 'Who is most likely to finish first?', scenarios: 'What would each outcome look like?', check: 'How did the same model do in 2023?' };
function emHero() {
    const tile = (label, big, cls, sub) => `<div class="em-tile"><span>${label}</span><strong class="em-big ${cls}">${big}</strong><small>${sub}</small></div>`;
    return `<section class="card em-hero"><div class="em-tiles">${tile('2026 model', '87%', 'blue', 'chance of 176+ seats<br>83% in the final forecast')}${tile('Polling average', '49%', '', 'of the vote<br>about 46–47% is enough')}${tile('2023 check', '170', 'gold', 'seats actually won<br>the model said 177 (55% chance)')}</div></section>`;
}
function emViewHTML(view) {
    const q = `<p class="em-q"><i></i>${E(emQuestion[view])}</p>`;
    if (view === 'overview') return q + emHero() + emMajorities(['2023', '2026']);
    if (view === 'seats') return q + emMajorityDistribution();
    if (view === 'first') return q + emGap();
    if (view === 'scenarios') return q + emScenarios();
    return q + emReference() + emHistoricalRace();
}
function emTabsHTML() {
    return `<div class="em-toolbar"><div class="tr-seg em-nav" data-ind="emview" role="tablist" aria-label="Model sections"><i class="tr-ind"></i>${emViews.map(([id, name], i) => `<button type="button" role="tab" data-em-tab="${id}" class="${electoralModelState.view === id ? 'on' : ''}" aria-selected="${electoralModelState.view === id}"><b>${i + 1}</b>${name}</button>`).join('')}</div></div>`;
}
function electoralModelPage() {
    app.innerHTML = hero('SPAIN · POLLING ANALYSIS', 'Electoral model', '', 'EL PAÍS · 2023 / 2026') + pollNavigation('model') + emTabsHTML() + `<div id="em-view">${emViewHTML(electoralModelState.view)}</div>`;
    window.emAfter && window.emAfter(0);
}
function emGoto(view, dir) {
    if (view === electoralModelState.view || !emViews.some(v => v[0] === view)) return;
    const idx = id => emViews.findIndex(v => v[0] === id);
    dir = dir || Math.sign(idx(view) - idx(electoralModelState.view));
    electoralModelState.view = view;
    document.querySelectorAll('[data-em-tab]').forEach(b => { const on = b.dataset.emTab === view; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    document.querySelector('#em-view').innerHTML = emViewHTML(view);
    window.emAfter && window.emAfter(dir);
}
document.addEventListener('click', event => {
    const viewButton = event.target.closest('[data-em-view]');
    if (viewButton) {
        const snap = window.emSnap && window.emSnap();
        electoralModelState.fullParliament = viewButton.dataset.emView === 'full';
        document.querySelector('#em-scenarios')?.closest('.em-card')?.replaceWith(document.createRange().createContextualFragment(emScenarios()));
        window.emMorph && window.emMorph(snap);
        document.querySelector(`[data-em-view="${viewButton.dataset.emView}"]`)?.focus({ preventScroll: true });
        return;
    }
    const tab = event.target.closest('[data-em-tab]');
    if (tab) emGoto(tab.dataset.emTab);
});
document.addEventListener('keydown', event => {
    if (!document.querySelector('.em-nav') || event.target.matches('input,select,textarea') || event.ctrlKey || event.metaKey || event.altKey) return;
    const i = emViews.findIndex(v => v[0] === electoralModelState.view);
    if (event.key === 'ArrowRight') { event.preventDefault(); emGoto(emViews[Math.min(emViews.length - 1, i + 1)][0], 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); emGoto(emViews[Math.max(0, i - 1)][0], -1); }
});
