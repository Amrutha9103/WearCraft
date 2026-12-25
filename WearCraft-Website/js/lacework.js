/* Lace borders: a see-through net with clear flowers and other shapes, and a curved lower edge.
   Every lace is put together from three parts: a net, a motif and an edge, in its own colours.
   The drawing is painted on 256 x 256, top = 0, and repeats around the hem. laces.js explains high, low and tile. */

// Lines inside the shapes: lighter on dark laces, darker on light ones
const veinOf = colour => { const { r, g, b } = new THREE.Color(colour); return .3 * r + .59 * g + .11 * b < .3 ? shade(colour, .45) : shade(colour, -.3); };
// A flower without a black outline. Thin lines show the petals.
function laceFlower(c, colour, count, long, wide, start = 0) {
  const vein = veinOf(colour);
  for (let k = 0; k < count; k++) {
    c.save(); c.rotate(start + k / count * TAU);
    shape(c, colour, () => { c.moveTo(0, 0); c.bezierCurveTo(-wide * 1.4, -long * .45, -wide * .8, -long, 0, -long); c.bezierCurveTo(wide * .8, -long, wide * 1.4, -long * .45, 0, 0); }, 0);
    c.strokeStyle = vein; c.lineWidth = 5; c.stroke();
    c.restore();
  }
}
const laceLeaf = (c, colour) => { shape(c, colour, () => { c.moveTo(0, 95); c.quadraticCurveTo(-75, 10, 0, -95); c.quadraticCurveTo(75, 10, 0, 95); }, 0); lines(c, veinOf(colour), [[0, 80], [0, -56]], 7); };

/* ---------- Motifs: about 200 x 200 around the middle. a = main colour, b = second colour ---------- */

const LACE_MOTIFS = {
  blossom(c, a, b) { laceFlower(c, a, 5, 98, 46); disc(c, b, 0, 0, 22); for (let k = 0; k < 5; k++) { const t = (k + .5) / 5 * TAU; disc(c, b, Math.sin(t) * 38, -Math.cos(t) * 38, 7); } },
  daisy(c, a, b) { laceFlower(c, a, 12, 98, 18); disc(c, b, 0, 0, 30); },
  double(c, a, b) { laceFlower(c, a, 8, 98, 32); laceFlower(c, shade(a, .12), 8, 62, 22, TAU / 16); disc(c, b, 0, 0, 18); },
  rose(c, a, b) {
    [-1, 1].forEach(s => put(c, s * 80, 52, .5, s * 1.9, d => laceLeaf(d, b)));
    laceFlower(c, a, 5, 90, 50); laceFlower(c, a, 5, 64, 38, .6); disc(c, a, 0, 0, 36);
    c.beginPath(); for (let k = 0; k < 40; k++) { const t = k * .36, r = 4 + k * .72; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.strokeStyle = veinOf(a); c.lineWidth = 6; c.stroke();
  },
  tulip(c, a, b) {
    lines(c, b, [[0, 0], [0, 96]], 9); [-1, 1].forEach(s => put(c, s * 34, 56, .48, s * .6, d => laceLeaf(d, b)));
    [[-.42, 30], [.42, 30], [0, 34]].forEach(([turn, wide]) => put(c, 0, 24, 1, turn, d => { shape(d, a, () => { d.moveTo(0, 0); d.bezierCurveTo(-wide * 1.5, -30, -wide, -88, 0, -118); d.bezierCurveTo(wide, -88, wide * 1.5, -30, 0, 0); }, 0); d.strokeStyle = veinOf(a); d.lineWidth = 6; d.stroke(); }));
  },
  sprig(c, a, b) { curve(c, a, [0, 98, 10, 20, 0, -60], 8); [[56, 1], [16, .92], [-24, .74]].forEach(([y, size]) => [-1, 1].forEach(s => put(c, s * 44 * size, y - 18, .44 * size, s * .95, d => laceLeaf(d, a)))); put(c, 0, -62, .4, 0, d => laceFlower(d, b, 5, 98, 46)); },
  leaves(c, a, b) { [-1.25, -.62, 0, .62, 1.25].forEach(t => put(c, Math.sin(t) * 50, 62 - Math.cos(t) * 74, .62, t, d => laceLeaf(d, a))); disc(c, b, 0, 66, 17); },
  jasmine(c, a, b) { [[-46, 34], [46, 34]].forEach(([x, y]) => put(c, x * 1.5, y + 24, .42, Math.sign(x) * 1.8, d => laceLeaf(d, b))); [[-46, 26], [46, 26], [0, -42]].forEach(([x, y]) => put(c, x, y, .56, 0, d => { laceFlower(d, a, 5, 96, 40); disc(d, '#f4c94a', 0, 0, 20); })); },
  lotus(c, a, b) { [[-1.2, 86], [1.2, 86], [-.72, 100], [.72, 100], [-.3, 112], [.3, 112], [0, 120]].forEach(([turn, long]) => put(c, 0, 48, 1, turn, d => { shape(d, a, () => { d.moveTo(0, 0); d.quadraticCurveTo(-42, -long * .55, 0, -long); d.quadraticCurveTo(42, -long * .55, 0, 0); }, 0); d.strokeStyle = b; d.lineWidth = 6; d.stroke(); })); curve(c, b, [-78, 64, 0, 92, 78, 64], 11); },
  paisley(c, a, b) { const drop = size => put(c, 0, 0, 1, 0, d => { d.beginPath(); d.moveTo(34, -96 * size); d.bezierCurveTo(-24, -92 * size, -92 * size, -20, -70 * size, 42 * size); d.bezierCurveTo(-46 * size, 104 * size, 62 * size, 100 * size, 66 * size, 34 * size); d.bezierCurveTo(70 * size, -20, 6, -34, 34, -96 * size); }); drop(1); c.fillStyle = a; c.fill(); drop(.74); c.strokeStyle = b; c.lineWidth = 9; c.stroke(); put(c, 0, 34, .36, 0, d => { laceFlower(d, b, 6, 96, 36); disc(d, a, 0, 0, 24); }); },
  mandala(c, a, b) { laceFlower(c, a, 12, 98, 19); disc(c, a, 0, 0, 56); for (let k = 0; k < 12; k++) { const t = (k + .5) / 12 * TAU; disc(c, b, Math.sin(t) * 82, -Math.cos(t) * 82, 8); } laceFlower(c, b, 8, 48, 14); disc(c, a, 0, 0, 13); },
  fan(c, a, b) { for (let k = -3; k <= 3; k++) put(c, 0, 70, 1, k * .4, d => { shape(d, a, () => { d.moveTo(0, 0); d.quadraticCurveTo(-34, -108, 0, -146); d.quadraticCurveTo(34, -108, 0, 0); }, 0); d.strokeStyle = veinOf(a); d.lineWidth = 5; d.stroke(); disc(d, b, 0, -112, 9); }); disc(c, b, 0, 70, 20); },
  feather(c, a, b) { [-1, 0, 1].forEach(k => put(c, k * 46, 46 - (k ? 0 : 20), k ? .7 : .95, k * .62, d => { shape(d, a, () => { d.moveTo(0, 60); d.bezierCurveTo(-84, -10, -46, -100, 0, -106); d.bezierCurveTo(46, -100, 84, -10, 0, 60); }, 0); d.strokeStyle = veinOf(a); d.lineWidth = 6; d.stroke(); oval(d, b, 0, -46, 32, 38, 0, 0); oval(d, '#1f3f94', 0, -42, 17, 21, 0, 0); })); },
  butterfly(c, a, b) { bothSides(c, () => { [[() => { c.moveTo(5, -4); c.bezierCurveTo(16, -92, 108, -108, 98, -34); c.bezierCurveTo(92, 4, 40, 10, 5, -4); }], [() => { c.moveTo(5, 4); c.bezierCurveTo(60, 4, 88, 40, 62, 76); c.bezierCurveTo(36, 96, 8, 60, 5, 4); }]].forEach(([wing]) => { shape(c, a, wing, 0); c.strokeStyle = veinOf(a); c.lineWidth = 6; c.stroke(); }); disc(c, b, 66, -48, 13); disc(c, b, 44, 46, 10); curve(c, a, [2, -30, 10, -72, 30, -92], 6); }); oval(c, veinOf(a), 0, 6, 8, 42, 0, 0); },
  heart(c, a, b) { const path = size => { c.beginPath(); c.moveTo(0, 90 * size); c.bezierCurveTo(-130 * size, 0, -84 * size, -104 * size, 0, -40 * size); c.bezierCurveTo(84 * size, -104 * size, 130 * size, 0, 0, 90 * size); }; path(1); c.fillStyle = a; c.fill(); path(.72); c.strokeStyle = veinOf(a); c.lineWidth = 7; c.stroke(); put(c, 0, -2, .3, 0, d => laceFlower(d, b, 5, 98, 46)); },
  bow(c, a, b) { bothSides(c, () => { [() => { c.moveTo(6, 4); c.lineTo(58, 92); c.lineTo(22, 84); c.lineTo(0, 20); }, () => { c.moveTo(0, 0); c.bezierCurveTo(30, -70, 104, -76, 98, -8); c.bezierCurveTo(100, 48, 34, 44, 0, 0); }].forEach(part => { shape(c, a, part, 0); c.strokeStyle = veinOf(a); c.lineWidth = 6; c.stroke(); }); lines(c, veinOf(a), [[22, -6], [62, -14]], 6); }); disc(c, b, 0, 0, 20); },
  star(c, a, b) { for (let k = 0; k < 8; k++) put(c, 0, 0, 1, k / 8 * TAU, d => { const long = k % 2 ? 62 : 98; shape(d, a, () => { d.moveTo(-18, 0); d.lineTo(0, -long); d.lineTo(18, 0); }, 0); }); disc(c, b, 0, 0, 20); },
  snow(c, a, b) { for (let k = 0; k < 6; k++) put(c, 0, 0, 1, k / 6 * TAU, d => { lines(d, a, [[0, 0], [0, -94]], 13); lines(d, a, [[-28, -84], [0, -56], [28, -84]], 11); lines(d, a, [[-20, -48], [0, -28], [20, -48]], 9); }); disc(c, b, 0, 0, 15); },
  drop(c, a, b) { laceFlower(c, b, 8, 98, 26); disc(c, b, 0, 0, 50); disc(c, a, 0, 0, 36); disc(c, 'rgba(255,255,255,.8)', -11, -12, 9); for (let k = 0; k < 8; k++) { const t = k / 8 * TAU; disc(c, a, Math.sin(t) * 74, -Math.cos(t) * 74, 9); } },
  // Drawings in their own colours
  cherry: c => DRAWINGS.cherry(c), strawberry: c => DRAWINGS.strawberry(c), sunflower: c => DRAWINGS.sunflower(c), peacock: c => DRAWINGS.peacock(c),
  elephant: (c, a, b) => DRAWINGS.elephant(c, b)
};

/* ---------- Nets ---------- */

const LACE_NETS = {
  diamond(c, colour) { c.strokeStyle = colour; c.lineWidth = 5; for (let k = -256; k <= 512; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 256, 256); c.moveTo(k + 256, 0); c.lineTo(k, 256); c.stroke(); } },
  honeycomb(c, colour) { c.strokeStyle = colour; c.lineWidth = 5; for (let row = 0; row < 11; row++) for (let k = -1; k < 9; k++) { c.beginPath(); c.arc(k * 32 + (row % 2) * 16, row * 26, 15, 0, TAU); c.stroke(); } },
  // Soft tulle with small dots
  dots(c, colour) { c.globalAlpha = .3; c.fillStyle = colour; c.fillRect(0, 0, 256, 256); c.globalAlpha = 1; for (let row = 0; row < 9; row++) for (let k = 0; k <= 8; k++) disc(c, colour, k * 32 + (row % 2) * 16, 12 + row * 30, 5.5); },
  ladder(c, colour) { c.globalAlpha = .18; c.fillStyle = colour; c.fillRect(0, 0, 256, 256); c.globalAlpha = 1; for (let k = 0; k < 16; k++) { c.fillStyle = colour; c.fillRect(k * 16 + 5, 0, 5, 256); } },
  // Lines that run out from the motif, like a spider's web
  web(c, colour) { c.strokeStyle = colour; c.lineWidth = 5; for (let k = 0; k < 24; k++) { const t = k / 24 * TAU; c.beginPath(); c.moveTo(128, 122); c.lineTo(128 + Math.cos(t) * 240, 122 + Math.sin(t) * 240); c.stroke(); } [104, 132].forEach(r => { c.beginPath(); c.arc(128, 122, r, 0, TAU); c.stroke(); }); }
};

/* ---------- Lower edges. Each one is a line from left to right; the net is cut off below it ---------- */

const arcs = (count, y, deep) => c => { for (let k = 0; k < count; k++) { const w = 256 / count; c.bezierCurveTo((k + .04) * w, y + deep * 1.32, (k + .96) * w, y + deep * 1.32, (k + 1) * w, y); } };
const LACE_EDGES = {
  scallop: { y: 176, line: arcs(1, 176, 66), dots: 9 },
  shells:  { y: 196, line: arcs(3, 196, 44), dots: 0 },
  petals:  { y: 172, line: c => { for (let k = 0; k < 2; k++) { c.bezierCurveTo(k * 128 + 6, 224, k * 128 + 50, 214, k * 128 + 64, 246); c.bezierCurveTo(k * 128 + 78, 214, k * 128 + 122, 224, (k + 1) * 128, 172); } }, dots: 0 },
  waves:   { y: 208, line: c => { for (let k = 0; k < 2; k++) c.bezierCurveTo(k * 128 + 40, 172, k * 128 + 88, 276, (k + 1) * 128, 208); }, dots: 0 },
  lashes:  { y: 196, line: arcs(1, 196, 16), lashes: true, dots: 0 }
};

// Makes one lace. pearls adds a row of small balls, bright is the colour of the edge and the net when it is not the motif's colour.
function laceOf(motif, net, edge, colour, second = null, { bright = colour, high = 4.3, tile = 3.5, size = .82, pearls = null } = {}) {
  return { high: high - .7, low: -.7, tile, open: true, soft: true, colour, net: bright, draw(c) {
    const { y, line, dots, lashes } = LACE_EDGES[edge];
    const path = () => { c.beginPath(); c.moveTo(0, y); line(c); };
    c.save(); path(); c.lineTo(256, 0); c.lineTo(0, 0); c.closePath(); c.clip();
    LACE_NETS[net](c, bright);
    // The net is thinner than the flowers, so the cloth shines through.
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
    c.lineCap = 'butt';
    if (lashes) for (let k = 0; k < 20; k++) lines(c, bright, [[k * 12.8 + 6, 196], [k * 12.8 + 6 + Math.sin(k * 1.9) * 3, 234 + 16 * Math.sin(k / 20 * TAU * 2)]], 5);
    path(); c.strokeStyle = bright; c.lineWidth = 15; c.lineJoin = 'round'; c.stroke();
    // Tiny loops along the edge
    for (let k = 0; k < dots; k++) { const t = k / dots * Math.PI; disc(c, bright, 128 - Math.cos(t) * 122, y + Math.sin(t) * 66, 9); }
    // The straight band at the top, with small holes
    c.fillStyle = bright; c.fillRect(0, 0, 256, 26);
    c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 8; k++) disc(c, '#000', k * 32 + 16, 13, 6); c.globalCompositeOperation = 'source-over';
    put(c, 128, 116, size, 0, d => { d.scale((high / tile), 1); LACE_MOTIFS[motif](d, colour, second || veinOf(colour)); });
  }, beads: pearls ? [{ gap: 1.06, h: high - .75, size: .2, colour: pearls }, { gap: tile, shift: .25, h: -.75, size: .3, colour: pearls }] : [] };
}

const GOLD_LACE = '#d9ab35', IVORY = '#fff4dc', BLACK_LACE = '#1c1a1c', WINE = '#6e1a35', NAVY = '#1f2a5c', LEAF = '#3f8f58';

Object.assign(LACES, {
  // Black
  'Black Rose Lace': laceOf('rose', 'honeycomb', 'scallop', BLACK_LACE, BLACK_LACE),
  'Black Butterfly Lace': laceOf('butterfly', 'dots', 'shells', BLACK_LACE),
  'Black Eyelash Lace': laceOf('blossom', 'dots', 'lashes', BLACK_LACE),
  'Black Leaf Lace': laceOf('leaves', 'diamond', 'petals', BLACK_LACE),
  'Black Bow Lace': laceOf('bow', 'dots', 'scallop', BLACK_LACE),
  'Black Fan Lace': laceOf('fan', 'ladder', 'scallop', BLACK_LACE),
  'Black Pearl Lace': laceOf('daisy', 'honeycomb', 'shells', BLACK_LACE, PEARL, { pearls: PEARL }),
  'Black Red Rose Lace': laceOf('rose', 'dots', 'scallop', '#d3203f', '#2f8a52', { bright: BLACK_LACE }),
  // White and ivory
  'White Rose Lace': laceOf('rose', 'honeycomb', 'scallop', '#ffffff', '#ffffff'),
  'White Daisy Lace': laceOf('daisy', 'dots', 'shells', '#ffffff', '#f4c33a'),
  'White Butterfly Lace': laceOf('butterfly', 'web', 'scallop', '#ffffff'),
  'White Heart Lace': laceOf('heart', 'dots', 'scallop', '#ffffff', '#f7a6c4'),
  'White Bow Lace': laceOf('bow', 'honeycomb', 'shells', '#ffffff'),
  'White Vine Lace': laceOf('sprig', 'diamond', 'petals', '#ffffff', '#ffffff'),
  'Snowflake Lace': laceOf('snow', 'dots', 'scallop', '#ffffff', '#a9d6f2', { bright: '#e4f3fc' }),
  'Ivory Pearl Lace': laceOf('double', 'honeycomb', 'scallop', IVORY, PEARL, { pearls: PEARL }),
  'Ivory Fan Lace': laceOf('fan', 'ladder', 'scallop', IVORY, '#dcb884'),
  'Champagne Lace': laceOf('double', 'web', 'petals', '#ecd2a4', '#fff7e6'),
  // Flowers in colours on a light or dark net
  'Cherry Blossom Lace': laceOf('blossom', 'dots', 'scallop', '#ff9dbd', '#d8456f', { bright: '#fff4f6' }),
  'Rose Garden Lace': laceOf('rose', 'diamond', 'scallop', '#e8557f', LEAF, { bright: '#fff8ee' }),
  'Blue Rose Lace': laceOf('rose', 'honeycomb', 'shells', '#3f6fd0', '#5a9a6a', { bright: '#ffffff' }),
  'Sunflower Lace': laceOf('sunflower', 'dots', 'shells', '#ffd23f', '#6b4026', { bright: '#fff6dc' }),
  'Tulip Garden Lace': laceOf('tulip', 'honeycomb', 'petals', '#ee4c7d', LEAF, { bright: '#fff8ee' }),
  'Violet Garden Lace': laceOf('blossom', 'web', 'shells', '#8f6bd6', '#f4c33a', { bright: '#f3ecff' }),
  'Cherry Lace': laceOf('cherry', 'dots', 'scallop', '#d5294d', '#ffffff', { bright: '#ffffff', size: .74 }),
  'Strawberry Lace': laceOf('strawberry', 'dots', 'shells', '#e8304a', '#ffffff', { bright: '#fff0f3', size: .72 }),
  'Butterfly Garden Lace': laceOf('butterfly', 'dots', 'petals', '#4fb0d8', '#ffd84a', { bright: '#ffffff' }),
  // One soft or bright colour
  'Blush Blossom Lace': laceOf('blossom', 'honeycomb', 'scallop', '#f7b9c9', '#ffffff'),
  'Baby Pink Bow Lace': laceOf('bow', 'dots', 'scallop', '#ff9ec2', '#ffffff'),
  'Pink Heart Lace': laceOf('heart', 'diamond', 'shells', '#f0689a', '#ffe1ec'),
  'Red Rose Lace': laceOf('rose', 'honeycomb', 'scallop', '#c4163c', '#c4163c'),
  'Wine Rose Lace': laceOf('double', 'diamond', 'petals', WINE, '#e7a9b9'),
  'Coral Flower Lace': laceOf('double', 'dots', 'shells', '#ff7f66', '#ffe2b8'),
  'Peach Tulip Lace': laceOf('tulip', 'ladder', 'scallop', '#ffb088', '#ffb088'),
  'Mustard Daisy Lace': laceOf('daisy', 'honeycomb', 'shells', '#e0a21f', '#fff1c9'),
  'Mint Leaf Lace': laceOf('leaves', 'dots', 'petals', '#8fdcc0', '#ffffff'),
  'Emerald Leaf Lace': laceOf('sprig', 'honeycomb', 'scallop', '#0f8a5a', '#d6f3e2'),
  'Teal Fan Lace': laceOf('fan', 'web', 'scallop', '#10868c', '#c8f0ee'),
  'Sky Daisy Lace': laceOf('daisy', 'dots', 'scallop', '#7cc0ee', '#ffffff'),
  'Royal Blue Lace': laceOf('blossom', 'diamond', 'petals', '#2c50c4', '#ffffff'),
  'Navy Star Lace': laceOf('star', 'dots', 'shells', NAVY, '#ffffff'),
  'Lavender Butterfly Lace': laceOf('butterfly', 'honeycomb', 'scallop', '#b99ae6', '#fff3b8'),
  'Lilac Sprig Lace': laceOf('sprig', 'dots', 'shells', '#c9a6e8', '#ffffff'),
  'Plum Blossom Lace': laceOf('blossom', 'ladder', 'scallop', '#7a2f72', '#f7c9e8'),
  // Indian, with gold, silver and jewel colours
  'Golden Rose Lace': laceOf('rose', 'honeycomb', 'scallop', GOLD_LACE, GOLD_LACE),
  'Golden Vine Lace': laceOf('sprig', 'diamond', 'petals', GOLD_LACE, '#fff1c9'),
  'Golden Fan Lace': laceOf('fan', 'ladder', 'scallop', GOLD_LACE, '#8b1838'),
  'Golden Mandala Lace': laceOf('mandala', 'web', 'scallop', GOLD_LACE, '#8b1838'),
  'Golden Pearl Lace': laceOf('double', 'dots', 'shells', GOLD_LACE, PEARL, { pearls: PEARL }),
  'Pink Lotus Lace': laceOf('lotus', 'honeycomb', 'scallop', '#f27fa6', '#fff1c9', { bright: GOLD_LACE }),
  'Purple Lotus Lace': laceOf('lotus', 'dots', 'petals', '#8a4bb8', '#fbe6a8', { bright: GOLD_LACE }),
  'Ivory Lotus Lace': laceOf('lotus', 'diamond', 'scallop', IVORY, '#c9973a', { bright: IVORY }),
  'Peacock Lace': laceOf('peacock', 'dots', 'scallop', '#0f7c80', GOLD_LACE, { bright: '#0f7c80', size: .8 }),
  'Peacock Feather Lace': laceOf('feather', 'honeycomb', 'shells', '#14917f', '#f0b93a', { bright: GOLD_LACE }),
  'Maroon Paisley Lace': laceOf('paisley', 'dots', 'scallop', '#8b1838', '#f2c65a', { bright: '#8b1838' }),
  'Green Paisley Lace': laceOf('paisley', 'honeycomb', 'shells', '#0f7b4f', '#f7d678', { bright: GOLD_LACE }),
  'Blue Paisley Lace': laceOf('paisley', 'diamond', 'petals', '#2747a8', '#f7d678', { bright: '#2747a8' }),
  'Golden Paisley Lace': laceOf('paisley', 'web', 'scallop', GOLD_LACE, '#8b1838'),
  'Marigold Lace': laceOf('double', 'honeycomb', 'scallop', '#f58a1f', '#ffe08a', { bright: '#2f8a52' }),
  'Jasmine Lace': laceOf('jasmine', 'dots', 'shells', '#ffffff', LEAF, { bright: '#fffaf0' }),
  'Ruby Stone Lace': laceOf('drop', 'dots', 'shells', '#c4163c', GOLD_LACE, { bright: GOLD_LACE }),
  'Emerald Stone Lace': laceOf('drop', 'honeycomb', 'petals', '#0f8a55', GOLD_LACE, { bright: GOLD_LACE }),
  'Pearl Stone Lace': laceOf('drop', 'web', 'scallop', PEARL, '#e2b7a8', { bright: '#e2b7a8', pearls: PEARL }),
  'Black Gold Lace': laceOf('double', 'dots', 'scallop', '#e6bb3c', '#fff1c9', { bright: BLACK_LACE }),
  'Red Gold Lace': laceOf('mandala', 'honeycomb', 'shells', '#c4163c', '#ffd977', { bright: '#c4163c' }),
  'Wine Gold Lace': laceOf('blossom', 'web', 'petals', '#e6bb3c', '#fff1c9', { bright: WINE }),
  'Navy Gold Lace': laceOf('star', 'diamond', 'scallop', '#e6bb3c', '#ffffff', { bright: NAVY }),
  'Blush Gold Lace': laceOf('rose', 'dots', 'petals', '#f29ab2', '#c9973a', { bright: '#e2b04a' }),
  'Rose Gold Lace': laceOf('blossom', 'honeycomb', 'shells', '#dc9a86', '#fff0e6'),
  'Silver Rose Lace': laceOf('rose', 'diamond', 'scallop', '#ccd2dc', '#ccd2dc'),
  'Silver Mandala Lace': laceOf('mandala', 'dots', 'petals', '#ccd2dc', '#4b5f94'),
  'Elephant Lace': laceOf('elephant', 'dots', 'scallop', '#8b1838', '#a8324f', { bright: GOLD_LACE, tile: 3.9, size: .78 })
});

/* ---------- The order in the lace box: similar colours together ---------- */

const LACE_COLOURS = {
  'Black': [
    'Black Lace', 'Black Rose Lace', 'Black Butterfly Lace', 'Black Leaf Lace', 'Black Fan Lace',
    'Black Bow Lace', 'Black Eyelash Lace', 'Black Pearl Lace', 'Black Red Rose Lace', 'Black Gold Lace',
    'Black Ruffle'
  ],
  'White and Cream': [
    'White Lace', 'White Rose Lace', 'White Daisy Lace', 'White Butterfly Lace', 'White Heart Lace',
    'White Bow Lace', 'White Vine Lace', 'Snowflake Lace', 'Jasmine Lace', 'Classic Ruffle',
    'Cream Lace', 'Ivory Lotus Lace', 'Ivory Pearl Lace', 'Ivory Fan Lace', 'Long Ruffle',
    'Champagne Lace'
  ],
  'Pink': [
    'Tulle Frill', 'Blush Blossom Lace', 'Pink Lace', 'Pink Ruffle', 'Baby Pink Bow Lace',
    'Cherry Blossom Lace', 'Blush Gold Lace', 'Pink Lotus Lace', 'Pink Heart Lace', 'Rose Garden Lace',
    'Tulip Garden Lace'
  ],
  'Red and Maroon': [
    'Strawberry Lace', 'Cherry Lace', 'Red Rose Lace', 'Red Gold Lace', 'Ruby Stone Lace',
    'Maroon Paisley Lace', 'Elephant Lace', 'Wine Rose Lace', 'Wine Gold Lace'
  ],
  'Orange and Yellow': [
    'Coral Flower Lace', 'Peach Tulip Lace', 'Marigold Lace', 'Mustard Daisy Lace', 'Sunflower Lace'
  ],
  'Green': [
    'Mint Leaf Lace', 'Emerald Leaf Lace', 'Emerald Stone Lace', 'Green Paisley Lace', 'Peacock Feather Lace',
    'Peacock Lace', 'Teal Fan Lace'
  ],
  'Blue': [
    'Sky Daisy Lace', 'Butterfly Garden Lace', 'Blue Rose Lace', 'Royal Blue Lace', 'Blue Paisley Lace',
    'Navy Star Lace', 'Navy Gold Lace'
  ],
  'Purple': [
    'Lilac Sprig Lace', 'Lavender Butterfly Lace', 'Violet Garden Lace', 'Purple Lotus Lace', 'Plum Blossom Lace'
  ],
  'Gold': [
    'Golden Net', 'Golden Rose Lace', 'Golden Vine Lace', 'Golden Fan Lace', 'Golden Mandala Lace',
    'Golden Paisley Lace', 'Golden Pearl Lace', 'Rose Gold Lace', 'Pearl Stone Lace'
  ],
  'Silver': [
    'Silver Net', 'Silver Rose Lace', 'Silver Mandala Lace'
  ]
};
