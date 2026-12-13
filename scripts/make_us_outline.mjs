// Makes img/us-outline.svg: the outline of the 48 contiguous US states and DC, drawn with the same
// longitude and latitude box as the Explore map, so each place dot sits on the right spot.
// The outline is a silhouette (one shape), so the page can color it for light and dark modes.
//
// Run from the repository root:
//   npm install --no-save us-atlas@3 topojson-client@3 d3-geo@3
//   node scripts/make_us_outline.mjs
//
// The boundaries come from the public-domain us-atlas package (Census Bureau cartographic data).
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoPath, geoTransform } from 'd3-geo';

const require = createRequire(import.meta.url);
const us = require('us-atlas/states-10m.json');

// The box must match LON_MIN, LON_MAX, LAT_MIN and LAT_MAX in js/report.js.
const LON_MIN = -126, LON_MAX = -66, LAT_MIN = 24, LAT_MAX = 50;
const W = 1000;
// Equal ground distance per degree of longitude and latitude, at the middle latitude of the box.
const H = Math.round(W * (LAT_MAX - LAT_MIN) / ((LON_MAX - LON_MIN) * Math.cos(38 * Math.PI / 180)));

const project = geoTransform({
  point(lon, lat) {
    this.stream.point(((lon - LON_MIN) / (LON_MAX - LON_MIN)) * W, ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H);
  }
});

// Leave out Alaska (02), Hawaii (15), Puerto Rico (72) and the other territories.
const EXCLUDE = new Set(['02', '15', '60', '66', '69', '72', '78']);
const states = feature(us, us.objects.states).features.filter((f) => !EXCLUDE.has(f.id));

const d = geoPath().projection(project).digits(1)({ type: 'FeatureCollection', features: states });

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">\n` +
  `<path fill="#000" d="${d}"/>\n</svg>\n`;
mkdirSync('img', { recursive: true });
writeFileSync('img/us-outline.svg', svg);
console.log(`Wrote img/us-outline.svg (${W} x ${H}, ${states.length} states)`);
