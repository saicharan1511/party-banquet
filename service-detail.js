/* Service details: one template, six services. Open with service-detail.html?s=<slug> */
(() => {
    const IMG = source => source.startsWith('https://')
        ? source
        : `https://images.unsplash.com/photo-${source}?auto=format&fit=crop&w=1800&q=80`;
    const ico = n => `<svg class="icon"><use href="#i-${n}"/></svg>`;
    const SERVICES = {
        catering: {
            t: 'Curated Catering', badge: 'Most booked', img: '1555244162-803834f70033', dur: '4–6 hours', unit: 'per guest', price: [18, 28, 42],
            lead: 'Multi-cuisine buffets and plated dinners, cooked fresh by our in-house chefs.',
            ctx: 'Our culinary team designs menus around your guests, culture and season. From regional feasts to modern plated courses, every dish is prepared in our own kitchens and served by trained staff.',
            hl: ['Multi-cuisine menus', 'Live tasting session', 'Dietary & Jain options', 'Trained service staff'],
            inc: ['Welcome drinks', 'Starters & mains', 'Dessert table', 'Crockery & cutlery', 'Service staff', 'Chef-curated tasting'],
            why: [['In-house kitchens', 'Everything is cooked on site, so food reaches the table hot and fresh.'], ['Menus built for you', 'Tastings and tweaks until the menu feels like your celebration.'], ['Seamless service', 'Trained staff keep buffets stocked and tables attended all evening.']],
            faq: [['Can I taste the menu before booking?', 'Yes. Every package includes a tasting session with our head chef before you confirm.'], ['Do you cater for dietary needs?', 'We offer vegetarian, vegan, Jain, halal and allergen-aware menus on request.'], ['Is there a minimum guest count?', 'Catering starts from 50 guests; smaller groups can use our Pearl Room menu.']]
        },
        'live-counters': {
            t: 'Live Counters', badge: 'Guest favourite', img: '1517457373958-b7bdd4587205', dur: '3–5 hours', unit: 'per counter', price: [450, 780, 1200],
            lead: 'Chef-run stations that turn dinner into a lively, interactive experience.',
            ctx: 'From sizzling grills and fresh chaat to dessert flambé, our chefs cook in front of your guests. Counters are styled to match your décor and placed to keep queues short.',
            hl: ['Chef-run stations', 'Styled to your theme', 'Fresh made to order', 'Short guest queues'],
            inc: ['One live station', 'Dedicated chef', 'Counter styling', 'Ingredients & plating', 'Station assistant', 'Menu cards'],
            why: [['Entertainment and dining', 'Guests watch dishes cooked fresh, which keeps the room buzzing.'], ['Smart layout', 'We plan counter placement so crowds flow and nobody waits long.'], ['Matches your décor', 'Every station is dressed to blend with your hall and colour theme.']],
            faq: [['How many counters do I need?', 'One counter per 75 to 100 guests works well. Your coordinator will suggest a mix.'], ['Can counters run alongside a buffet?', 'Yes, they are most popular as an addition to a buffet or plated menu.'], ['What cuisines are available?', 'Indian street food, grills, pasta, global desserts, live chaat and more.']]
        },
        decor: {
            t: 'Décor & Florals', badge: 'Signature', img: '1487530811176-3780de880c2d', dur: 'Setup the day before', unit: 'per event', price: [1400, 3200, 6500],
            lead: 'Stage design, centrepieces and fresh flowers styled around your theme.',
            ctx: 'Our designers build a complete look: entrance, stage, aisle, tables and lighting. We share mood boards in advance and handle setup and teardown.',
            hl: ['Custom mood boards', 'Fresh florals', 'Stage & entrance design', 'Setup and teardown'],
            inc: ['Entrance styling', 'Table centrepieces', 'Stage backdrop', 'Aisle florals', 'Ambient lighting', 'Full teardown'],
            why: [['Designed around you', 'We start with your story, colours and venue, never a template.'], ['Fresh, quality florals', 'Sourced from trusted growers and arranged on the day.'], ['Zero stress setup', 'Our team installs, adjusts and removes everything for you.']],
            faq: [['Can I see the design beforehand?', 'Yes. You will receive a mood board and layout plan before anything is confirmed.'], ['Can I bring my own décor items?', 'Of course. Our team will blend your pieces into the overall design.'], ['How early is setup done?', 'Usually the day before, subject to hall availability.']]
        },
        'dj-sound': {
            t: 'DJ & Sound', badge: 'Party starter', img: '1516450360452-9312f5e86fc7', dur: '4–6 hours', unit: 'per event', price: [650, 1300, 2600],
            lead: 'Professional DJs, live bands and concert-grade sound and lighting.',
            ctx: 'Share your playlist and must-play songs and our DJs will read the room all night. Our sound and lighting is tuned to each of our halls for clear, comfortable audio.',
            hl: ['Experienced DJs', 'Live band option', 'Hall-tuned sound', 'Dance floor lighting'],
            inc: ['DJ for the evening', 'Sound system', 'Wireless microphones', 'Dance floor lights', 'MC announcements', 'Live band add-on'],
            why: [['Reads the room', 'Our DJs adapt the music to your crowd, from grandparents to the dance floor.'], ['Tuned for our halls', 'Sound is calibrated for each space, so it is loud enough without being harsh.'], ['Backup equipment', 'Every setup comes with backup gear for complete peace of mind.']],
            faq: [['Can I request specific songs?', 'Yes, share a must-play and do-not-play list ahead of time.'], ['Do you offer live bands?', 'Yes, we can arrange live bands and singers as an add-on.'], ['Is there a sound curfew?', 'Music can run until 11pm in line with local regulations.']]
        },
        photography: {
            t: 'Photography & Film', badge: 'Memories', img: 'https://i.pinimg.com/1200x/f9/61/40/f9614029c3cc5f188212fee8a86c2057.jpg', dur: 'Up to 8 hours', unit: 'per event', price: [900, 1900, 3600],
            lead: 'Candid photo and cinematic film teams who capture every moment.',
            ctx: 'Our photographers blend in with your guests to capture natural, emotional moments. You get a curated gallery and a highlight film you will want to replay.',
            hl: ['Candid storytelling', 'Cinematic highlight film', 'Online gallery', 'Fast delivery'],
            inc: ['Lead photographer', 'Edited digital gallery', 'Second shooter', 'Highlight film', 'Drone shots', 'Printed album'],
            why: [['Candid and natural', 'We capture moments as they happen, not stiff posed shots.'], ['Fast turnaround', 'Previews within 72 hours and the full gallery within three weeks.'], ['Venue-savvy team', 'We know the best light and angles in all three of our halls.']],
            faq: [['When do I receive my photos?', 'A sneak peek in 72 hours and the full edited gallery in about three weeks.'], ['Can I get the raw files?', 'We provide fully edited high-resolution files; raw files are not included.'], ['Is drone photography allowed?', 'Yes, in outdoor areas, subject to weather and local rules.']]
        },
        valet: {
            t: 'Valet & Guest Services', badge: 'Concierge', img: 'https://i.pinimg.com/1200x/ef/91/7d/ef917d486af00e7e2b169fcae96c63ff.jpg', dur: 'Full event', unit: 'per event', price: [350, 750, 1400],
            lead: 'Valet parking, ushers and guest assistance from arrival to farewell.',
            ctx: 'Your guests are welcomed the moment they arrive. Our valets and ushers handle parking, directions, seating and elderly guest assistance so you can enjoy your day.',
            hl: ['Uniformed valets', 'Welcome ushers', 'Senior guest assistance', 'Dedicated parking zones'],
            inc: ['2 valet attendants', 'Parking supervisor', 'Welcome ushers', 'Guest seating help', 'Wheelchair assistance', 'VIP car handling'],
            why: [['Great first impression', 'Guests are greeted and cared for from the moment they arrive.'], ['Safe and organised', 'Marked zones, tokens and a supervisor keep every vehicle secure.'], ['Inclusive hospitality', 'Extra help for elderly guests and those with mobility needs.']],
            faq: [['How many valets will I need?', 'Typically one attendant per 75 guests. We will recommend a number.'], ['Is the parking insured?', 'Yes, valet service includes vehicle handling cover during your event.'], ['Can ushers help with seating?', 'Yes, ushers can guide guests to tables using your seating chart.']]
        }
    };
    const TIERS = ['Essential', 'Signature', 'Premium'];
    const slug = new URLSearchParams(location.search).get('s');
    const key = SERVICES[slug] ? slug : 'catering';
    const s = SERVICES[key];
    const money = n => '$' + n.toLocaleString();

    document.title = `${s.t} | Aurelia Banquets`;
    document.querySelector('meta[name="description"]').content = `${s.t} at Aurelia Banquets: ${s.lead}`;

    const pricing = s.price.map((p, i) => `
    <article class="card plan${i === 1 ? ' plan--pop' : ''}" data-reveal style="--i:${i}">${i === 1 ? '<span class="plan__tag">Popular</span>' : ''}
      <h3>${TIERS[i]}</h3><p class="plan__price">${money(p)} <small>/ ${s.unit}</small></p>
      <ul class="ticks">${s.inc.slice(0, 2 + i * 2).map(x => `<li>${ico('check')}${x}</li>`).join('')}</ul>
      <a class="btn btn--${i === 1 ? 'primary' : 'secondary'}" href="login.html">Choose ${TIERS[i]}</a>
    </article>`).join('');

    const faq = s.faq.map((f, i) => `
    <div class="dfaq__item"><h3><button class="dfaq__q" id="dq${i}" aria-expanded="false" aria-controls="da${i}"><span class="dfaq__n">0${i + 1}</span><span>${f[0]}</span>${ico('plus')}</button></h3>
    <div class="dfaq__a" id="da${i}" role="region" aria-labelledby="dq${i}"><p>${f[1]}</p></div></div>`).join('');

    document.getElementById('app').innerHTML = `
  <section class="dhero" aria-labelledby="d-title">
    <div class="dhero__img"><img src="${IMG(s.img)}" alt="${s.t} at Aurelia Banquets" width="1800" height="1000"></div>
    <div class="container"><div class="dhero__card">
      <div><span class="card__badge dhero__badge">${s.badge}</span><h1 class="title" id="d-title">${s.t}</h1><p class="lead">${s.lead}</p>
        <div class="btn-row"><a class="btn btn--primary" href="login.html">Book This Service</a><a class="btn btn--secondary" href="service.html">All Services</a></div></div>
      <dl class="dfacts"><div><dt>Starting from</dt><dd>${money(s.price[0])} <small>/ ${s.unit}</small></dd></div><div><dt>Typical duration</dt><dd>${s.dur}</dd></div><div><dt>Planning lead time</dt><dd>2–8 weeks</dd></div></dl>
    </div></div>
  </section>

  <section class="section" aria-labelledby="d-ctx"><div class="container split">
    <div data-reveal><span class="eyebrow">About This Service</span><h2 class="title" id="d-ctx">What to <em>expect</em></h2><p class="lead">${s.ctx}</p></div>
    <ul class="dlist" data-reveal style="--i:2">${s.hl.map(h => `<li>${ico('check')}<span>${h}</span></li>`).join('')}</ul>
  </div></section>

  <section class="section section--alt" aria-labelledby="d-why"><div class="container">
    <div class="head head--center" data-reveal><span class="eyebrow">Why Choose Us</span><h2 class="title" id="d-why">Why choose our <em>${s.t.toLowerCase()}</em></h2></div>
    <div class="grid grid--3">${s.why.map((w, i) => `<article class="card dwhy" data-reveal style="--i:${i}"><span class="dwhy__num">0${i + 1}</span><h3>${w[0]}</h3><p>${w[1]}</p></article>`).join('')}</div>
  </div></section>

  <section class="section" aria-labelledby="d-price"><div class="container">
    <div class="head head--center" data-reveal><span class="eyebrow">Pricing</span><h2 class="title" id="d-price">Clear pricing, <em>no surprises</em></h2><p class="lead">Prices are indicative and confirmed after your planning session.</p></div>
    <div class="grid grid--3">${pricing}</div>
  </div></section>

  <section class="section section--alt" aria-labelledby="d-faq"><div class="container dfaq-wrap">
    <div data-reveal><span class="eyebrow">FAQs</span><h2 class="title" id="d-faq">About ${s.t.toLowerCase()}</h2></div>
    <div class="dfaq" data-reveal>${faq}</div>
  </div></section>

  <section class="section" aria-labelledby="d-cta"><div class="container"><div class="dcta" data-reveal>
    <div class="dcta__price"><small>From</small><strong>${money(s.price[0])}</strong><span>/ ${s.unit}</span></div>
    <div><h2 class="title" id="d-cta">Reserve ${s.t} <em>for your date</em></h2><p class="lead">Check availability and lock in your service today.</p></div>
    <div class="btn-row"><a class="btn btn--primary" href="login.html">Book Now</a><a class="btn btn--secondary" href="contact.html">Ask a Question</a></div>
  </div></div></section>`;

    /* FAQ accordion (rendered above, so bind here) */
    const qs = [...document.querySelectorAll('.dfaq__item')];
    qs.forEach(item => item.querySelector('.dfaq__q').addEventListener('click', e => {
        const open = !item.classList.contains('is-open');
        qs.forEach(i => { i.classList.remove('is-open'); i.querySelector('.dfaq__q').setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('is-open', open); e.currentTarget.setAttribute('aria-expanded', open);
    }));
    qs[0]?.querySelector('.dfaq__q').click();
})();