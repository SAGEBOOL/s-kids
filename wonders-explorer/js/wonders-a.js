/* 方寸奇迹 · 奇迹沙盘与建造玩法（上）：金字塔 / 空中花园 / 宙斯神像 / 阿耳忒弥斯神庙 */
(function () {
  const G = window.G;
  const WONDER_SCENES = window.WONDER_SCENES = window.WONDER_SCENES || {};
  const DEG = Math.PI / 180;

  /* ---------- 共用小工具 ---------- */
  const WU = window.WU = {
    archShape(w, h) {
      const s = new THREE.Shape();
      const r = w / 2, bh = h - r;
      s.moveTo(-r, 0); s.lineTo(-r, bh); s.absarc(0, bh, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath();
      return s;
    },
    arch(parent, w, h, depth, color, x, y, z, opts) {
      opts = opts || {};
      const geo = new THREE.ExtrudeGeometry(WU.archShape(w, h), { depth: depth, bevelEnabled: false, curveSegments: 8 });
      const m = new THREE.Mesh(geo, G.toon(color, opts));
      m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = false;
      parent.add(m); return m;
    },
    pathStrip(parent, pts, width, color, y, thick, opts) {
      opts = opts || {};
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
        const ry = -Math.atan2(dz, dx);
        G.box(parent, len + width * 0.35, thick || 0.07, width, color, (a[0] + b[0]) / 2, y + (thick || 0.07) / 2, (a[1] + b[1]) / 2, { ry: ry, cast: false, outline: opts.outline || 0 });
      }
    },
    house(parent, x, z, w, d, h, wall, roof, opts) {
      opts = opts || {};
      const g = new THREE.Group(); g.position.set(x, opts.y || 0, z); g.rotation.y = opts.ry || 0;
      G.box(g, w, h, d, wall, 0, h / 2, 0, { outline: 0.035 });
      const rf = G.cone(g, Math.max(w, d) * 0.78, h * 0.55, 4, roof, 0, h + h * 0.275, 0, { ry: Math.PI / 4, outline: 0.035 });
      if (opts.door !== false) G.box(g, w * 0.24, h * 0.48, 0.08, opts.door || '#6b4426', 0, h * 0.24, d / 2 + 0.02, {});
      if (opts.windows) {
        for (const sx of [-1, 1]) {
          G.box(g, w * 0.16, h * 0.2, 0.06, opts.window || '#ffd77a', sx * w * 0.28, h * 0.58, d / 2 + 0.03, { emissive: opts.windowGlow ? 0xffb000 : undefined, emissiveIntensity: 0.8 });
        }
      }
      parent.add(g); return g;
    },
    tent(parent, x, z, color, opts) {
      opts = opts || {};
      const g = new THREE.Group(); g.position.set(x, opts.y || 0, z);
      G.cone(g, 1.1, 1.3, 4, color || '#e9d8b4', 0, 0.65, 0, { ry: Math.PI / 4, outline: 0.035 });
      G.cyl(g, 0.03, 0.03, 1.55, 5, '#8a5a35', 0, 0.78, 0, {});
      G.box(g, 0.42, 0.5, 0.05, '#5d3f2a', 0, 0.25, 0.6, { ry: 0 });
      parent.add(g); return g;
    },
    palmGrove(parent, list, y) {
      list.forEach(p => G.palm(parent, p[0], p[1], p[2] || 1, { y: y || 0, lean: p[3] === undefined ? 0.16 : p[3] }));
    },
    cypressGrove(parent, list) { list.forEach(p => G.cypress(parent, p[0], p[1], p[2] || 1)); },
    oliveGrove(parent, list) { list.forEach(p => G.olive(parent, p[0], p[1], p[2] || 1)); },
    reeds(parent, list) { list.forEach(p => G.reed(parent, p[0], p[1], p[2] || 1)); },
    stones(parent, list, color) { list.forEach(p => G.rock(parent, p[0], p[1], p[2] || 1, color || '#b9a98e')); },
    scatterGrass(parent, n, seed, color, xmin, xmax, zmin, zmax) {
      const rnd = G.rng(seed);
      for (let i = 0; i < n; i++) G.grassTuft(parent, xmin + rnd() * (xmax - xmin), zmin + rnd() * (zmax - zmin), color, {});
    },
    scatterFlowers(parent, n, seed, colors, xmin, xmax, zmin, zmax, y) {
      const rnd = G.rng(seed);
      for (let i = 0; i < n; i++) G.flower(parent, xmin + rnd() * (xmax - xmin), zmin + rnd() * (zmax - zmin), colors, { y: y || 0 });
    },
    // 构建部件下落补间
    makeDrop() { return { list: [] }; }
  };

  /* ======================================================================
     1. 吉萨大金字塔
     ====================================================================== */
  WONDER_SCENES.pyramid = {
    chapterTag: 'EGYPT · GIZA',
    spawn: [0, 7.2],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 18.0 }],
    obstacles: [{ x: 0, z: -2.2, w: 6.8, d: 6.8 }, { x: 5.8, z: -2.2, w: 5.6, d: 1.9 }],
    strata: ['#eac872', '#d39b52', '#99653a'],
    sky: 0xfff3d6, ground: 0xc99a58, sun: 0xffe6b0, sunI: 1.12, hemi: 0.9,
    spark: { color: 0xffe3a6, count: 60, size: 0.26, opacity: 0.65 },
    map: { bg: '#e9cf9a', water: [{ x: -12, z: -12, w: 2.9, d: 24 }] },
    build(ctx) {
      const s = ctx.scene;
      // 尼罗河
      G.waterPlane(s, 2.9, 24, -10.55, 0.05, 0, '#2a9db4', '#6fd6d2', 0.95);
      G.box(s, 2.0, 0.1, 24, '#7fae4e', -8.65, 0.03, 0, { cast: false, receive: true });
      G.box(s, 0.35, 0.14, 24, '#c9a86a', -9.7, 0.04, 0, { cast: false });
      // 河岸芦苇与棕榈
      WU.reeds(s, [[-9.4, -7.6, 0.9], [-9.5, -0.6, 0.8], [-9.35, 3.4, 0.95], [-9.45, 7.8, 0.85], [-9.3, -4.2, 0.75]]);
      WU.palmGrove(s, [[-9.3, -7.4, 1.05, 0.2], [-9.25, -3.6, 0.95, 0.24], [-9.3, 0.8, 1.0, 0.18], [-9.2, 5.2, 1.08, 0.22], [-9.3, 8.0, 0.9, 0.16]]);
      // 河上驳船
      const barge = G.ship(s, -10.5, 0.02, -4.6, { scale: 0.8, ry: 0.08, hull: '#8a5a35', sail: '#fff3d6' });
      G.box(barge, 0.5, 0.38, 0.5, '#efe6d2', -0.35, 0.85, 0.05, { outline: 0.03, ry: 0.2 });
      G.box(barge, 0.46, 0.34, 0.46, '#e3d8bf', 0.2, 0.84, -0.02, { outline: 0.03, ry: -0.1 });
      // 采石场（左下）
      G.box(s, 3.6, 0.08, 3.4, '#b98a56', -6.2, 0.04, 4.9, { cast: false });
      G.box(s, 2.8, 0.12, 2.6, '#a37647', -6.2, 0.09, 4.9, { cast: false });
      const qb = [[-7.9, 0.4, 3.3], [-8.0, 0.4, 6.3], [-4.3, 0.4, 4.0], [-6.4, 0.35, 3.4], [-5.3, 0.35, 6.7], [-7.5, 0.9, 6.7]];
      qb.forEach((b, i) => G.box(s, 0.85, 0.62, 0.8, i % 2 ? '#e0cba2' : '#d4bc8f', b[0], b[1], b[2], { outline: 0.04, ry: i * 0.4 }));
      G.box(s, 0.3, 1.1, 0.3, '#8a5a35', -8.2, 0.55, 4.6, { outline: 0.03 });
      G.box(s, 0.9, 0.16, 0.22, '#9aa3a8', -8.0, 1.12, 4.6, { outline: 0.025, rz: -0.5 });
      // 通往金字塔的运石道
      WU.pathStrip(s, [[-8.2, -1.0], [-3.4, -1.0]], 1.2, '#d9c08c', 0.03, 0.08);
      WU.stones(s, [[-8.0, 2.2, 0.7], [-5.0, 3.2, 0.5], [-3.6, 6.8, 0.6], [4.0, 7.8, 0.5], [7.9, 2.0, 0.7], [-2.2, 8.3, 0.45]], '#c7ad82');
      // 工人村（后景）
      WU.house(s, -6.6, -10.3, 2.2, 1.5, 1.0, '#d9b77c', '#b9834a', { door: '#7a4e2d' });
      WU.house(s, -4.0, -10.5, 2.0, 1.4, 0.95, '#d4b176', '#a9763f', { door: '#7a4e2d' });
      WU.house(s, -1.5, -10.4, 2.1, 1.4, 1.0, '#dbb980', '#b9834a', { door: '#7a4e2d' });
      WU.tent(s, 6.6, -8.6, '#f1e2c2');
      WU.tent(s, 7.8, -6.9, '#e8d4ac');
      // 棕榈与沙漠灌木
      WU.palmGrove(s, [[8.4, -8.6, 1.0, 0.2], [8.8, -5.6, 0.9, 0.18], [8.7, 6.8, 0.95, 0.2], [8.5, 8.6, 0.85, 0.15]]);
      WU.scatterGrass(s, 22, 11, '#8fae56', -8.4, 8.4, -8.6, 8.6);
      // 工地小物件
      G.box(s, 0.9, 0.55, 0.7, '#b9834a', 4.2, 0.3, 6.6, { outline: 0.035, ry: 0.3 });
      G.cyl(s, 0.24, 0.3, 0.5, 8, '#c98b4a', 4.9, 0.25, 7.1, { outline: 0.03 });
      // 工人
      G.villager(s, -3.2, 2.0, { tunic: '#e8dcc4', hat: 'straw', tool: 'hammer', ry: 0.7, scale: 0.74 });
      G.villager(s, 2.8, 3.2, { tunic: '#c98555', hat: 'straw', tool: 'basket', ry: -0.6, scale: 0.74 });
      G.villager(s, -7.0, 4.2, { tunic: '#d7b06a', hat: 'straw', tool: 'hammer', ry: 0.4, scale: 0.72 });
      // 地基预留
      G.box(s, 6.5, 0.08, 6.5, '#d8bd8a', 0, 0.04, -2.2, { cast: false });
      // 金色浮尘
      ctx.goldDust = G.sparkField(s, { count: 26, w: 8, d: 8, h: 5, y0: 0.3, color: 0xffe08a, size: 0.2, opacity: 0.6, seed: 31 });
      ctx.goldDust.points.position.set(0, 0, -2.2);
      ctx._egyptDust = ctx.goldDust;
    },
    makeBuild(ctx) { return makePyramidBuild(ctx); }
  };

  function makePyramidBuild(ctx) {
    const root = ctx.buildRoot;
    const center = { x: 0, z: -2.2 };
    const N = 1.46, SIZE = 1.5, BH = 0.68, BASE = 0.08;
    const layers = [4, 3, 2, 1];
    const slots = [];
    for (let l = 0; l < 4; l++) {
      const n = layers[l];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        slots.push({ x: center.x + (i - (n - 1) / 2) * N, y: BASE + l * BH + BH / 2, z: center.z + (j - (n - 1) / 2) * N, layer: l });
      }
    }
    const state = { slope: null, slopeWrong: -1, slopeMsg: '', placed: 0, anims: [], done: false, ramp: null };
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(SIZE, BH, SIZE), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.5, depthWrite: false }));
    ghost.visible = false; root.add(ghost);
    const ghostEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(SIZE + 0.02, BH + 0.02, SIZE + 0.02)), new THREE.LineBasicMaterial({ color: 0x7a4b12 })); ghost.add(ghostEdges);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.6, 1.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.visible = false; hit.userData.click = () => tryPlace(); root.add(hit);

    function updateGhost() {
      if (state.slope && state.placed < slots.length && !state.done) {
        const s = slots[state.placed];
        ghost.position.set(s.x, s.y, s.z); hit.position.set(s.x, s.y, s.z);
        ghost.visible = true; hit.visible = true;
        if (!ctx.buildClickables.includes(hit)) ctx.buildClickables.push(hit);
      } else {
        ghost.visible = false; hit.visible = false;
        ctx.buildClickables = ctx.buildClickables.filter(h => h !== hit);
      }
    }
    function makeRamp() {
      if (state.ramp) return;
      const g = new THREE.Group(); root.add(g);
      const run = 5.4, rise = 2.78, len = Math.hypot(run, rise), ang = Math.atan2(rise, run);
      const deck = G.box(g, len, 0.2, 1.8, '#b98a56', 5.7, 1.42, center.z, { rz: -ang, outline: 0.04 });
      // 木板纹理
      for (let i = -2.6; i <= 2.6; i += 0.74) {
        G.box(g, 0.16, 0.06, 1.82, '#8f663f', 5.7 + i * Math.cos(ang), 1.42 - i * Math.sin(ang) + 0.12, center.z, { rz: -ang, cast: false });
      }
      // 支撑柱
      for (let i = 0; i < 4; i++) {
        const px = 3.6 + i * 1.5, top = BASE + (8.4 - px) / run * rise;
        G.cyl(g, 0.11, 0.13, top, 6, '#8a5a35', px, top / 2, center.z + 0.78, { outline: 0.03 });
        G.cyl(g, 0.11, 0.13, top, 6, '#8a5a35', px, top / 2, center.z - 0.78, { outline: 0.03 });
        G.box(g, 0.12, 0.12, 1.75, '#8a5a35', px, top - 0.08, center.z, {});
      }
      // 顶部平台
      G.box(g, 1.3, 0.16, 1.9, '#c99a63', 3.05, 2.86, center.z, { outline: 0.035 });
      state.ramp = g;
    }
    function tryPlace() {
      if (!state.slope || state.placed >= slots.length || state.done || ctx.paused) return;
      const s = slots[state.placed];
      const col = ['#e4d0a6', '#dcc796', '#e9d8b2', '#e1cc9e'][(state.placed * 7 + s.layer) % 4];
      const m = G.box(root, SIZE, BH, SIZE, col, s.x, s.y + 5.2, s.z, { outline: 0.035 });
      m.scale.setScalar(0.72);
      state.anims.push({ mesh: m, t: 0, fromY: s.y + 5.2, toY: s.y, dur: 0.34, scaleFrom: 0.72 });
      state.placed++;
      G.audio.place(state.placed);
      G.spawnBurst(root, new THREE.Vector3(s.x, s.y + 0.2, s.z), 0xffe3a0, { count: 8, power: 1.6, size: 0.26, life: 0.7 });
      updateGhost(); syncUI();
      if (state.placed >= slots.length) {
        // 金色顶石
        setTimeout(() => {
          if (state.done) return;
          const topY = BASE + 4 * BH + 0.36;
          const cap = G.cone(root, 0.92, 0.78, 4, '#f4c14d', center.x, topY + 5, center.z, { ry: Math.PI / 4, outline: 0.045, emissive: 0x7a4a00, emissiveIntensity: 0.25 });
          state.anims.push({ mesh: cap, t: 0, fromY: topY + 5, toY: topY, dur: 0.55, scaleFrom: 1 });
          G.audio.place(40);
          setTimeout(() => {
            if (state.done) return;
            state.done = true;
            G.spawnBurst(root, new THREE.Vector3(center.x, topY + 0.3, center.z), 0xffd166, { count: 46, power: 4.2, size: 0.42, life: 1.5 });
            ctx.setGuide('最后一块顶石就位，金字塔封顶了！');
            ctx.finishBuild(30);
          }, 650);
        }, 380);
      }
    }
    function chooseSlope(key, idx, el) {
      if (state.slope) return;
      if (key === '1:4') {
        state.slope = key; state.slopeWrong = -1;
        G.audio.success();
        makeRamp();
        ctx.refreshPanel();
        updateGhost();
        ctx.setGuide('坡道搭好了！点击发光的石块位，或按空格砌上一块。');
        ctx.toast('📐', '坡度选得漂亮！', '1:4 的缓坡约 14°，省力与用料刚刚好。');
      } else {
        state.slopeWrong = idx;
        G.audio.error();
        if (key === '1:2') state.slopeMsg = '1:2 的坡度约 27°，虽然坡道短，但把巨石推上去需要更大的力，工人很容易撑不住。';
        else state.slopeMsg = '1:8 确实最省力，但坡道要修到 22 米多长，几乎绕基地半圈，多用的泥砖和时间不划算。';
        ctx.refreshPanel();
      }
    }
    function syncUI() {
      const c = document.getElementById('pyrCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('pyrBar'); if (bar) bar.style.width = (state.placed / slots.length * 100) + '%';
      const btn = document.querySelector('[data-baction="place"]'); if (btn) btn.disabled = state.placed >= slots.length;
    }
    return {
      activate() { updateGhost(); },
      panel() {
        if (!state.slope) {
          const opts = [
            { k: '1:2', ico: '⛰️', name: '陡坡 1:2', d: '坡度约 27°，坡道短，但推拉最费力。' },
            { k: '1:4', ico: '📐', name: '缓坡 1:4', d: '坡度约 14°，长度适中，省力又不太费料。' },
            { k: '1:8', ico: '🧱', name: '超长坡 1:8', d: '坡度约 7°，最省力，但坡道要修得很长很长。' }
          ];
          return `<div class="build-lead"><span class="bl-ico">📐</span><p>砌第一层之前，先给工地修一条运石坡道。坡度越缓越省力，但坡道也越长、越费材料。</p></div>
            <div class="chips">${opts.map((o, i) => `<button class="chip ${state.slopeWrong === i ? 'wrong' : ''}" data-baction="slope" data-key="${o.k}" data-idx="${i}"><span class="chip-ico">${o.ico}</span><span>${o.name}<small>${o.d}</small></span></button>`).join('')}</div>
            ${state.slopeMsg ? `<div class="quiz-feedback bad" style="margin-top:10px"><b>✗ 再算一算</b>${state.slopeMsg}</div>` : `<div class="quiz-hint"><span>💡</span><span>目标：坡度不超过 15°，坡道又别长得离谱。</span></div>`}`;
        }
        return `<div class="big-count"><b id="pyrCount">${state.placed}</b><span>/ ${slots.length} 块石料</span><em>坡道 1:4 · 约 14°</em></div>
          <div class="progress-bar"><i id="pyrBar" style="width:${state.placed / slots.length * 100}%"></i></div>
          <div class="tip-box" style="margin-top:12px"><span>🧱</span><div><b>砌筑顺序：</b>先砌满 4×4 的底层，再逐层向内收成 3×3、2×2，最后安放金色顶石。每一层都比下一层窄，重量才能均匀往下传。</div></div>
          <div class="quiz-hint"><span>💡</span><span>点击沙盘里半透明的金色石块位，或按空格键，砌上一块。</span></div>`;
      },
      footer() {
        if (!state.slope) return `<button class="btn btn-primary" data-baction="place" disabled>先选一条合适的坡道</button>`;
        return `<button class="btn btn-primary" data-baction="place" ${state.placed >= slots.length ? 'disabled' : ''}>砌上一块（空格）</button>`;
      },
      bind() {
        document.querySelectorAll('[data-baction="slope"]').forEach(el => el.addEventListener('click', () => chooseSlope(el.dataset.key, Number(el.dataset.idx), el)));
      },
      onAction(action) {
        if (action === 'slope') return;
        if (action === 'place') tryPlace();
      },
      onSpace() { if (state.slope) tryPlace(); },
      update(dt, t) {
        if (ghost.visible) {
          ghost.material.opacity = 0.36 + Math.sin(t * 4.2) * 0.16;
          ghost.position.y = slots[state.placed] ? slots[state.placed].y + Math.sin(t * 3.1) * 0.05 : 0;
        }
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur);
          const e = G.easeOut(k);
          a.mesh.position.y = G.lerp(a.fromY, a.toY, e);
          const s = G.lerp(a.scaleFrom, 1, Math.min(1, k * 1.5));
          a.mesh.scale.setScalar(s);
          if (k >= 1) {
            a.mesh.position.y = a.toY; a.mesh.scale.setScalar(1);
            state.anims.splice(i, 1);
          }
        }
        if (ctx._egyptDust) ctx._egyptDust.update(t, dt);
      }
    };
  }

  /* ======================================================================
     2. 巴比伦空中花园
     ====================================================================== */
  WONDER_SCENES.gardens = {
    chapterTag: 'BABYLON · EUPHRATES',
    spawn: [0.5, 7.4],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 18.0 }],
    obstacles: [{ x: 0.5, z: -2.2, w: 8.9, d: 9.0 }, { x: 6.8, z: -6.0, w: 3.0, d: 1.5 }, { x: 0.5, z: 2.95, w: 3.3, d: 1.25 }],
    strata: ['#79b257', '#b07a4a', '#7c5638'],
    sky: 0xfff6e0, ground: 0x8c9c5e, sun: 0xfff0c8, sunI: 1.08, hemi: 0.92,
    spark: { color: 0xfff2b0, count: 56, size: 0.24, opacity: 0.65 },
    map: { bg: '#cfe0a2', water: [{ x: -12, z: -12, w: 2.8, d: 24 }, { x: -1.1, z: 2.35, w: 3.2, d: 1.2 }] },
    build(ctx) {
      const s = ctx.scene;
      // 幼发拉底河
      G.waterPlane(s, 2.8, 24, -10.6, 0.05, 0, '#2f9cb5', '#7bdcd2', 0.95);
      G.box(s, 2.0, 0.1, 24, '#7fae4e', -8.75, 0.03, 0, { cast: false });
      G.box(s, 0.35, 0.14, 24, '#c9a86a', -9.78, 0.04, 0, { cast: false });
      WU.reeds(s, [[-9.45, -7.8, 1.0], [-9.4, -4.4, 0.85], [-9.5, -0.2, 0.9], [-9.4, 4.6, 0.95], [-9.45, 8.0, 0.85]]);
      // 底部砖台
      G.box(s, 8.6, 0.45, 8.6, '#b8784e', 0.5, 0.225, -2.2, { outline: 0.045 });
      for (let i = 0; i < 9; i++) G.box(s, 0.5, 0.12, 0.1, '#9c603c', -3.2 + i * 0.92, 0.3, 2.12, { cast: false });
      // 底部水池
      G.box(s, 3.6, 0.12, 1.5, '#d9c7a4', 0.5, 0.06, 2.95, { cast: false });
      G.waterPlane(s, 3.1, 1.1, 0.5, 0.13, 2.95, '#3a9db5', '#8fe3dc', 0.92);
      // 链泵水轮（靠河）
      const pump = new THREE.Group(); pump.position.set(-8.25, 0.95, -4.4); s.add(pump);
      G.torus(pump, 0.95, 0.09, '#8a5a35', 0, 0, 0, { outline: 0.03 });
      G.torus(pump, 0.6, 0.06, '#b9834a', 0, 0, 0, {});
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; G.box(pump, 0.1, 1.75, 0.1, '#9a6a3d', Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0, { rz: a + Math.PI / 2 }); }
      G.cyl(pump, 0.16, 0.16, 0.7, 8, '#7a4e2d', 0, 0, 0, { rz: Math.PI / 2 });
      G.box(s, 0.22, 0.95, 0.22, '#8a5a35', -8.25, 0.48, -4.4, { outline: 0.03 });
      ctx.pumpWheel = pump;
      // 伊什塔尔门缩影（右侧）
      const gate = new THREE.Group(); gate.position.set(6.8, 0, -6.0); s.add(gate);
      G.box(gate, 2.6, 2.5, 0.7, '#2f6fa3', 0, 1.25, 0, { outline: 0.045 });
      G.box(gate, 0.7, 2.9, 0.85, '#2a6497', -1.25, 1.45, 0, { outline: 0.04 });
      G.box(gate, 0.7, 2.9, 0.85, '#2a6497', 1.25, 1.45, 0, { outline: 0.04 });
      WU.arch(gate, 0.95, 1.7, 0.12, '#16324a', 0, 0.04, 0.36);
      for (let i = -2; i <= 2; i++) G.box(gate, 0.32, 0.24, 0.72, '#3d82b8', i * 0.5, 2.62, 0, { outline: 0.025 });
      for (const sx of [-1.25, 1.25]) for (let i = 0; i < 3; i++) G.box(gate, 0.34, 0.22, 0.8, '#3d82b8', sx, 2.98 + i * 0.02, 0, { outline: 0.02 });
      // 门上金色瑞兽点缀
      for (const sx of [-0.62, 0.62]) { G.box(gate, 0.22, 0.42, 0.06, '#f0c04a', sx, 1.55, 0.37, { outline: 0.02 }); G.sphere(gate, 0.13, '#f0c04a', sx, 1.86, 0.37, { outline: 0.02, ws: 8, hs: 6 }); }
      // 后排民居
      WU.house(s, -6.4, -10.4, 2.2, 1.5, 1.1, '#d9b77c', '#b9834a', {});
      WU.house(s, -3.8, -10.5, 2.0, 1.4, 1.0, '#d4b176', '#a9763f', {});
      WU.house(s, -1.2, -10.4, 2.3, 1.5, 1.15, '#e0bd85', '#b9834a', {});
      WU.house(s, 1.8, -10.5, 2.0, 1.4, 1.0, '#d7b47b', '#a9763f', {});
      // 棕榈与花木
      WU.palmGrove(s, [[-9.25, -7.0, 1.05, 0.22], [-9.2, -2.4, 0.95, 0.2], [-9.25, 2.2, 1.0, 0.22], [-9.2, 6.4, 1.05, 0.18], [8.7, -8.2, 1.0, 0.2], [8.7, 2.2, 0.95, 0.2], [8.6, 7.6, 1.0, 0.2]]);
      WU.scatterFlowers(s, 26, 23, ['#ff8fa3', '#ffd166', '#ff9f6e', '#c78cff'], -8.2, 8.2, -8.6, 8.6);
      WU.scatterGrass(s, 24, 17, '#4f9c4a', -8.4, 8.4, -8.6, 8.6);
      // 小灌木
      [[-8.0, 0.2, 0.9], [7.6, 0.6, 1.0], [-8.2, 7.8, 0.9], [4.4, 8.0, 0.85], [-3.6, 8.4, 0.8], [8.0, -2.6, 0.9]].forEach(b => G.bush(s, b[0], b[1], b[2], '#4aa557'));
      // 工人
      G.villager(s, -2.2, 3.0, { tunic: '#d7b06a', hat: 'cap', hatColor: '#3f8f86', tool: 'basket', ry: 0.5, scale: 0.72 });
      G.villager(s, 3.8, 3.4, { tunic: '#c98555', hat: 'cap', hatColor: '#b5382c', ry: -0.5, scale: 0.72 });
      // 预留：初始藤架
      ctx.gardenFlowers = [];
    },
    makeBuild(ctx) { return makeGardensBuild(ctx); }
  };

  function makeGardensBuild(ctx) {
    const root = ctx.buildRoot, cx = 0.5, cz = -2.2, baseY = 0.45, TH = 0.95;
    const sizes = [8.0, 6.2, 4.6, 3.2];
    const tiers = [];
    const state = { phase: 'build', placed: 0, watered: [], wrongGate: -1, done: false, anims: [], waterFx: [] };

    // 预建四层退台（隐藏）
    for (let i = 0; i < 4; i++) {
      const sz = sizes[i], g = new THREE.Group(); g.position.set(cx, baseY + i * TH, cz); g.visible = false; root.add(g);
      const brick = G.box(g, sz, TH - 0.14, sz, i % 2 ? '#c98555' : '#bf7a50', 0, (TH - 0.14) / 2, 0, { outline: 0.04 });
      G.box(g, sz + 0.08, 0.14, sz + 0.08, '#6f4c35', 0, TH - 0.07, 0, { outline: 0.03 });
      // 砖缝
      for (let k = 0; k < 3; k++) G.box(g, sz + 0.02, 0.05, 0.05, '#a5663f', 0, 0.18 + k * 0.24, sz / 2 + 0.01, { cast: false });
      // 拱券
      const arches = i === 0 ? [-2.45, 0, 2.45] : (i === 1 ? [-1.45, 1.45] : (i === 2 ? [0] : []));
      arches.forEach(ax => {
        WU.arch(g, 1.05, 0.72, 0.1, '#6b4630', ax, 0.03, sz / 2 + 0.01);
        G.box(g, 1.2, 0.1, 0.16, '#e0b27a', ax, 0.77, sz / 2 + 0.02, { outline: 0.02 });
      });
      // 植物（每层独立材质，干枯→青翠）
      const foliageMat = G.toon('#9aa24a', { flat: true });
      const fol = new THREE.Group(); g.add(fol);
      const edge = sz / 2 - 0.38;
      const spots = [[-edge, -edge], [edge, -edge], [-edge, edge], [edge, edge], [0, edge], [-edge, 0], [edge, 0], [0, -edge]];
      spots.forEach((sp, k) => {
        if (i === 3 && k % 2 === 0) return;
        const b = G.ico(fol, 0.34 + (k % 3) * 0.05, '#fff', sp[0], TH + 0.16, sp[1], { mat: foliageMat, detail: 1, outline: 0.035 });
        // 垂挂藤蔓
        if (k % 2 === 0 && i < 3) G.ico(fol, 0.22, '#fff', sp[0] * 1.06, TH - 0.35, sp[1] * 1.06, { mat: foliageMat, detail: 0, outline: 0.03, scale: [0.9, 1.5, 0.9] });
      });
      // 顶层小亭
      let pavilion = null;
      if (i === 3) {
        pavilion = new THREE.Group(); g.add(pavilion);
        for (const sx of [-1, 1]) for (const sz2 of [-1, 1]) G.cyl(pavilion, 0.11, 0.13, 1.3, 7, '#f1e6d0', sx * 1.0, TH + 0.65, sz2 * 1.0, { outline: 0.03 });
        G.box(pavilion, 2.7, 0.16, 2.7, '#f7efe0', 0, TH + 1.36, 0, { outline: 0.035 });
        G.cone(pavilion, 2.1, 0.8, 4, '#3f8f86', 0, TH + 1.82, 0, { ry: Math.PI / 4, outline: 0.04 });
        G.sphere(pavilion, 0.15, '#f0c04a', 0, TH + 2.28, 0, { outline: 0.03 });
      }
      // 花朵（浇水后出现）
      const fl = new THREE.Group(); g.add(fl); fl.visible = false;
      const cols = [['#ff8fa3', '#ffd24a'], ['#ffd166', '#ff8a5c'], ['#c78cff', '#fff3b0'], ['#ff7b6b', '#ffe08a']];
      const rnd = G.rng(50 + i * 7);
      for (let k = 0; k < 7; k++) {
        const a = rnd() * Math.PI * 2, rr = (sz / 2 - 0.45) * (0.55 + rnd() * 0.4);
        G.flower(fl, Math.cos(a) * rr, Math.sin(a) * rr, cols[i], { y: TH - 0.02 });
      }
      // 水流瀑布（浇水后出现）
      const fall = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.1), new THREE.MeshBasicMaterial({ color: 0x7fe0ee, transparent: true, opacity: 0.72, depthWrite: false }));
      fall.position.set(0, TH - 0.55, sz / 2 + 0.12); fall.visible = false; g.add(fall);
      const fall2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.1), new THREE.MeshBasicMaterial({ color: 0xb8f2f6, transparent: true, opacity: 0.6, depthWrite: false }));
      fall2.position.set(0, TH - 0.2, sz / 2 + 0.16); fall2.visible = false; g.add(fall2);
      // 顶层水池
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 16), new THREE.MeshBasicMaterial({ color: 0x67d3e2, transparent: true, opacity: 0.9 }));
      basin.position.set(0, TH + 0.03, 0); basin.visible = false; g.add(basin);
      tiers.push({ group: g, size: sz, foliageMat, fol, flowers: fl, pavilion, fall, fall2, basin, watered: false, colorK: 0, drop: null });
    }
    // 幽灵台基
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.36, depthWrite: false }));
    ghost.visible = false; root.add(ghost);
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0x7a4b12 })));
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.visible = false; hit.userData.click = () => placeNextTier(); root.add(hit);
    const gates = [];
    const gateHitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

    function updateGhost() {
      if (state.phase === 'build' && state.placed < 4) {
        const i = state.placed, sz = sizes[i];
        ghost.scale.set(sz, TH, sz); ghost.position.set(cx, baseY + i * TH + TH / 2 + 0.12, cz);
        hit.scale.set(sz + 0.6, TH + 0.8, sz + 0.6); hit.position.copy(ghost.position);
        ghost.visible = true; hit.visible = true;
        if (!ctx.buildClickables.includes(hit)) ctx.buildClickables.push(hit);
      } else {
        ghost.visible = false; hit.visible = false;
        ctx.buildClickables = ctx.buildClickables.filter(h => h !== hit);
      }
    }
    function placeNextTier() {
      if (state.phase !== 'build' || state.placed >= 4 || ctx.paused) return;
      const i = state.placed, tr = tiers[i];
      tr.group.visible = true; tr.group.position.y = baseY + i * TH + 4.2; tr.group.scale.setScalar(0.9);
      tr.drop = { t: 0, dur: 0.42, fromY: baseY + i * TH + 4.2, toY: baseY + i * TH, fromS: 0.9 };
      state.placed++;
      G.audio.place(8 + i * 5);
      G.spawnBurst(root, new THREE.Vector3(cx, baseY + i * TH + 0.2, cz), 0xffd9a0, { count: 12, power: 2.0, size: 0.3, life: 0.8 });
      updateGhost(); syncUI();
      if (state.placed >= 4) {
        state.phase = 'water';
        setTimeout(() => {
          if (state.done) return;
          G.audio.success();
          createGates();
          ctx.refreshPanel();
          ctx.setGuide('四层退台搭好了！现在按“从上到下”的顺序打开水闸。');
          ctx.toast('💧', '退台完成，该引水了', '水往低处流：先开顶层水闸，再一层层往下放。');
        }, 480);
      }
    }
    function createGates() {
      for (let i = 3; i >= 0; i--) {
        const tr = tiers[i];
        const g = new THREE.Group();
        const gy = baseY + i * TH + TH * 0.55, gz = cz + tr.size / 2 + 0.6;
        g.position.set(cx, gy, gz);
        const ring = G.glowRing(root, cx, baseY + i * TH + 0.04, cz + tr.size / 2 - 0.08, 0x53d8ff, 0.72);
        const icon = G.iconSprite(g, '💧', 0, 0.2, 0, { scale: 0.9, bg: '#e6f8ff' });
        root.add(g);
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), gateHitMat);
        h.position.set(cx, gy + 0.1, gz); h.userData.click = () => tryGate(i);
        root.add(h);
        ctx.buildClickables.push(h);
        gates[i] = { group: g, icon, ring, hit: h, open: false };
      }
    }
    function removeGate(i) {
      const gt = gates[i]; if (!gt || gt.open) return;
      gt.open = true; gt.group.visible = false;
      ctx.buildClickables = ctx.buildClickables.filter(h => h !== gt.hit);
      root.remove(gt.hit);
    }
    function openGate(i, silent) {
      const tr = tiers[i];
      if (!tr || tr.watered) return;
      tr.watered = true; state.watered.push(i);
      removeGate(i);
      tr.flowers.visible = true;
      tr.fall.visible = true; tr.fall2.visible = true;
      if (i === 3) tr.basin.visible = true;
      state.waterFx.push({ tier: i, t: 0 });
      G.audio.pickup(); G.audio.tone(420 + (3 - i) * 70, 0.35, { type: 'sine', vol: 0.3, to: 620 + (3 - i) * 70 });
      G.spawnBurst(root, new THREE.Vector3(cx, baseY + i * TH + 0.9, cz + tr.size / 2 + 0.5), 0x8fe8f2, { count: 20, power: 2.4, size: 0.32 });
      if (!silent) ctx.toast('💧', `第 ${4 - i} 层退台喝饱了水`, '干枯的枝叶重新变绿，花朵也开了。');
      syncUI();
      if (state.watered.length >= 4) {
        setTimeout(() => {
          if (state.done) return;
          state.done = true;
          G.audio.fanfare();
          ctx.pumpWheel.userData.spin = true;
          G.spawnBurst(root, new THREE.Vector3(cx, baseY + 4.2, cz), 0xfff0a0, { count: 52, power: 4.4, size: 0.42, life: 1.6 });
          ctx.finishBuild(8);
        }, 700);
      } else {
        ctx.setGuide(`第 ${4 - i} 层已经湿润。继续打开下一道水闸。`);
      }
    }
    function tryGate(i) {
      if (state.phase !== 'water' || state.done || ctx.paused) return;
      const expected = 3 - state.watered.length;
      if (i !== expected) {
        state.wrongGate = i; G.audio.error();
        ctx.toast('💧 水往低处流', '先打开上一层的水闸，让水自然往下流，别让水泵白做功。');
        return;
      }
      state.wrongGate = -1;
      openGate(i, false);
      if (state.watered.length < 4) ctx.refreshPanel();
    }
    function syncUI() {
      const c = document.getElementById('garCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('garBar'); if (bar) bar.style.width = (state.placed / 4 * 100) + '%';
      const btn = document.querySelector('[data-baction="tier"]'); if (btn) btn.disabled = state.placed >= 4;
      document.querySelectorAll('.sl-dot').forEach((d, k) => {
        const tier = 3 - k;
        const line = d.closest('.stage-line'); if (line) line.classList.toggle('done', state.watered.includes(tier));
      });
    }
    return {
      activate() { updateGhost(); },
      panel() {
        if (state.phase === 'build') {
          return `<div class="build-lead"><span class="bl-ico">🧱</span><p>花园由四层逐渐缩小的退台叠成。每层下面藏着拱券，上面铺着防水层和泥土，最顶层最小、最轻。</p></div>
            <div class="big-count"><b id="garCount">${state.placed}</b><span>/ 4 层退台</span><em>宽底 · 收分</em></div>
            <div class="progress-bar"><i id="garBar" style="width:${state.placed / 4 * 100}%"></i></div>
            <div class="tip-box" style="margin-top:12px"><span>🧱</span><div><b>叠台顺序：</b>从最宽的底层开始，一层层往上叠。点击沙盘中发光的台基，或按空格键放下下一层。</div></div>`;
        }
        const names = ['顶层 · 小亭花圃', '第三层 · 果木', '第二层 · 花架', '底层 · 水池'];
        const lines = [3, 2, 1, 0].map((i, k) => {
          const done = state.watered.includes(i);
          return `<div class="stage-line ${done ? 'done' : ''}"><span class="sl-dot"></span><span>${names[k]}</span><em>${done ? '已灌溉' : '待开闸'}</em></div>`;
        }).join('');
        const expected = 3 - state.watered.length;
        const expName = ['底层 · 水池', '第二层 · 花架', '第三层 · 果木', '顶层 · 小亭花圃'][state.watered.length];
        return `<div class="build-lead"><span class="bl-ico">💧</span><p>链泵把河水提到顶层蓄水池。接下来打开四道水闸，让水靠重力逐层流下，浇灌每一层植物。</p></div>
          <div class="stage-list">${lines}</div>
          <div class="chips" style="margin-top:10px">${[3, 2, 1, 0].map(i => {
            const label = ['底层水闸', '二层水闸', '三层水闸', '顶层水闸'][i];
            const done = state.watered.includes(i);
            return `<button class="chip ${done ? 'correct' : ''}" data-baction="gate" data-tier="${i}" ${done ? 'disabled' : ''}><span class="chip-ico">${done ? '✓' : '💧'}</span><span>${label}<small>${done ? '水流正沿渠道向下' : (i === 3 ? '最高处，从这里开始放水' : '接住上一层流下来的水')}</small></span></button>`;
          }).join('')}</div>
          <div class="quiz-hint"><span>💡</span><span>点击沙盘里的发光水闸，或点上面的按钮。${state.watered.length ? '接下来应该打开：' + expName + '。' : '想一想：水往哪边流？'}</span></div>`;
      },
      footer() {
        if (state.phase === 'build') return `<button class="btn btn-primary" data-baction="tier" ${state.placed >= 4 ? 'disabled' : ''}>叠起下一层退台（空格）</button>`;
        if (state.watered.length >= 4) return `<button class="btn btn-primary" disabled>花园已灌溉完成</button>`;
        return `<button class="btn btn-primary" data-baction="gateNext">打开下一道水闸（空格）</button>`;
      },
      bind() {
        document.querySelectorAll('[data-baction="gate"]').forEach(el => el.addEventListener('click', () => tryGate(Number(el.dataset.tier))));
      },
      onAction(action, el) {
        if (action === 'tier') placeNextTier();
        else if (action === 'gate') tryGate(Number(el.dataset.tier));
        else if (action === 'gateNext') { const expected = 3 - state.watered.length; if (expected >= 0) tryGate(expected); }
      },
      onSpace() {
        if (state.phase === 'build') placeNextTier();
        else if (state.watered.length < 4) tryGate(3 - state.watered.length);
      },
      update(dt, t) {
        if (ghost.visible && state.phase === 'build') ghost.material.opacity = 0.28 + Math.sin(t * 4) * 0.1;
        if (ctx.pumpWheel) {
          if (state.watered.length > 0) ctx.pumpWheel.rotation.z -= dt * (state.watered.length >= 4 ? 2.2 : 0.8);
        }
        tiers.forEach(tr => {
          if (tr.drop) {
            tr.drop.t += dt; const k = Math.min(1, tr.drop.t / tr.drop.dur), e = G.easeOut(k);
            tr.group.position.y = G.lerp(tr.drop.fromY, tr.drop.toY, e);
            const s = G.lerp(tr.drop.fromS, 1, Math.min(1, k * 1.4)); tr.group.scale.setScalar(s);
            if (k >= 1) { tr.group.position.y = tr.drop.toY; tr.group.scale.setScalar(1); tr.drop = null; }
          }
          if (tr.watered) {
            tr.colorK = Math.min(1, tr.colorK + dt * 0.9);
            const dry = new THREE.Color('#9aa24a'), lush = new THREE.Color('#49ad55');
            tr.foliageMat.color.copy(dry).lerp(lush, G.easeInOut(tr.colorK));
            tr.fall.material.opacity = 0.55 + Math.sin(t * 6 + tr.size) * 0.16;
            tr.fall2.material.opacity = 0.42 + Math.sin(t * 7 + tr.size) * 0.14;
            tr.fall.scale.x = 1 + Math.sin(t * 5 + tr.size) * 0.08;
          }
        });
      }
    };
  }

  /* ======================================================================
     3. 奥林匹亚宙斯神像
     ====================================================================== */
  WONDER_SCENES.zeus = {
    chapterTag: 'OLYMPIA · ALTIS',
    spawn: [0, 7.2],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 18.0 }],
    obstacles: [{ x: 0, z: -3.0, w: 9.5, d: 6.7 }],
    strata: ['#8fb36a', '#b78a5c', '#8a684a'],
    sky: 0xfff4e0, ground: 0x8d9a6a, sun: 0xfff0d0, sunI: 1.05, hemi: 0.92,
    spark: { color: 0xfff3c4, count: 58, size: 0.24, opacity: 0.68 },
    map: { bg: '#c9d6a2' },
    build(ctx) {
      const s = ctx.scene;
      // 草地与石板路
      WU.pathStrip(s, [[0, 9.2], [0, 1.0]], 2.0, '#e9e0cc', 0.025, 0.06);
      WU.pathStrip(s, [[-8.2, 1.4], [8.2, 1.4]], 1.2, '#e3d9c3', 0.03, 0.05);
      // 神庙台基（三层）
      G.box(s, 9.4, 0.2, 6.6, '#e9e2d2', 0, 0.1, -3.0, { outline: 0.04 });
      G.box(s, 9.0, 0.2, 6.2, '#f1ebdd', 0, 0.3, -3.0, { outline: 0.035 });
      G.box(s, 8.6, 0.2, 5.8, '#f6f0e3', 0, 0.5, -3.0, { outline: 0.035 });
      // 后墙
      const wall = new THREE.Group(); wall.position.set(0, 0.4, -5.5); s.add(wall);
      G.box(wall, 8.8, 5.9, 0.38, '#f1eadb', 0, 2.95, 0, { outline: 0.04 });
      G.box(wall, 8.9, 0.42, 0.44, '#2f6f8f', 0, 5.1, 0.02, { outline: 0.025 });
      G.box(wall, 8.9, 0.12, 0.46, '#e8b63a', 0, 5.36, 0.02, {});
      G.box(wall, 8.9, 0.1, 0.46, '#e8b63a', 0, 4.84, 0.02, {});
      // 墙面竖向凹槽
      for (let i = -3; i <= 3; i++) G.box(wall, 0.16, 3.9, 0.06, '#ddd3bd', i * 1.15, 2.45, 0.21, { cast: false });
      // 山花
      G.triPrism(wall, 9.5, 1.55, 0.52, '#f6f0e3', 0, 5.92, 0, { outline: 0.04 });
      G.triPrism(wall, 6.4, 0.95, 0.08, '#2f6f8f', 0, 6.14, 0.29, { outline: 0 });
      G.sphere(wall, 0.24, '#e8b63a', 0, 7.58, 0, { outline: 0.035 });
      // 四根伊奥尼亚柱
      const cols = [[-3.9, -4.4], [3.9, -4.4], [-3.9, -1.6], [3.9, -1.6]];
      cols.forEach(c => {
        G.box(s, 0.95, 0.24, 0.95, '#e6dfd0', c[0], 0.72, c[1], { outline: 0.03 });
        G.cyl(s, 0.33, 0.38, 4.1, 12, '#f4eee2', c[0], 2.88, c[1], { outline: 0.035 });
        G.box(s, 0.98, 0.28, 0.98, '#eae2d2', c[0], 5.06, c[1], { outline: 0.03 });
        G.cyl(s, 0.2, 0.2, 1.02, 12, '#e8b63a', c[0], 5.06, c[1], { rz: Math.PI / 2, outline: 0.02 });
      });
      // 侧梁
      for (const sx of [-3.9, 3.9]) {
        G.box(s, 0.72, 0.52, 4.6, '#f1eadb', sx, 5.46, -3.0, { outline: 0.035 });
        G.box(s, 0.78, 0.3, 4.62, '#2f6f8f', sx, 5.42, -3.0, { outline: 0.02 });
      }
      // 神像基座
      G.box(s, 3.7, 0.5, 3.1, '#3f4a52', 0, 0.65, -2.5, { outline: 0.045 });
      G.box(s, 3.85, 0.12, 3.25, '#e8b63a', 0, 0.88, -2.5, { outline: 0.03 });
      G.box(s, 3.0, 0.1, 2.4, '#55616b', 0, 0.92, -2.5, {});
      // 橄榄林与柏树
      WU.oliveGrove(s, [[-8.4, -7.4, 1.05], [-6.2, -8.2, 1.0], [7.8, -7.8, 1.05], [8.4, 6.9, 0.95], [-8.4, 6.8, 0.95], [7.8, -2.6, 0.9]]);
      WU.cypressGrove(s, [[8.8, -6.2, 0.9], [8.8, -4.6, 0.8], [-8.8, -5.2, 0.9]]);
      // 溪流（后景）
      G.waterPlane(s, 24, 1.5, 0, 0.04, -11.1, '#4aa9c2', '#9fe3e0', 0.9);
      G.box(s, 24, 0.12, 0.5, '#d8c9ae', 0, 0.05, -10.25, { cast: false });
      // 工坊与工具
      WU.tent(s, -7.4, 8.3, '#f1e2c2');
      G.box(s, 1.0, 0.55, 0.7, '#9a6a3d', -5.8, 0.28, 5.4, { outline: 0.03, ry: 0.3 });
      G.box(s, 0.5, 0.35, 0.4, '#f4ecd9', -5.5, 0.72, 5.35, { outline: 0.025, ry: -0.2 });
      G.cyl(s, 0.08, 0.08, 0.5, 6, '#8a5a35', -6.2, 0.25, 5.9, { rz: 1.1 });
      // 橄榄枝花环架
      const wr = G.torus(s, 0.42, 0.1, '#6fa04a', 7.6, 0.55, 4.8, { rx: 0.2, outline: 0.03 });
      G.box(s, 0.16, 0.5, 0.16, '#e6dfd0', 7.6, 0.25, 4.8, { outline: 0.03 });
      // 小祭坛
      G.box(s, 1.2, 0.5, 0.9, '#e9e2d2', 6.8, 0.25, -0.4, { outline: 0.035 });
      G.sphere(s, 0.16, '#ffb347', 6.8, 0.66, -0.4, { emissive: 0xff7a00, emissiveIntensity: 1.0 });
      // 工人
      G.villager(s, 4.9, 1.0, { tunic: '#e8dcc4', hat: 'straw', tool: 'hammer', ry: -0.6, scale: 0.72 });
      G.villager(s, -5.0, 1.2, { tunic: '#c98555', hat: 'straw', tool: 'basket', ry: 0.6, scale: 0.72 });
      // 工坊漂浮的象牙尘
      ctx.goldDust = G.sparkField(s, { count: 24, w: 7, d: 6, h: 5.5, y0: 1.2, color: 0xffe9a8, size: 0.2, opacity: 0.55, seed: 37 });
      ctx.goldDust.points.position.set(0, 0, -2.4);
    },
    makeBuild(ctx) { return makeZeusBuild(ctx); }
  };

  function makeZeusBuild(ctx) {
    const root = ctx.buildRoot, PX = 0, PZ = -2.5, PY = 0.95;
    const statueRoot = new THREE.Group(); statueRoot.position.set(PX, PY, PZ); root.add(statueRoot);
    const parts = [
      { key: 'frame', name: '雪松木骨架', ico: '🪵', hint: '先立起承重的雪松木骨架，后面所有构件都要挂在它上面。' },
      { key: 'throne', name: '宝座与脚踏', ico: '🪑', hint: '骨架立好后，才能安装宝座、扶手与脚踏。' },
      { key: 'robe', name: '黄金长袍', ico: '👘', hint: '先有宝座，才能把黄金衣袍披在膝上。' },
      { key: 'torso', name: '象牙躯干与双臂', ico: '🦷', hint: '衣袍就位后，再装象牙雕刻的胸膛与双臂。' },
      { key: 'head', name: '面容与橄榄金冠', ico: '👑', hint: '躯干完成后，才轮到面容与橄榄枝金冠。' },
      { key: 'regalia', name: '胜利女神与权杖', ico: '🏆', hint: '最后，把尼刻与权杖放进神像手中。' }
    ];
    const displayOrder = [2, 4, 0, 3, 5, 1];
    const state = { placed: 0, done: false, anims: [], wrong: -1, hint: '', dropping: false };
    const groups = {};

    function buildParts() {
      // 0 骨架
      let g = new THREE.Group(); groups.frame = g; statueRoot.add(g);
      G.box(g, 2.2, 0.4, 1.6, '#5f3f26', 0, 0.55, 0, { outline: 0.035 });
      [[-0.95, -0.65], [0.95, -0.65], [-0.95, 0.55], [0.95, 0.55]].forEach(p => G.box(g, 0.22, 3.7, 0.22, '#6b4729', p[0], 2.3, p[1], { outline: 0.03 }));
      G.box(g, 2.1, 0.22, 0.22, '#6b4729', 0, 4.1, -0.65, { outline: 0.03 });
      G.box(g, 0.22, 0.22, 1.4, '#6b4729', -0.95, 3.4, 0, { outline: 0.03 });
      G.box(g, 0.22, 0.22, 1.4, '#6b4729', 0.95, 3.4, 0, { outline: 0.03 });
      // 1 宝座
      g = new THREE.Group(); groups.throne = g; statueRoot.add(g);
      G.box(g, 2.5, 2.9, 0.28, '#7a4c2a', 0, 2.75, -0.95, { outline: 0.04 });
      G.box(g, 2.1, 2.3, 0.08, '#8f5c34', 0, 2.72, -0.79, { outline: 0.02 });
      for (const sx of [-0.72, 0.72]) G.box(g, 0.16, 2.3, 0.1, '#e8b63a', sx, 2.72, -0.74, { outline: 0.02 });
      for (const sx of [-1.12, 1.12]) {
        G.box(g, 0.36, 0.42, 1.8, '#7a4c2a', sx, 1.82, -0.08, { outline: 0.035 });
        G.sphere(g, 0.22, '#e8b63a', sx, 2.06, 0.72, { outline: 0.03, ws: 10, hs: 8 });
      }
      G.box(g, 2.0, 0.24, 0.8, '#e8b63a', 0, 0.14, 1.22, { outline: 0.035 });
      G.box(g, 1.6, 0.06, 0.55, '#b9892c', 0, 0.28, 1.22, {});
      // 2 黄金长袍
      g = new THREE.Group(); groups.robe = g; statueRoot.add(g);
      G.cyl(g, 1.05, 1.32, 1.55, 8, '#e8b63a', 0, 0.98, 0.05, { outline: 0.04 });
      G.box(g, 2.25, 0.5, 1.45, '#f0c14a', 0, 1.88, 0.12, { outline: 0.035 });
      G.box(g, 2.0, 0.85, 0.45, '#dcab35', 0, 1.45, 0.82, { outline: 0.035 });
      for (const sx of [-0.6, -0.2, 0.2, 0.6]) G.box(g, 0.1, 1.2, 0.08, '#c9972b', sx, 1.0, 1.18, { rz: 0.08, cast: false });
      G.box(g, 1.2, 0.14, 0.16, '#2f6f8f', 0, 1.62, 1.03, {});
      // 3 象牙躯干与双臂
      g = new THREE.Group(); groups.torso = g; statueRoot.add(g);
      G.box(g, 1.65, 1.35, 0.95, '#f3e7cf', 0, 2.95, 0.02, { outline: 0.04 });
      G.sphere(g, 0.42, '#f3e7cf', -0.78, 3.4, 0.02, { outline: 0.035, ws: 12, hs: 9 });
      G.sphere(g, 0.42, '#f3e7cf', 0.78, 3.4, 0.02, { outline: 0.035, ws: 12, hs: 9 });
      // 斜披金带
      G.box(g, 0.34, 1.65, 0.1, '#e8b63a', 0.02, 2.98, 0.51, { rz: -0.62, outline: 0.025 });
      // 右臂（画面左侧）向前托起
      G.box(g, 0.42, 1.0, 0.42, '#f3e7cf', -1.1, 3.1, 0.18, { rx: -0.38, outline: 0.035 });
      G.box(g, 0.36, 0.36, 1.05, '#f3e7cf', -1.34, 2.86, 0.75, { outline: 0.035 });
      G.sphere(g, 0.2, '#f3e7cf', -1.34, 2.9, 1.34, { outline: 0.03, scale: [1, 0.65, 1.15], ws: 10, hs: 8 });
      // 左臂（画面右侧）握杖
      G.box(g, 0.42, 0.95, 0.42, '#f3e7cf', 1.1, 3.1, 0.12, { rx: -0.3, outline: 0.035 });
      G.box(g, 0.36, 0.36, 0.92, '#f3e7cf', 1.32, 2.84, 0.52, { outline: 0.035 });
      G.sphere(g, 0.2, '#f3e7cf', 1.34, 2.86, 0.98, { outline: 0.03, ws: 10, hs: 8 });
      // 4 头部与金冠
      g = new THREE.Group(); groups.head = g; statueRoot.add(g);
      G.cyl(g, 0.28, 0.32, 0.32, 10, '#ecd9b8', 0, 3.72, 0.02, { outline: 0.03 });
      G.sphere(g, 0.56, '#f5ead4', 0, 4.22, 0.02, { outline: 0.045, scale: [1, 1.08, 0.96], ws: 18, hs: 14 });
      // 头发与胡须
      G.sphere(g, 0.6, '#d9c7a3', 0, 4.36, -0.08, { outline: 0.035, scale: [1, 0.88, 0.95], ws: 14, hs: 10 });
      G.sphere(g, 0.42, '#e2d2b2', 0, 3.86, 0.42, { outline: 0.035, scale: [1.15, 0.9, 0.7], ws: 12, hs: 9 });
      G.sphere(g, 0.3, '#e2d2b2', 0, 4.08, 0.46, { outline: 0.03, scale: [1.3, 0.45, 0.6], ws: 10, hs: 8 });
      // 眼睛
      for (const sx of [-1, 1]) {
        G.sphere(g, 0.055, '#2a211a', sx * 0.2, 4.26, 0.52, { ws: 8, hs: 6, cast: false });
        G.sphere(g, 0.07, '#d9c7a3', sx * 0.2, 4.36, 0.5, { ws: 8, hs: 6, cast: false, scale: [1.5, 0.45, 0.5] });
      }
      G.box(g, 0.14, 0.24, 0.18, '#ead9b8', 0, 4.18, 0.55, { cast: false });
      // 橄榄金冠
      const wreath = G.torus(g, 0.52, 0.085, '#e8b63a', 0, 4.5, 0.0, { rx: 1.38, outline: 0.03 });
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2;
        G.sphere(g, 0.1, i % 2 ? '#6fa04a' : '#f0c14a', Math.cos(a) * 0.55, 4.53 + Math.sin(a * 2) * 0.03, Math.sin(a) * 0.36 - 0.02, { scale: [1.4, 0.5, 0.8], ws: 7, hs: 5, outline: 0.02, ry: a });
      }
      // 5 圣物
      g = new THREE.Group(); groups.regalia = g; statueRoot.add(g);
      // 胜利女神尼刻
      G.cyl(g, 0.1, 0.2, 0.62, 8, '#f0c14a', -1.34, 3.3, 1.34, { outline: 0.03 });
      G.sphere(g, 0.13, '#f0c14a', -1.34, 3.7, 1.34, { outline: 0.025, ws: 8, hs: 6 });
      for (const sx of [-1, 1]) G.box(g, 0.44, 0.2, 0.07, '#f7d470', -1.34 + sx * 0.3, 3.5, 1.24, { rz: sx * 0.7, ry: sx * 0.4, outline: 0.025 });
      // 权杖与鹰
      G.cyl(g, 0.075, 0.075, 4.1, 8, '#e8b63a', 1.42, 2.85, 1.0, { outline: 0.03 });
      G.sphere(g, 0.18, '#f0c14a', 1.42, 4.98, 1.0, { outline: 0.03, ws: 10, hs: 8 });
      G.box(g, 0.62, 0.16, 0.22, '#f0c14a', 1.42, 5.12, 1.0, { outline: 0.025 });
      G.cone(g, 0.12, 0.3, 5, '#f0c14a', 1.42, 5.28, 1.0, { outline: 0.02 });
      Object.values(groups).forEach(gr => { gr.visible = false; });
    }
    buildParts();

    function placePart(idx) {
      if (idx !== state.placed || state.done || state.dropping) return;
      const p = parts[idx], gr = groups[p.key];
      gr.visible = true;
      gr.position.set(0, 2.6, 2.0); gr.scale.setScalar(0.82);
      state.anims.push({ g: gr, t: 0, dur: 0.52, from: new THREE.Vector3(0, 2.6, 2.0), fromS: 0.82 });
      state.placed++;
      state.dropping = true;
      state.wrong = -1; state.hint = '';
      G.audio.place(14 + idx * 6);
      G.audio.tone(660 + idx * 70, 0.28, { type: 'triangle', vol: 0.28, delay: 0.08 });
      G.spawnBurst(root, new THREE.Vector3(PX, PY + 2.2 + idx * 0.4, PZ + 0.5), 0xffd77a, { count: 16, power: 2.4, size: 0.32 });
      syncUI();
      if (state.placed >= parts.length) {
        setTimeout(() => {
          if (state.done) return;
          state.done = true;
          G.spawnBurst(root, new THREE.Vector3(PX, PY + 3.4, PZ + 0.6), 0xffe08a, { count: 56, power: 4.6, size: 0.42, life: 1.6 });
          ctx.setGuide('神像落成！象牙与黄金在昏暗的内殿里亮了起来。');
          ctx.finishBuild(6);
        }, 700);
      }
    }
    function clickPart(idx) {
      if (state.done || state.dropping || ctx.paused) return;
      if (idx === state.placed) { placePart(idx); return; }
      state.wrong = idx; state.hint = parts[state.placed].hint;
      G.audio.error();
      ctx.refreshPanel();
      setTimeout(() => { if (state.wrong === idx) { state.wrong = -1; ctx.refreshPanel(); } }, 900);
    }
    function syncUI() {
      const c = document.getElementById('zeusCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('zeusBar'); if (bar) bar.style.width = (state.placed / parts.length * 100) + '%';
    }
    return {
      activate() { ctx.buildClickables = []; },
      panel() {
        const btns = displayOrder.map(idx => {
          const p = parts[idx], done = idx < state.placed;
          return `<button class="part-btn ${done ? 'correct' : ''} ${state.wrong === idx ? 'wrong' : ''}" data-baction="part" data-idx="${idx}" ${done ? 'disabled' : ''}><span class="pb-ico">${p.ico}</span><span>${p.name}</span>${done ? '<span class="pb-check">✓</span>' : ''}</button>`;
        }).join('');
        return `<div class="build-lead"><span class="bl-ico">🏛️</span><p>菲迪亚斯的神像不是一整块材料雕成的。从上方构件中，按<b>正确的结构顺序</b>选出下一件，它会飞到基座上就位。</p></div>
          <div class="big-count"><b id="zeusCount">${state.placed}</b><span>/ ${parts.length} 组构件</span><em>骨架 → 饰面</em></div>
          <div class="progress-bar"><i id="zeusBar" style="width:${state.placed / parts.length * 100}%"></i></div>
          <div class="part-grid">${btns}</div>
          ${state.hint ? `<div class="quiz-feedback bad" style="margin-top:10px"><b>✗ 顺序不对</b>${state.hint}</div>` : `<div class="quiz-hint"><span>💡</span><span>想一想：哪一件必须先承受重量，后面才能把象牙与黄金挂上去？</span></div>`}`;
      },
      footer() {
        if (state.done) return `<button class="btn btn-primary" disabled>神像已落成</button>`;
        return `<button class="btn btn-primary" disabled>${state.dropping ? '构件正在就位…' : (state.placed === 0 ? '从上方选出第一件构件' : '从上方选出下一件构件')}</button>`;
      },
      bind() {
        document.querySelectorAll('[data-baction="part"]').forEach(el => el.addEventListener('click', () => clickPart(Number(el.dataset.idx))));
      },
      onAction() {},
      onSpace() {},
      update(dt, t) {
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeBack(k);
          a.g.position.lerpVectors(a.from, new THREE.Vector3(0, 0, 0), e);
          a.g.scale.setScalar(G.lerp(a.fromS, 1, G.easeOut(k)));
          if (k >= 1) {
            a.g.position.set(0, 0, 0); a.g.scale.setScalar(1);
            state.anims.splice(i, 1);
            state.dropping = false;
            ctx.refreshPanel();
            if (state.placed < parts.length) ctx.setGuide(`「${parts[state.placed - 1].name}」就位！继续选出下一件构件。`);
          }
        }
        if (ctx.goldDust) ctx.goldDust.update(t, dt);
      }
    };
  }

  /* ======================================================================
     4. 阿耳忒弥斯神庙
     ====================================================================== */
  WONDER_SCENES.temple = {
    chapterTag: 'EPHESUS · ARTEMISION',
    spawn: [0, 7.2],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 18.0 }],
    obstacles: [{ x: 0, z: -3.0, w: 11.1, d: 6.1 }],
    strata: ['#9fc47a', '#c2a377', '#8d7458'],
    sky: 0xfff7e6, ground: 0x8fa07a, sun: 0xfff2d8, sunI: 1.08, hemi: 0.9,
    spark: { color: 0xd8f4ff, count: 56, size: 0.24, opacity: 0.62 },
    map: { bg: '#c9d8b2', water: [{ x: -12, z: -12, w: 2.8, d: 24 }] },
    build(ctx) {
      const s = ctx.scene;
      // 爱琴海
      G.waterPlane(s, 2.8, 24, -10.6, 0.05, 0, '#2c9bb9', '#7fe0e2', 0.95);
      G.box(s, 2.0, 0.1, 24, '#d9c79a', -8.75, 0.03, 0, { cast: false });
      G.box(s, 0.35, 0.14, 24, '#c2ad82', -9.78, 0.04, 0, { cast: false });
      // 沼泽芦苇
      WU.reeds(s, [[-9.35, 6.6, 1.0], [-9.3, 5.2, 0.9], [-9.4, 3.6, 0.85], [-9.35, -1.0, 0.95], [-9.4, -4.6, 0.85], [-9.3, -7.6, 0.9], [-8.3, 5.9, 0.8]]);
      // 三级台基
      G.box(s, 11.0, 0.3, 6.0, '#e4ded0', 0, 0.15, -3.0, { outline: 0.045 });
      G.box(s, 10.4, 0.3, 5.4, '#ece6d8', 0, 0.45, -3.0, { outline: 0.035 });
      G.box(s, 9.8, 0.3, 4.8, '#f3eee2', 0, 0.75, -3.0, { outline: 0.035 });
      // 内殿墙
      G.box(s, 6.4, 3.4, 0.42, '#f1ece0', 0, 2.6, -4.9, { outline: 0.04 });
      G.box(s, 6.5, 0.3, 0.48, '#3a7c99', 0, 3.9, -4.9, { outline: 0.025 });
      WU.arch(s, 1.35, 2.4, 0.12, '#38586a', 0, 0.92, -4.66);
      G.sphere(s, 0.3, '#e8b63a', 0, 2.1, -4.45, { outline: 0.03, ws: 10, hs: 8 });
      // 内殿两侧壁柱
      for (const sx of [-2.9, 2.9]) {
        G.cyl(s, 0.28, 0.32, 3.2, 10, '#ece6d8', sx, 2.52, -4.45, { outline: 0.03 });
        G.box(s, 0.8, 0.24, 0.8, '#e4ded0', sx, 4.2, -4.45, { outline: 0.025 });
      }
      // 脚手架（右后）
      const sc = new THREE.Group(); s.add(sc);
      [[6.2, -5.3], [7.4, -5.3], [6.2, -3.6], [7.4, -3.6]].forEach(p => G.cyl(sc, 0.08, 0.1, 3.2, 6, '#a57a4a', p[0], 1.6, p[1], { outline: 0.025 }));
      G.box(sc, 1.5, 0.12, 0.14, '#b98a56', 6.8, 1.5, -5.3, { outline: 0.02 });
      G.box(sc, 1.5, 0.12, 0.14, '#b98a56', 6.8, 2.9, -5.3, { outline: 0.02 });
      G.box(sc, 1.5, 0.12, 0.14, '#b98a56', 6.8, 2.9, -3.6, { outline: 0.02 });
      G.box(sc, 0.14, 0.12, 1.9, '#b98a56', 6.2, 2.95, -4.45, { outline: 0.02 });
      G.box(sc, 0.14, 0.12, 1.9, '#b98a56', 7.4, 1.55, -4.45, { outline: 0.02 });
      // 柏树、橄榄树
      WU.cypressGrove(s, [[-8.6, -7.8, 1.05], [-7.4, -8.4, 0.95], [8.6, -8.0, 1.0], [8.7, -3.2, 0.9], [8.5, 1.8, 0.85], [-8.5, -4.4, 0.9]]);
      WU.oliveGrove(s, [[8.4, 7.4, 0.95], [-8.4, 7.8, 0.95], [8.2, 4.4, 0.85]]);
      // 石料与工具
      [[-7.9, -1.4, 0.95, 0.7], [8.0, 0.2, 0.9, 0.65], [-8.0, 4.2, 0.8, 0.6]].forEach(b => G.box(s, b[2], 0.7, b[3], '#f1ece0', b[0], 0.38, b[1], { outline: 0.04, ry: 0.2 }));
      G.box(s, 0.5, 0.4, 0.42, '#f4f0e6', 8.0, 1.0, 0.2, { outline: 0.035, ry: -0.2 });
      // 木销与铅片箱
      G.box(s, 0.9, 0.5, 0.6, '#a57a4a', 6.7, 0.26, 6.4, { outline: 0.035, ry: 0.3 });
      // 工人
      G.villager(s, 3.4, 1.2, { tunic: '#e8dcc4', hat: 'straw', tool: 'hammer', ry: -0.4, scale: 0.72 });
      G.villager(s, -3.0, 1.4, { tunic: '#5f8fa8', hat: 'cap', hatColor: '#2f5f7a', tool: 'basket', ry: 0.5, scale: 0.72 });
      // 白色大理石浮尘
      ctx.goldDust = G.sparkField(s, { count: 22, w: 10, d: 4, h: 6, y0: 0.8, color: 0xf4fbff, size: 0.2, opacity: 0.5, seed: 41 });
      ctx.goldDust.points.position.set(0, 0, -1.5);
    },
    makeBuild(ctx) { return makeTempleBuild(ctx); }
  };

  function makeTempleBuild(ctx) {
    const root = ctx.buildRoot, CX = 0, CZ = -1.1, BY = 0.9, DH = 1.08, SP = 1.1, COLN = 6;
    const colX = [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0];
    const state = { phase: 'drums', counts: [0, 0, 0, 0, 0, 0], total: 0, roof: 0, quakeT: -1, quakeDone: false, done: false, anims: [], dropping: 0, wrongRoof: false };
    const cols = [], colHits = [], ghostDrums = [], roofPieces = [], roofGhosts = [], roofGroup = new THREE.Group(); let roofHit = null;
    roofGroup.position.set(0, BY, CZ); root.add(roofGroup);
    const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.42, depthWrite: false });
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

    for (let i = 0; i < COLN; i++) {
      const g = new THREE.Group(); g.position.set(colX[i], BY, CZ); root.add(g);
      const drums = [];
      for (let k = 0; k < 3; k++) {
        const d = G.cyl(g, 0.40 - k * 0.012, 0.43 - k * 0.012, DH, 12, ['#f4f0e6', '#ece7db', '#f7f3ea'][k], 0, k * SP + 0.54, 0, { outline: 0.035 });
        d.visible = false; drums.push(d);
      }
      const abacus = G.box(g, 0.98, 0.26, 0.98, '#f1ece0', 0, 3.3 + 0.14, 0, { outline: 0.035 }); abacus.visible = false;
      cols.push({ g, drums, abacus, baseY: BY });
      // 柱础环
      const ring = G.glowRing(root, colX[i], BY + 0.02, CZ, 0xffb347, 0.72); ring.mat.opacity = 0.75;
      const gd = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, DH, 12), ghostMat);
      gd.position.set(colX[i], BY + 0.54, CZ); gd.visible = false; root.add(gd);
      ghostDrums.push({ mesh: gd, ring });
      // 点击球
      const h = new THREE.Mesh(new THREE.BoxGeometry(1.25, 4.2, 1.25), hitMat);
      h.position.set(colX[i], BY + 2.0, CZ); h.userData.click = () => placeDrum(i);
      root.add(h); colHits.push(h);
      ctx.buildClickables.push(h);
    }
    // 屋顶构件
    function buildRoof() {
      const arch = G.box(roofGroup, 9.9, 0.5, 0.95, '#f1ece0', 0, 3.56 + 0.25, 0, { outline: 0.04 }); arch.visible = false; roofPieces.push(arch);
      const frieze = G.box(roofGroup, 10.1, 0.42, 1.05, '#e9e3d6', 0, 4.06 + 0.21, 0, { outline: 0.04 }); frieze.visible = false; roofPieces.push(frieze);
      // 中楣蓝色饰带与金色小饰
      for (let i = -4; i <= 4; i++) { const d = G.box(frieze, 0.34, 0.2, 0.06, '#3a7c99', i * 1.02, 0, 0.55, { cast: false }); }
      const ped = new THREE.Group(); roofGroup.add(ped); ped.visible = false;
      G.triPrism(ped, 10.6, 1.55, 0.95, '#f6f1e6', 0, 4.48, 0, { outline: 0.04 });
      G.triPrism(ped, 7.6, 0.95, 0.08, '#3a7c99', 0, 4.72, 0.5, {});
      for (const sx of [-5.1, 0, 5.1]) G.sphere(ped, 0.22, '#e8b63a', sx, sx === 0 ? 6.12 : 4.66, 0.1, { outline: 0.03 });
      roofPieces.push(ped);
      // 幽灵
      const g1 = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.5, 0.95), ghostMat); g1.visible = false; roofGroup.add(g1);
      const g2 = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.42, 1.05), ghostMat); g2.visible = false; roofGroup.add(g2);
      const g3 = new THREE.Mesh(new THREE.ConeGeometry(5.8, 1.6, 4), ghostMat); g3.rotation.y = Math.PI / 4; g3.visible = false; roofGroup.add(g3);
      roofGhosts.push({ m: g1, y: 3.81 }, { m: g2, y: 4.27 }, { m: g3, y: 5.25 });
      roofHit = new THREE.Mesh(new THREE.BoxGeometry(10.4, 3.2, 2.2), hitMat);
      roofHit.position.set(0, BY + 4.9, CZ); roofHit.userData.click = () => placeRoof();
      roofHit.visible = false; root.add(roofHit);
    }
    buildRoof();

    function refreshGhosts() {
      ghostDrums.forEach((gd, i) => {
        const active = state.phase === 'drums' && state.counts[i] < 3 && state.dropping === 0;
        gd.mesh.visible = active;
        gd.ring.group.visible = state.phase === 'drums' && state.counts[i] < 3;
        if (active) gd.mesh.position.y = BY + state.counts[i] * SP + 0.54 + 0.1 + Math.sin(ctx.time * 3 + i) * 0.05;
      });
      roofGhosts.forEach((rg, k) => { rg.m.visible = state.phase === 'roof' && k === state.roof && state.dropping === 0; if (rg.m.visible) rg.m.position.y = rg.y + Math.sin(ctx.time * 3) * 0.06; });
      if (roofHit) { roofHit.visible = state.phase === 'roof'; if (state.phase === 'roof') { if (!ctx.buildClickables.includes(roofHit)) ctx.buildClickables.push(roofHit); } else ctx.buildClickables = ctx.buildClickables.filter(h => h !== roofHit); }
      // 柱础 hit 只在 drums 阶段有效
      colHits.forEach(h => { h.userData.click = state.phase === 'drums' ? () => placeDrum(colHits.indexOf(h)) : null; });
    }
    function placeDrum(i) {
      if (state.phase !== 'drums' || state.dropping > 0 || ctx.paused) return;
      // 轮转：如果点击的柱子已满，找下一根未满的
      let idx = i;
      if (state.counts[idx] >= 3) { idx = state.counts.findIndex(c => c < 3); if (idx < 0) return; }
      const k = state.counts[idx], c = cols[idx], d = c.drums[k];
      d.visible = true; d.position.y = k * SP + 0.54 + 3.6; d.scale.setScalar(0.86);
      state.anims.push({ m: d, t: 0, dur: 0.34, fromY: k * SP + 0.54 + 3.6, toY: k * SP + 0.54, fromS: 0.86, col: idx, k });
      state.counts[idx]++; state.total++; state.dropping = idx + 1;
      G.audio.place(state.total);
      G.spawnBurst(root, new THREE.Vector3(colX[idx], BY + k * SP + 0.4, CZ), 0xfff3d0, { count: 8, power: 1.6, size: 0.26, life: 0.7 });
      refreshGhosts(); syncUI();
    }
    function placeRoof() {
      if (state.phase !== 'roof' || state.dropping > 0 || ctx.paused || state.roof >= 3) return;
      const k = state.roof, p = roofPieces[k];
      p.visible = true;
      if (k < 2) {
        p.position.y += 3.2; state.anims.push({ m: p, t: 0, dur: 0.4, fromY: p.position.y, toY: p.position.y - 3.2, fromS: 1, roof: true });
      } else {
        // ped 是 Group，子几何已自带 4.48 的底部高度；Group 自身只需从空中落回 0
        p.position.y = 3.6; p.scale.setScalar(0.85);
        state.anims.push({ m: p, t: 0, dur: 0.5, fromY: 3.6, toY: 0, fromS: 0.85, roof: true });
      }
      state.roof++; state.dropping = 9;
      G.audio.place(24 + k * 4);
      G.spawnBurst(root, new THREE.Vector3(0, BY + 4.8, CZ), 0xfff3d0, { count: 14, power: 2.2, size: 0.3 });
      refreshGhosts(); syncUI();
    }
    function startQuake() {
      if (state.phase !== 'quake' || state.quakeT >= 0 || state.done) return;
      state.quakeT = 0; ctx.shake = 0.16;
      G.audio.whoosh(); G.audio.noise(1.6, 0.22); G.audio.tone(70, 2.2, { type: 'sine', vol: 0.55, to: 40 });
      ctx.setGuide('地震来了！看——柱鼓轻轻错动，又把力量卸掉了……');
      ctx.refreshPanel();
    }
    function syncUI() {
      const c = document.getElementById('tmpDrums'); if (c) c.textContent = state.total;
      const bar = document.getElementById('tmpBar'); if (bar) bar.style.width = (state.total / 18 * 100) + '%';
      document.querySelectorAll('.col-pip').forEach((el, i) => {
        const n = state.counts[i]; el.innerHTML = `${n}/3`; el.classList.toggle('done', n >= 3);
      });
      const rb = document.querySelector('[data-baction="drum"]'); if (rb) rb.disabled = state.total >= 18 || state.dropping > 0;
      const rb2 = document.querySelector('[data-baction="roof"]'); if (rb2) rb2.disabled = state.roof >= 3 || state.dropping > 0;
      const qb = document.querySelector('[data-baction="quake"]'); if (qb) qb.disabled = state.quakeT >= 0;
    }
    function finishAnim(a) {
      if (a.col !== undefined) {
        const c = cols[a.col];
        if (state.counts[a.col] >= 3) {
          c.abacus.visible = true; c.abacus.position.y = 3.3 + 0.14 + 3.0; c.abacus.scale.setScalar(0.8);
          state.anims.push({ m: c.abacus, t: 0, dur: 0.28, fromY: 3.3 + 0.14 + 3.0, toY: 3.3 + 0.14, fromS: 0.8, abacus: true });
        }
        state.dropping = 0;
        refreshGhosts();
        if (state.total >= 18 && state.phase === 'drums') {
          state.phase = 'roof'; refreshGhosts(); ctx.refreshPanel();
          ctx.setGuide('六根柱子都立起来了！接着安装额枋、中楣和山花。');
          ctx.toast('🏛️', '柱廊完成！', '十八段柱鼓全部就位，接下来封顶。');
        } else { ctx.refreshPanel(); }
      } else if (a.roof) {
        state.dropping = 0; refreshGhosts();
        if (state.roof >= 3) {
          state.phase = 'quake'; refreshGhosts(); ctx.refreshPanel();
          ctx.setGuide('神庙封顶了！点击“进行地震测试”，看看它能不能站稳。');
          ctx.toast('⛰️', '山花就位！', '最后一步：让大地晃一晃，检验柔性接头的本事。');
        } else ctx.refreshPanel();
      } else if (a.abacus) {
        // 柱头落定，无需刷新面板
      }
    }
    return {
      activate() { refreshGhosts(); },
      panel() {
        if (state.phase === 'drums') {
          const pips = colX.map((x, i) => `<div class="stage-line"><span class="sl-dot ${state.counts[i] >= 3 ? 'done' : ''}" style="${state.counts[i] >= 3 ? 'background:#62c27c;border-color:#1f5c37' : ''}"></span><span>第 ${i + 1} 根柱</span><em class="col-pip ${state.counts[i] >= 3 ? 'done' : ''}" style="font-style:normal;margin-left:auto;font-size:11px;color:#8a7657">${state.counts[i]}/3</em></div>`).join('');
          return `<div class="build-lead"><span class="bl-ico">🏛️</span><p>每根柱子由三段大理石柱鼓叠成，柱鼓中心用木销定位，接缝垫铅片。先点击发光的柱础，把六根柱子都叠到三段高。</p></div>
            <div class="big-count"><b id="tmpDrums">${state.total}</b><span>/ 18 段柱鼓</span><em>六柱 · 每柱三段</em></div>
            <div class="progress-bar"><i id="tmpBar" style="width:${state.total / 18 * 100}%"></i></div>
            <div class="stage-list" style="margin-top:10px">${pips}</div>
            <div class="quiz-hint"><span>💡</span><span>点击沙盘里的任意柱础放上一段柱鼓；也可以按空格，让工匠依次把柱鼓放到下一根未完成的柱子上。</span></div>`;
        }
        if (state.phase === 'roof') {
          const names = ['额枋 · 横梁', '中楣 · 饰带', '山花 · 三角顶'];
          const icos = ['➖', '🎨', '🔺'];
          return `<div class="build-lead"><span class="bl-ico">🧱</span><p>柱廊已经就位。现在按顺序把横梁、饰带和三角山花架到柱顶，把六根柱子连成一个整体。</p></div>
            <div class="big-count"><b>${state.roof}</b><span>/ 3 件屋顶构件</span><em>自下而上</em></div>
            <div class="chips" style="margin-top:10px">${names.map((n, i) => `<button class="chip ${i < state.roof ? 'correct' : ''}" data-baction="roofPick" data-idx="${i}" ${i < state.roof ? 'disabled' : ''}><span class="chip-ico">${i < state.roof ? '✓' : icos[i]}</span><span>${n}<small>${i === state.roof ? '下一件就装它' : (i < state.roof ? '已就位' : '等下面的构件装好再放')}</small></span></button>`).join('')}</div>`;
        }
        if (state.phase === 'quake') {
          const done = state.quakeT >= 0;
          return `<div class="build-lead"><span class="bl-ico">🌍</span><p>以弗所位于地震带。柱鼓之间没有用水泥粘死，而是靠木销定位、铅片缓冲。现在模拟一次地震，检验这套“柔性接头”。</p></div>
            <div class="stage-list">
              <div class="stage-line done"><span class="sl-dot"></span><span>柱鼓 18 段 · 铅片与木销就位</span><em>✓</em></div>
              <div class="stage-line done"><span class="sl-dot"></span><span>额枋、中楣、山花</span><em>✓</em></div>
              <div class="stage-line ${state.quakeDone ? 'done' : ''}"><span class="sl-dot"></span><span>抗震测试</span><em>${state.quakeDone ? '通过' : (done ? '摇晃中…' : '待测试')}</em></div>
            </div>
            <div class="quiz-hint"><span>💡</span><span>点击下方按钮（或按空格）开始测试。观察柱子如何轻轻摇晃，再把地震的能量“卸”掉。</span></div>`;
        }
        return '';
      },
      footer() {
        if (state.phase === 'drums') return `<button class="btn btn-primary" data-baction="drum" ${state.total >= 18 || state.dropping > 0 ? 'disabled' : ''}>放上一段柱鼓（空格）</button>`;
        if (state.phase === 'roof') return `<button class="btn btn-primary" data-baction="roof" ${state.roof >= 3 || state.dropping > 0 ? 'disabled' : ''}>安装下一件屋顶构件（空格）</button>`;
        if (state.phase === 'quake') return `<button class="btn btn-primary" data-baction="quake" ${state.quakeT >= 0 ? 'disabled' : ''}>${state.quakeT >= 0 ? '大地正在摇晃…' : '进行地震测试（空格）'}</button>`;
        return `<button class="btn btn-primary" disabled>神庙经受住了考验</button>`;
      },
      bind() {
        document.querySelectorAll('[data-baction="roofPick"]').forEach(el => el.addEventListener('click', () => {
          const i = Number(el.dataset.idx);
          if (i === state.roof) placeRoof();
          else { G.audio.error(); ctx.toast('🧱 顺序不对', '屋顶要自下而上安装：先额枋，再中楣，最后才是山花。'); }
        }));
      },
      onAction(action) {
        if (action === 'drum') { const idx = state.counts.findIndex(c => c < 3); if (idx >= 0) placeDrum(idx); }
        else if (action === 'roof') placeRoof();
        else if (action === 'quake') startQuake();
      },
      onSpace() {
        if (state.phase === 'drums') { const idx = state.counts.findIndex(c => c < 3); if (idx >= 0) placeDrum(idx); }
        else if (state.phase === 'roof') placeRoof();
        else if (state.phase === 'quake') startQuake();
      },
      update(dt, t) {
        // 幽灵闪烁
        ghostMat.opacity = 0.3 + Math.sin(t * 4.2) * 0.12;
        if (state.phase === 'drums') ghostDrums.forEach((gd, i) => { if (gd.mesh.visible) gd.mesh.position.y = BY + state.counts[i] * SP + 0.64 + Math.sin(t * 3 + i) * 0.05; });
        if (state.phase === 'roof') roofGhosts.forEach((rg, k) => { if (rg.m.visible) rg.m.position.y = rg.y + Math.sin(t * 3) * 0.06; });
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeOut(k);
          a.m.position.y = G.lerp(a.fromY, a.toY, e);
          a.m.scale.setScalar(G.lerp(a.fromS, 1, Math.min(1, k * 1.4)));
          if (k >= 1) { a.m.position.y = a.toY; a.m.scale.setScalar(1); state.anims.splice(i, 1); finishAnim(a); }
        }
        // 地震
        if (state.quakeT >= 0 && !state.quakeDone) {
          state.quakeT += dt;
          const qt = state.quakeT, decay = Math.exp(-qt * 0.95);
          cols.forEach((c, i) => { c.g.rotation.z = Math.sin(qt * 15 + i * 0.55) * 0.028 * decay; c.g.position.x = colX[i] + Math.sin(qt * 15 + i * 0.55) * 0.02 * decay; });
          roofGroup.rotation.z = Math.sin(qt * 15 + 0.3) * 0.016 * decay;
          roofGroup.position.x = Math.sin(qt * 15 + 0.3) * 0.05 * decay;
          if (qt > 2.7) {
            state.quakeDone = true; ctx.shake = 0;
            cols.forEach((c, i) => { c.g.rotation.z = 0; c.g.position.x = colX[i]; });
            roofGroup.rotation.z = 0; roofGroup.position.x = 0;
            state.done = true; state.phase = 'done';
            G.audio.fanfare();
            G.spawnBurst(root, new THREE.Vector3(0, BY + 5.2, CZ), 0xffe08a, { count: 54, power: 4.4, size: 0.42, life: 1.6 });
            ctx.setGuide('地震过去了，神庙只轻轻晃了晃，又稳稳站住。');
            ctx.finishBuild(22);
          }
        }
        if (ctx.goldDust) ctx.goldDust.update(t, dt);
      }
    };
  }

})();
