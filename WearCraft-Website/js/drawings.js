/* Small drawings, painted by code: flowers, animals, food and more.
   They are used for T-shirt prints, jeans decorations and borders.
   Every drawing is made around the middle (0, 0) and is about 200 wide and 200 high. */

const OUTLINE = '#2a1a1e';

// Fills a shape with a colour and draws its outline. path() makes the shape.
function shape(c, colour, path, line = 5) {
  c.beginPath();
  path();
  if (colour) { c.fillStyle = colour; c.fill(); }
  if (line) { c.strokeStyle = OUTLINE; c.lineWidth = line; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
const oval = (c, colour, x, y, w, h = w, turn = 0, line = 5) => shape(c, colour, () => c.ellipse(x, y, w, h, turn, 0, TAU), line);
const lines = (c, colour, points, width = 6) => { c.beginPath(); points.forEach(([x, y]) => c.lineTo(x, y)); c.strokeStyle = colour; c.lineWidth = width; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const corners = (c, colour, points, line = 5) => shape(c, colour, () => { points.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); }, line);
const curve = (c, colour, p, width = 6) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 4) c.quadraticCurveTo(p[k], p[k + 1], p[k + 2], p[k + 3]); c.strokeStyle = colour; c.lineWidth = width; c.lineCap = 'round'; c.stroke(); };

// Draws again, moved, turned and resized.
function put(c, x, y, size, turn, draw) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size); draw(c); c.restore();
}

// Both sides the same, like a face or a butterfly
const bothSides = (c, draw) => [1, -1].forEach(s => { c.save(); c.scale(s, 1); draw(); c.restore(); });

// A flower with separate petals. wide and long are the size of one petal.
function petals(c, colour, count, long, wide, line = 4, start = 0) {
  for (let k = 0; k < count; k++) {
    c.save(); c.rotate(start + k / count * TAU);
    shape(c, colour, () => { c.moveTo(0, 0); c.bezierCurveTo(-wide * 1.4, -long * .45, -wide * .8, -long, 0, -long); c.bezierCurveTo(wide * .8, -long, wide * 1.4, -long * .45, 0, 0); }, line);
    c.restore();
  }
}

function leaf(c, colour = '#4f9a57', line = 4) {
  shape(c, colour, () => { c.moveTo(0, 95); c.quadraticCurveTo(-75, 10, 0, -95); c.quadraticCurveTo(75, 10, 0, 95); }, line);
  lines(c, 'rgba(255,255,255,.6)', [[0, 80], [0, -60]], 5);
}

function text(c, words, colour, font = 'italic bold 64px Georgia, serif') {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font; c.lineJoin = 'round';
  words.forEach((word, k) => {
    const y = (k - (words.length - 1) / 2) * 68;
    c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeText(word, 0, y, 215); c.fillStyle = colour; c.fillText(word, 0, y, 215);
  });
}

const DRAWINGS = {
  /* Flowers and leaves */
  rose(c, colour = '#d5294d', dark = '#8f1232') {
    petals(c, colour, 5, 98, 52);
    petals(c, colour, 5, 70, 40, 4, .6);
    oval(c, colour, 0, 0, 42);
    c.strokeStyle = dark; c.lineWidth = 7; c.beginPath();
    for (let a = 0; a < 13; a += .3) c.lineTo((4 + a * 2.6) * Math.cos(a), (4 + a * 2.6) * Math.sin(a));
    c.stroke();
  },
  daisy(c, colour = '#ffffff', middle = '#f4b92a') { petals(c, colour, 12, 98, 17, 3); oval(c, middle, 0, 0, 30); },
  sunflower(c) { petals(c, '#f7a81b', 14, 98, 18, 3, .2); petals(c, '#ffd23f', 14, 86, 17, 3); oval(c, '#5b3217', 0, 0, 40); for (let k = 0; k < 16; k++) oval(c, '#a86a30', 26 * Math.cos(k * 2.4) * Math.sqrt(k / 16) * 1.2, 26 * Math.sin(k * 2.4) * Math.sqrt(k / 16) * 1.2, 4, 4, 0, 0); },
  blossom(c, colour = '#ffb7cf') { petals(c, colour, 5, 95, 48, 4); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .6; lines(c, '#c2355f', [[0, 0], [38 * Math.sin(a), -38 * Math.cos(a)]], 4); oval(c, '#f4c542', 40 * Math.sin(a), -40 * Math.cos(a), 6, 6, 0, 0); } oval(c, '#c2355f', 0, 0, 11, 11, 0, 0); },
  hibiscus(c) { petals(c, '#ff5a4d', 5, 98, 56); petals(c, '#b01d3a', 5, 42, 16, 0); lines(c, '#ffd35a', [[0, 0], [30, -50], [52, -70]], 11); [[52, -70], [40, -74], [58, -58]].forEach(([x, y]) => oval(c, '#ffe9a0', x, y, 8, 8, 0, 2)); },
  tulip(c, colour = '#ee4c7d') { lines(c, '#3f8f4d', [[0, 0], [0, 98]], 11); put(c, 32, 55, .5, .5, d => leaf(d)); shape(c, colour, () => { c.moveTo(-50, -88); c.quadraticCurveTo(-26, -70, -22, -52); c.quadraticCurveTo(-10, -88, 0, -98); c.quadraticCurveTo(10, -88, 22, -52); c.quadraticCurveTo(26, -70, 50, -88); c.quadraticCurveTo(68, 14, 0, 18); c.quadraticCurveTo(-68, 14, -50, -88); }); },
  lavender(c) { curve(c, '#4f8a4f', [0, 98, 6, 20, 0, -80], 8); for (let k = 0; k < 7; k++) [-1, 1].forEach(s => oval(c, k % 2 ? '#8e6bd1' : '#b395ea', s * (22 - k * 2), 22 - k * 18, 17, 11, -s * .6, 3)); oval(c, '#8e6bd1', 0, -98, 9, 14, 0, 3); },
  poppy(c, colour = '#3f7fe0') { petals(c, colour, 4, 98, 66); oval(c, '#1d2b4d', 0, 0, 24); for (let k = 0; k < 10; k++) oval(c, '#ffe08a', 36 * Math.cos(k / 10 * TAU), 36 * Math.sin(k / 10 * TAU), 5, 5, 0, 0); },
  lotus(c, colour = '#f58bb0') { [[-1.25, 88], [1.25, 88], [-.75, 94], [.75, 94], [-.32, 98], [.32, 98], [0, 104]].forEach(([a, long]) => { c.save(); c.translate(0, 58); c.rotate(a); shape(c, a ? colour : '#ffd3e2', () => { c.moveTo(0, 0); c.bezierCurveTo(-46, -40, -18, -long * .9, 0, -long * 1.3); c.bezierCurveTo(18, -long * .9, 46, -40, 0, 0); }); c.restore(); }); curve(c, '#3f8f4d', [-88, 70, 0, 100, 88, 70], 10); },
  leaf,
  palm(c) { for (let k = -3; k <= 3; k++) { c.save(); c.translate(0, 70); c.rotate(k * .42); shape(c, k % 2 ? '#3f9a5b' : '#2c7a49', () => { c.moveTo(0, 0); c.quadraticCurveTo(-26, -80, 0, -160 + Math.abs(k) * 14); c.quadraticCurveTo(26, -80, 0, 0); }, 4); c.restore(); } },
  monstera(c) { shape(c, '#2f8a52', () => { c.moveTo(0, 95); c.bezierCurveTo(-130, 60, -100, -70, 0, -95); c.bezierCurveTo(100, -70, 130, 60, 0, 95); }); lines(c, '#cfeec9', [[0, 92], [0, -78]], 6); [-40, -5, 30].forEach(y => bothSides(c, () => { lines(c, '#cfeec9', [[0, y + 24], [44, y - 4]], 4); oval(c, OUTLINE, 66, y - 12, 26, 6, -.5, 0); })); },
  cactus(c) { corners(c, '#d9824a', [[-42, 45], [42, 45], [30, 98], [-30, 98]]); shape(c, '#4aa564', () => c.ellipse(0, -18, 30, 66, 0, 0, TAU)); bothSides(c, () => { curve(c, OUTLINE, [30, 8, 66, 10, 60, -40], 28); curve(c, '#4aa564', [28, 8, 66, 10, 60, -40], 19); }); [[-10, -50], [8, -30], [-8, -8], [10, 14]].forEach(([x, y]) => lines(c, '#fff', [[x, y], [x + 5, y - 9]], 4)); put(c, 0, -84, .22, 0, d => DRAWINGS.blossom(d, '#ff7fae')); },
  mushroom(c) { shape(c, '#fff3dc', () => { c.moveTo(-28, 0); c.quadraticCurveTo(-20, 50, -34, 90); c.lineTo(34, 90); c.quadraticCurveTo(20, 50, 28, 0); }); shape(c, '#e2362f', () => { c.moveTo(-96, 10); c.bezierCurveTo(-90, -120, 90, -120, 96, 10); c.quadraticCurveTo(0, 36, -96, 10); }); [[-48, -20, 14], [0, -58, 17], [46, -22, 15], [6, -8, 10]].forEach(([x, y, r]) => oval(c, '#fff', x, y, r, r, 0, 0)); },
  feather(c) { shape(c, '#1f8f86', () => { c.moveTo(0, 98); c.bezierCurveTo(-90, 10, -60, -95, 0, -98); c.bezierCurveTo(60, -95, 90, 10, 0, 98); }); for (let k = 0; k < 7; k++) bothSides(c, () => lines(c, '#7fd0a0', [[0, 78 - k * 14], [40 - k, 38 - k * 14]], 3)); oval(c, '#d9a52b', 0, -36, 36, 42); oval(c, '#1f5fc0', 0, -34, 24, 28, 0, 0); oval(c, '#12204f', 0, -26, 13, 16, 0, 0); lines(c, '#e8d08a', [[0, 98], [0, 10]], 5); },

  /* Fruit and food */
  cherry(c) { curve(c, '#4f8a3f', [-38, 40, -30, -40, 24, -90], 8); curve(c, '#4f8a3f', [44, 50, 44, -30, 24, -90], 8); put(c, 58, -78, .4, 1.2, d => leaf(d)); [[-42, 54], [44, 62]].forEach(([x, y]) => { oval(c, '#d81e3c', x, y, 37); oval(c, 'rgba(255,255,255,.75)', x - 12, y - 13, 9, 6, -.6, 0); }); },
  strawberry(c) { shape(c, '#e8304a', () => { c.moveTo(0, 98); c.bezierCurveTo(-120, 0, -80, -66, 0, -50); c.bezierCurveTo(80, -66, 120, 0, 0, 98); }); for (let k = 0; k < 11; k++) oval(c, '#ffe08a', ((k * 37) % 100 - 50) * (k < 8 ? 1 : .35), -26 + Math.floor(k / 3) * 27, 4, 7, 0, 0); for (let k = -2; k <= 2; k++) put(c, k * 15, -60, .36, k * .7, d => leaf(d, '#3f9a4d', 9)); },
  lemon(c) { oval(c, '#ffdf3f', 0, 8, 88, 62, -.4); oval(c, '#ffdf3f', 78, -30, 14, 11, -.4); put(c, -40, -66, .5, -1, d => leaf(d)); curve(c, '#fff6b0', [-50, 10, -30, -28, 10, -34], 9); },
  avocado(c) { shape(c, '#3f7a35', () => { c.moveTo(0, -98); c.bezierCurveTo(52, -98, 40, -30, 66, 10); c.bezierCurveTo(100, 110, -100, 110, -66, 10); c.bezierCurveTo(-40, -30, -52, -98, 0, -98); }); shape(c, '#e4ee9a', () => { c.moveTo(0, -78); c.bezierCurveTo(34, -78, 26, -24, 48, 14); c.bezierCurveTo(74, 90, -74, 90, -48, 14); c.bezierCurveTo(-26, -24, -34, -78, 0, -78); }, 0); oval(c, '#8a5a30', 0, 34, 31); },
  icecream(c) { corners(c, '#e0a45a', [[-44, 0], [44, 0], [0, 98]]); lines(c, '#a86a30', [[-22, 2], [16, 60]], 4); lines(c, '#a86a30', [[22, 2], [-16, 60]], 4); oval(c, '#ff9fc4', -30, -18, 36); oval(c, '#fff3dc', 30, -18, 36); oval(c, '#8fdcc0', 0, -56, 38); oval(c, '#d81e3c', 0, -94, 12, 12, 0, 4); },
  donut(c) { oval(c, '#dda15e', 0, 0, 96); shape(c, '#ff8fbf', () => { for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU, r = 80 + 7 * Math.sin(a * 8); c.lineTo(r * Math.cos(a), r * Math.sin(a)); } }, 4); oval(c, '#fff', 0, 0, 28); for (let k = 0; k < 18; k++) { const a = k * 2.4, r = 44 + (k * 17) % 24; lines(c, ['#fff', '#ffe14a', '#5fc6e8', '#8a5bd8'][k % 4], [[r * Math.cos(a), r * Math.sin(a)], [r * Math.cos(a) + 8, r * Math.sin(a) + 7]], 7); } },
  coffee(c) { shape(c, null, () => c.arc(52, 22, 28, -1.4, 1.5), 13); corners(c, '#fff3dc', [[-66, -26], [54, -26], [40, 78], [-52, 78]]); put(c, -6, 26, .34, 0, d => shape(d, '#c84f70', () => heartPath(d, 80), 9)); [-34, -4, 26].forEach(x => curve(c, '#a07a6a', [x, -40, x - 18, -58, x, -72, x + 16, -84, x, -98], 7)); },

  /* Animals */
  butterfly(c, top = '#7d5bd0', low = '#f5a3c0') {
    bothSides(c, () => {
      shape(c, top, () => { c.moveTo(5, -8); c.bezierCurveTo(20, -90, 110, -108, 98, -36); c.bezierCurveTo(92, 4, 40, 10, 5, 2); });
      shape(c, low, () => { c.moveTo(5, 4); c.bezierCurveTo(60, 4, 88, 40, 62, 76); c.bezierCurveTo(40, 98, 12, 60, 5, 20); });
      oval(c, 'rgba(255,255,255,.75)', 72, -48, 14, 11, .4, 0); oval(c, 'rgba(255,255,255,.6)', 46, 48, 11, 13, 0, 0);
      curve(c, OUTLINE, [2, -34, 8, -72, 26, -88], 5);
    });
    oval(c, OUTLINE, 0, 4, 7, 42, 0, 0);
  },
  bee(c) { bothSides(c, () => oval(c, 'rgba(214,236,255,.9)', 40, -42, 44, 25, -.7)); oval(c, '#ffc928', 0, 16, 44, 66); c.save(); c.beginPath(); c.ellipse(0, 16, 42, 64, 0, 0, TAU); c.clip(); c.fillStyle = OUTLINE; [-10, 22, 54].forEach(y => c.fillRect(-60, y, 120, 15)); c.restore(); bothSides(c, () => curve(c, OUTLINE, [8, -46, 12, -74, 28, -80], 5)); },
  ladybug(c) { oval(c, OUTLINE, 0, -56, 40, 32); oval(c, '#e2362f', 0, 14, 76, 74); lines(c, OUTLINE, [[0, -58], [0, 88]], 7); bothSides(c, () => { [[34, -18, 14], [46, 26, 13], [22, 56, 12]].forEach(([x, y, r]) => oval(c, OUTLINE, x, y, r, r, 0, 0)); oval(c, '#fff', 16, -62, 8, 8, 0, 0); }); },
  cat(c) { bothSides(c, () => corners(c, '#f2a65a', [[20, -56], [78, -96], [78, -10]])); oval(c, '#f2a65a', 0, 10, 88, 76); bothSides(c, () => { oval(c, OUTLINE, 34, 0, 9, 14, 0, 0); lines(c, OUTLINE, [[52, 30], [98, 22]], 4); lines(c, OUTLINE, [[52, 40], [98, 48]], 4); curve(c, OUTLINE, [0, 32, 10, 52, 26, 40], 5); }); corners(c, '#e0607e', [[-10, 20], [10, 20], [0, 32]], 3); [-20, 0, 20].forEach(x => lines(c, '#b8662a', [[x, -62], [x * .8, -40]], 7)); },
  panda(c) { bothSides(c, () => oval(c, OUTLINE, 62, -62, 30)); oval(c, '#fff', 0, 6, 90, 82); bothSides(c, () => { oval(c, OUTLINE, 36, -2, 22, 28, .5, 0); oval(c, '#fff', 33, -6, 8, 8, 0, 0); oval(c, '#ffc0d0', 58, 38, 13, 8, 0, 0); curve(c, OUTLINE, [0, 40, 8, 56, 22, 46], 5); }); oval(c, OUTLINE, 0, 32, 12, 9, 0, 0); },
  bunny(c) { bothSides(c, () => { oval(c, '#fff', 32, -58, 19, 46, .16); oval(c, '#ffb7cf', 32, -56, 9, 32, .16, 0); }); oval(c, '#fff', 0, 34, 70, 60); bothSides(c, () => { oval(c, OUTLINE, 26, 24, 8, 11, 0, 0); oval(c, '#ffb7cf', 46, 46, 12, 8, 0, 0); curve(c, OUTLINE, [0, 52, 8, 64, 18, 56], 5); }); oval(c, '#e0607e', 0, 46, 8, 6, 0, 0); },
  bear(c) { bothSides(c, () => { oval(c, '#a8693c', 62, -60, 30); oval(c, '#e0a878', 62, -60, 14, 14, 0, 0); }); oval(c, '#a8693c', 0, 8, 90, 82); oval(c, '#f0cda4', 0, 40, 40, 32, 0, 0); bothSides(c, () => { oval(c, OUTLINE, 34, -10, 9, 11, 0, 0); curve(c, OUTLINE, [0, 42, 6, 58, 20, 50], 5); }); oval(c, OUTLINE, 0, 28, 13, 10, 0, 0); },
  paw(c, colour = '#8a5a40') { shape(c, colour, () => { c.moveTo(0, 0); c.bezierCurveTo(40, 0, 80, 60, 50, 78); c.bezierCurveTo(30, 90, 20, 72, 0, 72); c.bezierCurveTo(-20, 72, -30, 90, -50, 78); c.bezierCurveTo(-80, 60, -40, 0, 0, 0); }); [[-68, -10, -.5], [-27, -56, -.15], [27, -56, .15], [68, -10, .5]].forEach(([x, y, a]) => oval(c, colour, x, y, 21, 29, a)); },
  whale(c) { shape(c, '#4b93d8', () => { c.moveTo(-94, 10); c.bezierCurveTo(-90, -60, 20, -60, 46, 8); c.quadraticCurveTo(66, 20, 72, -20); c.quadraticCurveTo(44, -40, 52, -60); c.quadraticCurveTo(74, -56, 80, -38); c.quadraticCurveTo(90, -56, 104, -54); c.quadraticCurveTo(108, -30, 86, -16); c.bezierCurveTo(90, 80, -80, 100, -94, 10); }); curve(c, '#dff0ff', [-88, 28, -20, 62, 50, 44], 11); oval(c, OUTLINE, -58, 4, 7, 7, 0, 0); curve(c, '#7fc4f0', [-24, -56, -28, -84, -48, -84], 7); curve(c, '#7fc4f0', [-24, -56, -20, -84, 0, -84], 7); },
  peacock(c) { for (let k = -3; k <= 3; k++) put(c, 0, 50, 1, k * .42, () => { shape(c, k % 2 ? '#1f8f86' : '#2aa58a', () => { c.moveTo(0, 0); c.quadraticCurveTo(-34, -90, 0, -140); c.quadraticCurveTo(34, -90, 0, 0); }, 4); oval(c, '#d9a52b', 0, -112, 12, 15, 0, 0); oval(c, '#1f3fa8', 0, -110, 7, 9, 0, 0); }); shape(c, '#1f5fc0', () => { c.moveTo(-26, 92); c.bezierCurveTo(-40, 40, -14, 30, -14, -14); c.arc(0, -20, 16, Math.PI, 0); c.bezierCurveTo(14, 30, 40, 40, 26, 92); c.closePath(); }); oval(c, '#fff', 5, -22, 4, 4, 0, 0); corners(c, '#f2b52c', [[14, -24], [30, -16], [14, -12]], 3); },
  elephant(c, colour = '#8a94a8') { shape(c, colour, () => { c.moveTo(-78, 80); c.lineTo(-78, 0); c.bezierCurveTo(-70, -60, 20, -60, 30, -30); c.bezierCurveTo(90, -56, 100, 10, 78, 70); c.quadraticCurveTo(92, 78, 96, 62); c.quadraticCurveTo(92, 98, 66, 86); c.quadraticCurveTo(58, 50, 50, 34); c.lineTo(34, 40); c.lineTo(34, 80); c.lineTo(6, 80); c.lineTo(6, 46); c.lineTo(-46, 46); c.lineTo(-46, 80); c.closePath(); }); oval(c, colour, 28, 0, 20, 28); oval(c, OUTLINE, 62, -8, 5, 5, 0, 0); shape(c, '#d5294d', () => { c.moveTo(-54, -38); c.lineTo(4, -44); c.lineTo(2, 12); c.lineTo(-52, 14); c.closePath(); }); oval(c, '#f2b52c', -25, -14, 13); },

  /* Sky and weather */
  moon(c) { shape(c, '#f6d466', () => { c.arc(-10, 0, 92, .9, TAU - .9); c.arc(54, 0, 72, -1.67, 1.67, true); c.closePath(); }); put(c, 54, 0, .36, .2, d => DRAWINGS.star(d)); },
  star(c, colour = '#f6b92c') { shape(c, colour, () => { for (let k = 0; k < 10; k++) { const r = k % 2 ? 46 : 98, a = k / 10 * TAU; c.lineTo(r * Math.sin(a), -r * Math.cos(a)); } c.closePath(); }, 6); },
  sun(c) { for (let k = 0; k < 12; k++) put(c, 0, 0, 1, k / 12 * TAU, () => corners(c, k % 2 ? '#ff9b2f' : '#ffc928', [[-15, -56], [15, -56], [0, -100]], 4)); oval(c, '#ffd84a', 0, 0, 56); bothSides(c, () => { oval(c, OUTLINE, 18, -8, 5, 8, 0, 0); oval(c, '#ff9b7a', 32, 10, 9, 6, 0, 0); curve(c, OUTLINE, [0, 24, 12, 24, 18, 12], 5); }); },
  cloud(c, colour = '#ffffff') { shape(c, colour, () => { c.arc(-50, 22, 38, 1.57, 4.4); c.arc(-14, -22, 46, 3.4, 5.6); c.arc(46, 6, 44, 4.6, 1.2); c.closePath(); }, 6); },
  rain(c) { put(c, 0, -28, .86, 0, d => DRAWINGS.cloud(d, '#d6e6f6')); [[-48, 0], [-10, 12], [30, 0]].forEach(([x, y]) => shape(c, '#4b93d8', () => { c.moveTo(x, y + 40); c.quadraticCurveTo(x - 24, y + 80, x, y + 84); c.quadraticCurveTo(x + 24, y + 80, x, y + 40); }, 4)); },
  lightning(c) { corners(c, '#ffd22e', [[16, -98], [-56, 16], [-8, 16], [-26, 98], [58, -24], [8, -24], [40, -98]], 7); },
  snowflake(c, colour = '#5fb4e8') { for (let k = 0; k < 6; k++) put(c, 0, 0, 1, k / 6 * TAU, () => { lines(c, colour, [[0, 0], [0, -96]], 10); lines(c, colour, [[-26, -84], [0, -58], [26, -84]], 9); lines(c, colour, [[-20, -52], [0, -32], [20, -52]], 8); }); },
  planet(c, colour = '#e58a4a') { oval(c, colour, 0, 0, 62); curve(c, 'rgba(255,255,255,.55)', [-52, -14, 0, 4, 54, -22], 10); curve(c, 'rgba(120,40,20,.35)', [-54, 20, 0, 40, 56, 14], 10); c.save(); c.rotate(-.35); shape(c, null, () => c.ellipse(0, 0, 100, 28, 0, -.35, Math.PI + .35), 14); c.strokeStyle = '#f6d466'; c.lineWidth = 7; c.stroke(); c.restore(); },
  rocket(c) { c.rotate(.5); corners(c, '#ff9b2f', [[-18, 58], [18, 58], [0, 100]], 4); bothSides(c, () => corners(c, '#d5294d', [[24, 14], [56, 62], [24, 52]])); shape(c, '#f4f6fb', () => { c.moveTo(0, -100); c.bezierCurveTo(44, -60, 36, 20, 24, 58); c.lineTo(-24, 58); c.bezierCurveTo(-36, 20, -44, -60, 0, -100); }); oval(c, '#5fb4e8', 0, -22, 16); },
  rainbow(c) { ['#d5294d', '#f08a2c', '#f2cf3b', '#3fa564', '#3c78c8', '#7d5bd0'].forEach((colour, k) => { c.strokeStyle = colour; c.lineWidth = 15; c.beginPath(); c.arc(0, 48, 92 - k * 13, Math.PI, TAU); c.stroke(); }); put(c, -58, 58, .38, 0, d => DRAWINGS.cloud(d)); put(c, 58, 58, .38, 0, d => DRAWINGS.cloud(d)); },
  mountain(c) { oval(c, '#ffb14a', 0, -4, 94, 94, 0, 6); c.save(); c.beginPath(); c.arc(0, -4, 91, 0, TAU); c.clip(); corners(c, '#5b6fa8', [[-110, 60], [-40, -44], [10, 26], [44, -20], [110, 70], [110, 110], [-110, 110]]); corners(c, '#fff', [[-40, -44], [-58, -16], [-42, -24], [-30, -10], [-20, -16]], 4); corners(c, '#2f8a52', [[-110, 60], [-40, 40], [40, 58], [110, 36], [110, 110], [-110, 110]]); c.restore(); },
  wave(c) { oval(c, '#ffd9b0', 0, 0, 94, 94, 0, 6); c.save(); c.beginPath(); c.arc(0, 0, 91, 0, TAU); c.clip(); shape(c, '#2f78c8', () => { c.moveTo(-110, 40); c.bezierCurveTo(-60, -90, 40, -90, 62, -10); c.bezierCurveTo(30, -40, 0, -10, 24, 26); c.bezierCurveTo(50, 50, 90, 30, 110, 20); c.lineTo(110, 110); c.lineTo(-110, 110); }); curve(c, '#fff', [-70, 20, -20, -66, 44, -36], 9); curve(c, '#fff', [-60, 60, -20, 20, 10, 46, 40, 74, 90, 52], 8); c.restore(); },
  flame(c) { shape(c, '#f0502a', () => { c.moveTo(0, 98); c.bezierCurveTo(-90, 90, -70, 0, -34, -30); c.quadraticCurveTo(-30, 0, -12, 4); c.bezierCurveTo(-20, -50, 10, -80, 20, -98); c.bezierCurveTo(20, -50, 78, -10, 64, 44); c.quadraticCurveTo(50, 98, 0, 98); }); shape(c, '#ffc83a', () => { c.moveTo(0, 92); c.bezierCurveTo(-46, 84, -30, 40, 4, 10); c.bezierCurveTo(12, 40, 44, 40, 34, 70); c.quadraticCurveTo(24, 92, 0, 92); }, 0); },

  /* Signs and things */
  heart(c, colour = '#d5294d') { shape(c, colour, () => heartPath(c, 92), 6); curve(c, 'rgba(255,255,255,.75)', [-62, -20, -60, -50, -36, -54], 10); },
  smile(c) { oval(c, '#ffd43b', 0, 0, 96, 96, 0, 8); bothSides(c, () => { oval(c, OUTLINE, 32, -26, 10, 17, 0, 0); curve(c, OUTLINE, [0, 58, 42, 58, 56, 20], 9); }); },
  evileye(c) { oval(c, '#1f3fa8', 0, 0, 94); oval(c, '#fff', 0, 0, 64, 64, 0, 0); oval(c, '#5fb4e8', 0, 0, 42, 42, 0, 0); oval(c, '#121a3a', 0, 0, 21, 21, 0, 0); oval(c, '#fff', -8, -9, 6, 6, 0, 0); },
  peace(c, colour = '#7d5bd0') { c.lineCap = 'round'; oval(c, null, 0, 0, 84, 84, 0, 26); lines(c, OUTLINE, [[0, -84], [0, 84]], 26); lines(c, OUTLINE, [[-58, 58], [0, 0], [58, 58]], 26); c.strokeStyle = colour; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.stroke(); lines(c, colour, [[0, -84], [0, 84]], 16); lines(c, colour, [[-58, 58], [0, 0], [58, 58]], 16); },
  yinyang(c) { oval(c, '#fff', 0, 0, 94, 94, 0, 8); c.fillStyle = OUTLINE; c.beginPath(); c.arc(0, 0, 94, -Math.PI / 2, Math.PI / 2); c.arc(0, 47, 47, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -47, 47, Math.PI / 2, -Math.PI / 2); c.fill(); oval(c, '#fff', 0, -47, 14, 14, 0, 0); oval(c, OUTLINE, 0, 47, 14, 14, 0, 0); },
  crown(c) { corners(c, '#f6b92c', [[-86, 56], [-94, -44], [-46, 0], [0, -74], [46, 0], [94, -44], [86, 56]], 7); [[-94, -48], [0, -80], [94, -48]].forEach(([x, y]) => oval(c, '#d5294d', x * .95, y, 12)); [[-48, '#3c78c8'], [0, '#d5294d'], [48, '#3fa564']].forEach(([x, k]) => oval(c, k, x, 30, 12)); },
  diamond(c) { corners(c, '#8fd8f5', [[-60, -64], [60, -64], [98, -18], [0, 90], [-98, -18]], 7); lines(c, OUTLINE, [[-98, -18], [98, -18]], 5); lines(c, OUTLINE, [[-60, -64], [-34, -18], [0, 88], [34, -18], [60, -64]], 5); lines(c, OUTLINE, [[-34, -18], [0, -64], [34, -18]], 5); },
  music(c) { lines(c, OUTLINE, [[-38, 58], [-38, -70], [64, -90], [64, 38]], 13); lines(c, OUTLINE, [[-38, -50], [64, -70]], 17); oval(c, '#7d5bd0', -60, 62, 30, 22, -.3, 6); oval(c, '#7d5bd0', 42, 42, 30, 22, -.3, 6); },
  cassette(c) { shape(c, '#ff8fbf', () => c.rect(-98, -64, 196, 128), 7); shape(c, '#fff3dc', () => c.rect(-76, -46, 152, 62), 4); [-38, 38].forEach(x => { oval(c, '#3c78c8', x, -8, 21); oval(c, '#fff', x, -8, 8, 8, 0, 0); }); corners(c, '#7d5bd0', [[-50, 64], [-38, 34], [38, 34], [50, 64]]); },
  camera(c) { shape(c, '#4a4e69', () => c.rect(-94, -44, 188, 110), 7); shape(c, '#4a4e69', () => c.rect(-34, -68, 68, 26), 7); oval(c, '#e8edf5', 0, 12, 44); oval(c, '#5fb4e8', 0, 12, 28); oval(c, '#fff', -9, 3, 7, 7, 0, 0); oval(c, '#d5294d', 72, -24, 9); },
  sunglasses(c) { bothSides(c, () => { shape(c, '#c84f70', () => { c.moveTo(12, -22); c.lineTo(92, -30); c.quadraticCurveTo(94, 44, 52, 44); c.quadraticCurveTo(14, 40, 12, -22); }, 9); lines(c, 'rgba(255,255,255,.8)', [[34, 18], [56, -12]], 8); }); lines(c, OUTLINE, [[-14, -18], [14, -18]], 11); },
  lips(c) { shape(c, '#d5294d', () => { c.moveTo(-98, 0); c.bezierCurveTo(-60, -50, -30, -66, 0, -40); c.bezierCurveTo(30, -66, 60, -50, 98, 0); c.bezierCurveTo(50, 66, -50, 66, -98, 0); }, 6); shape(c, '#fff', () => { c.moveTo(-74, -2); c.quadraticCurveTo(0, -24, 74, -2); c.quadraticCurveTo(0, 22, -74, -2); }, 4); },
  bow(c, colour = '#f27fab') { bothSides(c, () => { corners(c, colour, [[8, 10], [62, 92], [34, 94], [-2, 20]]); shape(c, colour, () => { c.moveTo(4, 0); c.bezierCurveTo(40, -74, 104, -70, 96, -4); c.bezierCurveTo(104, 60, 40, 44, 4, 0); }); curve(c, OUTLINE, [16, -2, 44, -12, 62, -14], 4); }); oval(c, colour, 0, 0, 18, 21); },
  anchor(c) { oval(c, null, 0, -72, 19, 19, 0, 12); lines(c, '#27406f', [[0, -54], [0, 84]], 17); lines(c, '#27406f', [[-38, -28], [38, -28]], 14); curve(c, '#27406f', [-80, 22, -66, 88, 0, 88, 66, 88, 80, 22], 16); bothSides(c, () => corners(c, '#27406f', [[62, 30], [98, 34], [82, 0]], 3)); },
  mandala(c, a = '#c84f70', b = '#f2b52c') { petals(c, a, 12, 98, 20, 3); petals(c, b, 12, 74, 16, 3, TAU / 24); petals(c, '#0f7c80', 8, 50, 16, 3); oval(c, '#fff3dc', 0, 0, 19); for (let k = 0; k < 12; k++) oval(c, '#fff', 82 * Math.sin(k / 12 * TAU), -82 * Math.cos(k / 12 * TAU), 5, 5, 0, 0); oval(c, a, 0, 0, 8, 8, 0, 0); },
  paisley(c, a = '#8b1838', b = '#f2b52c') { shape(c, a, () => teardropPath(c, 96), 6); shape(c, b, () => teardropPath(c, 66), 4); shape(c, a, () => teardropPath(c, 38), 3); put(c, 0, 14, .16, 0, d => petals(d, '#fff', 6, 90, 30, 0)); },
  diya(c) { shape(c, '#c8662f', () => { c.moveTo(-92, 12); c.quadraticCurveTo(0, 34, 92, 4); c.quadraticCurveTo(60, 86, 0, 86); c.quadraticCurveTo(-62, 86, -92, 12); }); for (let k = -2; k <= 2; k++) oval(c, '#ffd84a', k * 26, 48 - Math.abs(k) * 5, 7, 7, 0, 0); put(c, 0, -36, .58, 0, d => DRAWINGS.flame(d)); },
  love(c) { text(c, ['Love', 'Always'], '#d5294d'); },
  dream(c) { text(c, ['Dream', 'Big'], '#3c5fb8'); },
  vibes(c) { text(c, ['Good', 'Vibes'], '#e0762a', 'bold 66px "Trebuchet MS", Arial, sans-serif'); },
  queen(c) { put(c, 0, -52, .5, 0, d => DRAWINGS.crown(d)); c.translate(0, 34); text(c, ['Queen'], '#8b1838'); },
  wearcraft(c) { c.translate(0, -14); text(c, ['WearCraft'], '#8b1838', 'bold 46px Georgia, serif'); put(c, 0, 48, .28, 0, d => DRAWINGS.heart(d)); }
};

function heartPath(c, s) {
  c.moveTo(0, s * .95);
  c.bezierCurveTo(-s * 1.5, -s * .05, -s * .85, -s * 1.15, 0, -s * .4);
  c.bezierCurveTo(s * .85, -s * 1.15, s * 1.5, -s * .05, 0, s * .95);
}
function teardropPath(c, s) {
  c.moveTo(s * .25, -s);
  c.bezierCurveTo(-s * .3, -s * .7, -s * .85, -s * .1, -s * .6, s * .45);
  c.bezierCurveTo(-s * .35, s, s * .6, s, s * .65, s * .3);
  c.bezierCurveTo(s * .7, -s * .2, s * .05, -s * .4, s * .25, -s);
}

/* ---------- T-shirt prints: the name in the database and its drawing ---------- */

const PRINT_DRAWINGS = {
  'Heart': 'heart', 'Star': 'star', 'Flower': 'blossom', 'Butterfly': 'butterfly', 'Smile': 'smile', 'Moon': 'moon', 'Rainbow': 'rainbow', 'WearCraft': 'wearcraft',
  'Rose': 'rose', 'Sunflower': 'sunflower', 'Daisy': 'daisy', 'Tulip': 'tulip', 'Hibiscus': 'hibiscus', 'Lotus': 'lotus', 'Palm Leaf': 'palm', 'Monstera Leaf': 'monstera', 'Cactus': 'cactus', 'Mushroom': 'mushroom',
  'Cherry': 'cherry', 'Strawberry': 'strawberry', 'Lemon': 'lemon', 'Avocado': 'avocado', 'Ice Cream': 'icecream', 'Donut': 'donut', 'Coffee': 'coffee',
  'Cat': 'cat', 'Panda': 'panda', 'Bunny': 'bunny', 'Bear': 'bear', 'Paw': 'paw', 'Bee': 'bee', 'Ladybug': 'ladybug', 'Whale': 'whale', 'Peacock': 'peacock', 'Elephant': 'elephant',
  'Sun': 'sun', 'Lightning': 'lightning', 'Snowflake': 'snowflake', 'Planet': 'planet', 'Rocket': 'rocket', 'Mountain': 'mountain', 'Wave': 'wave', 'Flame': 'flame',
  'Peace Sign': 'peace', 'Yin Yang': 'yinyang', 'Crown': 'crown', 'Diamond': 'diamond', 'Music Note': 'music', 'Cassette': 'cassette', 'Camera': 'camera', 'Sunglasses': 'sunglasses', 'Lips': 'lips', 'Bow': 'bow', 'Anchor': 'anchor',
  'Mandala': 'mandala', 'Paisley': 'paisley', 'Diya': 'diya', 'Love Always': 'love', 'Dream Big': 'dream', 'Good Vibes': 'vibes', 'Queen': 'queen'
};
