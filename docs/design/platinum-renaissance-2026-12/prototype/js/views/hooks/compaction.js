// Page hook: The context compaction report (research/context-compaction-phase-2).
// Runs once, after the production page has rendered and the shared frame
// (js/views/read.js) has been applied. `page` is the rendered page region;
// `ctx` is { key, kind, params, data, icon, stamp, esc }. Return a cleanup
// function if you add listeners, observers or timers.
export default function hook(page, ctx) {}
