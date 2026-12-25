/* Jeans decorations. Most of them are one tall painting per leg, so flowers and vines can climb up the leg.
   leg.panel(draw, options)   a tall painting. draw(c, w, h) works in inches, x = 0 is the front, y = 0 is the top.
   leg.around(draw)           a painting all the way around the leg
   leg.side(border), leg.hem(border)   a ribbon from laces.js along the side seam or around the hem
   leg.at(u, y, out)          a place on the leg: u = 0 front, .25 outer side, .5 back. y is the height in inches. */

// A drawing from drawings.js, size inches wide
const motif = (c, name, x, y, size, turn = 0, ...colours) => put(c, x, y, size / 200, turn, d => (typeof name === 'function' ? name : DRAWINGS[name])(d, ...colours));

// Thin light and dark threads over everything that is painted, so it looks sewn
function threads(c, w, h) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.lineWidth = .045;
  for (let k = -h; k < w; k += .2) {
    [['rgba(255,255,255,.28)', 0], ['rgba(0,0,0,.16)', .1]].forEach(([colour, shift]) => { c.strokeStyle = colour; c.beginPath(); c.moveTo(k + shift, 0); c.lineTo(k + shift + h * .5, h); c.stroke(); });
  }
  c.restore();
}

// A branch that climbs up the leg: big flowers at the bottom, small ones and buds at the top.
const vine = (flowers, { leaves = '#4f9a57', stem = '#3d7a45', size = 3.6, wild = false } = {}) => leg => leg.panel((c, w, h) => {
  const x = p => w * (.56 + .2 * Math.sin(p * 9 + .6)), y = p => h * (1 - .93 * p), n = Math.max(3, Math.round(h / 3.1));
  c.strokeStyle = stem; c.lineCap = 'round'; c.lineWidth = .24; c.beginPath();
  for (let p = 0; p <= 1; p += .02) c.lineTo(x(p), y(p));
  c.stroke();
  for (let k = 0; k < n * 2; k++) {
    const p = (k + .7) / (n * 2), side = k % 2 ? 1 : -1, long = mix(2.5, 1.2, p);
    c.lineWidth = .13; c.beginPath(); c.moveTo(x(p), y(p)); c.quadraticCurveTo(x(p) + side * long * .5, y(p) - .1, x(p) + side * long, y(p) - long * .5); c.stroke();
    put(c, x(p) + side * long * .95, y(p) - long * .62, long / 230, side * 1.05, d => leaf(d, k % 3 ? leaves : shade(leaves, .22), 7));
    put(c, x(p) + side * long * .42, y(p) + long * .12, long / 330, side * 1.9, d => leaf(d, shade(leaves, -.12), 7));
  }
  for (let k = 0; k < n; k++) {
    const p = k / n, big = size * mix(1, .45, p), side = k % 2 ? 1 : -1, f = flowers[k % flowers.length];
    motif(c, f, x(p) + side * big * (wild ? .34 : .16), y(p) - (k ? 0 : big * .3), big, side * .35);
    if (k < n - 1) motif(c, flowers[(k + 1) % flowers.length], x(p + .5 / n) - side * big * .5, y(p + .5 / n), big * .48, -side * .4);
  }
  threads(c, w, h);
});

// Small pictures all over the leg
const scatter = (list, { size = 2.5, sewn = true } = {}) => leg => leg.panel((c, w, h) => {
  const random = randomNumbers(23), rows = Math.max(2, Math.round(h / (size * 1.15)));
  for (let k = 0; k < rows; k++) {
    [k % 2 ? .24 : .4, k % 2 ? .74 : .9].forEach((x, i) => {
      const big = size * (i === k % 2 ? 1 : .68), draw = list[(k * 2 + i) % list.length];
      motif(c, draw, w * x + (random() - .5) * .5, (k + .5 + (random() - .5) * .3) * h / rows, big, (random() - .5) * .7);
    });
  }
  if (sewn) threads(c, w, h);
});

// A picture that starts at the hem and gets thinner towards the knee
const fromHem = (part, draw) => leg => leg.around((c, w, h) => { c.save(); c.translate(0, h); draw(c, w, Math.min(h * .95, Math.max(4, h * part))); c.restore(); });

// A round or square patch with a stitched edge
const patch = (ground, draw, round = false) => c => {
  shape(c, ground, () => round ? c.arc(0, 0, 96, 0, TAU) : c.rect(-92, -92, 184, 184), 6);
  c.setLineDash([15, 10]); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); round ? c.arc(0, 0, 80, 0, TAU) : c.rect(-78, -78, 156, 156); c.stroke(); c.setLineDash([]);
  put(c, 0, 0, .6, 0, draw);
};
const clothPatch = (ground, ink, pattern) => c => {
  c.save(); c.beginPath(); c.rect(-92, -92, 184, 184); c.clip(); c.scale(.72, .72); c.translate(-128, -128); woven(ground, ink, pattern).draw(c); c.restore();
  shape(c, null, () => c.rect(-92, -92, 184, 184), 6); c.setLineDash([15, 10]); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(-80, -80, 160, 160); c.setLineDash([]);
};
const patches = list => leg => leg.panel((c, w, h) => {
  const spots = [[.36, .88, 4], [.72, .62, 3.6], [.3, .4, 3.3], [.7, .16, 3.6]].slice(h < 10 ? 2 : 0);
  spots.forEach(([x, y, size], k) => motif(c, list[k % list.length], w * x, clamp(h * y, size / 2, h - size / 2), size, [.12, -.1, .2, -.16][k]));
});
const kneePatch = draw => leg => leg.panel((c, w, h) => motif(c, draw, w * .5, clamp(h - (leg.knee - leg.low), 2.8, Math.max(2.8, h - 2.8)), 5), { from: -.14, to: .14 });

// Holes with loose white threads. holes: [height above the knee, how tall, how wide]
const rips = (holes, inside) => (leg, sketch) => holes.forEach(([up, tall, wide], n) => {
  const middle = leg.short ? .12 : .01, y = leg.knee + (leg.short ? up * .3 : up);
  if (leg.short) { tall *= .7; wide *= .7; }
  if (y + tall > leg.top || y - tall < leg.low) return;
  const at = (turn, part, out) => leg.at(middle + wide * part * Math.cos(turn) * (1 + .16 * Math.sin(turn * 5 + n)), y + tall * part * Math.sin(turn) * (1 + .1 * Math.sin(turn * 7)), out);
  sketch.surface(40, 4, true, (i, j) => at(i / 40 * TAU, j / 4, .07), sketch.plain(inside || '#dcb596'), null);
  if (inside) for (let k = -4; k <= 4; k++) [1, -1].forEach(s => {
    const line = [-1, -.5, 0, .5, 1].map(p => [k / 4 + s * p * .5, p]).filter(([a, b]) => a * a + b * b < .95).map(([a, b]) => leg.at(middle + a * wide, y + b * tall, .1));
    if (line.length > 1) sketch.line(line, .045, false, sketch.plain('#1c1a1c'));
  });
  sketch.line(Array.from({ length: 40 }, (_, i) => at(i / 40 * TAU, 1, .1)), .11, true, sketch.plain('#eef2f8'));
  if (!inside) for (let k = 0; k < Math.round(tall * 3); k++) {
    const h = -.85 + 1.7 * (k + .5) / Math.round(tall * 3), long = Math.sqrt(1 - h * h) * wide;
    sketch.line([-1, -.4, .3, 1].map((x, i) => leg.at(middle + x * long, y + h * tall + (i % 3 ? .1 : 0), .13)), .05, false, sketch.plain('#ffffff'));
  }
});

// Small stones in the shape of a heart, a star or a flower
const stoneShapes = (kind, size, colour) => (leg, sketch) => {
  const outline = { heart: a => [.95 * Math.sin(a) ** 3, .8 * Math.cos(a) - .32 * Math.cos(2 * a) - .12 * Math.cos(3 * a)], star: a => { const r = .62 + .38 * Math.cos(5 * a); return [r * Math.sin(a), r * Math.cos(a)]; }, flower: a => { const r = .62 + .3 * Math.abs(Math.cos(2.5 * a)); return [r * Math.sin(a), r * Math.cos(a)]; } }[kind];
  const points = [], n = Math.max(2, Math.round((leg.top - leg.low) / 5));
  for (let k = 0; k < n; k++) for (let i = 0; i < 26; i++) { const [x, y] = outline(i / 26 * TAU), big = k % 2 ? 1.2 : 1.8; points.push(leg.at((k % 2 ? .24 : .08) + x * big / leg.round, mix(leg.low + 1.5, leg.top - 1.5, k / (n - 1)) + y * big, .08)); }
  sketch.beads(points, size, colour, size > .2);
};

// Makes the painting disappear softly at the top.
function fadeTop(c, w, h, long) {
  c.globalCompositeOperation = 'destination-out';
  const g = c.createLinearGradient(0, 0, 0, long); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, long); c.globalCompositeOperation = 'source-over';
}
const night = (c, w, h) => { const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(24,20,70,0)'); g.addColorStop(.35, 'rgba(38,24,96,.9)'); g.addColorStop(1, '#5b2a86'); c.fillStyle = g; c.fillRect(0, -h, w, h); };
const repeatAlong = (w, every, draw) => { const n = Math.max(2, Math.round(w / every)); for (let k = 0; k <= n; k++) draw(k * w / n, k); };

const JEANS_DECORATIONS = {
  'No Decoration'() {},

  /* Sewn flowers */
  'Flower Embroidery': vine([c => DRAWINGS.blossom(c), 'daisy', c => DRAWINGS.poppy(c)]),
  'Rose Vine': vine([c => DRAWINGS.rose(c), c => DRAWINGS.rose(c, '#f0628a', '#a82a55')], { size: 4 }),
  'White Roses': vine([c => DRAWINGS.rose(c, '#fffaf2', '#c9a27a')], { size: 4, leaves: '#6f9f6a' }),
  'Sunflowers': vine(['sunflower'], { size: 4.4 }),
  'Daisy Chain': vine([c => DRAWINGS.daisy(c)], { size: 3.2 }),
  'Cherry Blossom': vine([c => DRAWINGS.blossom(c), c => DRAWINGS.blossom(c, '#ffe3ec')], { stem: '#6b4030', leaves: '#8fbf7a', size: 3, wild: true }),
  'Hibiscus': vine(['hibiscus', c => DRAWINGS.blossom(c, '#ffb14a')], { size: 4.4 }),
  'Blue Poppies': vine([c => DRAWINGS.poppy(c), c => DRAWINGS.poppy(c, '#8fc4f5')], { size: 3.6 }),
  'Red Poppies': vine([c => DRAWINGS.poppy(c, '#e8322f')], { size: 4 }),
  'Tulips': scatter([c => DRAWINGS.tulip(c), c => DRAWINGS.tulip(c, '#f6b92c'), c => DRAWINGS.tulip(c, '#8e6bd1')], { size: 3.4 }),
  'Lavender': scatter(['lavender'], { size: 3.8 }),
  'Lotus': vine([c => DRAWINGS.lotus(c), c => DRAWINGS.lotus(c, '#b98be8')], { size: 4 }),
  'Ivy Leaves': vine([c => { petals(c, '#3f8f4d', 5, 98, 40, 6); }], { size: 2.4, leaves: '#2f8a52' }),
  'Tropical Leaves': vine(['palm', 'monstera'], { size: 4.6, leaves: '#2f8a52' }),

  /* Pictures all over */
  'Butterflies': scatter([c => DRAWINGS.butterfly(c), c => DRAWINGS.butterfly(c, '#3c9ad8', '#a8e0f2'), c => DRAWINGS.butterfly(c, '#f08a2c', '#ffd76a')], { size: 3.3 }),
  'Monarchs': scatter([c => DRAWINGS.butterfly(c, '#f07a1c', '#f7a83a')], { size: 3.6 }),
  'Hearts': scatter([c => DRAWINGS.heart(c), c => DRAWINGS.heart(c, '#f58bb0'), c => DRAWINGS.heart(c, '#ffffff')], { size: 2.4 }),
  'Stars': scatter([c => DRAWINGS.star(c), c => DRAWINGS.star(c, '#ffffff')], { size: 2.6 }),
  'Moon and Stars': scatter(['moon', c => DRAWINGS.star(c), 'sun', c => DRAWINGS.star(c, '#ffffff')], { size: 3 }),
  'Smileys': scatter(['smile', c => { petals(c, '#ffffff', 7, 100, 38); put(c, 0, 0, .5, 0, DRAWINGS.smile); }], { size: 2.7 }),
  'Cherries': scatter(['cherry'], { size: 2.8 }),
  'Strawberries': scatter(['strawberry', c => DRAWINGS.daisy(c)], { size: 2.7 }),
  'Mushrooms': scatter(['mushroom', c => leaf(c), 'ladybug'], { size: 2.8 }),
  'Lightning': scatter(['lightning', c => DRAWINGS.star(c, '#ffffff')], { size: 3 }),
  'Evil Eye': scatter(['evileye'], { size: 2.4 }),
  'Bees': scatter(['bee', c => DRAWINGS.daisy(c)], { size: 2.6 }),
  'Clouds': scatter([c => DRAWINGS.cloud(c), 'rainbow', 'rain'], { size: 3.2 }),
  'Bows': scatter([c => DRAWINGS.bow(c), c => DRAWINGS.bow(c, '#ffffff')], { size: 2.8 }),
  'Cute Animals': scatter(['cat', 'panda', 'bunny', 'bear', c => DRAWINGS.paw(c, '#ffffff')], { size: 2.8 }),
  'Music': scatter(['music', 'cassette', c => DRAWINGS.star(c)], { size: 3 }),
  'Space': scatter([c => DRAWINGS.planet(c), 'rocket', c => DRAWINGS.star(c, '#ffffff'), 'moon', c => DRAWINGS.planet(c, '#8e6bd1')], { size: 3 }),
  'Peace and Love': scatter([c => DRAWINGS.peace(c, '#ffffff'), c => DRAWINGS.heart(c), 'yinyang', c => DRAWINGS.daisy(c)], { size: 2.7 }),
  'Peacock Feathers': scatter(['feather'], { size: 4.2 }),
  'Mandala': leg => leg.panel((c, w, h) => { motif(c, 'mandala', w * .5, h * .24, Math.min(6.4, h * .5)); if (h > 10) { motif(c, 'mandala', w * .5, h * .6, 4.2, 0, '#3c78c8', '#f2b52c'); motif(c, 'mandala', w * .5, h * .86, 3, 0, '#8e6bd1', '#ffb7cf'); } threads(c, w, h); }),
  'Paisley': scatter([c => DRAWINGS.paisley(c), c => DRAWINGS.paisley(c, '#0f7c80', '#fff1c9')], { size: 3.2 }),

  /* Pictures from the hem up */
  'Flames': fromHem(.5, (c, w, h) => [['#d3281f', 1, 0], ['#f2701d', .74, .35], ['#ffd034', .45, .6]].forEach(([colour, tall, shift]) => {
    c.fillStyle = colour; c.beginPath(); c.moveTo(0, 0);
    const n = Math.max(5, Math.round(w / 2.6)), step = w / n;
    c.lineTo(0, -h * tall * .3);
    for (let k = 0; k < n; k++) { const x = k * step, top = -h * tall * [1, .7, .88, .62][k % 4]; c.bezierCurveTo(x + step * .1, top * .5, x + step * (.7 - shift * .3), top * .6, x + step * .45, top); c.bezierCurveTo(x + step * 1.05, top * .7, x + step * .8, top * .35, x + step, -h * tall * .3); }
    c.lineTo(w, 0); c.fill();
  })),
  'Ocean Waves': fromHem(.42, (c, w, h) => ['#bfe6f5', '#5fb4e8', '#2f78c8', '#1f4a94'].forEach((colour, k) => { c.fillStyle = colour; c.strokeStyle = '#fff'; c.lineWidth = .16; c.beginPath(); c.moveTo(0, .2); const n = Math.round(w / 4); for (let x = 0; x <= 80; x++) c.lineTo(x / 80 * w, -h * (1 - k * .24) + h * .07 * Math.sin(x / 80 * TAU * n + k * 1.7)); c.lineTo(w, .2); c.fill(); c.stroke(); })),
  'Mountains': fromHem(.45, (c, w, h) => { const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(.6, 'rgba(255,150,90,.95)'); g.addColorStop(1, '#ff7f6a'); c.fillStyle = g; c.fillRect(0, -h, w, h); [['#7d7fc0', .72, 4.2], ['#4f5a9a', .52, 3.2], ['#27365f', .32, 2.4]].forEach(([colour, tall, every]) => { c.fillStyle = colour; c.beginPath(); c.moveTo(0, 0); const n = Math.max(3, Math.round(w / every)); for (let k = 0; k <= n * 2; k++) c.lineTo(k / (n * 2) * w, k % 2 ? -h * tall * (k % 4 === 1 ? 1 : .8) : -h * tall * .45); c.lineTo(w, 0); c.fill(); }); }),
  'Galaxy': fromHem(.8, (c, w, h) => { night(c, w, h); const random = randomNumbers(5); for (let k = 0; k < 150; k++) { c.fillStyle = ['#fff', '#ffd9f2', '#bfe0ff'][k % 3]; c.beginPath(); c.arc(random() * w, -h * random() * .85, .04 + random() * .11, 0, TAU); c.fill(); } repeatAlong(w, 6, (x, k) => { motif(c, 'planet', x, -h * (k % 2 ? .3 : .55), 2.8, 0, ['#f08a4a', '#5fb4e8', '#f58bb0'][k % 3]); }); }),
  'Flower Garden': fromHem(.4, (c, w, h) => repeatAlong(w, 1.5, (x, k) => { const tall = h * [.9, .55, .75, .45][k % 4]; c.strokeStyle = '#3d7a45'; c.lineWidth = .15; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + .4, -tall / 2, x, -tall); c.stroke(); put(c, x + .4, -tall * .4, .006, .9, d => leaf(d)); motif(c, [d => DRAWINGS.rose(d), 'daisy', d => DRAWINGS.poppy(d), 'sunflower'][k % 4], x, -tall, 2.1); })),
  'Ombre Hem': fromHem(.8, (c, w, h) => { const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,250,244,.95)'); c.fillStyle = g; c.fillRect(0, -h, w, h); }),
  'Pink Ombre': fromHem(.8, (c, w, h) => { const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(240,110,160,0)'); g.addColorStop(1, 'rgba(245,130,175,.97)'); c.fillStyle = g; c.fillRect(0, -h, w, h); }),
  'Paint Splash': leg => leg.around((c, w, h) => { const random = randomNumbers(31); for (let k = 0; k < 90; k++) { const x = random() * w, y = random() * h, r = .15 + random() ** 3 * 1.3; c.fillStyle = ['#e0457b', '#ffc928', '#1fa3b8', '#ffffff', '#7d5bd0', '#3fa564'][k % 6]; c.beginPath(); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, q = r * (1 + .12 * Math.sin(a * 5 + k) + .08 * Math.sin(a * 9 + k * 2) + .1 * Math.sin(a * 2 + k)); c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + (random() - .5) * r * 5, y + (random() - .5) * r * 5, .05 + random() * .14, 0, TAU); c.fill(); } } }),
  'Bleach Splash': leg => leg.around((c, w, h) => { const random = randomNumbers(17); for (let k = 0; k < 34; k++) { const x = random() * w, y = random() * h, r = .8 + random() * 2.2, g = c.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, 'rgba(255,246,232,.85)'); g.addColorStop(.8, 'rgba(255,236,214,.55)'); g.addColorStop(1, 'rgba(255,236,214,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } fadeTop(c, w, h, 5); }),

  /* Patches */
  'Patches': patches([patch('#c84f70', d => DRAWINGS.heart(d, '#fff')), patch('#3c78c8', d => DRAWINGS.star(d)), patch('#3fa564', DRAWINGS.smile, true), patch('#f2b52c', d => DRAWINGS.daisy(d, '#ffffff', '#e0762a'))]),
  'Fun Badges': patches([patch('#1f2a55', DRAWINGS.rocket, true), patch('#ffd9e6', DRAWINGS.cat, true), patch('#bfe6f5', DRAWINGS.rainbow, true), patch('#fff3dc', DRAWINGS.icecream, true)]),
  'Bandana Patches': patches([clothPatch('#c4163c', '#ffffff', 'Paisley'), clothPatch('#1f3f94', '#ffffff', 'Paisley'), clothPatch('#1c1a1c', '#ffffff', 'Paisley')]),
  'Patchwork': leg => leg.around((c, w, h) => { const n = Math.max(6, Math.round(w / 3.3)), size = w / n, random = randomNumbers(9), rows = Math.ceil(h / size), kinds = [['#f4e3c4', '#c84f70', 'Floral'], ['#a9c4dd', '#ffffff', 'Checks'], ['#c4163c', '#ffffff', 'Paisley'], ['#2f4a73', '#ffd23f', 'Stars'], ['#e8d3e8', '#7d5bd0', 'Polka Dots'], ['#3f7f6a', '#fff1c9', 'Leaves']]; for (let x = 0; x < n; x++) for (let y = 0; y < rows; y++) if (random() < .72) motif(c, clothPatch(...kinds[Math.floor(random() * 6)]), (x + .5) * size, (y + .5) * size, size * 1.06); fadeTop(c, w, h, .6); }),
  'Heart Knees': kneePatch(patch('#d5294d', d => DRAWINGS.heart(d, '#ffd3e2'))),
  'Daisy Knees': kneePatch(patch('#5fb4e8', d => DRAWINGS.daisy(d), true)),
  'Star Knees': kneePatch(patch('#1f2a55', d => DRAWINGS.star(d))),

  /* Torn denim */
  'Ripped Knees': rips([[0, 1.5, .1], [4.2, .9, .07]]),
  'Heavy Rips': rips([[-6.5, .9, .08], [-3, 1.2, .1], [.4, 1.7, .12], [4.6, 1.2, .1], [8.2, .9, .08]]),
  'Thigh Rips': rips([[7, 1.1, .09], [9.8, .7, .07]]),
  'Fishnet Rips': rips([[0, 2, .12], [5.2, 1.4, .1]], '#f3d9c4'),

  /* Ribbons along the side */
  'Side Stripe': leg => leg.side(stripes(['#c84f70', '#c84f70'], 1.8)),
  'Double Stripe': leg => leg.side(stripes(['#ffffff', '#1c1a1c', '#ffffff'], 1.8)),
  'Rainbow Stripe': leg => leg.side(LACES['Rainbow Trim']),
  'Checker Stripe': leg => leg.side(LACES['Checker Band']),
  'Floral Tape': leg => leg.side(LACES['Rose Trim']),
  'Daisy Tape': leg => leg.side(LACES['Daisy Trim']),
  'Lace Sides': leg => leg.side(LACES['White Lace']),
  'Lace-Up Sides': leg => leg.side(LACES['Lace-Up Ribbon']),
  'Leather Sides': leg => leg.side(LACES['Leather Band']),
  'Fringe Sides': (leg, sketch) => { for (let k = 0, n = Math.round((leg.belt - leg.low) / .55); k < n; k++) { const y = mix(leg.low + 1.5, leg.belt - 1, k / n); sketch.line([leg.at(.25, y, .08), leg.at(.26, y - .9, .55), leg.at(.265, y - 2.2, .5)], .1, false, sketch.plain(k % 2 ? '#a0683c' : '#8a5530')); } },

  /* Ribbons around the hem */
  'Lace Hem': leg => leg.hem(LACES['White Lace']),
  'Fringe Hem': leg => leg.hem(LACES['Frayed Edge']),
  'Bandana Hem': leg => leg.hem({ ...woven('#c4163c', '#ffffff', 'Paisley', 4), high: 4 }),
  'Checkerboard Hem': leg => leg.hem({ ...woven('#ffffff', '#1c1a1c', 'Checkerboard', 2.2), high: 4.4 }),

  /* Pearls, stones and metal */
  'Pearls': (leg, sketch) => { const n = Math.round((leg.top - leg.low) * 4.5); sketch.beads(Array.from({ length: n }, (_, k) => leg.at(-.05 + (k * .618 % 1) * .42, mix(leg.low, leg.top, (k / n) ** 1.6), .14)), .26, PEARL); },
  'Pearl Sides': (leg, sketch) => [.225, .275].forEach(u => { const n = Math.round((leg.belt - leg.low) / .75); sketch.beads(Array.from({ length: n }, (_, k) => leg.at(u, mix(leg.low, leg.belt - .5, k / n), .14)), .28, PEARL); }),
  'Pearl Hearts': stoneShapes('heart', .21, PEARL),
  'Rhinestones': (leg, sketch) => { const n = Math.round((leg.top - leg.low) * 13); [['#ffffff', 0], ['#ffc4e0', 1], ['#bfe3f7', 2]].forEach(([colour, k0]) => sketch.beads(Array.from({ length: Math.floor(n / 3) }, (_, k) => { const i = k * 3 + k0; return leg.at(-.1 + (i * .618 % 1) * .6, mix(leg.low - .8, leg.top, (i / n) ** 1.3), .07); }), .15, colour, false)); },
  'Crystal Stars': stoneShapes('star', .19, '#e6f5ff'),
  'Crystal Flowers': stoneShapes('flower', .19, '#ffc4e0'),
  'Crystal Rain': (leg, sketch) => { const points = []; for (let k = 0; k < 9; k++) { const u = -.06 + k * .055, low = mix(leg.top, leg.low, [.9, .5, .75, .4, 1, .6, .8, .45, .95][k]); for (let y = leg.top; y > low; y -= .7) points.push(leg.at(u, y, .08)); } sketch.beads(points, .15, '#e6f5ff', false); },
  'Gold Studs': (leg, sketch) => [.19, .25, .31].forEach((u, i) => { const n = Math.round((leg.belt - leg.low) / 1.3); sketch.beads(Array.from({ length: n }, (_, k) => leg.at(u, mix(leg.low, leg.belt - .5, (k + (i % 2) * .5) / n), .1)), .24, GOLD); }),
  'Waist Chain': (leg, sketch) => [[3.4, .3], [5.2, .3]].forEach(([deep, size]) => sketch.beads(Array.from({ length: 34 }, (_, k) => { const p = k / 33; return leg.hip(mix(.42, 1.75, p), leg.belt - deep * 4 * p * (1 - p) * .9, .3); }), size * .8, SILVER))
};
