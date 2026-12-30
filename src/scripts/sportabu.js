// Sportabu's materials and objects, ported from the app: OpeningFoil, PitchMarkings, TradingCard, PassTag, PackOpening.
import { clamp, mix, pull, spring, PENDULUM } from './sportabu-motion.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rad = (degrees) => degrees * Math.PI / 180;

/* ---------- Foil ---------- */

const METAL = {
  blue: ['#112C53', '#2467B4', '#468ABD', '#124C96', '#1C5EB0', '#0B2C60'],
  electric: ['#0B3FA8', '#1A6BFF', '#8CC8FF', '#2F80FF', '#1456E0', '#0B3A9C'],
  red: ['#6E0C10', '#B3221F', '#FF9C8C', '#D9302C', '#E2403A', '#7A0F12'],
  green: ['#0A4A24', '#178A47', '#9CF0B8', '#1FA455', '#2DB463', '#0B5A2A'],
  purple: ['#24105E', '#5A33D6', '#C7B4FF', '#7B4DFF', '#8A5CFF', '#2A1270'],
  pink: ['#6A0F38', '#C93A72', '#FFB6CF', '#F0508C', '#F2639A', '#7A1240'],
  ember: ['#3A1407', '#7E2E0E', '#D88A33', '#8C3A12', '#E9A447', '#4A1A08'],
  silver: ['#D2E4DC', '#EBEFE2', '#CDDDE8', '#EEE4EE', '#EFF1D9', '#D0E3DB', '#E7EDE6'],
};
const SPECTRUM = ['169 147 234', '116 182 255', '132 242 224', '220 248 170', '255 211 134', '240 158 185'];
const INK = '23 38 60';

/** Brushed foil under one light. `angle` and `pitch` are degrees away from facing the viewer; `rainbow` over 1 deepens the beam and turns its cuts white. */
export function drawFoil(ctx, w, h, finish, angle = 0, pitch = 0, rainbow = 1) {
  const silver = finish === 'silver', blue = finish === 'blue';
  const lateral = Math.sin(rad(angle)), lean = Math.sin(rad(pitch));
  const highlight = Math.max(0, Math.cos(rad(angle) - 0.38 + lean * 0.4)) ** 9;
  const beam = { x: w * (0.45 + 0.71 * lateral), y: h * (0.53 - lean * 0.6) };
  const fill = (from, to, stops) => {
    const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    stops.forEach(([at, color]) => gradient.addColorStop(at, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  };
  const along = (amount) => ({ x: beam.x + 0.83 * amount * w, y: beam.y + 0.56 * amount * w });
  const even = (colors) => colors.map((color, i) => [i / (colors.length - 1), color]);

  const shift = silver ? lateral * w * 0.45 : 0;
  fill({ x: shift, y: 0 }, { x: w + shift, y: h }, even(METAL[finish]));
  fill(along(-0.38), along(0.38), [
    [0, 'rgb(255 255 255 / 0)'],
    [0.28, 'rgb(255 255 255 / 0.09)'],
    [0.48, `rgb(245 251 255 / ${0.12 + highlight * 0.49})`],
    [0.54, `rgb(220 236 245 / ${0.18 + highlight * 0.22})`],
    [0.76, `rgb(${INK} / 0.14)`],
    [1, `rgb(${INK} / 0)`],
  ]);
  const diffracted = Math.min(0.95, (0.19 + 0.37 * Math.abs(lateral) + 0.25 * highlight) * (silver ? 0.24 : 1) * rainbow);
  fill(along(-0.12), along(0.29), even([
    `rgb(${SPECTRUM[0]} / 0)`, ...SPECTRUM.map((c) => `rgb(${c} / ${diffracted})`), `rgb(${SPECTRUM[5]} / 0)`,
  ]));

  // Fine grooves, then the micro cuts: those in the beam light up in spectrum order.
  const { grooves, cuts, dark, lit } = grain(w, h, ctx.getTransform().a);
  const stamp = (sheet, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sheet.canvas, 0, 0, w, h);
  };
  stamp(grooves, silver ? 0.05 : blue ? 0.13 : 0.17);
  stamp(dark, silver ? 0.05 : blue ? 0.24 : 0.18);
  const from = along(-0.13), to = along(0.25);
  const band = lit.createLinearGradient(from.x, from.y, to.x, to.y);
  ['255 255 255', ...SPECTRUM, '255 255 255'].forEach((color, i) => band.addColorStop(i / 7, `rgb(${rainbow > 1 ? '255 255 255' : color} / ${i % 7 ? 1 : 0})`));
  lit.globalCompositeOperation = 'copy';
  lit.fillStyle = band;
  lit.fillRect(0, 0, w, h);
  lit.globalCompositeOperation = 'destination-in';
  lit.drawImage(cuts.canvas, 0, 0, w, h);
  stamp(lit, silver ? 0.14 : blue ? 0.62 : 0.69);
  ctx.globalAlpha = 1;
}

const grains = new Map();

/** The grooves and cuts in a sheet of foil. They never move, only the light does, so each size is drawn once. */
function grain(w, h, ratio) {
  const key = `${w} ${h} ${ratio}`;
  if (grains.has(key)) return grains.get(key);
  const sheet = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    return ctx;
  };
  const grooves = sheet();
  grooves.beginPath();
  for (let x = -h * 0.64; x <= w; x += 3.2) { grooves.moveTo(x, h); grooves.lineTo(x + h * 0.64, 0); }
  grooves.strokeStyle = '#fff';
  grooves.lineWidth = 0.43;
  grooves.stroke();

  const marks = new Path2D();
  for (let row = 0; row < h / 5.8; row++) {
    for (let column = 0; column < w / 5.8; column++) {
      const seed = (Math.imul(row, 73856093) ^ Math.imul(column, 19349663)) >>> 0;
      if (seed % 3 === 0) continue;
      const x = column * 5.8 + 1 + (seed % 8) * 0.42, y = row * 5.8 + 1 + ((seed >> 3) & 7) * 0.4;
      const width = 1.4 + (((seed >> 6) >>> 0) % 5) * 0.47, height = 0.45 + ((seed >> 9) & 3) * 0.21;
      marks.moveTo(x, y);
      marks.lineTo(x + width, y - 0.32 * width);
      marks.lineTo(x + width - 0.48, y + height - 0.32 * width);
      marks.lineTo(x - 0.48, y + height);
      marks.closePath();
    }
  }
  const cuts = sheet(), dark = sheet();
  cuts.fillStyle = '#fff';
  cuts.fill(marks);
  dark.fillStyle = `rgb(${INK})`;
  dark.fill(marks);
  const made = { grooves, cuts, dark, lit: sheet() };
  grains.set(key, made);
  return made;
}

/** The soft white band that crosses a turning card. */
function drawReflection(ctx, w, h, yaw, pitch, opacity) {
  const swing = Math.sin(rad(yaw)), lean = Math.sin(rad(pitch));
  const strength = Math.min(1, Math.abs(swing) * 0.83 + Math.abs(lean) * 1.45) * opacity;
  if (strength < 0.01) return;
  const band = w * 0.43;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = strength;
  ctx.translate((0.48 + 0.84 * swing) * w, (0.48 - lean) * h);
  ctx.rotate(rad(36 + 18 * lean));
  const gradient = ctx.createLinearGradient(-band / 2, 0, band / 2, 0);
  [[0, 'rgb(127 196 217 / 0)'], [0.3, 'rgb(127 196 217 / 0.15)'], [0.49, 'rgb(255 255 255 / 0.62)'],
    [0.53, 'rgb(203 223 234 / 0.34)'], [0.64, 'rgb(255 255 255 / 0.13)'], [1, 'rgb(255 255 255 / 0)']]
    .forEach(([at, color]) => gradient.addColorStop(at, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(-band / 2, -h * 1.35, band, h * 2.7);
  ctx.restore();
}

/** The pitch printed on a card's back. */
export function drawPitch(ctx, w, h, color = '#9ACABB') {
  const left = w * 0.0625, top = h * 0.045, pw = w - 2 * left, ph = h - 2 * top, cx = w / 2, cy = h / 2;
  const circle = pw * 0.192, arc = pw * 0.13, spot = ph * 0.1, box = ph * 0.139;
  const half = Math.acos((box - spot) / arc);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, pw, ph, 3);
  ctx.moveTo(left, cy); ctx.lineTo(left + pw, cy);
  ctx.moveTo(cx + circle, cy); ctx.arc(cx, cy, circle, 0, 2 * Math.PI);
  for (const [edge, way] of [[top, 1], [top + ph, -1]]) {
    for (const [width, depth] of [[pw * 0.446, box], [pw * 0.17, ph * 0.052]]) {
      ctx.moveTo(cx - width / 2, edge); ctx.lineTo(cx - width / 2, edge + way * depth);
      ctx.lineTo(cx + width / 2, edge + way * depth); ctx.lineTo(cx + width / 2, edge);
    }
    const y = edge + way * spot, facing = way * Math.PI / 2;
    ctx.moveTo(cx + arc * Math.cos(facing - half), y + arc * Math.sin(facing - half));
    ctx.arc(cx, y, arc, facing - half, facing + half);
  }
  ctx.stroke();
  ctx.beginPath();
  for (const y of [top + spot, top + ph - spot]) { ctx.moveTo(cx + 1.6, y); ctx.arc(cx, y, 1.6, 0, 2 * Math.PI); }
  ctx.fill();
}

/** A canvas sized to its box, in CSS pixels. */
export function surface(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(w * ratio), height = Math.round(h * ratio);
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w, h };
}

const layer = (className) => {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
};

/* ---------- One clock, one light ---------- */

// The app reads the phone's tilt; here the pointer tilts the light, and scrolling past a card does the rest.
export const light = { x: 0, y: 0 };
const aim = { x: 0, y: 0 };
const actors = new Map();
let frame = 0, last = 0;

const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
  const actor = actors.get(entry.target);
  actor.visible = entry.isIntersecting;
  if (actor.visible) wake();
}), { rootMargin: '80px' });

/** Starts the clock; it stops itself once nothing moves. */
export function wake() {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

function tick(now) {
  frame = 0;
  const dt = clamp((now - last) / 1000, 0, 1 / 15);
  last = now;
  const follow = 1 - Math.exp(-dt / 0.12);
  light.x += (aim.x - light.x) * follow;
  light.y += (aim.y - light.y) * follow;
  let moving = Math.abs(aim.x - light.x) + Math.abs(aim.y - light.y) > 0.002;
  for (const actor of actors.values()) if (actor.visible && actor.step(dt, now / 1000)) moving = true;
  if (moving) frame = requestAnimationFrame(tick);
}

/** Puts an object on the clock: `step(dt, time)` runs while `el` is near the window, and again while it returns true. */
export function stage(actor, el) {
  actors.set(el, actor);
  seen.observe(el);
}

if (!reduced.matches) {
  addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    aim.x = clamp(event.clientX / innerWidth * 2 - 1, -1, 1);
    aim.y = clamp(event.clientY / innerHeight * 2 - 1, -1, 1);
    wake();
  }, { passive: true });
}
addEventListener('scroll', wake, { passive: true });
let wide = innerWidth;
addEventListener('resize', () => {
  // A phone's browser bar folding away is a resize too, but no foil changes size with it.
  if (innerWidth === wide && matchMedia('(pointer: coarse)').matches) return;
  wide = innerWidth;
  grains.clear();
  for (const actor of actors.values()) actor.drawn = null;
  wake();
});

/** Draws every foil once while the page is idle, so none is made for the first time in the middle of a scroll. */
export function warm() {
  const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 60)); // Safari has no idle callback
  const queue = [...actors.values()].filter((actor) => actor.foils);
  const next = () => {
    const actor = queue.shift();
    if (!actor) return;
    for (const canvas of actor.foils) {
      const { ctx, w, h } = surface(canvas);
      if (w) drawFoil(ctx, w, h, 'blue');
    }
    actor.drawn = null;
    if (actor.visible) wake();
    idle(next);
  };
  idle(next);
}

/** Where the object sits in the window, as a light offset, so foil glints while the page scrolls. */
export const scrolled = (el) => {
  if (reduced.matches) return 0;
  const box = el.getBoundingClientRect();
  return clamp((box.top + box.height / 2) / innerHeight - 0.5, -0.8, 0.8) * 0.7;
};

/* ---------- Card ---------- */

const TURN = spring(0.62, 0.15); // the hand-off turn
const EDGE = { electric: '#CFE6FF', red: '#FFC2B8', green: '#D6F5DA', purple: '#E2D8FF', pink: '#FFD3E2', silver: '#FFFFFF' };

export class Card {
  constructor(el) {
    this.el = el;
    this.turn = el.querySelector('.card__turn');
    this.sides = [el.querySelector('.card__face'), el.querySelector('.card__back')];
    this.plate = layer('foil');
    this.back = layer('foil');
    this.foils = [this.plate, this.back];
    el.querySelector('.card__plate').prepend(this.plate);
    el.querySelector('.card__back').prepend(this.back);
    this.edge = document.createElement('i');
    this.edge.className = 'card__edge';
    el.append(this.edge);
    this.body = { x: 'down' in el.dataset ? 180 : 0, v: 0 };
    this.target = this.body.x;
    this.finish = el.dataset.finish || 'electric';
    this.pose();
    stage(this, el);
  }

  get finish() { return this.el.dataset.finish; }
  set finish(name) {
    this.el.dataset.finish = name;
    this.el.style.setProperty('--edge', EDGE[name]);
    this.drawn = null;
    wake();
  }

  /** Multiples of 180: even is face up. `at` jumps there first; `foil` is put on while the card is edge-on. */
  turnTo(target, at, foil) {
    if (at !== undefined) this.body = { x: at, v: 0 };
    this.target = target;
    this.foil = foil;
    if (reduced.matches) { this.body = { x: target, v: 0 }; this.pose(); this.change(); }
    this.drawn = null;
    wake();
  }

  change() {
    if (this.foil && this.foil !== this.finish) this.finish = this.foil;
    this.foil = null;
  }

  pose() {
    const yaw = this.body.x;
    this.turn.style.transform = `rotate(${-11 * Math.sin(rad(yaw))}deg) rotateY(${yaw}deg)`;
    // Safari shows the far side for a few frames when a turn starts, whatever backface-visibility says.
    const up = Math.cos(rad(yaw)) >= 0;
    this.sides.forEach((side, i) => { side.style.visibility = up === !i ? '' : 'hidden'; });
    this.edge.style.opacity = Math.max(0, 1 - Math.abs(Math.cos(rad(yaw))) * 9);
    this.edge.style.rotate = `${-11 * Math.sin(rad(yaw))}deg`;
  }

  step(dt) {
    const turning = Math.abs(this.target - this.body.x) > 0.05 || Math.abs(this.body.v) > 0.5;
    if (turning) {
      for (let i = 0; i < 4; i++) pull(this.body, this.target, TURN, dt / 4);
      this.pose();
      if (this.foil && Math.abs(this.target - this.body.x) < 90) this.change();
    } else this.body.x = this.target;
    if (this.el.style.visibility === 'hidden') return turning; // the story hides a card it isn't using
    const tilt = light.x + scrolled(this.el) + (this.lean ?? 0);
    const yaw = this.body.x, up = Math.cos(rad(yaw)) >= 0;
    const key = `${up}${Math.round(yaw * 2)}|${Math.round(tilt * 60)}|${Math.round(light.y * 40)}`;
    if (key !== this.drawn) {
      this.drawn = key;
      const { ctx, w, h } = surface(up ? this.plate : this.back);
      if (w) up ? this.drawPlate(ctx, w, h, yaw, tilt) : this.drawBack(ctx, w, h, yaw - 180, tilt);
    }
    return turning;
  }

  drawPlate(ctx, w, h, yaw, tilt) {
    drawFoil(ctx, w, h, this.finish, yaw + tilt * 42, light.y * 24);
    if (this.finish !== 'silver') { ctx.fillStyle = 'rgb(0 0 0 / 0.14)'; ctx.fillRect(0, 0, w, h); }
    ctx.fillStyle = 'rgb(140 200 255 / 0.55)';
    ctx.fillRect(0, h * 0.945, w, 1);
    drawReflection(ctx, w, h, yaw + tilt * 12, light.y * 8, 0.22);
  }

  drawBack(ctx, w, h, yaw, tilt) {
    drawFoil(ctx, w, h, this.finish === 'electric' ? 'blue' : this.finish, yaw + tilt * 42, light.y * 24);
    drawPitch(ctx, w, h);
    drawReflection(ctx, w, h, yaw + tilt * 12, light.y * 8, 0.55);
  }
}

/** Puts a footballer on a card. */
export function deal(el, { name, words }) {
  el.querySelector('.card__plate b').textContent = name;
  el.querySelector('.card__words').replaceChildren(...words.map((word) => {
    const item = document.createElement('li');
    item.textContent = word;
    return item;
  }));
}

/* ---------- Accreditation tag ---------- */

/** `data-strap` is the lanyard's length over the card in the app's points (the card is 52 × 70); --u scales it. */
export class Tag {
  constructor(el) {
    const strap = Number(el.dataset.strap || 30);
    const spread = Number(el.dataset.spread || 13);
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--strap', strap);
    const line = (side) => `<path d="M${32 + side * spread} 0L${32 + side * 3} ${strap - 8}"/>`;
    el.innerHTML = `
      <svg class="tag__straps" viewBox="0 0 64 ${strap}">${line(1)}${line(-1)}</svg>
      <i class="tag__clip"></i>
      <div class="tag__card"><i class="tag__slot"></i><b>PASS</b><span>Sportabu</span></div>`;
    this.el = el;
    this.card = el.querySelector('.tag__card');
    this.foil = layer('foil');
    this.foils = [this.foil];
    this.card.prepend(this.foil);
    this.body = reduced.matches ? { x: 0, v: 0 } : { x: 30, v: -60 };
    this.held = null;
    el.addEventListener('pointerdown', (event) => {
      if (reduced.matches || !event.target.closest('.tag__card')) return;
      el.setPointerCapture(event.pointerId);
      el.style.rotate = '0deg'; // the pivot, measured while it hangs straight
      const box = el.getBoundingClientRect();
      this.pivot = { x: box.left + box.width / 2, y: box.top };
      this.held = { offset: this.bearing(event) - this.body.x, moved: false };
      this.card.classList.add('is-pressed');
      wake();
    });
    el.addEventListener('pointermove', (event) => {
      if (!this.held) return;
      const angle = clamp(this.bearing(event) - this.held.offset, -34, 34);
      this.held.moved ||= Math.abs(angle - this.body.x) > 1;
      this.held.angle = angle;
      wake();
    });
    const release = () => {
      if (!this.held) return;
      // A tap kicks it, as in the app; a drag lets go with the hand's own speed.
      if (!this.held.moved) this.body.v += this.body.v < 0 ? -55 : 55;
      this.held = null;
      this.card.classList.remove('is-pressed');
      wake();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    stage(this, el);
  }

  /** The pointer's angle about the pivot, in the direction the tag swings. */
  bearing(event) {
    return -Math.atan2(event.clientX - this.pivot.x, Math.max(20, event.clientY - this.pivot.y)) * 180 / Math.PI;
  }

  /** Hangs it again from 30° out. */
  hang() { if (!reduced.matches) { this.body = { x: 30, v: -60 }; wake(); } }

  step(dt, time) {
    const still = reduced.matches;
    if (!still) {
      if (this.held?.angle !== undefined && dt) {
        this.body.v = clamp((this.held.angle - this.body.x) / dt, -240, 240);
        this.body.x = this.held.angle;
      } else if (!this.held) {
        const rest = -light.x * 6 + 1.6 * Math.sin(time * 1.3) + 0.7 * Math.sin(time * 0.53 + 1);
        for (let i = 0; i < 4; i++) pull(this.body, rest, PENDULUM, dt / 4);
      }
    }
    const swing = this.body.x;
    this.el.style.rotate = `${swing}deg`;
    if (still && this.drawn) return false;
    this.drawn = true;
    const sweep = still ? 0 : Math.sin(time * 2 * Math.PI / 4.6), tilt = still ? 0 : light.x;
    const { ctx, w, h } = surface(this.foil);
    drawFoil(ctx, w, h, 'silver', tilt * 42 + sweep * 45 + swing * 2.5, light.y * 24);
    const phase = (still ? 0 : time / 7) + tilt * 0.35 + swing / 40;
    const film = ctx.createConicGradient(phase * 2 * Math.PI,
      w * (0.3 + 0.4 * Math.cos(phase * 2 * Math.PI)), h * (0.5 + 0.3 * Math.sin(phase * 2 * Math.PI)));
    const slide = tilt * 0.3 + sweep * 0.25;
    const sheet = ctx.createLinearGradient(w * (slide - 0.4), 0, w * (1.4 + slide), h);
    [...SPECTRUM, SPECTRUM[0]].forEach((color, i) => {
      film.addColorStop(i / 6, `rgb(${color} / 0.2)`);
      sheet.addColorStop(i / 6, `rgb(${color} / 0.22)`);
    });
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = film;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = sheet;
    ctx.fillRect(0, 0, w, h);
    return !still;
  }
}

/* ---------- Pack ---------- */

const SEAL = 0.13;

/** A sealed foil pack: drag along the seal to tear it (or press it), then `onOpen` runs. */
export class Pack {
  constructor(el, onOpen) {
    this.el = el;
    this.onOpen = onOpen;
    this.tear = 0;
    this.foils = this.faces = ['pack__body', 'pack__strip'].map((name) => {
      const canvas = layer(name);
      el.append(canvas);
      return canvas;
    });
    this.glow = document.createElement('i');
    this.glow.className = 'pack__glow';
    this.finger = document.createElement('i');
    this.finger.className = 'pack__finger';
    el.append(this.glow, this.finger);

    let from = null;
    el.addEventListener('pointerdown', (event) => {
      if (this.opened) return;
      from = event.clientX;
      el.setPointerCapture(event.pointerId);
      el.classList.add('is-held');
    });
    el.addEventListener('pointermove', (event) => {
      if (from === null || this.opened) return;
      this.pull(clamp((event.clientX - from) / (el.clientWidth * 0.9)));
    });
    const release = () => {
      if (from === null) return;
      from = null;
      el.classList.remove('is-held');
      if (this.tear > 0.5) this.open();
      else this.pull(0);
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    // Keyboard, and a plain click that never became a drag.
    el.addEventListener('click', () => { if (this.tear < 0.06) this.run(); });
    stage(this, el);
  }

  pull(tear) {
    this.tear = tear;
    this.el.style.setProperty('--tear', tear);
    this.el.style.setProperty('--strain', reduced.matches ? 0 : Math.sin(tear * 38) * tear * 1.6);
  }

  /** Tears by itself, at the speed of a hand. */
  run() {
    if (this.opened || this.running) return;
    if (reduced.matches) return this.open();
    this.running = true;
    const start = performance.now();
    const go = (now) => {
      const t = clamp((now - start) / 460);
      this.pull(t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(go);
      else this.open();
    };
    requestAnimationFrame(go);
  }

  open() {
    if (this.opened) return;
    this.opened = true;
    this.running = false;
    this.pull(1);
    this.el.classList.add('is-open');
    this.onOpen?.();
  }

  seal() {
    this.opened = false;
    this.el.classList.remove('is-open');
    this.pull(0);
  }

  step() {
    const tilt = light.x + scrolled(this.el);
    const key = `${Math.round(tilt * 60)}|${Math.round(light.y * 40)}`;
    if (key === this.drawn) return false;
    this.drawn = key;
    for (const canvas of this.faces) {
      const { ctx, w, h } = surface(canvas);
      if (!w) continue;
      const teeth = Math.round(w / 12), step = w / teeth, depth = 7;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, depth);
      for (let i = 0; i < teeth; i++) { ctx.lineTo(step * (i + 0.5), 0); ctx.lineTo(step * (i + 1), depth); }
      ctx.lineTo(w, h - depth);
      for (let i = teeth - 1; i >= 0; i--) { ctx.lineTo(step * (i + 0.5), h); ctx.lineTo(step * i, h - depth); }
      ctx.closePath();
      ctx.clip();
      drawFoil(ctx, w, h, this.el.dataset.finish || 'electric', tilt * 42, light.y * 24);
      drawReflection(ctx, w, h, tilt * 18, light.y * 12, 0.5);
      drawPitch(ctx, w, h, 'rgb(154 202 187 / 0.5)');
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgb(255 255 255 / 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, h * SEAL); ctx.lineTo(w, h * SEAL); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fff';
      ctx.font = `${w * 0.135}px "Zen Dots"`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Sportabu', w / 2, h / 2);
      ctx.restore();
    }
    return false;
  }
}

/* ---------- Deck ---------- */

/** Real cards and their English words, from the app's deck. */
export const DECK = [
  ['Thierry Henry', 'France', 'Arsenal', 'Barcelona', 'Invincibles', 'Va va voom'],
  ['Zinedine Zidane', 'France', 'Real Madrid', 'Juventus', 'Volley', '1998'],
  ['Kylian Mbappé', 'France', 'PSG', 'Real Madrid', 'Ninja Turtle', 'Pace'],
  ['David Beckham', 'England', 'Man United', 'Free kick', 'Inter Miami', 'Goldenballs'],
  ['Cristiano Ronaldo', 'Portugal', 'Siu', 'Man United', 'Real Madrid', 'CR7'],
  ['Jude Bellingham', 'England', 'Real Madrid', 'Dortmund', 'Birmingham', 'Overhead kick'],
  ['Ronaldo Nazário', 'Brazil', 'R9', 'Inter Milan', 'Real Madrid', '2002'],
  ['Diego Simeone', 'Atlético', 'Argentina', 'Manager', 'Black suit', 'Cholo'],
  ['Estêvão', 'Brazil', 'Chelsea', 'Palmeiras', 'Messinho', 'Wonderkid'],
].map(([name, ...words]) => ({ name, words }));
