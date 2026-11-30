// CSS animation helpers. Every animation goes through anim() so a preview
// can freeze the whole picture at one moment (see --freeze in static.mjs).

let freezeAt = null;
export const setFreeze = (t) => {
  freezeAt = t;
};
export const frozen = () => freezeAt != null;
/** SMIL animations cannot be paused from CSS; start them in the past instead. */
export const smilBegin = () => (freezeAt == null ? "" : ` begin="-${freezeAt}s"`);

const p = (v) => Math.round(v * 1000) / 1000;

/** The `animation:` declaration, or a paused one at the freeze time. */
export function anim(name, dur, { delay = 0, timing = "linear", count = "infinite" } = {}) {
  const base = `animation:${name} ${p(dur)}s ${timing} ${p(delay - (freezeAt ?? 0))}s ${count} both`;
  return freezeAt == null ? base : `${base};animation-play-state:paused`;
}

/**
 * A step function over one loop of `period` seconds: `on` inside each
 * [start, end) interval, `off` outside. Use it with timing "step-end".
 */
export function stepKeyframes(name, period, intervals, prop = "opacity", on = 1, off = 0) {
  const valueAt = (t) => (intervals.some(([a, b]) => t >= a && t < b) ? on : off);
  const times = new Set([0]);
  for (const [a, b] of intervals) {
    times.add(a);
    times.add(b);
  }
  const frames = [];
  let prev;
  for (const t of [...times].filter((t) => t >= 0 && t < period).sort((x, y) => x - y)) {
    const v = valueAt(t);
    if (v !== prev) frames.push(`${p((t / period) * 100)}%{${prop}:${v}}`);
    prev = v;
  }
  frames.push(`100%{${prop}:${prev}}`);
  return `@keyframes ${name}{${frames.join("")}}`;
}

/**
 * Keyframes from [time, cssValue, easing?] across one loop of `period`
 * seconds. An easing applies from that keyframe to the next one.
 */
export function timedKeyframes(name, period, points, prop = "transform") {
  const frames = points.map(
    ([t, v, ease]) => `${p((t / period) * 100)}%{${prop}:${v}${ease ? `;animation-timing-function:${ease}` : ""}}`,
  );
  return `@keyframes ${name}{${frames.join("")}}`;
}

/** Stillness when the viewer asks for it. Every picture is complete at rest. */
export const reducedMotion = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
