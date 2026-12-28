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

export const hasAerial = Boolean(IMAGERY.key && PROVIDERS[IMAGERY.provider]);

// The sharpest level differs by place. Asking for a deeper one returns blank tiles,
// so there is one source per level and the ground being visited picks which is shown.
export const LEVELS = [17, 18, 19];

export function aerialSource(level) {
  return { type: 'raster', maxzoom: level, ...PROVIDERS[IMAGERY.provider](IMAGERY.key) };
}
