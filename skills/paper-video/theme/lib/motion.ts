import { Easing, interpolate } from 'remotion';

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const progress = (frame: number, start: number, end: number, easing = easeOutCubic) => {
  if (end <= start) return frame >= start ? 1 : 0;
  return easing(clamp((frame - start) / (end - start)));
};
export const rise = (frame: number, start: number, distance = 24, duration = 18) => {
  const p = progress(frame, start, start + duration);
  return { opacity: p, transform: `translate3d(0, ${mix(distance, 0, p)}px, 0)` };
};
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
export const ramp = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
