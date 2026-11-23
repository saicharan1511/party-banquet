/* Services page behaviour (index.js handles theme, RTL, menus, reveal and the lightbox) */
(() => {
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];

    /* Service cards: whole card opens its own detail page */
    $$('[data-href]').forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('a')) return;
            location.href = card.dataset.href;
        });
    });

    /* FAQ accordion: one open at a time */
    const items = $$('.faq__item');
    items.forEach(item => {
        const btn = item.querySelector('.faq__q');
        btn.addEventListener('click', () => {
            const open = !item.classList.contains('is-open');
            items.forEach(i => {
                i.classList.remove('is-open');
                i.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
            });
            item.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', open);
        });
    });
    items[0]?.querySelector('.faq__q').click();
})();