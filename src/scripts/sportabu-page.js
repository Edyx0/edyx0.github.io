// Wires up /sportabu: the card that tells the story, the pack, the guess.
import Lenis from 'lenis';
import { Card, Tag, Pack, DECK, deal, drawFoil, light, reduced, stage as enrol, surface, wake, warm } from './sportabu.js';
import { between, clamp, mix } from './sportabu-motion.js';

const $ = (selector, root = document) => root.querySelector(selector);
const blank = () => $('#blank-card').content.firstElementChild.cloneNode(true);

// The card turns with the scroll, so a mouse wheel's steps have to be smoothed; tuned like the rest of edizyl.com.
if (!reduced.matches) {
  new Lenis({
    autoRaf: true,
    duration: 1.32,
    easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    wheelMultiplier: 0.9,
    syncTouch: false,
  });
}

/* ---------- The story ---------- */

const story = $('[data-story]'), stage = $('.story__stage');
const lead = new Card($('.lead', story)), under = new Card($('.under', story));
const tag = new Tag($('[data-tag]', story));
const steps = [...story.querySelectorAll('.step')], words = [...lead.el.querySelectorAll('li')];
const FOILS = ['electric', 'red', 'green', 'purple', 'pink', 'silver'];
const name = $('[data-name]'), shine = $('canvas', name);
let hung = false, print;

/** The card's place, from the middle of the screen, and the size it prints its name at. */
const measure = () => {
  const { offsetWidth: w, offsetTop: top, offsetLeft: left } = lead.el;
  print = { x: left - stage.offsetWidth / 2, y: top - stage.offsetHeight / 2, scale: w * 0.12 * 5.752 / name.offsetWidth, corner: w * 0.083 };
};

/** Scroll sets the exact angle; the card's own scroll listener redraws the foil. */
const hold = (card, yaw) => {
  card.body = { x: yaw, v: 0 };
  card.target = yaw;
  card.pose();
};

/** Where the story is: below 0 the name becomes the card, at 0 the card is in its place, then five turns. With reduced motion the turns go in whole steps; the name still becomes the card, at the reader's own pace. */
const FIRST = 1.7;
const progress = () => {
  const p = clamp(-story.getBoundingClientRect().top / (story.offsetHeight - stage.offsetHeight)) * (5 + FIRST) - FIRST;
  if (!reduced.matches) return p;
  return p < 0 ? p : Math.round(p);
};

const show = (el, on) => {
  el.style.setProperty('--on', on);
  el.style.setProperty('--show', on ? 'visible' : 'hidden');
};

const tell = () => {
  const p = progress();
  show($('.top', stage), between(p, -0.3, -0.08));
  steps.forEach((step, i) => {
    show(step, between(p, i - (i ? 0.42 : 0.2), i - (i ? 0.22 : 0.04)) * (i < 5 ? 1 - between(p, i + 0.36, i + 0.56) : 1));
  });

  // Before 0, all in the middle of the screen: the name shrinks, its foil leaves the letters and opens out behind them
  // as the card they are printed on. Only then does the card go to its place.
  const shrink = between(p, -1.65, -1.0), form = between(p, -1.08, -0.6), seat = between(p, -0.5, -0.08);
  name.style.transform = `scale(${print.scale ** shrink})`;
  name.style.visibility = form < 1 ? 'visible' : 'hidden';
  shine.style.opacity = 1 - between(p, -1.25, -0.98);
  lead.el.classList.toggle('is-unprinted', form < 1);
  lead.el.style.opacity = between(p, -1.08, -0.98);
  lead.el.style.clipPath = form < 1 ? `inset(${45.7 * (1 - form)}% ${15.5 * (1 - form)}% round ${print.corner}px)` : 'none';
  lead.lean = -1.5 * (1 - form); // the beam comes across as the card opens
  lead.el.style.filter = form < 1 ? `saturate(${mix(1.9, 1, form)}) contrast(${mix(1.1, 1, form)})` : 'none'; // from the letters' blue to the card's
  const aside = { x: -print.x * (1 - seat), y: -print.y * (1 - seat) };

  // 0 to 1: the card turns face up. 1 to 2: its words go. 2 to 3: they got it, and it leaves.
  hold(lead, mix(180, 0, between(p, 0.3, 0.95)));
  words.forEach((word, i) => word.style.setProperty('--strike', between(p, 1.45 + i * 0.1, 1.55 + i * 0.1)));
  const gone = between(p, 2.45, 2.95);
  lead.el.style.setProperty('--right', between(p, 2.3, 2.45));
  lead.el.style.transform = `translate(${aside.x + gone * (innerWidth * 0.6 + lead.el.offsetWidth)}px, ${aside.y - gone * 20}px) rotate(${gone * 24}deg)`;
  lead.el.style.visibility = gone === 1 ? 'hidden' : 'visible';

  // The next card turns over, then goes round once for each team, changing foil while it is edge-on.
  const rounds = clamp(p - 3.4) * 5, round = Math.min(4, Math.floor(rounds)), part = rounds - round;
  const foil = FOILS[round + (part >= 0.5 ? 1 : 0)];
  if (under.finish !== foil) under.finish = foil;
  if (!rounds) hold(under, mix(180, 0, between(p, 2.75, 2.98)));
  else hold(under, part < 0.5 ? mix(round ? 180 : 0, round ? 270 : 90, part * 2) : mix(90, 180, part * 2 - 1));

  // 4 to 5: the deck drops out of the way and the tag comes down.
  const away = between(p, 4.42, 4.72);
  under.el.style.transform = `translate(${aside.x}px, ${aside.y - 12 * (1 - seat) + away * innerHeight}px) rotate(${away * -9}deg)`;
  under.el.style.visibility = form < 1 || away === 1 ? 'hidden' : 'visible';
  const drop = between(p, 4.52, 4.86);
  tag.el.style.setProperty('--drop', `${mix(-120, 0, drop)}%`);
  if (drop > 0.4 && !hung) { hung = true; tag.hang(); } else if (!drop) hung = false;
};

addEventListener('scroll', tell, { passive: true });
addEventListener('resize', () => { measure(); tell(); });
measure();
tell();

/* ---------- The name in foil ---------- */

// A beam crosses as the page opens and again every few seconds. In between nothing is drawn unless the pointer moves the light.
const CROSS = 2.4, REST = 5, SETTLE = 0.35;
let since, seen;
enrol({
  step(dt, time) {
    since ??= time;
    if (name.style.visibility === 'hidden') return false;
    const age = time - since, still = reduced.matches;
    const t = (age < CROSS ? age : (age - CROSS) % (REST + CROSS) - REST) / CROSS; // below 0: resting
    let tilt = SETTLE;
    // Out to the right, then in from the left: both ends are off the letters, so the jump is never seen.
    if (!still && age < CROSS) tilt = mix(-2.1, SETTLE, 1 - (1 - t) ** 3);
    else if (!still && t > 0) tilt = t < 0.4 ? mix(SETTLE, 2.1, (t / 0.4) ** 2) : mix(-2.1, SETTLE, 1 - (1 - (t - 0.4) / 0.6) ** 3);
    const moving = !still && t > 0 && t < 1;
    tilt += light.x * 0.5;
    const key = Math.round(tilt * 200);
    if (key !== seen) {
      seen = key;
      const { ctx, w, h } = surface(shine);
      const grain = clamp(w / 560, 1, 2.4); // coarser than on a card, or at this size the letters read as a plain gradient
      ctx.scale(grain, grain);
      drawFoil(ctx, w / grain, h / grain, 'electric', tilt * 42, light.y * 24, 1.4);
    }
    if (!moving && !still) { clearTimeout(this.alarm); this.alarm = setTimeout(wake, -t * CROSS * 1000 + 20); }
    return moving;
  },
}, name);

/* ---------- The pack ---------- */

const rip = $('[data-rip]'), holder = $('[data-cards]');
const drawn = [0, 1, 2].map((i) => {
  const el = blank();
  el.style.setProperty('--i', i);
  el.style.setProperty('--wait', `${i * 120}ms`);
  holder.append(el);
  return new Card(el);
});
let pulled = 1; // the first two are in the story
const pack = new Pack($('[data-pack]'), () => {
  rip.classList.add('is-open');
  holder.setAttribute('aria-live', 'polite');
  drawn.forEach((card, i) => {
    pulled = (pulled + 1) % DECK.length;
    deal(card.el, DECK[pulled]);
    setTimeout(() => card.turnTo(0), reduced.matches ? 0 : 620 + i * 260);
  });
});
$('[data-reseal]').addEventListener('click', () => {
  rip.classList.remove('is-open');
  drawn.forEach((card) => card.turnTo(180));
  pack.seal();
  $('[data-pack]').focus({ preventScroll: true });
});

/* ---------- Who's this? ---------- */

const clues = $('[data-clues]'), guess = $('[data-guess]'), field = $('input', guess);
guess.addEventListener('submit', (event) => {
  event.preventDefault();
  if (clues.classList.contains('is-solved')) return;
  const name = field.value.normalize('NFD').replace(/[^a-z ]/gi, '').trim().toLowerCase();
  if (/(^| )haaland$/.test(name)) {
    const el = blank();
    el.setAttribute('role', 'status');
    deal(el, { name: 'Erling Haaland', words: ['Norway', 'Man City', 'Dortmund', 'Terminator', 'Golden Boot'] });
    clues.append(el);
    clues.classList.add('is-solved');
    new Card(el).turnTo(0, 180);
    field.value = 'Erling Haaland';
  } else {
    guess.classList.remove('is-wrong');
    void guess.offsetWidth;
    guess.classList.add('is-wrong');
    field.select();
  }
});

// After the beam has crossed the name, so it never competes with it.
setTimeout(warm, CROSS * 1000 + 200);
