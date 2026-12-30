// Wires up /holy-shift: the bolt that opens into the game, the steps the board plays out, and a run you can play.
import Lenis from 'lenis';
import { between, clamp, mix } from './sportabu-motion.js';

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

const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // past 1 and back, for things that pop in

/* ---------- The story ---------- */

const story = $('[data-story]'), stage = $('.story__stage', story);
const top = $('.top', stage), board = $('[data-board]', stage), film = $('[data-film]', board), world = $('[data-world]', board);
const [holy, shift] = $('[data-title]', stage).children;
const bolt = $('[data-bolt]', stage), skins = $('[data-skins]', stage);
const steps = [...stage.querySelectorAll('.step')];
const orb = (name) => $(`[data-orb="${name}"]`, board);
const orbs = { tb: orb('top-black'), tw: orb('top-white'), bb: orb('bottom-black'), bw: orb('bottom-white') };
const ball = $('[data-ball]', board), pop = $('[data-pop]', board), tap = $('[data-tap]', board);
const count = $('[data-count]', board), label = $('[data-label]', board);
const tint = $('[data-tint]', board), stars = $('[data-stars]', board);
let at;

/** The board's place from the middle of the screen, and its size. */
const measure = () => {
  at = { x: stage.offsetWidth / 2 - board.offsetLeft, y: stage.offsetHeight / 2 - board.offsetTop, w: board.offsetWidth, h: board.offsetHeight, bolt: bolt.getBoundingClientRect().height };
};

/** Below 0 the bolt opens into the game, at 0 the board is in its place, then three more steps. With reduced motion the steps go whole. */
const FIRST = 1.5, LAST = 3;
const progress = () => {
  const p = clamp(-story.getBoundingClientRect().top / (story.offsetHeight - stage.offsetHeight)) * (LAST + FIRST) - FIRST;
  return reduced.matches && p >= 0 ? Math.round(p) : p;
};

const show = (el, on) => {
  el.style.setProperty('--on', on);
  el.style.setProperty('--show', on ? 'visible' : 'hidden');
};
const put = (el, x, y) => {
  el.style.setProperty('--ox', `${x}%`);
  el.style.setProperty('--oy', `${y}%`);
};

// Scrolling only says which step the board plays and opens or closes the window; the drive itself runs on the clock.
let p = -FIRST, part = 0, since = performance.now();

const tell = () => {
  p = progress();
  const h = stage.offsetHeight;
  show(top, between(p, -0.3, -0.08));
  steps.forEach((step, i) => {
    show(step, between(p, i - (i ? 0.42 : 0.2), i - (i ? 0.22 : 0.04)) * (i < LAST ? 1 - between(p, i + 0.36, i + 0.56) : 1));
  });

  // The bolt opens into a window on the game, pushing the words apart; then the window goes to its place.
  const open = between(p, -1.35, -0.8), seat = between(p, -0.55, -0.05), square = between(p, -0.55, -0.2);
  const reach = open * (at.w / 2);
  holy.style.transform = `translateX(${-reach}px)`;
  shift.style.transform = `translateX(${reach}px)`;
  holy.style.opacity = shift.style.opacity = 1 - between(p, -0.8, -0.5);
  bolt.style.opacity = 1 - between(p, -1.35, -1.05);
  const side = mix(50, 0, open ** 0.7), rim = mix(Math.max(0, (at.h - at.bolt) / 2 / at.h * 100), 0, open);
  board.style.clipPath = `inset(${rim}% ${side}% round ${mix(at.w / 2, at.w * 0.12, square)}px)`;
  film.style.opacity = 1 - between(p, -0.3, -0.04);
  if (film.paused && !film.hidden && open > 0 && p < 0 && !reduced.matches) {
    // Refused (a phone saving power) or broken: take it away, and the board under it plays instead.
    film.play().catch((error) => { if (error.name !== 'AbortError') film.hidden = true; });
  }
  else if (!film.paused && (p >= 0 || open === 0)) film.pause();

  const next = p < 0.5 ? 0 : p < 1.5 ? 1 : 2;
  if (next !== part) {
    part = next;
    since = performance.now();
  }

  // The demoLast step: the board drops away and the skins come up in its place.
  const away = between(p, 2.45, 2.7);
  board.style.transform = `translate(${at.x * (1 - seat)}px, ${at.y * (1 - seat) + away * h}px) rotate(${away * -8}deg)`;
  board.style.visibility = away === 1 ? 'hidden' : 'visible';
  const rise = between(p, 2.55, 2.85);
  show(skins, rise);
  skins.style.setProperty('--rise', 1 - (reduced.matches ? Number(rise > 0) : back(rise)));
  rouse();
};

/* The board plays itself, as a player would: the ball takes a new colour each time it turns and, if the wrong one is
   in its lane, one tap swaps both pairs. First calm, then it speeds up, then the anomalies take turns. In percent of the board. */
const TOP = 28, BOTTOM = 74, TOUCH_TOP = 33.4, TOUCH_BOTTOM = 68.6, MIDDLE = 51;
const ANOMALIES = [
  { text: 'RIFT', tint: 'rgb(255 92 30 / 0.5)', stars: 0, pace: 1.7 },
  { text: 'STARRY NIGHT ×3', tint: 'rgb(6 8 40 / 0.72)', stars: 1, pace: 1 },
  { text: 'SHIELD & STRIKE ×9', tint: 'rgb(110 20 255 / 0.4)', stars: 0, pace: 1 },
];
const TURN = 2.2; // seconds each anomaly lasts
const demo = { y: TOUCH_BOTTOM, dir: -1, white: true, top: 0, bottom: 0, swapped: -1e9, tapped: false, hit: null, score: 0 };
let demoOn = false, demoLast = 0;

function paint(now) {
  const age = (now - since) / 1000;
  const anomaly = part === 2 ? ANOMALIES[Math.floor(age / TURN) % 3] : null;
  const k = clamp((now - demo.swapped) / 120);
  const x = (inLane, side) => mix(inLane ? 50 + side : 50, inLane ? 50 : 50 + side, k);
  put(orbs.tw, x(demo.top === 1, -24), TOP);
  put(orbs.tb, x(demo.top === 0, -24), TOP);
  put(orbs.bw, x(demo.bottom === 1, 24), BOTTOM);
  put(orbs.bb, x(demo.bottom === 0, 24), BOTTOM);
  put(ball, 50, demo.y);
  ball.style.setProperty('--ball', demo.white ? '#ececec' : '#0a0a0d');
  count.textContent = demo.score;

  const tapped = clamp((now - demo.swapped) / 420);
  tap.style.setProperty('--a', tapped < 1 ? 1 - tapped : 0);
  tap.style.setProperty('--s', mix(0.6, 1.5, tapped));
  const popped = demo.hit ? clamp((now - demo.hit.at) / 320) : 1;
  if (demo.hit) put(pop, 50, demo.hit.y);
  pop.style.setProperty('--a', popped < 1 ? 1 - popped : 0);
  pop.style.setProperty('--s', mix(1, 1.8, popped));

  const into = (age % TURN) / TURN;
  const fade = anomaly ? clamp(into / 0.1) * clamp((1 - into) / 0.1) : 0;
  if (label.textContent !== (anomaly?.text ?? '')) label.textContent = anomaly?.text ?? '';
  label.style.setProperty('--s', anomaly ? (reduced.matches ? 1 : back(clamp(into / 0.14))) * Math.min(1, fade * 3) : 0);
  tint.style.setProperty('--tint', anomaly?.tint ?? 'transparent');
  tint.style.setProperty('--a', fade);
  stars.style.setProperty('--a', anomaly?.stars ? fade : 0);
  world.style.translate = anomaly === ANOMALIES[0] && !reduced.matches ? `${Math.sin(now / 23) * 3 * fade}px 0` : '';
  return anomaly;
}

function drive(now) {
  if (!demoOn) return;
  const dt = Math.min(0.05, (now - demoLast) / 1000);
  demoLast = now;
  const age = (now - since) / 1000, anomaly = paint(now);
  const speed = part === 0 ? 34 : part === 1 ? Math.min(34 + age * 12, 110) : 64 * (anomaly?.pace ?? 1); // percent a second
  demo.y += demo.dir * speed * dt;
  const up = demo.dir < 0, lane = up ? demo.top : demo.bottom;
  if (!demo.tapped && (up ? demo.y < MIDDLE - 4 : demo.y > MIDDLE + 4) && lane !== Number(demo.white)) {
    demo.top ^= 1;
    demo.bottom ^= 1;
    demo.swapped = now;
    demo.tapped = true;
  }
  if (up ? demo.y <= TOUCH_TOP : demo.y >= TOUCH_BOTTOM) {
    demo.y = up ? TOUCH_TOP : TOUCH_BOTTOM;
    demo.dir *= -1;
    demo.score += 1;
    demo.white = Math.random() < 0.5; // a new colour as it turns, as in the game
    demo.tapped = false;
    demo.hit = { y: up ? TOP : BOTTOM, at: now };
  }
  requestAnimationFrame(drive);
}

let inView = false;
function rouse() {
  // Until the film has a picture, the window already shows the board playing, never an empty frame.
  const want = inView && p > (film.readyState > 2 && !film.hidden ? -0.6 : -1.4) && p < 2.75 && !document.hidden;
  if (reduced.matches) return paint(performance.now());
  if (want && !demoOn) {
    demoOn = true;
    demoLast = performance.now();
    requestAnimationFrame(drive);
  } else if (!want) demoOn = false;
}

new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  rouse();
}).observe(story);
document.addEventListener('visibilitychange', rouse);

addEventListener('scroll', tell, { passive: true });
addEventListener('resize', () => { measure(); tell(); });
measure();
tell();

/* ---------- Your run ---------- */

// The game itself, small: tap to swap both pairs, the ball takes a new colour each time it turns,
// it must meet its own colour in the lane. Every 15 points a Rift speeds it up for a moment.
const field = $('[data-field]'), canvas = $('canvas', field), note = $('[data-note]', field);
const ctx = canvas.getContext('2d');
const KEY = 'holy-shift-best';
let best = 0;
try { best = Number(localStorage.getItem(KEY)) || 0; } catch { /* storage may be off */ }

const game = { state: 'ready', score: 0, y: 0, dir: -1, speed: 0, white: false, top: 0, bottom: 0, swapped: -1e9, pops: [], rift: 0, ended: -1e9 };
let W = 0, H = 0, R = 0, running = false, visible = false, last = 0;

const size = () => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = field.clientWidth;
  H = field.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  R = Math.min(W * 0.085, 38);
};

const lanes = () => {
  const yTop = H * 0.26, yBottom = H * 0.72, br = R * 0.4;
  return { yTop, yBottom, br, hitTop: yTop + R + br, hitBottom: yBottom - R - br, middle: (yTop + yBottom) / 2 };
};

const say = (html) => { note.innerHTML = html; };
const ready = () => say(`Tap to start<small>${best ? `Best ${best}` : 'Space works too'}</small>`);

function start(now) {
  const { middle } = lanes();
  Object.assign(game, { state: 'live', score: 0, y: middle, dir: -1, speed: H * 0.42, white: Math.random() < 0.5, top: Math.random() < 0.5 ? 1 : 0, bottom: Math.random() < 0.5 ? 1 : 0, pops: [], rift: 0 });
  say('');
  wake(now);
}

function end(now) {
  game.state = 'over';
  game.ended = now;
  if (game.score > best) {
    best = game.score;
    try { localStorage.setItem(KEY, String(best)); } catch { /* storage may be off */ }
  }
  say(`Shifted out at ${game.score}<small>Best ${best} · tap to go again</small>`);
}

function shiftIt(now) {
  if (game.state === 'ready') return start(now);
  if (game.state === 'over') return now - game.ended > 450 && start(now);
  game.top ^= 1;
  game.bottom ^= 1;
  game.swapped = now;
}

function step(dt, now) {
  const { hitTop, hitBottom, yTop, yBottom } = lanes();
  game.y += game.dir * game.speed * (now < game.rift ? 1.7 : 1) * dt;
  const up = game.dir < 0;
  if (up ? game.y > hitTop : game.y < hitBottom) return;
  game.y = up ? hitTop : hitBottom;
  const lane = up ? game.top : game.bottom; // 1: the white orb is in the lane
  if (lane !== Number(game.white)) return end(now);
  game.score += 1;
  game.dir *= -1;
  game.white = Math.random() < 0.5; // as in player.cs: a new colour the moment it turns, for the way back
  game.speed = Math.min(game.speed * 1.035, H * 1.5);
  game.pops.push({ y: up ? yTop : yBottom, at: now });
  if (game.score % 15 === 0) game.rift = now + 2600;
}

const sky = () => {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  [[0, '#14041f'], [0.32, '#3a0a4a'], [0.62, '#8d1066'], [0.78, '#ff3d8e'], [0.79, '#2a0732'], [1, '#1c0524']].forEach(([o, c]) => g.addColorStop(o, c));
  return g;
};

function draw(now) {
  const { yTop, yBottom, br, middle } = lanes();
  const shake = game.state === 'over' && !reduced.matches ? Math.max(0, 1 - (now - game.ended) / 320) * 7 : 0;
  ctx.save();
  ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.fillStyle = sky();
  ctx.fillRect(-10, -10, W + 20, H + 20);
  if (now < game.rift) {
    ctx.fillStyle = 'rgb(255 92 30 / 0.35)';
    ctx.fillRect(-10, -10, W + 20, H + 20);
  }
  ctx.fillStyle = '#1c0524';
  ctx.beginPath();
  [[0, 0.81], [0.12, 0.77], [0.22, 0.8], [0.36, 0.72], [0.5, 0.79], [0.62, 0.75], [0.76, 0.81], [0.88, 0.74], [1, 0.78]].forEach(([x, y], i) => (i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)));
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();

  ctx.fillStyle = 'rgb(255 255 255 / 0.28)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${Math.round(W * 0.34)}px Anton, Impact, sans-serif`;
  ctx.fillText(game.score, W / 2, middle);

  // Each pair slides into its new order over 90 ms after a tap.
  const k = reduced.matches ? 1 : clamp((now - game.swapped) / 90);
  const orbAt = (y, whiteInLane, side, isWhite) => {
    const inLane = isWhite === Boolean(whiteInLane);
    const x = mix(inLane ? W / 2 + side : W / 2, inLane ? W / 2 : W / 2 + side, k);
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fillStyle = isWhite ? '#ececec' : '#0a0a0d';
    ctx.fill();
  };
  [[yTop, game.top, -2.8 * R], [yBottom, game.bottom, 2.8 * R]].forEach(([y, lane, side]) => {
    orbAt(y, lane, side, false);
    orbAt(y, lane, side, true);
  });

  game.pops = game.pops.filter((p) => now - p.at < 320);
  game.pops.forEach((p) => {
    const t = (now - p.at) / 320;
    ctx.strokeStyle = `rgb(253 1 230 / ${1 - t})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(W / 2, p.y, R * (1 + t * 0.8), 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.shadowColor = 'rgb(255 16 180 / 0.85)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = game.white ? '#ececec' : '#0a0a0d';
  ctx.beginPath();
  ctx.arc(W / 2, game.state === 'ready' ? middle : game.y, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (now < game.rift) {
    ctx.save();
    ctx.translate(W / 2, H * 0.12);
    ctx.rotate(-0.1);
    ctx.font = `${Math.round(W * 0.15)}px Bangers, Impact, sans-serif`;
    ctx.fillStyle = '#3a0a10';
    ctx.fillText('RIFT', 3, 3);
    ctx.fillStyle = '#ffd21f';
    ctx.fillText('RIFT', 0, 0);
    ctx.restore();
  }
  if (game.state !== 'live') {
    ctx.fillStyle = 'rgb(5 3 7 / 0.45)';
    ctx.fillRect(-10, -10, W + 20, H + 20);
  }
  ctx.restore();
}

function frame(now) {
  if (!running) return;
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (game.state === 'live') step(dt, now);
  draw(now);
  // Between runs it only draws until the shake and the last pop have settled.
  if (game.state !== 'live' && now - game.ended > 400 && !game.pops.length) running = false;
  else requestAnimationFrame(frame);
}

function wake(now = performance.now()) {
  if (running || !visible) return;
  running = true;
  last = now;
  requestAnimationFrame(frame);
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) wake();
  else running = false;
}).observe(field);

field.addEventListener('pointerdown', (event) => {
  if (event.button > 0) return;
  event.preventDefault();
  field.focus({ preventScroll: true });
  shiftIt(performance.now());
  wake();
});

const onField = () => {
  const { top: y, bottom, height } = field.getBoundingClientRect();
  return y > -height * 0.25 && bottom < innerHeight + height * 0.25;
};

// Space plays while the game is on screen, focused or not, rather than throwing the page down a screen.
addEventListener('keydown', (event) => {
  const own = document.activeElement === field;
  if (!(event.key === ' ' && onField()) && !(own && event.key === 'Enter')) return;
  if (!own && event.target.closest?.('a, button, input, textarea')) return;
  event.preventDefault();
  if (!event.repeat) {
    shiftIt(performance.now());
    wake();
  }
});

addEventListener('resize', () => { size(); draw(performance.now()); });
size();
ready();
// The score and the Rift are drawn in the page's own faces, so draw again once they are in.
document.fonts.load('40px Anton').then(() => document.fonts.load('40px Bangers')).finally(() => draw(performance.now()));
draw(performance.now());
