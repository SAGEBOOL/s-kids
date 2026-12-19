/* 方寸奇迹 · 核心工具：材质 / 几何 / 角色 / 粒子 / 音效 */
(function () {
  const G = {};
  const INK = 0x17251f;

  /* ---------- 基础工具 ---------- */
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.easeOut = t => 1 - Math.pow(1 - t, 3);
  G.easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  G.easeBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  G.wait = ms => new Promise(r => setTimeout(r, ms));
  G.rng = function (seed) {
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  G.shade = function (hex, amt) {
    const c = new THREE.Color(hex);
    if (amt >= 0) { c.r += (1 - c.r) * amt; c.g += (1 - c.g) * amt; c.b += (1 - c.b) * amt; }
    else { c.r *= (1 + amt); c.g *= (1 + amt); c.b *= (1 + amt); }
    return '#' + c.getHexString();
  };
  G.fmtNum = n => n.toLocaleString('zh-CN');

  /* ---------- 材质 ---------- */
  const gradData = new Uint8Array([125, 125, 125, 255, 198, 198, 198, 255, 255, 255, 255, 255]);
  const toonGrad = new THREE.DataTexture(gradData, 3, 1, THREE.RGBAFormat);
  toonGrad.minFilter = THREE.NearestFilter;
  toonGrad.magFilter = THREE.NearestFilter;
  toonGrad.generateMipmaps = false;
  toonGrad.needsUpdate = true;
  G.toonGrad = toonGrad;
  G.OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

  G.toon = function (color, opts) {
    opts = opts || {};
    const m = new THREE.MeshToonMaterial({ color: color, gradientMap: toonGrad });
    if (opts.emissive !== undefined) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.emissiveIntensity === undefined ? 1 : opts.emissiveIntensity; }
    if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity === undefined ? 1 : opts.opacity; }
    if (opts.side !== undefined) m.side = opts.side;
    if (opts.flat) m.flatShading = true;
    return m;
  };
  G.basic = function (color, opts) {
    opts = opts || {};
    const m = new THREE.MeshBasicMaterial({ color: color });
    if (opts.transparent || opts.opacity !== undefined) { m.transparent = true; m.opacity = opts.opacity === undefined ? 1 : opts.opacity; }
    if (opts.side !== undefined) m.side = opts.side;
    if (opts.depthWrite === false) m.depthWrite = false;
    if (opts.blending !== undefined) m.blending = opts.blending;
    return m;
  };
  G.waterMats = [];
  G.water = function (colorA, colorB, opacity) {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(colorA) },
        uColorB: { value: new THREE.Color(colorB) },
        uOpacity: { value: opacity === undefined ? 0.94 : opacity }
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: [
        'uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; uniform float uOpacity; varying vec2 vUv;',
        'void main(){',
        '  float w = sin(vUv.x*46.0 + vUv.y*24.0 + uTime*1.15)*0.5+0.5;',
        '  float w2 = sin(vUv.x*88.0 - vUv.y*54.0 - uTime*1.8)*0.5+0.5;',
        '  vec3 col = mix(uColorA, uColorB, smoothstep(0.25,0.85,w));',
        '  col = mix(col, uColorB*1.18, smoothstep(0.72,0.98,w2)*0.35);',
        '  float glint = smoothstep(0.96,1.0, sin(vUv.x*180.0 + uTime*1.7)*sin(vUv.y*110.0 - uTime*1.3));',
        '  col += vec3(1.0,0.97,0.86)*glint*0.55;',
        '  gl_FragColor = vec4(col, uOpacity);',
        '}'
      ].join('\n')
    });
    G.waterMats.push(mat);
    return mat;
  };
  G.waterPlane = function (parent, w, d, x, y, z, colorA, colorB, opacity) {
    const geo = new THREE.PlaneGeometry(w, d, 1, 1);
    const mat = G.water(colorA, colorB, opacity);
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.renderOrder = 2;
    parent.add(m);
    return m;
  };

  /* ---------- 描边 ---------- */
  G.outline = function (mesh, thickness, color) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const bb = mesh.geometry.boundingBox;
    const sx = Math.max(0.001, bb.max.x - bb.min.x), sy = Math.max(0.001, bb.max.y - bb.min.y), sz = Math.max(0.001, bb.max.z - bb.min.z);
    const t = thickness === undefined ? 0.035 : thickness;
    let mat = G.OUTLINE_MAT;
    if (color !== undefined) mat = new THREE.MeshBasicMaterial({ color: color, side: THREE.BackSide });
    const o = new THREE.Mesh(mesh.geometry, mat);
    o.scale.set(1 + 2 * t / sx, 1 + 2 * t / sy, 1 + 2 * t / sz);
    o.position.copy(mesh.geometry.boundingBox.getCenter(new THREE.Vector3())).multiplyScalar(0);
    // geometry may not be centered; scale is applied around origin, so offset to keep same center:
    const c = mesh.geometry.boundingBox.getCenter(new THREE.Vector3());
    o.position.set(c.x * (1 - (1 + 2 * t / sx)), c.y * (1 - (1 + 2 * t / sy)), c.z * (1 - (1 + 2 * t / sz)));
    o.castShadow = false; o.receiveShadow = false;
    o.raycast = function () {};
    o.userData.isOutline = true;
    mesh.add(o);
    return o;
  };

  /* ---------- 几何快捷 ---------- */
  G.add = function (parent, mesh, x, y, z, opts) {
    opts = opts || {};
    mesh.position.set(x || 0, y || 0, z || 0);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.scale !== undefined) {
      if (typeof opts.scale === 'number') mesh.scale.setScalar(opts.scale);
      else mesh.scale.set(opts.scale[0], opts.scale[1], opts.scale[2]);
    }
    mesh.castShadow = opts.cast === undefined ? true : opts.cast;
    mesh.receiveShadow = opts.receive === undefined ? true : opts.receive;
    if (opts.outline) G.outline(mesh, opts.outline === true ? 0.035 : opts.outline);
    if (opts.name) mesh.name = opts.name;
    if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
    parent.add(mesh);
    return mesh;
  };
  G.box = function (parent, w, h, d, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, opts);
    return G.add(parent, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, opts);
  };
  G.cyl = function (parent, rTop, rBot, h, seg, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, opts);
    return G.add(parent, new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg || 12), mat), x, y, z, opts);
  };
  G.cone = function (parent, r, h, seg, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, opts);
    return G.add(parent, new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 8), mat), x, y, z, opts);
  };
  G.sphere = function (parent, r, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, opts);
    const geo = new THREE.SphereGeometry(r, opts.ws || 14, opts.hs || 10);
    return G.add(parent, new THREE.Mesh(geo, mat), x, y, z, opts);
  };
  G.ico = function (parent, r, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, Object.assign({ flat: true }, opts));
    const geo = new THREE.IcosahedronGeometry(r, opts.detail === undefined ? 1 : opts.detail);
    return G.add(parent, new THREE.Mesh(geo, mat), x, y, z, opts);
  };
  G.torus = function (parent, r, tube, color, x, y, z, opts) {
    opts = opts || {};
    const mat = opts.mat || G.toon(color, opts);
    const geo = new THREE.TorusGeometry(r, tube, opts.rs || 8, opts.ts || 24, opts.arc || Math.PI * 2);
    return G.add(parent, new THREE.Mesh(geo, mat), x, y, z, opts);
  };
  G.plane = function (parent, w, h, mat, x, y, z, opts) {
    opts = opts || {};
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    return G.add(parent, m, x, y, z, Object.assign({ cast: false, receive: false }, opts));
  };
  G.roundedRectShape = function (w, d, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  G.slab = function (parent, w, d, r, h, color, x, y, z, opts) {
    opts = opts || {};
    const shape = G.roundedRectShape(w, d, Math.min(r, Math.min(w, d) / 2 - 0.01));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 5 });
    geo.rotateX(-Math.PI / 2);
    geo.computeBoundingBox();
    // 顶面对齐到 y=0（局部），再由调用者放置
    geo.translate(0, -geo.boundingBox.max.y, 0);
    const mesh = new THREE.Mesh(geo, G.toon(color, opts));
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = opts.cast === undefined ? true : opts.cast;
    mesh.receiveShadow = true;
    if (opts.outline) G.outline(mesh, opts.outline === true ? 0.045 : opts.outline);
    parent.add(mesh);
    return mesh;
  };
  G.triPrism = function (parent, w, h, depth, color, x, y, z, opts) {
    opts = opts || {};
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geo, G.toon(color, opts));
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = true; mesh.receiveShadow = true;
    if (opts.outline) G.outline(mesh, opts.outline === true ? 0.035 : opts.outline);
    parent.add(mesh);
    return mesh;
  };

  /* ---------- 粒子与光效 ---------- */
  let dotTex = null;
  G.dotTexture = function () {
    if (dotTex) return dotTex;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    dotTex = new THREE.CanvasTexture(c);
    return dotTex;
  };
  G.sparkField = function (parent, opts) {
    opts = opts || {};
    const n = opts.count || 70;
    const w = opts.w || 22, h = opts.h || 12, d = opts.d || 22;
    const pos = new Float32Array(n * 3);
    const seed = opts.seed || 7;
    const rnd = G.rng(seed);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rnd() - 0.5) * w;
      pos[i * 3 + 1] = (opts.y0 || 0.3) + rnd() * h;
      pos[i * 3 + 2] = (rnd() - 0.5) * d;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: opts.color || 0xfff2c0, size: opts.size || 0.3, map: G.dotTexture(), transparent: true,
      opacity: opts.opacity === undefined ? 0.8 : opts.opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    parent.add(pts);
    const base = pos.slice();
    return {
      points: pts,
      update(t, dt) {
        const arr = geo.attributes.position.array;
        for (let i = 0; i < n; i++) {
          arr[i * 3] = base[i * 3] + Math.sin(t * 0.45 + i * 1.7) * 0.55;
          arr[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.7 + i * 2.3) * 0.35;
          arr[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.38 + i * 1.1) * 0.55;
        }
        geo.attributes.position.needsUpdate = true;
      }
    };
  };
  G.bursts = [];
  G.spawnBurst = function (parent, pos, color, opts) {
    opts = opts || {};
    const n = opts.count || 20;
    const posArr = new Float32Array(n * 3);
    const vel = [];
    const rnd = Math.random;
    for (let i = 0; i < n; i++) {
      posArr[i * 3] = pos.x; posArr[i * 3 + 1] = pos.y; posArr[i * 3 + 2] = pos.z;
      const a = rnd() * Math.PI * 2, e = 0.25 + rnd() * 1.0, sp = (opts.power || 2.4) * (0.45 + rnd() * 0.75);
      vel.push(new THREE.Vector3(Math.cos(a) * sp, e * sp * 1.25, Math.sin(a) * sp));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const mat = new THREE.PointsMaterial({
      color: color === undefined ? 0xffd66b : color, size: opts.size || 0.36, map: G.dotTexture(),
      transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    parent.add(pts);
    G.bursts.push({ pts, geo, mat, vel, age: 0, life: opts.life || 1.1, gravity: opts.gravity === undefined ? 3.2 : opts.gravity });
  };
  G.updateBursts = function (dt) {
    for (let i = G.bursts.length - 1; i >= 0; i--) {
      const b = G.bursts[i];
      b.age += dt;
      const arr = b.geo.attributes.position.array;
      for (let j = 0; j < b.vel.length; j++) {
        const v = b.vel[j];
        v.y -= b.gravity * dt;
        arr[j * 3] += v.x * dt; arr[j * 3 + 1] += v.y * dt; arr[j * 3 + 2] += v.z * dt;
      }
      b.geo.attributes.position.needsUpdate = true;
      const k = b.age / b.life;
      b.mat.opacity = Math.max(0, 1 - k * k);
      b.mat.size = (0.36) * (1 - k * 0.4);
      if (b.age >= b.life) {
        b.pts.parent && b.pts.parent.remove(b.pts);
        b.geo.dispose(); b.mat.dispose();
        G.bursts.splice(i, 1);
      }
    }
  };

  /* ---------- 图标精灵 ---------- */
  const iconCache = {};
  G.iconTexture = function (icon, bg, border) {
    const key = icon + '|' + (bg || '') + '|' + (border || '');
    if (iconCache[key]) return iconCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    // 圆形纸底
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fillStyle = bg || '#fff6df'; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = border || '#17251f'; ctx.stroke();
    ctx.beginPath(); ctx.arc(64, 60, 42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#17251f';
    ctx.fillText(icon, 64, 68);
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    iconCache[key] = tex;
    return tex;
  };
  G.iconSprite = function (parent, icon, x, y, z, opts) {
    opts = opts || {};
    const mat = new THREE.SpriteMaterial({ map: G.iconTexture(icon, opts.bg, opts.border), transparent: true, depthTest: false, depthWrite: false });
    const sp = new THREE.Sprite(mat);
    const s = opts.scale || 0.95;
    sp.scale.set(s, s, 1);
    sp.position.set(x, y, z);
    sp.renderOrder = 20;
    parent.add(sp);
    return sp;
  };

  /* ---------- 地形基座 ---------- */
  G.base = function (scene, opts) {
    const w = opts.w || 24, d = opts.d || 24;
    const strata = opts.strata || ['#d9a84e', '#b97a3e', '#6b4a32'];
    const g = new THREE.Group();
    const s0 = G.slab(g, w, d, 1.5, 0.5, strata[0], 0, 0, 0, { outline: 0.07, cast: false });
    s0.receiveShadow = true;
    const s1 = G.slab(g, w - 0.5, d - 0.5, 1.35, 0.75, strata[1], 0, -0.48, 0, { cast: false });
    const s2 = G.slab(g, w - 1.3, d - 1.3, 1.15, 0.95, strata[2], 0, -1.2, 0, { cast: false });
    const s3 = G.slab(g, w - 2.6, d - 2.6, 0.9, 0.45, G.shade(strata[2], -0.25), 0, -2.12, 0, { cast: false });
    // 岩层小石子装饰
    const rnd = G.rng(opts.seed || 3);
    for (let i = 0; i < 14; i++) {
      const side = i % 2;
      const rx = (rnd() - 0.5) * (w - 3), ry = -0.65 - rnd() * 0.45;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09 + rnd() * 0.08, 0), G.toon(G.shade(strata[2], -0.1 + rnd() * 0.25)));
      if (side === 0) m.position.set(rx, ry, d / 2 - 0.28); else m.position.set(w / 2 - 0.28, ry, rx);
      g.add(m);
    }
    scene.add(g);
    return g;
  };

  /* ---------- 植被与自然物 ---------- */
  G.tree = function (parent, x, z, s, opts) {
    opts = opts || {};
    s = s || 1;
    const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    const base = opts.base || '#3f9c4c';
    const light = opts.light || '#77c65a';
    const trunk = G.cyl(g, 0.16, 0.24, 1.25, 7, opts.trunk || '#8a5a3a', 0, 0.62, 0, { outline: 0.035 });
    G.ico(g, 0.92, base, 0, 1.92, 0, { detail: 1, outline: 0.045 });
    G.ico(g, 0.66, light, -0.42, 2.28, 0.28, { detail: 1, outline: 0.04 });
    G.ico(g, 0.58, light, 0.48, 2.12, -0.12, { detail: 1, outline: 0.04 });
    G.ico(g, 0.52, G.shade(base, -0.12), 0.1, 1.7, -0.45, { detail: 1, outline: 0.035 });
    g.scale.setScalar(s);
    g.rotation.y = (opts.ry || 0);
    parent.add(g);
    return g;
  };
  G.cypress = function (parent, x, z, s, opts) {
    opts = opts || {};
    s = s || 1; const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    G.cyl(g, 0.12, 0.17, 0.7, 6, '#7a5236', 0, 0.35, 0, { outline: 0.03 });
    G.cone(g, 0.56, 1.5, 7, '#2f7d54', 0, 1.35, 0, { outline: 0.04 });
    G.cone(g, 0.44, 1.35, 7, '#3a9162', 0, 2.2, 0, { outline: 0.04 });
    G.cone(g, 0.3, 1.15, 7, '#4aa371', 0, 2.95, 0, { outline: 0.035 });
    g.scale.setScalar(s); parent.add(g); return g;
  };
  G.palm = function (parent, x, z, s, opts) {
    opts = opts || {};
    s = s || 1; const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    const lean = opts.lean === undefined ? 0.16 : opts.lean;
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const t = i / (segs - 1);
      G.cyl(g, 0.14 - t * 0.035, 0.17 - t * 0.035, 0.62, 6, i % 2 ? '#9a6b43' : '#8a5c38', lean * t * t * 3.2, 0.3 + i * 0.56, 0, { rz: -lean * t * 0.7, outline: 0.03 });
    }
    const tx = lean * 3.2, ty = 0.3 + (segs - 1) * 0.56 + 0.2;
    const crown = new THREE.Group(); crown.position.set(tx, ty, 0);
    const frondCols = ['#3f9a4f', '#57b45e', '#2f8647'];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.2;
      const fr = new THREE.Group(); fr.rotation.y = a;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.65, 4), G.toon(frondCols[i % 3]));
      leaf.rotation.x = Math.PI / 2 + 0.42; leaf.scale.set(1, 1, 0.3);
      leaf.position.set(0, -0.12, 0.72); leaf.castShadow = true;
      G.outline(leaf, 0.03);
      fr.add(leaf);
      crown.add(fr);
    }
    G.sphere(crown, 0.17, '#7a4e2d', 0, 0.02, 0, { outline: 0.025 });
    G.sphere(crown, 0.12, '#8a5a35', 0.16, -0.04, 0.1, { outline: 0.02 });
    g.add(crown);
    g.scale.setScalar(s); parent.add(g); return g;
  };
  G.olive = function (parent, x, z, s, opts) {
    opts = opts || {};
    s = s || 1; const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    G.cyl(g, 0.16, 0.26, 1.0, 6, '#7c5a40', 0, 0.5, 0, { rz: 0.12, outline: 0.035 });
    G.cyl(g, 0.12, 0.17, 0.75, 6, '#8a6648', 0.22, 1.22, 0, { rz: -0.45, outline: 0.03 });
    G.ico(g, 0.82, '#8fae7c', 0.35, 1.95, 0, { detail: 1, outline: 0.04 });
    G.ico(g, 0.62, '#a9c594', -0.38, 1.88, 0.2, { detail: 1, outline: 0.035 });
    G.ico(g, 0.5, '#7d9c6d', 0.62, 2.38, -0.1, { detail: 1, outline: 0.03 });
    g.scale.setScalar(s); parent.add(g); return g;
  };
  G.bush = function (parent, x, z, s, color, opts) {
    opts = opts || {};
    const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    G.ico(g, 0.42, color || '#4aa557', 0, 0.32, 0, { detail: 1, outline: 0.035 });
    G.ico(g, 0.3, G.shade(color || '#4aa557', 0.16), 0.32, 0.28, 0.1, { detail: 1, outline: 0.03 });
    G.ico(g, 0.26, G.shade(color || '#4aa557', -0.08), -0.28, 0.25, -0.12, { detail: 1, outline: 0.03 });
    g.scale.setScalar(s || 1); parent.add(g); return g;
  };
  G.flower = function (parent, x, z, color, opts) {
    opts = opts || {};
    const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    G.cyl(g, 0.025, 0.03, 0.3, 5, '#4f9b4f', 0, 0.15, 0, { cast: false });
    const cols = Array.isArray(color) ? color : [color || '#ff8fa3'];
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      G.sphere(g, 0.075, cols[0], Math.cos(a) * 0.085, 0.33, Math.sin(a) * 0.085, { cast: false, ws: 6, hs: 5 });
    }
    G.sphere(g, 0.06, cols[1] || '#ffd24a', 0, 0.35, 0, { cast: false, ws: 6, hs: 5 });
    parent.add(g); return g;
  };
  G.rock = function (parent, x, z, s, color, opts) {
    opts = opts || {};
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 * (s || 1), 0), G.toon(color || '#9a9a92', { flat: true }));
    return G.add(parent, m, x, (opts.y || 0) + 0.28 * (s || 1), z, { ry: opts.ry || 0.4, rx: opts.rx || 0.2, outline: 0.035 });
  };
  G.grassTuft = function (parent, x, z, color, opts) {
    opts = opts || {};
    const g = new THREE.Group(); g.position.set(x, opts.y || 0, z);
    const c = color || '#4e9f4f';
    G.cone(g, 0.1, 0.38, 4, c, 0, 0.19, 0, { cast: false, rz: 0.15 });
    G.cone(g, 0.09, 0.32, 4, G.shade(c, 0.15), 0.12, 0.16, 0.05, { cast: false, rz: -0.3 });
    G.cone(g, 0.08, 0.28, 4, G.shade(c, -0.1), -0.1, 0.14, -0.06, { cast: false, rz: 0.35 });
    parent.add(g); return g;
  };
  G.reed = function (parent, x, z, s, opts) {
    opts = opts || {};
    const g = new THREE.Group(); g.position.set(x, opts.y || 0, z);
    for (let i = 0; i < 4; i++) {
      G.cyl(g, 0.025, 0.035, 0.9 + i * 0.12, 4, i % 2 ? '#6a9a4a' : '#7fae55', (i - 1.5) * 0.11, 0.5, (i % 2) * 0.1, { cast: false, rz: (i - 1.5) * 0.08 });
      G.cyl(g, 0.05, 0.05, 0.24, 5, '#8a5a35', (i - 1.5) * 0.11 + (i - 1.5) * 0.02, 1.02 + i * 0.11, (i % 2) * 0.1, { cast: false });
    }
    g.scale.setScalar(s || 1); parent.add(g); return g;
  };

  /* ---------- 人物 ---------- */
  G.avatar = function (scene, opts) {
    opts = opts || {};
    const root = new THREE.Group();
    const rig = new THREE.Group(); root.add(rig);
    const skin = '#f2c49b', skinD = '#e2ad82';
    const tunic = opts.tunic || '#3f6fa8', tunicD = opts.tunicD || '#2f5686';
    const pants = '#34456a', boots = '#7a4b2c';

    // 腿
    function makeLeg(sx) {
      const p = new THREE.Group(); p.position.set(sx * 0.17, 0.62, 0);
      G.box(p, 0.24, 0.46, 0.28, pants, 0, -0.23, 0, { outline: 0.03 });
      G.box(p, 0.28, 0.2, 0.38, boots, 0, -0.52, 0.05, { outline: 0.03 });
      rig.add(p); return p;
    }
    const legL = makeLeg(-1), legR = makeLeg(1);

    // 躯干
    const torso = new THREE.Group(); torso.position.set(0, 0.62, 0); rig.add(torso);
    G.box(torso, 0.6, 0.62, 0.42, tunic, 0, 0.31, 0, { outline: 0.035 });
    G.box(torso, 0.64, 0.1, 0.46, '#e9c46a', 0, 0.07, 0, { outline: 0.025 });
    G.box(torso, 0.13, 0.13, 0.05, '#c98b2a', 0, 0.07, 0.24, { outline: 0.02 });
    // 斜挎带
    G.box(torso, 0.1, 0.78, 0.05, '#b96a35', 0.02, 0.33, 0.225, { rz: -0.62, outline: 0.02 });
    // 领巾
    G.box(torso, 0.44, 0.13, 0.44, '#f4e3bd', 0, 0.63, 0.01, { outline: 0.025 });
    // 背包
    G.box(torso, 0.48, 0.52, 0.28, '#b06a36', 0, 0.33, -0.33, { outline: 0.035 });
    G.box(torso, 0.36, 0.16, 0.06, '#8d4f27', 0, 0.24, -0.48, { outline: 0.02 });
    G.cyl(torso, 0.13, 0.13, 0.54, 8, '#3f8f86', 0, 0.64, -0.33, { rz: Math.PI / 2, outline: 0.03 });

    // 手臂
    function makeArm(sx) {
      const p = new THREE.Group(); p.position.set(sx * 0.39, 1.15, 0);
      G.box(p, 0.2, 0.46, 0.22, tunic, 0, -0.2, 0, { outline: 0.03 });
      G.sphere(p, 0.125, skin, 0, -0.47, 0, { outline: 0.025, ws: 10, hs: 8 });
      rig.add(p); return p;
    }
    const armL = makeArm(-1), armR = makeArm(1);
    // 右手拿一个放大镜（小小的探险家道具）
    G.cyl(armR, 0.035, 0.035, 0.34, 6, '#8a5a35', 0.02, -0.62, 0.14, { rx: 0.5 });
    G.torus(armR, 0.15, 0.045, '#e8b23a', 0.02, -0.76, 0.33, { rx: 0.25, outline: 0.025 });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), new THREE.MeshBasicMaterial({ color: 0xbfeaf2, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    lens.position.set(0.02, -0.76, 0.33); lens.rotation.x = 0.25; armR.add(lens);

    // 头
    const head = new THREE.Group(); head.position.set(0, 1.6, 0); rig.add(head);
    G.sphere(head, 0.38, skin, 0, 0, 0, { outline: 0.04, ws: 18, hs: 14, scale: [1, 0.96, 0.96] });
    // 头发
    const hairMat = G.toon('#5a3520');
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.395, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.03, -0.03); hair.scale.set(1, 0.98, 0.98); hair.castShadow = true; G.outline(hair, 0.04); head.add(hair);
    G.sphere(head, 0.2, '#5a3520', -0.2, 0.15, 0.25, { outline: 0.03, scale: [1, 0.72, 0.7] });
    G.sphere(head, 0.17, '#5a3520', 0.12, 0.22, 0.28, { outline: 0.03, scale: [1, 0.7, 0.65] });
    // 眼睛
    for (const sx of [-1, 1]) {
      G.sphere(head, 0.065, '#1f1a18', sx * 0.14, -0.01, 0.335, { ws: 8, hs: 8, cast: false });
      G.sphere(head, 0.022, '#ffffff', sx * 0.14 + 0.022, 0.02, 0.385, { ws: 6, hs: 5, cast: false });
      G.sphere(head, 0.065, '#f29b8a', sx * 0.25, -0.1, 0.27, { ws: 8, hs: 6, cast: false, scale: [1, 0.6, 0.3], opacity: 0.75, transparent: true });
    }
    G.box(head, 0.1, 0.035, 0.04, '#8a4a3a', 0, -0.15, 0.35, { cast: false });
    // 探险帽
    const hat = new THREE.Group(); hat.position.set(0, 0.3, -0.02); hat.rotation.x = -0.08; head.add(hat);
    G.cyl(hat, 0.6, 0.62, 0.07, 20, '#e3bd7a', 0, 0.03, 0, { outline: 0.035 });
    G.cyl(hat, 0.33, 0.37, 0.3, 18, '#d9ad66', 0, 0.2, 0, { outline: 0.04 });
    G.cyl(hat, 0.375, 0.375, 0.09, 18, '#e8842c', 0, 0.11, 0, { outline: 0.025 });
    G.sphere(hat, 0.07, '#3f8f86', 0.22, 0.13, 0.3, { cast: false });

    // 星引萤火
    const wisp = new THREE.Group(); root.add(wisp);
    const wispCore = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
    wisp.add(wispCore);
    const haloMat = new THREE.SpriteMaterial({ map: G.dotTexture(), color: 0xffd35c, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
    const halo = new THREE.Sprite(haloMat); halo.scale.set(0.75, 0.75, 1); wisp.add(halo);

    root.scale.setScalar(opts.scale || 0.86);
    scene.add(root);
    let phase = 0, moveAmt = 0;
    const api = {
      root, rig, head, hat, wisp, parts: { legL, legR, armL, armR, torso },
      radius: 0.36,
      update(dt, speed, t) {
        moveAmt = G.lerp(moveAmt, speed > 0.05 ? 1 : 0, Math.min(1, dt * 10));
        if (speed > 0.05) phase += dt * (7.2 + speed * 0.9);
        const sw = Math.sin(phase) * moveAmt;
        legL.rotation.x = sw * 0.72; legR.rotation.x = -sw * 0.72;
        armL.rotation.x = -sw * 0.62; armR.rotation.x = sw * 0.5 - 0.18;
        rig.position.y = Math.abs(Math.sin(phase)) * 0.07 * moveAmt + Math.sin(t * 2.1) * 0.018 * (1 - moveAmt);
        torso.rotation.z = Math.sin(phase) * 0.035 * moveAmt;
        head.rotation.z = Math.sin(t * 1.6) * 0.03;
        head.rotation.x = Math.sin(t * 1.3) * 0.02;
        wisp.position.set(Math.cos(t * 1.5) * 0.62, 2.35 + Math.sin(t * 2.4) * 0.12, Math.sin(t * 1.5) * 0.62);
        const hs = 0.7 + Math.sin(t * 5.0) * 0.12;
        halo.scale.set(hs, hs, 1);
      }
    };
    return api;
  };

  G.villager = function (parent, x, z, opts) {
    opts = opts || {};
    const g = new THREE.Group(); g.position.set(x, opts.y || 0, z);
    const s = opts.scale || 0.72;
    const tunic = opts.tunic || '#c26a4a', skin = opts.skin || '#e0b088';
    G.box(g, 0.5, 0.56, 0.36, tunic, 0, 0.72, 0, { outline: 0.035 });
    G.box(g, 0.2, 0.42, 0.24, '#4b5a70', -0.14, 0.24, 0, { outline: 0.03 });
    G.box(g, 0.2, 0.42, 0.24, '#4b5a70', 0.14, 0.24, 0, { outline: 0.03 });
    G.sphere(g, 0.3, skin, 0, 1.25, 0, { outline: 0.035, ws: 14, hs: 10 });
    if (opts.hat === 'straw') {
      G.cyl(g, 0.48, 0.5, 0.06, 14, '#e2c07c', 0, 1.48, 0, { outline: 0.03 });
      G.cyl(g, 0.26, 0.3, 0.2, 12, '#d8b06a', 0, 1.58, 0, { outline: 0.03 });
    } else if (opts.hat === 'cap') {
      G.cyl(g, 0.28, 0.31, 0.16, 12, opts.hatColor || '#3f6fa8', 0, 1.5, 0, { outline: 0.03 });
      G.box(g, 0.34, 0.05, 0.2, opts.hatColor || '#3f6fa8', 0, 1.44, 0.26, { outline: 0.02 });
    } else if (opts.hat === 'helmet') {
      G.sphere(g, 0.33, '#b8823c', 0, 1.34, 0, { outline: 0.035, scale: [1, 0.8, 1] });
    } else {
      G.sphere(g, 0.31, '#3b2a22', 0, 1.34, -0.04, { outline: 0.03, scale: [1, 0.72, 1] });
    }
    G.sphere(g, 0.04, '#1f1a18', -0.1, 1.27, 0.27, { ws: 6, hs: 5, cast: false });
    G.sphere(g, 0.04, '#1f1a18', 0.1, 1.27, 0.27, { ws: 6, hs: 5, cast: false });
    if (opts.tool === 'hammer') {
      G.cyl(g, 0.04, 0.04, 0.6, 5, '#8a5a35', 0.34, 0.95, 0.1, { rz: 0.35 });
      G.box(g, 0.26, 0.14, 0.14, '#8d99a3', 0.45, 1.2, 0.1, { rz: 0.35, outline: 0.025 });
    } else if (opts.tool === 'basket') {
      G.cyl(g, 0.22, 0.17, 0.24, 8, '#b9834a', 0.34, 0.62, 0.1, { outline: 0.03 });
    } else if (opts.tool === 'spear') {
      G.cyl(g, 0.03, 0.03, 1.7, 5, '#8a5a35', 0.36, 1.0, 0.05);
      G.cone(g, 0.08, 0.25, 5, '#c9d2d8', 0.36, 1.95, 0.05);
    }
    g.scale.setScalar(s);
    g.rotation.y = opts.ry || 0;
    parent.add(g); return g;
  };

  /* ---------- 船只 ---------- */
  G.ship = function (parent, x, y, z, opts) {
    opts = opts || {};
    const s = opts.scale || 1;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = opts.ry || 0;
    const hull = G.box(g, 2.4, 0.46, 0.9, opts.hull || '#8a5a35', 0, 0.25, 0, { outline: 0.04 });
    G.cone(g, 0.45, 0.9, 4, opts.hull || '#8a5a35', 1.5, 0.28, 0, { rz: -Math.PI / 2, ry: Math.PI / 4, outline: 0.035 });
    G.cone(g, 0.45, 0.9, 4, opts.hull || '#8a5a35', -1.5, 0.28, 0, { rz: Math.PI / 2, ry: Math.PI / 4, outline: 0.035 });
    G.box(g, 2.0, 0.08, 0.7, '#b9834a', 0, 0.5, 0, { outline: 0.02 });
    G.cyl(g, 0.055, 0.07, 2.2, 6, '#7a4e2d', 0, 1.55, 0, { outline: 0.025 });
    if (opts.sail !== false) {
      G.box(g, 0.06, 1.25, 1.35, opts.sail || '#fff3d6', 0.05, 1.75, 0, { outline: 0.03 });
      G.box(g, 0.07, 0.1, 1.6, '#7a4e2d', 0.05, 2.38, 0, {});
    }
    if (opts.lantern) {
      G.sphere(g, 0.11, '#ffd35c', 0.2, 1.1, 0, { emissive: 0xffb000, emissiveIntensity: 1.2 });
    }
    g.scale.setScalar(s);
    parent.add(g); return g;
  };

  /* ---------- 文字旗 ---------- */
  G.flag = function (parent, x, z, text, opts) {
    opts = opts || {};
    const y0 = opts.y || 0;
    const g = new THREE.Group(); g.position.set(x, y0, z);
    G.cyl(g, 0.05, 0.06, 2.6, 6, '#7a4e2d', 0, 1.3, 0, { outline: 0.025 });
    const c = document.createElement('canvas'); c.width = 128; c.height = 160;
    const ctx = c.getContext('2d');
    ctx.fillStyle = opts.color || '#b5382c'; ctx.fillRect(0, 0, 128, 160);
    ctx.strokeStyle = '#f7e2b0'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, 112, 144);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 86px "Songti SC","STSong",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 86);
    const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.2), mat);
    flag.position.set(0.52, 1.95, 0); flag.rotation.y = 0.2; g.add(flag);
    parent.add(g); return g;
  };

  /* ---------- 交互环 ---------- */
  G.glowRing = function (parent, x, y, z, color, r) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const mat = new THREE.MeshBasicMaterial({ color: color || 0x6fe3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry((r || 0.8) * 0.78, r || 0.8, 28), mat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; ring.renderOrder = 5; g.add(ring);
    const mat2 = mat.clone(); mat2.opacity = 0.4;
    const ring2 = new THREE.Mesh(new THREE.RingGeometry((r || 0.8) * 1.25, (r || 0.8) * 1.34, 28), mat2);
    ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.055; ring2.renderOrder = 5; g.add(ring2);
    parent.add(g);
    return { group: g, ring, ring2, mat, mat2, setColor(c) { mat.color.set(c); mat2.color.set(c); } };
  };

  /* ---------- 音效 ---------- */
  G.audio = {
    ctx: null, on: true, master: null,
    init() {
      if (this.ctx) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.gain.value = 0.32; this.master.connect(this.ctx.destination);
      } catch (e) { this.ctx = null; }
    },
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    tone(freq, dur, opts) {
      if (!this.on || !this.ctx) return;
      opts = opts || {};
      const t0 = this.ctx.currentTime + (opts.delay || 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = opts.type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
      const v = opts.vol === undefined ? 0.5 : opts.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(this.master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    },
    noise(dur, vol) {
      if (!this.on || !this.ctx) return;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const g = this.ctx.createGain(); g.gain.value = vol || 0.15;
      src.connect(g); g.connect(this.master); src.start();
    },
    click() { this.init(); this.resume(); this.tone(520, 0.07, { type: 'triangle', vol: 0.35, to: 660 }); },
    hover() { this.tone(720, 0.04, { type: 'sine', vol: 0.12 }); },
    pickup() { this.tone(660, 0.12, { type: 'triangle', vol: 0.4, to: 990 }); this.tone(990, 0.14, { type: 'sine', vol: 0.3, delay: 0.08, to: 1320 }); },
    place(pitch) {
      const f = 190 + (pitch || 0) * 16;
      this.tone(f, 0.14, { type: 'sine', vol: 0.55, to: f * 0.55 });
      this.noise(0.09, 0.1);
    },
    error() { this.tone(180, 0.16, { type: 'sawtooth', vol: 0.2, to: 120 }); },
    whoosh() { this.noise(0.45, 0.12); this.tone(320, 0.4, { type: 'sine', vol: 0.2, to: 640 }); },
    success() {
      this.init(); this.resume();
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => { this.tone(f, 0.55, { type: 'triangle', vol: 0.32, delay: i * 0.085 }); this.tone(f * 2, 0.3, { type: 'sine', vol: 0.1, delay: i * 0.085 + 0.02 }); });
    },
    fanfare() {
      this.init(); this.resume();
      const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      const times = [0, 0.13, 0.26, 0.42, 0.62, 0.74, 0.9];
      seq.forEach((f, i) => this.tone(f, 0.6, { type: 'triangle', vol: 0.34, delay: times[i] }));
      this.tone(261.63, 1.3, { type: 'sine', vol: 0.22, delay: 0.4 });
    }
  };

  window.G = G;
})();
