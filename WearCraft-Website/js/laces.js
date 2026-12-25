/* Borders, laces and trims. Most of them are a painted ribbon that goes around the hem.
   high: how wide the ribbon is, in inches. low: where it starts (below 0 it hangs under the hem).
   tile: how long one piece of the drawing is before it repeats. draw(c): paints one piece, 256 x 256, top = 0.
   open: the ribbon has holes, so there are no lines along its sides. beads: rows of small balls.
   ruffle: the ribbon stands out from the cloth in waves. Each border also has a main colour for beads and lines. */

const MAROON = '#7d1530', RUBY = '#c4163c', LEAF_GREEN = '#0f7b4f', INK_BLUE = '#1f3f94', CREAM = '#fff6e6', ROSE_GOLD = '#d99a86', COPPER = '#b8683a';

const paper = (c, colour) => { c.fillStyle = colour; c.fillRect(0, 0, 256, 256); };
const bars = (c, colour, list) => { c.fillStyle = colour; list.forEach(([y, h]) => c.fillRect(0, y, 256, h)); };
const upright = (c, colour, list) => { c.fillStyle = colour; list.forEach(([x, w]) => c.fillRect(x, 0, w, 256)); };
const disc = (c, colour, x, y, r) => { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
// Draws at x and also over the left and right end, so the repeats join.
const joined = (c, x, y, size, turn, draw) => [-256, 0, 256].forEach(m => put(c, x + m, y, size, turn, draw));

/* ---------- Kinds of ribbon ---------- */

// A picture from drawings.js in every piece, between two coloured edges
const pictures = (ground, edge, draw, { high = 2.8, size = .84, tile = high * .85, turn = 0 } = {}) => ({ high, tile, colour: edge, draw(c) {
  paper(c, ground); bars(c, edge, [[0, 26], [230, 26]]); bars(c, OUTLINE, [[26, 5], [225, 5]]);
  put(c, 128, 128, size * .92, turn, d => { d.scale(high * .85 / tile, 1); draw(d); });
} });
// Rows of temple towers
const temple = (ground, ink) => ({ high: 3, tile: 1.9, colour: ink, draw(c) {
  paper(c, ground); bars(c, ink, [[196, 60], [12, 12]]); bars(c, ground, [[214, 10]]);
  corners(c, ink, [[10, 196], [128, 44], [246, 196]], 0); corners(c, ground, [[70, 196], [128, 118], [186, 196]], 0); disc(c, ink, 128, 170, 14);
} });
const plainBand = (colour, line, high = 2.2) => ({ high, tile: 3, colour, draw(c) { paper(c, colour); bars(c, line, [[26, 12], [218, 12]]); } });
// Round stones in a gold setting
const stones = (ground, setting, colours) => ({ high: 2.4, tile: 2.4 * colours.length, colour: setting, draw(c) {
  paper(c, ground); bars(c, setting, [[0, 28], [228, 28]]);
  const w = 256 / colours.length;
  colours.forEach((colour, k) => { c.save(); c.translate(w * (k + .5), 128); c.scale(1 / colours.length, 1); disc(c, setting, 0, 0, 92); disc(c, colour, 0, 0, 68); disc(c, 'rgba(255,255,255,.75)', -20, -24, 17); c.restore(); });
} });
// Lace with holes: flowers on a net, and a scalloped lower edge
const netLace = (colour, motif, { high = 2.8, low = -.5, tile = 2.2 } = {}) => ({ high, low, tile, open: true, colour, draw(c) {
  c.strokeStyle = colour; c.lineWidth = 7;
  for (let k = -256; k <= 512; k += 42.67) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 200, 200); c.moveTo(k + 200, 0); c.lineTo(k, 200); c.stroke(); }
  c.lineWidth = 24; c.beginPath(); c.arc(128, 150, 116, 0, Math.PI); c.stroke();
  bars(c, colour, [[0, 30]]);
  put(c, 128, 126, .74, 0, motif);
} });
const fringe = (colour, long = 1.8) => ({ high: .5, low: -long, tile: 1.6, open: true, colour, draw(c) { bars(c, colour, [[0, 56]]); for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? colour : shade(colour, -.18); c.fillRect(k * 32 + 4, 40, 23, 190 + (k * 37) % 26); } } });
const pompoms = (colours, size = .5) => ({ high: .45, tile: 2, colour: '#fff6ec', draw(c) { paper(c, '#fff6ec'); }, beads: colours.map((colour, k) => ({ gap: 1.35 * colours.length, shift: k / colours.length, h: -.45, size, colour })) });
const rickrack = colour => ({ high: 1.6, low: .3, tile: 1.8, open: true, colour, draw(c) { c.strokeStyle = OUTLINE; const path = () => { c.beginPath(); for (let k = -1; k <= 9; k++) c.lineTo(k * 64, k % 2 ? 60 : 196); c.stroke(); }; c.lineWidth = 78; c.lineJoin = 'round'; path(); c.strokeStyle = colour; c.lineWidth = 62; path(); } });
const ruffled = (colour, { high = .3, low = -2, waves = 1 } = {}) => ({ high, low, tile: 3, colour, ruffle: waves, draw(c) { paper(c, colour); bars(c, shade(colour, -.2), [[0, 10], [236, 8]]); upright(c, shade(colour, -.1), [[20, 12], [110, 10], [190, 14]]); } });
const stripes = (list, high = 2.2) => ({ high, tile: 3, colour: list[0], draw(c) { list.forEach((colour, k) => { c.fillStyle = colour; c.fillRect(0, k * 256 / list.length, 256, 256 / list.length + 1); }); } });
// A ribbon with a woven pattern from cloth.js
const woven = (ground, ink, pattern, tile = 3) => ({ high: 2.4, tile, colour: ink, draw(c) {
  const mask = patternTexture(pattern).image, m = document.createElement('canvas'); m.width = m.height = 256;
  const d = m.getContext('2d'); d.drawImage(mask, 0, 0);
  const pixels = d.getImageData(0, 0, 256, 256), rgb = new THREE.Color(ink);
  for (let k = 0; k < pixels.data.length; k += 4) { const v = pixels.data[k]; pixels.data[k] = rgb.r * 255; pixels.data[k + 1] = rgb.g * 255; pixels.data[k + 2] = rgb.b * 255; pixels.data[k + 3] = v; }
  d.putImageData(pixels, 0, 0);
  paper(c, ground); c.drawImage(m, 0, 0); bars(c, ink, [[0, 14], [242, 14]]);
} });
const studs = (ground, colour) => ({ high: 1.8, tile: 2, colour, draw(c) { paper(c, ground); }, beads: [{ gap: .95, h: .5, size: .26, colour }, { gap: .95, shift: .5, h: 1.3, size: .26, colour }] });

// Makes a colour lighter (above 0) or darker (below 0).
function shade(colour, amount) {
  return '#' + new THREE.Color(colour).lerp(new THREE.Color(amount > 0 ? '#ffffff' : '#000000'), Math.abs(amount)).getHexString();
}
const flowerOf = (colour, middle = '#f4b92a') => c => { petals(c, colour, 6, 96, 36, 4); oval(c, middle, 0, 0, 24); };
const lineFlower = colour => c => { petals(c, colour, 6, 100, 34, 6); disc(c, '#ffffff', 0, 0, 16); };
const pairOfLeaves = (colour, middle) => c => { [-1, 1].forEach(s => put(c, s * 52, 0, .62, s * 1.1, d => leaf(d, colour))); oval(c, middle, 0, 0, 24); };

const LACES = {
  /* ---------- Indian borders ---------- */
  'Red Temple': temple(RUBY, GOLD), 'Green Temple': temple(LEAF_GREEN, GOLD), 'Blue Temple': temple(INK_BLUE, GOLD), 'Gold Temple': temple('#f3dc9b', MAROON),
  'Maroon Paisley': pictures(MAROON, GOLD, c => DRAWINGS.paisley(c, GOLD, '#fff1c9')),
  'Blue Paisley': pictures(INK_BLUE, SILVER, c => DRAWINGS.paisley(c, '#dfe5f2', '#5fb4e8')),
  'Mango Buti': pictures('#fbe7b4', '#e08a1e', c => DRAWINGS.paisley(c, '#e08a1e', '#ffd84a')),
  'Peacock Border': pictures('#fbefd0', '#0f7c80', DRAWINGS.peacock, { high: 3.6 }),
  'Peacock Feather': pictures('#12305f', GOLD, DRAWINGS.feather, { high: 3.2, tile: 2.2 }),
  'Elephant Border': pictures('#f7d9a0', RUBY, c => DRAWINGS.elephant(c), { high: 3.4, tile: 3.4 }),
  'Lotus Border': pictures('#0f7c80', GOLD, c => DRAWINGS.lotus(c), { high: 3.2 }),
  'Golden Lotus': pictures(MAROON, GOLD, c => DRAWINGS.lotus(c, '#f2c14a')),
  'Diya Border': pictures('#4a1d5c', GOLD, DRAWINGS.diya),
  'Marigold': pictures('#1f7a45', '#f08a1c', c => { petals(c, '#f08a1c', 12, 98, 22, 3); petals(c, '#ffb52e', 9, 64, 22, 3); }),
  'Jasmine': pictures('#2f6b3d', '#fffdf2', flowerOf('#fffdf2')),
  'Rose Zari': pictures(GOLD, MAROON, c => DRAWINGS.rose(c)),
  'Banarasi Floral': pictures(MAROON, GOLD, flowerOf(GOLD, '#fff1c9')),
  'Banarasi Leaf': pictures(LEAF_GREEN, GOLD, pairOfLeaves('#f2c14a', '#fff1c9')),
  'Kanjivaram Checks': { high: 3, tile: 3, colour: GOLD, draw(c) { paper(c, RUBY); c.strokeStyle = GOLD; c.lineWidth = 13; [0, 64, 128, 192, 256].forEach(k => { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 256); c.moveTo(0, k); c.lineTo(256, k); c.stroke(); }); for (let x = 32; x < 256; x += 64) for (let y = 32; y < 256; y += 64) disc(c, '#ffe9a8', x, y, 9); } },
  'Kanjivaram Stripes': stripes([GOLD, RUBY, GOLD, LEAF_GREEN, GOLD, RUBY, GOLD], 3.2),
  'Ganga Jamuna': stripes([GOLD, '#8a6512', GOLD, '#70757f', SILVER, '#70757f', SILVER], 2.8),
  'Gota Patti': { high: 2.6, tile: 1.8, open: true, colour: GOLD, draw(c) { bars(c, GOLD, [[190, 66]]); [[64, 200, -.5], [128, 190, 0], [192, 200, .5]].forEach(([x, y, a]) => put(c, x, y - 78, .92, a, d => leaf(d, '#e6bb3c', 9))); } },
  'Silver Gota': { high: 2.6, tile: 1.8, open: true, colour: SILVER, draw(c) { bars(c, SILVER, [[190, 66]]); [[64, 200, -.5], [128, 190, 0], [192, 200, .5]].forEach(([x, y, a]) => put(c, x, y - 78, .92, a, d => leaf(d, '#dfe3ea', 9))); } },
  'Kundan': stones(MAROON, GOLD, ['#c4163c', '#0f8a55']), 'Polki': stones('#e9c25a', '#a87a1a', ['#eef6fb']), 'Meenakari': stones('#12305f', GOLD, ['#1fa3b8', '#e0457b']),
  'Ruby Stones': stones('#f3dc9b', GOLD, ['#c4163c']), 'Emerald Stones': stones('#f3dc9b', GOLD, ['#0f8a55']),
  'Orange Phulkari': { high: 3, tile: 2.6, colour: '#f08a1c', draw(c) { paper(c, '#8b1a2b'); corners(c, '#f08a1c', [[128, 6], [250, 128], [128, 250], [6, 128]], 0); corners(c, '#ffd23f', [[128, 48], [208, 128], [128, 208], [48, 128]], 0); corners(c, '#e0457b', [[128, 88], [168, 128], [128, 168], [88, 128]], 0); [[0, 0], [256, 0], [0, 256], [256, 256]].forEach(([x, y]) => disc(c, '#3fa564', x, y, 44)); } },
  'Pink Phulkari': { high: 3, tile: 2.6, colour: '#e0457b', draw(c) { paper(c, '#fff1d6'); corners(c, '#e0457b', [[128, 6], [250, 128], [128, 250], [6, 128]], 0); corners(c, '#3fa564', [[128, 48], [208, 128], [128, 208], [48, 128]], 0); corners(c, '#ffd23f', [[128, 88], [168, 128], [128, 168], [88, 128]], 0); [[0, 0], [256, 0], [0, 256], [256, 256]].forEach(([x, y]) => disc(c, '#7d5bd0', x, y, 44)); } },
  'Bandhani': woven(RUBY, '#fff1c9', 'Bandhani', 3.4), 'Yellow Bandhani': woven('#f2a51c', '#b3122f', 'Bandhani', 3.4),
  'Ajrakh': woven('#1c2f63', '#e9d6c0', 'Mosaic', 3), 'Kalamkari': woven('#f3e2bf', '#8f2f1e', 'Vines', 4),
  'Kutch Work': { high: 3, tile: 3, colour: RUBY, draw(c) { paper(c, '#22304f'); [['#e0457b', 40], ['#ffd23f', 80], ['#3fa564', 200]].forEach(([colour, y]) => lines(c, colour, [[0, y + 18], [32, y - 18], [64, y + 18], [96, y - 18], [128, y + 18], [160, y - 18], [192, y + 18], [224, y - 18], [256, y + 18]], 13)); [64, 192].forEach(x => { disc(c, '#fff', x, 138, 25); disc(c, '#cfe4f2', x, 138, 17); }); } },
  'Resham Vine': { high: 2.8, tile: 4, colour: '#2f8a52', draw(c) { paper(c, CREAM); bars(c, RUBY, [[0, 18], [238, 18]]); curve(c, '#2f8a52', [0, 128, 64, 40, 128, 128, 192, 216, 256, 128], 10); joined(c, 64, 104, .5, 0, flowerOf('#e0457b')); joined(c, 192, 152, .5, 0, flowerOf('#7d5bd0')); joined(c, 128, 74, .26, .8, d => leaf(d)); joined(c, 0, 176, .26, .8, d => leaf(d)); } },
  'Resham Flowers': pictures(CREAM, '#c84f70', DRAWINGS.blossom),
  'Chikankari': pictures('#fbf8f2', '#d8cfc4', c => { petals(c, '#ffffff', 5, 96, 40, 9); disc(c, '#d8cfc4', 0, 0, 16); }),
  'Zardozi': pictures('#5c1420', GOLD, c => DRAWINGS.mandala(c, GOLD, '#fff1c9')),
  'Meher Mandala': pictures('#f7e6bd', '#0f7c80', c => DRAWINGS.mandala(c)),
  'Sitara': pictures('#1f2a55', GOLD, c => DRAWINGS.star(c, '#f2c14a')),
  'Antique Gold': plainBand('#a88a45', '#6d5520'), 'Rose Gold': plainBand(ROSE_GOLD, '#9a5a48'), 'Copper Border': plainBand(COPPER, '#6f3a1c'),
  'Black and Gold': plainBand('#1c1a1c', GOLD), 'Navy and Silver': plainBand('#1f2a55', SILVER), 'Maroon Velvet': plainBand(MAROON, '#a8324f', 2.8),
  'Golden Net': netLace(GOLD, lineFlower('#f2d06b')), 'Silver Net': netLace(SILVER, lineFlower('#eceff4')),
  'Ghungroo': { high: .7, tile: 2, colour: GOLD, draw(c) { paper(c, MAROON); }, beads: [{ gap: 1, h: -.35, size: .36, colour: GOLD }, { gap: 1, shift: .5, h: .35, size: .15, colour: '#ffe9a8' }] },
  'Pom-Pom Mela': pompoms(['#e0457b', '#ffc928', '#1fa3b8', '#3fa564']),
  'Moti Jhalar': { high: .6, tile: 2, colour: PEARL, draw(c) { paper(c, GOLD); }, beads: [{ gap: 1.1, h: -.3, size: .26, colour: PEARL }, { gap: 1.1, h: -.85, size: .22, colour: PEARL }, { gap: 1.1, h: -1.35, size: .3, colour: RUBY }] },

  /* ---------- Western trims ---------- */
  'White Lace': netLace('#ffffff', lineFlower('#ffffff')), 'Black Lace': netLace('#1c1a1c', lineFlower('#1c1a1c')), 'Cream Lace': netLace('#f3e4c8', lineFlower('#fbf1de')), 'Pink Lace': netLace('#f29abb', lineFlower('#ffc4d8')),
  'Heart Lace': netLace('#ffffff', c => DRAWINGS.heart(c, '#ffffff')), 'Bow Lace': netLace('#fff6ec', c => DRAWINGS.bow(c, '#ffffff')),
  'Eyelet Trim': { high: 2.2, low: -.4, tile: 1.7, open: true, colour: '#ffffff', draw(c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 150); c.beginPath(); c.arc(128, 128, 124, 0, Math.PI); c.fill(); c.globalCompositeOperation = 'destination-out'; [[128, 130, 26], [70, 90, 14], [186, 90, 14], [128, 60, 14], [86, 172, 13], [170, 172, 13]].forEach(([x, y, r]) => disc(c, '#000', x, y, r)); c.globalCompositeOperation = 'source-over'; } },
  'White Ribbon': plainBand('#ffffff', '#d9d2d4', 1.4), 'Black Ribbon': plainBand('#1c1a1c', '#4a464a', 1.4), 'Red Ribbon': plainBand('#cf1f3a', '#8f1024', 1.4), 'Pink Ribbon': plainBand('#f7a6c4', '#d96a94', 1.4), 'Navy Ribbon': plainBand('#1f2a55', '#4a5a94', 1.4), 'Velvet Ribbon': plainBand('#5c1430', '#7d2a4a', 1.8),
  'Varsity Stripes': stripes(['#ffffff', '#1f2a55', '#ffffff', '#1f2a55', '#ffffff']), 'Red Stripes': stripes(['#cf1f3a', '#ffffff', '#cf1f3a', '#ffffff', '#cf1f3a']), 'Retro Stripes': stripes(['#8a4b2a', '#e0762a', '#f6c453', '#fff3dc'], 2.6), 'Rainbow Trim': stripes(['#d5294d', '#f08a2c', '#f2cf3b', '#3fa564', '#3c78c8', '#7d5bd0'], 2.4),
  'Gingham Band': woven('#ffffff', '#cf1f3a', 'Gingham', 1.6), 'Tartan Band': woven('#8f1f2c', '#f3e4c8', 'Tartan', 3), 'Polka Band': woven('#1c1a1c', '#ffffff', 'Polka Dots', 2.4), 'Checker Band': woven('#ffffff', '#1c1a1c', 'Checkerboard', 1.6), 'Leopard Band': woven('#d9a566', '#3a2416', 'Animal', 3.4), 'Zigzag Band': woven('#ffffff', '#3c78c8', 'Chevron', 1.8),
  'Classic Ruffle': ruffled('#ffffff'), 'Black Ruffle': ruffled('#2a2628'), 'Pink Ruffle': ruffled('#f7b6cc'), 'Long Ruffle': ruffled('#fff3e2', { low: -3.4, waves: 1.6 }), 'Tulle Frill': ruffled('#f6dfe9', { low: -2.6, waves: 2 }),
  'Black Fringe': fringe('#1c1a1c'), 'White Fringe': fringe('#fffdf6'), 'Suede Fringe': fringe('#a0683c', 2.6), 'Frayed Edge': fringe('#e9e2d6', .8),
  'White Pom-Poms': pompoms(['#ffffff']), 'Pink Pom-Poms': pompoms(['#f27fab', '#ffc4d8']), 'Bright Pom-Poms': pompoms(['#3c78c8', '#f2cf3b', '#d5294d']),
  'White Rickrack': rickrack('#ffffff'), 'Red Rickrack': rickrack('#cf1f3a'), 'Blue Rickrack': rickrack('#3c78c8'), 'Yellow Rickrack': rickrack('#f6c62f'),
  'Silver Studs': studs('#1c1a1c', '#dfe3ea'), 'Gold Studs': studs('#3a2020', '#e6bb3c'), 'Rhinestone Trim': studs('#f3f6fb', '#bfe3f7'),
  'Leather Band': { high: 2, tile: 2, colour: '#6b4026', draw(c) { paper(c, '#6b4026'); c.setLineDash([26, 16]); [30, 226].forEach(y => lines(c, '#e9c48a', [[0, y], [256, y]], 9)); c.setLineDash([]); } },
  'Top Stitching': { high: 1.7, low: .4, tile: 1.6, open: true, colour: GOLD, draw(c) { c.setLineDash([42, 22]); [70, 190].forEach(y => lines(c, '#e0a22e', [[0, y], [256, y]], 24)); c.setLineDash([]); } },
  'Lace-Up Ribbon': { high: 2, tile: 1.4, colour: '#f7a6c4', draw(c) { paper(c, '#fffaf4'); lines(c, '#e0608f', [[-10, 30], [266, 226]], 34); lines(c, '#f7a6c4', [[-10, 226], [266, 30]], 34); [0, 256].forEach(x => [28, 228].forEach(y => disc(c, '#b98a94', x, y, 16))); } },
  'Buttons Trim': { high: 1.6, tile: 2, colour: '#fff6ec', draw(c) { paper(c, '#fff6ec'); [64, 192].forEach(x => { disc(c, '#8a4b2a', x, 128, 48); disc(c, '#b8703f', x, 128, 36); [[-10, -10], [10, -10], [-10, 10], [10, 10]].forEach(([a, b]) => disc(c, '#fff', x + a, 128 + b, 6)); }); } },
  'Daisy Trim': pictures('#8ec5e8', '#ffffff', c => DRAWINGS.daisy(c), { high: 2.4 }), 'Rose Trim': pictures('#fff3ea', '#f29abb', c => DRAWINGS.rose(c), { high: 2.4 }), 'Cherry Trim': pictures('#fffaf0', '#cf1f3a', DRAWINGS.cherry, { high: 2.4 }), 'Sunflower Trim': pictures('#2f4a73', '#f6c62f', DRAWINGS.sunflower, { high: 2.4 }),
  'Heart Trim': pictures('#ffffff', '#f29abb', c => DRAWINGS.heart(c), { high: 2.2 }), 'Star Trim': pictures('#1f2a55', '#ffffff', c => DRAWINGS.star(c), { high: 2.2 }), 'Butterfly Trim': pictures('#fdf0f7', '#b497d6', c => DRAWINGS.butterfly(c), { high: 2.4 }), 'Bow Trim': pictures('#ffffff', '#f7a6c4', c => DRAWINGS.bow(c), { high: 2.2 }),
  'Fluffy Trim': { high: 1, tile: 2, colour: '#fff', draw(c) { paper(c, '#f6efe8'); }, beads: [{ gap: .8, h: -.1, size: .55, colour: '#fffaf4', plain: true }, { gap: .8, shift: .5, h: .5, size: .55, colour: '#f3eae0', plain: true }] }
};
