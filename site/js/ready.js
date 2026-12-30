// What the live atlas shows of the later additions. Each is switched on once its records have passed their check; the preview shows them all.
const LIVE = { descriptions: false, scores: false, weather: false }, ON_RECORD = { descriptions: true, scores: true, weather: false };
export const READY = location.hostname.endsWith('github.io') && !location.pathname.includes('/preview/') ? LIVE : ON_RECORD;
