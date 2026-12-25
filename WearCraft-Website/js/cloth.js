/* How the cloth looks: its colour, its fabric and its pattern.
   The fabric is shown by its weave (small texture), its shine and how thin it looks.
   Everything is painted by code, so no picture files are needed. */

// size: how big the texture is, in inches. weave: which texture. strength: how clearly it is seen. shine: 0 = matt. thin: 0 = thick cloth.
const FABRICS = {
  'Cotton':        { weave: 'plain',   strength: .25 },
  'Linen':         { weave: 'slub',    strength: .5 },
  'Jersey':        { weave: 'knit',    strength: .35 },
  'Chiffon':       { weave: 'plain',   strength: .1,  thin: .38 },
  'Georgette':     { weave: 'crepe',   strength: .4,  thin: .25 },
  'Satin':         { weave: 'smooth',  strength: 0,   shine: .55, focus: 18 },
  'Silk':          { weave: 'plain',   strength: .1,  shine: .38, focus: 28 },
  'Velvet':        { weave: 'velvet',  strength: .45, rim: .55 },
  'Organza':       { weave: 'smooth',  strength: 0,   thin: .42, shine: .35, focus: 50 },
  'Crepe':         { weave: 'crepe',   strength: .65 },
  'Rayon':         { weave: 'twill',   strength: .2,  shine: .14, focus: 10 },
  'Net':           { weave: 'net',     strength: .8,  thin: .3 },
  'Brocade':       { weave: 'brocade', strength: .6, size: 4,  shine: .3,  focus: 25 },
  'Khadi':         { weave: 'slub',    strength: .85 },
  'Denim':         { weave: 'twill',   strength: .75 },
  'Banarasi Silk': { weave: 'banaras', strength: .75, size: 4.5, shine: .4,  focus: 25 },
  'Chanderi':      { weave: 'dots',    strength: .5,  thin: .2,  shine: .2, focus: 30 },
  'Lycra':         { weave: 'knit',    strength: .12, shine: .3,  focus: 8 },
  'Tweed':         { weave: 'tweed',   strength: .9 },
  'Wool Blend':    { weave: 'herring', strength: .6 },

  // Silks and festive cloth
  'Raw Silk':          { weave: 'slub',    strength: .35, shine: .3, focus: 25 },
  'Tussar Silk':       { weave: 'slub',    strength: .6,  shine: .22, focus: 18 },
  'Art Silk':          { weave: 'smooth',  strength: 0,   shine: .45, focus: 40 },
  'Mysore Silk':       { weave: 'crepe',   strength: .15, shine: .4,  focus: 14 },
  'Kanjivaram Silk':   { weave: 'temple',  strength: .7,  size: 6,   shine: .42, focus: 28 },
  'Patola Silk':       { weave: 'ikat',    strength: .75, size: 6,   shine: .35, focus: 28 },
  'Paithani Silk':     { weave: 'banaras', strength: .6,  size: 7,   shine: .5,  focus: 32 },
  'Bhagalpuri Silk':   { weave: 'basket',  strength: .45, size: 3,   shine: .25, focus: 20 },
  'Dupion Silk':       { weave: 'crinkle', strength: .3,  shine: .45, focus: 30 },
  'Modal Silk':        { weave: 'twill',   strength: .1,  shine: .3,  focus: 12 },
  'Tissue Silk':       { weave: 'twill',   strength: .15, thin: .3,  shine: .6, focus: 45 },
  'Silk Georgette':    { weave: 'crepe',   strength: .3,  thin: .2,  shine: .25, focus: 22 },
  'Faux Georgette':    { weave: 'crepe',   strength: .5,  thin: .15 },
  'Silk Chiffon':      { weave: 'plain',   strength: .08, thin: .34, shine: .25, focus: 24 },
  'Crushed Velvet':    { weave: 'cloudy',  strength: .55, size: 7,   rim: .5,  shine: .2, focus: 12 },
  'Silk Velvet':       { weave: 'velvet',  strength: .25, rim: .45,  shine: .3, focus: 16 },
  'Taffeta':           { weave: 'moire',   strength: .35, size: 6,   shine: .5, focus: 15 },
  'Jacquard':          { weave: 'jacquard', strength: .6, size: 5,   shine: .2, focus: 20 },
  'Damask':            { weave: 'damask',  strength: .4,  size: 7,   shine: .35, focus: 22 },
  'Sequin Cloth':      { weave: 'sequin',  strength: .6,  size: 2.6, shine: .8, focus: 60 },
  'Shimmer':           { weave: 'sparkle', strength: .45, size: 4,   shine: .7, focus: 40 },
  'Lucknowi Chikan':   { weave: 'chikan',  strength: .45, size: 5 },
  'Jamdani':           { weave: 'jamdani', strength: .55, size: 6,   thin: .2 },
  'Maheshwari':        { weave: 'pinline', strength: .4,  size: 4,   thin: .12, shine: .2, focus: 25 },
  'Kota Doria':        { weave: 'grid',    strength: .5,  size: 3,   thin: .3 },
  'Ikat Cotton':       { weave: 'ikat',    strength: .8,  size: 5 },
  'Mangalagiri':       { weave: 'pinline', strength: .3,  size: 2.5 },
  'Mulmul':            { weave: 'plain',   strength: .16, thin: .22 },

  // Light cotton and thin cloth
  'Muslin':            { weave: 'plain',   strength: .3,  thin: .12 },
  'Voile':             { weave: 'smooth',  strength: 0,   thin: .3 },
  'Lawn Cotton':       { weave: 'plain',   strength: .12, thin: .08 },
  'Cambric':           { weave: 'plain',   strength: .2,  shine: .1, focus: 12 },
  'Poplin':            { weave: 'ribs',    strength: .14 },
  'Chambray':          { weave: 'plain',   strength: .6 },
  'Oxford Cotton':     { weave: 'basket',  strength: .5 },
  'Cotton Silk':       { weave: 'plain',   strength: .2,  shine: .24, focus: 24 },
  'Cotton Linen':      { weave: 'slub',    strength: .3 },
  'Hemp':              { weave: 'slub',    strength: .7,  size: 3 },
  'Tencel':            { weave: 'twill',   strength: .12, shine: .1, focus: 8 },
  'Viscose':           { weave: 'smooth',  strength: 0,   shine: .16, focus: 8 },
  'Double Gauze':      { weave: 'crinkle', strength: .4,  size: 3,   thin: .1 },
  'Seersucker':        { weave: 'seersucker', strength: .5, size: 3 },
  'Eyelet Cotton':     { weave: 'eyelet',  strength: .85, size: 4 },
  'Crinkle Cotton':    { weave: 'crinkle', strength: .65, size: 4 },
  'Lace Cloth':        { weave: 'lace',    strength: .75, size: 5,   thin: .25 },
  'Tulle':             { weave: 'net',     strength: .4,  size: 1.4, thin: .45 },

  // Knits and stretchy cloth
  'Combed Cotton':     { weave: 'knit',    strength: .2 },
  'Organic Cotton':    { weave: 'knit',    strength: .28 },
  'Pima Cotton':       { weave: 'knit',    strength: .15, shine: .08, focus: 8 },
  'Slub Jersey':       { weave: 'slub',    strength: .4,  size: 2.6 },
  'Cotton Lycra':      { weave: 'knit',    strength: .22, shine: .15, focus: 8 },
  'Modal':             { weave: 'knit',    strength: .1,  shine: .18, focus: 10 },
  'Bamboo Cotton':     { weave: 'ribs',    strength: .2,  size: 1.6 },
  'Tri-Blend':         { weave: 'tweed',   strength: .35 },
  'Interlock':         { weave: 'ribs',    strength: .28 },
  'Pique':             { weave: 'waffle',  strength: .35, size: 1.5 },
  'French Terry':      { weave: 'fleece',  strength: .3,  size: 3 },
  'Waffle Knit':       { weave: 'waffle',  strength: .65, size: 3 },
  'Rib Knit':          { weave: 'ribs',    strength: .6,  size: 3 },
  'Cable Knit':        { weave: 'cable',   strength: .6,  size: 6 },
  'Crochet Knit':      { weave: 'crochet', strength: .8,  size: 4 },
  'Pointelle Knit':    { weave: 'dots',    strength: .55, size: 2.6 },
  'Ponte Knit':        { weave: 'knit',    strength: .3,  rim: .15 },
  'Scuba':             { weave: 'smooth',  strength: 0,   shine: .2, focus: 16, rim: .15 },
  'Bandage Knit':      { weave: 'bands',   strength: .4,  size: 8 },
  'Metallic Knit':     { weave: 'sparkle', strength: .3,  size: 3,   shine: .55, focus: 30 },
  'Polyester':         { weave: 'smooth',  strength: 0,   shine: .28, focus: 20 },
  'Dry-Fit':           { weave: 'dots',    strength: .35, size: 1.2, shine: .15, focus: 12 },
  'Fleece':            { weave: 'fleece',  strength: .6,  size: 4 },
  'Flannel':           { weave: 'fleece',  strength: .4,  size: 5,   rim: .15 },

  // Heavy and special cloth
  'Gabardine':         { weave: 'twill',   strength: .35 },
  'Suiting':           { weave: 'pinline', strength: .3,  size: 1.6 },
  'Canvas':            { weave: 'basket',  strength: .7 },
  'Boucle':            { weave: 'fleece',  strength: .8,  size: 2.4 },
  'Quilted Cotton':    { weave: 'quilt',   strength: .75, size: 5 },
  'Faux Leather':      { weave: 'leather', strength: .35, size: 4,   shine: .6, focus: 35 },
  'Suede':             { weave: 'velvet',  strength: .5,  rim: .25 },

  'Classic Denim': { weave: 'twill',   strength: .75 },
  'Stretch Denim': { weave: 'twill',   strength: .4,  shine: .1, focus: 8 },
  'Soft Denim':    { weave: 'plain',   strength: .45 },
  'Raw Denim':     { weave: 'twill',   strength: 1,   rim: .2 },
  'Heavy Denim':   { weave: 'slub',    strength: 1 },
  'Washed Denim':  { weave: 'cloudy',  strength: .8, size: 15 },
  'Corduroy':      { weave: 'cord',    strength: .7 },
  'Cotton Twill':  { weave: 'herring', strength: .35 },
  'Crosshatch Denim': { weave: 'basket',  strength: .75 },
  'Slub Denim':       { weave: 'slub',    strength: .7, size: 3.5 },
  'Selvedge Denim':   { weave: 'twill',   strength: .85, rim: .35 },
  'Acid Wash Denim':  { weave: 'cloudy',  strength: 1,  size: 8 },
  'Stone Wash Denim': { weave: 'fleece',  strength: .7, size: 8 },
  'Crinkle Denim':    { weave: 'crinkle', strength: .7, size: 5 },
  'Coated Denim':     { weave: 'leather', strength: .3, size: 4, shine: .55, focus: 30 },
  'Dobby Denim':      { weave: 'dots',    strength: .5, size: 3 },
  'Jacquard Denim':   { weave: 'jacquard', strength: .55, size: 6 },
  'Ribbed Denim':     { weave: 'ribs',    strength: .6, size: 3 },
  'Hemp Denim':       { weave: 'tweed',   strength: .6 },
  'Quilted Denim':    { weave: 'quilt',   strength: .75, size: 5 }
};

// How big one piece of the pattern is, in inches (5 when it is not in this list)
const PATTERN_SIZE = { 'Pinstripes': 4, 'Wide Stripes': 5, 'Rugby Stripes': 7, 'Candy Stripes': 6, 'Diagonal Stripes': 5, 'Tiny Dots': 2, 'Big Dots': 7, 'Gingham': 2.4, 'Tartan': 8, 'Windowpane': 5, 'Houndstooth': 3, 'Argyle': 6, 'Chevron': 4, 'Zigzag': 6, 'Waves': 5, 'Mosaic': 6, 'Checkerboard': 4, 'Honeycomb': 4, 'Roses': 8, 'Tropical': 12, 'Zebra': 11, 'Tiger': 10, 'Camouflage': 14, 'Marble': 14, 'Bandhani': 5, 'Mandala': 9, 'Vines': 8, 'Butterflies': 8, 'Watercolour': 14, 'Sunflowers': 8, 'Galaxy': 10, 'Cherries': 6, 'Stripes': 3, 'Checks': 4, 'Polka Dots': 3, 'Floral': 7, 'Paisley': 7, 'Leaves': 6, 'Geometric': 5, 'Animal': 7, 'Stars': 5, 'Hearts': 5, 'Tie-Dye': 14 };

/* ---------- Painting the textures ---------- */

const painted = {};   // every texture is painted only once

function paint(name, draw) {
  if (painted[name]) return painted[name];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  draw(c);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return painted[name] = texture;
}

// The same "random" numbers every time, so a fabric always looks the same.
function randomNumbers(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

const grey = v => { v = Math.round(clamp(v, 0, 1) * 255); return `rgb(${v},${v},${v})`; };

// White is unchanged cloth, darker grey makes the cloth darker there.
function weaveTexture(kind) {
  return paint('weave ' + kind, c => {
    const random = randomNumbers(7);
    const cells = (n, value) => {
      const s = 256 / n;
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { c.fillStyle = grey(value(x, y)); c.fillRect(x * s, y * s, s, s); }
    };
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 256, 256);
    const shapes = (list, draw) => { c.fillStyle = c.strokeStyle = '#000'; c.lineWidth = 6; list.forEach(([x, y]) => repeatDraw(c, x, y, draw)); };
    ({
      smooth() {},
      plain() { cells(32, (x, y) => (x + y) % 2 ? 1 : .6); },
      twill() { cells(32, (x, y) => (x + y) % 4 < 2 ? 1 : .55 + random() * .15); },
      herring() { cells(32, (x, y) => ((x % 16 < 8 ? x : -x) + y + 64) % 4 < 2 ? 1 : .6); },
      crepe() { cells(64, () => .55 + random() * .45); },
      velvet() { cells(128, () => .75 + random() * .25); },
      tweed() { cells(32, (x, y) => ((x + y) % 2 ? 1 : .7) * (random() < .12 ? .25 : random() < .3 ? .6 : 1)); },
      slub() {
        for (let k = 0; k < 170; k++) {
          c.fillStyle = grey(.6 + random() * .4);
          const long = 60 + random() * 190, across = random() < .5, a = random() * 256, b = random() * 256;
          [0, -256].forEach(m => across ? c.fillRect(a + m, b, long, 2 + random() * 2) : c.fillRect(b, a + m, 2 + random() * 2, long));
        }
      },
      knit() { cells(32, (x, y) => [.65, .9, 1, .9][x % 4] - (y % 2 ? .08 : 0)); },
      cord() { cells(16, x => [.45, .8, 1, .8][x % 4]); },
      net() {
        c.strokeStyle = '#333'; c.lineWidth = 5;
        for (let k = -256; k <= 512; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 256, 256); c.moveTo(k + 256, 0); c.lineTo(k, 256); c.stroke(); }
      },
      dots() { shapes([[64, 64], [192, 192]], () => { c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); }); },
      cloudy() {
        for (let k = 0; k < 60; k++) {
          const x = random() * 256, y = random() * 256, r = 20 + random() * 50;
          repeatDraw(c, x, y, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(90,90,90,.35)'); g.addColorStop(1, 'rgba(90,90,90,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); });
        }
      },
      brocade() { shapes([[64, 64], [192, 192]], () => { for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.beginPath(); c.ellipse(0, -30, 9, 24, 0, 0, TAU); c.fill(); } }); },
      banaras() {
        shapes([[64, 64], [192, 192]], () => { teardrop(c, 46); c.stroke(); teardrop(c, 22); c.fill(); });
        shapes([[192, 64], [64, 192]], () => { c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); });
      },
      basket() { cells(16, (x, y) => ((x >> 1) + (y >> 1)) % 2 ? (x % 2 ? 1 : .8) : (y % 2 ? .75 : .55)); },
      ribs() { cells(32, x => [.5, .85, 1, .85][x % 4]); },
      pinline() { cells(32, x => x % 8 === 0 ? .35 : 1); },
      grid() { cells(32, (x, y) => (x % 8 === 0 ? .4 : 1) * (y % 8 === 0 ? .4 : 1)); },
      bands() { cells(32, (x, y) => [.5, .8, .95, 1, 1, .95, .8, .5][y % 8]); },
      waffle() { cells(32, (x, y) => Math.min([.5, .8, 1, 1, 1, 1, 1, .8][x % 8], [.5, .8, 1, 1, 1, 1, 1, .8][y % 8])); },
      sparkle() { cells(64, () => random() < .16 ? .15 : .8 + random() * .2); },
      seersucker() { cells(32, (x, y) => x % 8 < 4 ? 1 : .55 + .35 * random()); },
      moire() { cells(128, (x, y) => .7 + .3 * Math.sin(y / 128 * TAU * 7 + 2.4 * Math.sin(x / 128 * TAU) + Math.sin(x / 128 * TAU * 3))); },
      crinkle() {
        for (let k = 0; k < 46; k++) {
          const x = random() * 256, w = 2 + random() * 5, bend = 14 * (random() - .5);
          c.strokeStyle = grey(.4 + random() * .4); c.lineWidth = w;
          [-256, 0, 256].forEach(m => { c.beginPath(); for (let y = 0; y <= 256; y += 16) c.lineTo(x + m + bend * Math.sin(y / 256 * TAU * 2 + k), y); c.stroke(); });
        }
      },
      fleece() {
        for (let k = 0; k < 420; k++) { const r = 5 + random() * 9; c.globalAlpha = .3; c.fillStyle = random() < .6 ? '#222' : '#fff'; repeatDraw(c, random() * 256, random() * 256, () => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }); }
        c.globalAlpha = 1;
      },
      leather() {
        c.strokeStyle = '#222'; c.lineWidth = 3;
        for (let k = 0; k < 90; k++) { const a = random() * TAU, long = 14 + random() * 26; repeatDraw(c, random() * 256, random() * 256, () => { c.rotate(a); c.beginPath(); c.moveTo(-long, 0); c.quadraticCurveTo(0, 14, long, 0); c.stroke(); }); }
      },
      sequin() { c.strokeStyle = '#333'; c.lineWidth = 7; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) repeatDraw(c, x * 32 + (y % 2) * 16, y * 32, () => { c.beginPath(); c.arc(0, 0, 19, 0, Math.PI); c.stroke(); }); },
      quilt() { c.strokeStyle = '#222'; c.lineWidth = 9; for (let k = -256; k <= 512; k += 128) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 256, 256); c.moveTo(k + 256, 0); c.lineTo(k, 256); c.stroke(); } },
      eyelet() {
        shapes([[64, 64], [192, 192]], () => { for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(0, -26, 8, 13, 0, 0, TAU); c.fill(); } });
        shapes([[192, 64], [64, 192]], () => { c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); });
      },
      chikan() {
        shapes([[70, 70], [190, 190]], () => { c.lineWidth = 5; for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -26, 11, 20, 0, 0, TAU); c.stroke(); } });
        shapes([[190, 60], [60, 190]], () => { c.lineWidth = 5; c.beginPath(); c.moveTo(-40, 20); c.quadraticCurveTo(0, -40, 40, 10); c.stroke(); [-26, 0, 26].forEach(x => { c.beginPath(); c.ellipse(x, -18, 6, 12, .5, 0, TAU); c.fill(); }); });
      },
      lace() {
        c.strokeStyle = '#555'; c.lineWidth = 3;
        for (let k = 0; k < 256; k += 21.33) { c.strokeRect(k, -5, 21.33, 300); c.strokeRect(-5, k, 300, 21.33); }
        shapes([[64, 64], [192, 192]], () => { c.fillStyle = '#fff'; c.lineWidth = 7; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(0, -34, 15, 24, 0, 0, TAU); c.fill(); c.stroke(); } });
      },
      crochet() { shapes([[64, 64], [192, 64], [64, 192], [192, 192]], () => { c.lineWidth = 11; c.strokeRect(-60, -60, 120, 120); c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.stroke(); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 56); c.stroke(); } }); },
      cable() { shapes([[64, 0], [64, 128], [192, 0], [192, 128]], () => { c.lineWidth = 10; c.beginPath(); c.moveTo(-30, -64); c.bezierCurveTo(-30, -10, 30, 10, 30, 64); c.moveTo(30, -64); c.bezierCurveTo(30, -30, 14, -16, 8, -8); c.moveTo(-8, 8); c.bezierCurveTo(-14, 16, -30, 30, -30, 64); c.stroke(); }); },
      jacquard() { shapes([[64, 64], [192, 192]], () => { c.lineWidth = 8; c.save(); c.rotate(TAU / 8); c.strokeRect(-46, -46, 92, 92); c.restore(); for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.ellipse(0, -22, 10, 20, 0, 0, TAU); c.fill(); } }); shapes([[192, 64], [64, 192]], () => { c.rotate(TAU / 8); c.fillRect(-14, -14, 28, 28); }); },
      damask() {
        shapes([[64, 64], [192, 192]], () => {
          [1, -1].forEach(s => { c.beginPath(); c.moveTo(0, 56); c.bezierCurveTo(s * 60, 40, s * 54, -10, s * 14, -4); c.bezierCurveTo(s * 40, -40, s * 10, -44, 0, -62); c.fill(); });
          c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 14, 7, 24, 0, 0, TAU); c.fill();
        });
        shapes([[192, 64], [64, 192]], () => { for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.ellipse(0, -16, 7, 15, 0, 0, TAU); c.fill(); } });
      },
      ikat() { shapes([[64, 128], [192, 0], [192, 256]], () => { for (let y = -60; y < 60; y += 8) { const w = 54 * (1 - Math.abs(y) / 62) + 12 * random(); c.fillRect(-w, y, 2 * w, 6); } c.fillStyle = '#fff'; for (let y = -22; y < 22; y += 8) { const w = 22 * (1 - Math.abs(y) / 24) + 6 * random(); c.fillRect(-w, y, 2 * w, 7); } }); },
      temple() { c.fillStyle = '#333'; for (let x = 0; x < 256; x += 64) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 32, 0); c.lineTo(x + 64, 60); c.fill(); } c.fillRect(0, 70, 256, 8); shapes([[64, 165], [192, 165]], () => { for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.ellipse(0, -18, 8, 17, 0, 0, TAU); c.fill(); } }); },
      jamdani() { shapes([[64, 64], [192, 192]], () => { c.rotate(TAU / 8); for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if ((x + y) % 2 === 0) c.fillRect(x * 13 - 5, y * 13 - 5, 11, 11); }); }
    })[kind]();
  });
}

// Draws at x, y and also over the edges, so the pattern has no visible joins.
function repeatDraw(c, x, y, draw) {
  [-256, 0, 256].forEach(dx => [-256, 0, 256].forEach(dy => {
    c.save(); c.translate(x + dx, y + dy); draw(); c.restore();
  }));
}

function teardrop(c, s) {
  c.beginPath();
  c.moveTo(s * .25, -s);
  c.bezierCurveTo(-s * .3, -s * .7, -s * .85, -s * .1, -s * .6, s * .45);
  c.bezierCurveTo(-s * .35, s, s * .6, s, s * .65, s * .3);
  c.bezierCurveTo(s * .7, -s * .2, s * .05, -s * .4, s * .25, -s);
}

function heart(c, s) {
  c.beginPath();
  c.moveTo(0, s * .9);
  c.bezierCurveTo(-s * 1.5, -s * .1, -s * .8, -s * 1.1, 0, -s * .35);
  c.bezierCurveTo(s * .8, -s * 1.1, s * 1.5, -s * .1, 0, s * .9);
}

function star(c, s) {
  c.beginPath();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? s * .42 : s, a = k / 10 * TAU; c.lineTo(r * Math.sin(a), -r * Math.cos(a)); }
  c.closePath();
}

function flower(c, s, petals = 5) {
  for (let k = 0; k < petals; k++) { c.rotate(TAU / petals); c.beginPath(); c.ellipse(0, -s * .6, s * .34, s * .5, 0, 0, TAU); c.fill(); }
}

// White parts of the pattern get the pattern colour, black parts stay the cloth colour.
function patternTexture(name) {
  return paint('pattern ' + name, c => {
    const random = randomNumbers(11);
    c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256);
    c.fillStyle = c.strokeStyle = '#fff';
    const many = (list, draw) => list.forEach(([x, y, turn = 0]) => repeatDraw(c, x, y, () => { c.rotate(turn); draw(); }));
    const two = [[64, 64], [192, 192]];
    ({
      'Stripes'() { for (let x = 0; x < 256; x += 128) c.fillRect(x, 0, 44, 256); },
      'Checks'() { c.globalAlpha = .5; for (let k = 0; k < 256; k += 128) { c.fillRect(k, 0, 64, 256); c.fillRect(0, k, 256, 64); } },
      'Polka Dots'() { many(two, () => { c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); }); },
      'Floral'() {
        many([[60, 60, .2], [190, 170, 1]], () => { flower(c, 46); c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); });
        many([[190, 50, 0], [60, 190, .6], [128, 120, 1]], () => flower(c, 22));
      },
      'Paisley'() {
        c.lineWidth = 8;
        many([[70, 70, .3], [195, 190, 2.6]], () => { teardrop(c, 52); c.stroke(); teardrop(c, 26); c.fill(); });
        many([[195, 60], [64, 195]], () => flower(c, 18));
      },
      'Leaves'() {
        many([[60, 60, .5], [190, 70, -.6], [70, 190, -.5], [195, 195, .8]], () => {
          c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(28, 0, 0, 42); c.quadraticCurveTo(-28, 0, 0, -42); c.fill();
          c.strokeStyle = '#000'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 42); c.stroke();
        });
      },
      'Geometric'() { c.lineWidth = 12; many([[128, 128], [0, 0]], () => { c.rotate(TAU / 8); c.strokeRect(-56, -56, 112, 112); c.fillRect(-22, -22, 44, 44); }); },
      'Animal'() {
        for (let k = 0; k < 26; k++) {
          const x = (k % 5) * 51 + random() * 26, y = Math.floor(k / 5) * 46 + random() * 20, r = 13 + random() * 8, t = random() * 6;
          many([[x, y, t]], () => { c.lineWidth = 9; c.beginPath(); c.arc(0, 0, r, 0, 2.2); c.stroke(); c.beginPath(); c.arc(0, 0, r, 2.9, 5.4); c.stroke(); });
        }
      },
      'Stars'() { many([[64, 64, .2], [192, 192, -.2]], () => { star(c, 38); c.fill(); }); many([[192, 60], [60, 192]], () => { star(c, 16); c.fill(); }); },
      'Hearts'() { many(two, () => { heart(c, 32); c.fill(); }); many([[192, 64], [64, 192]], () => { heart(c, 15); c.fill(); }); },
      'Tie-Dye'() {
        many([[128, 128]], () => {
          for (let r = 125; r > 0; r -= 6) { c.fillStyle = grey(.5 + .5 * Math.sin(r * .19)); c.beginPath(); for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, q = r * (1 + .1 * Math.sin(a * 7)); c.lineTo(q * Math.sin(a), q * Math.cos(a)); } c.fill(); }
        });
      },

      // Lines and checks
      'Pinstripes'() { for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 8, 256); },
      'Wide Stripes'() { c.fillRect(0, 0, 128, 256); },
      'Rugby Stripes'() { c.fillRect(0, 0, 256, 100); c.fillRect(0, 170, 256, 16); },
      'Candy Stripes'() { [[0, 50], [70, 12], [96, 30], [150, 8], [172, 44], [232, 10]].forEach(([x, w]) => c.fillRect(x, 0, w, 256)); },
      'Diagonal Stripes'() { c.lineWidth = 36; for (let k = -256; k <= 512; k += 128) { c.beginPath(); c.moveTo(k - 20, -20); c.lineTo(k + 276, 276); c.stroke(); } },
      'Gingham'() { c.globalAlpha = .55; c.fillRect(0, 0, 128, 256); c.fillRect(0, 0, 256, 128); },
      'Tartan'() { c.globalAlpha = .4; [[0, 70], [120, 12], [150, 40], [220, 8]].forEach(([x, w]) => { c.fillRect(x, 0, w, 256); c.fillRect(0, x, 256, w); }); },
      'Windowpane'() { c.fillRect(0, 0, 14, 256); c.fillRect(0, 0, 256, 14); },
      'Checkerboard'() { c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); },
      'Houndstooth'() { for (let x = 0; x < 256; x += 128) for (let y = 0; y < 256; y += 128) repeatDraw(c, x, y, () => { c.beginPath(); [[32, 0], [64, 0], [128, 64], [128, 96], [96, 64], [96, 96], [128, 128], [96, 128], [64, 96], [64, 128], [32, 96], [0, 96], [0, 64], [32, 64]].forEach(([a, b]) => c.lineTo(a, b)); c.fill(); }); },
      'Argyle'() { many([[64, 128], [192, 0], [192, 256]], () => { c.beginPath(); c.moveTo(0, -128); c.lineTo(64, 0); c.lineTo(0, 128); c.lineTo(-64, 0); c.fill(); }); c.strokeStyle = '#999'; c.lineWidth = 5; many([[128, 128]], () => { c.beginPath(); c.moveTo(-128, -256); c.lineTo(128, 256); c.moveTo(128, -256); c.lineTo(-128, 256); c.stroke(); }); },
      'Chevron'() { c.lineWidth = 34; [-128, 0, 128, 256].forEach(y => { c.beginPath(); for (let k = -1; k <= 5; k++) c.lineTo(k * 64, y + (k % 2 ? 64 : 0)); c.stroke(); }); },
      'Zigzag'() { c.lineWidth = 11; [0, 64, 128, 192, 256].forEach((y, i) => { c.lineWidth = i % 2 ? 7 : 16; c.beginPath(); for (let k = -1; k <= 9; k++) c.lineTo(k * 32, y + (k % 2 ? 26 : -10)); c.stroke(); }); },
      'Waves'() { c.lineWidth = 15; [0, 64, 128, 192, 256].forEach(y => { c.beginPath(); for (let x = -10; x <= 266; x += 6) c.lineTo(x, y + 18 * Math.sin(x / 256 * TAU * 2)); c.stroke(); }); },
      'Scales'() { c.lineWidth = 10; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) repeatDraw(c, x * 64 + (y % 2) * 32, y * 32, () => { c.beginPath(); c.arc(0, 0, 32, 0, Math.PI); c.stroke(); }); },
      'Honeycomb'() { c.lineWidth = 9; for (let x = 0; x < 4; x++) for (let y = 0; y < 2; y++) repeatDraw(c, x * 64, y * 128 + (x % 2) * 64, () => { c.beginPath(); [[-43, 0], [-21, -64], [21, -64], [43, 0], [21, 64], [-21, 64]].forEach(([a, b]) => c.lineTo(a, b)); c.closePath(); c.stroke(); }); },
      'Triangles'() { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) repeatDraw(c, x * 64 + (y % 2) * 32, y * 64, () => { c.beginPath(); c.moveTo(0, 8); c.lineTo(26, 56); c.lineTo(-26, 56); c.fill(); }); },
      'Diamonds'() { many([[64, 64], [192, 64], [64, 192], [192, 192]], () => { c.rotate(TAU / 8); c.fillRect(-26, -26, 52, 52); }); },
      'Mosaic'() { many([[0, 0], [128, 128]], () => { c.lineWidth = 12; for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.beginPath(); c.arc(0, -52, 40, .2, Math.PI - .2, true); c.stroke(); } c.rotate(TAU / 8); c.fillRect(-20, -20, 40, 40); }); },

      // Dots and spots
      'Tiny Dots'() { many(two, () => { c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); }); },
      'Big Dots'() { many(two, () => { c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.fill(); }); },
      'Rings'() { c.lineWidth = 14; many(two, () => { c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); }); },
      'Confetti'() { for (let k = 0; k < 44; k++) many([[random() * 256, random() * 256, random() * 6]], () => c.fillRect(-11, -4, 22, 8)); },
      'Bandhani'() { many(two, () => { c.lineWidth = 7; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; c.beginPath(); c.arc(42 * Math.cos(a), 42 * Math.sin(a), 8, 0, TAU); c.stroke(); } c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.stroke(); }); many([[192, 64], [64, 192]], () => { c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); }); },

      // Flowers and leaves
      'Daisies'() { many([[60, 60], [190, 180, 1]], () => { flower(c, 46, 10); c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.fill(); }); many([[190, 50], [60, 190]], () => flower(c, 20, 8)); },
      'Sunflowers'() { many(two, () => { flower(c, 64, 14); c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill(); c.fillStyle = '#888'; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill(); }); },
      'Roses'() { many([[64, 64], [192, 186]], () => { c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 7; c.beginPath(); for (let a = 0; a < 13; a += .3) c.lineTo((4 + a * 2.8) * Math.cos(a), (4 + a * 2.8) * Math.sin(a)); c.stroke(); }); many([[64, 122, .9], [118, 66, 2.2], [190, 244, .8], [246, 180, 2.4]], () => { c.beginPath(); c.ellipse(0, 0, 9, 20, 0, 0, TAU); c.fill(); }); many([[192, 60], [64, 190]], () => { c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); }); },
      'Vines'() { c.lineWidth = 7; [64, 192].forEach(x => { [-256, 0, 256].forEach(m => { c.beginPath(); for (let y = 0; y <= 256; y += 8) c.lineTo(x + m + 24 * Math.sin(y / 256 * TAU), y); c.stroke(); }); for (let k = 0; k < 6; k++) { const y = k * 42.7, s = k % 2 ? 1 : -1; many([[x + 24 * Math.sin(y / 256 * TAU) + s * 22, y, s * 1]], () => { c.beginPath(); c.ellipse(0, 0, 11, 24, 0, 0, TAU); c.fill(); }); } }); },
      'Tropical'() { many([[64, 70, .4], [192, 190, 2.6]], () => { for (let k = -3; k <= 3; k++) { c.save(); c.rotate(k * .42); c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(-16, -30, 0, -76); c.quadraticCurveTo(16, -30, 0, 40); c.fill(); c.restore(); } }); many([[190, 60], [62, 200]], () => flower(c, 26)); },
      'Buti'() { many(two, () => { teardrop(c, 26); c.fill(); }); },
      'Clovers'() { many(two, () => { for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.save(); c.translate(0, -22); heart(c, 17); c.rotate(Math.PI); c.fill(); c.restore(); } }); },
      'Mandala'() { many([[128, 128]], () => { c.lineWidth = 6; [116, 74, 34].forEach((r, i) => { const n = [16, 12, 8][i]; for (let k = 0; k < n; k++) { c.rotate(TAU / n); c.beginPath(); c.ellipse(0, -r + 18, 12, 24, 0, 0, TAU); i % 2 ? c.fill() : c.stroke(); } }); c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); }); many([[0, 0]], () => flower(c, 34, 8)); },

      // Animals and small things
      'Zebra'() { c.lineWidth = 17; for (let k = 0; k < 7; k++) { c.beginPath(); for (let x = -10; x <= 266; x += 8) c.lineTo(x, k * 36.57 + 17 * Math.sin(x / 256 * TAU + k * 1.8) + 7 * Math.sin(x / 256 * TAU * 3)); c.stroke(); } },
      'Tiger'() { for (let k = 0; k < 22; k++) { const s = k % 2 ? 1 : -1; many([[k % 2 ? 60 + random() * 30 : 190 + random() * 30, k * 11.6, 0]], () => { c.beginPath(); c.moveTo(-s * 56, -6); c.quadraticCurveTo(0, 12, s * 50, 0); c.quadraticCurveTo(0, -6, -s * 56, -6); c.fill(); }); } },
      'Butterflies'() { many([[64, 64, .3], [192, 190, -.4]], () => [1, -1].forEach(s => { c.beginPath(); c.ellipse(s * 26, -16, 28, 18, -s * .6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(s * 20, 20, 19, 14, s * .7, 0, TAU); c.fill(); })); },
      'Cherries'() { many([[64, 64, .1], [192, 192, -.2]], () => { c.lineWidth = 6; c.beginPath(); c.moveTo(-20, 18); c.quadraticCurveTo(-10, -30, 14, -48); c.quadraticCurveTo(24, -10, 24, 18); c.stroke(); [-22, 24].forEach(x => { c.beginPath(); c.arc(x, 28, 19, 0, TAU); c.fill(); }); }); },
      'Moons'() { many([[64, 64, -.4], [192, 192, -.4]], () => { c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(17, -4, 30, 0, TAU); c.fill(); }); many([[192, 64], [64, 192]], () => { star(c, 15); c.fill(); }); },
      'Snowflakes'() { many([[64, 64], [192, 192]], () => { c.lineWidth = 7; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -48); c.moveTo(-14, -42); c.lineTo(0, -28); c.lineTo(14, -42); c.stroke(); } }); },
      'Bows'() { many([[64, 64], [192, 192]], () => { [1, -1].forEach(s => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 20, -34, s * 54, -30, s * 48, 0); c.bezierCurveTo(s * 54, 30, s * 20, 22, 0, 0); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 28, 48); c.lineTo(s * 12, 46); c.fill(); }); }); },
      'Paw Prints'() { many([[64, 64, .3], [192, 192, -.3]], () => { c.beginPath(); c.ellipse(0, 16, 25, 21, 0, 0, TAU); c.fill(); [[-30, -8], [-11, -27], [11, -27], [30, -8]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 8, 12, 0, 0, TAU); c.fill(); }); }); },
      'Music Notes'() { many([[64, 64, .1], [192, 192, -.1]], () => { c.lineWidth = 9; c.beginPath(); c.moveTo(-14, 30); c.lineTo(-14, -36); c.lineTo(28, -44); c.lineTo(28, 20); c.stroke(); [[-25, 32], [17, 22]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 14, 10, -.3, 0, TAU); c.fill(); }); }); },

      // Painted cloth
      'Camouflage'() { for (let k = 0; k < 13; k++) { c.fillStyle = grey([1, .55, .3][k % 3]); many([[random() * 256, random() * 256, random() * 6]], () => { c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = 44 + 13 * Math.sin(a * 3 + k) + 8 * Math.sin(a * 5 + k * 2); c.lineTo(r * 1.4 * Math.cos(a), r * .7 * Math.sin(a)); } c.fill(); }); } },
      'Marble'() { for (let k = 0; k < 9; k++) { c.globalAlpha = .4 + .6 * random(); c.lineWidth = 2 + random() * 9; const y = k * 28.4, p = random() * 6; c.beginPath(); for (let x = -10; x <= 266; x += 6) c.lineTo(x, y + 30 * Math.sin(x / 256 * TAU + p) + 11 * Math.sin(x / 256 * TAU * 3 + p * 2)); c.stroke(); } },
      'Watercolour'() { for (let k = 0; k < 24; k++) { const r = 24 + random() * 46; many([[random() * 256, random() * 256]], () => { const g = c.createRadialGradient(0, 0, r * .2, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(.85, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); }); } },
      'Galaxy'() { for (let k = 0; k < 80; k++) { const r = 1.5 + random() * 5; many([[random() * 256, random() * 256]], () => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }); } many([[70, 80, .2], [200, 190, .5]], () => { star(c, 24); c.fill(); }); },
      'Brush Strokes'() { for (let k = 0; k < 13; k++) many([[random() * 256, random() * 256, -.5 + random()]], () => { for (let i = -3; i <= 3; i++) c.fillRect(-34 + random() * 12, i * 4, 60, 3.4); }); }
    })[name]();
  });
}

/* ---------- The cloth material ---------- */

const brightness = colour => colour.r * .3 + colour.g * .59 + colour.b * .11;

// Without a colour the cloth stays white, like a drawing in black outline.
function makeCloth({ colour, fabric, pattern }) {
  const base = new THREE.Color(colour || '#ffffff');
  const look = FABRICS[fabric] || { weave: 'smooth', strength: 0 };
  const hasPattern = pattern && pattern !== 'Plain';
  const patternColour = !colour ? new THREE.Color('#c9c2c4')
    : base.clone().lerp(new THREE.Color(brightness(base) > .55 ? '#8b1838' : '#fff4e6'), .72);

  const material = new THREE.MeshPhongMaterial({
    color: base,
    emissive: base.clone().multiplyScalar(.09),
    specular: new THREE.Color('#ffffff').multiplyScalar(look.shine || 0),
    shininess: look.focus || 10,
    side: THREE.DoubleSide
  });
  const values = {
    weaveMap: { value: weaveTexture(look.weave) },
    weaveStrength: { value: look.strength },
    weaveSize: { value: look.size || 2.2 },
    patternMap: { value: hasPattern ? patternTexture(pattern) : weaveTexture('smooth') },
    patternSize: { value: PATTERN_SIZE[pattern] || 5 },
    patternAmount: { value: hasPattern ? 1 : 0 },
    patternColour: { value: patternColour },
    thin: { value: look.thin || 0 },
    rim: { value: look.rim || 0 }
  };
  // The textures are laid on from the front, the side and the top, so every shape gets them without stretching.
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, values);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 clothAt; varying vec3 clothSide;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nclothAt = position; clothSide = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 clothAt; varying vec3 clothSide;
        uniform sampler2D weaveMap; uniform sampler2D patternMap; uniform vec3 patternColour;
        uniform float weaveStrength; uniform float weaveSize; uniform float patternSize; uniform float patternAmount; uniform float thin; uniform float rim;
        float layOn(sampler2D map, float size) {
          vec3 w = pow(abs(normalize(clothSide)), vec3(6.0));
          w /= w.x + w.y + w.z;
          vec3 p = clothAt / size;
          return texture2D(map, p.zy).r * w.x + texture2D(map, p.xz).r * w.y + texture2D(map, p.xy).r * w.z;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        diffuseColor.rgb = mix(diffuseColor.rgb, patternColour, patternAmount * layOn(patternMap, patternSize));
        diffuseColor.rgb *= mix(1.0, layOn(weaveMap, weaveSize), weaveStrength);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.98, 0.93, 0.88), thin * facing);
        diffuseColor.rgb *= 1.0 - rim * facing * 0.55;`);
  };
  // Thin lines on the cloth are black, but on dark cloth they are lighter so that they can be seen.
  material.lineColour = brightness(base) < .25 ? base.clone().lerp(new THREE.Color('#ffffff'), .45) : new THREE.Color('#111111');
  material.customProgramCacheKey = () => 'wearcraft-cloth';
  return material;
}
