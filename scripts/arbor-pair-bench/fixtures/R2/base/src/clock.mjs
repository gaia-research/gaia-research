export function createClock(start = 0) {
  let t = start;
  return { now: () => t, advance(ms) { t += ms; return t; } };
}
