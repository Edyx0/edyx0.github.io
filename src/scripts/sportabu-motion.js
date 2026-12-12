// Sportabu's motion with the app's own constants: SwiftUI's springs and the Pass tag's pendulum (HomeSurface.swift).
// scripts/check-sportabu-motion.mjs guards them.

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (a, b, amount) => a + (b - a) * amount;
/** 0 to 1 as `t` goes from `from` to `to`, eased at both ends. */
export const between = (t, from, to) => {
  const v = clamp((t - from) / (to - from));
  return v * v * (3 - 2 * v);
};

/** SwiftUI's Spring(duration:bounce:) as stiffness and damping for a unit mass. */
export const spring = (duration, bounce) => ({
  stiffness: (2 * Math.PI / duration) ** 2,
  damping: 4 * Math.PI * (1 - bounce) / duration,
});

/** One frame of a spring (or a pendulum) toward `target`; mutates `body` {x, v}. */
export function pull(body, target, { stiffness, damping }, dt) {
  body.v += (-(body.x - target) * stiffness - body.v * damping) * dt;
  body.x += body.v * dt;
}

/** The tag: 0.9 s period, each half swing keeps about 65%. */
export const PENDULUM = { stiffness: 48, damping: 1.9 };
