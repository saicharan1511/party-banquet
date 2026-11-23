/* Aurelia Banquets: Halls page behaviour (vanilla ES6+). Load after index.js */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;

  /* ---------- Capacity tabs ---------- */
  const tabs = $$('.tab'), panels = $$('.panel');
  const select = (i, focus) => {
    tabs.forEach((t, n) => {
      const on = n === i;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    });
    if (focus) tabs[i].focus();
  };
  const current = () => tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
  $('.tabs')?.addEventListener('keydown', e => {
    const rtl = root.dir === 'rtl', n = tabs.length, c = current();
    const next = rtl ? 'ArrowLeft' : 'ArrowRight', prev = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === next) { e.preventDefault(); select((c + 1) % n, true); }
    if (e.key === prev) { e.preventDefault(); select((c - 1 + n) % n, true); }
    if (e.key === 'Home') { e.preventDefault(); select(0, true); }
    if (e.key === 'End') { e.preventDefault(); select(n - 1, true); }
  });
  /* Hero rail links choose the matching tab, then scroll to it */
  $$('[data-tab-link]').forEach(a => a.addEventListener('click', () => select(+a.dataset.tabLink)));

  /* ---------- Capacity finder ---------- */
  const range = $('#guests');
  if (range) {
    const HALLS = [
      { name: 'The Pearl Room', cap: { banquet: 100, theatre: 150, cocktail: 130, classroom: 80 },
        msg: 'Warm and intimate. Perfect for birthdays, engagements and private dinners.' },
      { name: 'The Garnet Hall', cap: { banquet: 300, theatre: 400, cocktail: 350, classroom: 200 },
        msg: 'A versatile hall with a stage and dance floor, ideal for receptions and corporate dinners.' },
      { name: 'The Aurelia Grand', cap: { banquet: 800, theatre: 1200, cocktail: 1000, classroom: 500 },
        msg: 'Our flagship ballroom for the largest weddings and galas.' }
    ];
    const out = $('#guestOut'), hall = $('#fHall'), msg = $('#fMsg'), bar = $('#fBar');
    const fill = $('#fFill'), capEl = $('#fCap'), lay = $('#fLay');
    const min = +range.min, max = +range.max;
    let last = -1;

    const update = () => {
      const g = +range.value;
      const L = $('input[name="layout"]:checked').value;
      let i = HALLS.findIndex(h => h.cap[L] >= g);
      const over = i === -1;
      if (over) i = HALLS.length - 1;
      const h = HALLS[i], cap = h.cap[L];
      const pct = Math.min(100, Math.round(g / cap * 100));

      out.textContent = g.toLocaleString();
      range.style.setProperty('--pct', ((g - min) / (max - min) * 100) + '%');
      hall.textContent = h.name;
      msg.textContent = over
        ? `${L} seating tops out at ${cap.toLocaleString()} guests in our largest hall. Try a theatre layout or speak with our events team.`
        : h.msg;
      bar.style.setProperty('--fill', pct + '%');
      fill.textContent = pct + '%';
      capEl.textContent = cap.toLocaleString();
      lay.textContent = L;

      if (i !== last) {
        [hall, msg].forEach(el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
        last = i;
      }
    };
    range.addEventListener('input', update);
    $$('input[name="layout"]').forEach(r => r.addEventListener('change', update));
    update();
  }
})();