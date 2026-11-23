/* Aurelia Banquets: Home 1 behaviour (vanilla ES6+) */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme (system default) + RTL, both persisted */
  root.dataset.theme = store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dir = store.get('dir') || 'ltr';
  let refreshSlider = () => {};
  $('[data-theme-toggle]').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
  });
  $('[data-rtl-toggle]').addEventListener('click', () => {
    root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl'; store.set('dir', root.dir); refreshSlider();
  });

  /* Home dropdown: hover, tap, Enter/Space/Esc/arrows */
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
  }), { threshold: .15 });
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* Counters */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
    const tick = t => {
      const p = reduce ? 1 : Math.min((t - t0) / 1800, 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString() + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); co.unobserve(el);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => co.observe(el));

  /* Testimonial slider: buttons, dots, swipe, autoplay (pauses on hover/focus) */
  const slider = $('.slider');
  const track = slider && $('.slider__track', slider);
  const slides = slider ? $$('.slide', slider) : [];
  const dots = slider && $('.dots', slider);
  let idx = 0, timer;
  function goTo(i) {
    if (!slides.length) return;
    idx = (i + slides.length) % slides.length;
    const dir = root.dir === 'rtl' ? 1 : -1;
    track.style.transform = `translateX(${dir * idx * 100}%)`;
    $$('button', dots).forEach((b, n) => b.setAttribute('aria-current', n === idx));
    slides.forEach((s, n) => s.setAttribute('aria-hidden', n !== idx));
  }
  refreshSlider = () => goTo(idx);
  if (slider) {
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Go to review ${i + 1}`); b.addEventListener('click', () => goTo(i)); dots.append(b);
    });
    const step = d => goTo(idx + d);
    $('.slider__btn--prev').addEventListener('click', () => step(-1));
    $('.slider__btn--next').addEventListener('click', () => step(1));
    const play = () => { if (!reduce) timer = setInterval(() => step(1), 6000); };
    const stop = () => clearInterval(timer);
    ['mouseenter', 'focusin'].forEach(ev => slider.addEventListener(ev, stop));
    ['mouseleave', 'focusout'].forEach(ev => slider.addEventListener(ev, () => { stop(); play(); }));
    let x0 = null;
    slider.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    slider.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) step((dx < 0 ? 1 : -1) * (root.dir === 'rtl' ? -1 : 1));
      x0 = null; play();
    });
    goTo(0); play();
  }

  /* Lightbox: keyboard accessible, focus trap, Esc closes */
  const lb = $('.lightbox');
  if (lb) {
    const lbImg = $('img', lb), lbCap = $('figcaption', lb), thumbs = $$('.gal__btn');
    const lbBtns = $$('button', lb); let cur = 0, opener = null;
    const show = i => {
      cur = (i + thumbs.length) % thumbs.length;
      const t = $('img', thumbs[cur]);
      lbImg.src = thumbs[cur].dataset.full; lbImg.alt = t.alt; lbCap.textContent = t.alt;
    };
    const openLb = i => { opener = document.activeElement; show(i); lb.classList.add('is-open'); $('.lightbox__close').focus(); };
    const closeLb = () => { lb.classList.remove('is-open'); opener?.focus(); };
    thumbs.forEach((b, i) => b.addEventListener('click', () => openLb(i)));
    $('.lightbox__close').addEventListener('click', closeLb);
    $('.lightbox__prev').addEventListener('click', () => show(cur - 1));
    $('.lightbox__next').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => e.target === lb && closeLb());
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      const rtl = root.dir === 'rtl';
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') show(cur + (rtl ? -1 : 1));
      if (e.key === 'ArrowLeft') show(cur + (rtl ? 1 : -1));
      if (e.key === 'Tab') {
        const first = lbBtns[0], last = lbBtns[lbBtns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
})();