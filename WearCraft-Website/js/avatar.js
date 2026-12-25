/* The 3D dress form: the headless stand that designers use, shaped by the user's sizes.
   All lengths are in inches and y = 0 is the floor. The front of the form looks towards +z.
   This file makes the form and the drawing tools. The outfits themselves are in garments.js. */

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const smooth = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t); };
const bell = (v, middle, width) => Math.exp(-(((v - middle) / width) ** 2));

// Turns an angle around the body, a height and a distance from the middle into a 3D point.
// Angle 0 is the front, a quarter turn is the wearer's left side, half a turn is the back.
const around = (angle, y, r) => new THREE.Vector3(r * Math.sin(angle), y, r * Math.cos(angle));

/* ---------- Body shape ---------- */

// Smooth curve through the given [position, value] points, without overshooting.
function smoothCurve(points) {
  const n = points.length;
  const slope = i => (points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]);
  const m = points.map((_, i) => {
    if (i === 0) return slope(0);
    if (i === n - 1) return slope(n - 2);
    const a = slope(i - 1), b = slope(i);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  return x => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n - 1][0]) return points[n - 1][1];
    let i = 0;
    while (x > points[i + 1][0]) i++;
    const h = points[i + 1][0] - points[i][0], t = (x - points[i][0]) / h, u = 1 - t;
    return points[i][1] * (1 + 2 * t) * u * u + m[i] * h * t * u * u
      + points[i + 1][1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * u;
  };
}

// Length around an oval with half-width a and half-depth b (Ramanujan's formula).
const ovalLength = (a, b) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

// Makes the body from the four sizes. body.radius(y, angle) is the distance from the middle to the skin.
function makeBody({ bust, waist, hips, height }) {
  const H = height;
  const oval = (length, flatness) => { const a = length / ovalLength(1, flatness); return [a, a * flatness]; };
  const bustOval = oval(bust, .74);
  const neck = oval(12.6 + .1 * (bust - 32), .95);
  const shoulder = Math.max(.053 * H + .09 * bust, bustOval[0] * 1.02);

  // Height as a part of the full height, then half-width and half-depth.
  const rings = [
    [.460, ...oval(hips * .94, .80)],
    [.515, ...oval(hips, .78)],
    [.575, ...oval(mix(waist, hips, .62), .76)],
    [.625, ...oval(waist, .74)],
    [.680, ...oval(mix(waist, bust, .55), .74)],
    [.722, ...bustOval],
    [.765, mix(bustOval[0], shoulder, .7), bustOval[1] * .92],
    [.795, shoulder * .97, bustOval[1] * .76],
    [.811, shoulder * .84, bustOval[1] * .62],
    [.824, shoulder * .60, mix(bustOval[1] * .5, neck[1] * 1.2, .6)],
    [.838, neck[0] * 1.16, neck[1] * 1.12],
    [.852, neck[0], neck[1]],
    [.885, neck[0] * .97, neck[1] * .97]
  ];
  const halfWidth = smoothCurve(rings.map(r => [r[0] * H, r[1]]));
  const halfDepth = smoothCurve(rings.map(r => [r[0] * H, r[2]]));

  const rawRadius = (y, angle) => {
    const a = halfWidth(y), b = halfDepth(y);
    const ring = a * b / Math.hypot(b * Math.sin(angle), a * Math.cos(angle));
    const side = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));   // 0 front, PI back
    const chest = .034 * bust * bell(y, .722 * H, .034 * H) * bell(side, .52, .42);
    const seat = .02 * hips * bell(y, .52 * H, .04 * H) * bell(side, Math.PI - .5, .5);
    return ring + chest + seat;
  };

  // The curves above add a little length, so each ring is scaled until its length is exactly right.
  const fix = [];
  for (let i = 0; i <= 90; i++) {
    const y = mix(.46, .885, i / 90) * H;
    let length = 0, last = around(0, 0, rawRadius(y, 0));
    for (let k = 1; k <= 72; k++) {
      const next = around(k / 72 * TAU, 0, rawRadius(y, k / 72 * TAU));
      length += next.distanceTo(last);
      last = next;
    }
    fix.push(ovalLength(halfWidth(y), halfDepth(y)) / length);
  }
  const fixAt = y => {
    const p = clamp((y / H - .46) / (.885 - .46), 0, 1) * 90, i = Math.min(89, Math.floor(p));
    return mix(fix[i], fix[i + 1], p - i);
  };

  return {
    H, bust, waist, hips, shoulder,
    neckWidth: neck[0],
    armRadius: .9 + .036 * bust,
    radius: (y, angle) => rawRadius(y, angle) * fixAt(y),
    // Height of the top of the shoulder at the given distance from the middle.
    shoulderHeight(x) {
      let lo = .795 * H, hi = .852 * H;
      for (let i = 0; i < 30; i++) {
        const y = (lo + hi) / 2;
        if (halfWidth(y) * fixAt(y) > x) lo = y; else hi = y;
      }
      return lo;
    }
  };
}

/* ---------- Drawing tools ---------- */

class Sketch {
  constructor() {
    this.group = new THREE.Group();
    this.kept = [];
    this.pixels = new THREE.Vector2(1, 1);
    this.use(makeCloth({}));
    this.form = new THREE.MeshLambertMaterial({ color: '#f1e4d6', side: THREE.DoubleSide });
    this.stand = new THREE.MeshLambertMaterial({ color: '#3a3032' });
    this.clothEdge = this.edgeMaterial('#111111', 2.4);
    this.formEdge = this.edgeMaterial('#8f7a6c', 1.1);
  }

  // From now on, everything is made from this cloth.
  use(cloth) {
    this.cloth = this.keep(cloth);
    this.ink = this.keep(new THREE.MeshBasicMaterial({ color: cloth.lineColour }));
  }

  // Remembers a material, so that it can be removed from the memory later.
  keep(material) {
    this.kept.push(material);
    return material;
  }

  plain(colour) {
    return this.keep(new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide }));
  }

  // Draws only the outer edge: the same shape, a few pixels bigger, seen from behind.
  edgeMaterial(color, width) {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { color: { value: new THREE.Color(color) }, width: { value: width }, pixels: { value: this.pixels } },
      vertexShader: `
        uniform float width; uniform vec2 pixels;
        void main() {
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          vec2 n = (projectionMatrix * vec4(normalMatrix * normal, 0.0)).xy * pixels;
          float size = length(n);
          if (size > 0.0001) p.xy += n / size * width * 2.0 / pixels * p.w;
          p.z += 0.00018 * p.w;
          gl_Position = p;
        }`,
      fragmentShader: 'uniform vec3 color; void main() { gl_FragColor = vec4(color, 1.0); }'
    });
  }

  // A surface from point(i, j). When closed, the last column joins the first one.
  surface(columns, rows, closed, point, material = this.cloth, edge = this.clothEdge) {
    const positions = [], index = [];
    const count = closed ? columns : columns + 1;
    for (let i = 0; i < count; i++) {
      for (let j = 0; j <= rows; j++) positions.push(...point(i, j).toArray());
    }
    for (let i = 0; i < columns; i++) {
      for (let j = 0; j < rows; j++) {
        const a = i * (rows + 1) + j, b = ((i + 1) % count) * (rows + 1) + j;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    this.group.add(new THREE.Mesh(geometry, material));
    if (edge) this.group.add(new THREE.Mesh(geometry, edge));
  }

  // A black line through the points.
  line(points, thickness = .09, closed = false, material = this.ink) {
    const curve = new THREE.CatmullRomCurve3(points, closed);
    this.group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 2, thickness, 6, closed), material));
  }

  // A thin cloth string, for straps and bows.
  cord(points, thickness = .2, closed = false, material = this.cloth) {
    const curve = new THREE.CatmullRomCurve3(points, closed);
    const geometry = new THREE.TubeGeometry(curve, points.length * 4, thickness, 8, closed);
    this.group.add(new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, this.clothEdge));
  }

  button(position, size = .32, material = this.cloth) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 10), material);
    const edge = new THREE.Mesh(ball.geometry, this.clothEdge);
    ball.position.copy(position);
    ball.position.z += Math.sign(position.z) * .15;
    edge.position.copy(ball.position);
    this.group.add(ball, edge);
  }

  // Many small balls, for pearls, sequins and stones.
  beads(points, size, colour, edge = true) {
    if (!points.length) return;
    const shine = this.keep(new THREE.MeshPhongMaterial({ color: colour, emissive: new THREE.Color(colour).multiplyScalar(.2), specular: '#777777', shininess: 40 }));
    const place = new THREE.Matrix4();
    const add = (radius, material) => {
      const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 8, 6), material, points.length);
      points.forEach((p, i) => mesh.setMatrixAt(i, place.makeTranslation(p.x, p.y, p.z)));
      this.group.add(mesh);
    };
    add(size, shine);
    if (edge) add(size + .07, this.keep(new THREE.MeshBasicMaterial({ color: '#111111', side: THREE.BackSide })));
  }

  // A small picture that lies on the cloth. point(x, y) gives the place for x and y from 0 to 1.
  // wide and high are the size of the painting. A tall one, such as a vine on a leg, needs more rows.
  picture(point, draw, { wide = 256, high = 256, columns = 14, rows = 14 } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = wide;
    canvas.height = high;
    draw(canvas.getContext('2d'));
    this.painted(point, columns, rows, canvas, 1, { transparent: true, depthWrite: false });
  }

  // A painted ribbon that repeats along its length.
  // soft = lace: twice as sharp, and the net lets the cloth shine through.
  ribbon(point, columns, rows, draw, times, soft = false) {
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
    canvas.width = canvas.height = soft ? 512 : 256;
    if (soft) c.scale(2, 2);
    draw(c);
    this.painted(point, columns, rows, canvas, times, soft
      ? { transparent: true, alphaTest: .06, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }
      : { alphaTest: .45 });
  }

  painted(point, columns, rows, canvas, times, look) {
    const positions = [], uvs = [], index = [];
    for (let i = 0; i <= columns; i++) for (let j = 0; j <= rows; j++) { positions.push(...point(i / columns, j / rows).toArray()); uvs.push(i / columns * times, j / rows); }
    for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, b = a + rows + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(index);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = 4;
    texture.premultiplyAlpha = Boolean(look.transparent);   // no dark rims around white lace
    const material = this.keep(new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, ...look }));
    this.group.add(new THREE.Mesh(geometry, material));
  }

  solid(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    this.group.add(mesh);
    return mesh;
  }

  dispose() {
    this.group.traverse(o => o.geometry && o.geometry.dispose());
    this.kept.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
    [this.form, this.stand, this.clothEdge, this.formEdge].forEach(m => m.dispose());
  }
}

/* ---------- The dress form on its stand ---------- */

function drawForm(sketch, body) {
  const { H } = body, bottom = .47 * H, top = .872 * H;

  sketch.surface(72, 90, true, (i, j) => {
    const y = mix(bottom, top, j / 90);
    return around(i / 72 * TAU, y, body.radius(y, i / 72 * TAU));
  }, sketch.form, sketch.formEdge);

  // Closed underneath, and a dark cap with a knob on the neck.
  sketch.surface(72, 1, true, (i, j) => around(i / 72 * TAU, bottom, j ? body.radius(bottom, i / 72 * TAU) : 0), sketch.form, null);
  const cap = body.neckWidth;
  sketch.solid(new THREE.CylinderGeometry(cap * 1.05, cap * 1.05, .5, 40), sketch.stand, 0, top + .25, 0);
  sketch.solid(new THREE.CylinderGeometry(.35, .5, 1.1, 20), sketch.stand, 0, top + 1, 0);
  sketch.solid(new THREE.SphereGeometry(.75, 20, 16), sketch.stand, 0, top + 2, 0);

  // Pole and round base
  sketch.solid(new THREE.CylinderGeometry(.55, .55, bottom, 20), sketch.stand, 0, bottom / 2, 0);
  sketch.solid(new THREE.CylinderGeometry(6.5, 7, .9, 48), sketch.stand, 0, .45, 0);
}

/* ---------- Viewer: camera, light, turning and zooming ---------- */

const Avatar = {
  // Puts the dress form into the box. Returns:
  //   wear(choices)  puts the outfit on, with the chosen options
  //   view(name)     turns to the front, side or back
  show(box, outfitName, sizes) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#ffffff', '#efe4de', .8));
    const lamp = new THREE.DirectionalLight('#ffffff', .3);

    const body = makeBody(sizes);
    let sketch = null, from = 0, width = 0;

    const camera = new THREE.PerspectiveCamera(26, 1, 15, 1200);
    lamp.position.set(-40, 50, 60);
    camera.add(lamp);   // the light moves with the camera, so the back is never dark
    scene.add(camera);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * .55;
    controls.minPolarAngle = Math.PI * .15;

    const to = .92 * body.H;

    // Short outfits are shown closer. A taller person also looks a little taller on the screen.
    function distance() {
      const tall = to - from, half = Math.tan(camera.fov * Math.PI / 360);
      const seen = Math.max(mix(tall, tall / body.H * 65, .5) * 1.12, tall * 1.07);
      return Math.max(seen / 2 / half, width / 2 / half / camera.aspect) + 12;
    }
    // Looks at the middle of the outfit from the given direction.
    function lookFrom(direction) {
      const d = distance();
      controls.target.set(0, (from + to) / 2, 0);
      controls.minDistance = d * .35;
      controls.maxDistance = d * 1.5;
      camera.position.copy(controls.target).addScaledVector(direction.normalize(), d);
      controls.update();
      draw();
    }
    function view(name) {
      const angle = { front: 0, side: Math.PI / 2, back: Math.PI }[name];
      lookFrom(new THREE.Vector3(Math.sin(angle), .06, Math.cos(angle)));
    }

    function wear(choices) {
      const next = new Sketch();
      next.pixels.set(box.clientWidth, box.clientHeight);
      drawForm(next, body);
      const tailor = new Tailor(next, body);
      GARMENTS[outfitName](tailor, choices);

      if (sketch) { scene.remove(sketch.group); sketch.dispose(); }
      const first = !sketch;
      sketch = next;
      scene.add(sketch.group);

      // The camera moves only when the outfit became much longer, shorter or wider.
      const lowest = tailor.lowest / body.H;
      const newFrom = lowest < .33 ? 0 : (lowest - .13) * body.H;
      const newWidth = Math.max(tailor.widest * 2 + 3, body.shoulder * 2 + 16);
      const moved = Math.abs(newFrom - from) > .03 * body.H || Math.abs(newWidth - width) > 6;
      if (first || moved) {
        from = newFrom;
        width = newWidth;
        if (first) view('front');
        else lookFrom(camera.position.clone().sub(controls.target));
      } else {
        draw();
      }
    }
    const draw = () => renderer.render(scene, camera);
    let lastWidth = 0;
    function fit() {
      const w = box.clientWidth, h = box.clientHeight;
      renderer.setSize(w, h);
      if (sketch) sketch.pixels.set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // On a narrower or wider page the outfit must still fit, so the camera moves back or closer.
      if (sketch && w !== lastWidth) lookFrom(camera.position.clone().sub(controls.target));
      else draw();
      lastWidth = w;
    }
    // A small photo of the front, for Saved Designs. Afterwards everything on the page is as before.
    function picture() {
      const seenFrom = camera.position.clone(), w = 360, h = 480;
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      sketch.pixels.set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      scene.background = new THREE.Color('#fdf0f0');
      view('front');
      const photo = renderer.domElement.toDataURL('image/jpeg', .88);

      scene.background = null;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      lastWidth = 0;
      fit();
      camera.position.copy(seenFrom);
      controls.update();
      draw();
      return photo;
    }
    controls.addEventListener('change', draw);
    window.addEventListener('resize', fit);
    fit();
    return { wear, view, picture, camera, controls, draw };
  }
};
