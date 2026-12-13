/**
 * Речевой модуль (SpeechSynthesis API).
 * — спокойный доброжелательный женский русский голос (если есть в системе);
 * — очередь фраз без наложения реплик;
 * — защита от дребезга быстрых нажатий;
 * — полная остановка речи при смене экрана (Voice.stop()).
 */

const supported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window;

let voice = null;
let token = 0;          // сброс цепочек фраз
let lastText = '';
let lastTime = 0;
let inited = false;

function pickVoice() {
  if (!supported) return;
  let voices = [];
  try { voices = speechSynthesis.getVoices() || []; } catch (e) { return; }
  const ru = voices.filter((v) => v && (v.lang || '').toLowerCase().startsWith('ru'));
  if (!ru.length) { voice = null; return; }
  // Ищем женский голос: явные признаки → известные женские имена → любой русский
  const explicit = /female|женск|woman/i;
  const named = /milena|alena|katya|victoria|viktoria|milana|polina|anna|sveta|svetlana|tatiana|tatyana|natasha|alice|alyce|clara|smilla|yandex|google русск|google ru/i;
  voice =
    ru.find((v) => explicit.test(v.name)) ||
    ru.find((v) => named.test(v.name)) ||
    ru.find((v) => /google/i.test(v.name)) ||
    ru[0];
}

function init() {
  if (!supported || inited) return;
  inited = true;
  pickVoice();
  try {
    speechSynthesis.addEventListener('voiceschanged', pickVoice);
    speechSynthesis.onvoiceschanged = pickVoice;
  } catch (e) { /* ignore */ }
  // Chrome может «усыпить» синтез — будим при первом касании
  document.addEventListener('pointerdown', () => {
    try { speechSynthesis.resume(); } catch (e) { /* ignore */ }
  }, { passive: true });
}

/** Произносит одну фразу; резолвится, когда речь закончена. */
function speakOne(text) {
  return new Promise((resolve) => {
    if (!supported || !text) { resolve(); return; }
    let finished = false;
    let guard = null;
    let delayStart = null;
    let limit = null;

    const done = () => {
      if (finished) return;
      finished = true;
      if (guard) clearInterval(guard);
      if (delayStart) clearTimeout(delayStart);
      if (limit) clearTimeout(limit);
      resolve();
    };

    try {
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice;
      u.lang = (voice && voice.lang) || 'ru-RU';
      // спокойный, доброжелательный, чуть более высокий (женственный) тембр
      u.rate = 0.92;
      u.pitch = 1.2;
      u.volume = 1;
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
    } catch (e) { done(); return; }

    // Страховка для браузеров, где onend не срабатывает:
    // через 900 мс начинаем следить за состоянием синтеза.
    delayStart = setTimeout(() => {
      if (finished) return;
      guard = setInterval(() => {
        if (!speechSynthesis.speaking && !speechSynthesis.pending) done();
      }, 300);
    }, 900);
    limit = setTimeout(done, 12000);
  });
}

/**
 * Говорит поданную строку или массив строк последовательно.
 * Новое сообщение прерывает предыдущее (наложения реплик не бывает).
 */
function speak(textOrArr) {
  const texts = (Array.isArray(textOrArr) ? textOrArr : [textOrArr])
    .map((t) => String(t == null ? '' : t).trim())
    .filter(Boolean);
  if (!texts.length) return;

  const joined = texts.join(' ');
  const now = Date.now();
  // Дребезг: то же сообщение быстрее 500 мс — игнорируем
  if (joined === lastText && now - lastTime < 500) return;
  lastText = joined;
  lastTime = now;

  // Прерываем всё текущее
  token++;
  const my = token;
  if (supported) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

  (async () => {
    for (const t of texts) {
      if (my !== token) return;
      await speakOne(t);
    }
  })();
}

/** Полная остановка речи (смена задания, переход в меню). */
function stop() {
  token++;
  lastText = '';
  lastTime = 0;
  if (supported) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
}

export const Voice = { init, speak, stop, supported };
