'use strict';
(() => {
    let govShown = false;
    const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    const ease = t => 1 - Math.pow(1 - t, 3), EZ = 'cubic-bezier(.22,.8,.2,1)';
    let tok = 0;
    function count(node, from, to, fmtf, ms = 420) {
        const my = ++tok;
        if (rm() || !isFinite(from) || from === to) {
            node.textContent = fmtf(to);
            return;
        }
        const t0 = performance.now();
        (function f(n) {
            if (my !== tok)
                return;
            const t = Math.min(1, (n - t0) / ms);
            node.textContent = fmtf(from + (to - from) * ease(t));
            if (t < 1)
                requestAnimationFrame(f);
        })(t0);
    }
    const sweep = () => {
        if (rm())
            return;
        $$('#hemicycle .coal-dot').forEach((p, i) => { p.setAttribute('pathLength', '1'); p.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 1' }], { duration: 520, delay: i * 28, easing: EZ, fill: 'backwards' }); });
    };
    const enter = () => {
        if (rm())
            return;
        $$('#app .hero,#app .card,#app .sourcegroup').slice(0, 8).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 60, easing: EZ, fill: 'backwards' }));
    };
    const bp = window.page;
    window.page = function () {
        govShown = false;
        bp();
        enter();
        if ($('#hemicycle'))
            sweep();
    };
    const br = window.redraw;
    const num = t => { const m = String(t).match(/^([+−-]?)(\d[\d,]*\.?\d*)(.*)$/); return m ? { v: parseFloat(m[2].replace(/,/g, '')), d: (m[2].split('.')[1] || '').length, pre: m[1], suf: m[3] } : null; };
    function capture() {
        const cs = s => [...document.querySelectorAll(s)];
        return { had: !!$('#turnout-balance'),
            pts: new Map(cs('#turnout-balance [data-point]').map(e => [e.dataset.point, e.getAttribute('opacity') || '1'])),
            lbl: new Map(cs('#turnout-balance [data-ylabel]').map(e => [e.dataset.ylabel, e.getAttribute('opacity') || '1'])),
            chips: new Map(cs('.year-chip').map(e => { const k = getComputedStyle(e); return [e.dataset.year, { on: e.classList.contains('on'), bg: k.backgroundColor, col: k.color }]; })),
            met: new Map(cs('.metric').map(e => [e.querySelector('small')?.textContent, e.querySelector('strong')?.textContent])),
            trend: (l => l ? ['x1', 'y1', 'x2', 'y2'].map(a => +l.getAttribute(a)) : null)($('#turnout-balance line[clip-path]')) };
    }
    function post(p) {
        if (rm())
            return;
        const D = { duration: 380, easing: EZ };
        $$('#turnout-balance [data-point]').forEach(e => {
            const o = p.pts.get(e.dataset.point), n = e.getAttribute('opacity') || '1';
            if (o && o !== n)
                e.animate([{ opacity: o }, { opacity: n }], D);
        });
        $$('#turnout-balance [data-ylabel]').forEach(e => {
            const o = p.lbl.get(e.dataset.ylabel), n = e.getAttribute('opacity') || '1';
            if (o && o !== n)
                e.animate([{ opacity: o }, { opacity: n }], D);
        });
        $$('.year-chip').forEach(e => {
            const o = p.chips.get(e.dataset.year);
            if (o && o.on !== e.classList.contains('on')) {
                const k = getComputedStyle(e);
                e.animate([{ backgroundColor: o.bg, color: o.col, transform: 'scale(.88)' }, { backgroundColor: k.backgroundColor, color: k.color, transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.4,.5,1)' });
            }
        });
        $$('.metric').forEach(e => {
            const st = e.querySelector('strong'), o = num(p.met.get(e.querySelector('small')?.textContent) || ''), n = num(st?.textContent || '');
            if (!st)
                return;
            st.dataset.v8 = 1;
            if (!o || !n || o.v === n.v)
                return;
            const t0 = performance.now(), my = st._t = Symbol();
            (function f(now) {
                if (st._t !== my || !st.isConnected)
                    return;
                const t = Math.min(1, (now - t0) / 520), v = o.v + (n.v - o.v) * ease(t);
                st.textContent = n.pre + v.toLocaleString('en-GB', { minimumFractionDigits: n.d, maximumFractionDigits: n.d }) + n.suf;
                if (t < 1)
                    requestAnimationFrame(f);
            })(t0);
        });
        const L = $('#turnout-balance line[clip-path]');
        if (L) {
            if (p.trend) {
                const to = ['x1', 'y1', 'x2', 'y2'].map(a => +L.getAttribute(a)), t0 = performance.now();
                (function f(now) {
                    if (!L.isConnected)
                        return;
                    const t = Math.min(1, (now - t0) / 480);
                    ['x1', 'y1', 'x2', 'y2'].forEach((a, i) => L.setAttribute(a, p.trend[i] + (to[i] - p.trend[i]) * ease(t)));
                    if (t < 1)
                        requestAnimationFrame(f);
                })(t0);
            }
            else
                L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 80, fill: 'backwards' });
        }
        if (!p.had)
            $$('#turnout-balance .forecast-guide').forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 150, fill: 'backwards' }));
    }
    window.redraw = function (fn) {
        const pre = capture();
        br(fn);
        if (fn === window.coalitionPage)
            sweep();
        post(pre);
    };
    document.addEventListener('click', e => {
        const c = e.target.closest('.year-chip'), pr = e.target.closest('[data-yf]');
        if (!c && !pr)
            return;
        const all = $$('.year-chip').map(x => x.dataset.year);
        if (c) {
            const y = c.dataset.year;
            if (h.off.has(y))
                h.off.delete(y);
            else {
                if (all.length - h.off.size <= 1) {
                    if (!rm())
                        c.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 220 });
                    return;
                }
                h.off.add(y);
            }
        }
        else {
            const v = pr.dataset.yf;
            h.off.clear();
            if (v !== 'all') {
                const [a, b] = v.split('-').map(Number);
                all.forEach(y => {
                    const n = parseInt(y);
                    if (n < a || n > b)
                        h.off.add(y);
                });
            }
        }
        window.redraw(historyPage);
    });
    let prevC = null;
    const bc = window.coalResult;
    window.coalResult = function () {
        const t = $('#hemicycle text[font-size="54"]'), prev = t ? parseFloat(t.textContent) : null, pm = t ? t.textContent.includes('%') : false;
        bc();
        const n = $('#hemicycle text[font-size="54"]');
        if (!n)
            return;
        const to = parseFloat(n.textContent), pct = n.textContent.includes('%');
        if (prev != null && pm === pct)
            count(n, prev, to, v => pct ? fmt(v) + '%' : fmt(v, 0));
        if (!rm())
            $('.coal-big strong')?.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    };
    const STATUS = { 'abstentions': 'ABSTAINED', 'external yes votes': 'Voted YES · outside government', 'government yes votes': 'Voted YES · governing party', 'government seats': 'Governing party seats' };
    function polishGov(svg) {
        svg.removeAttribute('data-wait');
        svg.closest('.card')?.querySelectorAll('.gov-legend.on,.gov-note.on').forEach(e => {
            if (!rm())
                e.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EZ });
        });
        const first = !govShown;
        govShown = true;
        const gs = [...svg.querySelectorAll('g[clip-path]')];
        gs.forEach((g, i) => {
            let j = 0, go = first;
            [...g.children].forEach(el => {
                if (el.matches('rect[data-tip]')) {
                    const L = el.dataset.tip.split('\n'), m = (L[1] || '').match(/^(.+?): (\d+) (.*)$/);
                    if (m) {
                        const t = `${m[1]} · ${m[2]} seats\n${STATUS[m[3]] || m[3]}\n${L[0]}`;
                        el.dataset.tip = t;
                        el.setAttribute('aria-label', t.replace(/\n/g, '. '));
                        go = first || m[3] === 'abstentions' || m[3] === 'external yes votes';
                    }
                    j++;
                }
                if (go && !rm())
                    el.animate([{ transform: 'translateY(-340px)' }, { transform: 'translateY(0)' }], { duration: 560, delay: i * 26 + Math.max(0, j - 1) * 48, easing: 'cubic-bezier(.3,1.25,.55,1)', fill: 'backwards' });
            });
        });
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
            io.unobserve(e.target);
            polishGov(e.target);
        }
    }), { threshold: .35 });
    function watch(g) {
        g.dataset.v8 = 1;
        const r = g.getBoundingClientRect(), vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (r.height > 0 && vis >= .35 * r.height)
            polishGov(g);
        else {
            g.setAttribute('data-wait', '');
            io.observe(g);
        }
    }
    function metrics(root) {
        root.querySelectorAll('.metric strong,.em-big').forEach(el => {
            if (el.dataset.v8)
                return;
            el.dataset.v8 = 1;
            const m = el.textContent.match(/^([+−-]?)(\d[\d,]*\.?\d*)(.*)$/);
            if (!m || rm())
                return;
            const to = parseFloat(m[2].replace(/,/g, '')), d = (m[2].split('.')[1] || '').length, t0 = performance.now();
            (function f(n) {
                if (!el.isConnected)
                    return;
                const t = Math.min(1, (n - t0) / 700), v = to * ease(t);
                el.textContent = m[1] + v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }) + m[3];
                if (t < 1)
                    requestAnimationFrame(f);
            })(t0);
        });
    }
    function guides(root) {
        root.querySelectorAll('#turnout-balance .forecast-guide,#turnout-balance line[clip-path]').forEach(l => {
            if (!l.dataset.v8) {
                l.dataset.v8 = 1;
                if (!rm())
                    l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 150, fill: 'backwards' });
            }
        });
    }
    new MutationObserver(ms => {
        for (const m of ms)
            for (const n of m.addedNodes) {
                if (n.nodeType !== 1)
                    continue;
                const g = n.id === 'government-history' ? n : n.querySelector?.('#government-history');
                if (g && !g.dataset.v8)
                    watch(g);
                metrics(n);
            }
    }).observe($('#app'), { childList: true, subtree: true });
    {
        const g = $('#government-history');
        if (g)
            watch(g);
    }
    function pm(on) {
        document.body.classList.toggle('pm', on === undefined ? !document.body.classList.contains('pm') : on);
        if (document.body.classList.contains('pm'))
            document.documentElement.requestFullscreen?.().catch(() => { });
        else if (document.fullscreenElement)
            document.exitFullscreen?.();
    }
    const nav = $('nav'), b = document.createElement('button');
    b.id = 'pm-btn';
    b.textContent = '⛶ Presentation';
    b.title = 'Hide header/footer (P)';
    b.onclick = () => pm();
    nav.after(b);
    const x = document.createElement('button');
    x.id = 'pm-exit';
    x.textContent = 'Exit presentation (Esc)';
    x.onclick = () => pm(false);
    document.body.append(x);
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement)
            document.body.classList.remove('pm');
    });
    const pages = [...nav.querySelectorAll('a')].map(a => a.dataset.page);
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select,textarea'))
            return;
        if (e.key === 'p' || e.key === 'P')
            pm();
        else if (e.key === 'Escape' && document.body.classList.contains('pm'))
            pm(false);
        else if (/^[1-9]$/.test(e.key) && pages[+e.key - 1])
            location.hash = pages[+e.key - 1];
    });
    document.addEventListener('error', e => {
        const i = e.target;
        if (i.tagName === 'IMG' && i.classList.contains('party-logo'))
            i.style.visibility = 'hidden';
    }, true);
    enter();
    metrics(document);
})();
(() => {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, EZ = 'cubic-bezier(.22,.8,.2,1)';
    const dock = document.createElement('nav');
    dock.id = 'dock';
    dock.setAttribute('aria-label', 'Sections on this page');
    document.body.append(dock);
    let cards = [], spy = null, t = 0;
    const titleOf = c => ((c.querySelector('h2,h3') || {}).textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44);
    function buildDock() {
        cards = $$('#app .card').filter(c => titleOf(c) && c.offsetHeight > 140);
        spy && spy.disconnect();
        if (cards.length < 3 || innerWidth < 1400) {
            dock.innerHTML = '';
            dock.classList.remove('has');
            return;
        }
        dock.classList.add('has');
        dock.innerHTML = cards.map((c, i) => `<button type="button" data-dock="${i}" aria-label="${titleOf(c).replace(/"/g, '')}"><span>${titleOf(c).replace(/</g, '&lt;')}</span><i></i></button>`).join('');
        spy = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) {
                const i = cards.indexOf(e.target);
                $$('#dock button').forEach((b, j) => b.classList.toggle('on', j === i));
            }
        }), { rootMargin: '-30% 0px -60% 0px' });
        cards.forEach(c => spy.observe(c));
    }
    const later = () => { clearTimeout(t); t = setTimeout(buildDock, 180); };
    new MutationObserver(later).observe($('#app'), { childList: true });
    window.addEventListener('resize', later);
    later();
    const go = i => { const c = cards[Math.max(0, Math.min(cards.length - 1, i))]; c && c.scrollIntoView({ behavior: rm() ? 'auto' : 'smooth', block: 'start' }); };
    dock.addEventListener('click', e => {
        const b = e.target.closest('[data-dock]');
        if (b)
            go(+b.dataset.dock);
    });
    function jump(d) {
        if (!cards.length)
            buildDock();
        const y = innerHeight * .35;
        let cur = -1;
        cards.forEach((c, i) => {
            if (c.getBoundingClientRect().top <= y)
                cur = i;
        });
        go(cur + d);
    }
    const help = document.createElement('div');
    help.id = 'keys-help';
    help.hidden = true;
    help.innerHTML = '<div><h3>Presenter shortcuts</h3><p><b>1–9</b> switch page</p><p><b>J</b> / <b>K</b> next / previous section</p><p><b>P</b> presentation mode · <b>Esc</b> exit</p><p><b>← →</b> party · <b>↑ ↓</b> poster (Parties page)</p><p><b>?</b> show / hide this panel</p></div>';
    document.body.append(help);
    help.addEventListener('click', () => help.hidden = true);
    const hb = document.createElement('button');
    hb.id = 'help-btn';
    hb.textContent = '?';
    hb.title = 'Shortcuts (?)';
    hb.setAttribute('aria-label', 'Keyboard shortcuts');
    hb.onclick = () => help.hidden = !help.hidden;
    document.body.append(hb);
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select,textarea'))
            return;
        if (e.key === '?') {
            help.hidden = !help.hidden;
        }
        else if (e.key === 'Escape')
            help.hidden = true;
        else if (e.key === 'j' || e.key === 'J') {
            e.preventDefault();
            jump(1);
        }
        else if (e.key === 'k' || e.key === 'K') {
            e.preventDefault();
            jump(-1);
        }
    });
    const rio = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) {
            rio.unobserve(e.target);
            if (!rm())
                e.target.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: EZ, fill: 'backwards' });
        }
    }), { rootMargin: '0px 0px -10% 0px' });
    const bp = window.page;
    window.page = function () { bp(); $$('#app .card').filter(c => c.getBoundingClientRect().top > innerHeight * .95).forEach(c => rio.observe(c)); };
    const SHORT = { '40dB': '40dB', 'Sigma Dos': 'Sigma Dos', 'Sociométrica': 'Sociométrica', 'NC Report': 'NC Report', 'CIS': 'CIS', 'Target Point': 'Target Point', 'ElectoPanel': 'ElectoPanel' };
    let prevInd = null;
    const bt = window.pollTrendsPage;
    if (bt)
        window.pollTrendsPage = function () {
            bt();
            const sel = $('#trend-source'), lab = sel && sel.closest('label');
            if (!sel)
                return;
            const seg = document.createElement('div');
            seg.className = 'tr-seg';
            seg.innerHTML = '<i class="tr-ind"></i>' + [...sel.options].map(o => `<button type="button" data-v="${o.value}" class="${o.selected ? 'on' : ''}" aria-pressed="${o.selected}">${SHORT[o.value] || o.value}</button>`).join('');
            lab.after(seg);
            lab.style.display = 'none';
            seg.addEventListener('click', e => {
                const b = e.target.closest('[data-v]');
                if (!b || b.classList.contains('on'))
                    return;
                sel.value = b.dataset.v;
                sel.dispatchEvent(new Event('change', { bubbles: true }));
            });
            const on = seg.querySelector('.on'), ind = seg.querySelector('.tr-ind');
            if (on) {
                const to = { x: on.offsetLeft, w: on.offsetWidth }, from = prevInd || to;
                ind.style.transition = 'none';
                ind.style.width = from.w + 'px';
                ind.style.transform = `translateX(${from.x}px)`;
                void ind.offsetWidth;
                ind.style.transition = '';
                ind.style.width = to.w + 'px';
                ind.style.transform = `translateX(${to.x}px)`;
                prevInd = to;
            }
            if (!rm())
                $$('#app .trend-viewport svg,#app > .card:not(.trend-compact) svg').forEach((s, i) => s.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, delay: i * 120, easing: EZ, fill: 'backwards' }));
        };
})();
(() => {
    const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, EZ = 'cubic-bezier(.22,.8,.2,1)', prev = {};
    window.emAfter = function (dir) {
        if (document.querySelector('.em-mode') && window.emMorph)
            setTimeout(() => window.emMorph(null), 0);
        const nav = document.querySelector('.em-nav');
        if (nav) {
            const on = nav.querySelector('.on'), ind = nav.querySelector('.tr-ind');
            if (on && ind) {
                const to = { x: on.offsetLeft, w: on.offsetWidth }, from = prev.em || to;
                ind.style.transition = 'none';
                ind.style.width = from.w + 'px';
                ind.style.transform = `translateX(${from.x}px)`;
                void ind.offsetWidth;
                ind.style.transition = '';
                ind.style.width = to.w + 'px';
                ind.style.transform = `translateX(${to.x}px)`;
                prev.em = to;
            }
        }
        if (rm())
            return;
        const v = document.querySelector('#em-view');
        if (!v)
            return;
        v.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EZ });
        v.querySelectorAll('svg').forEach(svg => {
            const hist = /seat-distribution|em-gap/.test(svg.id);
            let i = 0;
            svg.querySelectorAll('rect').forEach(r => { if (r.getAttribute('fill') === '#123e65')
                return; r.style.transformBox = 'fill-box'; r.style.transformOrigin = hist ? '50% 100%' : '0 50%'; r.animate([{ transform: hist ? 'scaleY(0)' : 'scaleX(0)' }, { transform: 'none' }], { duration: 650, delay: 120 + Math.min(i++, 40) * 16, easing: EZ, fill: 'backwards' }); });
            svg.querySelectorAll('text').forEach(t => t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 520, fill: 'backwards' }));
        });
    };
    if (document.querySelector('.em-nav'))
        window.emAfter(0);
    if (document.fonts)
        document.fonts.ready.then(() => { const n = document.querySelector('.em-nav'), on = n && n.querySelector('.on'), ind = n && n.querySelector('.tr-ind'); if (on && ind) {
            ind.style.transition = 'none';
            ind.style.width = on.offsetWidth + 'px';
            ind.style.transform = `translateX(${on.offsetLeft}px)`;
            void ind.offsetWidth;
            ind.style.transition = '';
        } });
})();
(() => {
    const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, EZ = 'cubic-bezier(.22,.8,.2,1)';
    let prevMode = null;
    const keep = r => r.getAttribute('fill') !== '#123e65' && r.hasAttribute('width') && !r.classList.contains('em-ghost');
    window.emSnap = () => {
        const s = document.querySelector('#em-scenarios');
        if (!s)
            return null;
        return { rects: [...s.querySelectorAll('rect')].filter(keep).map(r => ({ f: r.getAttribute('fill'), x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), n: r.cloneNode(true) })), texts: [...s.querySelectorAll('text:not(.em-ghost)')].map(t => t.cloneNode(true)), lines: [...s.querySelectorAll('line')].map(l => +l.getAttribute('x1')) };
    };
    window.emMorph = snap => {
        const seg = document.querySelector('.em-mode'), on = seg && seg.querySelector('.on'), ind = seg && seg.querySelector('.tr-ind');
        if (on && ind) {
            const to = { x: on.offsetLeft, w: on.offsetWidth }, from = prevMode || to;
            ind.style.transition = 'none';
            ind.style.width = from.w + 'px';
            ind.style.transform = `translateX(${from.x}px)`;
            void ind.offsetWidth;
            ind.style.transition = '';
            ind.style.width = to.w + 'px';
            ind.style.transform = `translateX(${to.x}px)`;
            prevMode = to;
        }
        const s = document.querySelector('#em-scenarios');
        if (!snap || !s || rm())
            return;
        const used = new Set(), NS = 'em-ghost';
        const fade = (el, d, del) => { el.classList.add(NS); el.style.pointerEvents = 'none'; s.append(el); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d, delay: del || 0, easing: 'ease-out', fill: 'forwards' }).onfinish = () => el.remove(); };
        [...s.querySelectorAll('rect')].filter(keep).forEach(r => {
            const f = r.getAttribute('fill'), x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width');
            const i = snap.rects.findIndex((o, k) => !used.has(k) && o.f === f && Math.abs(o.y - y) < 2);
            r.style.transformBox = 'fill-box';
            r.style.transformOrigin = '0 50%';
            if (i >= 0) {
                used.add(i);
                const o = snap.rects[i];
                r.animate([{ transform: `translateX(${o.x - x}px) scaleX(${o.w / w})` }, { transform: 'none' }], { duration: 650, easing: EZ });
            }
            else
                r.animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 220, easing: EZ, fill: 'backwards' });
        });
        snap.rects.forEach((o, k) => { if (!used.has(k))
            fade(o.n, 260); });
        snap.texts.forEach(t => fade(t, 160));
        s.querySelectorAll('text:not(.em-ghost)').forEach(t => t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 260, fill: 'backwards' }));
        [...s.querySelectorAll('line')].forEach((l, i) => { if (snap.lines[i] != null) {
            const d = snap.lines[i] - (+l.getAttribute('x1'));
            if (d)
                l.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 650, easing: EZ });
        } });
    };
    if (document.querySelector('.em-mode'))
        window.emMorph(null);
})();

/* V48: polling-error + participation transitions */
(()=>{const rm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,EZ='cubic-bezier(.22,.8,.2,1)',$$=s=>[...document.querySelectorAll(s)];let prevSort=null;
const num=t=>{const m=String(t).match(/^([+−-]?)(\d[\d,]*\.?\d*)(.*)$/);return m?{v:(m[1]==='−'||m[1]==='-'?-1:1)*parseFloat(m[2].replace(/,/g,'')),d:(m[2].split('.')[1]||'').length,sign:m[1],suf:m[3]}:null};
const place=(seg,prev)=>{const on=seg&&seg.querySelector('.on'),ind=seg&&seg.querySelector('.tr-ind');if(!on||!ind)return prev;const to={x:on.offsetLeft,w:on.offsetWidth},from=prev||to;ind.style.transition='none';ind.style.width=from.w+'px';ind.style.transform=`translateX(${from.x}px)`;void ind.offsetWidth;ind.style.transition='';ind.style.width=to.w+'px';ind.style.transform=`translateX(${to.x}px)`;return to};
window.peSnap=()=>{const m={};$$('.pe-body .pe-row').forEach(r=>m[r.dataset.name]=r.getBoundingClientRect().top);return m};
window.peAfter=snap=>{prevSort=place(document.querySelector('[data-ind="pesort"]'),prevSort);if(rm())return;
 if(snap){$$('.pe-body .pe-row').forEach(r=>{const o=snap[r.dataset.name];if(o==null)return;const d=o-r.getBoundingClientRect().top;if(d)r.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:560,easing:EZ})});return}
 $$('.pe-tile').forEach((t,i)=>t.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,delay:i*80,easing:EZ,fill:'backwards'}));
 $$('.pe-hcell').forEach((h,i)=>h.animate([{opacity:0,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:460,delay:120+i*60,easing:EZ,fill:'backwards'}));
 $$('.pe-row').forEach((r,ri)=>r.querySelectorAll('.pe-bar').forEach(b=>{b.style.transformOrigin=b.classList.contains('over')?'0 50%':'100% 50%';b.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:620,delay:380+ri*28,easing:EZ,fill:'backwards'})}));
 $$('.pe-val').forEach((v,i)=>v.animate([{opacity:0},{opacity:1}],{duration:300,delay:700+Math.floor(i/6)*28,fill:'backwards'}))};
/* participation: morph bars, province colours, ranking order and numbers between report times */
const capP=()=>{const q=s=>[...document.querySelectorAll(s)];return{bars:new Map(q('#turnout-time-chart rect[data-tip]').map(r=>[r.dataset.tip.split(' · ')[0],{y:+r.getAttribute('y'),h:+r.getAttribute('height')}])),fills:new Map(q('use[data-turnout-province]').map(u=>[u.dataset.turnoutProvince,u.getAttribute('fill')])),rows:new Map(q('.turnout-rank-row').map(r=>[r.dataset.turnoutProvince,r.getBoundingClientRect().top])),met:new Map(q('.turnout-summary-grid .metric').map(m=>[m.querySelector('small')?.textContent||m.textContent.slice(0,12),m.querySelector('strong')?.textContent])),had:!!document.querySelector('#turnout-time-chart')}};
const bpp=window.participationPage;
if(bpp)window.participationPage=function(){const p=capP();bpp();if(rm())return;
 $$('#turnout-time-chart rect[data-tip]').forEach(r=>{const o=p.bars.get(r.dataset.tip.split(' · ')[0]),y=+r.getAttribute('y'),h=+r.getAttribute('height');r.style.transformBox='fill-box';r.style.transformOrigin='50% 100%';
  if(o&&h>0)r.animate([{transform:`scaleY(${Math.max(.001,o.h/h)})`},{transform:'none'}],{duration:560,easing:EZ});else r.animate([{transform:'scaleY(0)'},{transform:'none'}],{duration:560,delay:p.had?120:0,easing:EZ,fill:'backwards'})});
 $$('#turnout-time-chart text').forEach(t=>t.animate([{opacity:0},{opacity:1}],{duration:380,delay:320,fill:'backwards'}));
 $$('use[data-turnout-province]').forEach(u=>{const o=p.fills.get(u.dataset.turnoutProvince),n=u.getAttribute('fill');if(o&&o!==n)u.animate([{fill:o},{fill:n}],{duration:520,easing:'ease-out'});else if(!o&&p.fills.size===0)u.animate([{opacity:0},{opacity:1}],{duration:420,delay:Math.random()*220,fill:'backwards'})});
 $$('.turnout-rank-row').forEach(r=>{const o=p.rows.get(r.dataset.turnoutProvince);if(o==null)return;const d=o-r.getBoundingClientRect().top;if(d)r.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:560,easing:EZ})});
 $$('.turnout-summary-grid .metric').forEach(m=>{const st=m.querySelector('strong');if(!st)return;st.dataset.v8=1;const o=num(p.met.get(m.querySelector('small')?.textContent||m.textContent.slice(0,12))||''),n=num(st.textContent);if(!o||!n||o.v===n.v)return;const t0=performance.now(),my=st._t=Symbol();(function f(now){if(st._t!==my||!st.isConnected)return;const t=Math.min(1,(now-t0)/520),v=o.v+(n.v-o.v)*(1-Math.pow(1-t,3));st.textContent=(v<0?'−':n.sign==='+'?'+':'')+Math.abs(v).toLocaleString('en-GB',{minimumFractionDigits:n.d,maximumFractionDigits:n.d})+n.suf;if(t<1)requestAnimationFrame(f)})(t0)})};
if(document.querySelector('.pe-board'))window.peAfter(null);
})();
