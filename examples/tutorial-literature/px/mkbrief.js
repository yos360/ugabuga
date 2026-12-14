// Builds brief.json: a lamp-lit reading room (bookshelves, window with moon, desk, plant) for the literature tutorial.
const fs = require('fs');
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const BOOK = ['#b8463c', '#3f6fb0', '#e0b84a', '#2f8f6a', '#8a4fb8', '#d9783a'];
const sh = [];
const add = (o) => sh.push({ form: 'relief', pattern: 'none', role: 'mass', ...o });
add({ id: 'sky', plane: 'sky', box: [0, 0, 1, 1], tone: '#22305c', form: 'flat' });
add({ id: 'wall', plane: 'far', box: [0, 0, 1, 0.8], tone: '#b8906c', form: 'flat', pattern: { kind: 'panels', cell: 0.12 } });
add({ id: 'win', plane: 'far', box: [0.39, 0.07, 0.22, 0.38], tone: '#6b4a30', form: 'relief' });
add({ id: 'glass', plane: 'far', box: [0.405, 0.09, 0.19, 0.34], tone: '#2c3f7a', form: 'flat', role: 'opening' });
add({ id: 'mullV', plane: 'far', box: [0.497, 0.09, 0.006, 0.34], tone: '#6b4a30' });
add({ id: 'mullH', plane: 'far', box: [0.405, 0.25, 0.19, 0.012], tone: '#6b4a30' });
add({ id: 'moon', plane: 'far', box: [0.53, 0.12, 0.035, 0.065], kind: 'ellipse', tone: '#fff2c0', form: 'flat', role: 'light', emis: 95 });
for (const [side, x0] of [['L', 0.02], ['R', 0.68]]) {
  add({ id: 'case' + side, plane: 'mid', box: [x0, 0.04, 0.3, 0.76], tone: '#7a4526', pattern: { kind: 'boards', cell: 0.04 } });
  for (let r = 0; r < 5; r++) {
    const yb = 0.2 + r * 0.13; // row bottom
    add({ id: `board${side}${r}`, plane: 'mid', box: [x0, yb, 0.3, 0.018], tone: '#5c321b', form: 'flat' });
    let x = x0 + 0.015;
    let k = 0;
    while (x < x0 + 0.27) {
      const w = 0.011 + rnd() * 0.014, h = 0.075 + rnd() * 0.03;
      if (x + w > x0 + 0.285) break;
      if (rnd() < 0.08) { x += w; continue; } // a gap
      add({ id: `b${side}${r}_${k++}`, plane: 'mid', box: [x, yb - h, w, h], tone: BOOK[Math.floor(rnd() * BOOK.length)], form: { kind: 'round', of: 'cylinder' } });
      x += w + 0.002;
    }
  }
}
add({ id: 'floor', plane: 'play', box: [0, 0.8, 1, 0.2], tone: '#8f5f38', form: { kind: 'plane', pitch: 70, yaw: 0, horizon: 0.8 }, pattern: 'boards', cast: 'form' });
add({ id: 'rug', plane: 'play', box: [0.28, 0.86, 0.44, 0.1], tone: '#2f8f6a', form: { kind: 'plane', pitch: 70, yaw: 0, horizon: 0.8 }, pattern: 'weave' });
add({ id: 'desk', plane: 'play', box: [0.37, 0.64, 0.26, 0.05], tone: '#7a4526', pattern: 'grain' });
add({ id: 'legL', plane: 'play', box: [0.385, 0.69, 0.02, 0.17], tone: '#5c321b' });
add({ id: 'legR', plane: 'play', box: [0.595, 0.69, 0.02, 0.17], tone: '#5c321b' });
add({ id: 'bk1', plane: 'play', box: [0.40, 0.605, 0.08, 0.035], tone: '#b8463c' });
add({ id: 'bk2', plane: 'play', box: [0.41, 0.575, 0.065, 0.03], tone: '#3f6fb0' });
add({ id: 'open', plane: 'play', outline: [[0.49, 0.64], [0.525, 0.625], [0.56, 0.64]], tone: '#f3ead2', form: 'flat' });
add({ id: 'pole', plane: 'play', box: [0.578, 0.52, 0.006, 0.12], tone: '#3a3a44' });
add({ id: 'shade', plane: 'play', outline: [[0.56, 0.52], [0.603, 0.52], [0.592, 0.47], [0.571, 0.47]], tone: '#2f8f6a' });
add({ id: 'bulb', plane: 'play', box: [0.574, 0.52, 0.014, 0.018], tone: '#ffe0a0', form: 'flat', role: 'light', emis: 115 });
add({ id: 'pot', plane: 'fore', outline: [[0.84, 1], [0.83, 0.86], [0.95, 0.86], [0.94, 1]], tone: '#b55a34', form: { kind: 'round', of: 'cylinder' } });
add({ id: 'leaves', plane: 'fore', outline: [[0.83, 0.87], [0.79, 0.7], [0.83, 0.74], [0.82, 0.56], [0.87, 0.68], [0.89, 0.5], [0.91, 0.66], [0.96, 0.55], [0.95, 0.72], [0.99, 0.66], [0.95, 0.87]], tone: '#3c7a3a', pattern: 'clumps', moves: { op: 'warp', field: 'wind', amp: 0.008, period: 4 } });
const brief = {
  size: [480, 270], scene: [1, 1], planes: ['mid', 'far'], backdrop: true, shapes: sh,
  light: {
    key: { azimuth: 200, elevation: 35, behind: false, color: '#ffe8c8', intensity: 0.75 },
    fill: { near: 0.44, far: 0.5 }, haze: { color: '#7a6a8a', from: 0.3, to: 0.4 },
    lamps: [{ x: 0.581, y: 0.535, radius: 0.5, color: '#ffc070', plane: 'play' }], mirrors: [],
  },
  motion: [],
  regions: [
    { name: 'shelves', box: [0.02, 0.04, 0.3, 0.76], shape: 'caseL' },
    { name: 'desk', box: [0.37, 0.47, 0.26, 0.39], shape: 'desk' },
    { name: 'window', box: [0.39, 0.07, 0.22, 0.38], shape: 'win' },
  ],
};
fs.writeFileSync('brief.json', JSON.stringify(brief, null, 1));
console.log(sh.length, 'shapes');
