/* Aurelia Banquets: About page behaviour (vanilla ES6+) */
(() => {
    'use strict';

    const root = document.documentElement;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasIO = 'IntersectionObserver' in window;

    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    };

    /* ---------- Timeline progress (defined first so RTL toggle can call it) ---------- */
    const tl = $('.tl');
    function updateTimeline() {
        if (!tl) return;
        const r = tl.getBoundingClientRect();
        const p = Math.min(Math.max((window.innerHeight * 0.6 - r.top) / r.height, 0), 1);
        tl.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    }

    /* ---------- Theme (system default) + RTL, both persisted ---------- */
    root.dataset.theme = store.get('theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dir = store.get('dir') || 'ltr';

    const themeBtn = $('[data-theme-toggle]');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
            store.set('theme', root.dataset.theme);
        });
    }

    const rtlBtn = $('[data-rtl-toggle]');
    if (rtlBtn) {
        rtlBtn.addEventListener('click', () => {
            root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
            store.set('dir', root.dir);
            updateTimeline();
        });
    }

    /* ---------- Home dropdown: hover, tap, Esc, arrow keys ---------- */
    const dd = $('.dropdown');
    if (dd) {
        const ddBtn = $('.nav__link', dd);
        const items = $$('.dropdown__item', dd);
        const canHover = () => window.matchMedia('(hover:hover)').matches;
        const setDd = open => {
            dd.classList.toggle('is-open', open);
            if (ddBtn) ddBtn.setAttribute('aria-expanded', String(open));
        };
        if (ddBtn) ddBtn.addEventListener('click', () => setDd(!dd.classList.contains('is-open')));
        dd.addEventListener('mouseenter', () => { if (canHover()) setDd(true); });
        dd.addEventListener('mouseleave', () => { if (canHover()) setDd(false); });
        dd.addEventListener('keydown', e => {
            const i = items.indexOf(document.activeElement);
            if (e.key === 'Escape') { setDd(false); if (ddBtn) ddBtn.focus(); }
            if (e.key === 'ArrowDown' && items.length) {
                e.preventDefault(); setDd(true); items[(i + 1) % items.length].focus();
            }
            if (e.key === 'ArrowUp' && items.length) {
                e.preventDefault(); items[(i - 1 + items.length) % items.length].focus();
            }
        });
        document.addEventListener('click', e => { if (!dd.contains(e.target)) setDd(false); });
    }

    /* ---------- Mobile menu + Home accordion ---------- */
    const burger = $('.burger');
    const mobile = $('#mobile-menu');
    const acc = $('.mobile__acc');
    const mobileSub = $('.mobile__sub');

    const closeMobile = () => {
        if (mobile) mobile.classList.remove('is-open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
    };

    if (burger && mobile) {
        burger.addEventListener('click', () => {
            const open = !mobile.classList.contains('is-open');
            mobile.classList.toggle('is-open', open);
            burger.setAttribute('aria-expanded', String(open));
        });
        $$('a', mobile).forEach(a => a.addEventListener('click', closeMobile));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobile(); });
        const desk = window.matchMedia('(min-width:80rem)');
        const onDesk = e => { if (e.matches) closeMobile(); };
        if (desk.addEventListener) desk.addEventListener('change', onDesk);
        else if (desk.addListener) desk.addListener(onDesk);
    }

    if (acc && mobileSub) {
        acc.addEventListener('click', () => {
            const open = acc.getAttribute('aria-expanded') !== 'true';
            acc.setAttribute('aria-expanded', String(open));
            mobileSub.classList.toggle('is-open', open);
        });
    }

    /* ---------- Scroll reveal ---------- */
    const revealEls = $$('[data-reveal]');
    if (hasIO) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
            });
        }, { threshold: 0.15 });
        revealEls.forEach(el => io.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    /* ---------- Hero stats count-up (data-plain = no thousands separator) ---------- */
    const fmt = (n, plain) => plain ? String(n) : n.toLocaleString('en-US');
    const countUp = (el, end, plain, ms = 1800) => {
        if (reduce) { el.textContent = fmt(end, plain); return; }
        const t0 = performance.now();
        const tick = t => {
            const p = Math.min((t - t0) / ms, 1);
            el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))), plain);
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    const meta = $('.ab-hero__meta');
    if (meta) {
        const nums = $$('[data-count]', meta);
        const run = () => nums.forEach(el => {
            const end = parseInt(el.dataset.count, 10);
            if (!Number.isNaN(end)) countUp(el, end, el.hasAttribute('data-plain'));
        });
        if (hasIO) {
            const mo = new IntersectionObserver(entries => {
                if (entries.some(e => e.isIntersecting)) { run(); mo.disconnect(); }
            }, { threshold: 0.5 });
            mo.observe(meta);
        } else {
            run();
        }
    }

    /* ---------- Hero collage parallax (desktop pointer devices only) ---------- */
    const collage = $('.ab-collage');
    if (collage && !reduce && window.matchMedia('(hover:hover) and (min-width:62rem)').matches) {
        const main = $('.ab-collage__main', collage);
        const small = $('.ab-collage__small', collage);
        if (main && small) {
            let raf = 0;
            [main, small].forEach(el => { el.style.transition = 'transform .5s ease-out'; });
            collage.addEventListener('mousemove', e => {
                const r = collage.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                cancelAnimationFrame(raf);
                raf = requestAnimationFrame(() => {
                    main.style.transform = `translate(${x * -14}px, ${y * -14}px)`;
                    small.style.transform = `translate(${x * 18}px, ${y * 18}px)`;
                });
            });
            collage.addEventListener('mouseleave', () => {
                cancelAnimationFrame(raf);
                main.style.transform = '';
                small.style.transform = '';
            });
        }
    }

    /* ---------- Timeline progress listeners ---------- */
    if (tl) {
        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => { updateTimeline(); ticking = false; });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        updateTimeline();
    }

    /* ---------- Accordion: one open at a time (fallback for browsers without details[name]) ---------- */
    const panels = $$('.acc details');
    panels.forEach(d => d.addEventListener('toggle', () => {
        if (!d.open) return;
        panels.forEach(o => { if (o !== d && o.open) o.open = false; });
    }));
})();