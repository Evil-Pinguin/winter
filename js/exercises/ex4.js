/** Упражнение 4. «ЧТО НУЖНО ДЛЯ ИГРЫ?» — связь предмета и развлечения. */
import { Voice } from '../audio.js';
import { h, guardClick, mountControls, correct, wrong, later, cancelLater } from '../ui.js';
import { IMG, NAMES, LABELS, EX4_ROUNDS } from '../data.js';

const AUTO_NEXT = 2400;

export default {
  id: 'ex4',
  title: 'Что нужно для игры?',
  desc: 'Свяжи предмет и зимнее развлечение',
  icon: IMG.carrot,

  mount(screen, ctx) {
    let idx = 0;
    let answered = false;
    let advTimer = null;

    const stage = h('div', { class: 'stage' });
    screen.append(stage);

    let api = null;

    const cancelAdv = () => { cancelLater(advTimer); advTimer = null; };

    function advance() {
      cancelAdv();
      idx += 1;
      if (idx >= EX4_ROUNDS.length) { ctx.complete('ex4'); return; }
      answered = false;
      render();
      Voice.speak(EX4_ROUNDS[idx].question);
    }

    function render() {
      stage.innerHTML = '';
      const r = EX4_ROUNDS[idx];

      stage.append(h('p', { class: 'question' }, r.question));

      const grid = h('div', { class: 'cards cards-2' });
      for (const key of r.options) {
        const card = h('div', { class: 'card tappable', role: 'button', tabindex: '0' },
          h('img', { src: IMG[key], alt: LABELS[key], draggable: 'false' }),
          h('div', { class: 'label' }, LABELS[key])
        );
        if (key === r.correct) card.setAttribute('data-correct', '1');
        guardClick(card, () => {
          if (answered) return;
          const name = NAMES[key];
          if (key === r.correct) {
            answered = true;
            correct(card);
            Voice.speak([name, 'Правильно! Молодец!']);
            api.setNextVisible(true);
            // сами идём к следующему заданию
            advTimer = later(() => { advTimer = null; if (answered) advance(); }, AUTO_NEXT);
          } else {
            wrong(card, ctx, { speakText: [name, 'Попробуй ещё.'] });
          }
        });
        grid.append(card);
      }
      stage.append(grid);

      api = mountControls(ctx, {
        repeat: () => Voice.speak(r.question),
        onNext: () => advance(),
        showNext: answered,
        nextLabel: 'ДАЛЬШЕ',
      });
    }

    render();
    Voice.speak(EX4_ROUNDS[0].question);
  },
};
