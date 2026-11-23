/* Aurelia Banquets: Packages page behaviour (runs after index.js) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fmt = n => '$' + n.toLocaleString('en-US');

  /* Estimator */
  const est = $('[data-est]');
  if (est) {
    const guests = $('#est-guests'), out = $('#est-guests-out'), note = $('#est-note');
    const lines = $('#est-lines'), total = $('#est-total');
    const update = () => {
      const pkg = $('input[name="pkg"]:checked', est);
      const base = +pkg.value, cap = +pkg.dataset.cap, g = +guests.value;
      let sum = base;
      const rows = [[`${pkg.dataset.name} package`, base]];
      $$('input[name="addon"]:checked', est).forEach(a => {
        rows.push([a.dataset.name, +a.value]);
        sum += +a.value;
      });
      lines.innerHTML = rows.map(([n, p]) => `<li><span>${n}</span><strong>${fmt(p)}</strong></li>`).join('');
      out.textContent = `${g} guests`;
      if (g > cap) {
        const fit = $$('input[name="pkg"]', est).find(r => g <= +r.dataset.cap);
        note.textContent = `${pkg.dataset.name} hosts up to ${cap} guests.` + (fit ? ` ${fit.dataset.name} fits ${g} guests.` : '');
        note.classList.add('is-warn');
      } else {
        note.textContent = `A comfortable fit for the ${pkg.dataset.name} package (up to ${cap} guests).`;
        note.classList.remove('is-warn');
      }
      total.textContent = fmt(sum);
      total.classList.remove('bump'); void total.offsetWidth; total.classList.add('bump');
    };
    est.addEventListener('input', update);
    est.addEventListener('change', update);
    update();
  }

  /* FAQ accordion (one open at a time) */
  const items = $$('.faq__item');
  items.forEach(item => {
    const btn = $('.faq__q', item);
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach(i => {
        i.classList.remove('is-open');
        $('.faq__q', i).setAttribute('aria-expanded', 'false');
      });
      if (open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

})();