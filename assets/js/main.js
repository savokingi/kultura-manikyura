/* ═══════════════════════════════════════════════════════════
   КУЛЬТУРА МАНИКЮРА — движок сцен и микро-анимаций
   Без внешних зависимостей: всё на нативных API.
   ═══════════════════════════════════════════════════════════ */
(() => {
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp  = (a, b, t) => a + (b - a) * t;

const motionQ  = matchMedia('(prefers-reduced-motion: reduce)');
const coarseQ  = matchMedia('(hover: none), (pointer: coarse)');
let   reduced  = motionQ.matches;
motionQ.addEventListener('change', e => { reduced = e.matches; });

/* ═══════════ ДАННЫЕ (реальные, из журнала записи студии) ═══════════ */

const SERVICES = [
  { id:'man', name:'Маникюр', items:[
    { n:'Маникюр гигиена',                 p:1200, from:true, d:'40 мин' },
    { n:'Маникюр гигиена + покрытие лак',  p:1300, from:true, d:'45 мин' },
    { n:'Маникюр с покрытием гель-лак',    p:1600, from:true, d:'1 ч 40 мин', tag:'хит' },
    { n:'Маникюр мужской',                 p:1500, from:true, d:'40 мин' },
    { n:'Маникюр френч',                   p:2500, from:true, d:'2 ч 15 мин' },
    { n:'Экспресс-маникюр + база',         p:3000, from:false, d:'1 час' },
    { n:'Японский маникюр',                p:3200, from:false, d:'1 ч 15 мин' },
    { n:'Снятие покрытия',                 p:600,  from:false, d:'15 мин' },
    { n:'Ремонт ногтя',                    p:200,  from:false, d:'10 мин' },
  ]},
  { id:'ext', name:'Наращивание', items:[
    { n:'Наращивание ногтей',                     p:4000, from:true, d:'2 ч 30 мин' },
    { n:'Наращивание, френч выкладной',           p:6000, from:true, d:'2 ч 30 мин' },
    { n:'Коррекция ногтей',                       p:2200, from:true, d:'1 ч 40 мин' },
    { n:'Коррекция длинных / нарощенных',         p:2500, from:true, d:'2 часа' },
  ]},
  { id:'des', name:'Дизайн', items:[
    { n:'Дизайн ногтей',      p:200, from:true, d:'15 мин' },
    { n:'Дизайн «Градиент»',  p:300, from:true, d:'20 мин' },
  ]},
  { id:'ped', name:'Педикюр', items:[
    { n:'Обработка пальчиков без покрытия',  p:1200, from:true, d:'40 мин' },
    { n:'Пальчики + покрытие гель-лак',      p:2200, from:true, d:'1 час' },
    { n:'Педикюр SMART, гигиена',            p:2600, from:true, d:'40 мин', tag:'хит' },
    { n:'Педикюр SMART + гель-лак',          p:2600, from:true, d:'1 ч 30 мин' },
    { n:'Мужской педикюр',                   p:3000, from:true, d:'1 ч 30 мин' },
    { n:'Френч педикюр',                     p:4000, from:false, d:'2 часа' },
  ]},
  { id:'pod', name:'Подология', items:[
    { n:'Титановая нить — коррекция вросшего ногтя', p:2800, from:false, d:'40 мин', tag:'медицина' },
    { n:'Протезирование ногтевой пластины',          p:2000, from:false, d:'15 мин', tag:'медицина' },
    { n:'Стержневая мозоль',                         p:500,  from:false, d:'25 мин' },
  ]},
];

/* Отзывы — сжатые выдержки из реальных отзывов на Яндекс.Картах и Dikidi */
const REVIEWS = [
  { t:'Приводил дочку 10 лет впервые — остались в полном восторге. Мастер нашла подход сразу: спокойно всё объяснила, дала выбрать цвет, а на одном ноготке нарисовали смешного котика в подарок.', n:'Влад', s:'Яндекс' },
  { t:'Вообще не любитель писать, но скажу: Оксана внимательна уже на встрече — куда повесить, где бахилы, куда идти. Я даже растерялась от заботы прямо у входа.', n:'Валерия', s:'Яндекс' },
  { t:'Хотела коричневую кошку. Мне нравится. Уютный маникюр получился. Девочки, спасибо, у вас так спокойно — я прям отдохнула.', n:'София', s:'Яндекс' },
  { t:'Нравится система напоминаний о записи, всегда предлагают чай или кофе. Чисто, уютно, удобные кресла.', n:'К.', s:'Яндекс' },
  { t:'Хожу сюда четыре года, на маникюр и педикюр. Покрытие держится отлично без сколов, инструменты стерильные, атмосфера уютная.', n:'Ольга', s:'Dikidi' },
  { t:'Основное преимущество — вся работа идёт очень быстро. Покрытие базой заняло 40 минут, а педикюр под ключ — 45.', n:'Надежда', s:'Яндекс' },
  { t:'Валерия — внимательный и очень ответственный мастер. Всегда пойдёт навстречу с переносом времени. Хожу в этот салон третий год.', n:'Анастасия', s:'Dikidi' },
  { t:'Александра — опытный специалист. Педикюр всегда аккуратный, покрытие остаётся на месте до следующего визита.', n:'Анастасия', s:'Dikidi' },
  { t:'Нравится неограниченное наличие цветов гель-лака. Приветливые администраторы, скидки на повторный визит.', n:'Виктория', s:'Яндекс' },
  { t:'Все инструменты стерильные, выбор цветов лака поражает. Мастер учла мои предложения и пожелания.', n:'Саша', s:'Яндекс' },
  { t:'Ходила на экспресс-маникюр к Марине: сэкономила время и деньги, сделали всё быстро и профессионально.', n:'Пуэр', s:'Яндекс' },
  { t:'Много мастеров, чистое светлое помещение, всегда вежливые и отзывчивые сотрудники.', n:'Ирина', s:'Яндекс' },
];

const PODO_FAQ = [
  { q:'Вросший ноготь', a:'Самая частая причина обращения. Убираем врастание, ставим титановую нить или скобу — она мягко разворачивает пластину и снимает давление на валик. Боль уходит в тот же визит, полное исправление формы занимает несколько месяцев ношения системы. Коррекция титановой нитью — 2 800 ₽.' },
  { q:'Мозоли и натоптыши', a:'Стержневая мозоль — не «огрубевшая кожа», а стержень, уходящий вглубь. Высверливаем аппаратом, обрабатываем ложе. Обычно нужно 1–3 визита с интервалом. Стержневая мозоль — 500 ₽ за единицу.' },
  { q:'После грибка: пластина деформирована', a:'Лечение грибка — зона дерматолога, мы не назначаем препараты. Наша часть — аппаратная зачистка поражённой пластины, чтобы лекарство доходило до ногтевого ложа, и протезирование, если ногтя почти не осталось. Протезирование — 2 000 ₽.' },
  { q:'Как подготовиться к консультации', a:'Никак. Не надо ничего срезать, отмачивать, красить или «приводить в порядок» перед визитом — наоборот, так мы увидим реальную картину. Снимите лак, если он есть, и приходите. Всё остальное — наша работа.' },
  { q:'Будет ли больно?', a:'Работаем аппаратом, без скальпеля и без «выдирания». Ощущения — вибрация и тепло. Если сейчас больно из-за воспаления, скажите сразу: подберём режим и темп. Мы никуда не торопимся.' },
];

const FAQ = [
  { q:'Долго ли ждать свободное окно?', a:'Обычно записываемся на ближайшие дни, а иногда получается и в день обращения. Быстрее всего — написать в WhatsApp: подскажем, у кого из мастеров ближайшее окно под вашу услугу.' },
  { q:'Можно прийти с ребёнком?', a:'Да, детский маникюр — отдельный формат. Мастер объясняет, что будет делать, даёт выбрать цвет и не торопит. Ребёнок может прийти и просто как компания — есть где посидеть, чай и телевизор.' },
  { q:'Можно с собакой или кошкой?', a:'Можно. Мы pet-friendly и относимся к этому серьёзно, а не «ну ладно». Питомец с вами — значит, вам спокойнее.' },
  { q:'Что если я боюсь идти к подологу?', a:'Это самая нормальная реакция на свете. Начните с консультации: мы посмотрим, объясним, что происходит, и составим план. Никаких оценок вашей внешности, никакого «как вы это запустили». Приходите.' },
  { q:'Как у вас со стерильностью?', a:'Трёхступенчатая обработка инструмента: дезинфекция, ультразвуковая мойка, автоклав. Расходники — одноразовые: пилки, файлы, колпачки. Стерилизатор стоит в зале на виду, а не в подсобке.' },
  { q:'Сколько держится покрытие?', a:'Гель-лак — обычно 3–4 недели. Если скол случился в первые дни не по механической причине — приходите, поправим. Об этом честно договариваемся на месте.' },
  { q:'Как оплатить?', a:'Наличные, банковская карта, QR-код, СБП, перевод. Для юрлиц — банковский перевод. Есть накопительные бонусы и скидка на повторный визит.' },
  { q:'У вас есть доступ для колясок?', a:'Нет. Студия на 2 этаже, подъём по лестнице, лифта нет. Мы указываем это честно, чтобы вы не приехали зря. Если нужна помощь на лестнице — позвоните заранее, встретим.' },
];

const WORKS = [
  { c:'nude',   ph:'ph--w1' }, { c:'min', ph:'ph--w2' }, { c:'nude', ph:'ph--w3' },
  { c:'design', ph:'ph--w9' }, { c:'french', ph:'ph--w2' }, { c:'min', ph:'ph--w4' },
  { c:'design', ph:'ph--w5' }, { c:'nude', ph:'ph--w6' }, { c:'min',  ph:'ph--w7' },
  { c:'design', ph:'ph--w8' }, { c:'french', ph:'ph--w1' }, { c:'nude', ph:'ph--w3' },
];
const WORK_FILTERS = [
  { id:'all', n:'Все' }, { id:'nude', n:'Нюд' }, { id:'min', n:'Минимализм' },
  { id:'design', n:'Дизайн' }, { id:'french', n:'Френч' },
];

/* ═══════════ 1 · ПРЕЛОАДЕР ═══════════ */
(function preloader(){
  const pre  = $('#preloader');
  const word = $('#preloaderWord');
  if (!pre) return;

  'КУЛЬТУРА МАНИКЮРА'.split('').forEach((ch, i) => {
    const el = document.createElement('i');
    el.style.setProperty('--i', i);
    if (ch === ' ') { el.className = 'sp'; } else { el.textContent = ch; }
    word.appendChild(el);
  });

  // длина каждого штриха для stroke-dashoffset
  $$('.bottle__lines path', pre).forEach((p, i) => {
    const len = Math.ceil(p.getTotalLength());
    p.style.setProperty('--len', len);
    p.style.setProperty('--d', (i * 0.11) + 's');
  });

  const finish = () => {
    document.body.classList.add('preload-out');
    setTimeout(() => {
      document.body.classList.remove('is-loading');
      document.body.classList.add('preload-done');
      document.dispatchEvent(new Event('site:ready'));
    }, 1050);
  };

  const wait = reduced ? 240 : 2100;
  if (document.readyState === 'complete') setTimeout(finish, wait);
  else window.addEventListener('load', () => setTimeout(finish, wait), { once:true });
  // страховка: не держать пользователя дольше 4.5 с
  setTimeout(() => { if (document.body.classList.contains('is-loading')) finish(); }, 4500);
})();

/* ═══════════ 2 · ПЛАВНЫЙ СКРОЛЛ С ИНЕРЦИЕЙ ═══════════ */
(function smoothScroll(){
  if (reduced || coarseQ.matches) return;

  let target  = window.scrollY;
  let current = window.scrollY;
  let hijack  = false;
  let raf     = null;

  const maxY = () => document.documentElement.scrollHeight - window.innerHeight;

  const tick = () => {
    current = lerp(current, target, 0.12);
    if (Math.abs(target - current) < 0.4) { current = target; hijack = false; }
    window.scrollTo(0, current);
    raf = hijack ? requestAnimationFrame(tick) : null;
  };

  window.addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented) return;
    // не перехватываем колесо над горизонтальными и внутренними скроллами
    if (e.target.closest && e.target.closest('.team__rail, .svc__chips, .lightbox')) return;
    if (document.body.classList.contains('menu-open')) return;

    e.preventDefault();
    if (!hijack) { current = window.scrollY; hijack = true; }
    target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 22 : 1), 0, maxY());
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive:false });

  // ресинхронизация, если позицию сменили не колесом
  window.addEventListener('scroll', () => {
    if (!hijack) { target = current = window.scrollY; }
  }, { passive:true });
})();

/* ═══════════ 3 · КАСТОМНЫЙ КУРСОР ═══════════ */
(function cursor(){
  if (reduced || coarseQ.matches) return;
  const el = $('#cursor'), label = $('#cursorLabel');
  if (!el) return;

  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, on = false;

  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!on) { on = true; cx = mx; cy = my; el.classList.add('is-on'); }
  }, { passive:true });
  addEventListener('mouseleave', () => { el.classList.remove('is-on'); on = false; });

  (function loop(){
    cx = lerp(cx, mx, 0.19); cy = lerp(cy, my, 0.19);
    el.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(loop);
  })();

  const OPEN = 'a,button,[data-cursor],.work,.mcard,.ba';
  document.addEventListener('mouseover', e => {
    const t = e.target.closest && e.target.closest(OPEN);
    if (!t) return;
    const txt = t.dataset.cursor || t.closest('[data-cursor]')?.dataset.cursor;
    if (txt) { label.textContent = txt; el.classList.add('is-open'); }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest && e.target.closest(OPEN)) el.classList.remove('is-open');
  });
})();

/* ═══════════ 4 · МАГНИТНЫЕ КНОПКИ ═══════════ */
(function magnetic(){
  if (reduced || coarseQ.matches) return;
  const R = 60;
  $$('.magnetic').forEach(btn => {
    let rafId = null, tx = 0, ty = 0, x = 0, y = 0;
    const run = () => {
      x = lerp(x, tx, 0.18); y = lerp(y, ty, 0.18);
      btn.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      if (Math.abs(x - tx) > 0.1 || Math.abs(y - ty) > 0.1) rafId = requestAnimationFrame(run);
      else { btn.style.transform = `translate3d(${tx}px,${ty}px,0)`; rafId = null; }
    };
    const kick = () => { if (!rafId) rafId = requestAnimationFrame(run); };

    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      tx = clamp((e.clientX - (r.left + r.width / 2)) * 0.32, -R, R);
      ty = clamp((e.clientY - (r.top + r.height / 2)) * 0.4, -R, R);
      kick();
    });
    btn.addEventListener('mouseleave', () => { tx = 0; ty = 0; kick(); });
  });
})();

/* ═══════════ 5 · REVEAL + ПОБУКВЕННЫЕ ЗАГОЛОВКИ ═══════════ */
(function reveals(){
  $$('.reveal[data-delay]').forEach(el => el.style.setProperty('--rd', el.dataset.delay + 'ms'));

  $$('[data-split]').forEach(el => {
    const txt = el.textContent;
    el.textContent = '';
    txt.split('').forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', i);
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { threshold:0.12, rootMargin:'0px 0px -8% 0px' });

  $$('.reveal, [data-split], .stars').forEach(el => io.observe(el));
})();

/* ═══════════ 6 · ШАПКА, МЕНЮ, ПРОГРЕСС ═══════════ */
(function chrome(){
  const hdr = $('#hdr'), bar = $('#scrollBar'), burger = $('#burger'), nav = $('#nav');

  $$('#nav a').forEach((a, i) => a.style.setProperty('--i', i));

  const onScroll = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-stuck', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.height = (max > 0 ? (y / max) * 100 : 0) + 'vh';
  };
  addEventListener('scroll', onScroll, { passive:true });
  addEventListener('resize', onScroll);
  onScroll();

  const close = () => {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger?.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  nav?.addEventListener('click', e => { if (e.target.tagName === 'A') close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ═══════════ 7 · СТАТУС «ОТКРЫТО / ЗАКРЫТО» (Владивосток, UTC+10) ═══════════ */
(function openStatus(){
  const OPEN_H = 10, CLOSE_H = 20;

  // время студии, а не посетителя
  let fmtVld;
  try {
    fmtVld = new Intl.DateTimeFormat('ru-RU', {
      timeZone:'Asia/Vladivostok', hour:'2-digit', minute:'2-digit', hour12:false,
    });
  } catch { fmtVld = null; }

  const vldHM = () => {
    if (fmtVld) {
      const [h, m] = fmtVld.format(new Date()).split(':').map(Number);
      return [h % 24, m];
    }
    const now = new Date();
    const t = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 10 * 3600000);
    return [t.getHours(), t.getMinutes()];
  };

  const paint = () => {
    const [h, m] = vldHM();
    const isOpen = h >= OPEN_H && h < CLOSE_H;

    let text;
    if (isOpen) {
      const left = (CLOSE_H - h - 1) * 60 + (60 - m);
      text = left <= 60 ? `Открыто ещё ${left} мин` : `Открыто до 20:00`;
    } else {
      text = h < OPEN_H ? 'Откроемся в 10:00' : 'Закрыто · откроемся в 10:00';
    }

    [['#statusDot', '#statusText'], ['#statusDot2', '#statusText2']].forEach(([d, s]) => {
      const dot = $(d), span = $(s);
      if (!dot) return;
      dot.classList.toggle('is-open', isOpen);
      dot.classList.toggle('is-closed', !isOpen);
      span.textContent = text;
    });

    const short = $('#statusShort');
    if (short) short.textContent = isOpen ? 'Открыто' : '10–20';
    $('#statusPill')?.setAttribute('aria-label', text + '. Записаться');
  };
  paint();
  setInterval(paint, 60000);

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();

/* ═══════════ 8 · «МЕДУЗА» — мягкие световые пятна на canvas ═══════════ */
(function jellyfish(){
  if (reduced) return;

  const PRESETS = {
    jellyHero: { blobs:5, alpha:0.30, blur:34, speed:1,    palette:[[225,122,93],[44,54,84],[227,183,172],[201,168,118],[169,183,156]] },
    jellyCell: { blobs:4, alpha:0.85, blur:20, speed:0.75, palette:[[227,183,172],[110,140,230],[225,122,93],[80,90,190]] },
    jellyPodo: { blobs:4, alpha:0.20, blur:40, speed:0.42, palette:[[60,78,140],[44,54,84],[225,122,93],[70,86,150]] },
  };

  Object.entries(PRESETS).forEach(([id, cfg]) => {
    const cv = document.getElementById(id);
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha:true });
    if (!ctx) return;

    cv.style.filter = `blur(${cfg.blur}px)`;
    cv.style.opacity = cv.style.opacity || '';

    const SCALE = 0.09;                        // рисуем в очень низком разрешении
    let W = 1, H = 1, visible = false, t = Math.random() * 1000;

    const blobs = Array.from({ length: cfg.blobs }, (_, i) => ({
      c: cfg.palette[i % cfg.palette.length],
      ax: 0.16 + Math.random() * 0.3,  ay: 0.14 + Math.random() * 0.26,
      fx: 0.00013 + Math.random() * 0.00021,
      fy: 0.00011 + Math.random() * 0.00019,
      px: Math.random() * 6.28, py: Math.random() * 6.28,
      ox: 0.22 + Math.random() * 0.56, oy: 0.2 + Math.random() * 0.6,
      r:  0.34 + Math.random() * 0.4,
    }));

    const size = () => {
      const r = cv.getBoundingClientRect();
      W = cv.width  = Math.max(2, Math.round(r.width  * SCALE));
      H = cv.height = Math.max(2, Math.round(r.height * SCALE));
    };
    size();
    addEventListener('resize', size);

    new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold:0 }).observe(cv);

    let last = 0;
    (function frame(now){
      requestAnimationFrame(frame);
      if (!visible || now - last < 42) return;         // ~24 fps, дёшево
      last = now;
      t += 16 * cfg.speed;

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      const R = Math.max(W, H);

      blobs.forEach(b => {
        const x = (b.ox + Math.sin(t * b.fx + b.px) * b.ax) * W;
        const y = (b.oy + Math.cos(t * b.fy + b.py) * b.ay) * H;
        const rr = b.r * R;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0,   `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${cfg.alpha})`);
        g.addColorStop(0.55,`rgba(${b.c[0]},${b.c[1]},${b.c[2]},${cfg.alpha * 0.3})`);
        g.addColorStop(1,   `rgba(${b.c[0]},${b.c[1]},${b.c[2]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fill();
      });
    })(0);
  });
})();

/* ═══════════ 9 · ВЕРТИКАЛЬНАЯ ЛЕНТА КАДРОВ В HERO ═══════════ */
(function heroMarquee(){
  const inner = $('#marqueeInner'), wrap = $('#heroTrack');
  if (!inner || reduced) return;

  // дублируем содержимое для бесшовной петли
  inner.innerHTML += inner.innerHTML;
  $$('.shot', inner).forEach(s => s.setAttribute('aria-hidden', 'true'));

  let pos = 0, boost = 0, horiz = innerWidth <= 1080;
  addEventListener('resize', () => { horiz = innerWidth <= 1080; pos = 0; });

  wrap?.addEventListener('mousemove', () => { boost = 2.2; });
  wrap?.addEventListener('mouseleave', () => { boost = 0; });

  (function step(){
    requestAnimationFrame(step);
    const half = (horiz ? inner.scrollWidth : inner.scrollHeight) / 2;
    if (!half) return;
    boost = lerp(boost, 0, 0.02);
    pos -= 0.42 + boost;
    if (-pos >= half) pos += half;
    inner.style.transform = horiz ? `translate3d(${pos}px,0,0)` : `translate3d(0,${pos}px,0)`;
  })();
})();

/* ═══════════ 10 · ФИЛОСОФИЯ — подсветка слов по скроллу ═══════════ */
(function quoteHighlight(){
  const q = $('[data-highlight]');
  if (!q) return;

  // оборачиваем каждое слово, не ломая <mark>
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = part;
          frag.appendChild(s);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(q);

  const words = $$('.w', q);
  const marks = $$('mark', q);
  if (reduced) { words.forEach(w => w.classList.add('on')); marks.forEach(m => m.classList.add('lit')); return; }

  const onScroll = () => {
    const r = q.getBoundingClientRect();
    // прогресс: от момента, когда блок на 82% экрана, до 28%
    const p = clamp((innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.34), 0, 1);
    const upto = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < upto));
    marks.forEach(m => {
      const first = m.querySelector('.w');
      m.classList.toggle('lit', !!first && first.classList.contains('on'));
    });
  };
  addEventListener('scroll', onScroll, { passive:true });
  addEventListener('resize', onScroll);
  onScroll();
})();

/* ═══════════ 11 · СЧЁТЧИКИ ═══════════ */
function countUp(el, to, decimals = 0, dur = 1400){
  if (reduced) { el.textContent = to.toFixed(decimals).replace('.', ','); return; }
  const t0 = performance.now();
  const run = now => {
    const p = clamp((now - t0) / dur, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = (to * e).toFixed(decimals).replace('.', ',');
    if (p < 1) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
}
(function facts(){
  const io = new IntersectionObserver(es => {
    es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      countUp(el, parseFloat(el.dataset.count), parseInt(el.dataset.decimals || 0, 10));
      io.unobserve(el);
    });
  }, { threshold:0.6 });
  $$('[data-count]').forEach(el => io.observe(el));
})();

/* ═══════════ 12 · ЗВЁЗДЫ РЕЙТИНГА ═══════════ */
(function stars(){
  const row = $('#starsRow');
  if (!row) return;
  const value = 4.5;
  for (let i = 0; i < 5; i++){
    const s = document.createElement('span');
    s.className = 'star';
    s.style.setProperty('--i', i);
    s.style.setProperty('--f', clamp(value - i, 0, 1));
    row.appendChild(s);
  }
})();

/* ═══════════ 13 · ТРИ НАПРАВЛЕНИЯ — табы с морфингом фона ═══════════ */
(function directions(){
  const sec = $('#directions');
  if (!sec) return;
  const tabs   = $$('.dtab', sec);
  const panels = $$('.dpanel', sec);
  const THEMES = ['ivory', 'graphite', 'indigo'];

  const show = idx => {
    tabs.forEach((t, i) => {
      t.classList.toggle('is-active', i === idx);
      t.setAttribute('aria-selected', String(i === idx));
    });
    panels.forEach((p, i) => {
      p.hidden = i !== idx;
      p.classList.toggle('is-active', i === idx);
    });
    sec.dataset.theme = THEMES[idx];
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('mouseenter', () => { if (innerWidth > 900) show(i); });
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[n].focus(); show(n);
    });
  });
  show(0);
})();

/* ═══════════ 14 · КОНСТРУКТОР УСЛУГ ═══════════ */
(function servicesUI(){
  const chipsBox = $('#svcChips'), list = $('#svcList');
  if (!chipsBox || !list) return;

  SERVICES.forEach((cat, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === 0 ? ' is-active' : '');
    b.type = 'button'; b.role = 'tab';
    b.dataset.cursor = 'показать';
    b.setAttribute('aria-selected', String(i === 0));
    b.innerHTML = `<span>${cat.name}</span><span class="chip__c">${cat.items.length}</span>`;
    b.addEventListener('click', () => select(i));
    chipsBox.appendChild(b);
  });

  const fmt = n => n.toLocaleString('ru-RU');

  function select(idx){
    $$('.chip', chipsBox).forEach((c, i) => {
      c.classList.toggle('is-active', i === idx);
      c.setAttribute('aria-selected', String(i === idx));
    });
    render(SERVICES[idx].items);
  }

  function render(items){
    list.innerHTML = '';
    items.forEach((it, i) => {
      const card = document.createElement('article');
      card.className = 'scard';
      card.style.setProperty('--i', i);
      card.innerHTML = `
        ${it.tag ? `<span class="scard__tag">${it.tag}</span>` : ''}
        <h3 class="scard__name">${it.n}</h3>
        <div class="scard__row">
          <span class="scard__price">${it.from ? '<small>от</small>' : ''}<b class="js-price">0</b> ₽</span>
          <span class="scard__dur">${it.d}</span>
        </div>`;
      list.appendChild(card);

      const num = $('.js-price', card);
      const delay = reduced ? 0 : 160 + i * 48;
      setTimeout(() => {
        if (reduced) { num.textContent = fmt(it.p); return; }
        const t0 = performance.now(), dur = 800;
        const run = now => {
          const p = clamp((now - t0) / dur, 0, 1);
          const e = 1 - Math.pow(1 - p, 3);
          num.textContent = fmt(Math.round(it.p * e / 10) * 10);
          if (p < 1) requestAnimationFrame(run); else num.textContent = fmt(it.p);
        };
        requestAnimationFrame(run);
      }, delay);
    });
  }

  render(SERVICES[0].items);
})();

/* ═══════════ 15 · МАСТЕРА: перетаскивание + tilt ═══════════ */
(function team(){
  const rail = $('#teamRail');
  if (!rail) return;

  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;              // тач и так скроллит
    down = true; moved = 0;
    sx = e.clientX; sl = rail.scrollLeft;
    rail.classList.add('is-drag');
    rail.setPointerCapture(e.pointerId);
  });
  rail.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    moved = Math.max(moved, Math.abs(dx));
    rail.scrollLeft = sl - dx;
  });
  const up = e => {
    if (!down) return;
    down = false; rail.classList.remove('is-drag');
    try { rail.releasePointerCapture(e.pointerId); } catch {}
  };
  rail.addEventListener('pointerup', up);
  rail.addEventListener('pointercancel', up);
  rail.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);

  // колесо мыши по вертикали двигает ленту вбок, пока она не упёрлась
  rail.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const atStart = rail.scrollLeft <= 0 && d < 0;
    const atEnd   = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1 && d > 0;
    if (atStart || atEnd) return;
    e.preventDefault();
    rail.scrollLeft += d;
  }, { passive:false });

  if (reduced || coarseQ.matches) return;
  $$('.tilt', rail).forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width  - 0.5;
      const py = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform =
        `perspective(900px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translateZ(6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();

/* ═══════════ 16 · ПАРАЛЛАКС В «АТМОСФЕРЕ» ═══════════ */
(function parallax(){
  if (reduced) return;
  const cells = $$('[data-par]');
  if (!cells.length) return;

  let ticking = false;
  const run = () => {
    ticking = false;
    const vh = innerHeight;
    cells.forEach(c => {
      const r = c.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const rel = (r.top + r.height / 2 - vh / 2) / vh;    // -1 … 1
      c.style.transform = `translate3d(0,${(rel * parseFloat(c.dataset.par) * 100).toFixed(1)}px,0)`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive:true });
  addEventListener('resize', run);
  run();
})();

/* ═══════════ 17 · ПОРТФОЛИО: FLIP-фильтр + лайтбокс ═══════════ */
(function works(){
  const grid = $('#worksGrid'), filterBox = $('#worksFilter');
  if (!grid || !filterBox) return;

  WORK_FILTERS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fbtn' + (i === 0 ? ' is-active' : '');
    b.textContent = f.n;
    b.dataset.f = f.id;
    b.dataset.cursor = 'фильтр';
    filterBox.appendChild(b);
  });

  WORKS.forEach((w, i) => {
    const d = document.createElement('figure');
    d.className = `work ph ${w.ph}`;
    d.dataset.c = w.c;
    d.dataset.cursor = 'смотреть';
    d.tabIndex = 0;
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', `Работа ${i + 1}`);
    grid.appendChild(d);
  });

  const items = $$('.work', grid);

  filterBox.addEventListener('click', e => {
    const btn = e.target.closest('.fbtn');
    if (!btn) return;
    $$('.fbtn', filterBox).forEach(b => b.classList.toggle('is-active', b === btn));
    apply(btn.dataset.f);
  });

  function apply(f){
    // FLIP: First
    const first = new Map();
    items.forEach(el => { if (el.style.display !== 'none') first.set(el, el.getBoundingClientRect()); });

    // Last
    items.forEach(el => {
      el.style.display = (f === 'all' || el.dataset.c === f) ? '' : 'none';
    });
    if (reduced) return;

    // Invert + Play
    items.forEach(el => {
      if (el.style.display === 'none') return;
      const last = el.getBoundingClientRect();
      const prev = first.get(el);
      if (!prev) {                                        // новый в потоке — мягко появляется
        el.animate([{ opacity:0, transform:'scale(.9)' }, { opacity:1, transform:'none' }],
                   { duration:420, easing:'cubic-bezier(.16,1,.3,1)' });
        return;
      }
      const dx = prev.left - last.left, dy = prev.top - last.top;
      if (!dx && !dy) return;
      el.animate([{ transform:`translate(${dx}px,${dy}px)` }, { transform:'none' }],
                 { duration:520, easing:'cubic-bezier(.22,.61,.36,1)' });
    });
  }

  /* лайтбокс с zoom-in из точки клика */
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = `<div class="lightbox__img ph"></div><button class="lightbox__close" aria-label="Закрыть">✕</button>`;
  document.body.appendChild(box);
  const img = $('.lightbox__img', box);

  const open = el => {
    img.className = 'lightbox__img ph ' + [...el.classList].find(c => c.startsWith('ph--'));
    box.classList.add('is-on');
    if (!reduced){
      const r = el.getBoundingClientRect(), t = img.getBoundingClientRect();
      img.animate([
        { transform:`translate(${r.left + r.width/2 - (t.left + t.width/2)}px,${r.top + r.height/2 - (t.top + t.height/2)}px) scale(${r.width / t.width})`, opacity:.4 },
        { transform:'none', opacity:1 }
      ], { duration:520, easing:'cubic-bezier(.16,1,.3,1)' });
    }
  };
  const close = () => box.classList.remove('is-on');

  grid.addEventListener('click', e => { const w = e.target.closest('.work'); if (w) open(w); });
  grid.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const w = e.target.closest('.work'); if (w) { e.preventDefault(); open(w); }
  });
  box.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();

/* ═══════════ 18 · СЛАЙДЕР ДО / ПОСЛЕ ═══════════ */
(function beforeAfter(){
  const ba = $('#ba'), before = $('#baBefore'), handle = $('#baHandle');
  if (!ba) return;

  let pct = 50;
  const set = p => {
    pct = clamp(p, 2, 98);
    before.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = pct + '%';
    handle.setAttribute('aria-valuenow', Math.round(pct));
  };
  set(50);

  const fromEvent = e => {
    const r = ba.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };

  let dragging = false;
  ba.addEventListener('pointerdown', e => {
    dragging = true; ba.setPointerCapture(e.pointerId); fromEvent(e);
  });
  ba.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  const stop = e => {
    dragging = false;
    try { ba.releasePointerCapture(e.pointerId); } catch {}
  };
  ba.addEventListener('pointerup', stop);
  ba.addEventListener('pointercancel', stop);

  handle.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 3;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); set(pct - step); }
    if (e.key === 'ArrowRight') { e.preventDefault(); set(pct + step); }
  });
})();

/* ═══════════ 19 · АККОРДЕОНЫ ═══════════ */
function buildAccordion(box, data){
  if (!box) return;
  data.forEach((it, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'acc';
    const qid = `${box.id}-q${i}`, aid = `${box.id}-a${i}`;
    wrap.innerHTML = `
      <button class="acc__q" id="${qid}" aria-expanded="false" aria-controls="${aid}">
        <span>${it.q}</span><span class="acc__sign" aria-hidden="true"></span>
      </button>
      <div class="acc__a" id="${aid}" role="region" aria-labelledby="${qid}"><div><p>${it.a}</p></div></div>`;
    box.appendChild(wrap);

    $('.acc__q', wrap).addEventListener('click', () => {
      const open = !wrap.classList.contains('is-open');
      $$('.acc', box).forEach(o => {
        o.classList.remove('is-open');
        $('.acc__q', o).setAttribute('aria-expanded', 'false');
      });
      if (open) {
        wrap.classList.add('is-open');
        $('.acc__q', wrap).setAttribute('aria-expanded', 'true');
      }
    });
  });
}
buildAccordion($('#podoAcc'), PODO_FAQ);
buildAccordion($('#faqList'), FAQ);

/* ═══════════ 20 · ОТЗЫВЫ: две встречные ленты ═══════════ */
(function reviewsMarquee(){
  const up = $('#revUp'), down = $('#revDown');
  if (!up) return;

  const card = r => `
    <article class="rev">
      <p class="rev__txt">${r.t}</p>
      <div class="rev__meta">
        <span class="rev__av">${r.n.charAt(0)}</span>
        <span class="rev__name">${r.n}</span>
        <span class="rev__src">${r.s}</span>
      </div>
    </article>`;

  const half = Math.ceil(REVIEWS.length / 2);
  const a = REVIEWS.slice(0, half), b = REVIEWS.slice(half);

  up.innerHTML   = (a.map(card).join('')).repeat(2);
  if (down) down.innerHTML = (b.map(card).join('')).repeat(2);

  if (reduced) return;

  const cols = [{ el:up, dir:-1, pos:0, paused:false }, { el:down, dir:1, pos:0, paused:false }].filter(c => c.el);

  cols.forEach(c => {
    const parent = c.el.parentElement;
    parent.addEventListener('mouseenter', () => { c.paused = true; });
    parent.addEventListener('mouseleave', () => { c.paused = false; });
  });

  (function step(){
    requestAnimationFrame(step);
    cols.forEach(c => {
      const h = c.el.scrollHeight / 2;
      if (!h) return;
      if (c.dir < 0 && c.pos === 0) c.pos = 0;
      if (c.dir > 0 && c.pos === 0) c.pos = -h;
      if (!c.paused) c.pos += 0.33 * c.dir;
      if (c.pos <= -h) c.pos += h;
      if (c.pos >= 0)  c.pos -= h;
      c.el.style.transform = `translate3d(0,${c.pos.toFixed(2)}px,0)`;
    });
  })();
})();

/* ═══════════ 21 · Плавный переход по якорям с учётом шапки ═══════════ */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const target = document.querySelector(id);
  if (!target) return;
  e.preventDefault();
  const top = target.getBoundingClientRect().top + window.scrollY - 74;
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
});

})();
