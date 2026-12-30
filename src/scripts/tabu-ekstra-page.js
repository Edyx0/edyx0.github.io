// Wires up /tabu-ekstra: the entrance, the reel of cards under the headline, and the deck you can play.
import Lenis from 'lenis';
import { between, clamp } from './sportabu-motion.js';

const $ = (selector, root = document) => root.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Tuned like the rest of edizyl.com.
if (!reduced.matches) {
  new Lenis({
    autoRaf: true,
    duration: 1.32,
    easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    wheelMultiplier: 0.9,
    syncTouch: false,
  });
}

const lean = (x, y) => `translate(${x}px, ${y}px) rotate(${clamp(x / 24, -24, 24)}deg)`; // CardView turns a degree per 24 pt

/* ---------- The reel ---------- */

// The cards drift right to left on the inside of a cylinder; drag to fling them, they coast and drift on.
const reel = $('[data-reel]');
const items = [...reel.children];
// They stand on a real cylinder, 30 units apart, so the gaps stay even and the near edges grow in perspective
// rather than being stretched. The frame unit is read back from the reel's perspective, 1500 units.
const GAP = 30, RADIUS = 1150, DRIFT = 50; // frame units, and frame units a second
let offset = 0, velocity = 0, grab = null, live = false, before = 0;
const unit = () => parseFloat(getComputedStyle(reel).perspective) / 1500;

const place = () => {
  const u = unit(), PITCH = items[0].offsetWidth / u + GAP, span = items.length * PITCH;
  items.forEach((el, i) => {
    const arc = ((((i * PITCH + offset) % span) + span) % span) - span / 2, turn = arc / RADIUS;
    const x = RADIUS * Math.sin(turn), z = RADIUS * (1 - Math.cos(turn));
    el.style.transform = `translate3d(${x * u}px, 0, ${z * u}px) rotateY(${-turn}rad)`;
    el.style.zIndex = Math.round(z);
  });
};

const roll = (now) => {
  if (!live) return;
  const dt = Math.min(0.05, (now - before) / 1000);
  before = now;
  if (!grab) {
    offset += velocity * dt - (reduced.matches ? 0 : DRIFT * dt);
    velocity *= 0.05 ** dt; // loses about 95% a second
  }
  place();
  requestAnimationFrame(roll);
};

new IntersectionObserver(([entry]) => {
  live = entry.isIntersecting;
  if (live) {
    before = performance.now();
    requestAnimationFrame(roll);
  }
}).observe(reel);

reel.addEventListener('pointerdown', (event) => {
  if (event.button > 0) return;
  reel.setPointerCapture(event.pointerId);
  grab = { id: event.pointerId, x: event.clientX, time: event.timeStamp };
  velocity = 0;
});

reel.addEventListener('pointermove', (event) => {
  if (grab?.id !== event.pointerId) return;
  const u = unit(), dx = (event.clientX - grab.x) / u, dt = Math.max(1, event.timeStamp - grab.time) / 1000;
  offset += dx;
  velocity = velocity * 0.6 + (dx / dt) * 0.4;
  grab.x = event.clientX;
  grab.time = event.timeStamp;
  if (!live) place();
});

const letGo = (event) => {
  if (grab?.id === event.pointerId) grab = null;
};
reel.addEventListener('pointerup', letGo);
reel.addEventListener('pointercancel', letGo);
addEventListener('resize', place);
place();

/* ---------- Entrance ---------- */

// The nav drops in, the badge pops, the lines rise out of a blur, then the reel, the button, the flowers and the notes.
const root = document.documentElement;
if (root.classList.contains('opening')) {
  const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const spring = 'cubic-bezier(0.34, 1.5, 0.64, 1)';
  const enter = (el, keyframes, delay, duration = 800, easing = ease) => el.animate(keyframes, { duration, delay, easing, fill: 'backwards' });
  const [nav, badge, ...rest] = document.querySelectorAll('[data-in]');
  enter(nav, { opacity: [0, 1], translate: ['0 -24px', '0 0'] }, 0);
  enter(badge, { opacity: [0, 1], scale: [0.8, 1] }, 150, 560, spring);
  let delay = 260;
  rest.forEach((el) => {
    if (el.classList.contains('line')) enter(el, { opacity: [0, 1], translate: ['0 28px', '0 0'], filter: ['blur(10px)', 'blur(0)'] }, (delay += 120));
    else if (el.classList.contains('flower')) enter(el, { opacity: [0, 1], scale: [0.4, 1] }, (delay += 70), 600, spring);
    else if (el.classList.contains('cta')) enter(el, { opacity: [0, 1], scale: [0.88, 1] }, (delay += 120), 600, spring);
    else enter(el, { opacity: [0, 1], translate: ['0 30px', '0 0'] }, (delay += 120));
  });
  document.querySelectorAll('[data-note]').forEach((el, i) => enter(el, { opacity: [0, 1] }, delay + 200 + i * 90, 500));
  // The felt-tip strokes draw themselves in: the underline, then the arrows.
  document.querySelectorAll('.said path, .arrow path').forEach((path, i) => {
    path.animate({ strokeDashoffset: [1, 0] }, { duration: 700, delay: i ? delay + 300 + i * 160 : 760, easing: ease, fill: 'backwards' });
  });
  root.classList.remove('opening');
}

/* ---------- A round ---------- */

// Real seconds, counted while the clock is on screen; at 0 the pink drains and the next team's round starts.
const clock = $('[data-clock]'), digits = $('[data-digits]', clock);
let left = 60, ticking = 0;
const tick = () => {
  left = left ? left - 1 : 60;
  digits.textContent = left;
  clock.style.setProperty('--level', `${4 + (left / 60) * 93}%`);
};
new IntersectionObserver(([entry]) => {
  clearInterval(ticking);
  if (entry.isIntersecting) ticking = setInterval(tick, 1000);
}, { threshold: 0.4 }).observe(clock);

/* ---------- Your turn ---------- */

const deck = $('[data-deck]');
const slides = [...deck.querySelectorAll('.slide')];
const tally = $('[data-score]', deck);
const glows = { correct: $('.glow--correct', deck), taboo: $('.glow--taboo', deck), pass: $('.glow--pass', deck) };

// How far each layer travels when a colour floods in: the flowers farther than the word, the card least.
const DEPTH = { word: 0.4, flowers: 0.55, card: 0.15, corner: 0.75 };
// Which way the card goes, as in the app: right is correct, left is taboo, up is a pass.
const THROW = { correct: [1, 0], taboo: [-1, 0], pass: [0, -1] };
const POINTS = { correct: 1, taboo: -1, pass: 0 };

// A colour floods in over 970 ms: a slow start, a rush through the middle, a long soft landing.
const AT = [0, 0.031, 0.134, 0.206, 0.278, 0.34, 0.412, 0.485, 0.546, 0.583, 0.62, 0.69, 0.79, 0.85, 0.93, 1];
const COVER = [0, 0.006, 0.012, 0.023, 0.047, 0.07, 0.105, 0.158, 0.246, 0.55, 0.825, 0.9, 0.94, 0.956, 0.975, 1];
const cover = (t) => {
  const i = Math.max(1, AT.findIndex((at) => at >= t));
  return COVER[i - 1] + (COVER[i] - COVER[i - 1]) * between(t, AT[i - 1], AT[i]);
};

const layers = (slide) => Object.entries(DEPTH).map(([layer, depth]) => [slide.querySelector(`[data-layer="${layer}"]`), depth]);
const cardOf = (slide) => $('.card', slide);
const reset = (slide) => {
  slide.style.clipPath = '';
  layers(slide).forEach(([el]) => (el.style.translate = ''));
  cardOf(slide).style.transform = '';
  cardOf(slide).style.transition = '';
};
const onScreen = () => {
  const { top, bottom } = deck.getBoundingClientRect();
  return top < innerHeight * 0.7 && bottom > innerHeight * 0.3;
};

let now = 0, score = 0, busy = false, touched = false;

const flash = (action) => {
  if (!reduced.matches) glows[action].animate({ opacity: [0, 0.9, 0] }, { duration: 520, easing: 'ease-out' });
};

function play(action, from = { x: 0, y: 0 }) {
  if (busy) return;
  busy = touched = true;
  score += POINTS[action];
  tally.textContent = score;

  const [mx, my] = THROW[action];
  const old = slides[now];
  now = (now + 1) % slides.length;
  const next = slides[now];
  next.classList.add('is-next');

  const done = () => {
    old.classList.remove('is-current');
    next.classList.replace('is-next', 'is-current');
    reset(old);
    reset(next);
    busy = false;
  };
  if (reduced.matches) return done();

  // The old colour is covered from the side the card left by; the new card, word and flowers slide in, each at its depth.
  const w = deck.clientWidth, h = deck.clientHeight, start = performance.now();
  const frame = (time) => {
    const t = clamp((time - start) / 970), c = cover(t), k = 1 - (1 - clamp((t - 0.5) / 0.42)) ** 2;
    const edge = `${(c * 100).toFixed(2)}%`;
    old.style.clipPath = mx > 0 ? `inset(0 0 0 ${edge})` : mx < 0 ? `inset(0 ${edge} 0 0)` : `inset(0 0 ${edge} 0)`;
    layers(old).forEach(([el]) => (el.style.translate = `${mx * c * 0.14 * w}px ${my * c * 0.14 * h}px`));
    const fly = t * t * 0.9;
    cardOf(old).style.transform = lean(from.x + mx * fly * w, from.y + my * fly * h);
    layers(next).forEach(([el, depth]) => (el.style.translate = `${-mx * (1 - k) * depth * w}px ${-my * (1 - k) * depth * h}px`));
    if (t < 1) requestAnimationFrame(frame);
    else done();
  };
  cardOf(old).style.transition = 'none';
  requestAnimationFrame(frame);
}

deck.querySelectorAll('[data-play]').forEach((button) => {
  button.addEventListener('click', () => {
    if (busy) return;
    flash(button.dataset.play);
    play(button.dataset.play);
  });
});

// Past these the card goes, as the app's threshold haptic fires; short of them it springs back.
const swipe = (dx, dy) => {
  if (Math.abs(dx) >= -dy) return dx > 110 ? 'correct' : dx < -110 ? 'taboo' : null;
  return dy < -100 ? 'pass' : null;
};

const glowFor = (dx, dy) => {
  const across = Math.abs(dx) >= -dy;
  glows.correct.style.opacity = across && dx > 0 ? clamp(dx / 170) * 0.9 : 0;
  glows.taboo.style.opacity = across && dx < 0 ? clamp(-dx / 170) * 0.9 : 0;
  glows.pass.style.opacity = across ? 0 : clamp(-dy / 160) * 0.9;
};

let drag = null;
deck.addEventListener('pointerdown', (event) => {
  const card = event.target.closest('.is-current .card');
  if (!card || busy || event.button > 0) return;
  card.setPointerCapture(event.pointerId);
  card.style.transition = 'none';
  drag = { card, id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
  touched = true;
});

deck.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return;
  drag.dx = event.clientX - drag.x;
  drag.dy = Math.min(event.clientY - drag.y, 40); // downwards it barely gives, so the throw feels meant
  drag.card.style.transform = lean(drag.dx, drag.dy);
  glowFor(drag.dx, drag.dy);
});

const release = (event) => {
  if (drag?.id !== event.pointerId) return;
  const { card, dx, dy } = drag;
  drag = null;
  glowFor(0, 0);
  const action = swipe(dx, dy);
  if (action) return play(action, { x: dx, y: dy });
  card.style.transition = '';
  card.style.transform = '';
};
deck.addEventListener('pointerup', release);
deck.addEventListener('pointercancel', release);

// Arrow keys play the card while the deck is on screen.
addEventListener('keydown', (event) => {
  const action = { ArrowRight: 'correct', ArrowLeft: 'taboo', ArrowUp: 'pass' }[event.key];
  if (!action || event.altKey || event.metaKey || event.ctrlKey || !onScreen()) return;
  event.preventDefault();
  flash(action);
  play(action);
});

// Until someone plays, the card leans towards Correct now and then, with the glow, to show it can be thrown.
const nudge = () => {
  if (touched || busy || reduced.matches || document.hidden || !onScreen()) return;
  const easing = 'cubic-bezier(0.45, 0, 0.25, 1)';
  cardOf(slides[now]).animate({ transform: ['none', lean(52, -4), 'none'], offset: [0, 0.45, 1] }, { duration: 1200, easing });
  glows.correct.animate({ opacity: [0, 0.5, 0], offset: [0, 0.45, 1] }, { duration: 1200, easing });
};
setInterval(nudge, 4000);
