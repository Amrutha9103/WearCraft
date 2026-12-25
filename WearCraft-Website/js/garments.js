/* The tools that make clothes on the dress form: bodice, skirt, necklines, sleeves, trousers, borders...
   They are simple shapes that follow the body, not real cloth that falls and folds by itself.
   outfits.js uses these tools to make the 12 outfits. */

const GOLD = '#d4a62a', SILVER = '#c3c7cf', PEARL = '#fbf6ec';

// The angle counted from the front to either side: 0 is the front, PI is the back.
const sideOf = angle => Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));

class Tailor {
  constructor(sketch, body) {
    this.sketch = sketch;
    this.body = body;
    this.H = body.H;
    this.lowest = body.H;   // how far down the outfit goes
    this.widest = 0;
  }

  /* ---------- Cloth around the body ---------- */

  // Cloth that follows the body with some room. room can be a number or a function of the height.
  close(room = .3) {
    const { body, H } = this;
    return (y, angle) => {
      const level = Math.max(y, .47 * H), side = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
      let r = body.radius(level, angle);
      // Cloth goes straight across the chest instead of dipping in the middle.
      if (side < .5) r = Math.max(r, body.radius(level, .5) * Math.cos(.5) / Math.cos(side));
      return r + (typeof room === 'function' ? room(y) : room);
    };
  }

  // Cloth that follows the body down to "waist" and then widens to a round hem.
  flared({ waist, hem, width, room = .3, folds = 0, depth = 0, curve = 1 }) {
    const fitted = this.close(room);
    return (y, angle) => {
      const near = fitted(y, angle);
      if (y >= waist) return near;
      const down = (waist - y) / (waist - hem);
      const wide = mix(fitted(waist, angle), width, down ** curve);
      const gap = wide - near;
      const r = near + (gap + Math.sqrt(gap * gap + .3 * down)) / 2;   // the bigger of the two, without a sharp corner
      return r * (1 + depth * Math.min(1, down * 1.6) * Math.cos(folds * angle));
    };
  }

  // Draws cloth from bottom to top, all around or only between two angles (from, to).
  // gap(y) leaves an opening (in radians) where the two ends meet.
  wrap(radius, bottom, top, { from = -Math.PI, to = from + TAU, gap = null, columns = 200, rows = 70 } = {}) {
    const low = typeof bottom === 'function' ? bottom : () => bottom;
    const high = typeof top === 'function' ? top : () => top;
    const open = gap || to - from < TAU - .001;
    const place = (i, y) => {
      const hole = gap ? gap(y) : 0;
      const angle = from + hole / 2 + i / columns * (to - from - hole);
      return around(angle, y, radius(y, angle));
    };
    // Spreads the rows evenly along the cloth, so the flat part of the shoulder stays smooth too.
    const grid = [];
    for (let i = 0; i <= columns; i++) {
      const angle = from + i / columns * (to - from), a = low(angle), b = high(angle), steps = 140;
      const points = [], lengths = [0];
      for (let k = 0; k <= steps; k++) {
        points.push(place(i, mix(a, b, k / steps)));
        if (k) lengths.push(lengths[k - 1] + points[k].distanceTo(points[k - 1]));
      }
      const column = [];
      for (let j = 0, k = 0; j <= rows; j++) {
        const want = lengths[steps] * j / rows;
        while (k < steps - 1 && lengths[k + 1] < want) k++;
        const part = clamp((want - lengths[k]) / (lengths[k + 1] - lengths[k] || 1), 0, 1);
        column.push(points[k].clone().lerp(points[k + 1], part));
      }
      grid.push(column);
    }
    grid.forEach(c => { this.lowest = Math.min(this.lowest, c[0].y); this.widest = Math.max(this.widest, Math.hypot(c[0].x, c[0].z)); });
    this.sketch.surface(columns, rows, !open, (i, j) => grid[i][j]);
    const across = j => grid.slice(0, open ? columns + 1 : columns).map(c => c[j]);
    this.sketch.line(across(0), .11, !open);
    this.sketch.line(across(rows), .11, !open);
    if (open) [grid[0], grid[columns]].forEach(side => this.sketch.line(side, .1));
  }

  // A line all around at height y (y can depend on the angle).
  ring(radius, y, thickness = .08, material) {
    const at = typeof y === 'function' ? y : () => y, points = [];
    for (let i = 0; i < 160; i++) {
      const angle = i / 160 * TAU;
      points.push(around(angle, at(angle), radius(at(angle), angle) + .03));
    }
    this.sketch.line(points, thickness, true, material);
  }

  // A line around the back only, for an open jacket.
  ringPart(radius, y, start, thickness = .08) {
    this.sketch.line(Array.from({ length: 80 }, (_, i) => { const a = mix(start, TAU - start, i / 79); return around(a, y, radius(y, a) + .03); }), thickness);
  }

  // A line along the cloth between two places, each given as [angle, height].
  seam(radius, from, to, thickness = .07, material) {
    const points = [];
    for (let k = 0; k <= 24; k++) {
      const angle = mix(from[0], to[0], k / 24), y = mix(from[1], to[1], k / 24);
      points.push(around(angle, y, radius(y, angle) + .03));
    }
    this.sketch.line(points, thickness, false, material);
  }

  // Lines that show the folds of a skirt, from the waist down and from the hem up.
  foldLines(radius, folds, waist, hem) {
    for (let k = 0; k < folds; k++) {
      const angle = (k + .5) / folds * TAU, part = [.62, .3, .45, .25][k % 4];
      const down = typeof hem === 'function' ? hem(angle) : hem;
      this.seam(radius, [angle, down], [angle, mix(down, waist, part)], .05);
      this.seam(radius, [angle, waist], [angle, mix(waist, down, [.12, .22, .16][k % 3])], .05);
    }
  }

  // The point on the cloth that is x to the side at height y, in front or at the back.
  spot(radius, x, y, back = false) {
    let lo = 0, hi = Math.PI / 2;
    for (let k = 0; k < 30; k++) {
      const a = (lo + hi) / 2, angle = back ? Math.PI - a : a;
      if (radius(y, angle) * Math.sin(a) < Math.abs(x)) lo = a; else hi = a;
    }
    const angle = (back ? Math.PI - lo : lo) * (x < 0 ? -1 : 1);
    return around(angle, y, radius(y, angle) + .03);
  }

  // A flat oval on the cloth in the colour of the dress form, so it looks like a hole. shape(turn) changes the outline.
  hole(radius, angle, y, wide, tall, shape = () => 1) {
    const place = (turn, part) => {
      const r = radius(y, angle), k = part * shape(turn);
      const a = angle + wide * k * Math.cos(turn) / r, h = y + tall * k * Math.sin(turn);
      return around(a, h, radius(h, a) + .06);
    };
    this.sketch.surface(40, 5, true, (i, j) => place(i / 40 * TAU, j / 5), this.sketch.form, null);
    this.sketch.line(Array.from({ length: 40 }, (_, i) => place(i / 40 * TAU, 1)), .09, true);
  }

  // A coloured strip on any place. at(s, h): s goes along the strip from 0 to 1, h is how far up in inches.
  strip(at, low, high, colour, closed = true) {
    const lowAt = typeof low === 'function' ? low : () => low, n = this.hemColumns || 220;
    const along = f => Array.from({ length: closed ? n : n + 1 }, (_, i) => at(i / n, f(i / n)));
    this.sketch.surface(n, 3, closed, (i, j) => at(i / n, mix(lowAt(i / n), high, j / 3)), this.sketch.plain(colour), null);
    this.sketch.line(along(lowAt), .07, closed);
    this.sketch.line(along(() => high), .05, closed);
  }

  /* ---------- Bodice: neckline, collar and sleeves together ---------- */

  // Draws everything from the hem up to the neck, with the chosen neckline and sleeves.
  bodice(cloth, hem, { neck, sleeve, rib = false, wrap = {}, sleeveRoom = 0 }) {
    const { sketch, body, H } = this;
    const style = NECKLINES[neck], edge = this.neckline(cloth, neck);
    this.edge = edge;
    this.neck = neck;
    this.wrap(cloth, hem, edge, { columns: 220, ...wrap });

    // Necklines that leave the shoulders free: the sleeves then start lower, on the arm.
    const cut = style.bare ? H * .765 : null;
    const arms = style.arms || [1, -1];
    if (sleeve !== 'Sleeveless') this.sleeves(cloth, SLEEVES[sleeve], { cut, arms: style.oneSided ? [1] : [1, -1], extra: sleeveRoom });
    else if (!style.bare || style.oneSided) this.armPlates(cloth, arms);

    if (style.finish) style.finish(this, cloth, edge);
    else if (rib) this.ring(cloth, a => edge(a) - .75, .06);
  }

  // The height of the top edge of a bodice, as a function of the angle.
  neckline(radius, name) {
    const { body, H } = this;
    const N = body.neckWidth, style = NECKLINES[name];
    if (style.edge) return angle => style.edge(angle, H);

    const half = (style.half || 1.55) * N, front = style.front, back = style.back || .825;
    const limit = Math.min(half, body.shoulder * .86);
    const top = body.shoulderHeight(limit);
    const round = p => 1 - Math.sqrt(1 - p * p);
    return angle => {
      const isBack = Math.cos(angle) < 0, low = (isBack ? back : front) * H;
      const line = isBack ? (style.backShape || round) : (style.shape || round);
      const wanted = y => {
        const x = radius(y, angle) * Math.sin(angle);
        if (style.oneSided) {   // a slanted line from under one arm to the other shoulder
          const p = (x + body.shoulder) / (body.shoulder + limit * .7);
          return p >= 1 ? Infinity : mix(.735 * H, body.shoulderHeight(limit * .7), Math.max(0, p));
        }
        const p = Math.abs(x) / (limit + .3);
        return p >= 1 ? Infinity : low + (top - low) * line(p);
      };
      // Goes up along the cloth until it meets the neckline.
      let y = (style.oneSided ? .725 * H : low - .01 * H);
      const step = .002 * H;
      while (y < .86 * H && y < wanted(y)) y += step;
      let a = y - step, b = y;
      for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (m < wanted(m)) a = m; else b = m; }
      return b;
    };
  }

  // A collar that lies on the cloth around the neck. width(angle) is how wide it is there.
  collar(cloth, edge, width, open = .1) {
    const columns = 120, angleAt = i => open + i / columns * (TAU - 2 * open);
    const inner = Array.from({ length: columns + 1 }, (_, i) => { const a = angleAt(i), y = edge(a); return around(a, y, cloth(y, a) + .15); });
    const outer = inner.map((p, i) => {
      // Sideways from the neckline, away from the neck
      const next = inner[Math.min(columns, i + 2)], last = inner[Math.max(0, i - 2)];
      const along = next.clone().sub(last).normalize(), up = new THREE.Vector3(p.x, 0, p.z).normalize();
      const away = along.cross(up).normalize();
      if (away.y > 0) away.negate();
      return p.clone().addScaledVector(away, width(angleAt(i)));
    });
    const place = (i, j) => {
      const i0 = Math.min(columns - 1, Math.floor(i)), part = i - i0;
      const p = inner[i0].clone().lerp(inner[i0 + 1], part).lerp(outer[i0].clone().lerp(outer[i0 + 1], part), j / 6), a = Math.atan2(p.x, p.z);
      const least = cloth(p.y, a) + .15 + .15 * j / 6;
      return Math.hypot(p.x, p.z) < least ? around(a, p.y, least) : p;
    };
    this.collarPlace = { place, columns, wide: Math.max(width(1), width(2)) };
    this.sketch.surface(columns, 6, false, place);
    const row = j => Array.from({ length: columns + 1 }, (_, i) => place(i, j));
    this.sketch.line(row(0), .08);
    this.sketch.line(row(6), .1);
    [0, columns].forEach(i => this.sketch.line(Array.from({ length: 7 }, (_, j) => place(i, j)), .1));
  }

  /* ---------- Sleeves ---------- */

  // The sleeves. width(t, arm) is the radius of the sleeve, where t goes from 0 (shoulder) to 1 (end).
  // cut: the sleeve starts below this height. arms: 1 is the wearer's left arm, -1 the right arm.
  sleeves(cloth, style, { cut = null, arms = [1, -1], extra = 0 } = {}) {
    const { length, wave = 0, waveFrom = .3, cuff = 0, rings = [] } = style;
    const width = t => style.width(t, this.body.armRadius + extra);
    let lean = style.lean || .2;
    const { body, H, sketch } = this;
    const r0 = width(0), long = length * H;
    // Wide outfits push the sleeves out, so the end of a sleeve never disappears inside the skirt.
    const isLong = length > .2, limit = isLong ? .7 : .45;
    const blocked = () => (isLong ? [.7, 1] : [1]).some(t => {
      const x = body.shoulder - r0 * .62 + Math.sin(lean) * t * long, y = .806 * H - r0 - Math.cos(lean) * t * long;
      return x - width(t) < cloth(y, Math.PI / 2) - .2;
    });
    while (lean < limit && blocked()) lean += .02;
    arms.forEach(side => {
      const start = new THREE.Vector3(side * (body.shoulder - r0 * .62), .806 * H - r0, -.2);
      const along = new THREE.Vector3(side * Math.sin(lean), -Math.cos(lean), .04).normalize();
      const out = new THREE.Vector3(side * Math.cos(lean), Math.sin(lean), 0);
      const place = (d, turn) => {
        const t = Math.max(0, d / long);
        let r = d < 0 ? r0 * Math.sqrt(Math.max(0, 1 - (d / r0) ** 2)) : width(t);
        if (wave) r *= 1 + wave * smooth(waveFrom, 1, t) * Math.cos(12 * turn);
        const p = start.clone().addScaledVector(along, d).addScaledVector(out, r * Math.cos(turn))
          .add(new THREE.Vector3(0, 0, r * Math.sin(turn)));
        if (cut && p.y > cut) p.y = cut;
        this.widest = Math.max(this.widest, Math.abs(p.x));
        return p;
      };
      const columns = 64, rows = 70;
      const at = j => { const v = j / rows; return v < .25 ? -r0 * Math.cos(v / .25 * Math.PI / 2) : (v - .25) / .75 * long; };
      sketch.surface(columns, rows, true, (i, j) => place(at(j), side * i / columns * TAU));

      const loop = d => Array.from({ length: columns }, (_, i) => place(d, i / columns * TAU));
      sketch.line(loop(long), .1, true);
      if (cuff) sketch.line(loop(long - cuff), .06, true);
      rings.forEach(t => sketch.line(loop(long * t), .07, true));
      // For a border: the place d inches down the sleeve, out inches away from it
      (this.sleeveEnds = this.sleeveEnds || []).push({ long, width: width(1), place: (d, turn, away = 0) => place(d, side * turn).addScaledVector(out, away * Math.cos(turn)).add(new THREE.Vector3(0, 0, away * Math.sin(side * turn))) });
      if (style.finish) style.finish(this, (t, turn) => {
        const p = place(t * long, turn);
        return p.addScaledVector(out, .07 * Math.cos(turn)).setZ(p.z + .07 * Math.sin(turn));
      }, width);
      if (cut) return;

      // The armhole: where the sleeve comes out of the bodice.
      const armhole = loop(0).map((_, i) => {
        const turn = i / columns * TAU;
        const inside = d => {
          const p = place(d, turn);
          return Math.hypot(p.x, p.z) < cloth(p.y, Math.atan2(p.x, p.z));
        };
        let d = Math.min(long * .8, .16 * H);
        while (d > -r0 && !inside(d)) d -= .12;
        return place(d + .06, turn);
      });
      sketch.line(armhole, .07, true);
    });
  }

  // For outfits without sleeves: the round arm plates of the dress form, with the armhole around them.
  armPlates(cloth, arms = [1, -1]) {
    const { body, H, sketch } = this;
    const tall = body.armRadius * 1.12, deep = body.armRadius * .86, middle = .797 * H - tall;
    arms.forEach(side => {
      // The place around the armhole; more makes the circle bigger.
      const place = (turn, more = 0, away = 0) => {
        const y = middle + (tall + more) * Math.sin(turn), z = (deep + more) * Math.cos(turn) - .2;
        let lo = .2, hi = Math.PI - .2;
        for (let k = 0; k < 30; k++) { const a = (lo + hi) / 2; if (cloth(y, a) * Math.cos(a) > z) lo = a; else hi = a; }
        return new THREE.Vector3(side * (cloth(y, lo) * Math.sin(lo) + .05 + away), y, z);
      };
      const edge = Array.from({ length: 48 }, (_, i) => place(i / 48 * TAU));
      (this.armholes = this.armholes || []).push({ place: (turn, h, out) => place(turn * -side, h, .08 + out), round: Math.PI * (tall + deep) });
      const center = new THREE.Vector3(side * (Math.max(...edge.map(p => Math.abs(p.x))) + .25), middle, -.2);
      sketch.surface(48, 6, true, (i, j) => {
        const t = j / 6, p = edge[side > 0 ? i : (48 - i) % 48].clone().lerp(center, t);
        p.x = side * mix(Math.abs(edge[side > 0 ? i : (48 - i) % 48].x), Math.abs(center.x), Math.sqrt(1 - (1 - t) ** 2));
        return p;
      }, sketch.form, null);
      sketch.line(edge, .1, true);
    });
  }

  // Thin straps over the shoulders, from the front edge to the back edge.
  straps(cloth, x, front, back, thick = .17) {
    const top = this.body.shoulderHeight(x);
    const lift = p => p.setZ(p.z + Math.sign(p.z) * .2);
    [1, -1].forEach(side => {
      const points = [];
      for (let k = 0; k <= 8; k++) points.push(lift(this.spot(cloth, side * x, mix(front, top - .15, k / 8))));
      points.push(new THREE.Vector3(side * x, top + .3, 0));
      for (let k = 8; k >= 0; k--) points.push(lift(this.spot(cloth, side * x, mix(back, top - .15, k / 8), true)));
      this.sketch.cord(points, thick);
    });
  }

  /* ---------- Trousers ---------- */

  // Both legs. half(y) is half the width of one leg below the hips, depth(y) is half its depth.
  trousers({ waist, crotch, hem, half, depth, room = .3, stitch }) {
    this.lowest = Math.min(this.lowest, hem);
    this.widest = Math.max(this.widest, half(hem) * 2);
    const { sketch, H } = this, hip = this.close(room), columns = 96, rows = 80;
    [1, -1].forEach(side => {
      const place = (i, y) => {
        const u = i / columns, p = new THREE.Vector3(0, y, 0);
        // Above the crotch: half of the body. The inner side lies flat in the middle.
        const angle = Math.min(1, u * 2) * Math.PI, r = hip(y, angle);
        const upper = u <= .5
          ? [r * Math.sin(angle), r * Math.cos(angle)]
          : [0, mix(-hip(y, Math.PI), hip(y, 0), (u - .5) * 2)];
        const part = smooth(crotch + .01 * H, Math.max(hem, crotch - .11 * H), y);
        if (part === 0) return p.set(side * upper[0], y, upper[1]);
        // Below the crotch: an oval tube for the leg.
        const a = half(y), b = depth(y);
        const lower = [a + .12 + a * Math.sin(u * TAU), b * Math.cos(u * TAU) - .3];
        return p.set(side * mix(upper[0], lower[0], part), y, mix(upper[1], lower[1], part));
      };
      sketch.surface(columns, rows, true, (i, j) => place(side > 0 ? i : (columns - i) % columns, mix(hem, waist, j / rows)));
      const loop = y => Array.from({ length: columns }, (_, i) => place(i, y));
      sketch.line(loop(hem), .1, true);
      sketch.line(loop(hem + .7), .05, true, stitch);
      this.leg = this.leg || {};
      this.leg[side] = place;
    });
    this.ring(hip, waist, .1);
  }

  /* ---------- Loose cloth over the shoulder ---------- */

  // A long piece of cloth between two edges. Each edge is a list of points, pushed out so it lies on the outfit.
  // Returns place(i, j) for borders: i from 0 to 110 along the cloth, j from 0 to 26 across it.
  drape(cloth, edgeA, edgeB, { lines = 3, room = .35 } = {}) {
    const a = new THREE.CatmullRomCurve3(edgeA, false, 'centripetal'), b = new THREE.CatmullRomCurve3(edgeB, false, 'centripetal');
    const rows = 26, columns = 110;
    const place = (i, j) => {
      const p = a.getPoint(clamp(i / columns, 0, 1)).lerp(b.getPoint(clamp(i / columns, 0, 1)), j / rows);
      const angle = Math.atan2(p.x, p.z), r = Math.hypot(p.x, p.z);
      const inside = Math.max(0, Math.sin(Math.PI * i / columns)) ** .3;   // no waves at the two ends
      const least = cloth(p.y, angle) + room + .12 * inside * Math.cos(j / rows * lines * TAU);
      if (r < least) p.copy(around(angle, p.y, least));
      return p;
    };
    this.sketch.surface(columns, rows, false, place);
    const along = j => Array.from({ length: columns + 1 }, (_, i) => place(i, j));
    [0, rows].forEach(j => this.sketch.line(along(j), .11));
    [0, columns].forEach(i => this.sketch.line(Array.from({ length: rows + 1 }, (_, j) => place(i, j)), .11));
    for (let k = 1; k <= lines; k++) this.sketch.line(along(Math.round(k / (lines + 1) * rows)), .05);
    return place;
  }

  bow(position, size, material) {
    const at = (x, y, z = 0) => position.clone().add(new THREE.Vector3(x * size, y * size, z * size));
    [1, -1].forEach(s => {
      this.sketch.cord([at(0, 0, .1), at(s * .7, .5, .25), at(s * 1.2, .1, .1), at(s * .7, -.25, .2)], .1 + size * .03, true, material);
      this.sketch.cord([at(0, 0, .1), at(s * .3, -.9, .15), at(s * .45, -1.9, .1)], .1 + size * .03, false, material);
    });
    this.sketch.button(at(0, 0, .15), .15 + size * .08, material);
  }

  /* ---------- Borders and laces ---------- */

  // A border along an edge. at(s, h, out) is the place s (0 to 1) along the edge, h inches above it and out inches away from the cloth.
  border(name, at, length, closed = true) {
    if (LACES[name]) { this.paintedBorder(LACES[name], at, length, closed); return; }
    const { sketch } = this, small = this.beadSize || 1;   // beads are smaller on narrow borders
    const beads = (points, size, ...look) => sketch.beads(points, size * small, ...look);
    const row = (gap, h) => { const n = Math.max(6, Math.round(length / gap)); return Array.from({ length: n }, (_, i) => at((i + .5) / n, typeof h === 'function' ? h(i) : h)); };
    const zigzag = (gap, low, high, material) => {
      const n = Math.round(length / gap) * 2;
      sketch.line(Array.from({ length: closed ? n : n + 1 }, (_, i) => at(i / n, i % 2 ? low : high)), .07, closed, material);
    };
    const band = (colour, high = 1.9, low = 0) => this.strip(at, low, high, colour, closed);
    const thinLine = colour => this.strip(at, 1.7, 1.95, colour, closed);
    ({
      'No Lace'() {},
      'Crochet'() { band('#f8efe0', 2.1); zigzag(1.3, .25, 1.8); zigzag(1.3, 1.8, .25); },
      'Floral'() {
        band('#fbe3e6', 2.6);
        const centers = Math.round(length / 2.9);
        const petals = [];
        for (let i = 0; i < centers; i++) for (let k = 0; k < 5; k++) petals.push(at((i + .5 + .2 * Math.sin(k / 5 * TAU)) / centers, 1.3 + .6 * Math.cos(k / 5 * TAU)));
        beads(petals, .32, '#c84f70', false);
        beads(Array.from({ length: centers }, (_, i) => at((i + .5) / centers, 1.3)), .3, GOLD, false);
      },
      'Scalloped'() {
        const n = Math.round(length / 2.4);
        band('#fff6ec', 1.6, s => .9 - 1.5 * Math.abs(Math.sin(Math.PI * n * s)));
        beads(Array.from({ length: n }, (_, i) => at((i + .5) / n, .35)), .2, '#b98a94', false);
      },
      'Sequin Border'() { band('#d9b9c4', 2.2); [.4, 1.1, 1.8].forEach((h, k) => beads(row(.75, h), .24, ['#ff9fc0', '#ffe9f2', '#c9a4ff'][k], false)); },
      'Pearl Trim'() { beads(row(.95, .5), .42, PEARL); beads(row(.7, 1.5), .22, PEARL); },
      'Gold Border'() { band(GOLD, 2.4); thinLine('#8a6512'); },
      'Silver Border'() { band(SILVER, 2.4); thinLine('#70757f'); },
      'Zari'() { band(GOLD, 3.4); const red = sketch.plain('#8b1838'); zigzag(1.6, .4, 3, red); zigzag(1.6, 3, .4, red); beads(row(1.6, 1.7), .22, '#fff3c4', false); },
      'Mirror Work'() { band('#8b1838', 2.8); beads(row(2.1, 1.4), .62, '#e8f3fb'); beads(row(1.05, .35), .16, GOLD, false); beads(row(1.05, 2.45), .16, GOLD, false); },
      'Tassels'() {
        band(GOLD, .8);
        const red = sketch.plain('#c84f70');
        const n = Math.round(length / 2);
        for (let i = 0; i < n; i++) sketch.line([at((i + .5) / n, .1), at((i + .5) / n, -.7), at((i + .5) / n, -1.6)], .2, false, red);
        beads(Array.from({ length: n }, (_, i) => at((i + .5) / n, -.1)), .27, GOLD);
      },
      'Beaded'() { ['#0f7c80', GOLD, '#c84f70'].forEach((colour, k) => beads(row(1.1, i => .5 + k * .75), .3, colour)); }
    })[name]();
  }

  // A border from laces.js
  paintedBorder({ high, low = 0, tile, draw, colour, open = false, soft = false, ruffle = 0, beads = [] }, at, length, closed) {
    const { sketch } = this, columns = this.hemColumns || clamp(Math.round(length * (ruffle ? 3 : 1.4)), 48, 420), waves = Math.round(length / 1.7);
    const place = (s, up) => at(s, mix(low, high, up), ruffle * (1 - up) * (.8 + .35 * Math.cos(s * waves * TAU)));
    sketch.ribbon(place, columns, ruffle ? 6 : 4, draw, Math.max(1, Math.round(length / tile)), soft);
    if (!open) [0, 1].forEach(up => sketch.line(Array.from({ length: closed ? columns : columns + 1 }, (_, i) => place(i / columns, up)), .055, closed));
    beads.forEach(({ gap, h, size, colour: ball, shift = 0, plain = false }) => {
      const n = Math.max(4, Math.round(length / gap));
      sketch.beads(Array.from({ length: n }, (_, i) => at((i + .25 + shift) / n, h, 0)), size * (this.beadSize || 1), ball, !plain && size > .2);
    });
  }

  // The border along the neckline. It lies on the cloth, or on the collar when there is one.
  neckBorder(name, cloth) {
    if (name === 'No Lace') return;
    const n = 200, size = .5, raise = { 'Turtleneck': .4, 'Folded Off-Shoulder': .6 }[this.neck] || .1;
    let at, points;
    if (this.collarPlace) {
      const { place, columns, wide } = this.collarPlace;
      points = Array.from({ length: n + 1 }, (_, i) => place(i / n * columns, 6));
      at = (s, h, out = 0) => { const i = s * columns, p = place(i, 6 - clamp(h * size / wide, 0, .8) * 6), a = Math.atan2(p.x, p.z); return around(a, p.y - .02, Math.hypot(p.x, p.z) + .1 + out); };
      this.border(name, at, this.lengthOf(points) / size, false);
      return;
    }
    // Points at equal distances along the neckline
    const rough = Array.from({ length: 721 }, (_, i) => { const a = i / 720 * TAU, y = this.edge(a); return around(a, y, cloth(y, a)); });
    const far = [0];
    for (let i = 1; i <= 720; i++) far.push(far[i - 1] + rough[i].distanceTo(rough[i - 1]));
    let k = 0;
    points = Array.from({ length: n }, (_, i) => { const want = far[720] * i / n; while (far[k + 1] < want) k++; return rough[k].clone().lerp(rough[k + 1], (want - far[k]) / (far[k + 1] - far[k] || 1)); });
    // "down" goes away from the neckline, along the cloth.
    const down = points.map((p, i) => {
      const along = points[(i + 3) % n].clone().sub(points[(i + n - 3) % n]).normalize(), a = Math.atan2(p.x, p.z);
      const slope = (cloth(p.y - .5, a) - cloth(p.y, a)) / .5, skin = around(a, -1, slope).normalize();
      const side = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), normal = side.clone().cross(skin).normalize();
      const d = along.cross(normal).normalize();
      if (d.dot(skin) < 0 && Math.abs(d.y) > .05) d.negate();
      return d;
    });
    for (let round = 0; round < 3; round++) down.splice(0, n, ...down.map((d, i) => d.clone().add(down[(i + 1) % n]).add(down[(i + n - 1) % n]).normalize()));
    at = (s, h, out = 0) => {
      const i = ((s % 1) + 1) % 1 * n, i0 = Math.floor(i) % n, i1 = (i0 + 1) % n, part = i - Math.floor(i);
      const p = points[i0].clone().lerp(points[i1], part).addScaledVector(down[i0].clone().lerp(down[i1], part), h * size + .05);
      const a = Math.atan2(p.x, p.z);
      return around(a, p.y, Math.max(cloth(p.y, a), Math.hypot(p.x, p.z) - .3) + raise + out);
    };
    // The upper side of the border is at the neckline.
    const top = LACES[name] ? LACES[name].high : 2.4;
    this.border(name, (s, h, out) => at(s, Math.max(0, top - h), out), far[720] / size);
  }

  lengthOf(points) { return points.slice(1).reduce((sum, p, i) => sum + p.distanceTo(points[i]), 0); }

  // The border at the end of both sleeves, or around the armholes when there are no sleeves.
  sleeveBorder(name) {
    if (name === 'No Lace') return;
    const size = .62;
    (this.sleeveEnds || []).forEach(({ place, long, width }) =>
      this.border(name, (s, h, out = 0) => place(long - h * size, s * TAU, .1 + out), TAU * width / size));
    (this.armholes || []).forEach(({ place, round }) =>
      this.border(name, (s, h, out = 0) => place(s * TAU, h * .4, out), round / .4));
  }

  // Draws borders with smaller beads.
  smaller(size, draw) { this.beadSize = size; draw(); this.beadSize = 1; }

  // The border of a round hem. A size below 1 makes it narrower, such as .5 for the edge of a blouse.
  hemBorder(name, cloth, hem, size = 1) {
    const hemAt = typeof hem === 'function' ? hem : () => hem;
    let length = 0;
    for (let i = 0; i < 40; i++) length += cloth(hemAt(i / 40 * TAU), i / 40 * TAU) * TAU / 40;
    this.smaller(size, () => this.border(name, (s, h, out = 0) => { const a = s * TAU, y = hemAt(a) + h * size; return around(a, y, cloth(Math.max(y, hemAt(a)), a) + .09 + out); }, length / size));
  }

  // Borders along both long sides and the two ends of a dupatta or pallu.
  drapeBorder(name, place) {
    if (name === 'No Lace') return;
    const wide = place(55, 0).distanceTo(place(55, 26)), high = LACES[name] ? LACES[name].high : 2.4;
    const size = Math.min(.7, .17 * wide / high);   // so the cloth between the two borders can still be seen
    const middle = Array.from({ length: 56 }, (_, i) => place(i * 2, 0)), length = this.lengthOf(middle) / size;
    this.smaller(size, () => [1, -1].forEach(side => this.border(name, (s, h, out = 0) => {
      const row = h * size * 26 / wide, p = place(s * 110, side > 0 ? row : 26 - row), a = Math.atan2(p.x, p.z);
      return around(a, p.y, Math.hypot(p.x, p.z) + .1 + out);
    }, length, false)));
  }

  /* ---------- Dupatta ---------- */

  dupatta(name, over, lace = 'No Lace') {
    const { body, H } = this, s = body.shoulder;
    const top = x => new THREE.Vector3(x, body.shoulderHeight(Math.min(Math.abs(x), s * .9)) + .5, 0);
    const front = (a, y) => around(a, y * H, 4), back = (a, y) => around(Math.PI - a, y * H, 4);
    const hang = (side, frontEnd, backEnd) => this.drape(over, [
      front(side * .55, frontEnd), front(side * .5, .45), front(side * .5, .64), front(side * .62, .76),
      top(side * s * .56), back(side * .62, .76), back(side * .5, .6), back(side * .5, .4), back(side * .5, backEnd)
    ], [
      front(side * 1.15, frontEnd), front(side * 1.15, .45), front(side * 1.15, .64), front(side * 1.12, .76),
      top(side * s * .97), back(side * 1.12, .76), back(side * 1.15, .6), back(side * 1.15, .4), back(side * 1.15, backEnd)
    ]);
    const pieces = {
      'No Dupatta': () => [],
      'One Shoulder': () => [hang(1, .2, .17)],
      'Both Shoulders': () => [hang(1, .3, .3), hang(-1, .3, .3)],
      'Front Loop': () => [this.drape(over, [
        back(1.0, .3), back(.95, .6), back(1.0, .765), top(s * .62), front(.55, .765), front(0, .70), front(-.55, .765), top(-s * .62), back(-1.0, .765), back(-.95, .6), back(-1.0, .3)
      ], [
        back(.45, .3), back(.45, .6), back(.75, .77), top(s * .95), front(1.0, .72), front(0, .60), front(-1.0, .72), top(-s * .95), back(-.75, .77), back(-.45, .6), back(-.45, .3)
      ])],
      'Across': () => [this.pallu(over, { end: .22 })],
      'Back Cape': () => [this.drape(over, [
        front(1.0, .74), top(s * .8), back(.9, .775), back(0, .80), back(-.9, .775), top(-s * .8), front(-1.0, .74)
      ], [
        front(1.35, .3), around(1.75, .22 * H, 4), back(.9, .17), back(0, .15), back(-.9, .17), around(-1.75, .22 * H, 4), front(-1.35, .3)
      ], { lines: 1, room: .8 })]
    }[name]();
    pieces.forEach(place => this.drapeBorder(lace, place));
  }

  // The end of a saree: from one hip across the chest, over the shoulder and down the back.
  pallu(over, { end = .2, wide = 1, start = .60 } = {}) {
    const { body, H } = this, s = body.shoulder;
    const up = x => body.shoulderHeight(Math.min(x, s * .9)) + .45;
    const inner = mix(.8, .42, wide), low = y => mix(y + .06, y, wide);
    return this.drape(over, [
      around(-1.9, start * H, 5), around(-1.1, (start + .035) * H, 5), around(-.35, .70 * H, 5), around(mix(.6, .25, wide), .765 * H, 4),
      new THREE.Vector3(s * inner, up(s * inner), 0),
      around(Math.PI - mix(.6, .35, wide), .765 * H, 4), around(Math.PI - mix(.6, .2, wide), .62 * H, 5), around(Math.PI - mix(.6, .15, wide), .42 * H, 5), around(Math.PI - mix(.6, .15, wide), end * H, 5)
    ], [
      around(-1.9, low(.47) * H, 5), around(-1.0, low(.50) * H, 5), around(.1, low(.56) * H, 5), around(.95, .70 * H, 5),
      new THREE.Vector3(s * .97, up(s * .97) + .1, 0),
      around(Math.PI - 1.05, .74 * H, 5), around(Math.PI - 1.0, .62 * H, 5), around(Math.PI - 1.0, .42 * H, 5), around(Math.PI - 1.0, end * H, 5)
    ], { lines: 5 });
  }

  /* ---------- Small details ---------- */

  // A column of buttons in front, from below the neckline to the given height.
  buttons(kind, cloth, low, count = 4) {
    if (kind === 'No Buttons') return;
    const high = this.edge(0) - .022 * this.H;
    for (let k = 0; k < count; k++) { const y = mix(high, low, k / (count - 1)); this.button(kind, around(0, y, cloth(y, 0) + .1)); }
  }

  button(kind, position) {
    const colour = { 'Pearl': PEARL, 'Gold': GOLD, 'Black': '#222222', 'Wooden': '#9a6a3c' }[kind];
    this.sketch.button(position, colour ? .36 : .28, colour ? this.sketch.plain(colour) : undefined);
  }

  // A pocket on the cloth. Each corner is [angle, height].
  outline(cloth, corners, thickness = .07, material, closed = false) {
    const points = [], all = closed ? [...corners, corners[0]] : corners;
    for (let k = 0; k < all.length - 1; k++) {
      for (let p = 0; p < 6; p++) {
        const a = mix(all[k][0], all[k + 1][0], p / 6), y = mix(all[k][1], all[k + 1][1], p / 6);
        points.push(around(a, y, cloth(y, a) + .04));
      }
    }
    const [a, y] = all[all.length - 1];
    points.push(around(a, y, cloth(y, a) + .04));
    this.sketch.line(points, thickness, false, material);
  }
}

/* ---------- The necklines ----------
   half: half the width at the shoulder, in neck widths. front, back: the lowest point, as a part of the height.
   shape(p): the curve from the middle (0) to the side (1), backShape(p) the same at the back. edge: used when the top goes straight around.
   bare: the shoulders are free. finish: straps, collars and other details. */

const flat = p => p > .97 ? 9 : .02 * p;

const NECKLINES = {
  'Round':        { half: 1.55, front: .795 },
  'Jewel':        { half: 1.25, front: .822, back: .834 },
  'Scoop':        { half: 1.9,  front: .762 },
  'U-Neck':       { half: 1.35, front: .745, shape: p => 1 - (1 - p ** 3) ** (1 / 3) },
  'V-Neck':       { half: 1.5,  front: .758, shape: p => p },
  'Deep V':       { half: 1.6,  front: .705, shape: p => p },
  'Square':       { half: 1.95, front: .765, back: .80, shape: flat },
  'Boat':         { half: 2.9,  front: .806, back: .812 },
  'Sweetheart':   { half: 1.95, front: .752, back: .79, shape: p => p > .97 ? 9 : .34 * Math.sin(Math.PI * Math.min(1, p * 1.05)) ** .8 + .1 * p },
  'Keyhole':      { half: 1.4, front: .812, finish(t, cloth) {
    t.hole(cloth, 0, .762 * t.H, 1.15, .036 * t.H, turn => 1 - .38 * Math.max(0, Math.sin(turn)));
    t.sketch.button(around(0, .802 * t.H, cloth(.802 * t.H, 0) + .1), .25);
  } },
  'High Collar':  { edge: (a, H) => .858 * H, finish: (t, cloth) => t.ring(cloth, .836 * t.H, .08) },
  'Turtleneck':   { edge: (a, H) => .87 * H, finish(t, cloth) {
    const { H } = t, fold = (y, a) => cloth(y, a) + .28;
    t.wrap(fold, .845 * H, .871 * H, { rows: 8 });
  } },
  'Mandarin':     { edge: (a, H) => (.855 - .02 * bell(sideOf(a), 0, .22)) * H, finish(t, cloth) {
    const { H } = t;
    t.ring(cloth, .834 * H, .09);
    t.seam(cloth, [0, .835 * H], [0, .765 * H], .08);
    [.82, .80, .78].forEach(y => t.sketch.button(around(0, y * H, cloth(y * H, 0) + .08), .22));
  } },
  'Shirt Collar': { half: 1.35, front: .795, shape: p => p, finish(t, cloth, edge) {
    t.collar(cloth, edge, a => 1.5 + 1.5 * bell(sideOf(a), .3, .35), .06);
    t.seam(cloth, [0, edge(0)], [0, .7 * t.H], .07);
  } },
  'Peter Pan Collar': { half: 1.35, front: .808, finish(t, cloth, edge) {
    t.collar(cloth, edge, a => 2.1 * Math.min(1, .25 + (sideOf(a) / .45) ** .6), .05);
  } },
  'Off-Shoulder': { bare: true, edge: (a, H) => (.768 - .008 * Math.cos(2 * a)) * H, finish(t, cloth, edge) {
    t.ring(cloth, a => edge(a) - 1.6, .08);
  } },
  'One-Shoulder': { bare: true, oneSided: true, arms: [1], front: .73, half: 2.2 },
  'Strappy':      { bare: true, edge: (a, H) => mix(.752, .735, smooth(1, 2, sideOf(a))) * H, finish(t, cloth, edge) {
    t.straps(cloth, t.body.neckWidth * 1.95, .75 * t.H, .738 * t.H);
    t.ring(cloth, a => edge(a) - .6, .05);
  } },
  'Cowl':         { bare: true, edge: (a, H) => (sideOf(a) < .72 ? mix(.733, .765, (sideOf(a) / .72) ** 1.3) : mix(.765, .73, smooth(.72, 1.9, sideOf(a)))) * H, finish(t, cloth, edge) {
    const { H, body, sketch } = t;
    t.straps(cloth, Math.min(body.neckWidth * 1.95, cloth(.765 * H, .72) * Math.sin(.72)), .762 * H, .735 * H);
    [.012, .028, .046].forEach((down, k) => sketch.line(Array.from({ length: 25 }, (_, i) => {
      const a = mix(-.62 + k * .04, .62 - k * .04, i / 24), y = edge(a) - down * H * (1 - (a / .66) ** 2);
      return around(a, y, cloth(y, a) + .04);
    }), .05));
  } },
  'Halter':       { bare: true, edge: (a, H) => mix(.828, .735, smooth(.25, 1.35, sideOf(a)) ** .7) * H, finish(t, cloth) {
    const { H } = t;
    t.wrap((y, a) => t.body.radius(y, a) + .32, .832 * H, .848 * H, { rows: 6 });
    t.seam(cloth, [-.28, .826 * H], [-.12, .74 * H], .05);
    t.seam(cloth, [.28, .826 * H], [.12, .74 * H], .05);
  } },

  // More round, square and pointed ones
  'Deep Round':       { half: 1.75, front: .735 },
  'Wide Round':       { half: 2.45, front: .782 },
  'Oval':             { half: 1.15, front: .765 },
  'Deep U':           { half: 1.45, front: .705, shape: p => 1 - (1 - p ** 4) ** (1 / 4) },
  'Wide V':           { half: 2.5,  front: .752, shape: p => p },
  'Plunge V':         { half: 1.75, front: .675, shape: p => p },
  'Curved V':         { half: 1.6,  front: .738, shape: p => p ** 1.7 },
  'Tulip':            { half: 1.7,  front: .728, shape: p => p ** .6 },
  'Deep Square':      { half: 1.9,  front: .73,  back: .80, shape: flat },
  'Wide Square':      { half: 2.6,  front: .775, back: .805, shape: flat },
  'Narrow Square':    { half: 1.35, front: .745, back: .82, shape: flat },
  'Trapeze':          { half: 2.3,  front: .752, shape: p => Math.max(.02, (p - .55) / .45) },
  'Glass':            { half: 1.6,  front: .725, shape: p => Math.max(.02, (p - .5) / .5) },
  'Pentagon':         { half: 1.7,  front: .728, back: .80, shape: p => p > .97 ? 9 : .36 * p },
  'Deep Sweetheart':  { half: 2.05, front: .72,  back: .78, shape: p => p > .97 ? 9 : .34 * Math.sin(Math.PI * Math.min(1, p * 1.05)) ** .8 + .1 * p },
  'Queen Anne':       { half: 1.4,  front: .748, back: .838, shape: p => p > .95 ? 9 : .3 * Math.sin(Math.PI * Math.min(1, p * 1.05)) ** .8 + .16 * p },
  'Scalloped Neck':   { half: 1.8,  front: .75,  shape: p => 1 - Math.sqrt(1 - p * p) + .13 * Math.abs(Math.sin(p * Math.PI * 3.5)) },
  'Zigzag Neck':      { half: 1.8,  front: .75,  shape: p => 1 - Math.sqrt(1 - p * p) + .16 * Math.abs(((p * 5) % 2) - 1) },
  'Notch':            { half: 1.6,  front: .74,  shape: p => p < .16 ? p / .16 * .55 : .55 + .45 * (1 - Math.sqrt(1 - p * p)) },
  'Kurta Slit':       { half: 1.4,  front: .71,  shape: p => p < .13 ? p / .13 * .8 : .8 + .2 * (1 - Math.sqrt(1 - p * p)) },
  'Leaf Neck':        { half: 1.75, front: .715, shape: p => p < .5 ? 1.1 * p ** 1.6 : .363 + .637 * ((p - .5) / .5) ** .8 },
  'Lotus Neck':       { half: 1.9,  front: .735, shape: p => p > .97 ? 9 : .5 * p + .2 * Math.abs(Math.sin(p * Math.PI * 2)) },

  // The back is the special part
  'Deep Back':        { half: 1.7, front: .80, back: .70 },
  'V Back':           { half: 1.7, front: .80, back: .68, backShape: p => p },
  'Square Back':      { half: 1.9, front: .795, back: .71, backShape: flat },
  'Keyhole Back':     { half: 1.4, front: .80, finish(t, cloth) {
    t.hole(cloth, Math.PI, .765 * t.H, 1.7, .042 * t.H);
    t.bow(around(Math.PI, .812 * t.H, cloth(.812 * t.H, Math.PI) + .2), 1);
  } },
  'Tie Back':         { half: 1.8, front: .79, back: .69, finish(t, cloth) {
    const { H } = t, y = .775 * H, left = t.spot(cloth, 2.6, y, true), right = t.spot(cloth, -2.6, y, true);
    t.sketch.cord([left, around(Math.PI, y - .2, cloth(y, Math.PI) + .25), right], .13);
    t.bow(around(Math.PI, y - .2, cloth(y, Math.PI) + .35), 1.3);
  } },

  // Holes, laces and buttons
  'Teardrop':         { half: 1.4, front: .815, finish(t, cloth) {
    t.hole(cloth, 0, .752 * t.H, 1.5, .048 * t.H, turn => 1 - .55 * Math.max(0, Math.sin(turn)) ** .7);
    t.sketch.button(around(0, .806 * t.H, cloth(.806 * t.H, 0) + .1), .25);
  } },
  'Double Keyhole':   { half: 1.4, front: .812, finish(t, cloth) { [-.4, .4].forEach(a => t.hole(cloth, a, .768 * t.H, .95, .026 * t.H)); } },
  'Lace-Up':          { half: 1.5, front: .725, shape: p => p, finish(t, cloth, edge) {
    const at = a => { const y = edge(a); return around(a, y, cloth(y, a) + .12); };
    for (let k = 0; k < 4; k++) [-1, 1].forEach(s => t.sketch.cord([at(s * (.07 + k * .055)), around(0, (edge(.07 + k * .055) + edge(.125 + k * .055)) / 2, cloth(.76 * t.H, 0) + .15), at(-s * (.125 + k * .055))], .09));
  } },
  'Tie Neck':         { half: 1.4, front: .80, finish(t, cloth, edge) { const y = edge(0) - .3; t.bow(around(0, y, cloth(y, 0) + .3), 1.8); } },
  'Henley':           { half: 1.5, front: .80, finish(t, cloth, edge) {
    const { H } = t, high = edge(0), low = .725 * H;
    t.outline(cloth, [[-.13, high], [-.13, low], [.13, low], [.13, high]], .07);
    [.2, .5, .8].forEach(p => t.sketch.button(around(0, mix(high, low, p), cloth(mix(high, low, p), 0) + .06), .22));
    t.ring(cloth, a => edge(a) - .75, .06);
  } },
  'Polo':             { half: 1.35, front: .802, shape: p => p, finish(t, cloth, edge) {
    t.collar(cloth, edge, a => 1.3 + .5 * bell(sideOf(a), .3, .35), .08);
    const { H } = t, high = edge(0), low = .73 * H;
    t.outline(cloth, [[-.12, high], [-.12, low], [.12, low], [.12, high]], .07);
    [.3, .7].forEach(p => t.sketch.button(around(0, mix(high, low, p), cloth(mix(high, low, p), 0) + .06), .22));
  } },
  'Zip Neck':         { edge: (a, H) => .858 * H, finish(t, cloth) {
    const { H } = t, metal = t.sketch.plain(SILVER);
    t.ring(cloth, .834 * H, .08);
    t.seam(cloth, [0, .856 * H], [0, .755 * H], .16, metal);
    t.sketch.button(around(0, .75 * H, cloth(.75 * H, 0) + .1), .3, metal);
  } },
  'Funnel':           { edge: (a, H) => .84 * H, finish: (t, cloth) => t.ring(cloth, .825 * t.H, .08) },
  'Wide Collar':      { half: 1.6, front: .775, shape: p => p, finish(t, cloth, edge) { t.collar(cloth, edge, a => 2.6 + .9 * bell(sideOf(a), .5, .4), .06); } },
  'Sailor Collar':    { half: 1.5, front: .752, shape: p => p, finish(t, cloth, edge) {
    t.collar(cloth, edge, a => 1.2 + 2.6 * smooth(.3, 1.4, sideOf(a)), .05);
    const y = edge(0) - .2; t.bow(around(0, y, cloth(y, 0) + .3), 1.7);
  } },
  'Ruffled Neck':     { half: 1.5, front: .795, finish(t, cloth, edge) { t.collar(cloth, edge, a => 1.5 + .45 * Math.cos(a * 26), .03); } },

  // Free shoulders
  'Straight Strapless': { bare: true, edge: (a, H) => mix(.757, .738, smooth(.8, 2, sideOf(a))) * H, finish: (t, cloth, edge) => t.ring(cloth, a => edge(a) - .8, .06) },
  'Heart Strapless':  { bare: true, edge: (a, H) => { const s = sideOf(a); return (s < .75 ? .738 + .028 * Math.sin(Math.PI * Math.min(1, s / .75)) ** .7 : mix(.738, .73, smooth(.75, 1.9, s))) * H; } },
  'Wide Straps':      { bare: true, edge: (a, H) => mix(.752, .735, smooth(1, 2, sideOf(a))) * H, finish(t, cloth) { [1.7, 2, 2.3].forEach(x => t.straps(cloth, t.body.neckWidth * x, .75 * t.H, .738 * t.H, .32)); } },
  'Double Straps':    { bare: true, edge: (a, H) => mix(.752, .735, smooth(1, 2, sideOf(a))) * H, finish(t, cloth) { [1.55, 2.35].forEach(x => t.straps(cloth, t.body.neckWidth * x, .75 * t.H, .738 * t.H, .12)); } },
  'Tie Halter':       { bare: true, edge: (a, H) => mix(.80, .735, smooth(.12, 1.3, sideOf(a)) ** .6) * H, finish(t, cloth) {
    const { H, body } = t;
    [-1, 1].forEach(s => t.sketch.cord([around(s * .1, .80 * H, cloth(.80 * H, 0) + .15), around(s * .8, .828 * H, body.radius(.828 * H, .8) + .3), around(s * 1.9, .838 * H, body.radius(.838 * H, 1.9) + .25), around(Math.PI, .836 * H, body.radius(.836 * H, Math.PI) + .25)], .16));
    t.bow(around(Math.PI, .836 * H, body.radius(.836 * H, Math.PI) + .4), 1.5);
  } },
  'Folded Off-Shoulder': { bare: true, edge: (a, H) => (.77 - .008 * Math.cos(2 * a)) * H, finish(t, cloth) {
    const { H } = t, y = .735 * H;
    t.wrap((h, a) => cloth(h, a) + .75 * clamp((.77 * H - h) / (.035 * H), 0, 1), y, .77 * H, { rows: 8 });
  } }
};

/* ---------- The sleeves ----------
   length: as a part of the full height. width(t, arm): the radius from the shoulder (t = 0) to the end (t = 1).
   arm is the radius of the armhole. wave makes the end wavy. rings are lines around the sleeve. */

const hill = (t, from, to, power = .8) => Math.sin(Math.PI * clamp((t - from) / (to - from), 0, 1)) ** power;

const SLEEVES = {
  'Cap':           { length: .05, lean: .5, width: (t, arm) => arm + .3 + .35 * t },
  'Short':         { length: .11, lean: .3, cuff: .7, width: (t, arm) => arm + .3 + .2 * t },
  'Roll-Up':       { length: .14, lean: .3, rings: [.74, .87], width: (t, arm) => arm + .3 + (t > .74 ? .4 : 0) },
  'Elbow':         { length: .175, lean: .25, cuff: .7, width: (t, arm) => mix(arm + .25, arm * .95, t) },
  'Three-Quarter': { length: .25, cuff: .8, width: (t, arm) => mix(arm + .25, 1.75, t ** .8) },
  'Full':          { length: .32, cuff: .8, width: (t, arm) => mix(arm + .25, 1.6, t ** .8) },
  'Puff':          { length: .15, lean: .3, wave: .07, waveFrom: .82, rings: [.82], width: (t, arm) => t < .82 ? arm + .35 + 1.5 * hill(t, 0, .82) : arm + .35 + (t - .82) * 3.5 },
  'Balloon':       { length: .25, rings: [.9], width: (t, arm) => t < .9 ? mix(arm + .3, 1.7, t) + 2.3 * hill(t, 0, .9) : 1.75 },
  'Bishop':        { length: .32, rings: [.9], width: (t, arm) => t < .9 ? mix(arm + .3, 1.5, t) + 1.9 * hill(t, .3, .9) : 1.55 },
  'Bell':          { length: .3, cuff: .6, width: (t, arm) => mix(arm + .25, arm * .85, Math.min(1, t / .5)) + 2.6 * smooth(.45, 1, t) },
  'Trumpet':       { length: .25, rings: [.68], wave: .06, waveFrom: .68, width: (t, arm) => mix(arm + .25, arm * .85, Math.min(1, t / .68)) + 2.2 * clamp((t - .68) / .32, 0, 1) },
  'Lantern':       { length: .3, rings: [.72], width: (t, arm) => t < .4 ? mix(arm + .25, arm * .9, t / .4) : t < .72 ? mix(arm * .9, arm * .9 + 2, (t - .4) / .32) : mix(arm * .9 + 2, 1.6, (t - .72) / .28) },
  'Juliet':        { length: .32, rings: [.34], cuff: .8, width: (t, arm) => t < .34 ? arm + .2 + 1.6 * hill(t, 0, .4) : mix(arm * .95 + .2, 1.55, (t - .34) / .66) },
  'Leg-of-Mutton': { length: .32, cuff: .8, width: (t, arm) => mix(arm + .3, 1.55, Math.min(1, t / .7)) + 2.1 * hill(t, -.12, .72, 1.2) },
  'Flutter':       { length: .1, lean: .35, wave: .12, waveFrom: .1, width: (t, arm) => arm + .25 + 1.7 * t ** 1.2 },
  'Butterfly':     { length: .17, lean: .35, wave: .08, waveFrom: .2, width: (t, arm) => arm + .25 + 3.4 * t },
  'Ruffle':        { length: .17, lean: .3, wave: .06, waveFrom: 0, rings: [.33, .66], width: (t, arm) => arm + .1 + .95 * ((t * 3) % 1 || (t ? 1 : 0)) },
  'Cold Shoulder': { length: .175, lean: .28, cuff: .7, width: (t, arm) => arm + .3, finish: (t, on) => sleeveHole(t, on, .1, .27, .62) },
  'Slit':          { length: .32, cuff: .8, width: (t, arm) => mix(arm + .3, 2.3, t), finish: (t, on) => sleeveHole(t, on, .5, .36, .3) },

  // Puffs
  'Mini Puff':       { length: .085, lean: .4, rings: [.8], width: (t, arm) => t < .8 ? arm + .3 + 1.2 * hill(t, 0, .8) : arm + .3 },
  'Long Puff':       { length: .32, cuff: .8, rings: [.4], width: (t, arm) => t < .4 ? arm + .3 + 1.9 * hill(t, 0, .42) : mix(arm * .95 + .3, 1.6, (t - .4) / .6) },
  'Double Puff':     { length: .22, lean: .28, rings: [.48, .96], width: (t, arm) => arm * mix(1, .85, t) + .2 + 1.4 * Math.abs(Math.sin(Math.PI * Math.min(t, .96) / .48)) ** .8 },
  'Triple Puff':     { length: .32, rings: [.32, .64, .96], width: (t, arm) => mix(arm + .2, 1.6, t) + 1.35 * Math.abs(Math.sin(Math.PI * Math.min(t, .96) / .32)) ** .8 },
  'Elbow Puff':      { length: .19, lean: .28, rings: [.9], width: (t, arm) => t < .9 ? arm + .3 + 1.9 * hill(t, .2, .95) : arm * .92 + .2 },
  'Wrist Puff':      { length: .32, rings: [.62, .95], width: (t, arm) => t < .62 ? mix(arm + .25, 1.8, t / .62) : 1.7 + 1.7 * hill(t, .62, .95) },
  'Cocoon':          { length: .27, cuff: .6, width: (t, arm) => mix(arm + .3, 1.8, t) + 1.7 * hill(t, .05, 1, 1.2) },

  // Bells and frills
  'Short Bell':      { length: .13, lean: .32, cuff: .5, width: (t, arm) => arm + .25 + 1.7 * t ** 1.4 },
  'Elbow Bell':      { length: .2, lean: .28, cuff: .5, width: (t, arm) => arm * .95 + .25 + 2.3 * smooth(.35, 1, t) },
  'Angel':           { length: .32, cuff: .5, width: (t, arm) => arm + .25 + 3.6 * t ** 1.7 },
  'Layered Bell':    { length: .3, rings: [.5, .75], width: (t, arm) => t < .5 ? mix(arm + .25, arm * .9, t * 2) : arm * .9 + .4 + 2 * ((t - .5) / .25 % 1 || 1) * (t > .75 ? 1.25 : 1) },
  'Ruffle Cuff':     { length: .32, rings: [.84], wave: .14, waveFrom: .84, width: (t, arm) => t < .84 ? mix(arm + .25, 1.6, t / .84) : 1.6 + 1.7 * (t - .84) / .16 },
  'Elbow Ruffle':    { length: .21, lean: .28, rings: [.72], wave: .12, waveFrom: .72, width: (t, arm) => t < .72 ? arm + .2 - .2 * t : arm + .05 + 2 * (t - .72) / .28 },
  'Triple Ruffle':   { length: .3, wave: .06, waveFrom: 0, rings: [.25, .5, .75], width: (t, arm) => mix(arm, arm * .8, t) + 1.15 * ((t * 4) % 1 || (t ? 1 : 0)) },
  'Cape':            { length: .2, lean: .42, width: (t, arm) => arm + .3 + 2.7 * t ** .8 },
  'Handkerchief':    { length: .16, lean: .35, wave: .22, waveFrom: .15, width: (t, arm) => arm + .25 + 2.4 * t },

  // Straight and narrow ones
  'Tight Full':      { length: .33, width: (t, arm) => mix(arm + .15, 1.3, t ** .7) },
  'Short Fitted':    { length: .1, lean: .26, cuff: .5, width: (t, arm) => arm + .12 },
  'Shirt Cuff':      { length: .32, rings: [.86], width: (t, arm) => t < .86 ? mix(arm + .35, 2.1, t) : 1.65, finish: (t, on) => [.89, .96].forEach(p => t.sketch.button(on(p, .9), .2)) },
  'Wide Cuff':       { length: .28, rings: [.72], width: (t, arm) => t < .72 ? mix(arm + .25, 1.8, t / .72) : 2.25 },
  'Wide Full':       { length: .31, cuff: .8, width: (t, arm) => arm + .4 + .5 * t },
  'Kimono':          { length: .25, lean: .38, cuff: 1.1, width: (t, arm) => arm + .5 + 1.5 * t },
  'Short Kimono':    { length: .13, lean: .4, cuff: .8, width: (t, arm) => arm + .5 + 1.1 * t },
  'Raglan Stripe':   { length: .25, lean: .24, rings: [.3, .36, .85, .91], width: (t, arm) => mix(arm + .25, arm * .75, t) },
  'Churidar':        { length: .34, rings: [.72, .77, .82, .87, .92], width: (t, arm) => t < .7 ? mix(arm + .2, 1.45, t / .7) : 1.45 + .22 * Math.abs(Math.sin(Math.PI * (t - .72) / .05)) },
  'Pleated':         { length: .17, lean: .3, wave: .07, waveFrom: .02, cuff: .6, width: (t, arm) => arm + .3 + .8 * t, finish: (t, on) => { for (let k = 0; k < 12; k++) t.sketch.line([on(.08, (k + .5) / 12 * TAU), on(.5, (k + .5) / 12 * TAU), on(1, (k + .5) / 12 * TAU)], .05); } },

  // Holes, bows and beads
  'Petal':           { length: .11, lean: .33, width: (t, arm) => arm + .3 + .5 * t, finish: (t, on) => [[.2, 1.7], [1.1, -.6]].forEach(([a, b]) => t.sketch.line(Array.from({ length: 12 }, (_, k) => on(mix(.05, 1, (k / 11) ** 1.6), mix(a, b, k / 11))), .08)) },
  'Long Petal':      { length: .22, lean: .28, width: (t, arm) => arm + .3 + .9 * t, finish: (t, on) => [[.2, 1.7], [1.1, -.6]].forEach(([a, b]) => t.sketch.line(Array.from({ length: 12 }, (_, k) => on(mix(.05, 1, (k / 11) ** 1.6), mix(a, b, k / 11))), .08)) },
  'Long Cold Shoulder': { length: .32, cuff: .8, width: (t, arm) => mix(arm + .3, 1.7, t), finish: (t, on) => sleeveHole(t, on, .14, .13, .65) },
  'Two Cut-Outs':    { length: .32, cuff: .8, width: (t, arm) => mix(arm + .3, 1.8, t), finish: (t, on) => [.2, .55].forEach(p => sleeveHole(t, on, p, .1, .6)) },
  'Bow Sleeve':      { length: .13, lean: .3, cuff: .6, width: (t, arm) => arm + .35 + .5 * hill(t, 0, 1), finish: (t, on) => t.bow(on(.85, .8), 1.2) },
  'Tie Elbow':       { length: .24, lean: .26, rings: [.6], wave: .08, waveFrom: .6, width: (t, arm) => t < .6 ? arm + .3 + .7 * hill(t, 0, .62) : arm * .92 + .3 + 1.5 * (t - .6) / .4, finish: (t, on) => t.bow(on(.6, .8), 1.2) },
  'Pearl Cuff':      { length: .32, width: (t, arm) => mix(arm + .25, 1.65, t ** .8), finish: (t, on) => [.93, .97].forEach(p => t.sketch.beads(Array.from({ length: 14 }, (_, k) => on(p, k / 14 * TAU)), .24, PEARL)) },
  'Gathered':        { length: .19, lean: .3, wave: .05, waveFrom: 0, width: (t, arm) => arm + .5 + .3 * Math.abs(Math.sin(t * Math.PI * 5)), finish: (t, on) => t.sketch.line([on(.02, .1), on(.5, .1), on(1, .1)], .1) }
};

// A long hole on the outer side of a sleeve, in the colour of the dress form.
function sleeveHole(t, on, middle, long, wide) {
  const place = (turn, part) => on(middle + long * part * Math.cos(turn), .55 + wide * part * Math.sin(turn));
  t.sketch.surface(36, 8, true, (i, j) => place(i / 36 * TAU, j / 8), t.sketch.form, null);
  t.sketch.line(Array.from({ length: 36 }, (_, i) => place(i / 36 * TAU, 1)), .09, true);
}
