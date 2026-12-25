/* The 12 outfits. Each one is drawn from the choices in its 8 boxes.
   c has the name of every choice, such as c.SLEEVE = 'Puff'. c.hex is the chosen colour (c.hex2 the second one).
   Before a colour is picked, the outfit is white with a black outline. */

/* ---------- Choices that are just a number ---------- */

// Where the hem is, as a part of the full height (0 = floor)
const LENGTHS = { 'Mini': .37, 'Above Knee': .31, 'Knee': .265, 'Calf': .17, 'Ankle': .07, 'Floor': .035 };
const TOP_LENGTHS = { 'Cropped': .64, 'Waist': .605, 'Hip': .52, 'Long': .46, 'Tunic': .39 };
const BLOUSE_LENGTHS = { 'Short': .69, 'Classic': .672, 'Long': .645, 'Waist': .615 };
const KURTA_LENGTHS = { 'Short': .5, 'Hip': .46, 'Mid-Thigh': .415, 'Knee': .29, 'Long': .19 };
const JACKET_LENGTHS = { 'Cropped': .625, 'Waist': .59, 'Hip': .51, 'Long': .42 };
const JEANS_LENGTHS = { 'Shorts': .39, 'Knee': .27, 'Calf': .17, 'Ankle': .08, 'Full': .03 };
const WAIST_RISES = { 'Low': .565, 'Mid': .585, 'High': .605, 'Extra High': .64 };

// How much room there is between the cloth and the body, in inches
const FITS = { 'Fitted': .2, 'Regular': .7, 'Relaxed': 1.2, 'Loose': 1.9, 'Oversized': 2.9 };

// How fast a skirt gets wider, and its folds
const FLARES = {
  'Slim':     { slope: .16, folds: 12, depth: .01 },
  'Soft':     { slope: .29, folds: 16, depth: .025 },
  'Classic':  { slope: .41, folds: 22, depth: .035 },
  'Full':     { slope: .49, folds: 26, depth: .045 },
  'Double':   { slope: .57, folds: 32, depth: .055 },
  'Umbrella': { slope: .68, folds: 16, depth: .08 }
};

/* ---------- Parts used by several outfits ---------- */

// A skirt that starts at the waist and gets wider. Gives the cloth and its hem.
function flaredCloth(t, { flare, waist, hem, room = .3 }) {
  const f = FLARES[flare], width = t.body.radius(waist, Math.PI / 2) + f.slope * (waist - hem);
  return t.flared({ waist, hem, width, folds: f.folds, depth: f.depth, curve: .93, room });
}

function darts(t, cloth, low, from = .42) {
  const high = Math.min(.745 * t.H, t.edge(.5) - .012 * t.H);
  [-1, 1].forEach(s => t.seam(cloth, [s * from, low], [s * .5, high]));
}

// Loose around the waist, like a T-shirt
const looseCloth = (t, fit) => {
  const room = FITS[fit], { H } = t;
  // The extra room gets smaller towards the neck, so the neckline lies on the shoulders.
  return t.close(y => .25 + mix(room * .5, .08, smooth(.77 * H, .815 * H, y)) + (fit === 'Fitted' ? 0 : Math.min(room, 1.3)) * bell(y, .625 * H, .06 * H) + Math.min(room, 1.5) * .3 * smooth(.6 * H, .5 * H, y));
};

const mainCloth = c => makeCloth({ colour: c.hex, fabric: c.FABRIC || c.DENIM_TYPE, pattern: c.PATTERN });

/* ---------- The outfits ---------- */

const GARMENTS = {
  'Anarkali'(t, c) {
    const { H } = t, waist = .665 * H, hem = LENGTHS[c.LENGTH] * H;
    t.sketch.use(mainCloth(c));
    const cloth = flaredCloth(t, { flare: c.SKIRT_FLARE, waist, hem }), folds = FLARES[c.SKIRT_FLARE].folds;
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, wrap: { columns: 264, rows: 90 } });
    t.ring(cloth, waist, .1);
    if (c.LACE === 'No Lace') t.ring(cloth, hem + .035 * H);
    t.foldLines(cloth, folds, waist, hem);
    darts(t, cloth, waist);
    // The border goes on the neckline, the sleeves and the hem.
    t.hemBorder(c.LACE, cloth, hem);
    t.smaller(.55, () => { t.neckBorder(c.LACE, cloth); t.sleeveBorder(c.LACE); });
    t.dupatta(c.DUPATTA, cloth, c.LACE);
  },

  'Lehenga'(t, c) {
    const { H } = t, waist = .605 * H, hem = .03 * H, end = BLOUSE_LENGTHS.Classic * H;
    // The blouse has its own colour.
    t.sketch.use(makeCloth({ colour: c.hex2, fabric: c.FABRIC }));
    const top = t.close(.38);
    t.bodice(top, end, { neck: c.NECK, sleeve: c.SLEEVE });
    if (c.LACE === 'No Lace') t.ring(top, end + .6, .06);
    darts(t, top, end);
    t.hemBorder(c.LACE, top, end, .5);   // the same lace as on the skirt, only narrower

    t.sketch.use(mainCloth(c));
    const flare = FLARES[c.SKIRT_FLARE], skirt = flaredCloth(t, { flare: c.SKIRT_FLARE, waist, hem, room: .3 });
    t.wrap(skirt, hem, waist, { columns: 264, rows: 80 });
    t.ring(skirt, waist - .02 * H, .07);
    if (c.LACE === 'No Lace') [.03, .045].forEach(up => t.ring(skirt, hem + up * H, .07));
    t.ring(skirt, hem + .11 * H, .07);
    for (let k = 0; k < flare.folds; k++) {
      const a = (k + .5) / flare.folds * TAU;
      t.seam(skirt, [a, hem + .11 * H], [a, waist - .02 * H], .05);
    }
    t.hemBorder(c.LACE, skirt, hem);
    t.dupatta(c.DUPATTA, (y, a) => y > waist ? top(y, a) : skirt(y, a), c.LACE);
  },

  'Saree'(t, c) {
    const { H } = t, waist = .61 * H, hem = .025 * H, end = BLOUSE_LENGTHS[c.BLOUSE_LENGTH] * H;
    const saree = mainCloth(c), blouseCloth = makeCloth({ colour: c.hex2, fabric: c.FABRIC });
    t.sketch.use(blouseCloth);
    const blouse = t.close(.28);
    t.bodice(blouse, end, { neck: c.NECK, sleeve: c.SLEEVE });

    // The skirt part is narrow, with a group of pleats in front.
    t.sketch.use(saree);
    const plain = t.flared({ waist, hem, width: .165 * H, room: .4, curve: .8 });
    const skirt = (y, a) => {
      const side = Math.atan2(Math.sin(a), Math.cos(a)), down = clamp((waist - y) / (waist - hem), 0, 1);
      return plain(y, a) + down * bell(side, 0, .42) * (1.3 + .55 * Math.cos(side * 24));
    };
    t.wrap(skirt, hem, waist, { columns: 288, rows: 80 });
    if (c.LACE === 'No Lace') t.ring(skirt, hem + .035 * H, .07);
    for (let k = -2; k <= 2; k++) t.seam(skirt, [(k + .5) * TAU / 24, hem], [(k + .5) * TAU / 24 * .8, waist - .01 * H], .06);
    [[2.2, -1.1, .50], [2.6, -.9, .38], [3.1, -.8, .24]].forEach(([a, b, y]) => t.seam(skirt, [a + .1, y * H + .06 * H], [b + TAU, y * H - .02 * H], .05));
    t.hemColumns = 288;   // as many as the skirt, so the border follows every pleat
    t.hemBorder(c.LACE, skirt, hem);
    t.hemColumns = 0;

    // The pallu
    const over = (y, a) => y > waist ? blouse(y, a) : skirt(y, a);
    const style = {
      'Classic': {}, 'Narrow': { wide: 0 }, 'Wide': { wide: 1.6 }, 'Short': { end: .42 }, 'Long': { end: .06 }, 'Belted': {}
    }[c.PALLU];
    t.drapeBorder(c.LACE, t.pallu(over, style));
    if (c.PALLU === 'Belted') {
      const belt = (y, a) => over(y, a) + (sideOf(a) < 2.3 ? .95 : .85), y = .612 * H;
      t.strip((s, h) => around(s * TAU, y + h, belt(waist + .1, s * TAU)), -.7, .7, GOLD);
      t.sketch.button(around(0, y, belt(waist + .1, 0) + .1), .7, t.sketch.plain('#8b1838'));
    }
  },

  'Sharara'(t, c) {
    const { H, body } = t;
    t.sketch.use(mainCloth(c));
    const down = y => clamp((.47 * H - y) / (.44 * H), 0, 1), thigh = body.hips * .1;
    const half = {
      'Straight': y => thigh + .8 * down(y),
      'Soft':     y => mix(thigh, .115 * H, down(y) ** .85),
      'Classic':  y => mix(thigh, .165 * H, down(y) ** .85),
      'Wide':     y => mix(thigh, .21 * H, down(y) ** .8),
      'Gharara':  y => y > .27 * H ? thigh : mix(thigh + .9, .165 * H, clamp((.27 * H - y) / (.24 * H), 0, 1) ** .8)
    }[c.SHARARA_FLARE];
    const floorHem = .03 * H;
    t.trousers({ waist: .6 * H, crotch: .465 * H, hem: floorHem, half, depth: y => half(y) * .95 + 1, room: .25 });
    [1, -1].forEach(side => {
      const at = (s, h) => { const i = s * 96; const p = t.leg[side](i, floorHem + h); const mid = side * (half(floorHem + h) + .12); return p.set(mid + (p.x - mid) * 1.012, p.y, p.z * 1.012); };
      const loop = y => Array.from({ length: 96 }, (_, i) => t.leg[side](i, y));
      const seam = c.SHARARA_FLARE === 'Gharara' ? .27 : .25;
      (c.LACE === 'No Lace' ? [.055, seam] : [seam]).forEach(y => t.sketch.line(loop(y * H), .08, true));
      if (c.SHARARA_FLARE !== 'Straight') {
        for (let k = 0; k < 12; k++) t.sketch.line([0, .33, .66, 1].map(p => t.leg[side](k * 8, mix(.055, k % 2 ? seam : seam - .06, p) * H)), .05);
      }
      t.border(c.LACE, at, TAU * half(floorHem));
    });

    // The kurta is wide enough to go over the trousers.
    const hem = KURTA_LENGTHS[c.KURTA_LENGTH] * H, waist = .61 * H;
    const legs = y => y < .465 * H ? half(y) * 2 + .7 : 0;
    const shape = t.flared({ waist, hem, width: Math.max(body.radius(.5 * H, Math.PI / 2) + 2.4, legs(hem) + .4), room: .4 });
    const cloth = (y, a) => Math.max(shape(y, a), legs(y) * (.62 + .38 * Math.abs(Math.sin(a))));
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE });
    if (c.LACE === 'No Lace') t.ring(cloth, hem + .02 * H);
    t.hemBorder(c.LACE, cloth, hem, .5);   // the same lace as on the trousers, only narrower
    [-1, 1].forEach(s => t.seam(cloth, [s * .5, Math.min(.745 * H, t.edge(.5) - .8)], [s * .5, hem + .02 * H]));
    t.dupatta(c.DUPATTA, cloth, c.LACE);
  },

  'T-Shirts'(t, c) {
    const { H } = t, hem = TOP_LENGTHS[c.TOP_LENGTH] * H;
    t.sketch.use(mainCloth(c));
    const cloth = looseCloth(t, c.FIT);
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, rib: true, sleeveRoom: FITS[c.FIT] * .3 });
    t.ring(cloth, hem + .8, .05);

    const pocket = side => {
      const y = .725 * H, x = .55 * side, w = .22;
      t.outline(cloth, [[x - w, y], [x - w, y - 2.4], [x, y - 3], [x + w, y - 2.4], [x + w, y]], .08, undefined, true);
      t.outline(cloth, [[x - w, y - .55], [x + w, y - .55]], .05);
    };
    if (c.POCKET === 'Chest Pocket' || c.POCKET === 'Two Pockets') pocket(1);
    if (c.POCKET === 'Two Pockets') pocket(-1);
    if (c.POCKET === 'Front Pouch') {
      const low = Math.max(hem + 1.2, .54 * H), high = low + 4.6;
      t.outline(cloth, [[-.42, high], [-.8, low + 1.8], [-.8, low], [.8, low], [.8, low + 1.8], [.42, high]], .09, undefined, true);
    }
    if (c.PRINT === 'Chest Stripes') {
      ['#8b1838', '#d9a521', '#0f7c80'].forEach((colour, k) => t.strip((s, h) => { const a = s * TAU, y = .67 * H + k * 1.1 + h; return around(a, y, cloth(y, a) + .07); }, 0, .75, colour));
    } else if (c.PRINT !== 'No Print') {
      const size = 7, middle = Math.min(.692 * H, t.edge(0) - size / 2 - .8);
      t.sketch.picture((x, y) => t.spot(cloth, (x - .5) * size, middle + (y - .5) * size).multiply(new THREE.Vector3(1.012, 1, 1.012)), c2 => { c2.translate(128, 128); c2.scale(1.18, 1.18); DRAWINGS[PRINT_DRAWINGS[c.PRINT]](c2); });
    }
  },

  'Jeans'(t, c) {
    const { H, body, sketch } = t, waist = WAIST_RISES[c.WAIST_RISE] * H, belt = waist - 1.5, hem = JEANS_LENGTHS[c.JEANS_LENGTH] * H;
    sketch.use(mainCloth(c));
    const thigh = body.hips * .088, knee = body.hips * .058 + .5;
    const [a, b, d] = {   // half the width at the thigh, the knee and the ankle
      'Skinny':      [thigh - .25, knee - .45, body.hips * .036 + .45],
      'Slim':        [thigh - .1, knee - .1, body.hips * .044 + .6],
      'Straight':    [thigh, knee + .5, knee + .45],
      'Tapered':     [thigh + .25, knee + .55, body.hips * .04 + .6],
      'Mom':         [thigh + .35, knee + .85, knee + .1],
      'Bootcut':     [thigh, knee, knee + .85],
      'Flared':      [thigh, knee + .3, body.hips * .08 + 1.6],
      'Bell Bottom': [thigh, knee - .1, body.hips * .1 + 3],
      'Wide Leg':    [thigh + .35, thigh + .95, thigh + 1.7],
      'Baggy':       [thigh + .55, thigh + .95, thigh + .75]
    }[c.LEG_SHAPE];
    const half = smoothCurve([[.03 * H, d], [.14 * H, mix(b, d, .55)], [.27 * H, b], [.42 * H, a], [.5 * H, a]]);
    const threads = { 'White': '#ffffff', 'Gold': GOLD, 'Orange': '#e07b2a', 'Red': '#d02a2a', 'Pink': '#f06a9b', 'Blue': '#2f6fd0', 'Green': '#2e9a5b' };
    const stitch = threads[c.STITCH] ? sketch.plain(threads[c.STITCH]) : sketch.ink, thick = threads[c.STITCH] ? .1 : .06;
    t.trousers({ waist, crotch: .465 * H, hem, half, depth: y => half(y) * 1.12 + .2, room: .25, stitch });

    const hip = t.close(.25), mid = y => new THREE.Vector3(0, y, hip(y, 0) + .06);
    t.ring(hip, belt, .07);
    t.ring(hip, belt + .25, thick, stitch);
    sketch.line([mid(belt), mid(mix(belt, .485 * H, .5)), mid(.485 * H)], .07);
    t.seam(hip, [.17, belt], [.15, .525 * H], thick, stitch);
    t.seam(hip, [.15, .525 * H], [.02, .505 * H], thick, stitch);
    sketch.button(mid((waist + belt) / 2), .38);

    // A place on the leg: u goes around it (0 front, .25 outer side, .5 back)
    const onLeg = (side, u, y, out = .08) => {
      const p = t.leg[side](u * 96, y), x = side * (half(Math.min(y, .465 * H)) + .12), n = new THREE.Vector3(p.x - x, 0, p.z).normalize();
      return p.addScaledVector(n, out);
    };
    [-1, 1].forEach(s => {
      [.42, 1.3, 2.4].forEach(p => t.seam(hip, [s * p, waist], [s * p, belt], .16));
      sketch.line(Array.from({ length: 40 }, (_, k) => onLeg(s, .25, mix(hem, belt, k / 39), .03)), thick, false, stitch);
      const patch = () => t.outline(hip, [[Math.PI - s * .28, belt - 1.6], [Math.PI - s * .28, belt - 4.4], [Math.PI - s * .5, belt - 5.3], [Math.PI - s * .75, belt - 4.4], [Math.PI - s * .75, belt - 1.6]], thick + .02, stitch, true);
      if (c.JEANS_POCKET === 'Classic') { t.outline(hip, [[s * .55, belt], [s * .6, belt - 1.6], [s * .85, belt - 2.8], [s * 1.25, belt - 3.1]], thick + .02, stitch); patch(); }
      if (c.JEANS_POCKET === 'Slant') { t.outline(hip, [[s * .5, belt], [s * 1.2, belt - 4]], thick + .03, stitch); t.outline(hip, [[Math.PI - s * .3, belt - 2.4], [Math.PI - s * .8, belt - 2.4]], .1); }
      if (c.JEANS_POCKET === 'Patch') { t.outline(hip, [[s * .4, belt - .8], [s * .4, belt - 5], [s * 1.0, belt - 5], [s * 1.0, belt - .8]], thick + .03, stitch, true); patch(); }
      if (c.JEANS_POCKET === 'Cargo') {
        const top = Math.max(.4 * H, hem + 6.2);
        [[top, top - 5], [top, top - 1.4]].forEach(([hi, lo], k) => {
          const corners = [[.12, hi], [.38, hi], [.38, lo], [.12, lo], [.12, hi]].flatMap(([u, y], n, all) => {
            const next = all[n + 1]; return next ? [0, .25, .5, .75].map(p => onLeg(s, mix(u, next[0], p), mix(y, next[1], p), .25)) : [onLeg(s, u, y, .25)];
          });
          sketch.line(corners, k ? .08 : .11, false, k ? stitch : sketch.ink);
        });
        sketch.button(onLeg(s, .25, top - .8, .35), .25);
        t.outline(hip, [[s * .5, belt], [s * 1.2, belt - 4]], thick + .02, stitch);
      }
    });

    // Decoration: the tools that decorations.js uses, for each leg
    // Shorts have no knees, so there the decoration is on the front of the hips.
    const low = hem + 1, short = hem > .33 * H, top = short ? .525 * H : .445 * H, kneeAt = short ? (low + top) / 2 : Math.max(.275 * H, hem + 2.6);
    [-1, 1].forEach(side => {
      const at = (u, y, out = .1) => onLeg(side, u, y, out), round = short ? body.hips : TAU * half((low + top) / 2) * 1.03;
      const paint = (draw, from, to, bottom, columns, upTo = top) => {
        const w = (to - from) * round, h = upTo - bottom, wide = columns > 30 ? 1024 : 512, high = Math.min(2048, Math.round(wide * h / w));
        sketch.picture((x, y) => at(mix(from, to, x), mix(bottom, upTo, y), .1), ctx => { ctx.scale(wide / w, high / h); draw(ctx, w, h); }, { wide, high, columns, rows: 48 });
      };
      const leg = {
        low, top, short, knee: kneeAt, belt, round, at,
        hip: (a, y, out) => around(side * a, y, hip(y, a) + out),
        panel: (draw, { from = -.17, to = .25 } = {}) => paint(draw, short ? .015 : from, short ? .225 : to, low - .3, 20, short ? top : .415 * H),
        around: draw => paint(draw, 0, 1, hem, 64, short ? .5 * H : .4 * H),
        side: border => t.paintedBorder(border, (s, h, out = 0) => at(.215 + (h - border.high / 2) / round, mix(hem, belt, s), .1 + out), belt - hem, false),
        hem: border => t.paintedBorder(border, (s, h, out = 0) => at(side > 0 ? s : 1 - s, hem + h, .1 + out), TAU * half(hem) * 1.05, true)
      };
      JEANS_DECORATIONS[c.JEANS_DECOR](leg, sketch);
    });
  },

  'Bodycon'(t, c) {
    const { H, body, sketch } = t, hem = LENGTHS[c.LENGTH] * H, slit = mix(hem, .47 * H, .72);
    sketch.use(mainCloth(c));
    const cloth = t.flared({ waist: .47 * H, hem, width: body.radius(.5 * H, Math.PI / 2) * .93, room: .16 });
    const opening = y => .8 * Math.max(0, (slit - y) / (slit - hem)) ** .8;
    const places = { 'No Slit': [], 'Front': [.55], 'Middle': [0], 'Side': [Math.PI / 2], 'Back': [Math.PI], 'Two Sides': [Math.PI / 2, -Math.PI / 2] }[c.SLIT];
    const parts = places.length === 2 ? [{ from: -Math.PI / 2, to: Math.PI / 2, gap: opening }, { from: Math.PI / 2, to: Math.PI * 1.5, gap: opening }]
      : places.length ? [{ from: places[0], gap: opening }] : [{}];
    parts.slice(1).forEach(part => t.wrap(cloth, hem, t.neckline(cloth, c.NECK), { rows: 90, columns: 110, ...part }));
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, wrap: { rows: 90, ...parts[0] } });

    const y = .612 * H, front = (a, h = y) => around(a, h, cloth(h, a) + .1);
    ({
      'Plain'() {},
      'Brooch'() {
        [[-1.2, .66], [-1.3, .625], [-1.3, .58], [-1.15, .54]].forEach(([a, h]) => t.seam(cloth, [a, h * H], [.5, .605 * H], .05));
        sketch.beads(Array.from({ length: 10 }, (_, k) => { const p = front(.52, .605 * H); return p.add(new THREE.Vector3(.75 * Math.cos(k / 10 * TAU), .75 * Math.sin(k / 10 * TAU), .05)); }), .22, '#e8f3fb');
        sketch.button(front(.52, .605 * H), .45, sketch.plain(GOLD));
      },
      'Belt'() {
        t.strip((s, h) => around(s * TAU, y + h, cloth(y, s * TAU) + .15), -.8, .8, c.hex === '#1c1c1c' ? GOLD : '#2a2023');
        t.outline((h, a) => cloth(y, a) + .25, [[-.16, y + .95], [-.16, y - .95], [.16, y - .95], [.16, y + .95]], .17, sketch.plain(GOLD), true);
      },
      'Bow'() { t.ring(cloth, y + .5, .06); t.ring(cloth, y - .5, .06); t.bow(front(0).setZ(cloth(y, 0) + .3), 2.6); },
      'Cut-Out'() { [-1, 1].forEach(s => t.hole(cloth, s * .95, y + .01 * H, 2.1, .034 * H, turn => 1 - .3 * Math.max(0, s * Math.cos(turn)))); },
      'Wrap'() {
        t.seam(cloth, [-.75, .72 * H], [.95, y], .09);
        t.seam(cloth, [.75, .72 * H], [.02, .672 * H], .09);
        [.03, -.03, -.07].forEach(d => t.seam(cloth, [-1.4, y + d * H], [.95, y], .05));
        t.bow(front(.95), 1.7);
      }
    })[c.WAIST_DETAIL]();
  },

  'Tops'(t, c) {
    const { H, body } = t, end = TOP_LENGTHS[c.TOP_LENGTH] * H, style = c.HEM_STYLE;
    t.sketch.use(mainCloth(c));
    const hem = {
      'Curved':    a => end + .03 * H * Math.abs(Math.sin(a)) ** 3,
      'High-Low':  a => end + .035 * H * Math.cos(a),
      'Tie Front': a => end + .02 * H * bell(sideOf(a), 0, .5)
    }[style] || (() => end);
    let cloth = looseCloth(t, c.FIT);
    if (style === 'Peplum') {
      const waist = Math.max(.615 * H, end + .035 * H), slim = t.close(.25 + FITS[c.FIT] * .3), wide = body.radius(.57 * H, Math.PI / 2) + 1 + (waist - end) * .45;
      const frill = t.flared({ waist, hem: end, width: wide, folds: 18, depth: .035, room: .25 + FITS[c.FIT] * .3 });
      cloth = (y, a) => y > waist ? slim(y, a) : frill(y, a);
      t.foldLines(cloth, 18, waist, end);
      t.ring(cloth, waist, .09);
    }
    const slits = style === 'Side Slits' ? y => .55 * Math.max(0, (end + .06 * H - y) / (.06 * H)) : null;
    if (slits) t.wrap(cloth, hem, t.neckline(cloth, c.NECK), { from: Math.PI / 2, to: Math.PI * 1.5, gap: slits, columns: 110 });
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, sleeveRoom: FITS[c.FIT] * .2, wrap: slits ? { from: -Math.PI / 2, to: Math.PI / 2, gap: slits } : {} });
    if (!slits) t.ring(cloth, a => hem(a) + .7, .05);
    if (style === 'Tie Front') {
      const y = hem(0) + 1.2;
      [-1, 1].forEach(s => [.4, .9, 1.4].forEach((up, k) => t.seam(cloth, [s * (.75 - k * .1), y + up * 2.2], [s * .04, y], .05)));
      t.bow(around(0, y, cloth(y, 0) + .3), 2.2);
    }
  },

  'Korean Tops'(t, c) {
    const { H, body, sketch } = t, waist = TOP_LENGTHS[c.TOP_LENGTH] * H;
    sketch.use(mainCloth(c));
    const long = { 'No Frill': 0, 'Small': .025, 'Classic': .045, 'Long': .085, 'Double': .045 }[c.HEM_FRILL] * H, hem = waist - long;
    const around0 = Math.max(body.radius(Math.max(waist, .47 * H), Math.PI / 2), body.radius(.57 * H, Math.PI / 2) * (waist < .62 * H ? 1 : .94));
    const frill = (top, bottom, more = 0) => t.flared({ waist: top, hem: bottom, width: around0 + .6 + .55 * (top - bottom) + more, folds: 26, depth: .03, room: .3 + more });
    const cloth = long ? frill(waist, hem) : t.close(.3);
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, wrap: { columns: 260 } });
    if (long) { t.ring(cloth, waist, .09); t.foldLines(cloth, 26, waist, hem); } else t.ring(cloth, hem + .6, .05);
    if (c.HEM_FRILL === 'Double') {
      const second = waist + .035 * H, over = frill(second, waist - .012 * H, .5);
      t.wrap(over, waist - .012 * H, second, { columns: 260, rows: 24 });
      t.foldLines(over, 26, second, waist - .012 * H);
    }
    const low = waist + (c.HEM_FRILL === 'Double' ? .04 * H : 0), top = Math.min(.745 * H, t.edge(.3) - .012 * H);
    [-1, 1].forEach(s => [.16, .34, .52].forEach(a => t.seam(cloth, [s * a, low], [s * a * 1.05, top], .05)));
    t.buttons(c.BUTTONS, cloth, Math.max(low, .6 * H) + .02 * H);

    const at = (y, out = .3) => around(0, y, cloth(y, 0) + out), neck = Math.min(t.edge(0), .8 * H) - .5;
    ({
      'No Bow'() {},
      'Small'() { t.bow(at(neck), .9); },
      'Classic'() { t.bow(at(neck), 1.5); },
      'Large'() { t.bow(at(neck - .8, .5), 2.8); },
      'Three Bows'() { [0, .33, .66].forEach(p => t.bow(at(mix(neck, low, p)), 1.1)); },
      'Waist Bow'() { t.ring(cloth, low + .5, .06); t.bow(at(low + .3, .4), 2.3); }
    })[c.BOW]();
  },

  'Skirts'(t, c) {
    const { H, body, sketch } = t, hem = LENGTHS[c.LENGTH] * H;
    const waist = (c.WAISTBAND === 'Wide' ? .65 : .62) * H, belt = .59 * H, hips = body.radius(.5 * H, Math.PI / 2);
    sketch.use(mainCloth(c));
    const long = belt - hem, down = y => clamp((belt - y) / long, 0, 1);
    const flare = (width, curve = 1) => t.flared({ waist: belt, hem, width, room: .35, curve });
    const tube = flare(hips * .98);
    const base = {
      'Straight': tube,
      'A-Line':   flare(hips + 1 + long * .22),
      'Circle':   flare(hips + 1 + long * .55),
      'Tulip':    (y, a) => tube(y, a) + 2.6 * Math.sin(Math.PI * Math.min(1, down(y) * 1.05)) ** .9,
      'Trumpet':  (y, a) => tube(y, a) + Math.min(9, long * .4) * smooth(.55, 1, down(y)) ** 1.2,
      'Tiered':   (y, a) => { const p = down(y) * 3, step = Math.min(2, Math.floor(p)); return flare(hips + .5 + long * .16)(y, a) + step * .5 + 1.1 * (p - step); }
    }[c.SKIRT_SHAPE];
    // The folds. saw rises slowly and then drops sharply.
    const saw = p => { p = (p % 1 + 1) % 1; return p < .85 ? p / .85 : (1 - p) / .15; };
    const fold = {
      'No Pleats':    () => 0,
      'Knife':        a => .85 * saw(a / TAU * 24),
      'Box':          a => .8 * clamp(Math.sin(a * 12) * 3, -1, 1),
      'Accordion':    a => .75 * (2 / Math.PI) * Math.asin(Math.sin(a * 44)),
      'Gathers':      a => .9 * Math.cos(a * 20) + .3 * Math.cos(a * 33),
      'Front Pleats': a => sideOf(a) < .8 ? .85 * saw(Math.abs(a) / TAU * 24) * Math.min(1, (.8 - sideOf(a)) * 8) : 0
    }[c.PLEATS];
    const cloth = (y, a) => base(y, a) + Math.min(1, down(y) * 1.4) * fold(a);
    t.wrap(cloth, hem, waist, { columns: c.PLEATS === 'Accordion' ? 704 : 480, rows: 48 });
    t.ring(cloth, belt, .09);
    const lines = { 'Knife': [24, .86], 'Box': [24, 0], 'Accordion': [44, .75], 'Gathers': [20, .5] }[c.PLEATS];
    if (lines) for (let k = 0; k < lines[0]; k++) {
      const a = (k + lines[1]) / lines[0] * TAU;
      t.seam(cloth, [a, hem], [a, c.PLEATS === 'Gathers' && k % 2 ? mix(hem, belt, .4) : belt], .055);
    }
    if (c.PLEATS === 'Front Pleats') [-1, 1].forEach(s => [.86, 1.86, 2.86].forEach(k => t.seam(cloth, [s * k / 24 * TAU, hem], [s * k / 24 * TAU, belt], .06)));
    if (c.SKIRT_SHAPE === 'Tiered') [1 / 3, 2 / 3].forEach(p => t.ring(cloth, belt - long * (p + .004), .1));
    if (c.PLEATS === 'No Pleats') [-1, 1].forEach(s => t.seam(cloth, [s * Math.PI / 2, hem], [s * Math.PI / 2, belt], .05));

    const mid = (waist + belt) / 2, band = (a, h = mid, out = .1) => around(a, h, cloth(h, a) + out);
    ({
      'Plain'() {},
      'Two Buttons'() { [-.1, .1].forEach(a => sketch.button(band(a), .3)); },
      'Wide'() { t.ring(cloth, mid, .05); [-1, 1].forEach(s => t.seam(cloth, [s * .5, belt], [s * .45, waist], .06)); },
      'Belt'() {
        t.strip((s, h) => band(s * TAU, mid + h, .15), -.75, .75, c.hex === '#1c1c1c' ? GOLD : '#2a2023');
        t.outline((y, a) => cloth(mid, a) + .25, [[-.18, mid + .95], [-.18, mid - .95], [.18, mid - .95], [.18, mid + .95]], .17, sketch.plain(GOLD), true);
      },
      'Elastic'() { for (let k = 0; k < 56; k++) t.seam(cloth, [k / 56 * TAU, belt], [k / 56 * TAU, waist], .05); },
      'Bow'() { t.bow(band(0, mid, .35), 2.2); }
    })[c.WAISTBAND]();
    t.hemColumns = c.PLEATS === 'Accordion' ? 704 : 480;   // as many as the skirt, so the trim follows every pleat
    t.hemBorder(c.LACE, cloth, hem);
  },

  'A-line Dresses'(t, c) {
    const { H } = t, waist = .63 * H, hem = LENGTHS[c.LENGTH] * H;
    t.sketch.use(mainCloth(c));
    const cloth = flaredCloth(t, { flare: c.SKIRT_FLARE, waist, hem });
    t.bodice(cloth, hem, { neck: c.NECK, sleeve: c.SLEEVE, rib: ['Square', 'Sweetheart', 'Scoop'].includes(c.NECK), wrap: { columns: 264, rows: 90 } });
    t.ring(cloth, waist, .1);
    t.ring(cloth, hem + .8, .05);
    t.foldLines(cloth, FLARES[c.SKIRT_FLARE].folds, waist, hem);
    darts(t, cloth, waist);
    t.buttons(c.BUTTONS, cloth, .655 * H);
  },

  'Co-ord Sets'(t, c) {
    const { H, body, sketch } = t, waist = .605 * H, belt = waist - 1.4, bottom = c.BOTTOM_STYLE;
    sketch.use(mainCloth(c));
    const hip = t.close(.35), mid = y => new THREE.Vector3(0, y, hip(y, 0) + .06), hips = body.radius(.5 * H, Math.PI / 2);
    if (bottom === 'Mini Skirt' || bottom === 'Pleated Skirt') {
      const hem = .385 * H, plain = t.flared({ waist: belt, hem, width: hips + (bottom === 'Mini Skirt' ? 1 : 3.8), room: .35 });
      const skirt = bottom === 'Mini Skirt' ? plain : (y, a) => { const p = ((a / TAU * 24) % 1 + 1) % 1; return plain(y, a) + clamp((belt - y) / (belt - hem), 0, 1) * .85 * (p < .85 ? p / .85 : (1 - p) / .15); };
      t.wrap(skirt, hem, waist, { columns: 480, rows: 40 });
      if (bottom === 'Mini Skirt') t.ring(skirt, hem + .8, .05);
      else for (let k = 0; k < 24; k++) t.seam(skirt, [(k + .86) / 24 * TAU, hem], [(k + .86) / 24 * TAU, belt], .055);
    } else {
      const thigh = body.hips * .088, hem = { 'Shorts': .385, 'Culottes': .22 }[bottom] * H || .03 * H;
      const leg = { 'Shorts': [.1, .6], 'Culottes': [.6, 2.6], 'Straight Trousers': [.1, -.1], 'Wide Trousers': [.5, 2.2] }[bottom];
      const half = y => thigh + mix(leg[0], leg[1], clamp((.47 * H - y) / (.47 * H - hem), 0, 1));
      t.trousers({ waist, crotch: .47 * H, hem, half, depth: y => half(y) * 1.05 + .8, room: .35 });
      sketch.line([mid(belt), mid(.54 * H), mid(.48 * H)], .07);
    }
    t.ring(hip, belt, .07);
    sketch.button(mid((waist + belt) / 2), .35);

    // Short top under the jacket
    const top = t.close(.15);
    t.wrap(top, .655 * H, a => mix(.755, .73, smooth(.6, 1.6, sideOf(a))) * H);

    // The open jacket
    const neck = c.JACKET_NECK, low = JACKET_LENGTHS[c.JACKET_LENGTH] * H;
    const jacket = t.close(y => 1 + .5 * smooth(.72 * H, .62 * H, y) + (y < .6 * H ? .5 : 0) * smooth(.6 * H, .55 * H, y));
    const gap = y => mix(.95, .5, smooth(.6 * H, .8 * H, y)), side = y => gap(y) / 2 + .1;
    const edge = t.neckline(jacket, { 'Round': 'Round', 'V-Neck': 'Deep V', 'Square': 'Square', 'Mandarin': 'High Collar', 'Shirt Collar': 'Shirt Collar', 'Peter Pan Collar': 'Peter Pan Collar', 'Shawl Collar': 'Deep V', 'Lapel': 'Deep V' }[neck]);
    t.wrap(jacket, low, edge, { from: 0, gap, columns: 220 });
    if (c.SLEEVE === 'Sleeveless') t.armPlates(jacket); else t.sleeves(jacket, SLEEVES[c.SLEEVE], { extra: .5 });
    t.seam(jacket, [side(low) + .05, low + .8], [TAU - side(low) - .05, low + .8], .05);
    if (neck === 'Mandarin') t.ringPart(jacket, .836 * H, side(.836 * H));
    if (neck === 'Shirt Collar') t.collar(jacket, edge, a => 1.6 + 1.3 * bell(sideOf(a), .5, .35), .27);
    if (neck === 'Peter Pan Collar') t.collar(jacket, edge, a => 2.2 * Math.min(1, .3 + ((sideOf(a) - .25) / .4) ** .6), .27);
    if (neck === 'Shawl Collar') t.collar(jacket, edge, a => .6 + 1.6 * smooth(.25, .8, sideOf(a)), .27);
    if (neck === 'Lapel') t.collar(jacket, edge, a => { const s = sideOf(a); return s < .62 ? .5 + 6 * (s - .25) : s < .7 ? 1.1 : 2; }, .27);

    const high = Math.min(edge(.35), .785 * H) - .3;
    [-1, 1].forEach(s => {
      sketch.line(Array.from({ length: 14 }, (_, k) => { const y = mix(low, high, k / 13), a = s * side(y); return around(a, y, jacket(y, a) + .04); }), .05);
      if (c.BUTTONS !== 'No Buttons') {
        const first = Math.min(high - .8, .725 * H), last = Math.max(low + 1.6, .56 * H);
        for (let k = 0; k < 3; k++) { const y = mix(first, last, k / 2), a = s * (side(y) + .1); t.button(c.BUTTONS, around(a, y, jacket(y, a) + .1)); }
      }
      const flap = y => t.outline(jacket, [[s * .74, y], [s * .74, y - .9], [s * 1.17, y - .9], [s * 1.17, y]], .08, undefined, true);
      if (c.FLAP_POCKET.startsWith('Chest')) flap(.727 * H);
      if (/Hip/i.test(c.FLAP_POCKET)) {
        if (low < .55 * H) flap(low + 5);
        else t.outline(hip, [[s * .5, belt - .8], [s * .5, belt - 1.7], [s * 1.0, belt - 1.7], [s * 1.0, belt - .8]], .08, undefined, true);
      }
    });
  }
};
