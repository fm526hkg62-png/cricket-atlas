import { IMAGERY } from '../config.js';

const PROVIDERS = {
  esri: key => ({
    tiles: [`https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${encodeURIComponent(key)}`],
    tileSize: 256,
    attribution: 'Powered by <a href="https://www.esri.com">Esri</a> | Esri, Vantor, Earthstar Geographics, and the GIS User Community',
  }),
  maptiler: key => ({
    tiles: [`https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key=${encodeURIComponent(key)}`],
    tileSize: 512,
    attribution: '<a href="https://www.maptiler.com/copyright/">© MapTiler</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>',
  }),
};

// Roads, towns and villages drawn on a clear background, to lie over the aerial view.
// The tiles are 512 pixels wide; showing them a little smaller keeps the writing crisp on sharp screens.
const PLACES = {
  esri: key => ({
    tiles: [`https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/labels/static/tile/{z}/{y}/{x}?token=${encodeURIComponent(key)}`],
    tileSize: devicePixelRatio > 1.5 ? 400 : 512,
    maxzoom: 19,
    attribution: 'Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors, and the GIS User Community',
  }),
};

export const hasPlaces = Boolean(IMAGERY.key && PLACES[IMAGERY.provider]);

// They come in as the visitor zooms.
export const PLACES_FROM = 5.5;
export const PLACES_FADE = ['interpolate', ['linear'], ['zoom'], PLACES_FROM, 0, PLACES_FROM + 0.7, 1];

export const placesSource = () => ({ type: 'raster', ...PLACES[IMAGERY.provider](IMAGERY.key) });

export const hasAerial = Boolean(IMAGERY.key && PROVIDERS[IMAGERY.provider]);

// The sharpest level differs by place. Asking for a deeper one returns blank tiles,
// so there is one source per level and the ground being visited picks which is shown.
export const LEVELS = [17, 18, 19];

export function aerialSource(level) {
  return { type: 'raster', maxzoom: level, ...PROVIDERS[IMAGERY.provider](IMAGERY.key) };
}

// The provider's credit line, for pictures shown outside the map.
export const aerialCredit = hasAerial ? PROVIDERS[IMAGERY.provider](IMAGERY.key).attribution : '';

// A small still picture made of map tiles, centred on the ground, for a card without a photo.
export function aerialTiles(lat, lon, z, width, height) {
  const n = 2 ** z, x = (lon + 180) / 360 * n, y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n;
  const [url] = PROVIDERS[IMAGERY.provider](IMAGERY.key).tiles, out = [];
  for (let i = Math.floor(x - width / 512); i <= x + width / 512; i++) {
    for (let j = Math.floor(y - height / 512); j <= y + height / 512; j++) {
      const img = new Image();
      img.alt = '';
      img.src = url.replace('{z}', z).replace('{x}', i).replace('{y}', j);
      img.style.left = `${Math.round((i - x) * 256 + width / 2)}px`;
      img.style.top = `${Math.round((j - y) * 256 + height / 2)}px`;
      out.push(img);
    }
  }
  return out;
}
