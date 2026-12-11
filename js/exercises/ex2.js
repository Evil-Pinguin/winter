/** Упражнение 2. «ЧТО ДЕЛАЕТ РЕБЁНОК?» — режимы «Знакомство» и «Выбор». */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls, correct, wrong, later, cancelLater } from '../ui.js';
import { IMG, NAMES, EX2_LEARN, EX2_ROUNDS } from '../data.js';

const LEARN_INSTR = 'Нажми на картинку. Послушай, что делает ребёнок.';
const AUTO_SWITCH = 2000;   // пауза перед авто-переходом «Знакомство» → «Выбор»
const AUTO_ROUND = 2400;    // пауза перед авто-переходом к следующему заданию

export default {
  id: 'ex2',
  title: 'Что делает ребёнок?',
  desc: 'Катается, лепит, играет — знакомство с действиями',
  icon: IMG.sceneSledding,

  mount(screen, ctx) {
    let mode = 'learn';      // 'learn' | 'choice'
    let idx = 0;             // номер задания в режиме «Выбор»
    let answered = false;
    let advTimer = null;

    const visited = new Set();

    const stage = h('div', { class: 'stage' });
    screen.append(stage);

    let api = null;

    const curRound = () => EX2_ROUNDS[Math.min(idx, EX2_ROUNDS.length - 1)];

    function instruction() {
      return mode === 'learn' ? LEARN_INSTR : curRound().phrase;
    }

    function cancelAdv() { cancelLater(advTimer); advTimer = null; }

    function goChoice() {
      cancelAdv();
      mode = 'choice';
      idx = 0;
      answered = false;
      render();
      Voice.speak(curRound().phrase);
    }

    function nextRound() {
      cancelAdv();
      idx += 1;
      if (idx >= EX2_ROUNDS.length) { ctx.complete('ex2'); return; }
      answered = false;
      render();
      Voice.speak(curRound().phrase);
    }

    function renderControls() {
      api = mountControls(ctx, {
        repeat: () => Voice.speak(instruction()),
        onNext: () => {
          if (mode === 'learn') goChoice();
          else nextRound();
        },
        showNext: mode === 'learn' || answered,
        nextLabel: 'ДАЛЬШЕ',
      });
    }

    function makeTab(label, value) {
      const b = h('button', { class: 'tab' + (mode === value ? ' active' : ''), type: 'button' }, label);
      guardClick(b, () => {
        if (mode === value) return;
        Voice.stop();
        if (value === 'choice') goChoice();
        else {
          cancelAdv();
          mode = 'learn';
          answered = false;
          render();
          Voice.speak(instruction());
        }
      });
      return b;
    }

    function renderLearn() {
      stage.append(h('p', { class: 'instr' }, LEARN_INSTR));
      const grid = h('div', { class: 'cards cards-3' });
      for (const it of EX2_LEARN) {
        const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
          h('img', { src: IMG[it.key], alt: it.label, draggable: 'false' }),
          h('div', { class: 'label' }, it.label)
        );
        guardClick(card, () => {
          card.classList.add('lifted');
          setTimeout(() => card.classList.remove('lifted'), 1100);
          Voice.speak(it.phrase);
          visited.add(it.key);
          // все три действия рассмотрены — сами переходим к режиму «Выбор»
          if (visited.size === EX2_LEARN.length && mode === 'learn' && !advTimer) {
            advTimer = later(() => { advTimer = null; if (mode === 'learn') goChoice(); }, AUTO_SWITCH);
          }
        });
        grid.append(card);
      }
      stage.append(grid);
    }

    function renderChoice() {
      const r = curRound();

      // целевая иллюстрация + голосовой вопрос
      const qcard = h('div', { class: 'qcard' },
        h('img', { src: IMG[r.q], alt: r.qLabel, draggable: 'false' }),
        h('div', {},
          h('div', { class: 'qtext' }, r.phrase),
          h('span', { class: 'qlabel' }, r.qLabel)
        )
      );
      guardClick(qcard, () => Voice.speak(NAMES[r.q]));
      stage.append(qcard);

      // две картинки с действиями; правильная попеременно слева/справа
      const keys = idx % 2 === 0 ? [r.correct, r.wrong] : [r.wrong, r.correct];
      const grid = h('div', { class: 'cards cards-2' });
      for (const key of keys) {
        const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
          h('img', { src: IMG[key], alt: '', draggable: 'false' })
        );
        if (key === r.correct) card.setAttribute('data-correct', '1');
        guardClick(card, () => {
          if (answered) return;
          if (key === r.correct) {
            answered = true;
            correct(card, `Правильно! ${r.answer} Молодец!`);
            api.setNextVisible(true);
            // сами идём дальше — кнопку нажимать не нужно
            advTimer = later(() => { advTimer = null; if (answered) nextRound(); }, AUTO_ROUND);
          } else {
            wrong(card, ctx, { speakText: 'Попробуй ещё.' });
          }
        });
        grid.append(card);
      }
      stage.append(grid);
    }

    function render() {
      stage.innerHTML = '';
      stage.append(h('div', { class: 'tabs' },
        makeTab('👀 Знакомство', 'learn'),
        makeTab('👉 Выбор', 'choice')
      ));
      if (mode === 'learn') renderLearn();
      else renderChoice();
      renderControls();
    }

    render();
    Voice.speak(instruction());
  },
};
