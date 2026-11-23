/* Aurelia Banquets: Home 2 behaviour (vanilla ES6+) */
(() => {
    const root = document.documentElement;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const store = {
        get: k => { try { return localStorage.getItem(k); } catch { return null; } },
        set: (k, v) => { try { localStorage.setItem(k, v); } catch { } }
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Theme (system default) + RTL, both persisted */
    root.dataset.theme = store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dir = store.get('dir') || 'ltr';
    $('[data-theme-toggle]').addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
    });
    $('[data-rtl-toggle]').addEventListener('click', () => {
        root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl'; store.set('dir', root.dir);
    });

    /* Home dropdown */
    const dd = $('.dropdown'), ddBtn = $('.nav__link', dd), items = $$('.dropdown__item', dd);
    const setDd = o => { dd.classList.toggle('is-open', o); ddBtn.setAttribute('aria-expanded', o); };
    ddBtn.addEventListener('click', () => setDd(!dd.classList.contains('is-open')));
    dd.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && setDd(true));
    dd.addEventListener('mouseleave', () => matchMedia('(hover:hover)').matches && setDd(false));
    dd.addEventListener('keydown', e => {
        const i = items.indexOf(document.activeElement);
        if (e.key === 'Escape') { setDd(false); ddBtn.focus(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); setDd(true); items[(i + 1) % items.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('click', e => !dd.contains(e.target) && setDd(false));

    /* Mobile menu + Home accordion */
    const burger = $('.burger'), mobile = $('#mobile-menu'), acc = $('.mobile__acc');
    burger.addEventListener('click', () => {
        const o = !mobile.classList.contains('is-open');
        mobile.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o);
    });
    acc.addEventListener('click', () => {
        const o = acc.getAttribute('aria-expanded') !== 'true';
        acc.setAttribute('aria-expanded', o); $('.mobile__sub').classList.toggle('is-open', o);
    });

    /* Scroll reveal */
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: .12 });
    $$('[data-reveal]').forEach(el => io.observe(el));

    /* Hero booking bar: today as the minimum date */
    const dateInput = $('.h2-book input[type="date"]');
    if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

    /* Expanding hall panels: hover, focus, tap */
    const panels = $$('.h2-panel');
    const activate = p => panels.forEach(x => x.classList.toggle('is-active', x === p));
    panels.forEach(p => {
        p.addEventListener('click', () => activate(p));
        p.addEventListener('focusin', () => activate(p));
        p.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && activate(p));
    });

    /* Cuisine tabs (arrow-key accessible) */
    const tabs = $$('.h2-tabs [role="tab"]'), tps = $$('.h2-tp');
    const selectTab = i => {
        tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
        tps.forEach((p, n) => { p.hidden = n !== i; p.classList.toggle('is-active', n === i); });
    };
    tabs.forEach((t, i) => {
        t.addEventListener('click', () => selectTab(i));
        t.addEventListener('keydown', e => {
            const rtl = document.documentElement.dir === 'rtl';
            const k = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }[e.key];
            if (!k) return;
            e.preventDefault();
            const n = (i + k + tabs.length) % tabs.length; selectTab(n); tabs[n].focus();
        });
    });

    /* Gallery marquee: duplicate each track for a seamless loop */
    $$('.h2-marquee__track').forEach(tr => {
        $$('img', tr).forEach(img => {
            const c = img.cloneNode(); c.alt = ''; c.setAttribute('aria-hidden', 'true'); tr.append(c);
        });
    });

    /* Testimonials: selectable reviewers + gentle autoplay */
    const quote = $('.h2-quote'), people = $$('.h2-people button');
    if (quote && people.length) {
        const bq = $('blockquote', quote), nm = $('cite span', quote) || $('cite', quote);
        const cite = $('cite', quote);
        let cur = 0, timer;
        const show = i => {
            cur = (i + people.length) % people.length;
            people.forEach((b, n) => { b.setAttribute('aria-selected', n === cur); b.tabIndex = n === cur ? 0 : -1; });
            quote.classList.add('is-swap');
            setTimeout(() => {
                const b = people[cur].dataset;
                bq.textContent = b.q;
                cite.innerHTML = '';
                const s = document.createElement('span'); s.textContent = b.n;
                const m = document.createElement('small'); m.textContent = b.e;
                cite.append(s, m);
                quote.classList.remove('is-swap');
            }, reduce ? 0 : 300);
        };
        people.forEach((b, i) => b.addEventListener('click', () => { show(i); stop(); }));
        const play = () => { if (!reduce) timer = setInterval(() => show(cur + 1), 7000); };
        const stop = () => clearInterval(timer);
        const wrap = $('.h2-test');
        wrap.addEventListener('mouseenter', stop);
        wrap.addEventListener('mouseleave', () => { stop(); play(); });
        wrap.addEventListener('focusin', stop);
        play();
    }
})();