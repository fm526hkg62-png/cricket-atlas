// Where the sun stands. Method: the equations of NOAA's Solar Calculator, which follow Jean Meeus, "Astronomical Algorithms" (1991), chapters 25 and 28.
// Good to about a hundredth of a degree for any year the atlas covers. Bearings are from true north.
import { wrap } from './geo.js';
const rad = Math.PI / 180, MINUTE = 6e4, HOUR = 36e5;

// time: milliseconds since 1970, in universal time. lift: the height seen, with the air's bending of the light.
export function sunAt(time, lat, lon) {
  const T = (time / 864e5 + 2440587.5 - 2451545) / 36525;
  const L = wrap(280.46646 + T * (36000.76983 + T * 0.0003032)), M = (357.52911 + T * (35999.05029 - 0.0001537 * T)) * rad, e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = Math.sin(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * M) * (0.019993 - 0.000101 * T) + Math.sin(3 * M) * 0.000289;
  const node = (125.04 - 1934.136 * T) * rad, seen = (L + C - 0.00569 - 0.00478 * Math.sin(node)) * rad;
  const tilt = (23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(node)) * rad;
  const dec = Math.asin(Math.sin(tilt) * Math.sin(seen));
  const y = Math.tan(tilt / 2) ** 2, l = 2 * L * rad;
  const even = 4 / rad * (y * Math.sin(l) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(l) - 0.5 * y * y * Math.sin(2 * l) - 1.25 * e * e * Math.sin(2 * M)); // the equation of time, in minutes
  const minutes = ((time % 864e5) + 864e5) % 864e5 / MINUTE, hour = (wrap((minutes + even + 4 * lon) / 4) - 180) * rad;
  const p = lat * rad, up = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(hour)) / rad;
  const bearing = wrap(Math.atan2(Math.sin(hour), Math.cos(hour) * Math.sin(p) - Math.tan(dec) * Math.cos(p)) / rad + 180);
  return { bearing, up, lift: up + bend(up) };
}

// How much the air raises the sun's image, in degrees.
function bend(h) {
  if (h > 85) return 0;
  const t = Math.tan(h * rad);
  const s = h > 5 ? 58.1 / t - 0.07 / t ** 3 + 0.000086 / t ** 5 : h > -0.575 ? 1735 + h * (-518.2 + h * (103.4 + h * (-12.79 + h * 0.711))) : -20.774 / t;
  return s / 3600;
}

/* ---------- Clocks ---------- */

const clocks = new Map();
// Minutes ahead of universal time. Clock times follow today's time zones and summer-time rules, so the offset is that of the same day in one fixed year,
// the same one the wind files are made with.
const CLOCKS = 2026;
function ahead(tz, date) {
  const [, m, d] = date.split('-').map(Number), noon = Date.UTC(CLOCKS, m - 1, d, 12);
  if (!clocks.has(tz)) clocks.set(tz, new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
  const p = Object.fromEntries(clocks.get(tz).formatToParts(noon).map(x => [x.type, +x.value]));
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - noon) / MINUTE;
}

// One day at one place: when the sun rises and sets by the local clock, in minutes after midnight, and where it is at any of them.
export function dayAt(date, tz, [lon, lat]) {
  const [y, m, d] = date.split('-').map(Number), shift = ahead(tz, date), midnight = Date.UTC(y, m - 1, d) - shift * MINUTE;
  const at = minute => sunAt(midnight + minute * MINUTE, lat, lon);
  const clock = time => (time - midnight) / MINUTE, noon = Date.UTC(y, m - 1, d, 12) - lon * 4 * MINUTE; // the middle of the day by the sun, near enough
  // The sun rises and sets when its middle stands 0.833 degrees under the horizon.
  const cross = (dark, light) => { if (sunAt(dark, lat, lon).up > -0.833 || sunAt(light, lat, lon).up < -0.833) return null; for (let i = 0; i < 30; i++) { const half = (dark + light) / 2; if (sunAt(half, lat, lon).up < -0.833) dark = half; else light = half; } return clock(light); };
  return { date, at, rise: cross(noon - 12 * HOUR, noon), set: cross(noon + 12 * HOUR, noon) };
}

export const clock = minutes => { const m = Math.round(minutes); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
