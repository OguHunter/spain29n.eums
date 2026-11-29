window.V20 = (() => {
    const D = window.PARLIAMENT_DATA, A = window.CAMPAIGN_ASSETS, M = D.meta;
    const years = [...new Set(D.rows.map(r => r.year))], byYear = Object.fromEntries(years.map(y => [y, D.rows.filter(r => r.year === y)]));
    const filters = [['all', 'All parties'], ['PSOE', 'PSOE'], ['PP', 'PP'], ['Vox', 'Vox'], ['Podemos', 'Podemos'], ['Frente Amplio', 'Frente Amplio'], ['alternative-left', 'Alternative left'], ['centre-left', 'Centre-left'], ['centre', 'Centre'], ['centre-right', 'Centre-right'], ['far-right', 'Far right'], ['regional', 'Regional parties'], ['basque-left', 'Basque left'], ['basque-right', 'Basque right'], ['catalan-left', 'Catalan left'], ['catalan-right', 'Catalan right'], ['independence', 'Pro-independence']];
    let selected = 'all', detailYear = '2023', partySearch = '', partyScope = 'all', posterIndex = {}, expanded = new Set();
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const num = n => n == null ? '—' : n.toLocaleString('en-GB'), pct = r => r.projection ? (r.voteShare == null ? '—' : r.voteShare.toFixed(1) + '%') : (100 * r.votes / r.valid).toFixed(2) + '%';
    const match = (r, k = selected) => k === 'all' || (D.lineages[k] ? D.lineages[k].includes(r.id) : k === 'regional' ? !!M[r.id].region : k === 'independence' ? r.independent : M[r.id].region === k || r.ideology === k);
    const partyLogo = p => A.parties[p.id]?.logo || window.LOCAL_LOGOS[p.logo] || '';
    const fullLogo = new Set(["D21", "PCTE", "MJ", "EB", "FEJONS", "IE"]);
    const logoHTML = (url, name, cl = '') => url ? `<img class="v20-logo ${cl}${fullLogo.has(name) ? ' v27-full-logo' : ''}" style="background:${esc(A.parties[name]?.color || M[name]?.color || ({ FA: "#ed582d", SALF: "#9b7561", Bildu: "#1ebf95", AA: "#28b790", Compromis: "#f5b650", PACMA: "#287c5c" })[name] || "#163f67")}" src="${esc(url)}" alt="${esc(name)} logo">` : `<span class="v20-logo v20-logo-text ${cl}" aria-label="${esc(name)} — logo pending">${esc(name)}</span>`;
    const label = k => filters.find(f => f[0] === k)?.[1] || ({ 'regional-left': 'Regional left', 'regional-right': 'Regional right', 'regional-centre': 'Regional centre', 'regional-mixed': 'Regional / mixed', 'mixed': 'Mixed / other' })[k] || k;
    function visibleRows(y) {
        const rows = byYear[y];
        if (y !== '2015' || selected !== 'Frente Amplio')
            return rows;
        return rows.flatMap(r => {
            if (r.id !== 'Podemos')
                return [r];
            return [true, false].map(allied => {
                let parts = r.components.filter(x => (x.id !== 'Podemos') === allied);
                return { ...r, id: allied ? 'Podemos-confluences' : 'Podemos-alone', seats: parts.reduce((n, x) => n + x.seats, 0), votes: parts.reduce((n, x) => n + x.votes, 0), components: parts, note: parts.map(x => x.id + ': ' + x.seats + ' seats').join('; ') + '. 2015 separate electoral lists; shown separately only for the FA lineage.' };
            });
        });
    }
    const count = y => visibleRows(y).filter(r => match(r)).reduce((s, r) => s + r.seats, 0);
    const shortName = r => ({ 'Podemos-confluences': 'Allies', 'Podemos-alone': 'Podemos', 'Mas Pais': 'Más País', 'FV': 'FV', 'PSP-US': 'PSP' })[r.id] || r.id;
    const tip = r => `${r.year} · ${M[r.id].name} (${shortName(r)})\n${r.seats} ${r.projection ? 'projected ' : ''}seat${r.seats === 1 ? '' : 's'} · ${r.projection ? pct(r) + ' estimated vote share' : num(r.votes) + ' votes · ' + pct(r) + ' of valid votes'}\n${label(r.ideology)}${M[r.id].region ? ' · Territorial list' : ''}${r.independent ? ' · Pro-independence' : ''}${r.note ? '\n' + r.note : ''}`;
    const W = 1150, H = 510, L = 48, R = 1132, T = 40, B = 445, step = (R - L) / years.length, bw = step * .79, scale = (B - T) / 350, Y = n => B - scale * n;
    function layout(y) {
        let n = 0;
        return visibleRows(y).filter(r => r.seats > 0).sort((a, b) => Number(match(b)) - Number(match(a)) || b.seats - a.seats || a.id.localeCompare(b.id)).map(r => {
            n += r.seats;
            return [r, Y(n)];
        });
    }
    function svgChart() {
        let s = `<svg id="full-parliament-history" class="chart history-extra-chart v20-parliament" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Historical Congress composition; ${esc(label(selected))}"><rect width="${W}" height="${H}" rx="7" fill="#0b3b68"/>`;
        for (let t of [0, 50, 100, 150, 176, 200, 250, 300, 350])
            s += `<line x1="${L}" x2="${R}" y1="${Y(t)}" y2="${Y(t)}" stroke="${t === 176 ? '#eab00f' : '#69b2ca'}" stroke-opacity="${t === 176 ? '.8' : '.2'}" ${t === 176 ? 'stroke-dasharray="5 4"' : ''}/><text x="${L - 7}" y="${Y(t) + 4}" text-anchor="end" fill="${t === 176 ? '#eab00f' : '#c2d9eb'}" font-size="11">${t}</text>`;
        s += '<defs>' + years.map((y, i) => `<clipPath id="v20-clip-${i}"><rect x="${L + i * step + (step - bw) / 2}" y="${T}" width="${bw}" height="${B - T}" rx="5"/></clipPath>`).join('') + '</defs>';
        years.forEach((y, i) => {
            let x = L + i * step + (step - bw) / 2;
            s += `<g clip-path="url(#v20-clip-${i})">`;
            layout(y).forEach(([r, yy], j) => {
                let m = M[r.id], h = r.seats * scale, active = match(r);
                s += `<g class="v20-block ${active ? '' : 'v20-muted'}" data-v20-year="${esc(y)}" data-v20-id="${esc(r.id)}" data-v20-y="${yy}" style="transform:translateY(${yy}px)" data-order="${j}"><rect class="hoverable" x="${x}" y="0" width="${bw}" height="${h}" fill="${m.color}" stroke="#0b3b68" stroke-width=".55" tabindex="0" role="button" data-tip="${esc(tip(r))}" aria-label="${esc(tip(r))}"/>`;
                if (h >= 30) {
                    let short = shortName(r);
                    short = short.length > 11 ? short.slice(0, 10) + '…' : short;
                    let fs = Math.min(11, (bw - 5) / (Math.max(1, short.length) * .58));
                    s += `<text x="${x + bw / 2}" y="${h / 2 - 2}" class="v20-block-label" text-anchor="middle" pointer-events="none" font-size="${fs}" fill="#fff">${esc(short)}</text><text x="${x + bw / 2}" y="${h / 2 + 11}" class="v20-block-label" text-anchor="middle" pointer-events="none" font-size="11" fill="#fff">${r.seats}</text>`;
                }
                else if (h >= 13)
                    s += `<text x="${x + bw / 2}" y="${h / 2 + 4}" class="v20-block-label" text-anchor="middle" pointer-events="none" font-size="10" fill="#fff">${r.seats}</text>`;
                s += '</g>';
            });
            s += `</g><text class="v20-total" data-v20-total="${y}" x="${x + bw / 2}" y="${Math.max(T - 8, Y(count(y)) - 5)}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${count(y)}</text><text x="${x + bw / 2}" y="${B + 20}" text-anchor="middle" fill="${y === '2026*' ? '#eab00f' : '#edf5ff'}" font-size="12" font-weight="600">${esc(y.replace(' A', '').replace(' N', ''))}</text>`;
            if (y === '2026*')
                s += `<rect x="${x - .8}" y="${T - .8}" width="${bw + 1.6}" height="${B - T + 1.6}" rx="5" stroke="#eab00f" stroke-width="1.5" stroke-dasharray="4 3" fill="none" pointer-events="none"/><text x="${x + bw / 2}" y="${B + 34}" text-anchor="middle" fill="#eab00f" font-size="10">Poll avg.</text>`;
            else if (y.includes(' '))
                s += `<text x="${x + bw / 2}" y="${B + 34}" text-anchor="middle" fill="#b8d1e5" font-size="10">${y.endsWith('A') ? 'Apr' : 'Nov'}</text>`;
        });
        s += `<line x1="${L}" x2="${R}" y1="${Y(176)}" y2="${Y(176)}" stroke="#eab00f" stroke-width="2" stroke-dasharray="5 4" pointer-events="none"/></svg>`;
        return s;
    }
    function button(k, n) {
        return `<button type="button" data-v20-filter="${esc(k)}" class="${selected === k ? 'active' : ''}" aria-pressed="${selected === k}">${esc(n)}</button>`;
    }
    function detail() {
        let rows = visibleRows(detailYear).slice().sort((a, b) => Number(match(b)) - Number(match(a)) || b.seats - a.seats);
        return `<div class="v20-detail-header"><strong>${esc(detailYear)} · ${detailYear === '2026*' ? 'ElectoPromedio projection' : 'elected Congress'}</strong><span>${count(detailYear)} / 350 highlighted</span><label>Election <select id="v20-election">${years.map(y => `<option ${y === detailYear ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select></label></div><div class="v20-table-wrap"><table class="v20-table"><thead><tr><th>Party / electoral list</th><th>Seats</th><th>Votes</th><th>${detailYear === '2026*' ? 'Estimated vote share' : 'Vote share'}</th><th>Family</th></tr></thead><tbody>${rows.map(r => `<tr class="${match(r) ? '' : 'v20-detail-muted'}"><td><span class="v20-table-party"><span class="v24-party-swatch" style="background:${esc(M[r.id].color)}" aria-hidden="true"></span> <span>${esc(M[r.id].name)} <small>${esc(shortName(r))}</small></span></span></td><td>${r.seats}</td><td>${num(r.votes)}</td><td>${pct(r)}</td><td>${esc(label(r.ideology))}${r.note ? ` <span tabindex="0" title="${esc(r.note)}" aria-label="${esc(r.note)}">ⓘ</span>` : ''}${r.components?.length > 1 ? `<small style="display:block;color:#b4cce0">${esc(r.components.map(x => x.id + ' ' + x.seats).join(' · '))}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function explanation() {
        if (selected === 'Frente Amplio')
            return 'FA includes historical parties and joint lists involving its components. In 2015 only the 27 allied Podemos confluence seats count, not the 42 standalone seats. UP and Sumar count in full; the 2026 FV joint list also overlaps the Podemos lineage.';
        if (selected === 'Podemos')
            return 'Podemos and its 2015 confluences, UP, Sumar and the 2026 FV joint list. These are entire electoral alliances, not individual Podemos MPs.';
        if (selected === 'independence')
            return 'Election-specific coding of explicit independence projects, not all regional parties. Ambiguous cases remain outside the filter.';
        if (selected === 'all')
            return 'All 350 seats per column. National alliances are consolidated. The final, gold-outlined column is a poll average, not a result.';
        if (['alternative-left', 'centre-left', 'centre', 'centre-right', 'far-right'].includes(selected))
            return 'National political families only. Standalone territorial parties are classified separately; national alliances include their regional confluences. Cs remains centre across all elections.';
        return 'Standalone territorial lists, not regional wings already counted within nationwide alliances.';
    }
    function historyPanel() {
        return `<section class="card v20-history" id="v20-history"><div class="charthead"><div><h2>The evolution of Parliament</h2></div>${exportButton('full-parliament-history')}</div><div class="v20-controls"><label>Party lineages</label><div class="v20-filter-row">${filters.slice(0, 6).map(f => button(...f)).join('')}</div><label>National ideology</label><div class="v20-filter-row">${filters.slice(6, 11).map(f => button(...f)).join('')}</div><label>Territorial politics</label><div class="v20-filter-row">${filters.slice(11).map(f => button(...f)).join('')}</div></div><div class="v20-svg-scroll">${svgChart()}</div><details class="v20-breakdown"><summary>Explore election-by-election party breakdown</summary><div id="v20-detail">${detail()}</div></details></section>`;
    }
    function updateFilter(k) {
        const splitChange = (selected === 'Frente Amplio') !== (k === 'Frente Amplio');
        selected = k;
        const root = document.querySelector('#v20-history');
        if (!root)
            return;
        root.querySelectorAll('[data-v20-filter]').forEach(b => {
            let on = b.dataset.v20Filter === k;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on);
        });
        let chart = root.querySelector('svg');
        if (splitChange) {
            const previous = new Map([...chart.querySelectorAll('.v20-block')].map(g => [g.dataset.v20Year + '|' + g.dataset.v20Id, +g.dataset.v20Y]));
            const oldTotals = new Map([...chart.querySelectorAll('.v20-total')].map(g => [g.dataset.v20Total, +g.getAttribute('y')]));
            chart.outerHTML = svgChart();
            chart = root.querySelector('svg');
            chart.dataset.v20Observed = '1';
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
                chart.querySelectorAll('.v20-block').forEach(g => {
                    let key = g.dataset.v20Year + '|' + g.dataset.v20Id, y = +g.dataset.v20Y, from = previous.get(key);
                    if (from == null && g.dataset.v20Year === '2015') {
                        from = previous.get('2015|Podemos') ?? previous.get('2015|Podemos-alone');
                        if (g.dataset.v20Id === 'Podemos-alone' && previous.has('2015|Podemos'))
                            from += 27 * scale;
                    }
                    g.animate([{ transform: `translateY(${from ?? y}px)` }, { transform: `translateY(${y}px)` }], { duration: 520, easing: 'cubic-bezier(.22,.8,.2,1)' });
                });
                chart.querySelectorAll('.v20-total').forEach(t => {
                    let delta = (oldTotals.get(t.dataset.v20Total) ?? +t.getAttribute('y')) - +t.getAttribute('y');
                    t.animate([{ transform: `translateY(${delta}px)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 420 });
                });
            }
            root.querySelector('#v20-detail').innerHTML = detail();
            return;
        }
        chart.setAttribute('aria-label', 'Historical Congress composition; ' + label(k));
        for (let y of years) {
            for (let [r, yy] of layout(y)) {
                let el = [...chart.querySelectorAll('[data-v20-year]')].find(n => n.dataset.v20Year === y && n.dataset.v20Id === r.id);
                if (!el)
                    continue;
                el.style.transform = `translateY(${yy}px)`;
                el.dataset.v20Y = yy;
                el.classList.toggle('v20-muted', !match(r));
            }
            let t = [...chart.querySelectorAll('[data-v20-total]')].find(n => n.dataset.v20Total === y);
            t.textContent = count(y);
            t.setAttribute('y', Math.max(T - 8, Y(count(y)) - 5));
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
                t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 });
        }
        root.querySelector('#v20-detail').innerHTML = detail();
    }
    function gallery(p) {
        let entries = A.parties[p.id].posters || [], items = entries.filter(x => x.file), slides = items.length ? items : entries.length ? entries : [{}];
        let i = (posterIndex[p.id] || 0) % slides.length, slide = slides[i], name = slide.title || `Campaign poster ${i + 1}`;
        return `<div class="v20-gallery" data-v20-gallery="${p.id}"><div class="v20-poster-stage">${slide.file ? `<button class="v20-poster-zoom" data-v20-zoom="${esc(p.id)}" aria-label="Enlarge poster"><img src="${esc(slide.file)}" alt="${esc(p.name + ' — ' + name)}"></button>` : `<div class="v20-poster-placeholder"><span class="v20-poster-icon" aria-hidden="true">▧</span><strong>${esc(name)}</strong><small>Campaign artwork pending</small></div>`}</div><div class="v20-gallery-nav"><button type="button" data-v20-poster="${p.id}" data-direction="-1" aria-label="Previous poster for ${esc(p.name)}" ${slides.length === 1 ? 'disabled' : ''}>‹</button><div><strong>${i + 1} / ${slides.length}</strong><div class="v20-dots">${slides.map((_, j) => `<button data-v20-dot="${p.id}" data-index="${j}" class="${i === j ? 'active' : ''}" aria-label="Poster ${j + 1}" aria-current="${i === j}"></button>`).join('')}</div></div><button type="button" data-v20-poster="${p.id}" data-direction="1" aria-label="Next poster for ${esc(p.name)}" ${slides.length === 1 ? 'disabled' : ''}>›</button></div><div class="v20-caption"><strong>${esc(slide.slogan || (slide.file ? name : 'Campaign slogan pending'))}</strong>${slide.translation ? `<span>${esc(slide.translation)}</span>` : ''}${slide.language ? `<small class="v20-language">${esc(({ en: 'English version', es: 'Spanish artwork', ca: 'Catalan artwork', gl: 'Galician artwork', eu: 'Basque / bilingual artwork' })[slide.language] || slide.language)}</small>` : ''}${slide.file && slide.title ? `<small>${esc(slide.title)}</small>` : ''}${slide.date ? `<small>${esc(slide.date)}</small>` : ''}${slide.source ? (/^https?:\/\//i.test(slide.source) ? `<a href="${esc(slide.source)}" target="_blank" rel="noopener">Source ↗</a>` : '') : ''}</div></div>`;
    }
    function partyCard(p) {
        let groups = PARTY_EU[p.eu] || [], open = expanded.has(p.id), assets = A.parties[p.id], actual = assets.posters.filter(x => x.file).length;
        return `<article class="v20-party-card" data-party="${p.id}"><button class="v20-party-heading" data-v20-expand="${p.id}" aria-expanded="${open}">${logoHTML(partyLogo(p), p.id)}<span class="v20-party-title"><strong>${esc(p.id === p.name || p.name.startsWith(p.id) ? p.name : p.id + ' · ' + p.name)}</strong><span class="v20-eu">${groups.length ? groups.map(groupBadge).join('') : '<small>European affiliation not assigned</small>'}</span><small>${actual ? actual + ' campaign image' + (actual === 1 ? '' : 's') : 'Campaign material pending'}</small></span><span class="v20-chevron" aria-hidden="true">${open ? '−' : '+'}</span></button><div class="v20-party-body" ${open ? '' : 'hidden'}>${gallery(p)}</div></article>`;
    }
    function partyGrid() {
        let q = partySearch.trim().toLowerCase(), result = D.parties.filter(p => (partyScope === 'all' || (partyScope === 'major') === p.major) && (!q || (p.name + ' ' + p.id).toLowerCase().includes(q)));
        return ['major', 'minor'].map((t, i) => {
            let a = result.filter(p => p.major === (i === 0));
            return a.length ? `<section class="v20-party-section"><div class="v20-section-head"><h2>${i === 0 ? 'Major parties' : 'Minor parties'}</h2><span>${a.length} formations</span></div><div class="v20-party-grid">${a.map(partyCard).join('')}</div></section>` : '';
        }).join('') || '<div class="card">No matching parties.</div>';
    }
    function partiesPage() {
        app.innerHTML = hero('SPAIN · 29 NOVEMBER 2026', 'Parties & campaigns', 'Explore the parties, European political families and campaign artwork in original languages and English versions.', 'CAMPAIGN GUIDE') + `<div class="card v20-campaign-intro"><div class="v20-section-head"><h2>Political formations</h2><span>${D.parties.filter(p => p.major).length} major · ${D.parties.filter(p => !p.major).length} minor</span></div><div class="v20-party-controls"><div class="v20-scope-row">${['all', 'major', 'minor'].map(k => `<button data-v20-scope="${k}" class="${partyScope === k ? 'active' : ''}" aria-pressed="${partyScope === k}">${k === 'all' ? 'All parties' : k === 'major' ? 'Major parties' : 'Minor parties'}</button>`).join('')}</div><input type="search" id="v20-party-search" aria-label="Find a party" placeholder="Search parties…" value="${esc(partySearch)}"><button data-v20-expand-all="1">Expand all</button><button data-v20-expand-all="0">Collapse all</button></div></div><div id="v20-party-grid">${partyGrid()}</div>`;
    }
    function refreshParties() {
        let g = document.querySelector('#v20-party-grid');
        if (g)
            g.innerHTML = partyGrid();
    }
    function changePoster(id, step, absolute = false) {
        let p = D.parties.find(p => p.id === id), a = A.parties[id].posters, real = a.filter(x => x.file).length, n = real || a.length || 1;
        posterIndex[id] = ((absolute ? step : (posterIndex[id] || 0) + step) % n + n) % n;
        let g = document.querySelector(`[data-v20-gallery="${id}"]`);
        if (g) {
            let focused = document.activeElement?.closest("[data-v20-gallery]") === g;
            g.outerHTML = gallery(p);
            let next = document.querySelector(`[data-v20-gallery="${id}"]`);
            if (focused)
                next.querySelector(`[data-v20-poster][data-direction="${step < 0 ? -1 : 1}"]`)?.focus({ preventScroll: true });
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
                next.querySelector('.v20-poster-stage').animate([{ opacity: .35, transform: `translateX(${step < 0 ? -8 : 8}px)` }, { opacity: 1, transform: 'none' }], { duration: 240 });
        }
    }
    document.addEventListener('click', e => {
        let b = e.target.closest('[data-v20-filter],[data-v20-expand],[data-v20-scope],[data-v20-expand-all],[data-v20-poster],[data-v20-dot],[data-v20-zoom]');
        if (b) {
            let d = b.dataset;
            if (d.v20Filter) {
                updateFilter(d.v20Filter);
            }
            else if (d.v20Expand) {
                let id = d.v20Expand, open = !expanded.has(id);
                open ? expanded.add(id) : expanded.delete(id);
                b.setAttribute('aria-expanded', open);
                b.querySelector('.v20-chevron').textContent = open ? '−' : '+';
                b.nextElementSibling.hidden = !open;
                if (open && !matchMedia('(prefers-reduced-motion: reduce)').matches)
                    b.nextElementSibling.animate([{ opacity: 0, transform: 'translateY(-7px)' }, { opacity: 1, transform: 'none' }], { duration: 250 });
            }
            else if (d.v20Scope) {
                partyScope = d.v20Scope;
                document.querySelectorAll('[data-v20-scope]').forEach(x => {
                    x.classList.toggle('active', x === b);
                    x.setAttribute('aria-pressed', x === b);
                });
                refreshParties();
            }
            else if (d.v20ExpandAll !== undefined) {
                expanded = d.v20ExpandAll === '1' ? new Set(D.parties.map(p => p.id)) : new Set();
                refreshParties();
            }
            else if (d.v20Poster) {
                changePoster(d.v20Poster, +d.direction);
            }
            else if (d.v20Dot) {
                changePoster(d.v20Dot, +d.index, true);
            }
            else if (d.v20Zoom) {
                let id = d.v20Zoom, items = A.parties[id].posters.filter(x => x.file), s = items[(posterIndex[id] || 0) % items.length];
                if (s) {
                    let dlg = document.createElement('dialog');
                    dlg.className = 'v20-poster-dialog';
                    dlg.innerHTML = `<button aria-label="Close poster">Close ×</button><img src="${esc(s.file)}" alt="${esc(s.title || id)}">`;
                    dlg.querySelector('button').onclick = () => dlg.close();
                    dlg.addEventListener('close', () => dlg.remove());
                    document.body.append(dlg);
                    dlg.showModal();
                }
            }
            return;
        }
        let rect = e.target.closest('.v20-block rect');
        if (rect) {
            let box = rect.getBoundingClientRect();
            showtip(rect, e.clientX || box.x + box.width / 2, e.clientY || box.y + box.height / 2);
            let g = rect.parentElement;
            detailYear = g.dataset.v20Year;
            let detailEl = document.querySelector('#v20-detail');
            if (detailEl)
                detailEl.innerHTML = detail();
        }
    });
    document.addEventListener('change', e => {
        if (e.target.id === 'v20-election') {
            detailYear = e.target.value;
            document.querySelector('#v20-detail').innerHTML = detail();
        }
    });
    document.addEventListener('input', e => {
        if (e.target.id === 'v20-party-search') {
            partySearch = e.target.value;
            refreshParties();
        }
    });
    document.addEventListener('keydown', e => {
        let g = e.target.closest('[data-v20-gallery]');
        if (g && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            changePoster(g.dataset.v20Gallery, e.key === 'ArrowLeft' ? -1 : 1);
        }
        let r = e.target.closest('.v20-block rect');
        if (r && ['Enter', ' '].includes(e.key)) {
            e.preventDefault();
            let b = r.getBoundingClientRect();
            showtip(r, b.x + b.width / 2, b.y + b.height / 2);
        }
    });
    const observer = new IntersectionObserver(es => es.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting)
            return;
        observer.unobserve(target);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        target.querySelectorAll('.v20-block').forEach((g, i) => {
            let y = +g.dataset.v20Y;
            g.animate([{ transform: `translateY(${y - 410}px)`, opacity: 0 }, { transform: `translateY(${y}px)`, opacity: 1 }], { duration: 480, delay: Math.min(420, Math.floor(i / 8) * 13), easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' });
        });
    }), { threshold: .22 });
    const watch = () => {
        let el = document.querySelector('#full-parliament-history');
        if (el && !el.dataset.v20Observed) {
            el.dataset.v20Observed = '1';
            observer.observe(el);
        }
    };
    new MutationObserver(watch).observe(document.querySelector('#app'), { childList: true, subtree: true });
    let deckId = null, deckBusy = 0;
    const rmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches, deckList = () => {
        let q = partySearch.trim().toLowerCase();
        return D.parties.filter(p => (partyScope === 'all' || (partyScope === 'major') === p.major) && (!q || (p.name + ' ' + p.id).toLowerCase().includes(q)));
    };
    const slidesOf = p => {
        let e = A.parties[p.id].posters || [], r = e.filter(x => x.file);
        return r.length ? r : e.length ? e : [{}];
    }, curOf = p => (posterIndex[p.id] || 0) % slidesOf(p).length;
    const LANG = { en: 'English version', es: 'Spanish artwork', ca: 'Catalan artwork', gl: 'Galician artwork', eu: 'Basque / bilingual artwork' };
    function caption(s, p) {
        const n = s.title || 'Campaign poster';
        return `<strong>${esc(s.slogan || (s.file ? n : 'Campaign slogan pending'))}</strong>${s.translation && s.translation.trim() !== (s.slogan || '').trim() ? `<span>${esc(s.translation)}</span>` : ''}${s.source && /^https?:\/\//i.test(s.source) ? `<a href="${esc(s.source)}" target="_blank" rel="noopener">Source ↗</a>` : ''}`;
    }
    function railHTML(list) {
        return `<div class="pd-track"><i class="pd-ind"></i>${list.map(p => `<button type="button" class="pd-chip${p.id === deckId ? ' on' : ''}" data-deck-party="${esc(p.id)}" aria-pressed="${p.id === deckId}" aria-label="${esc(p.name)}">${logoHTML(partyLogo(p), p.id)}<span class="pd-chip-name">${esc(p.id)}</span><span class="pd-chip-groups" aria-label="European political families">${(PARTY_EU[p.eu] || []).map(groupBadge).join('')}</span></button>`).join('')}</div>`;
    }
    function stageHTML(p, list) {
        const sl = slidesOf(p), n = sl.length, c = curOf(p), groups = PARTY_EU[p.eu] || [], real = sl.filter(x => x.file).length, i = list.findIndex(x => x.id === p.id);
        return `<div class="pd-info"><div class="pd-badge">${logoHTML(partyLogo(p), p.id)}</div><h2>${esc(p.name)}</h2><div class="v20-eu">${groups.length ? groups.map(groupBadge).join('') : ''}</div><p class="pd-meta">${p.major ? 'Major party' : 'Minor party'} · ${real ? real + ' campaign image' + (real === 1 ? '' : 's') : 'Campaign material pending'}</p><div class="pd-cap" id="pd-cap">${caption(sl[c], p)}</div><div class="pd-actions"><button type="button" data-deck-flip="-1" aria-label="Previous poster"${n < 2 ? ' disabled' : ''}>‹</button><span class="pd-count" id="pd-count">${c + 1} / ${n}</span><button type="button" data-deck-flip="1" aria-label="Next poster"${n < 2 ? ' disabled' : ''}>›</button>${sl[c].file ? '<button type="button" class="pd-zoom" data-deck-zoom="1">⤢ Enlarge</button>' : ''}</div><p class="pd-keys"><b>←</b><b>→</b> party <b>↑</b><b>↓</b> poster · ${i + 1} of ${list.length}</p></div><div class="pd-deck" data-deck-front="1" aria-label="Poster deck">${sl.map((s, k) => `<figure class="pd-card" style="--pos:${(k - c + n) % n}${s.file ? `;--img:url('${esc(s.file)}')` : ''}">${s.file ? `<img src="${esc(s.file)}" alt="${esc(p.name + ' — ' + (s.title || 'poster'))}" draggable="false">` : `<div class="v20-poster-placeholder"><span class="v20-poster-icon" aria-hidden="true">▧</span><strong>${esc(s.title || 'Campaign poster')}</strong><small>Campaign artwork pending</small></div>`}</figure>`).join('')}</div>`;
    }
    function placeInd(anim) {
        const t = document.querySelector('.pd-track'), on = t && t.querySelector('.pd-chip.on'), ind = t && t.querySelector('.pd-ind');
        if (!ind)
            return;
        if (!on) {
            ind.style.opacity = 0;
            return;
        }
        ind.style.opacity = 1;
        if (!anim || rmo())
            ind.style.transition = 'none';
        else
            ind.style.transition = '';
        ind.style.width = on.offsetWidth + 'px';
        ind.style.height = on.offsetHeight + 'px';
        ind.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`;
        if (!anim)
            requestAnimationFrame(() => ind.style.transition = '');
        const r = document.querySelector('#pd-rail');
        if (r)
            r.scrollTo({ left: on.offsetLeft - r.clientWidth / 2 + on.offsetWidth / 2, behavior: anim && !rmo() ? 'smooth' : 'auto' });
    }
    function deckPage() {
        const list = deckList();
        if (!deckId || !list.some(p => p.id === deckId))
            deckId = (list[0] || D.parties[0]).id;
        const p = D.parties.find(x => x.id === deckId);
        app.innerHTML = hero('SPAIN · 29 NOVEMBER 2026', 'Parties & campaigns', '', 'CAMPAIGN GUIDE') + `<div class="card pd"><div class="pd-top"><div class="pd-scope">${['all', 'major', 'minor'].map(k => `<button type="button" data-deck-scope="${k}" class="${partyScope === k ? 'active' : ''}" aria-pressed="${partyScope === k}">${k === 'all' ? 'All parties' : k === 'major' ? 'Major' : 'Minor'}</button>`).join('')}</div><input type="search" id="pd-search" aria-label="Find a party" placeholder="Search parties…" value="${esc(partySearch)}"><span class="pd-total" id="pd-total">${list.length} parties</span></div><div class="pd-rail" id="pd-rail">${railHTML(list)}</div><div class="pd-stage" id="pd-stage">${list.length ? stageHTML(p, list) : '<p>No matching parties.</p>'}</div></div>`;
        placeInd(false);
        enterDeck(0);
    }
    function enterDeck(dir) {
        if (rmo())
            return;
        const st = document.querySelector('#pd-stage');
        if (!st)
            return;
        st.querySelector('.pd-info')?.animate([{ opacity: 0, transform: `translateX(${dir * -26}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.2,1)' });
        st.querySelectorAll('.pd-card').forEach((c, i) => {
            const pos = +c.style.getPropertyValue('--pos');
            if (pos < 3)
                c.animate([{ opacity: 0, translate: `${dir * 60}px 24px` }, { opacity: 1, translate: '0 0' }], { duration: 480, delay: pos * 70, easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'backwards' });
        });
    }
    function selectParty(id, dir) {
        if (id === deckId)
            return;
        const list = deckList(), p = D.parties.find(x => x.id === id);
        if (!p)
            return;
        deckId = id;
        document.querySelectorAll('.pd-chip').forEach(b => {
            const on = b.dataset.deckParty === id;
            b.classList.toggle('on', on);
            b.setAttribute('aria-pressed', on);
        });
        placeInd(true);
        document.querySelector('#pd-stage').innerHTML = stageHTML(p, list);
        enterDeck(dir || 1);
    }
    function stepParty(d) {
        const list = deckList();
        if (!list.length)
            return;
        const i = list.findIndex(p => p.id === deckId);
        selectParty(list[(i + d + list.length) % list.length].id, d);
    }
    function flip(step) {
        const p = D.parties.find(x => x.id === deckId), deck = document.querySelector('.pd-deck');
        if (!p || !deck)
            return;
        const sl = slidesOf(p), n = sl.length;
        if (n < 2)
            return;
        const cards = [...deck.children];
        cards.forEach(c => c.getAnimations().forEach(a => a.finish()));
        const old = curOf(p), cur = (old + step + n) % n;
        posterIndex[p.id] = cur;
        const mv = cards[step > 0 ? old : cur], ease = 'cubic-bezier(.22,.8,.2,1)';
        cards.forEach((c, i) => {
            const pos = (i - cur + n) % n;
            c.style.setProperty('--pos', pos);
            if (c === mv) {
                c.style.transition = 'none';
                if (!rmo()) {
                    const out = [{ transform: 'none', opacity: 1 }, { transform: 'translate(120%,-3%) rotate(15deg)', opacity: 0 }], inn = [{ transform: 'translate(-120%,-3%) rotate(-15deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], a = c.animate(step > 0 ? out : inn, { duration: step > 0 ? 340 : 420, easing: ease, fill: step > 0 ? 'forwards' : 'backwards' });
                    a.onfinish = () => {
                        c.style.transition = '';
                        if (step > 0)
                            a.cancel();
                    };
                }
                else
                    c.style.transition = '';
            }
        });
        if (rmo())
            cards.forEach(c => c.style.transition = '');
        const cap = document.querySelector('#pd-cap');
        cap.innerHTML = caption(sl[cur], p);
        if (!rmo())
            cap.animate([{ opacity: 0, transform: `translateY(${step > 0 ? 8 : -8}px)` }, { opacity: 1, transform: 'none' }], { duration: 300 });
        document.querySelector('#pd-count').textContent = `${cur + 1} / ${n}`;
        const z = document.querySelector('.pd-zoom');
        if (z)
            z.hidden = !sl[cur].file;
    }
    function zoomPoster() {
        const p = D.parties.find(x => x.id === deckId), s = slidesOf(p)[curOf(p)];
        if (!s || !s.file)
            return;
        const dlg = document.createElement('dialog');
        dlg.className = 'v20-poster-dialog';
        dlg.innerHTML = `<button aria-label="Close poster">Close ×</button><img src="${esc(s.file)}" alt="${esc(s.title || p.id)}">`;
        dlg.querySelector('button').onclick = () => dlg.close();
        dlg.addEventListener('click', e => {
            if (e.target === dlg)
                dlg.close();
        });
        dlg.addEventListener('close', () => dlg.remove());
        document.body.append(dlg);
        dlg.showModal();
    }
    function refreshRail() {
        const list = deckList(), r = document.querySelector('#pd-rail');
        if (!r)
            return;
        if (!list.some(p => p.id === deckId) && list.length) {
            deckId = list[0].id;
            document.querySelector('#pd-stage').innerHTML = stageHTML(list[0], list);
            enterDeck(1);
        }
        r.innerHTML = railHTML(list);
        document.querySelector('#pd-total').textContent = list.length + ' parties';
        placeInd(false);
        if (!list.length)
            document.querySelector('#pd-stage').innerHTML = '<p class="pd-empty">No matching parties.</p>';
    }
    let railDrag = null, railSuppress = 0;
    document.addEventListener('pointerdown', e => {
        const rail = e.target.closest('#pd-rail');
        if (!rail || e.pointerType === 'touch' || e.button !== 0)
            return;
        railDrag = { rail, id: e.pointerId, x: e.clientX, left: rail.scrollLeft, moved: false };
        railSuppress = 0;
    });
    document.addEventListener('dragstart', e => {
        if (e.target.closest('#pd-rail'))
            e.preventDefault();
    });
    document.addEventListener('pointermove', e => {
        const d = railDrag;
        if (!d || d.id !== e.pointerId)
            return;
        if (!d.moved && Math.abs(e.clientX - d.x) < 5)
            return;
        if (!d.moved) {
            d.moved = true;
            d.rail.classList.add('dragging');
            d.rail.setPointerCapture(e.pointerId);
        }
        d.rail.scrollLeft = d.left + d.x - e.clientX;
        e.preventDefault();
    }, { passive: false });
    function endRailDrag(e) {
        const d = railDrag;
        if (!d || d.id !== e.pointerId)
            return;
        railDrag = null;
        if (d.moved) {
            railSuppress = Date.now() + 350;
            d.rail.classList.remove('dragging');
            if (d.rail.hasPointerCapture(e.pointerId))
                d.rail.releasePointerCapture(e.pointerId);
        }
    }
    document.addEventListener('pointerup', endRailDrag);
    document.addEventListener('pointercancel', endRailDrag);
    document.addEventListener('click', e => {
        if (e.target.closest('#pd-rail') && Date.now() < railSuppress) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }, true);
    let sx = null;
    document.addEventListener('pointerdown', e => {
        sx = e.target.closest('.pd-deck') ? e.clientX : null;
    });
    document.addEventListener('pointerup', e => {
        if (sx == null)
            return;
        const dx = e.clientX - sx;
        sx = null;
        if (Math.abs(dx) > 50) {
            flip(dx < 0 ? 1 : -1);
            deckBusy = Date.now();
        }
    });
    document.addEventListener('click', e => {
        const t = e.target;
        let b;
        if (b = t.closest('[data-deck-party]')) {
            const l = deckList(), a = l.findIndex(p => p.id === deckId), c = l.findIndex(p => p.id === b.dataset.deckParty);
            selectParty(b.dataset.deckParty, c >= a ? 1 : -1);
        }
        else if (b = t.closest('[data-deck-flip]'))
            flip(+b.dataset.deckFlip);
        else if (t.closest('[data-deck-zoom]'))
            zoomPoster();
        else if (b = t.closest('[data-deck-scope]')) {
            partyScope = b.dataset.deckScope;
            document.querySelectorAll('[data-deck-scope]').forEach(x => {
                x.classList.toggle('active', x === b);
                x.setAttribute('aria-pressed', x === b);
            });
            refreshRail();
        }
        else if (t.closest('.pd-deck') && Date.now() - deckBusy > 350)
            flip(1);
    });
    document.addEventListener('input', e => {
        if (e.target.id === 'pd-search') {
            partySearch = e.target.value;
            refreshRail();
        }
    });
    document.addEventListener('keydown', e => {
        if (!document.querySelector('.pd') || e.target.matches('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey)
            return;
        const k = e.key;
        if (k === 'ArrowRight') {
            e.preventDefault();
            stepParty(1);
        }
        else if (k === 'ArrowLeft') {
            e.preventDefault();
            stepParty(-1);
        }
        else if (k === 'ArrowDown' || k === ' ') {
            e.preventDefault();
            flip(1);
        }
        else if (k === 'ArrowUp') {
            e.preventDefault();
            flip(-1);
        }
        else if (k === 'Enter' && e.target.closest('.pd-deck'))
            zoomPoster();
    });
    window.addEventListener('resize', () => placeInd(false));
    return { historyPanel, partiesPage: deckPage, match, filters, byYear };
})();
