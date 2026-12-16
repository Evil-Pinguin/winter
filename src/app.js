/* ============================================================
   ЗИМНИЕ ЗАБАВЫ — движок интерактивной игры-презентации.
   Один файл, без внешних запросов. Работает офлайн.
   IMG и VOICE подставляет src/build.py (data:URI).
   ============================================================ */
(function () {
  'use strict';

  const BUILD_MARK = '{{VERSION}}';

  /* ---------- Данные темы ---------- */
  const NAMES = {
    sled: 'Санки.', snowman: 'Снеговик.', snowball: 'Снежок.', snow: 'Снег.',
    carrot: 'Морковка.', hat: 'Шапка.', hill: 'Горка.', car: 'Машинка.',
    sand: 'Песок.', child: 'Ребёнок.', eyes: 'Глаза.', buttons: 'Пуговицы.',
    icecream: 'Мороженое.', sun: 'Солнце.', tulip: 'Тюльпан.',
    umbrella: 'Зонт.', chick: 'Птенец.',
    sceneSledding: 'Катается на санках.', sceneBuild: 'Лепит снеговика.',
    sceneSnowballs: 'Играет в снежки.', sceneHill: 'Снеговик на горке.',
    sceneChildSled: 'Ребёнок на санках.'
  };
  const LABELS = {
    sled: 'Санки', snowman: 'Снеговик', snowball: 'Снежок', snow: 'Снег',
    carrot: 'Морковка', hat: 'Шапка', hill: 'Горка', car: 'Машинка',
    sand: 'Песок', child: 'Ребёнок', eyes: 'Глаза', buttons: 'Пуговицы',
    icecream: 'Мороженое', sun: 'Солнце', tulip: 'Тюльпан',
    umbrella: 'Зонт', chick: 'Птенец',
    sceneSledding: 'Катается', sceneBuild: 'Лепит', sceneSnowballs: 'Играет',
    sceneHill: 'На горке', sceneChildSled: 'На санках'
  };

  const SHOWCASE = ['sled', 'snowman', 'snowball', 'snow', 'carrot', 'hat', 'hill', 'car', 'sand', 'child'];

  /* Слова для задания «Сколько слогов?» (День2) — все существительные
     из NAMES; «мороженое» (5 слогов) слишком сложно для первого уровня. */
  const SYLL_WORDS = ['sled', 'snowman', 'snowball', 'snow', 'carrot', 'hat',
    'hill', 'car', 'sand', 'child', 'eyes', 'buttons', 'sun', 'tulip',
    'umbrella', 'chick'];

  const PECS_CARDS = [
    { label: 'Смотри', img: 'pecs_look' },
    { label: 'Слушай', img: 'pecs_listen' },
    { label: 'Нажми', img: 'pecs_tap' },
    { label: 'Молодец', img: 'pecs_great' }
  ];

  const SNOWMAN_STEPS = [
    { id: 'mid', img: 'snowball', label: 'Шар', name: 'Шар.', q: 'Добавь шар.' },
    { id: 'head', img: 'snowball', label: 'Голова', name: 'Голова.', q: 'Добавь голову.' },
    { id: 'nose', img: 'carrot', label: 'Нос', name: 'Нос.', q: 'Добавь нос.' },
    { id: 'hat', img: 'hat', label: 'Шапка', name: 'Шапка.', q: 'Надень шапку.' },
    { id: 'eyes', img: 'eyes', label: 'Глаза', name: 'Глаза.', q: 'Добавь глаза.' },
    { id: 'buttons', img: 'buttons', label: 'Пуговицы', name: 'Пуговицы.', q: 'Добавь пуговицы.' }
  ];

  /* ---------- Курс: разделы и уровни ---------- */
  const SECTIONS = [
    {
      id: 'what', title: 'Что это?', sub: 'Предметы и названия', icon: 'snowman',
      levels: [
        { type: 'explore', q: 'Что это?', items: ['sled', 'snowman', 'snowball'] },
        { type: 'explore', q: 'Что это?', items: ['snow', 'carrot', 'hat'] },
        { type: 'explore', q: 'Что это?', items: ['hill', 'car', 'sand'] }
      ]
    },
    {
      id: 'actions', title: 'Что делает ребёнок?', sub: 'Катается, лепит, играет', icon: 'sceneSledding',
      levels: [
        { type: 'explore', q: 'Что делает ребёнок?', items: ['sceneSledding', 'sceneBuild', 'sceneSnowballs'] },
        { type: 'choice', q: 'Кто катается на санках?', target: 'sled', options: ['sceneSledding', 'sceneBuild'], answer: 'sceneSledding', praise: 'Правильно! Катается! Молодец!' },
        { type: 'choice', q: 'Кто лепит снеговика?', target: 'snowman', options: ['sceneBuild', 'sceneSnowballs'], answer: 'sceneBuild', praise: 'Правильно! Лепит! Молодец!' },
        { type: 'choice', q: 'Кто играет в снежки?', target: 'snowball', options: ['sceneSnowballs', 'sceneSledding'], answer: 'sceneSnowballs', praise: 'Правильно! Играет! Молодец!' },
        { type: 'choice', q: 'Кто катается на санках?', target: 'sled', options: ['sceneSnowballs', 'sceneSledding'], answer: 'sceneSledding', praise: 'Правильно! Катается! Молодец!' },
        { type: 'choice', q: 'Кто лепит снеговика?', target: 'snowman', options: ['sceneSledding', 'sceneBuild'], answer: 'sceneBuild', praise: 'Правильно! Лепит! Молодец!' },
        { type: 'choice', q: 'Кто играет в снежки?', target: 'snowball', options: ['sceneBuild', 'sceneSnowballs'], answer: 'sceneSnowballs', praise: 'Правильно! Играет! Молодец!' }
      ]
    },
    {
      id: 'same', title: 'Найди такую же', sub: 'Сравни с образцом', icon: 'snowball',
      levels: [
        { type: 'match', q: 'Найди такую же картинку', sample: 'snowman', pool: ['sled', 'hat', 'snowball', 'car'] },
        { type: 'match', q: 'Найди такую же картинку', sample: 'sled', pool: ['snowball', 'snowman', 'sand', 'carrot'] },
        { type: 'match', q: 'Найди такую же картинку', sample: 'snowball', pool: ['carrot', 'sled', 'snow', 'hat'] },
        { type: 'match', q: 'Найди такую же картинку', sample: 'hat', pool: ['snow', 'snowball', 'car', 'sled'] },
        { type: 'match', q: 'Найди такую же картинку', sample: 'carrot', pool: ['sled', 'snowman', 'sand', 'snowball'] },
        { type: 'match', q: 'Найди такую же картинку', sample: 'snowman', pool: ['hill', 'sled', 'hat', 'car'] }
      ]
    },
    {
      id: 'seasons', title: 'Только зимние', sub: 'Лето, весна, зима', icon: 'snow',
      levels: [
        { type: 'season', q: 'Нажми на зимние предметы',
          winter: ['sled', 'snowball', 'hat'],
          items: ['sled', 'sand', 'snowball', 'icecream', 'hat', 'sun', 'tulip', 'umbrella'],
          positions: [[12, 26], [36, 16], [62, 26], [87, 18], [20, 74], [45, 76], [70, 70], [90, 64]],
          praise: 'Все зимние найдены! Молодец!' },
        { type: 'season', q: 'Нажми на зимние предметы',
          winter: ['snowman', 'snow', 'snowball', 'sled'],
          items: ['snowman', 'chick', 'snow', 'tulip', 'sled', 'icecream', 'snowball', 'sun', 'sand'],
          positions: [[10, 30], [33, 15], [57, 27], [83, 16], [15, 73], [40, 72], [64, 77], [89, 62], [48, 47]],
          praise: 'Все зимние найдены! Молодец!' }
      ]
    },
    {
      id: 'need', title: 'Что нужно для игры?', sub: 'Предмет и развлечение', icon: 'carrot',
      levels: [
        { type: 'choice', q: 'На чём катаются?', options: ['sled', 'carrot'], answer: 'sled', praise: 'Правильно! Молодец!' },
        { type: 'choice', q: 'Что нужно снеговику?', options: ['carrot', 'car'], answer: 'carrot', praise: 'Правильно! Молодец!' },
        { type: 'choice', q: 'Из чего лепят снеговика?', options: ['snow', 'sand'], answer: 'snow', praise: 'Правильно! Молодец!' },
        { type: 'choice', q: 'Что можно бросать?', options: ['snowball', 'hat'], answer: 'snowball', praise: 'Правильно! Молодец!' },
        { type: 'choice', q: 'Что надевают на голову?', options: ['hat', 'sled'], answer: 'hat', praise: 'Правильно! Молодец!' },
        { type: 'choice', q: 'На чём катаются?', options: ['sled', 'car'], answer: 'sled', praise: 'Правильно! Молодец!' }
      ]
    },
    {
      id: 'snowman', title: 'Помоги снеговику', sub: 'Собери из деталей', icon: 'hat',
      levels: [
        { type: 'build', q: 'Давай соберём снеговика!', steps: SNOWMAN_STEPS }
      ]
    },
    {
      id: 'where', title: 'Где находится?', sub: 'Простые вопросы', icon: 'sceneHill',
      levels: [
        { type: 'scenechoice', q: 'Покажи снеговика', scene: 'sceneHill', options: ['snowman', 'sled'], answer: 'snowman', praise: 'Да! Снеговик на горке!' },
        { type: 'scenechoice', q: 'Где ребёнок?', scene: 'sceneChildSled', options: ['child', 'snowman'], answer: 'child', praise: 'Да! Ребёнок на санках!' },
        { type: 'scenechoice', q: 'Где санки?', scene: 'sceneHill', options: ['sled', 'snowman'], answer: 'sled', praise: 'Да! Санки на снегу!' },
        { type: 'scenechoice', q: 'Покажи санки', scene: 'sceneChildSled', options: ['sled', 'snowman'], answer: 'sled', praise: 'Да! Санки на снегу!' }
      ]
    },
    {
      id: 'free', title: 'Свободное изучение', sub: 'Самостоятельное рассматривание', icon: 'hill',
      levels: [
        { type: 'free', q: 'Нажми на картинку', items: ['sled', 'snowman', 'snowball', 'carrot', 'hat', 'snow', 'hill'] }
      ]
    },
    {
      id: 'pairs', title: 'Найди пару', sub: 'Слово, тень и звук', icon: 'sled',
      levels: [
        { type: 'audiochoice', q: 'Найди предмет по звуку', word: 'sled', options: ['sled', 'snowball'], answer: 'sled', praise: 'Правильно! Санки! Молодец!' },
        { type: 'audiochoice', q: 'Найди предмет по звуку', word: 'snowman', options: ['carrot', 'snowman'], answer: 'snowman', praise: 'Правильно! Снеговик! Молодец!' },
        { type: 'shadowline', q: 'Соедини предмет и тень', pairs: ['sled', 'snowman', 'carrot'], praise: 'Все пары найдены! Молодец!' },
        { type: 'soundline', q: 'Соедини звук и предмет', pairs: ['hat', 'snowball', 'car'], praise: 'Все пары найдены! Молодец!' }
      ]
    },
    {
      id: 'syllables', title: 'Сколько слогов?', sub: 'Послушай и сосчитай', icon: 'child',
      levels: SYLL_WORDS.map((w) => ({
        type: 'syllables', q: 'Сколько слогов?', word: w, praise: 'Молодец!'
      }))
    }
  ];

  const TOTAL_LEVELS = SECTIONS.reduce((n, s) => n + s.levels.length, 0);
  const SYLL_INDEX = SECTIONS.findIndex((s) => s.id === 'syllables');
  const DAY1_LEVELS = TOTAL_LEVELS - SECTIONS[SYLL_INDEX].levels.length;

  /* ---------- Настройки ---------- */
  const RATES = [0.72, 0.82, 1.0];
  const DEFAULTS = { rate: 0.82, captions: true, pecs: true, hover: false, sfx: true, difficulty: 'easy' };
  let settings = Object.assign({}, DEFAULTS);
  try { Object.assign(settings, JSON.parse(localStorage.getItem('winter.settings') || '{}')); } catch (e) { /* ignore */ }

  function saveSettings() {
    try { localStorage.setItem('winter.settings', JSON.stringify(settings)); } catch (e) { /* ignore */ }
    applyBodyClasses();
  }
  function applyBodyClasses() {
    document.body.classList.toggle('no-captions', !settings.captions);
    document.body.classList.toggle('no-pecs', !settings.pecs);
  }

  let progress = {};
  try { progress = JSON.parse(localStorage.getItem('winter.progress') || '{}'); } catch (e) { /* ignore */ }
  function saveProgress() {
    try { localStorage.setItem('winter.progress', JSON.stringify(progress)); } catch (e) { /* ignore */ }
  }

  /* ---------- Речь: MP3-фразы, фолбэк — системный синтез ---------- */
  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Разбивка слова на слоги: ядро слога — гласная; один согласный уходит
     в следующий слог (зи|ма), в группе согласных граница — перед
     последним (сан|ки). Считаем столько же слогов, сколько гласных. */
  const VOWELS = 'аеёиоуыэюя';
  function syllables(word) {
    const w = normalize(word);
    const idx = [];
    for (let i = 0; i < w.length; i += 1) {
      if (VOWELS.indexOf(w[i]) !== -1) idx.push(i);
    }
    if (idx.length < 2) return [w];
    const parts = [];
    let start = 0;
    for (let k = 0; k < idx.length - 1; k += 1) {
      const cons = [];
      for (let i = idx[k] + 1; i < idx[k + 1]; i += 1) {
        if (VOWELS.indexOf(w[i]) === -1) cons.push(i);
      }
      const boundary = cons.length ? cons[cons.length - 1] : idx[k + 1];
      parts.push(w.slice(start, boundary));
      start = boundary;
    }
    parts.push(w.slice(start));
    return parts.filter((p) => p.length);
  }

  const Speech = (function () {
    let token = 0;
    let audio = null;
    let releaseCurrent = null;
    const tts = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

    /* Голос всегда женский и доброжелательный: берём русский голос,
       среди них — по имени (женский), мужские исключаем. */
    let cachedVoice = null;
    let voicesReady = false;
    const FEMALE = /(alena|anna|katya|ekaterina|elena|irina|svetlana|maria|olga|natasha|nadezhda|yana|victoria|tatiana|tatyana|milena|mila|lyudmila|galina|vera|nina|zhenya|yulia|julia|sofia|sarah|aleta|alyssa|google|female|женск)/i;
    const MALE = /(maxim|alexander|alexey|pavel|paul|sergey|dmitry|dmitri|ivan|yuri|boris|kirill|nikita|andrey|georgy|lev|male|мужск)/i;

    function pickVoice() {
      if (voicesReady) return cachedVoice;
      let vs = [];
      try { vs = speechSynthesis.getVoices() || []; } catch (e) { /* ignore */ }
      if (!vs.length) return null;
      const ru = vs.filter((v) => /^ru/i.test(v.lang || ''));
      const pool = ru.length ? ru : vs;
      const notMale = pool.filter((v) => !MALE.test(v.name || ''));
      cachedVoice = notMale.find((v) => FEMALE.test(v.name || '')) ||
        notMale[0] || pool[0] || null;
      voicesReady = true;
      return cachedVoice;
    }
    try {
      if (tts && typeof speechSynthesis.addEventListener === 'function') {
        speechSynthesis.addEventListener('voiceschanged', () => {
          voicesReady = false;
          cachedVoice = null;
        });
      }
    } catch (e) { /* ignore */ }

    function stop() {
      token += 1;
      if (releaseCurrent) { const r = releaseCurrent; releaseCurrent = null; r(); }
      if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) { /* ignore */ } }
      if (tts) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    }

    function ttsOne(text) {
      return new Promise((resolve) => {
        if (!tts) { resolve(); return; }
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(); } };
        try {
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'ru-RU';
          u.rate = settings.rate;
          u.pitch = 1.2;
          const v = pickVoice();
          if (v) u.voice = v;
          u.onend = fin;
          u.onerror = fin;
          speechSynthesis.speak(u);
        } catch (e) { fin(); return; }
        setTimeout(fin, Math.min(12000, 3000 + text.length * 160));
      });
    }

    function clipOne(text) {
      return new Promise((resolve) => {
        const uri = window.__DISABLE_CLIPS ? null : (VOICE && VOICE[normalize(text)]);
        if (!uri) { ttsOne(text).then(resolve); return; }
        try {
          if (!audio) audio = new Audio();
          audio.pause();
          audio.src = uri;
          audio.playbackRate = settings.rate;
          audio.preservesPitch = true;
          let finished = false;
          const fin = (fallback) => {
            if (finished) return;
            finished = true;
            if (releaseCurrent === finWrap) releaseCurrent = null;
            audio.onended = null;
            audio.onerror = null;
            if (fallback) ttsOne(text).then(resolve);
            else resolve();
          };
          const finWrap = fin;
          releaseCurrent = () => fin(false);
          audio.onended = () => fin(false);
          audio.onerror = () => fin(true);
          const p = audio.play();
          if (p && typeof p.catch === 'function') p.catch(() => fin(true));
          setTimeout(() => { if (!finished && audio && audio.paused && audio.currentTime === 0) fin(true); }, 2500);
        } catch (e) { ttsOne(text).then(resolve); }
      });
    }

    /** speak(list, onEach, onDone): произносит фразы по очереди.
     *  onEach(text, i) — вызывается перед каждой фразой (для синхронного
     *  показа слогов), onDone — после последней, если не прервано. */
    function speak(list, onEach, onDone) {
      const texts = (Array.isArray(list) ? list : [list])
        .map((t) => String(t == null ? '' : t).trim()).filter(Boolean);
      if (!texts.length) return;
      stop();
      const my = ++token;
      (async () => {
        let i = 0;
        for (const t of texts) {
          if (my !== token) return;
          if (onEach) { try { onEach(t, i); } catch (e) { /* ignore */ } }
          i += 1;
          await clipOne(t);
          if (my !== token) return;
        }
        if (onDone && my === token) { try { onDone(); } catch (e) { /* ignore */ } }
      })();
    }

    return { speak, stop };
  })();

  /* ---------- Мягкий звук успеха: два-три восходящих тона ---------- */
  let actx = null;
  function successSound() {
    if (!settings.sfx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!actx) actx = new Ctx();
      if (actx.state === 'suspended') actx.resume();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        const t = actx.currentTime + i * 0.13;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
        o.connect(g);
        g.connect(actx.destination);
        o.start(t);
        o.stop(t + 0.2);
      });
    } catch (e) { /* ignore */ }
  }

  /* ---------- Мелкий DOM-хелпер ---------- */
  function h(tag, attrs) {
    const el = document.createElement(tag);
    const a = attrs || {};
    for (const k of Object.keys(a)) {
      const v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (let i = 2; i < arguments.length; i += 1) {
      const c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) { c.forEach((x) => x != null && el.append(x)); continue; }
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function guard(el, fn) {
    let last = 0;
    el.addEventListener('click', (e) => {
      const now = Date.now();
      if (now - last < 300) return;
      last = now;
      fn(e);
    });
    return el;
  }

  /* ---------- Состояние ---------- */
  const state = { screen: 'start', sec: 0, lvl: 0, run: false };
  const app = document.getElementById('app');

  function sumLevels(a, b) {
    let n = 0;
    for (let i = a; i < b; i += 1) n += SECTIONS[i].levels.length;
    return n;
  }

  /** normRun: true — «День1» (все разделы до слогов), объект {from,to}
   *  — произвольный диапазон (День2 = только слоги), иначе false. */
  function normRun(run) {
    if (run === true) return { from: 0, to: SYLL_INDEX };
    if (run && typeof run === 'object') return { from: run.from, to: run.to };
    return false;
  }
  function runBase() { return state.run ? sumLevels(0, state.run.from) : 0; }
  function runLen() { return state.run ? sumLevels(state.run.from, state.run.to) : 0; }

  /** go(screen, sec, lvl, run): run=true — сквозной запуск «ВСЕ УРОВНИЯ»
   *  (разделы идут подряд, финал — после последнего раздела запуска). */
  function go(screen, sec, lvl, run) {
    Speech.stop();
    state.screen = screen;
    if (sec != null) state.sec = sec;
    if (lvl != null) state.lvl = lvl;
    state.run = normRun(run);
    render();
  }

  function globalIndex() {
    let n = 0;
    for (let i = 0; i < state.sec; i += 1) n += SECTIONS[i].levels.length;
    return n + state.lvl;
  }

  function sectionDone(sec) { return !!progress[sec.id]; }
  function markSectionDone(sec) { progress[sec.id] = true; saveProgress(); }

  /* ---------- Экран старта ---------- */
  function rateLabel() { return String(settings.rate).replace('.', ','); }

  function makeChip(label, on, onClick) {
    const c = h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button' }, label);
    guard(c, onClick);
    return c;
  }

  function settingsChips(onChange) {
    const wrap = h('div', { class: 'settings' });

    wrap.append(makeChip('Скорость: ' + rateLabel(), settings.rate !== DEFAULTS.rate, () => {
      const i = RATES.indexOf(settings.rate);
      settings.rate = RATES[(i + 1) % RATES.length];
      saveSettings();
      onChange();
    }));

    wrap.append(makeChip('Подписи: ' + (settings.captions ? 'Вкл' : 'Выкл'), settings.captions, () => {
      settings.captions = !settings.captions;
      saveSettings();
      onChange();
    }));

    wrap.append(makeChip('ПЕКС: ' + (settings.pecs ? 'Вкл' : 'Выкл'), settings.pecs, () => {
      settings.pecs = !settings.pecs;
      saveSettings();
      onChange();
    }));

    wrap.append(makeChip('Наведение: ' + (settings.hover ? 'Вкл' : 'Выкл'), settings.hover, () => {
      settings.hover = !settings.hover;
      saveSettings();
      onChange();
    }));

    wrap.append(makeChip('Звуки: ' + (settings.sfx ? 'Вкл' : 'Выкл'), settings.sfx, () => {
      settings.sfx = !settings.sfx;
      saveSettings();
      onChange();
    }));

    wrap.append(makeChip(settings.difficulty === 'easy' ? 'Начальный' : 'Базовый', settings.difficulty === 'basic', () => {
      settings.difficulty = settings.difficulty === 'easy' ? 'basic' : 'easy';
      saveSettings();
      onChange();
    }));

    // прыжок к любому уровню
    const sel = h('select', { class: 'jump', 'aria-label': 'Перейти к уровню' });
    SECTIONS.forEach((s, si) => {
      const g = h('optgroup', { label: s.title });
      s.levels.forEach((l, li) => {
        g.append(h('option', { value: si + ':' + li }, (si + 1) + '.' + (li + 1) + ' — ' + s.title));
      });
      sel.append(g);
    });
    sel.value = state.screen === 'task' ? (state.sec + ':' + state.lvl) : '0:0';
    sel.addEventListener('change', () => {
      const parts = sel.value.split(':');
      go('task', Number(parts[0]), Number(parts[1]));
      ovClose();
    });
    const jump = h('button', { class: 'chip', type: 'button' }, 'Уровень: ');
    jump.append(sel);
    wrap.append(jump);

    return wrap;
  }

  let ovClose = function () {};

  function openSettings() {
    document.querySelectorAll('.overlay').forEach((o) => o.remove());
    const ov = h('div', { class: 'overlay' });
    const panel = h('div', { class: 'panel' });
    const close = h('button', { class: 'btn3d primary panel-close', type: 'button' }, 'ГОТОВО');
    guard(close, () => { ovClose(); });
    ovClose = () => { ov.remove(); render(); };
    function rebuild() {
      panel.innerHTML = '';
      panel.append(h('h2', {}, 'Настройки'));
      panel.append(settingsChips(rebuild));
      panel.append(close);
    }
    rebuild();
    ov.append(panel);
    document.body.append(ov);
  }

  function renderStart() {
    const root = h('div', { class: 'start' });
    root.append(h('h1', {}, '❄️ ЗИМНИЕ ЗАБАВЫ'));

    // витрина: все картинки, нажатие = название
    const strip = h('div', { class: 'showcase' });
    SHOWCASE.forEach((k) => {
      const m = h('button', { class: 'mini', type: 'button', 'aria-label': LABELS[k] || k },
        h('img', { src: imgSrc(k), alt: '' }));
      guard(m, () => Speech.speak(NAMES[k]));
      strip.append(m);
    });
    root.append(strip);

    // настройки
    root.append(settingsChips(() => render()));

    // разделы
    const grid = h('div', { class: 'sections' });
    SECTIONS.forEach((s, si) => {
      const done = sectionDone(s);
      const card = h('button', { class: 'section-card', type: 'button' },
        h('img', { src: imgSrc(s.icon), alt: '' }),
        h('div', { class: 'sec-body' },
          h('div', { class: 'sec-title' }, s.title),
          h('div', { class: 'sec-sub' }, done ? 'Пройден · ' + s.levels.length + ' ур.' : s.levels.length + ' ур. · ' + s.sub)
        ),
        done ? h('span', { class: 'sec-done' }, '✅') : null
      );
      guard(card, () => go('task', si, 0));
      grid.append(card);
    });
    root.append(grid);

    const actions = h('div', { class: 'start-actions' });
    const startBtn = h('button', { class: 'btn3d go start-btn', type: 'button' },
      'ВСЕ ' + DAY1_LEVELS + ' УРОВНЕЙ ПО ПОРЯДКУ ▶');
    guard(startBtn, () => go('task', 0, 0, true));
    actions.append(startBtn);

    /* День2: задания на количество слогов */
    const day2Btn = h('button', { class: 'btn3d primary start-btn day2', type: 'button' },
      'ДЕНЬ2 · СЛОГИ ▶');
    guard(day2Btn, () => go('task', SYLL_INDEX, 0,
      { from: SYLL_INDEX, to: SECTIONS.length }));
    actions.append(day2Btn);
    root.append(actions);

    root.append(h('div', { class: 'version', text: BUILD_MARK }));

    app.append(root);
  }

  /** Доступ к встроенным картинкам: в данных ключи camelCase (sceneSledding),
   *  файлы — с подчёркиванием (scene_sledding); нормализуем оба варианта. */
  function imgSrc(key) {
    if (IMG[key]) return IMG[key];
    const snake = String(key).replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
    return IMG[snake] || '';
  }

  /* ---------- Лента ПЕКС ---------- */
  function pecsStrip() {
    const wrap = h('div', { class: 'pecs' });
    PECS_CARDS.forEach((p) => {
      const c = h('button', { class: 'pecs-card', type: 'button' },
        h('img', { src: imgSrc(p.img), alt: '' }),
        h('span', {}, p.label)
      );
      guard(c, () => Speech.speak(p.label + '.'));
      wrap.append(c);
    });
    return wrap;
  }

  /* ---------- Карточка картинки ---------- */
  function picCard(key, opts) {
    const o = opts || {};
    const card = h('button', { class: 'card' + (o.cls ? ' ' + o.cls : ''), type: 'button' },
      h('img', { src: imgSrc(key), alt: '' }),
      o.noLabel ? null : h('span', { class: 'label' }, LABELS[key] || key),
      h('span', { class: 'check' }, '✓')
    );
    if (o.small) card.classList.add('qcard');
    guard(card, (e) => { if (o.onTap) o.onTap(card, e); });
    if (settings.hover && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      card.addEventListener('mouseenter', () => { if (o.onHover) o.onHover(); });
    }
    return card;
  }

  /* ---------- Экран задания ---------- */
  function renderTask() {
    const sec = SECTIONS[state.sec];
    const lvl = sec.levels[state.lvl];
    const lastInSection = state.lvl === sec.levels.length - 1;
    // «ЗАВЕРШИТЬ» — только финал раздела (обычный режим) или самый последний
    // уровень всего сквозного запуска; иначе — «ДАЛЬШЕ»
    const finishHere = lastInSection && (!state.run || state.sec === state.run.to - 1);

    /* верхняя панель: дом, назад, прогресс, настройки */
    const home = h('button', { class: 'btn3d icon-btn', type: 'button', title: 'В меню' }, '🏠');
    guard(home, () => go('start'));
    const back = h('button', { class: 'btn3d icon-btn', type: 'button', title: 'Назад' }, '←');
    guard(back, () => {
      if (state.lvl > 0) go('task', state.sec, state.lvl - 1, state.run);
      else if (state.run && state.sec > state.run.from) {
        go('task', state.sec - 1, SECTIONS[state.sec - 1].levels.length - 1, state.run);
      } else go('start');
    });
    const gear = h('button', { class: 'btn3d icon-btn', type: 'button', title: 'Настройки' }, '⚙');
    guard(gear, () => openSettings());
    const progressEl = state.run
      ? h('div', { class: 'progress' },
        h('b', {}, String(globalIndex() - runBase() + 1)), ' / ' + String(runLen()))
      : h('div', { class: 'progress' }, h('b', {}, String(state.lvl + 1)), ' / ' + sec.levels.length);
    app.append(h('div', { class: 'topbar' }, home, back, progressEl, gear));

    /* лента ПЕКС */
    app.append(pecsStrip());

    /* строка вопроса + ▶ */
    const qtext = h('div', { class: 'qtext' }, lvl.q);
    const play = h('button', { class: 'play-btn', type: 'button', 'aria-label': 'Прочитать вопрос' }, '▶');
    let playSeq = null; // задание «Сколько слогов?»: ▶ повторяет разбивку по слогам
    guard(play, () => { if (playSeq) playSeq(); else Speech.speak(qtext.textContent); });
    app.append(h('div', { class: 'qrow' }, play, qtext));

    /* сцена */
    const scene = h('div', { class: 'scene' });
    app.append(scene);

    /* нижняя панель: пропустить, статус, дальше */
    const status = h('div', { class: 'status calm' }, '');
    const skip = h('button', { class: 'btn3d', type: 'button' }, 'ПРОПУСТИТЬ');
    guard(skip, () => nextLevel());
    const next = h('button', { class: 'btn3d go hidden', type: 'button' },
      finishHere ? 'ЗАВЕРШИТЬ ★' : 'ДАЛЬШЕ ▶');
    guard(next, () => nextLevel());
    app.append(h('div', { class: 'bottombar' }, skip, status, next));

    let solved = false;
    function solve() {
      if (solved) return false;
      solved = true;
      status.classList.remove('calm');
      status.textContent = 'Молодец!';
      next.classList.remove('hidden');
      successSound();
      return true;
    }
    function setHint(card) {
      if (settings.difficulty !== 'easy') return;
      scene.querySelectorAll('.hint').forEach((el) => el.classList.remove('hint'));
      if (card) card.classList.add('hint');
    }
    function wrong(card, name, hintCard) {
      status.classList.add('calm');
      status.textContent = 'Попробуй ещё.';
      Speech.speak([name, 'Попробуй ещё.']);
      setHint(hintCard);
    }

    /* --- типы уровней --- */
    if (lvl.type === 'explore' || lvl.type === 'free') {
      const opened = new Set();
      const grid = h('div', { class: 'cards ' + (lvl.items.length > 3 ? 'cols-auto' : 'cols-3') });
      lvl.items.forEach((key) => {
        const card = picCard(key, {
          onTap: (c) => {
            const fresh = !opened.has(key);
            if (fresh) {
              opened.add(key);
              c.classList.add('ok');
            }
            const all = opened.size === lvl.items.length;
            if (fresh && all) solve();
            Speech.speak(all && fresh ? [NAMES[key], 'Молодец!'] : NAMES[key]);
          },
          onHover: () => Speech.speak(NAMES[key])
        });
        grid.append(card);
      });
      scene.append(grid);
    }

    if (lvl.type === 'choice') {
      if (lvl.target) {
        const t = picCard(lvl.target, {
          cls: 'qcard', small: true,
          onTap: () => Speech.speak(NAMES[lvl.target]),
          onHover: () => Speech.speak(NAMES[lvl.target])
        });
        scene.append(t);
      }
      const opts = lvl.options.slice();
      if (state.lvl % 2 === 1) opts.reverse();
      const grid = h('div', { class: 'cards cols-2' });
      let correctCard = null;
      opts.forEach((key) => {
        const card = picCard(key, {
          noLabel: true,
          onTap: (c) => {
            if (solved) { Speech.speak(NAMES[key]); return; }
            if (key === lvl.answer) {
              c.classList.add('ok');
              setHint(null);
              solve();
              Speech.speak([NAMES[key], lvl.praise]);
            } else {
              wrong(c, NAMES[key], correctCard);
            }
          },
          onHover: () => Speech.speak(NAMES[key])
        });
        if (key === lvl.answer) correctCard = card;
        grid.append(card);
      });
      scene.append(grid);
    }

    if (lvl.type === 'match') {
      const wrongCount = settings.difficulty === 'basic' ? 2 : 1;
      const wrongs = [];
      for (let i = 0; i < wrongCount; i += 1) {
        const w = lvl.pool[(state.lvl + i) % lvl.pool.length];
        if (w !== lvl.sample && wrongs.indexOf(w) === -1) wrongs.push(w);
      }
      lvl.pool.forEach((w) => {
        if (wrongs.length >= wrongCount) return;
        if (w !== lvl.sample && wrongs.indexOf(w) === -1) wrongs.push(w);
      });
      const opts = [lvl.sample].concat(wrongs);
      const rot = state.lvl % opts.length;
      const ordered = opts.slice(rot).concat(opts.slice(0, rot));

      scene.append(h('div', { class: 'sample-wrap' },
        h('div', { class: 'sample' },
          h('span', { class: 'badge' }, 'ОБРАЗЕЦ'),
          h('img', { src: imgSrc(lvl.sample), alt: '' })
        )));

      const grid = h('div', { class: 'cards ' + (ordered.length === 3 ? 'cols-3' : 'cols-2') });
      let correctCard = null;
      ordered.forEach((key) => {
        const card = picCard(key, {
          noLabel: true,
          onTap: (c) => {
            if (solved) { Speech.speak(NAMES[key]); return; }
            if (key === lvl.sample) {
              c.classList.add('ok');
              setHint(null);
              solve();
              Speech.speak([NAMES[key], 'Да! Одинаковые! Молодец!']);
            } else {
              wrong(c, NAMES[key], correctCard);
            }
          },
          onHover: () => Speech.speak(NAMES[key])
        });
        if (key === lvl.sample) correctCard = card;
        grid.append(card);
      });
      scene.append(grid);
    }

    if (lvl.type === 'scenechoice') {
      const sc = picCard(lvl.scene, {
        noLabel: true,
        cls: 'scene-pic',
        onTap: () => Speech.speak(NAMES[lvl.scene]),
        onHover: () => Speech.speak(NAMES[lvl.scene])
      });
      sc.style.width = 'min(100%, 640px)';
      scene.append(sc);

      const opts = lvl.options.slice();
      if (state.lvl % 2 === 1) opts.reverse();
      const grid = h('div', { class: 'cards cols-2' });
      let correctCard = null;
      opts.forEach((key) => {
        const card = picCard(key, {
          noLabel: true,
          onTap: (c) => {
            if (solved) { Speech.speak(NAMES[key]); return; }
            if (key === lvl.answer) {
              c.classList.add('ok');
              setHint(null);
              solve();
              Speech.speak([NAMES[key], lvl.praise]);
            } else {
              wrong(c, NAMES[key], correctCard);
            }
          },
          onHover: () => Speech.speak(NAMES[key])
        });
        if (key === lvl.answer) correctCard = card;
        grid.append(card);
      });
      scene.append(grid);
    }

    if (lvl.type === 'build') {
      const area = h('div', { class: 'snowman-area' });
      const sc = h('div', { class: 'snowman-scene' });
      const stack = h('div', { class: 'snowman-stack' });
      const mkImg = (k) => h('img', { src: imgSrc(k), alt: '' });

      const base = h('div', { class: 'part part-base' }, mkImg('snowball'));
      const buttonsEl = h('div', { class: 'face-part body-buttons hidden' }, mkImg('buttons'));
      const midWrap = h('div', { class: 'part mid-wrap hidden' }, mkImg('snowball'), buttonsEl);
      const eyesEl = h('div', { class: 'face-part face-eyes hidden' }, mkImg('eyes'));
      const noseEl = h('div', { class: 'face-part face-nose hidden' }, mkImg('carrot'));
      const smileEl = h('div', { class: 'face-part face-smile' },
        h('svg', { viewBox: '0 0 100 40', xmlns: 'http://www.w3.org/2000/svg' },
          h('path', { d: 'M8 8 Q50 38 92 8', fill: 'none', stroke: '#3C3C3C', 'stroke-width': '9', 'stroke-linecap': 'round' })));
      const headWrap = h('div', { class: 'part head-wrap hidden' }, mkImg('snowball'), eyesEl, noseEl, smileEl);
      const hatPart = h('div', { class: 'part part-hat hidden' }, mkImg('hat'));
      stack.append(base, midWrap, headWrap, hatPart);
      sc.append(stack);
      area.append(sc);

      const placed = new Set();
      let step = 0;
      const pool = h('div', { class: 'pool' });
      const tiles = {};
      SNOWMAN_STEPS.forEach((st) => {
        const tile = h('button', { class: 'pool-tile', type: 'button' },
          h('img', { src: imgSrc(st.img), alt: '' }),
          h('span', { class: 'label' }, st.label));
        tiles[st.id] = tile;
        guard(tile, () => {
          if (placed.has(st.id)) { Speech.speak(st.name); return; }
          placed.add(st.id);
          tile.classList.add('used');
          tile.classList.remove('hint');
          const el = st.id === 'mid' ? midWrap : st.id === 'head' ? headWrap
            : st.id === 'hat' ? hatPart : st.id === 'nose' ? noseEl
            : st.id === 'eyes' ? eyesEl : buttonsEl;
          el.classList.remove('hidden');

          while (step < SNOWMAN_STEPS.length && placed.has(SNOWMAN_STEPS[step].id)) step += 1;

          if (placed.size === SNOWMAN_STEPS.length) {
            sc.classList.add('done');
            qtext.textContent = 'Снеговик готов!';
            solve();
            Speech.speak([st.name, 'Ура! Снеговик готов!', 'Молодец!']);
            return;
          }
          const cur = SNOWMAN_STEPS[step];
          if (settings.difficulty === 'easy') {
            Object.keys(tiles).forEach((id) => tiles[id].classList.remove('hint'));
            tiles[cur.id].classList.add('hint');
          }
          qtext.textContent = cur.q;
          Speech.speak([st.name, cur.q]);
        });
        pool.append(tile);
      });
      area.append(pool);
      scene.append(area);

      if (settings.difficulty === 'easy') tiles[SNOWMAN_STEPS[0].id].classList.add('hint');
    }

    /* --- образец = кнопка воспроизведения слова --- */
    if (lvl.type === 'audiochoice') {
      const speaker = h('button', { class: 'audio-sample', type: 'button' }, '🔊');
      guard(speaker, () => Speech.speak(NAMES[lvl.word]));
      scene.append(h('div', { class: 'audio-sample-wrap' },
        speaker,
        h('span', { class: 'audio-sample-label' }, 'Послушай')));

      const opts = lvl.options.slice();
      if (state.lvl % 2 === 1) opts.reverse();
      const grid = h('div', { class: 'cards cols-2' });
      let correctCard = null;
      opts.forEach((key) => {
        const card = picCard(key, {
          noLabel: true,
          onTap: (c) => {
            if (solved) { Speech.speak(NAMES[key]); return; }
            if (key === lvl.answer) {
              c.classList.add('ok');
              setHint(null);
              solve();
              Speech.speak([NAMES[key], lvl.praise]);
            } else {
              wrong(c, NAMES[key], correctCard);
            }
          },
          onHover: () => Speech.speak(NAMES[key])
        });
        if (key === lvl.answer) correctCard = card;
        grid.append(card);
      });
      scene.append(grid);
    }

    /* --- соедини линией: предмет↔тень или звук↔предмет --- */
    if (lvl.type === 'shadowline' || lvl.type === 'soundline') {
      const pairs = lvl.pairs;
      const soundLeft = lvl.type === 'soundline';
      // правая колонка со сдвигом, чтобы пары не стояли напротив друг друга
      const rightOrder = pairs.slice(1).concat(pairs.slice(0, 1));
      const wrap = h('div', { class: 'line-game' });
      const svg = h('svg', { class: 'line-svg', xmlns: 'http://www.w3.org/2000/svg' });
      const colL = h('div', { class: 'line-col line-left' });
      const colR = h('div', { class: 'line-col line-right' });
      wrap.append(svg, colL, colR);

      const els = {};
      let selected = null;
      const connected = new Set();

      function centerOf(el) {
        const a = el.getBoundingClientRect();
        const b = wrap.getBoundingClientRect();
        return { x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top };
      }
      function drawLine(key) {
        const p1 = centerOf(els[key].left);
        const p2 = centerOf(els[key].right);
        svg.append(h('line', {
          x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
          stroke: '#58CC02', 'stroke-width': 7, 'stroke-linecap': 'round'
        }));
      }

      function makeItem(key, side) {
        const left = side === 'left';
        const isSoundBtn = soundLeft && left;
        const isShadow = !soundLeft && !left;
        const inner = isSoundBtn
          ? h('span', { class: 'li-sound' }, '🔊')
          : h('img', { class: isShadow ? 'li-shadow' : '', src: imgSrc(key), alt: '' });
        const el = h('button', {
          class: 'line-item' + (isSoundBtn ? ' li-speaker' : ''), type: 'button'
        }, inner);
        (els[key] = els[key] || {})[side] = el;

        guard(el, () => {
          const spoken = isShadow ? 'Тень.' : NAMES[key];
          if (connected.has(key)) { Speech.speak(spoken); return; }
          if (!selected) {
            selected = { key, side, el };
            el.classList.add('sel');
            Speech.speak(spoken);
            return;
          }
          if (selected.el === el) {
            el.classList.remove('sel');
            selected = null;
            Speech.speak(spoken);
            return;
          }
          if (selected.side === side) {
            selected.el.classList.remove('sel');
            selected = { key, side, el };
            el.classList.add('sel');
            Speech.speak(spoken);
            return;
          }
          if (selected.key === key) {
            connected.add(key);
            selected.el.classList.remove('sel');
            selected.el.classList.add('connected');
            el.classList.add('connected');
            selected = null;
            drawLine(key);
            if (connected.size === pairs.length) {
              solve();
              Speech.speak([spoken, lvl.praise || 'Молодец!']);
            } else {
              status.classList.remove('calm');
              status.textContent = 'Молодец!';
              Speech.speak([spoken, 'Молодец!']);
            }
          } else {
            const hintEl = selected.side === 'left'
              ? els[selected.key].right : els[selected.key].left;
            status.classList.add('calm');
            status.textContent = 'Попробуй ещё.';
            Speech.speak([spoken, 'Попробуй ещё.']);
            setHint(hintEl);
          }
        });
        return el;
      }

      pairs.forEach((key) => colL.append(makeItem(key, 'left')));
      rightOrder.forEach((key) => colR.append(makeItem(key, 'right')));
      scene.append(wrap);
    }

    /* --- раскиданные предметы: нажимаем только зимние,
       лишние испаряются, зимние — зелёные с похвалой --- */
    if (lvl.type === 'season') {
      const winter = lvl.winter;
      const field = h('div', { class: 'season-field' });
      const winterEls = [];
      let found = 0;
      const hintNext = () => {
        if (settings.difficulty !== 'easy') return;
        setHint(winterEls.find((el) => !el.classList.contains('ok')) || null);
      };
      lvl.items.forEach((key, i) => {
        const pos = (lvl.positions && lvl.positions[i]) || [50, 50];
        const card = h('button', { class: 'card season-item', type: 'button' },
          h('img', { src: imgSrc(key), alt: '' }),
          h('span', { class: 'label' }, LABELS[key] || key),
          h('span', { class: 'check' }, '✓'));
        card.style.left = pos[0] + '%';
        card.style.top = pos[1] + '%';
        const isWinter = winter.indexOf(key) !== -1;
        if (isWinter) winterEls.push(card);
        guard(card, () => {
          if (card.classList.contains('gone')) return;
          if (card.classList.contains('ok')) { Speech.speak(NAMES[key]); return; }
          if (isWinter) {
            card.classList.add('ok');
            found += 1;
            setHint(null);
            status.classList.remove('calm');
            status.textContent = 'Молодец!';
            if (found === winter.length) {
              solve();
              Speech.speak([NAMES[key], lvl.praise]);
            } else {
              Speech.speak([NAMES[key], 'Молодец!']);
            }
          } else {
            card.classList.add('gone');
            Speech.speak(NAMES[key]);
            hintNext();
          }
        });
        field.append(card);
      });
      scene.append(field);
    }

    /* --- слоги: слово звучит по слогам, под каждым слогом появляется
       чертушка-линия; ребёнок считает линии и нажимает число --- */
    if (lvl.type === 'syllables') {
      const parts = syllables(NAMES[lvl.word] || lvl.word); // русское слово, а не ключ
      const answer = parts.length;

      const pic = picCard(lvl.word, {
        small: true, cls: 'syl-pic',
        onTap: () => Speech.speak(NAMES[lvl.word]),
        onHover: () => Speech.speak(NAMES[lvl.word])
      });
      const wordRow = h('div', { class: 'syl-word' });
      const chunks = parts.map((p) => {
        const c = h('span', { class: 'syl-ch' }, h('b', {}, p.toUpperCase()), h('i', {}));
        wordRow.append(c);
        return c;
      });
      const nums = h('div', { class: 'syl-nums' });
      const btns = [1, 2, 3, 4].map((n) => {
        const b = h('button', { class: 'btn3d syl-num', type: 'button' }, String(n));
        guard(b, () => pick(n, b));
        nums.append(b);
        return b;
      });
      scene.append(pic, wordRow, nums);

      function reveal(i) { if (chunks[i]) chunks[i].classList.add('on'); }
      function revealAll() { chunks.forEach((c) => c.classList.add('on')); }
      playSeq = () => {
        chunks.forEach((c) => c.classList.remove('on'));
        Speech.speak([lvl.q].concat(parts), (t, i) => {
          if (i > 0) reveal(i - 1); // вопрос — без показа, слоги — по одному
        });
      };
      function pick(n, b) {
        if (solved) { Speech.speak(NAMES[lvl.word]); return; }
        if (n === answer) {
          revealAll();
          b.classList.add('ok');
          solve();
          Speech.speak([NAMES[lvl.word],
            n + ' ' + (n === 1 ? 'слог' : 'слога') + '.', lvl.praise]);
        } else {
          status.classList.add('calm');
          status.textContent = 'Попробуй ещё.';
          setHint(btns[answer - 1]);
          Speech.speak(['Попробуй ещё.'], null, () => playSeq());
        }
      }
      playSeq(); // автопроигрывание при открытии уровня
    }

    /* подсказка для первого промаха — остаётся до успеха (уже в wrong()) */
  }

  /* ---------- Следующий уровень / граница раздела / финал ---------- */
  function nextLevel() {
    const sec = SECTIONS[state.sec];
    if (state.lvl + 1 < sec.levels.length) {
      go('task', state.sec, state.lvl + 1, state.run);
    } else {
      markSectionDone(sec);
      if (state.run && state.sec + 1 < state.run.to) {
        // сквозной запуск: следующий раздел сразу, без возврата в меню
        go('task', state.sec + 1, 0, state.run);
      } else {
        go('final', null, null, state.run);
      }
    }
  }

  /* ---------- Финальный экран ---------- */
  function starSvg(filled) {
    return h('svg', { viewBox: '0 0 100 100', xmlns: 'http://www.w3.org/2000/svg' },
      h('path', {
        d: 'M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38 Z',
        fill: filled ? '#FFC800' : '#EDEDED',
        stroke: filled ? '#E6A700' : '#DCDCDC', 'stroke-width': '4', 'stroke-linejoin': 'round'
      }));
  }

  function renderFinal() {
    const sec = SECTIONS[state.sec];

    const stars = h('div', { class: 'stars' }, starSvg(true), starSvg(true), starSvg(true));
    const root = h('div', { class: 'final' },
      stars,
      h('h1', {}, 'МОЛОДЕЦ!'),
      h('p', {}, sec.title + ' — пройдено!')
    );

    // парад картинок раздела: нажатие = название
    const keys = [];
    sec.levels.forEach((l) => {
      (l.items || []).forEach((k) => { if (keys.indexOf(k) === -1) keys.push(k); });
      (l.options || []).forEach((k) => { if (keys.indexOf(k) === -1) keys.push(k); });
      if (l.target && keys.indexOf(l.target) === -1) keys.push(l.target);
      if (l.sample && keys.indexOf(l.sample) === -1) keys.push(l.sample);
      if (l.scene && keys.indexOf(l.scene) === -1) keys.push(l.scene);
      if (l.word && keys.indexOf(l.word) === -1) keys.push(l.word);
      if (l.type === 'build') ['snowman', 'hat', 'carrot'].forEach((k) => { if (keys.indexOf(k) === -1) keys.push(k); });
    });
    const parade = h('div', { class: 'parade' });
    keys.slice(0, 14).forEach((k) => {
      const m = h('button', { class: 'mini', type: 'button' }, h('img', { src: imgSrc(k), alt: '' }));
      guard(m, () => Speech.speak(NAMES[k]));
      parade.append(m);
    });
    root.append(parade);

    const again = h('button', { class: 'btn3d', type: 'button' }, 'Ещё раз');
    guard(again, () => (state.run
      ? go('task', state.run.from, 0, state.run)
      : go('task', state.sec, 0)));
    const choose = h('button', { class: 'btn3d primary', type: 'button' }, 'Выбрать раздел');
    guard(choose, () => go('start'));
    root.append(h('div', { class: 'final-actions' }, again, choose));

    app.append(root);
    successSound();
    Speech.speak('Молодец!');
  }

  /* ---------- Рендер ---------- */
  function render() {
    Speech.stop();
    app.innerHTML = '';
    if (state.screen === 'start') renderStart();
    else if (state.screen === 'task') renderTask();
    else if (state.screen === 'final') renderFinal();
    else renderStart();
  }

  applyBodyClasses();
  render();

  /* Отладочный доступ для тестов */
  window.__APP = {
    version: BUILD_MARK,
    state: state,
    go: go,
    startRun: () => go('task', 0, 0, true),
    startDay2: () => go('task', SYLL_INDEX, 0, { from: SYLL_INDEX, to: SECTIONS.length }),
    syllables: syllables,
    voiceKeys: typeof VOICE !== 'undefined' ? Object.keys(VOICE) : [],
    imgKeys: typeof IMG !== 'undefined' ? Object.keys(IMG) : [],
    totalLevels: TOTAL_LEVELS,
    day1Levels: DAY1_LEVELS,
    sections: SECTIONS
  };
})();
