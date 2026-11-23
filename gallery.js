/* Aurelia Banquets: Gallery page behaviour (runs after index.js) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Hide broken images so the soft background shows instead of a broken icon */
  $$('img').forEach(img => img.addEventListener('error', () => { img.style.visibility = 'hidden'; }));

  /* ----- Filter ----- */
  const items = $$('.gitem');
  const btns = $$('.gfilter button');
  const status = $('#gg-status');

  const apply = cat => {
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    let n = 0;
    items.forEach(it => {
      const show = cat === 'all' || it.dataset.cat === cat;
      it.hidden = !show;
      if (show) {
        it.style.setProperty('--d', `${n * 60}ms`);
        it.style.animation = 'none'; void it.offsetWidth; it.style.animation = '';
        n++;
      }
    });
    if (status) status.textContent = `Showing ${n} photo${n === 1 ? '' : 's'}`;
  };
  btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));

  /* Occasion tiles: counts + jump to filtered gallery */
  $$('[data-cat-count]').forEach(el => {
    const n = items.filter(i => i.dataset.cat === el.dataset.catCount).length;
    el.textContent = `${n} photo${n === 1 ? '' : 's'}`;
  });
  $$('[data-goto]').forEach(t => t.addEventListener('click', () => {
    apply(t.dataset.goto);
    $('#gallery').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  /* ----- Lightbox (visible photos only) ----- */
  const lb = $('.glb');
  if (lb) {
    const img = $('img', lb), title = $('.glb__t', lb), count = $('.glb__n', lb);
    const lbBtns = $$('button', lb);
    let list = [], cur = 0, opener = null;
    const show = i => {
      cur = (i + list.length) % list.length;
      const it = list[cur], t = $('img', it);
      img.src = it.dataset.full; img.alt = t.alt;
      title.textContent = t.alt; count.textContent = `${cur + 1} / ${list.length}`;
    };
    const open = it => {
      list = items.filter(i => !i.hidden);
      opener = it; show(list.indexOf(it));
      lb.classList.add('is-open'); document.body.style.overflow = 'hidden';
      $('.glb__close', lb).focus();
    };
    const close = () => {
      lb.classList.remove('is-open'); document.body.style.overflow = '';
      opener && opener.focus();
    };
    items.forEach(it => it.addEventListener('click', () => open(it)));
    $('.glb__close', lb).addEventListener('click', close);
    $('.glb__prev', lb).addEventListener('click', () => show(cur - 1));
    $('.glb__next', lb).addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => e.target === lb && close());
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      const rtl = document.documentElement.dir === 'rtl';
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(cur + (rtl ? -1 : 1));
      if (e.key === 'ArrowLeft') show(cur + (rtl ? 1 : -1));
      if (e.key === 'Tab') {
        const first = lbBtns[0], last = lbBtns[lbBtns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ----- Décor theme tabs ----- */
  const tabs = $$('.theme-tab'), panels = $$('.theme-panel');
  const pick = (i, focus) => {
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    panels.forEach((p, n) => { p.hidden = n !== i; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'Home') { e.preventDefault(); pick(0, true); return; }
      if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1, true); return; }
      const rtl = document.documentElement.dir === 'rtl';
      const k = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      pick((i + k + tabs.length) % tabs.length, true);
    });
  });

})();