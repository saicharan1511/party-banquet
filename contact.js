/* Aurelia Banquets: Contact page behaviour (vanilla JS, no template literals so it stays copy-paste safe) */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme + RTL (same as home, persisted) */
  root.dataset.theme = store.get('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dir = store.get('dir') || 'ltr';
  var themeBtn = $('[data-theme-toggle]');
  var rtlBtn = $('[data-rtl-toggle]');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
  });
  if (rtlBtn) rtlBtn.addEventListener('click', function () {
    root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
    store.set('dir', root.dir);
  });

  /* Header dropdown (same as home) */
  var dd = $('.dropdown');
  if (dd) {
    var ddBtn = $('.nav__link', dd);
    var items = $$('.dropdown__item', dd);
    var setDd = function (o) { dd.classList.toggle('is-open', o); ddBtn.setAttribute('aria-expanded', String(o)); };
    ddBtn.addEventListener('click', function () { setDd(!dd.classList.contains('is-open')); });
    dd.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) setDd(true); });
    dd.addEventListener('mouseleave', function () { if (window.matchMedia('(hover:hover)').matches) setDd(false); });
    dd.addEventListener('keydown', function (e) {
      var i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { setDd(false); ddBtn.focus(); }
      if (e.key === 'ArrowDown') { e.preventDefault(); setDd(true); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDd(false); });
  }

  /* Mobile menu + Home accordion */
  var burger = $('.burger'), mobile = $('#mobile-menu'), macc = $('.mobile__acc');
  if (burger && mobile) {
    var setMenu = function (o) {
      mobile.classList.toggle('is-open', o);
      burger.setAttribute('aria-expanded', String(o));
      burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', function () { setMenu(!mobile.classList.contains('is-open')); });
    $$('a', mobile).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobile.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    });
  }
  if (macc) macc.addEventListener('click', function () {
    var o = macc.getAttribute('aria-expanded') !== 'true';
    macc.setAttribute('aria-expanded', String(o));
    $('.mobile__sub').classList.toggle('is-open', o);
  });

  /* Scroll reveal (keeps stagger, then switches to fast hover transitions) */
  var revealEls = $$('[data-reveal]');
  var finish = function (el) {
    var i = parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0;
    setTimeout(function () { el.classList.add('is-done'); }, reduce ? 0 : 900 + i * 100);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
        finish(e.target);
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible', 'is-done'); });
  }

  /* Live open / closed status (open daily 9am to 9pm, visitor's local time) */
  var now = new Date();
  var hr = now.getHours() + now.getMinutes() / 60;
  var isOpen = hr >= 9 && hr < 21;
  $$('[data-open-status]').forEach(function (el) {
    el.textContent = isOpen ? 'Our team is available now' : 'We are closed right now';
  });
  $$('[data-open-note]').forEach(function (el) {
    el.textContent = isOpen ? 'Typical reply in under 2 hours' : 'Leave a message, we reply from 9am';
  });
  $$('.pulse').forEach(function (p) { p.classList.toggle('is-closed', !isOpen); });
  /* Toast + copy email */
  var toast = $('.toast'), toastTimer;
  var showToast = function (msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2600);
  };
  var fallbackCopy = function (text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('Email address copied'); }
    catch (e) { showToast('Copy failed: ' + text); }
    ta.remove();
  };
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { showToast('Email address copied'); }, function () { fallbackCopy(text); });
      } else { fallbackCopy(text); }
    });
  });

  /* Enquiry form: validation, counter, success state */
  var phoneOk = function (v) { return /^[+\d][\d\s-]{7,16}$/.test(v.trim()); };
  var form = $('#enquiry-form');
  if (form) {
    var card = form.closest('.form-card');
    var dateInput = $('#f-date', form);
    if (dateInput) {
      var t = new Date();
      t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
      dateInput.min = t.toISOString().slice(0, 10);
    }

    var msg = $('#f-message', form), counter = $('[data-count-for="f-message"]', form);
    if (msg && counter) {
      var updateCount = function () { counter.textContent = msg.value.length + ' / ' + msg.maxLength; };
      msg.addEventListener('input', updateCount);
      updateCount();
    }

    var rules = {
      name: function (v) { return v.trim().length >= 2 || 'Please enter your full name.'; },
      phone: function (v) { return phoneOk(v) || 'Please enter a valid phone number.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.'; },
      event: function (v) { return !!v || 'Please choose an event type.'; },
      date: function (v) { return (!!v && (!dateInput.min || v >= dateInput.min)) || 'Please pick a date from today onwards.'; },
      guests: function (v) { var n = Number(v); return (v !== '' && n >= 10 && n <= 1200) || 'Guest count should be between 10 and 1,200.'; },
      consent: function (v, el) { return el.checked || 'Please agree so we can contact you.'; }
    };

    var check = function (el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var res = rule(el.value, el);
      var ok = res === true;
      var field = el.closest('.field');
      var err = field ? $('.field__error', field) : null;
      if (field) field.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      if (err) err.textContent = ok ? '' : res;
      return ok;
    };

    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.type !== 'checkbox' && el.value) check(el); });
      el.addEventListener('change', function () { if (el.type === 'checkbox' || el.tagName === 'SELECT') check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });

    var submitBtn = $('button[type="submit"]', form);
    var submitLabel = $('span', submitBtn);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      $$('[name]', form).forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      if (firstBad) { firstBad.focus(); return; }

      submitBtn.disabled = true;
      submitLabel.textContent = 'Sending…';

      /* Replace this timeout with your real request, e.g. fetch('/api/enquiry', { method: 'POST', body: new FormData(form) }) */
      setTimeout(function () {
        var first = $('#f-name', form).value.trim().split(/\s+/)[0];
        $('[data-sent-name]', card).textContent = first || 'friend';
        card.classList.add('is-sent');
        $('.form-success', card).focus();
        form.reset();
        if (msg && counter) counter.textContent = '0 / ' + msg.maxLength;
        submitBtn.disabled = false;
        submitLabel.textContent = 'Send Enquiry';
      }, reduce ? 0 : 900);
    });

    var resetBtn = $('[data-form-reset]', card);
    if (resetBtn) resetBtn.addEventListener('click', function () {
      card.classList.remove('is-sent');
      $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
      $$('.field__error', form).forEach(function (er) { er.textContent = ''; });
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      $('#f-name', form).focus();
    });
  }

  /* Event desk tabs (click + arrow keys, RTL aware) */
  var tabs = $$('[role="tab"]');
  var selectTab = function (tab, focus) {
    tabs.forEach(function (tb) {
      var on = tb === tab;
      tb.setAttribute('aria-selected', String(on));
      tb.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tb.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !on;
        panel.classList.toggle('is-active', on);
        panel.classList.toggle('is-switched', on);
        if (on) panel.classList.add('is-visible', 'is-done');
      }
    });
    if (focus) tab.focus();
  };
  tabs.forEach(function (tb, i) {
    tb.addEventListener('click', function () { selectTab(tb, false); });
    tb.addEventListener('keydown', function (e) {
      var rtl = root.dir === 'rtl', n = null;
      if (e.key === 'ArrowRight') n = i + (rtl ? -1 : 1);
      if (e.key === 'ArrowLeft') n = i + (rtl ? 1 : -1);
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[(n + tabs.length) % tabs.length], true); }
    });
  });

  /* FAQ accordion (one open at a time) */
  $$('.acc__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc__item');
      var open = !item.classList.contains('is-open');
      $$('.acc__item.is-open').forEach(function (o) {
        if (o !== item) { o.classList.remove('is-open'); $('.acc__btn', o).setAttribute('aria-expanded', 'false'); }
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Call-back CTA form */
  var cb = $('#callback-form');
  if (cb) {
    cb.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = $('#cb-phone', cb);
      var field = phone.closest('.field');
      var ok = phoneOk(phone.value);
      field.classList.toggle('is-invalid', !ok);
      phone.setAttribute('aria-invalid', String(!ok));
      $('.field__error', field).textContent = ok ? '' : 'Please enter a valid phone number.';
      if (!ok) { phone.focus(); return; }

      var time = $('#cb-time', cb);
      var label = time.options[time.selectedIndex].text;
      var wrap = cb.closest('.callback');
      $('[data-cb-time]', wrap).textContent = label.charAt(0).toLowerCase() + label.slice(1);
      wrap.classList.add('is-sent');
      $('.callback__done', wrap).focus();
    });
  }
})();