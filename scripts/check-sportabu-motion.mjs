// Run: node scripts/check-sportabu-motion.mjs
// The numbers are the app's own (Sportabu docs/app/opening-motion.md); a drifted port fails here.
import assert from 'node:assert/strict';
import { pull, spring, PENDULUM } from '../src/scripts/sportabu-motion.js';

const near = (value, expected, slack, what) => assert.ok(Math.abs(value - expected) <= slack, `${what}: ${value}, expected ${expected}`);
const range = (from, to, step, read) => Array.from({ length: Math.round((to - from) / step) }, (_, i) => read(from + i * step));

// The tag: released 30° out with a 60°/s push, about 20° on the far side, under 1.5° by 3 s.
const tag = { x: 30, v: -60 };
const swing = range(0, 4, 1 / 240, () => (pull(tag, 0, PENDULUM, 1 / 240), tag.x));
near(Math.min(...swing), -20, 2, 'first far swing');
assert.ok(Math.max(...swing.slice(720).map(Math.abs)) < 1.5, 'settled after 3 s');

const card = { x: 180, v: 0 };
for (let i = 0; i < 240; i++) pull(card, 0, spring(0.62, 0.15), 1 / 240);
near(card.x, 0, 1, 'card lands face up');
console.log('sportabu motion ok');
