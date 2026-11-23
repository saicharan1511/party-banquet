/* Aurelia Banquets: User Dashboard (dashboard.html). Needs dashboard-core.js first. */
(function () {
    'use strict';

    var D = window.Dash, $ = D.$, $$ = D.$$, h = D.h, icon = D.icon;
    var KEY = 'aurelia-client-v1';
    var IMG = 'https://images.unsplash.com/photo-';

    function hoursFromNow(n) { return Date.now() + n * 3600000; }

    /* ---------- Demo data (replace with your API) ---------- */
    function seed() {
        return {
            profile: {
                name: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '+00 000 000 1234',
                city: 'Your City', event: 'Wedding', since: '2025-08-12',
                bio: 'Planning a winter wedding reception for family and friends.'
            },
            bookings: [
                { id: 'AB-2041', event: 'Wedding Reception', hall: 'The Aurelia Grand', date: '2027-02-14', time: '7:00 PM', guests: 450, pkg: 'Platinum', total: 9800, paid: 4900, status: 'confirmed', addons: ['Décor & florals', 'DJ & sound', 'Photography'] },
                { id: 'AB-1987', event: 'Engagement Ceremony', hall: 'The Garnet Hall', date: '2026-12-20', time: '6:00 PM', guests: 220, pkg: 'Gold', total: 5200, paid: 1560, status: 'pending', addons: ['Live counters'] },
                { id: 'AB-1702', event: 'Birthday Dinner', hall: 'The Pearl Room', date: '2026-06-08', time: '8:00 PM', guests: 80, pkg: 'Silver', total: 2500, paid: 2500, status: 'completed', addons: ['Décor & florals'] },
                { id: 'AB-1510', event: 'Anniversary Lunch', hall: 'The Pearl Room', date: '2026-03-02', time: '1:00 PM', guests: 60, pkg: 'Silver', total: 2500, paid: 0, status: 'cancelled', addons: [] }
            ],
            saved: [
                { id: 's1', type: 'Hall', name: 'The Pearl Room', meta: 'Up to 150 guests · Private bar', price: 'Silver from $2,500', img: '1511795409834-ef04bbd61622', link: 'halls.html' },
                { id: 's2', type: 'Hall', name: 'The Garnet Hall', meta: '150–400 guests · Stage & dance floor', price: 'Gold from $5,200', img: '1478146896981-b80fe463b330', link: 'halls.html' },
                { id: 's3', type: 'Hall', name: 'The Aurelia Grand', meta: '400–1,200 guests · Crystal chandeliers', price: 'Platinum from $9,800', img: '1519225421980-715cb0215aed', link: 'halls.html' },
                { id: 's4', type: 'Package', name: 'Gold Package', meta: 'Up to 300 guests · 7-hour hire · Premium menu', price: '$5,200 / event', icon: 'star', link: 'packages.html' },
                { id: 's5', type: 'Service', name: 'Photography', meta: 'Photo and film teams for every moment', price: 'Add-on service', icon: 'heart', link: 'index.html#services' }
            ],
            threads: [
                {
                    id: 't1', name: 'Ananya Rao', role: 'Wedding Coordinator', unread: true, messages: [
                        { me: false, text: 'Hi Priya! Your décor walkthrough for the Aurelia Grand is confirmed for Saturday at 11am.', at: hoursFromNow(-26) },
                        { me: true, text: 'Perfect, thank you! Can my mother join the menu tasting too?', at: hoursFromNow(-25) },
                        { me: false, text: 'Of course. We have reserved seats for up to four guests at the tasting.', at: hoursFromNow(-2) }
                    ]
                },
                {
                    id: 't2', name: 'Accounts Team', role: 'Payments & invoices', unread: false, messages: [
                        { me: false, text: 'We received your deposit of $4,900 for booking AB-2041. Thank you!', at: hoursFromNow(-72) }
                    ]
                }
            ],
            notifs: [
                { id: 'n1', icon: 'chat', text: 'Ananya replied about your menu tasting.', at: hoursFromNow(-2), read: false, link: '#messages' },
                { id: 'n2', icon: 'card', text: 'Balance reminder: AB-1987 has $3,640 due.', at: hoursFromNow(-20), read: false, link: '#bookings' },
                { id: 'n3', icon: 'calendar', text: 'Décor walkthrough confirmed for Saturday, 11am.', at: hoursFromNow(-50), read: true, link: '#overview' }
            ],
            settings: { email: true, sms: true, whatsapp: false, reminders: true, offers: false }
        };
    }

    var state = D.store.get(KEY, null) || seed();
    function save() { D.store.set(KEY, state); }
    save();

    function balance(b) { return Math.max(b.total - b.paid, 0); }
    function isUpcoming(b) { return (b.status === 'confirmed' || b.status === 'pending') && b.date >= D.todayISO(); }

    /* ---------- Identity + counts ---------- */
    function renderIdentity() {
        var p = state.profile;
        $$('[data-user-name]').forEach(function (el) { el.textContent = p.name; });
        $$('[data-user-avatar]').forEach(function (el) { el.textContent = D.initials(p.name); });
        $$('[data-first-name]').forEach(function (el) { el.textContent = p.name.split(/\s+/)[0]; });
        $$('[data-user-email]').forEach(function (el) { el.textContent = p.email; });
    }
    function renderCounts() {
        var up = state.bookings.filter(isUpcoming).length;
        var unread = state.threads.filter(function (t) { return t.unread; }).length;
        var set = function (k, v) { $$('[data-count="' + k + '"]').forEach(function (el) { el.textContent = v ? String(v) : ''; }); };
        set('bookings', up);
        set('saved', state.saved.length);
        set('messages', unread);
        set('notifs', state.notifs.filter(function (n) { return !n.read; }).length);
    }

    /* ---------- Notifications popover ---------- */
    function renderNotifs() {
        var list = $('#notif-list');
        if (!list) return;
        list.textContent = '';
        if (!state.notifs.length) { list.appendChild(h('p', { 'class': 'empty', text: 'You are all caught up.' })); return; }
        state.notifs.forEach(function (n) {
            list.appendChild(h('a', {
                'class': 'notif' + (n.read ? '' : ' is-unread'), href: n.link,
                onclick: function () { n.read = true; save(); renderNotifs(); renderCounts(); }
            },
                h('span', { 'class': 'notif__icon' }, icon(n.icon)),
                h('span', {}, h('p', { text: n.text }), h('time', { text: D.timeAgo(n.at) }))));
        });
    }
    var markAll = $('[data-notifs-read]');
    if (markAll) markAll.addEventListener('click', function () {
        state.notifs.forEach(function (n) { n.read = true; });
        save(); renderNotifs(); renderCounts();
        D.toast('All notifications marked as read');
    });

    /* ---------- Overview ---------- */
    var cdTimer;
    function renderOverview() {
        var upcoming = state.bookings.filter(isUpcoming).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
        var next = upcoming[0];

        /* KPI cards */
        var live = state.bookings.filter(function (b) { return b.status !== 'cancelled'; });
        var paid = live.reduce(function (s, b) { return s + b.paid; }, 0);
        var due = upcoming.reduce(function (s, b) { return s + balance(b); }, 0);
        var kpis = [
            { label: 'Upcoming events', value: String(upcoming.length), icon: 'calendar', note: next ? 'Next on ' + D.fmtDate(next.date, { day: 'numeric', month: 'short' }) : 'None scheduled' },
            { label: 'Bookings made', value: String(state.bookings.length), icon: 'layers', note: state.bookings.filter(function (b) { return b.status === 'completed'; }).length + ' celebrated with us' },
            { label: 'Total paid', value: D.money(paid), icon: 'card', note: 'Across ' + live.length + ' bookings' },
            { label: 'Balance due', value: D.money(due), icon: 'clock', note: due ? 'Pay before your event' : 'All settled' }
        ];
        var wrap = $('#user-kpis');
        wrap.textContent = '';
        kpis.forEach(function (k) {
            wrap.appendChild(h('article', { 'class': 'kpi' },
                h('span', { 'class': 'kpi__icon' }, icon(k.icon)),
                h('div', { 'class': 'kpi__body' },
                    h('span', { 'class': 'kpi__label', text: k.label }),
                    h('strong', { 'class': 'kpi__value', text: k.value }),
                    h('span', { 'class': 'kpi__note', text: k.note }))));
        });

        /* Next event card with payment progress + live countdown */
        var ne = $('#next-event');
        ne.textContent = '';
        clearInterval(cdTimer);
        if (!next) {
            ne.appendChild(h('div', { 'class': 'empty' },
                h('p', { text: 'No upcoming events yet. Start planning your next celebration with us.' }),
                h('a', { 'class': 'btn btn--primary btn--sm', href: 'contact.html#enquiry', text: 'Send an Enquiry' })));
        } else {
            var pct = Math.round(next.paid / next.total * 100);
            var cd = h('div', { 'class': 'countdown', role: 'timer', 'aria-label': 'Countdown to your event' });
            var cells = {};
            [['d', 'Days'], ['h', 'Hours'], ['m', 'Mins'], ['s', 'Secs']].forEach(function (c) {
                cells[c[0]] = h('strong', { text: '0' });
                cd.appendChild(h('div', {}, cells[c[0]], h('span', { text: c[1] })));
            });
            var foot = h('div', { 'class': 'next__foot' }, h('span', { text: pct + '% paid · ' + D.money(balance(next)) + ' due.' }));
            if (balance(next) > 0) foot.appendChild(h('button', { 'class': 'link-arrow', type: 'button', onclick: function () { pay(next); } }, 'Pay balance', icon('arrow')));
            D.append(ne, [
                h('h4', { 'class': 'next__title', text: next.event + ' · #' + next.id }),
                h('p', { 'class': 'next__meta', text: next.hall + ' · ' + next.guests + ' guests · ' + D.fmtDate(next.date, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + next.time }),
                h('div', { 'class': 'next__row' }, D.pill(next.status), h('strong', { 'class': 'next__amount', text: D.money(next.total) })),
                h('div', { 'class': 'progress', role: 'progressbar', 'aria-label': 'Paid', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span', { style: 'inline-size:' + pct + '%' })),
                cd, foot
            ]);
            var target = D.parseDate(next.date).getTime() + 18 * 3600000;
            var tick = function () {
                var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
                cells.d.textContent = String(Math.floor(s / 86400));
                cells.h.textContent = String(Math.floor(s % 86400 / 3600));
                cells.m.textContent = String(Math.floor(s % 3600 / 60));
                cells.s.textContent = String(s % 60);
            };
            tick();
            cdTimer = setInterval(tick, 1000);
        }

        /* Saved for later (first three) */
        var sm = $('#saved-mini');
        sm.textContent = '';
        if (!state.saved.length) sm.appendChild(h('p', { 'class': 'empty', text: 'Nothing saved yet.' }));
        state.saved.slice(0, 3).forEach(function (s) {
            var thumb = s.img
                ? h('span', { 'class': 'row-link__thumb' }, h('img', { src: IMG + s.img + '?auto=format&fit=crop&w=120&q=60', alt: '', width: '48', height: '48', loading: 'lazy' }))
                : h('span', { 'class': 'row-link__thumb' }, icon(s.icon || 'star'));
            sm.appendChild(h('a', { 'class': 'row-link', href: '#saved' }, thumb,
                h('span', { 'class': 'row-link__body' }, h('strong', { text: s.name }), h('small', { text: s.type + ' · ' + s.price })),
                icon('right')));
        });

        /* Recent bookings table */
        var tb = $('#recent-body');
        tb.textContent = '';
        state.bookings.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (b) {
            tb.appendChild(h('tr', {},
                h('td', {}, h('strong', { text: b.id })),
                h('td', { text: b.event }),
                h('td', { text: D.fmtDate(b.date) }),
                h('td', { 'class': 'num', text: String(b.guests) }),
                h('td', { 'class': 'num', text: D.money(b.total) }),
                h('td', {}, D.pill(b.status))));
        });
    }

    /* ---------- Order history ---------- */
    var bookingFilter = 'all';
    function renderBookings() {
        var q = ($('#bookings [data-search]').value || '').trim().toLowerCase();
        var list = $('#booking-list');
        list.textContent = '';
        var rows = state.bookings.filter(function (b) {
            if (bookingFilter === 'upcoming' && !isUpcoming(b)) return false;
            if (bookingFilter === 'completed' && b.status !== 'completed') return false;
            if (bookingFilter === 'cancelled' && b.status !== 'cancelled') return false;
            return !q || (b.id + ' ' + b.event + ' ' + b.hall + ' ' + b.pkg).toLowerCase().indexOf(q) > -1;
        }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });

        if (!rows.length) { list.appendChild(h('p', { 'class': 'empty', text: 'No bookings match your filters.' })); return; }

        rows.forEach(function (b, i) {
            var d = D.parseDate(b.date);
            var pct = Math.round(b.paid / b.total * 100);
            var actions = [
                h('button', { 'class': 'btn btn--ghost btn--sm', type: 'button', onclick: function () { showDetails(b); } }, icon('eye'), 'Details'),
                h('button', { 'class': 'btn btn--ghost btn--sm', type: 'button', onclick: function () { invoice(b); } }, icon('download'), 'Invoice')
            ];
            if (b.status !== 'cancelled' && balance(b) > 0) {
                actions.unshift(h('button', { 'class': 'btn btn--primary btn--sm', type: 'button', onclick: function () { pay(b); } }, icon('card'), 'Pay Balance'));
            }
            if (isUpcoming(b)) {
                actions.push(h('button', { 'class': 'btn btn--danger btn--sm', type: 'button', onclick: function () { cancel(b); } }, 'Cancel'));
            }
            list.appendChild(h('article', { 'class': 'booking', style: '--i:' + i },
                h('span', { 'class': 'date-badge date-badge--lg' }, h('strong', { text: String(d.getDate()) }), h('small', { text: d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) })),
                h('div', { 'class': 'booking__info' },
                    h('div', { 'class': 'booking__title' }, h('h3', { text: b.event }), D.pill(b.status)),
                    h('div', { 'class': 'booking__meta' },
                        h('span', {}, icon('layers'), b.hall),
                        h('span', {}, icon('users'), b.guests + ' guests'),
                        h('span', {}, icon('star'), b.pkg + ' package'),
                        h('span', {}, icon('clock'), b.time),
                        h('span', { 'class': 'muted' }, '#' + b.id)),
                    h('div', { 'class': 'booking__pay' },
                        h('p', {}, h('span', { text: 'Paid ' + D.money(b.paid) + ' of ' + D.money(b.total) }), h('strong', { text: pct + '%' })),
                        h('div', { 'class': 'progress', role: 'progressbar', 'aria-label': 'Payment progress', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span', { style: 'inline-size:' + pct + '%' })))),
                h('div', { 'class': 'booking__actions' }, actions)));
        });
    }

    function showDetails(b) {
        var dl = h('dl', { 'class': 'dl' });
        [['Booking ID', b.id], ['Event', b.event], ['Hall', b.hall], ['Date', D.fmtDate(b.date, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + b.time],
        ['Guests', String(b.guests)], ['Package', b.pkg], ['Add-ons', b.addons.length ? b.addons.join(', ') : 'None'],
        ['Total', D.money(b.total)], ['Paid', D.money(b.paid)], ['Balance', D.money(balance(b))]].forEach(function (r) {
            dl.appendChild(h('dt', { text: r[0] }));
            dl.appendChild(h('dd', { text: r[1] }));
        });
        D.dialog({
            title: b.event,
            body: [h('div', {}, D.pill(b.status)), dl],
            actions: [{ label: 'Close' }, { label: 'Message Coordinator', cls: 'btn--primary', href: '#messages' }]
        });
    }

    function pay(b) {
        var due = balance(b);
        D.formDialog({
            title: 'Pay balance for ' + b.id,
            intro: 'Outstanding balance: ' + D.money(due) + '. This demo records the payment locally; connect your payment gateway here.',
            submit: 'Pay Now',
            fields: [
                { name: 'amount', label: 'Amount (USD)', type: 'number', min: 1, max: due, value: due, required: true },
                { name: 'method', label: 'Payment method', type: 'select', options: ['Card', 'UPI', 'Bank transfer'], value: 'Card' }
            ],
            onSubmit: function (v) {
                b.paid = Math.min(b.total, b.paid + v.amount);
                state.notifs.unshift({ id: D.uid('n'), icon: 'card', text: 'Payment of ' + D.money(v.amount) + ' received for ' + b.id + '.', at: Date.now(), read: false, link: '#bookings' });
                save(); refresh();
                D.toast('Payment of ' + D.money(v.amount) + ' recorded');
            }
        });
    }

    function cancel(b) {
        D.confirmBox({ title: 'Cancel ' + b.event + '?', message: 'Your coordinator will contact you about refunds under the booking terms. This cannot be undone.', ok: 'Cancel Booking', danger: true })
            .then(function (ok) {
                if (!ok) return;
                b.status = 'cancelled';
                save(); refresh();
                D.toast('Booking ' + b.id + ' cancelled', 'bad');
            });
    }

    function invoice(b) {
        var lines = [
            'AURELIA BANQUETS: INVOICE', '12 Grand Avenue, Your City', '',
            'Invoice for: ' + state.profile.name + ' <' + state.profile.email + '>',
            'Booking: ' + b.id, 'Event: ' + b.event, 'Hall: ' + b.hall,
            'Date: ' + D.fmtDate(b.date) + ', ' + b.time, 'Guests: ' + b.guests, 'Package: ' + b.pkg,
            'Add-ons: ' + (b.addons.join(', ') || 'None'), '',
            'Total:   ' + D.money(b.total), 'Paid:    ' + D.money(b.paid), 'Balance: ' + D.money(balance(b)), '',
            'Status: ' + D.cap(b.status), 'Generated: ' + new Date().toLocaleString('en-GB')
        ];
        D.download('invoice-' + b.id + '.txt', lines.join('\n'));
        D.toast('Invoice downloaded');
    }

    var chips = $('[data-booking-filter]');
    if (chips) chips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter]');
        if (!btn) return;
        bookingFilter = btn.getAttribute('data-filter');
        $$('[data-filter]', chips).forEach(function (c) { c.setAttribute('aria-pressed', String(c === btn)); });
        renderBookings();
    });
    $('#bookings [data-search]').addEventListener('input', D.debounce(renderBookings, 150));

    /* ---------- Saved items ---------- */
    function renderSaved() {
        var grid = $('#saved-grid');
        grid.textContent = '';
        if (!state.saved.length) {
            grid.appendChild(h('div', { 'class': 'empty empty--box' },
                h('p', { text: 'Nothing saved yet. Tap the heart on any hall or package to keep it here.' }),
                h('a', { 'class': 'btn btn--primary', href: 'halls.html', text: 'Browse Halls' })));
            return;
        }
        state.saved.forEach(function (s, i) {
            var media = s.img
                ? h('div', { 'class': 'saved-card__img' }, h('img', { src: IMG + s.img + '?auto=format&fit=crop&w=600&q=70', alt: s.name, width: '600', height: '400', loading: 'lazy' }), h('span', { 'class': 'card__badge', text: s.type }))
                : h('div', { 'class': 'saved-card__img saved-card__img--icon' }, icon(s.icon || 'star'), h('span', { 'class': 'card__badge', text: s.type }));
            grid.appendChild(h('article', { 'class': 'saved-card', style: '--i:' + i },
                media,
                h('button', {
                    'class': 'saved-card__remove', type: 'button', 'aria-label': 'Remove ' + s.name + ' from saved',
                    onclick: function () {
                        state.saved = state.saved.filter(function (x) { return x.id !== s.id; });
                        save(); renderSaved(); renderCounts();
                        D.toast(s.name + ' removed from saved');
                    }
                }, icon('heart')),
                h('div', { 'class': 'saved-card__body' },
                    h('h3', { text: s.name }),
                    h('p', { text: s.meta }),
                    h('strong', { 'class': 'saved-card__price', text: s.price }),
                    h('div', { 'class': 'saved-card__actions' },
                        h('a', { 'class': 'btn btn--primary btn--sm', href: 'contact.html#enquiry', text: 'Enquire' }),
                        h('a', { 'class': 'card__link', href: s.link }, 'View', icon('arrow'))))));
        });
    }

    /* ---------- Messages ---------- */
    var activeThread = state.threads[0] ? state.threads[0].id : null;
    function renderThreads() {
        var list = $('#thread-list');
        list.textContent = '';
        state.threads.forEach(function (t) {
            var last = t.messages[t.messages.length - 1];
            list.appendChild(h('button', {
                'class': 'thread-item' + (t.unread ? ' is-unread' : ''), type: 'button',
                'aria-current': t.id === activeThread ? 'true' : null,
                onclick: function () { activeThread = t.id; renderThreads(); renderPane(true); }
            },
                h('span', { 'class': 'avatar avatar--sm' }, D.initials(t.name)),
                h('span', { 'class': 'thread-item__body' },
                    h('span', { 'class': 'thread-item__top' }, h('strong', { text: t.name }), h('time', { text: last ? D.timeAgo(last.at) : '' })),
                    h('small', { 'class': 'thread-item__role', text: t.role }),
                    h('p', { text: last ? (last.me ? 'You: ' : '') + last.text : '' }))));
        });
    }
    function renderPane(focusInput) {
        var t = state.threads.filter(function (x) { return x.id === activeThread; })[0];
        var pane = $('#thread-pane');
        pane.textContent = '';
        if (!t) { pane.appendChild(h('p', { 'class': 'empty', text: 'Select a conversation.' })); return; }
        if (t.unread) { t.unread = false; save(); renderCounts(); renderThreads(); }
        var body = h('div', { 'class': 'pane__body', 'aria-live': 'polite' });
        t.messages.forEach(function (m) {
            body.appendChild(h('div', { 'class': 'bubble ' + (m.me ? 'bubble--me' : 'bubble--them') },
                h('span', { text: m.text }), h('time', { text: D.timeAgo(m.at) })));
        });
        var input = h('input', { 'class': 'input', type: 'text', placeholder: 'Write a message…', 'aria-label': 'Message ' + t.name, maxlength: '500' });
        var form = h('form', { 'class': 'pane__form' }, input,
            h('button', { 'class': 'btn btn--primary', type: 'submit', 'aria-label': 'Send message' }, icon('send'), h('span', { 'class': 'hide-sm', text: 'Send' })));
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = input.value.trim();
            if (!text) { input.focus(); return; }
            t.messages.push({ me: true, text: text, at: Date.now() });
            save(); renderPane(true); renderThreads();
            var typing = h('div', { 'class': 'typing', 'aria-label': t.name + ' is typing' }, h('i'), h('i'), h('i'));
            setTimeout(function () {
                var b = $('#thread-pane .pane__body');
                if (b && activeThread === t.id) { b.appendChild(typing); b.scrollTop = b.scrollHeight; }
            }, 400);
            setTimeout(function () {
                t.messages.push({ me: false, text: 'Thanks, ' + state.profile.name.split(' ')[0] + '! I have noted this and will get back to you shortly.', at: Date.now() });
                if (activeThread !== t.id) t.unread = true;
                save(); renderThreads(); if (activeThread === t.id) renderPane(false); renderCounts();
            }, D.reduce ? 300 : 1800);
        });
        pane.appendChild(h('div', { 'class': 'pane__head' },
            h('span', { 'class': 'avatar avatar--sm' }, D.initials(t.name)),
            h('div', {}, h('h3', { text: t.name }), h('small', { text: t.role })),
            h('span', { 'class': 'pill pill--ok', text: 'Online' })));
        pane.appendChild(body);
        pane.appendChild(form);
        body.scrollTop = body.scrollHeight;
        if (focusInput) input.focus();
    }

    /* ---------- Profile ---------- */
    var pForm = $('#profile-form');
    function renderProfile() {
        var p = state.profile;
        ['name', 'email', 'phone', 'city', 'event', 'bio'].forEach(function (k) {
            var el = pForm.elements[k];
            if (el) { el.value = p[k] || ''; D.setError(el, ''); }
        });
        $('[data-profile-email]').textContent = p.email;
        $('[data-profile-since]').textContent = 'Member since ' + D.fmtDate(p.since, { month: 'long', year: 'numeric' });
        $('[data-stat="bookings"]').textContent = String(state.bookings.length);
        $('[data-stat="events"]').textContent = String(state.bookings.filter(function (b) { return b.status === 'completed'; }).length);
        $('[data-stat="saved"]').textContent = String(state.saved.length);
    }
    pForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var el = pForm.elements, bad = null;
        var checks = [
            [el.name, el.name.value.trim().length >= 2, 'Please enter your full name.'],
            [el.email, D.emailOk(el.email.value), 'Please enter a valid email address.'],
            [el.phone, D.phoneOk(el.phone.value), 'Please enter a valid phone number.']
        ];
        checks.forEach(function (c) { D.setError(c[0], c[1] ? '' : c[2]); if (!c[1] && !bad) bad = c[0]; });
        if (bad) { bad.focus(); return; }
        ['name', 'email', 'phone', 'city', 'event', 'bio'].forEach(function (k) { state.profile[k] = el[k].value.trim(); });
        save(); renderIdentity(); renderProfile();
        D.toast('Profile updated');
    });
    $('[data-profile-reset]').addEventListener('click', renderProfile);

    /* ---------- Settings ---------- */
    function renderSettings() {
        $$('[data-setting]').forEach(function (cb) { cb.checked = !!state.settings[cb.getAttribute('data-setting')]; });
        var themeSel = $('#theme-select');
        var stored = null;
        try { stored = localStorage.getItem('theme'); } catch (e) { }
        themeSel.value = stored || 'system';
    }
    $$('[data-setting]').forEach(function (cb) {
        cb.addEventListener('change', function () {
            state.settings[cb.getAttribute('data-setting')] = cb.checked;
            save();
            D.toast('Preference saved');
        });
    });
    $('#theme-select').addEventListener('change', function (e) { D.setTheme(e.target.value); D.toast('Appearance updated'); });

    var pw = $('#password-form');
    pw.addEventListener('submit', function (e) {
        e.preventDefault();
        var el = pw.elements, bad = null;
        var strong = /^(?=.*\d)(?=.*[A-Za-z]).{8,}$/.test(el.newpw.value);
        var checks = [
            [el.current, el.current.value.length > 0, 'Enter your current password.'],
            [el.newpw, strong, 'Use 8+ characters with letters and a number.'],
            [el.confirm, el.confirm.value === el.newpw.value && el.confirm.value.length > 0, 'Passwords do not match.']
        ];
        checks.forEach(function (c) { D.setError(c[0], c[1] ? '' : c[2]); if (!c[1] && !bad) bad = c[0]; });
        if (bad) { bad.focus(); return; }
        pw.reset();
        D.toast('Password updated');
    });

    $('[data-reset-demo]').addEventListener('click', function () {
        D.confirmBox({ title: 'Reset demo data?', message: 'This restores the sample bookings, messages and saved items on this browser.', ok: 'Reset', danger: true })
            .then(function (ok) { if (ok) { D.store.remove(KEY); location.reload(); } });
    });

    /* ---------- Logout (sidebar + profile menu) ---------- */
    $$('[data-logout]').forEach(function (b) {
        b.addEventListener('click', function () {
            D.confirmBox({ title: 'Log out?', message: 'You will be returned to the login page.', ok: 'Log Out' })
                .then(function (ok) {
                    if (!ok) return;
                    try { sessionStorage.removeItem('aurelia-session'); } catch (e) { }
                    location.href = 'login.html';
                });
        });
    });

    /* ---------- Wire panels ---------- */
    function refresh() {
        renderCounts(); renderNotifs();
        var cur = D.current();
        if (cur === 'overview') renderOverview();
        if (cur === 'bookings') renderBookings();
        if (cur === 'profile') renderProfile();
    }
    D.onPanel('overview', renderOverview);
    D.onPanel('bookings', renderBookings);
    D.onPanel('saved', renderSaved);
    D.onPanel('messages', function () { renderThreads(); renderPane(false); });
    D.onPanel('profile', renderProfile);
    D.onPanel('settings', renderSettings);

    renderIdentity();
    renderCounts();
    renderNotifs();
    D.start();
})();