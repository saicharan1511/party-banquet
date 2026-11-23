/* Aurelia Banquets: shared dashboard core (used by dashboard.html and admin.html)
   Vanilla JS, no libraries, no template literals (safe to copy and paste). */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SVGNS = 'http://www.w3.org/2000/svg';

    /* ---------- DOM helpers ---------- */
    function $(s, c) { return (c || document).querySelector(s); }
    function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

    function append(el, c) {
        if (c === null || c === undefined || c === false) return;
        if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
        el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
    }

    /* h('div', { class: 'x', text: 'Hi', onclick: fn }, child, ...) */
    function h(tag, props) {
        var el = document.createElement(tag);
        var p = props || {};
        Object.keys(p).forEach(function (k) {
            var v = p[k];
            if (v === null || v === undefined || v === false) return;
            if (k === 'class') el.className = v;
            else if (k === 'text') el.textContent = v;
            else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
            else if (v === true) el.setAttribute(k, '');
            else el.setAttribute(k, v);
        });
        for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
        return el;
    }

    function svgEl(tag, attrs) {
        var el = document.createElementNS(SVGNS, tag);
        Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
        return el;
    }

    function icon(name, cls) {
        var s = svgEl('svg', { 'class': 'icon' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' });
        var u = svgEl('use', { href: '#i-' + name });
        s.appendChild(u);
        return s;
    }

    /* ---------- Icon sprite (injected once, used by HTML and JS) ---------- */
    var ICONS = {
        logo: '<path d="M3 18h18M5 18V9l3.5 3L12 5l3.5 7L19 9v9"/>',
        moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
        rtl: '<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
        menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
        x: '<path d="M6 6l12 12M18 6L6 18"/>',
        chev: '<path d="m6 9 6 6 6-6"/>',
        left: '<path d="m15 6-6 6 6 6"/>',
        right: '<path d="m9 6 6 6-6 6"/>',
        arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
        check: '<path d="m5 12 5 5 9-10"/>',
        grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
        users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
        chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 12h.01M12 12h.01M15 12h.01"/>',
        gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        chart: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
        heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
        bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
        download: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        up: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
        down: '<path d="m3 7 6 6 4-4 8 8M15 17h6v-6"/>',
        star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
        pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
        phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1z"/>',
        refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
        lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        home: '<path d="m3 11 9-8 9 8M5 9.5V21h14V9.5"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 1 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 1 1 0 5"/>'
    };
    (function injectSprite() {
        var out = '';
        Object.keys(ICONS).forEach(function (k) {
            out += '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>';
        });
        document.body.insertAdjacentHTML('afterbegin',
            '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + out + '</defs></svg>');
    })();

    /* ---------- Storage ---------- */
    function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function rawRemove(k) { try { localStorage.removeItem(k); } catch (e) { } }
    var store = {
        get: function (k, fallback) {
            var v = rawGet(k);
            if (v === null) return fallback;
            try { return JSON.parse(v); } catch (e) { return fallback; }
        },
        set: function (k, v) { rawSet(k, JSON.stringify(v)); },
        remove: rawRemove
    };

    /* ---------- Formatting ---------- */
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function todayISO() { return isoOf(new Date()); }
    function parseDate(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function fmtDate(iso, opts) {
        return parseDate(iso).toLocaleDateString('en-GB', opts || { day: 'numeric', month: 'short', year: 'numeric' });
    }
    function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
    function moneyShort(n) {
        if (n >= 1000000) return '$' + (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (n >= 1000) return '$' + (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
        return '$' + Math.round(n);
    }
    function initials(name) {
        return String(name || '?').trim().split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w.charAt(0)); }).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    }
    function timeAgo(ts) {
        var s = Math.round((Date.now() - ts) / 1000);
        if (s < 60) return 'Just now';
        var m = Math.round(s / 60); if (m < 60) return m + ' min ago';
        var hr = Math.round(m / 60); if (hr < 24) return hr + ' hr ago';
        var d = Math.round(hr / 24); if (d < 7) return d + (d === 1 ? ' day ago' : ' days ago');
        return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    }
    function cap(s) { return String(s).charAt(0).toUpperCase() + String(s).slice(1); }
    function uid(prefix) { return (prefix || '') + Math.random().toString(36).slice(2, 7).toUpperCase(); }
    function debounce(fn, ms) {
        var t;
        return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); };
    }
    function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim()); }
    function phoneOk(v) { return /^[+\d][\d\s-]{7,16}$/.test(String(v).trim()); }

    /* Status pills: colour + dot + text label (never colour alone) */
    var STATUS = {
        confirmed: 'ok', active: 'ok', published: 'ok', paid: 'ok', open: 'ok',
        pending: 'warn', draft: 'muted', unread: 'warn',
        cancelled: 'bad', suspended: 'bad',
        completed: 'info', replied: 'info'
    };
    function pill(status, label) {
        return h('span', { 'class': 'pill pill--' + (STATUS[status] || 'muted') }, label || cap(status));
    }

    function setError(el, msg) {
        var f = el.closest('.field');
        if (f) {
            f.classList.toggle('is-invalid', !!msg);
            var e = f.querySelector('.field__error');
            if (e) e.textContent = msg || '';
        }
        el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    /* ---------- Theme + RTL (shares keys with the website) ---------- */
    function setTheme(mode) {
        if (mode === 'system') {
            rawRemove('theme');
            root.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } else {
            rawSet('theme', mode);
            root.dataset.theme = mode;
        }
    }
    function initPrefs() {
        root.dataset.theme = rawGet('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        root.dir = rawGet('dir') || 'ltr';
        $$('[data-theme-toggle]').forEach(function (b) {
            b.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); });
        });
        $$('[data-rtl-toggle]').forEach(function (b) {
            b.addEventListener('click', function () {
                root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
                rawSet('dir', root.dir);
            });
        });
    }

    /* ---------- Sidebar (off-canvas below 64rem) ---------- */
    var closeSidebar = function () { };
    function initSidebar() {
        var sb = $('#sidebar'), scrim = $('.sidebar-scrim'), openBtn = $('[data-sidebar-open]');
        if (!sb) return;
        function set(o) {
            sb.classList.toggle('is-open', o);
            if (scrim) scrim.classList.toggle('is-open', o);
            if (openBtn) openBtn.setAttribute('aria-expanded', String(o));
            document.body.classList.toggle('no-scroll', o);
        }
        closeSidebar = function () { if (sb.classList.contains('is-open')) set(false); };
        if (openBtn) openBtn.addEventListener('click', function () {
            set(true);
            var first = $('.side-nav__link', sb);
            if (first) first.focus();
        });
        $$('[data-sidebar-close]').forEach(function (b) { b.addEventListener('click', function () { set(false); }); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && sb.classList.contains('is-open')) { set(false); if (openBtn) openBtn.focus(); }
        });
    }

    /* ---------- Hash router: one panel visible at a time ---------- */
    var panelHandlers = {};
    function onPanel(id, fn) { panelHandlers[id] = fn; }
    function showPanel(id) {
        var panels = $$('[data-panel]');
        var target = id ? document.getElementById(id) : null;
        if (!target || !target.hasAttribute('data-panel')) target = panels[0];
        if (!target) return;
        panels.forEach(function (p) {
            var on = p === target;
            p.hidden = !on;
            p.classList.toggle('is-active', on);
        });
        $$('[data-panel-link]').forEach(function (a) {
            if (a.getAttribute('data-panel-link') === target.id) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        var title = target.getAttribute('data-title') || '';
        var t = $('#page-title');
        if (t) t.textContent = title;
        var sub = $('#page-sub');
        if (sub && target.getAttribute('data-subtitle')) sub.textContent = target.getAttribute('data-subtitle');
        document.title = title + ' | ' + (document.body.getAttribute('data-app') || 'Dashboard');
        if (panelHandlers[target.id]) panelHandlers[target.id]();
        closeSidebar();
    }
    function current() { var p = $('[data-panel].is-active'); return p ? p.id : ''; }
    function greeting() {
        var hr = new Date().getHours();
        return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    }
    function start() {
        $$('[data-greeting]').forEach(function (el) { el.textContent = greeting(); });
        $$('[data-today]').forEach(function (el) {
            el.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        });
        window.addEventListener('hashchange', function () {
            showPanel(location.hash.slice(1));
            window.scrollTo(0, 0);
        });
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        showPanel(location.hash.slice(1));
        window.scrollTo(0, 0);
        /* The browser jumps to #panel-id on load; undo that so the topbar never hides the heading */
        window.addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); });
    }

    /* ---------- Popovers (notifications + profile menu) ---------- */
    function initPopovers() {
        $$('[data-popover]').forEach(function (btn) {
            var pop = document.getElementById(btn.getAttribute('aria-controls'));
            if (!pop) return;
            function set(o) { pop.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); }
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                var open = !pop.classList.contains('is-open');
                $$('.popover.is-open').forEach(function (p) {
                    if (p !== pop) { p.classList.remove('is-open'); var b = $('[aria-controls="' + p.id + '"]'); if (b) b.setAttribute('aria-expanded', 'false'); }
                });
                set(open);
            });
            document.addEventListener('click', function (e) {
                if (!e.target.isConnected) return;
                if (!pop.contains(e.target) && !btn.contains(e.target)) set(false);
            });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && pop.classList.contains('is-open')) { set(false); btn.focus(); }
            });
            pop.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"], [data-logout]')) set(false); });
        });
    }

    /* ---------- Chart tooltip: any element with data-tip="Label|Value" ---------- */
    function initTips() {
        var tip = h('div', { 'class': 'chart-tip', 'aria-hidden': 'true' });
        document.body.appendChild(tip);
        function show(el) {
            var parts = (el.getAttribute('data-tip') || '').split('|');
            var anchor = el.querySelector('[data-tip-anchor]') || el;
            var r = anchor.getBoundingClientRect();
            tip.textContent = '';
            append(tip, [h('span', { text: parts[0] }), parts[1] ? ' ' : null, parts[1] ? h('strong', { text: parts[1] }) : null]);
            tip.style.left = Math.min(Math.max(r.left + r.width / 2, 80), window.innerWidth - 80) + 'px';
            tip.style.top = Math.max(r.top, 48) + 'px';
            tip.classList.add('is-on');
        }
        function hide() { tip.classList.remove('is-on'); }
        function find(t) { return t && t.closest ? t.closest('[data-tip]') : null; }
        document.addEventListener('pointerover', function (e) { var el = find(e.target); if (el) show(el); });
        document.addEventListener('pointerout', function (e) { if (find(e.target)) hide(); });
        document.addEventListener('focusin', function (e) { var el = find(e.target); if (el) show(el); else hide(); });
        document.addEventListener('focusout', hide);
        window.addEventListener('scroll', hide, { passive: true });
    }

    /* ---------- Topbar search: forwards to the active panel's [data-search] ---------- */
    function initGlobalSearch() {
        var g = $('[data-global-search]');
        if (!g) return;
        g.addEventListener('input', debounce(function () {
            var panel = $('[data-panel].is-active');
            var local = panel && $('[data-search]', panel);
            if (!local) {
                var targetId = g.getAttribute('data-search-target');
                if (!targetId) return;
                location.hash = targetId;
                local = $('[data-search]', document.getElementById(targetId));
            }
            if (local) {
                local.value = g.value;
                local.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }, 200));
    }

    /* ---------- Toasts ---------- */
    function toast(msg, type) {
        var stack = $('.toast-stack');
        if (!stack) {
            stack = h('div', { 'class': 'toast-stack', role: 'status', 'aria-live': 'polite' });
            document.body.appendChild(stack);
        }
        var t = h('div', { 'class': 'toast' + (type === 'bad' ? ' toast--bad' : '') },
            icon(type === 'bad' ? 'x' : 'check'), h('span', { text: msg }));
        stack.appendChild(t);
        setTimeout(function () {
            t.classList.add('is-leaving');
            setTimeout(function () { t.remove(); }, 320);
        }, 3200);
    }

    /* ---------- Dialogs (native <dialog>: focus trap + Esc built in) ---------- */
    function mountDialog(dlg, focusEl) {
        dlg.addEventListener('close', function () { if (dlg.isConnected) dlg.remove(); });
        document.body.appendChild(dlg);
        dlg.showModal();
        if (focusEl) focusEl.focus();
    }

    function dialog(o) {
        var id = uid('dl');
        var dlg = h('dialog', { 'class': 'dialog', 'aria-labelledby': id });
        function close() { if (dlg.open) dlg.close(); if (dlg.isConnected) dlg.remove(); }
        var actions = (o.actions || []).map(function (a) {
            if (a.href) return h('a', { 'class': 'btn ' + (a.cls || 'btn--secondary'), href: a.href, text: a.label, onclick: function () { close(); } });
            return h('button', {
                'class': 'btn ' + (a.cls || 'btn--secondary'), type: 'button', text: a.label,
                onclick: function () { if (a.onClick) a.onClick(close); else close(); }
            });
        });
        append(dlg, [
            h('div', { 'class': 'dialog__head' }, h('h2', { id: id, text: o.title }),
                h('button', { 'class': 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, icon('x'))),
            h('div', { 'class': 'dialog__body' }, o.body),
            actions.length ? h('div', { 'class': 'dialog__foot' }, actions) : null
        ]);
        mountDialog(dlg, null);
        return { close: close, el: dlg };
    }

    function confirmBox(o) {
        return new Promise(function (resolve) {
            var done = false;
            var d = dialog({
                title: o.title,
                body: h('p', { 'class': 'muted', text: o.message }),
                actions: [
                    { label: 'Cancel', cls: 'btn--secondary', onClick: function (close) { done = true; close(); resolve(false); } },
                    { label: o.ok || 'Confirm', cls: o.danger ? 'btn--danger' : 'btn--primary', onClick: function (close) { done = true; close(); resolve(true); } }
                ]
            });
            d.el.addEventListener('close', function () { if (!done) resolve(false); });
            var btns = d.el.querySelectorAll('.dialog__foot .btn');
            if (btns[0]) btns[0].focus();
        });
    }

    /* formDialog({ title, intro, submit, fields: [{ name, label, type, options, value, required, full, min, max }], onSubmit(values) }) */
    function formDialog(o) {
        var id = uid('fd');
        var inputs = {};
        var grid = h('div', { 'class': 'form-grid' });
        o.fields.forEach(function (f) {
            var fid = id + '-' + f.name, ctrl;
            if (f.type === 'select') {
                ctrl = h('select', { 'class': 'select', id: fid, name: f.name }, f.options.map(function (op) {
                    var v = typeof op === 'object' ? op.value : op;
                    var l = typeof op === 'object' ? op.label : op;
                    return h('option', { value: v, selected: String(f.value) === String(v) }, l);
                }));
            } else if (f.type === 'textarea') {
                ctrl = h('textarea', { 'class': 'input', id: fid, name: f.name, rows: '4' });
                ctrl.value = f.value || '';
            } else {
                ctrl = h('input', { 'class': 'input', id: fid, name: f.name, type: f.type || 'text', min: f.min, max: f.max, step: f.step });
                ctrl.value = f.value === undefined || f.value === null ? '' : f.value;
            }
            ctrl.setAttribute('aria-describedby', fid + '-err');
            if (f.required) ctrl.setAttribute('aria-required', 'true');
            inputs[f.name] = ctrl;
            grid.appendChild(h('div', { 'class': 'field' + (f.full ? ' field--full' : '') },
                h('label', { 'for': fid, text: f.label + (f.required ? ' *' : '') }), ctrl,
                h('span', { 'class': 'field__error', id: fid + '-err' })));
        });

        var dlg = h('dialog', { 'class': 'dialog', 'aria-labelledby': id });
        function close() { if (dlg.open) dlg.close(); if (dlg.isConnected) dlg.remove(); }
        var form = h('form', { novalidate: true },
            h('div', { 'class': 'dialog__body' }, o.intro ? h('p', { 'class': 'muted', text: o.intro }) : null, grid),
            h('div', { 'class': 'dialog__foot' },
                h('button', { 'class': 'btn btn--secondary', type: 'button', text: 'Cancel', onclick: close }),
                h('button', { 'class': 'btn btn--primary', type: 'submit', text: o.submit || 'Save' })));
        append(dlg, [
            h('div', { 'class': 'dialog__head' }, h('h2', { id: id, text: o.title }),
                h('button', { 'class': 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, icon('x'))),
            form
        ]);

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var values = {}, bad = null;
            o.fields.forEach(function (f) {
                var el = inputs[f.name], v = String(el.value).trim(), err = '';
                if (f.required && !v) err = 'This field is required.';
                else if (v && f.type === 'email' && !emailOk(v)) err = 'Enter a valid email address.';
                else if (v && f.type === 'tel' && !phoneOk(v)) err = 'Enter a valid phone number.';
                else if (v && f.type === 'number') {
                    var n = Number(v);
                    if (isNaN(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) {
                        err = 'Enter a number' + (f.min !== undefined ? ' from ' + f.min : '') + (f.max !== undefined ? ' up to ' + f.max : '') + '.';
                    }
                }
                setError(el, err);
                if (err && !bad) bad = el;
                values[f.name] = f.type === 'number' ? Number(v) : v;
            });
            if (bad) { bad.focus(); return; }
            if (o.onSubmit(values) !== false) close();
        });

        mountDialog(dlg, grid.querySelector('input, select, textarea'));
        return { close: close, el: dlg };
    }

    /* ---------- Charts (single series uses brand ink; categories use validated --cat-1..5) ---------- */
    function niceMax(v) {
        if (v <= 0) return 1;
        var p = Math.pow(10, Math.floor(Math.log10(v)));
        var n = v / p;
        var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
        return m * p;
    }

    /* Vertical bar chart: data [{ label, short, value }] */
    function barChart(el, data, o) {
        o = o || {};
        var fmt = o.format || String, axis = o.axis || fmt;
        var max = niceMax(Math.max.apply(null, data.map(function (d) { return d.value; })));
        var ticks = [0, 0.25, 0.5, 0.75, 1];
        el.textContent = '';
        var y = h('div', { 'class': 'vbar__y', 'aria-hidden': 'true' }, ticks.map(function (t) {
            return h('span', { style: 'bottom:' + (t * 100) + '%', text: axis(max * t) });
        }));
        var area = h('div', { 'class': 'vbar__area' }, ticks.map(function (t) {
            return h('i', { 'class': 'vbar__grid', style: 'bottom:' + (t * 100) + '%' });
        }));
        var cols = h('div', { 'class': 'vbar__cols' });
        data.forEach(function (d, i) {
            cols.appendChild(h('div', {
                'class': 'vbar__col', tabindex: '0', 'data-tip': d.label + '|' + fmt(d.value),
                'aria-label': d.label + ': ' + fmt(d.value)
            }, h('span', { 'class': 'vbar__bar', 'data-tip-anchor': true, style: 'height:' + (d.value / max * 100).toFixed(2) + '%;--i:' + i })));
        });
        area.appendChild(cols);
        var x = h('div', { 'class': 'vbar__x', 'aria-hidden': 'true' }, data.map(function (d) {
            return h('span', { text: d.short || d.label });
        }));
        el.appendChild(h('div', { 'class': 'vbar', role: 'group', 'aria-label': o.label || 'Bar chart' },
            y, h('div', { 'class': 'vbar__main' }, area, x)));
    }

    /* Donut with legend: data [{ label, value }], colours follow fixed order --cat-1..5 */
    function donut(el, data, o) {
        o = o || {};
        el.textContent = '';
        var total = data.reduce(function (s, d) { return s + d.value; }, 0) || 1;
        var svg = svgEl('svg', {
            viewBox: '0 0 42 42', role: 'img',
            'aria-label': (o.label || 'Breakdown') + ': ' + data.map(function (d) { return d.label + ' ' + d.value; }).join(', ')
        });
        svg.appendChild(svgEl('circle', { 'class': 'donut__track', cx: '21', cy: '21', r: '15.915' }));
        var acc = 0, gap = data.length > 1 ? 0.9 : 0;
        var centerVal = h('strong', { text: String(total) });
        var centerLbl = h('span', { text: o.centerLabel || 'Total' });
        function reset() { centerVal.textContent = String(total); centerLbl.textContent = o.centerLabel || 'Total'; }
        var legend = h('ul', { 'class': 'legend-list' });
        var segs = data.map(function (d, i) {
            var pct = d.value / total * 100;
            var len = Math.max(pct - gap, 0.1);
            var c = svgEl('circle', {
                'class': 'donut__seg', cx: '21', cy: '21', r: '15.915', tabindex: '0',
                style: 'stroke:var(--cat-' + (i + 1) + ')',
                'stroke-dasharray': len.toFixed(2) + ' ' + (100 - len).toFixed(2),
                'stroke-dashoffset': (-acc).toFixed(2),
                'data-tip': d.label + '|' + d.value + ' (' + Math.round(pct) + '%)'
            });
            acc += pct;
            svg.appendChild(c);
            var li = h('li', {},
                h('span', { 'class': 'swatch', style: 'background:var(--cat-' + (i + 1) + ')' }),
                h('span', { text: d.label }),
                h('span', { 'class': 'val', text: String(d.value) }),
                h('span', { 'class': 'pct', text: Math.round(pct) + '%' }));
            function on() {
                c.classList.add('is-hot'); li.classList.add('is-hot');
                centerVal.textContent = Math.round(pct) + '%'; centerLbl.textContent = d.label;
            }
            function off() { c.classList.remove('is-hot'); li.classList.remove('is-hot'); reset(); }
            ['pointerenter', 'focus'].forEach(function (ev) { c.addEventListener(ev, on); li.addEventListener(ev, on); });
            ['pointerleave', 'blur'].forEach(function (ev) { c.addEventListener(ev, off); li.addEventListener(ev, off); });
            legend.appendChild(li);
            return c;
        });
        el.appendChild(h('div', { 'class': 'donut-wrap' },
            h('div', { 'class': 'donut' + (segs.length ? '' : ' is-empty') }, svg, h('div', { 'class': 'donut__center', 'aria-hidden': 'true' }, centerVal, centerLbl)),
            legend));
    }

    /* Horizontal bars (single series): data [{ label, value }] */
    function hbars(el, data, o) {
        o = o || {};
        var fmt = o.format || String;
        var max = o.max || Math.max.apply(null, data.map(function (d) { return d.value; })) || 1;
        el.textContent = '';
        data.forEach(function (d) {
            var fill = h('span', { 'class': 'hbar__fill', 'data-tip-anchor': true });
            el.appendChild(h('div', { 'class': 'hbar', tabindex: '0', 'data-tip': d.label + '|' + fmt(d.value), 'aria-label': d.label + ': ' + fmt(d.value) },
                h('div', { 'class': 'hbar__top' }, h('span', { text: d.label }), h('strong', { text: fmt(d.value) })),
                h('div', { 'class': 'hbar__track' }, fill)));
            requestAnimationFrame(function () {
                requestAnimationFrame(function () { fill.style.inlineSize = (d.value / max * 100).toFixed(1) + '%'; });
            });
        });
    }

    function sparkline(values) {
        var w = 88, ht = 28;
        var max = Math.max.apply(null, values), min = Math.min.apply(null, values), span = (max - min) || 1;
        var pts = values.map(function (v, i) {
            return (2 + i * (w - 4) / (values.length - 1)).toFixed(1) + ',' + (ht - 3 - (v - min) / span * (ht - 6)).toFixed(1);
        }).join(' ');
        var s = svgEl('svg', { 'class': 'spark', viewBox: '0 0 ' + w + ' ' + ht, 'aria-hidden': 'true' });
        s.appendChild(svgEl('polyline', { points: pts, pathLength: '100' }));
        return s;
    }

    /* Availability calendar: opts { getStatus(iso) -> 'booked'|'pending'|null, getTip(iso), onPick(iso, status) } */
    function calendar(el, opts) {
        var now = new Date();
        var st = { y: now.getFullYear(), m: now.getMonth() };
        function step(n) {
            st.m += n;
            if (st.m < 0) { st.m = 11; st.y--; }
            if (st.m > 11) { st.m = 0; st.y++; }
            render();
        }
        function render() {
            el.textContent = '';
            var first = new Date(st.y, st.m, 1);
            var days = new Date(st.y, st.m + 1, 0).getDate();
            var lead = (first.getDay() + 6) % 7;
            var today = todayISO();
            var grid = h('div', { 'class': 'cal__grid' });
            ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) {
                grid.appendChild(h('span', { 'class': 'cal__dow', 'aria-hidden': 'true', text: d }));
            });
            for (var i = 0; i < lead; i++) grid.appendChild(h('span', { 'class': 'cal__blank', 'aria-hidden': 'true' }));
            for (var d = 1; d <= days; d++) {
                (function (day) {
                    var iso = st.y + '-' + pad(st.m + 1) + '-' + pad(day);
                    var status = opts.getStatus(iso) || 'available';
                    var extra = opts.getTip ? opts.getTip(iso) : '';
                    var cls = 'cal__day cal__day--' + status + (iso < today ? ' cal__day--past' : '') + (iso === today ? ' cal__day--today' : '');
                    grid.appendChild(h('button', {
                        'class': cls, type: 'button',
                        'aria-label': fmtDate(iso, { day: 'numeric', month: 'long' }) + ', ' + status + (extra ? ', ' + extra : ''),
                        'data-tip': fmtDate(iso, { day: 'numeric', month: 'short' }) + '|' + cap(status) + (extra ? ' · ' + extra : ''),
                        onclick: function () { if (opts.onPick) opts.onPick(iso, status); }
                    }, String(day)));
                })(d);
            }
            append(el, [
                h('div', { 'class': 'cal__head' },
                    h('button', { 'class': 'act', type: 'button', 'aria-label': 'Previous month', onclick: function () { step(-1); } }, icon('left', 'icon--flip')),
                    h('strong', { 'class': 'cal__title', 'aria-live': 'polite', text: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) }),
                    h('button', { 'class': 'act', type: 'button', 'aria-label': 'Next month', onclick: function () { step(1); } }, icon('right', 'icon--flip'))),
                grid
            ]);
        }
        render();
        return { render: render };
    }

    /* ---------- Downloads ---------- */
    function download(name, text, type) {
        var blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
        var a = h('a', { href: URL.createObjectURL(blob), download: name });
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    }
    function downloadCSV(name, rows) {
        var csv = rows.map(function (r) {
            return r.map(function (c) {
                var s = String(c === null || c === undefined ? '' : c);
                return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
            }).join(',');
        }).join('\n');
        download(name, csv, 'text/csv;charset=utf-8');
    }

    /* ---------- Boot shared parts ---------- */
    initPrefs();
    initSidebar();
    initPopovers();
    initTips();
    initGlobalSearch();

    window.Dash = {
        $: $, $$: $$, h: h, append: append, icon: icon, svgEl: svgEl, store: store, reduce: reduce,
        money: money, moneyShort: moneyShort, fmtDate: fmtDate, parseDate: parseDate, isoOf: isoOf, todayISO: todayISO,
        initials: initials, timeAgo: timeAgo, cap: cap, uid: uid, debounce: debounce, emailOk: emailOk, phoneOk: phoneOk,
        pill: pill, setError: setError, setTheme: setTheme, toast: toast, dialog: dialog, confirmBox: confirmBox, formDialog: formDialog,
        barChart: barChart, donut: donut, hbars: hbars, sparkline: sparkline, calendar: calendar,
        download: download, downloadCSV: downloadCSV, onPanel: onPanel, showPanel: showPanel, current: current, start: start, greeting: greeting
    };
})();