/* «Три берега» — каталог, фильм «32 дня», расчёт, трекер, заявка.
   Движение: Lenis + GSAP ScrollTrigger + SplitText на общем тикере. 3 семейства (design/COMMIT-SHEET.md §5). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const int = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ');
  const rub = (n) => int(n) + ' ₽';
  const num = (s) => +String(s).replace(/[^\d]/g, '') || 0;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- демо под клиента: ?b=Название ---------- */
  const brand = (new URLSearchParams(location.search).get('b') || '').replace(/[<>"]/g, '').trim().slice(0, 40);
  if (brand) {
    $$('.mark').forEach((el) => { el.textContent = brand; });
    const home = $('a.mark'); if (home) home.setAttribute('aria-label', brand + ', на главную');
    document.title = document.title.replace('Три берега', brand);
    $$('footer p').forEach((p) => { const n = p.firstChild; if (n && n.nodeType === 3 && n.textContent.includes('ООО «Три берега»')) n.textContent = n.textContent.replace('ООО «Три берега»', '«' + brand + '»'); });
    const note = $('.demo-note'); if (note) note.textContent = 'Это демо сайта для «' + brand + '». Цены, отзывы и фото пока примерные, подставим ваши.';
  }

  /* ---------- данные демо ---------- */
  const PHONE = '79000000000', TG = 'tri_berega_demo';
  const LOTS = [
    { no: '07', name: 'Zeekr 001', year: 2024, spec: 'электро · 544 л. с. · 9 000 км · Китай', price: 4290000, st: 'в наличии', on: 1, img: 'car-zeekr', pos: '50% 62%' },
    { no: '11', name: 'Hyundai Palisade', year: 2023, spec: '3,8 бензин · 7 мест · 21 000 км · Корея', price: 5150000, st: 'в наличии', on: 1, img: 'car-palisade', pos: '50% 55%' },
    { no: '03', name: 'Kia K5', year: 2023, spec: '2,0 бензин · 160 л. с. · 38 000 км · Корея', price: 2565000, st: 'в пути, день 19', img: 'car-k5', pos: '50% 60%' },
    { no: '15', name: 'Toyota Alphard', year: 2023, spec: '2,5 гибрид · 18 000 км · Япония', price: 9800000, st: 'в наличии', on: 1, img: 'car-alphard', pos: '50% 60%' },
    { no: '09', name: 'Honda Vezel e:HEV', year: 2024, spec: '1,5 гибрид · 12 000 км · Япония', price: 2890000, st: 'в наличии', on: 1, img: 'car-vezel', pos: '50% 62%' },
    { no: '12', name: 'Toyota Corolla Cross', year: 2022, spec: '1,8 гибрид · 34 000 км · Япония', price: 2740000, st: 'в пути, день 27', img: 'car-corolla-cross', pos: '50% 62%' },
  ];
  const STAGES = ['Аукцион', 'Осмотр', 'Порт', 'Море', 'Таможня', 'Автовоз', 'Ключи'];
  const TRACK = {
    'ТБ-0412': { car: 'Kia K5, 2023', now: 4, notes: ['Выкуплена, лот 3112', '52 фото и видео запуска', 'Погружена в Инчхоне', 'Пришла во Владивосток', 'Декларация подаётся', 'Автовоз до Новосибирска', 'Выдача'], days: [-24, -21, -16, -9, -2, 7, 19] },
    'ТБ-0388': { car: 'Toyota Alphard, 2023', now: 5, notes: ['Выкуплена на USS Нагоя', '48 фото и видео', 'Погружена в Тояме', 'Пришла во Владивосток', 'Растаможена, ЭПТС выдан', 'Автовоз, прошёл Читу', 'Выдача'], days: [-31, -29, -24, -20, -17, -12, 3] },
  };

  /* ---------- каталог ---------- */
  const lotsEl = $('#lots');
  lotsEl.innerHTML = LOTS.map((l, i) => `<li class="lot">
    <div class="lot__ph" data-depth="0.06"><img src="img/${l.img}-${i ? 600 : 1200}.webp" srcset="img/${l.img}-600.webp 600w, img/${l.img}-1200.webp 1200w" sizes="${i ? '(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw' : '(max-width: 900px) 100vw, 66vw'}" alt="${esc(l.name)} ${l.year}" loading="lazy" decoding="async" style="object-position:${l.pos}"><span class="lot__no">Лот ${l.no}</span></div>
    <div class="lot__body">
      <h3 class="lot__name">${esc(l.name)}, ${l.year}</h3>
      <p class="lot__spec">${esc(l.spec)}</p>
      <p class="lot__st${l.on ? ' lot__st--on' : ''}">${esc(l.st)}</p>
      <div class="lot__row"><b class="lot__price">${rub(l.price)}</b><a class="lot__btn" href="#lead" data-car="${esc(l.name + ' ' + l.year)}">Хочу эту</a></div>
    </div></li>`).join('');
  lotsEl.addEventListener('click', (e) => { const a = e.target.closest('[data-car]'); if (a) $('#l-car').value = a.dataset.car + ', лот из каталога'; });

  /* ---------- расчёт (упрощённо для физлица; ставки как в демо «Тихий рейс») ---------- */
  const C = {
    rates: { KRW: 0.058, CNY: 11.3, JPY: 0.53, EUR: 93 }, bank: 2, broker: 60000, fee: 100000,
    under3: [[8500, 54, 2.5], [16700, 48, 3.5], [42300, 48, 5.5], [84500, 48, 7.5], [169000, 48, 15], [Infinity, 48, 20]],
    byCc: [[1000, 1.5, 3], [1500, 1.7, 3.2], [1800, 2.5, 3.5], [2300, 2.7, 4.8], [3000, 3, 5], [Infinity, 3.6, 5.7]],
    util: { limit: 160, u3: 3400, o3: 5200 },
    cf: [[200000, 1067], [450000, 2134], [1200000, 4269], [2700000, 11746], [4200000, 16524], [5500000, 21344], [7000000, 27540], [Infinity, 30000]],
    ctry: { kr: { cur: 'KRW', sym: '₩', ex: 28000000, del: 230000, port: 'Инчхон' }, cn: { cur: 'CNY', sym: '¥', ex: 150000, del: 260000, port: 'Далянь' }, jp: { cur: 'JPY', sym: '¥', ex: 3200000, del: 240000, port: 'Тояма' } },
  };
  const form = $('#calc-form'), priceEl = $('#c-price'), ccEl = $('#c-cc'), hpEl = $('#c-hp'), totalEl = $('#c-total');
  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const band = (list, v) => list.find((b) => v <= b[0]);
  let shown = 0, lastCalc = '';
  const setPrice = () => { const c = C.ctry[val('country')]; priceEl.value = int(c.ex); $('#c-cur').textContent = c.sym; };
  function calc() {
    const c = C.ctry[val('country')], age = val('age');
    const price = num(priceEl.value), cc = num(ccEl.value), hp = num(hpEl.value);
    const rate = C.rates[c.cur], eur = C.rates.EUR, vr = price * rate, ve = vr / eur;
    let duty;
    if (age === 'u3') { const b = band(C.under3, ve); duty = Math.max(ve * b[1] / 100, cc * b[2]) * eur; }
    else { const b = band(C.byCc, cc); duty = cc * (age === '3to5' ? b[1] : b[2]) * eur; }
    const high = hp > C.util.limit, util = high ? null : age === 'u3' ? C.util.u3 : C.util.o3;
    const rows = [
      ['Машина', `${int(price)} ${c.sym} × ${rate} ₽ + ${C.bank}% за перевод`, vr * (1 + C.bank / 100)],
      ['Пошлина', age === 'u3' ? 'процент от цены, не меньше ставки за см³' : 'по объёму двигателя', duty],
      ['Утильсбор', high ? `мощнее ${C.util.limit} л. с.: посчитает менеджер` : 'льготный, для себя', util],
      ['Таможенное оформление', 'сбор по стоимости', band(C.cf, vr)[1]],
      ['Доставка', `${c.port} → Владивосток → Новосибирск`, c.del],
      ['Брокер, СВХ, СБКТС, ЭПТС', 'документы для учёта', C.broker],
      ['Наша работа', 'после акта выдачи', C.fee],
    ];
    const total = rows.reduce((s, r) => s + (r[2] || 0), 0);
    $('#c-rows').innerHTML = rows.map(([t, s, v]) => `<div><dt>${t}<small>${esc(s)}</small></dt><dd>${v == null ? 'отдельно' : rub(v)}</dd></div>`).join('');
    const text = price ? rub(total) + (high ? ' +' : '') : '—';
    lastCalc = price ? `Расчёт: ${int(price)} ${c.sym}, ${cc} см³, ${hp} л. с. — ${text}` : '';
    if (window.gsap && !reduced && price && shown) {
      const o = { v: shown };
      gsap.to(o, { v: total, duration: 0.5, ease: 'power3.out', overwrite: true, onUpdate: () => { totalEl.textContent = rub(o.v); }, onComplete: () => { totalEl.textContent = text; } });
    } else totalEl.textContent = text;
    shown = price ? total : 0;
  }
  form.addEventListener('input', (e) => { if (e.target.name === 'country') setPrice(); calc(); });
  [priceEl, ccEl].forEach((el) => el.addEventListener('blur', () => { const n = num(el.value); el.value = n ? int(n) : ''; }));
  $('#c-send').addEventListener('click', () => { if (lastCalc) $('#l-car').value = lastCalc; });
  setPrice(); calc();

  /* ---------- трекер ---------- */
  const day = (off) => { const d = new Date(); d.setDate(d.getDate() + off); return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }); };
  function track(no) {
    const key = no.trim().toUpperCase().replace(/^TB/, 'ТБ').replace(/\s/g, '').replace(/^ТБ(?!-)/, 'ТБ-');
    const t = TRACK[key];
    if (!t) { $('#t-err').textContent = 'Такого договора нет. В демо работают ТБ-0412 и ТБ-0388.'; $('#ticket').hidden = true; return; }
    $('#t-err').textContent = '';
    $('#t-no').textContent = 'Договор № ' + key; $('#t-car').textContent = t.car;
    $('#t-st').textContent = `Этап ${t.now + 1} из 7: ${STAGES[t.now].toLowerCase()}`;
    $('#t-steps').innerHTML = STAGES.map((s, i) => `<li class="${i < t.now ? 'done' : i === t.now ? 'now' : ''}"><span>${s}. ${esc(t.notes[i])}</span><time>${day(t.days[i])}</time></li>`).join('');
    const tk = $('#ticket'); tk.hidden = false;
    if (window.gsap && !reduced && track.ready) gsap.from($$('#t-steps li'), { opacity: 0, y: 8, duration: 0.35, stagger: 0.04, ease: 'power2.out' });
  }
  $('#t-form').addEventListener('submit', (e) => { e.preventDefault(); track($('#t-in').value); });
  $('#t-try').addEventListener('click', () => { $('#t-in').value = 'ТБ-0412'; track('ТБ-0412'); });
  track('ТБ-0412'); track.ready = true; // карточка-пример видна сразу

  /* ---------- заявка: текст уходит в мессенджер ---------- */
  $('#l-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const to = (e.submitter && e.submitter.dataset.to) || 'wa', err = $('#l-err');
    const name = $('#l-name').value.trim(), tel = $('#l-tel').value.trim(), car = $('#l-car').value.trim();
    if (!name || num(tel).toString().length < 10) { err.textContent = 'Напишите имя и телефон, чтобы мы могли перезвонить.'; return; }
    if (!$('#l-ok').checked) { err.textContent = 'Отметьте согласие на обработку данных.'; return; }
    err.textContent = 'Это демо: сообщение откроется в мессенджере, но уйдёт на тестовый номер.';
    const msg = `Здравствуйте! Я ${name}, ${tel}. Ищу: ${car || 'машину, расскажу по телефону'}`;
    const url = to === 'tg' ? `https://t.me/${TG}` : `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
  });

  /* ---------- движение ---------- */
  if (!window.gsap || !window.ScrollTrigger || reduced) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const lenis = window.Lenis ? new Lenis({ lerp: 0.11 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -76 }); } }));
  }

  // первый экран: заголовок строками, фото раскрывается снизу вверх
  document.fonts.ready.then(() => {
    const h1 = new SplitText('.hero__h', { type: 'lines', mask: 'lines', linesClass: 'line' });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(h1.lines, { yPercent: 105, duration: 1.1, stagger: 0.07 })
      .from('.hero__ph', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut' }, 0.1)
      .from('.hero__lead, .hero__act', { opacity: 0, y: 14, duration: 0.8, stagger: 0.06 }, 0.45)
      .from('.hero__cap .stamp', { opacity: 0, scale: 0.95, rotate: -30, duration: 0.7, ease: 'back.out(2)' }, 0.9);

    // семейство 2: заголовки h2 строками из-под маски
    $$('.h2, .lead__h').forEach((h) => {
      const s = new SplitText(h, { type: 'lines', mask: 'lines' });
      gsap.from(s.lines, { yPercent: 100, duration: 0.9, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } });
    });
    ScrollTrigger.refresh();
  });

  // семейство 3: глубина — фото едут медленнее страницы
  $$('[data-depth]').forEach((el) => {
    const d = +el.dataset.depth, img = $('img', el);
    gsap.fromTo(img, { yPercent: -d * 50 }, { yPercent: d * 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  });
  // лоты появляются стопкой, первым — большой
  gsap.from('.lot', { opacity: 0, y: 28, duration: 0.8, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.lots', start: 'top 80%', once: true } });

  // семейство 1, ПИК: «32 дня» — кадры раскрываются из щели, счётчик дней по скроллу
  const route = $('#route');
  route.classList.add('is-film');
  const frames = $$('.frame', route), n = frames.length;
  const dayEl = $("#day");
  frames.forEach((f, i) => {
    gsap.set(f, { zIndex: i + 1, clipPath: i ? 'inset(49.5% 0% 49.5% 0%)' : 'inset(0% 0% 0% 0%)' });
    gsap.set($('.frame__cap', f), { opacity: i ? 0 : 1, y: i ? 24 : 0 });
  });
  const film = gsap.timeline({ defaults: { ease: 'none' } });
  frames.forEach((f, i) => {
    const img = $('img', f), cap = $('.frame__cap', f);
    film.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1 }, i);                           // медленный отъезд камеры в каждом кадре
    if (!i) return;
    film.to(f, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'power2.inOut' }, i - 0.25)  // щель → кадр
        .to($('.frame__cap', frames[i - 1]), { opacity: 0, y: -16, duration: 0.2 }, i - 0.25)
        .to(cap, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, i + 0.05);
  });
  film.to('#route-fill', { scaleX: 1, duration: n }, 0);
  const counter = { d: 1 };
  film.to(counter, { d: 32, duration: n - 0.6, onUpdate: () => { dayEl.textContent = Math.round(counter.d); } }, 0);
  ScrollTrigger.create({ trigger: route, start: 'top top', end: () => '+=' + innerHeight * (n - 0.5), pin: '.route__stage', scrub: 0.6, animation: film, anticipatePin: 1, invalidateOnRefresh: true });
})();
