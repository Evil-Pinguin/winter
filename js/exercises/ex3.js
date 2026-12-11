/** Упражнение 3. «НАЙДИ ТАКУЮ ЖЕ КАРТИНКУ» — соотнесение образцов. */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls, correct, wrong, later, cancelLater } from '../ui.js';
import { IMG, NAMES, EX3_ROUNDS } from '../data.js';

const INSTR = 'Найди такую же картинку.';
const AUTO_NEXT = 2400;

function rotate(arr, k) {
  const n = arr.length;
  const s = ((k % n) + n) % n;
  return arr.slice(s).concat(arr.slice(0, s));
}

export default {
  id: 'ex3',
  title: 'Найди такую же',
  desc: 'Зрительное восприятие: найди картинку как образец',
  icon: IMG.snowball,

  mount(screen, ctx) {
    let idx = 0;
    let answered = false;
    let advTimer = null;

    const stage = h('div', { class: 'stage' });
    screen.append(stage);

    let api = null;

    const cancelAdv = () => { cancelLater(advTimer); advTimer = null; };

    function roundData() {
      const r = EX3_ROUNDS[idx];
      const wrongCount = ctx.difficulty === 'basic' ? 2 : 1;
      const wrongs = [];
      for (let i = 0; i < wrongCount; i++) {
        const w = r.pool[(idx + i) % r.pool.length];
        if (w !== r.sample && !wrongs.includes(w)) wrongs.push(w);
      }
      for (const w of r.pool) {
        if (wrongs.length >= wrongCount) break;
        if (w !== r.sample && !wrongs.includes(w)) wrongs.push(w);
      }
      return { sample: r.sample, options: rotate([r.sample, ...wrongs], idx) };
    }

    function advance() {
      cancelAdv();
      idx += 1;
      if (idx >= EX3_ROUNDS.length) { ctx.complete('ex3'); return; }
      answered = false;
      render();
      Voice.speak(INSTR);
    }

    function render() {
      stage.innerHTML = '';
      const data = roundData();

      stage.append(h('p', { class: 'instr' }, INSTR));

      stage.append(h('div', { class: 'sample-wrap' },
        h('div', { class: 'sample' },
          h('span', { class: 'badge' }, 'ОБРАЗЕЦ'),
          h('img', { src: IMG[data.sample], alt: 'Образец', draggable: 'false' })
        )
      ));

      const grid = h('div', { class: 'cards ' + (data.options.length === 3 ? 'cards-3' : 'cards-2') });
      for (const key of data.options) {
        const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
          h('img', { src: IMG[key], alt: NAMES[key], draggable: 'false' })
        );
        if (key === data.sample) card.setAttribute('data-correct', '1');
        guardClick(card, () => {
          if (answered) return;
          const name = NAMES[key];
          if (key === data.sample) {
            answered = true;
            correct(card);
            Voice.speak([name, 'Да! Одинаковые! Молодец!']);
            api.setNextVisible(true);
            // сами идём к следующему раунду
            advTimer = later(() => { advTimer = null; if (answered) advance(); }, AUTO_NEXT);
          } else {
            wrong(card, ctx, { speakText: [name, 'Попробуй ещё.'] });
          }
        });
        grid.append(card);
      }
      stage.append(grid);

      api = mountControls(ctx, {
        repeat: () => Voice.speak(INSTR),
        onNext: () => advance(),
        showNext: answered,
        nextLabel: 'ДАЛЬШЕ',
      });
    }

    render();
    Voice.speak(INSTR);
  },
};
