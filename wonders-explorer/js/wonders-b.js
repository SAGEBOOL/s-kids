/* 方寸奇迹 · 奇迹沙盘与建造玩法（下）：摩索拉斯陵墓 / 罗德岛巨像 / 亚历山大灯塔 / 兵马俑 */
(function () {
  const G = window.G;
  const WONDER_SCENES = window.WONDER_SCENES;
  const WU = window.WU;
  const DEG = Math.PI / 180;

  /* ======================================================================
     5. 摩索拉斯陵墓
     ====================================================================== */
  WONDER_SCENES.mausoleum = {
    chapterTag: 'HALICARNASSUS · CARIA',
    spawn: [0, 6.4],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 16.6 }],
    obstacles: [{ x: 0, z: -2.8, w: 10.1, d: 8.2 }],
    strata: ['#8fb56a', '#c7a074', '#8a6a4c'],
    sky: 0xfff4e0, ground: 0x8c9a6c, sun: 0xfff0d0, sunI: 1.08, hemi: 0.92,
    spark: { color: 0xfff2cc, count: 56, size: 0.24, opacity: 0.62 },
    map: { bg: '#c9d6a4', water: [{ x: -12, z: 8.75, w: 24, d: 3.25 }] },
    build(ctx) {
      const s = ctx.scene;
      // 海港（前景）
      G.waterPlane(s, 24, 3.25, 0, 0.05, 10.38, '#2c9bb9', '#7fe0e2', 0.95);
      G.box(s, 23.6, 0.72, 0.4, '#d8c9ae', 0, 0.16, 8.62, { outline: 0.04 });
      for (let i = -11; i <= 11; i += 1.1) G.box(s, 0.5, 0.16, 0.5, '#c4b393', i, 0.58, 8.62, { outline: 0.02 });
      WU.pathStrip(s, [[-9.2, 8.0], [9.2, 8.0]], 1.0, '#eadcc0', 0.02, 0.06);
      // 港内帆船
      G.ship(s, -6.4, 0.06, 10.25, { scale: 0.9, ry: 0.2, hull: '#8a5a35', sail: '#fff3d6' });
      G.ship(s, 6.2, 0.06, 10.4, { scale: 0.8, ry: -0.3, hull: '#7a4e2d', sail: '#f3dfb8' });
      // 地基
      G.box(s, 10.3, 0.14, 8.4, '#cbb99a', 0, 0.07, -2.8, { cast: false });
      [[-4.9, -6.7], [4.9, -6.7], [-4.9, 1.1], [4.9, 1.1]].forEach(p => {
        G.cyl(s, 0.07, 0.09, 1.3, 6, '#a57a4a', p[0], 0.65, p[1], { outline: 0.025 });
        G.sphere(s, 0.11, '#f39a2e', p[0], 1.35, p[1], { outline: 0.02, ws: 7, hs: 5 });
      });
      WU.pathStrip(s, [[-4.9, -6.7], [-4.9, 1.1], [4.9, 1.1], [4.9, -6.7], [-4.9, -6.7]], 0.07, '#e9d8b4', 1.22, 0.05);
      // 后排民居
      WU.house(s, -7.4, -10.3, 2.3, 1.5, 1.25, '#f1e8d6', '#c96a4a', { door: '#4a6a8a', windows: true });
      WU.house(s, -4.6, -10.5, 2.1, 1.4, 1.1, '#eadfca', '#bf6144', { door: '#4a6a8a', windows: true });
      WU.house(s, -1.8, -10.4, 2.3, 1.5, 1.3, '#f4ecdb', '#c96a4a', { door: '#4a6a8a', windows: true });
      WU.house(s, 1.2, -10.5, 2.1, 1.4, 1.1, '#efe4d0', '#bf6144', { door: '#4a6a8a', windows: true });
      WU.house(s, 4.0, -10.3, 2.3, 1.5, 1.25, '#f1e8d6', '#c96a4a', { door: '#4a6a8a', windows: true });
      WU.house(s, 6.8, -10.4, 2.1, 1.4, 1.15, '#eadfca', '#bf6144', { door: '#4a6a8a', windows: true });
      // 柏树与橄榄
      WU.cypressGrove(s, [[-8.8, -7.8, 1.05], [-8.9, 2.4, 0.95], [-8.8, 5.8, 0.9], [8.8, -8.0, 1.0], [8.9, 0.4, 0.9], [8.8, 4.2, 0.95], [8.9, 7.2, 0.9]]);
      WU.oliveGrove(s, [[-8.8, -4.8, 0.85], [8.9, -3.6, 0.85]]);
      // 集市帐篷与石料
      WU.tent(s, -8.0, 7.1, '#f3e3c4');
      G.box(s, 0.95, 0.7, 0.8, '#f1ece0', 8.1, 0.38, -0.4, { outline: 0.04, ry: 0.3 });
      G.box(s, 0.7, 0.55, 0.6, '#e8e1d3', 8.1, 1.0, -0.35, { outline: 0.035, ry: -0.15 });
      G.box(s, 0.9, 0.6, 0.7, '#6f8a78', -8.0, 0.34, 0.4, { outline: 0.04, ry: 0.2 });
      G.cyl(s, 0.3, 0.26, 0.5, 8, '#b9834a', -7.9, 0.28, 3.9, { outline: 0.03 });
      // 工人
      G.villager(s, 4.2, 1.9, { tunic: '#f1e8d6', hat: 'straw', tool: 'hammer', ry: -0.5, scale: 0.72 });
      G.villager(s, -4.2, 1.8, { tunic: '#5f8fa8', hat: 'straw', tool: 'basket', ry: 0.5, scale: 0.72 });
      ctx.goldDust = G.sparkField(s, { count: 24, w: 8, d: 5, h: 6, y0: 1.0, color: 0xfff2cf, size: 0.2, opacity: 0.5, seed: 53 });
      ctx.goldDust.points.position.set(0, 0, -2.4);
    },
    makeBuild(ctx) { return makeMausoleumBuild(ctx); }
  };

  function makeMausoleumBuild(ctx) {
    const root = ctx.buildRoot, CX = 0, CZ = -2.8;
    const state = { placed: 0, done: false, anims: [], dropping: false };
    // 内殿核心（台基完成后出现）
    const cella = new THREE.Group(); cella.position.set(CX, 2.6, -3.3); cella.visible = false; root.add(cella);
    G.box(cella, 6.4, 2.2, 3.8, '#efe8da', 0, 0, 0, { outline: 0.04 });
    G.box(cella, 6.45, 0.22, 3.85, '#3a7c99', 0, 0.86, 0, { outline: 0.025 });
    WU.arch(cella, 1.2, 1.9, 0.1, '#38586a', 0, -1.1, 1.91);
    for (let i = -2; i <= 2; i++) G.box(cella, 0.16, 1.5, 0.06, '#ddd3bd', i * 1.15, -0.25, 1.93, { cast: false });

    const pieces = [];
    // 0-2 台基
    const podSizes = [[9.6, 0.5, 7.6, 0.25, '#f1eadb'], [8.8, 0.5, 6.9, 0.75, '#ece5d5'], [8.0, 0.5, 6.2, 1.25, '#f6f0e3']];
    podSizes.forEach(p => {
      const g = new THREE.Group(); g.position.set(CX, p[3], CZ); root.add(g);
      G.box(g, p[0], p[1], p[2], p[4], 0, 0, 0, { outline: 0.045 });
      // 台阶边缘饰带
      G.box(g, p[0] + 0.04, 0.12, 0.08, '#d8cdb8', 0, 0.12, p[2] / 2 + 0.03, { cast: false });
      g.visible = false; pieces.push({ g, drop: 3.0 + p[3], type: 'podium' });
    });
    // 3-8 柱廊
    const colX = [-2.75, -1.65, -0.55, 0.55, 1.65, 2.75];
    colX.forEach(x => {
      const g = new THREE.Group(); g.position.set(x, 1.5, -1.15); root.add(g);
      G.box(g, 0.64, 0.14, 0.64, '#e9e2d3', 0, 0.07, 0, { outline: 0.03 });
      G.cyl(g, 0.2, 0.24, 1.86, 10, '#f5f0e5', 0, 1.07, 0, { outline: 0.035 });
      G.box(g, 0.64, 0.2, 0.64, '#ece5d5', 0, 2.1, 0, { outline: 0.03 });
      g.visible = false; pieces.push({ g, drop: 2.6, type: 'col' });
    });
    // 9 檐部
    {
      const g = new THREE.Group(); g.position.set(CX, 3.975, CZ); root.add(g);
      G.box(g, 8.1, 0.55, 6.1, '#f1eadb', 0, 0, 0, { outline: 0.045 });
      G.box(g, 8.14, 0.2, 6.14, '#3a7c99', 0, 0.04, 0, { outline: 0.025 });
      for (let i = -3; i <= 3; i++) G.box(g, 0.3, 0.14, 0.08, '#e8b63a', i * 1.08, 0.04, 3.09, { cast: false });
      g.visible = false; pieces.push({ g, drop: 3.2, type: 'ent' });
    }
    // 10-12 阶梯屋顶
    [[6.8, 4.9, 4.525, '#f4efe4'], [4.8, 3.4, 5.075, '#f7f3ea'], [2.8, 1.9, 5.625, '#fbf8f1']].forEach((r, k) => {
      const g = new THREE.Group(); g.position.set(CX, r[2], CZ); root.add(g);
      G.box(g, r[0], 0.55, r[1], r[3], 0, 0, 0, { outline: 0.045 });
      G.box(g, r[0] + 0.03, 0.12, r[1] + 0.03, '#d9cfbc', 0, 0.2, 0, { cast: false });
      for (let i = -1; i <= 1; i++) G.box(g, 0.16, 0.32, r[1] + 0.05, '#e6ddcb', i * r[0] * 0.3, 0.02, 0, { cast: false });
      g.visible = false; pieces.push({ g, drop: 3.0, type: 'roof' });
    });
    // 13 四马战车
    {
      const g = new THREE.Group(); g.position.set(CX, 5.9, CZ); root.add(g);
      G.box(g, 1.15, 0.55, 0.9, '#c58b4a', 0, 0.62, -0.35, { outline: 0.035 });
      G.box(g, 1.0, 0.16, 0.75, '#8f5c34', 0, 0.93, -0.35, { outline: 0.025 });
      for (const sx of [-0.68, 0.68]) {
        G.cyl(g, 0.34, 0.34, 0.1, 12, '#c58b4a', sx, 0.4, -0.3, { rz: Math.PI / 2, outline: 0.03 });
        G.cyl(g, 0.12, 0.12, 0.14, 8, '#7a4c2a', sx, 0.4, -0.3, { rz: Math.PI / 2 });
      }
      G.cyl(g, 0.15, 0.24, 0.68, 8, '#e8d8b8', 0, 1.34, -0.5, { outline: 0.03 });
      G.sphere(g, 0.17, '#f5e8cc', 0, 1.8, -0.5, { outline: 0.03, ws: 10, hs: 8 });
      G.box(g, 0.36, 0.12, 0.36, '#c58b4a', 0, 1.98, -0.5, { outline: 0.025 });
      [-0.78, -0.26, 0.26, 0.78].forEach((hx, i) => {
        const c = i % 2 ? '#d09a58' : '#c58b4a';
        G.box(g, 0.24, 0.32, 0.82, c, hx, 0.74, 0.42, { outline: 0.03 });
        G.box(g, 0.2, 0.52, 0.22, c, hx, 1.02, 0.82, { rx: -0.5, outline: 0.03 });
        G.box(g, 0.2, 0.24, 0.42, c, hx, 1.26, 1.06, { rx: 0.35, outline: 0.03 });
        G.cone(g, 0.07, 0.18, 4, c, hx - 0.07, 1.42, 0.92, { outline: 0.02 });
        G.cone(g, 0.07, 0.18, 4, c, hx + 0.07, 1.42, 0.92, { outline: 0.02 });
        for (const lz of [0.14, 0.7]) for (const lx of [-0.07, 0.07]) G.box(g, 0.075, 0.52, 0.08, c, hx + lx, 0.3, lz, { outline: 0.02, rx: lz > 0.4 ? 0.28 : -0.12 });
        G.box(g, 0.08, 0.36, 0.1, '#8a5a35', hx, 0.82, 0.02, { rx: 0.5 });
        G.box(g, 0.08, 0.14, 0.6, '#8a5a35', hx, 1.26, 0.8, { rx: -0.5 });
      });
      g.visible = false; pieces.push({ g, drop: 3.2, type: 'quad' });
    }
    // 幽灵
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.36, depthWrite: false }));
    root.add(ghost);
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0x7a4b12 })));
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData.click = () => placeNext(); root.add(hit);
    const ghostDefs = [
      { x: 0, y: 1.05, z: CZ, w: 9.9, h: 0.6, d: 7.9 }, { x: 0, y: 1.55, z: CZ, w: 9.1, h: 0.6, d: 7.2 }, { x: 0, y: 2.05, z: CZ, w: 8.3, h: 0.6, d: 6.5 },
      { x: -2.75, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 }, { x: -1.65, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 }, { x: -0.55, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 }, { x: 0.55, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 }, { x: 1.65, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 }, { x: 2.75, y: 2.75, z: -1.15, w: 0.8, h: 2.3, d: 0.8 },
      { x: 0, y: 4.55, z: CZ, w: 8.2, h: 0.6, d: 6.2 }, { x: 0, y: 4.95, z: CZ, w: 6.9, h: 0.6, d: 5.0 }, { x: 0, y: 5.5, z: CZ, w: 4.9, h: 0.6, d: 3.5 }, { x: 0, y: 6.05, z: CZ, w: 2.9, h: 0.6, d: 2.0 },
      { x: 0, y: 6.85, z: CZ, w: 2.2, h: 1.4, d: 2.0 }
    ];
    function updateGhost() {
      if (state.done || state.placed >= pieces.length) { ghost.visible = false; hit.visible = false; ctx.buildClickables = ctx.buildClickables.filter(h => h !== hit); return; }
      const d = ghostDefs[state.placed];
      ghost.scale.set(d.w, d.h, d.d); ghost.position.set(d.x, d.y, d.z);
      hit.scale.set(d.w + 0.6, d.h + 0.8, d.d + 0.6); hit.position.set(d.x, d.y + 0.2, d.z);
      ghost.visible = true; hit.visible = true;
      if (!ctx.buildClickables.includes(hit)) ctx.buildClickables.push(hit);
    }
    function placeNext() {
      if (state.done || state.dropping || state.placed >= pieces.length || ctx.paused) return;
      const i = state.placed, p = pieces[i];
      p.g.visible = true; p.g.position.y += p.drop; p.g.scale.setScalar(0.92);
      state.anims.push({ g: p.g, t: 0, dur: 0.42, fromY: p.g.position.y, toY: p.g.position.y - p.drop, fromS: 0.92, idx: i });
      state.placed++; state.dropping = true;
      G.audio.place(10 + i * 2.2);
      G.spawnBurst(root, new THREE.Vector3(ghostDefs[i].x, ghostDefs[i].y, ghostDefs[i].z), 0xffe4ad, { count: i === 13 ? 28 : 10, power: i === 13 ? 3.2 : 1.8, size: 0.3 });
      updateGhost(); syncUI();
    }
    function syncUI() {
      const c = document.getElementById('mauCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('mauBar'); if (bar) bar.style.width = (state.placed / 14 * 100) + '%';
      const p = state.placed;
      const groups = [Math.min(p, 3), G.clamp(p - 3, 0, 6), p >= 10 ? 1 : 0, G.clamp(p - 10, 0, 3), p >= 14 ? 1 : 0];
      document.querySelectorAll('.mau-g').forEach((el, i) => {
        el.classList.toggle('done', groups[i] >= Number(el.dataset.need));
        const em = el.querySelector('em'); if (em) em.textContent = `${groups[i]}/${el.dataset.need}`;
      });
      const btn = document.querySelector('[data-baction="piece"]'); if (btn) btn.disabled = state.placed >= 14 || state.dropping;
    }
    function finishAnim(a) {
      state.dropping = false;
      if (a.idx === 2) {
        cella.visible = true; cella.position.y = 2.6 + 2.4;
        state.anims.push({ g: cella, t: 0, dur: 0.4, fromY: 2.6 + 2.4, toY: 2.6, fromS: 1, cella: true });
      }
      updateGhost();
      if (state.placed >= 14) {
        setTimeout(() => {
          if (state.done) return;
          state.done = true;
          G.spawnBurst(root, new THREE.Vector3(0, 7.2, CZ), 0xffd77a, { count: 58, power: 4.6, size: 0.44, life: 1.6 });
          ctx.setGuide('四马战车升上塔顶，陵墓落成了！');
          ctx.finishBuild(14);
        }, 650);
      } else {
        ctx.refreshPanel();
        ctx.setGuide(`构件已就位（${state.placed}/14）。继续安装下一件。`);
      }
    }
    return {
      activate() { updateGhost(); },
      panel() {
        const p = state.placed;
        const groups = [Math.min(p, 3), G.clamp(p - 3, 0, 6), p >= 10 ? 1 : 0, G.clamp(p - 10, 0, 3), p >= 14 ? 1 : 0];
        const defs = [['台基', 3, '🏛️'], ['柱廊', 6, '🏛️'], ['檐部', 1, '➖'], ['阶梯顶', 3, '🔺'], ['四马战车', 1, '🐎']];
        const lines = defs.map((d, i) => `<div class="stage-line mau-g ${groups[i] >= d[1] ? 'done' : ''}" data-need="${d[1]}"><span class="sl-dot"></span><span>${d[0]}</span><em>${groups[i]}/${d[1]}</em></div>`).join('');
        return `<div class="build-lead"><span class="bl-ico">🏺</span><p>陵墓自下而上分为五段：宽大的台基、环绕的柱廊、檐部、阶梯式收分的屋顶，以及塔顶的四马战车。每一层都比下面窄一点，重心才能稳稳落下。</p></div>
          <div class="big-count"><b id="mauCount">${p}</b><span>/ 14 组构件</span><em>宽底 · 收分</em></div>
          <div class="progress-bar"><i id="mauBar" style="width:${p / 14 * 100}%"></i></div>
          <div class="stage-list" style="margin-top:10px">${lines}</div>
          <div class="quiz-hint"><span>💡</span><span>点击沙盘中发光的金色构件位，或按空格键，让下一件构件落位。</span></div>`;
      },
      footer() {
        if (state.done) return `<button class="btn btn-primary" disabled>陵墓已落成</button>`;
        return `<button class="btn btn-primary" data-baction="piece" ${state.placed >= 14 || state.dropping ? 'disabled' : ''}>安装下一件构件（空格）</button>`;
      },
      bind() {},
      onAction(action) { if (action === 'piece') placeNext(); },
      onSpace() { placeNext(); },
      update(dt, t) {
        if (ghost.visible) ghost.material.opacity = 0.28 + Math.sin(t * 4.2) * 0.11;
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeOut(k);
          a.g.position.y = G.lerp(a.fromY, a.toY, e);
          a.g.scale.setScalar(G.lerp(a.fromS, 1, Math.min(1, k * 1.4)));
          if (k >= 1) { a.g.position.y = a.toY; a.g.scale.setScalar(1); state.anims.splice(i, 1); finishAnim(a); }
        }
        if (ctx.goldDust) ctx.goldDust.update(t, dt);
      }
    };
  }

  /* ======================================================================
     6. 罗德岛太阳神巨像
     ====================================================================== */
  WONDER_SCENES.colossus = {
    chapterTag: 'RHODES · MANDRAKI',
    spawn: [3.8, -2.4],
    walk: [{ x: -9.2, z: -9.2, w: 18.4, d: 10.8 }],
    obstacles: [{ x: 0, z: 1.9, r: 2.45 }],
    strata: ['#d9c7a0', '#bb9668', '#846247'],
    sky: 0xffe4c4, ground: 0x9a8a6a, sun: 0xffd9a8, sunI: 1.15, hemi: 0.86,
    spark: { color: 0xffdca0, count: 60, size: 0.24, opacity: 0.62 },
    map: { bg: '#d6c29c', water: [{ x: -12, z: 2.75, w: 24, d: 9.25 }] },
    build(ctx) {
      const s = ctx.scene;
      // 海面与码头
      G.waterPlane(s, 24, 9.3, 0, 0.05, 7.35, '#1f86a8', '#6fd3d8', 0.95);
      G.box(s, 24, 0.72, 0.42, '#d8c9ae', 0, 0.16, 2.78, { outline: 0.04 });
      for (let i = -11; i <= 11; i += 1.1) G.box(s, 0.5, 0.16, 0.5, '#c4b393', i, 0.58, 2.78, { outline: 0.02 });
      // 广场铺地
      G.box(s, 12.5, 0.06, 9.2, '#e6d6b6', 0, 0.03, -3.8, { cast: false });
      for (let i = -5; i <= 5; i++) G.box(s, 0.06, 0.07, 9.2, '#d2bf9c', i * 1.1, 0.04, -3.8, { cast: false });
      for (let i = -8; i <= 0; i++) G.box(s, 12.5, 0.07, 0.06, '#d2bf9c', 0, 0.04, i * 1.1, { cast: false });
      // 防波堤
      G.box(s, 7.2, 0.65, 1.0, '#d3c2a3', -6.4, 0.34, 4.0, { outline: 0.045 });
      G.box(s, 1.1, 1.0, 1.3, '#c9b795', -2.9, 0.5, 4.0, { outline: 0.04 });
      G.box(s, 6.8, 0.65, 1.0, '#d3c2a3', 6.2, 0.34, 4.5, { outline: 0.045 });
      G.box(s, 1.1, 1.0, 1.3, '#c9b795', 2.9, 0.5, 4.5, { outline: 0.04 });
      for (let i = 0; i < 4; i++) { G.box(s, 0.5, 0.22, 0.5, '#c9b795', -8.8 + i * 1.7, 0.77, 4.0, { outline: 0.02 }); G.box(s, 0.5, 0.22, 0.5, '#c9b795', 3.8 + i * 1.7, 0.77, 4.5, { outline: 0.02 }); }
      // 帆船
      G.ship(s, -6.6, 0.06, 6.9, { scale: 1.0, ry: 0.16, hull: '#8a5a35', sail: '#fff3d6' });
      G.ship(s, 6.6, 0.06, 7.4, { scale: 0.92, ry: -0.22, hull: '#7a4e2d', sail: '#f6e2be' });
      // 后排民居
      WU.house(s, -7.4, -10.3, 2.3, 1.5, 1.3, '#f4ecdb', '#c96a4a', { door: '#3f6a9a', windows: true });
      WU.house(s, -4.6, -10.5, 2.1, 1.4, 1.1, '#efe4d0', '#bf6144', { door: '#3f6a9a', windows: true });
      WU.house(s, -1.8, -10.4, 2.4, 1.5, 1.35, '#f7f0e1', '#c96a4a', { door: '#3f6a9a', windows: true });
      WU.house(s, 1.2, -10.5, 2.1, 1.4, 1.15, '#f1e8d6', '#bf6144', { door: '#3f6a9a', windows: true });
      WU.house(s, 4.0, -10.3, 2.3, 1.5, 1.3, '#f4ecdb', '#c96a4a', { door: '#3f6a9a', windows: true });
      WU.house(s, 6.9, -10.4, 2.1, 1.4, 1.15, '#efe4d0', '#bf6144', { door: '#3f6a9a', windows: true });
      // 两侧民居
      WU.house(s, -10.4, -6.4, 1.9, 2.2, 1.2, '#f1e8d6', '#c96a4a', { door: '#3f6a9a', ry: Math.PI / 2, windows: false });
      WU.house(s, -10.4, -3.2, 1.9, 2.0, 1.05, '#e9dfca', '#bf6144', { door: '#3f6a9a', ry: Math.PI / 2 });
      WU.house(s, 10.4, -6.6, 1.9, 2.2, 1.2, '#f1e8d6', '#c96a4a', { door: '#3f6a9a', ry: -Math.PI / 2 });
      WU.house(s, 10.4, -3.4, 1.9, 2.0, 1.05, '#e9dfca', '#bf6144', { door: '#3f6a9a', ry: -Math.PI / 2 });
      // 柏树
      WU.cypressGrove(s, [[-9.9, -8.6, 1.0], [9.9, -8.7, 1.0], [-9.9, -0.8, 0.9], [9.9, -0.8, 0.9], [-9.9, 0.9, 0.8], [9.9, 0.9, 0.8]]);
      // 铸造工坊：熔炉
      const fur = new THREE.Group(); fur.position.set(-8.4, 0, -6.2); s.add(fur);
      G.box(fur, 1.2, 0.9, 1.0, '#b9835a', 0, 0.45, 0, { outline: 0.04 });
      G.cyl(fur, 0.28, 0.36, 1.3, 7, '#a57a55', 0.3, 1.1, -0.15, { outline: 0.035 });
      WU.arch(fur, 0.6, 0.55, 0.08, '#3a2a22', 0, 0.08, 0.51);
      G.sphere(fur, 0.15, '#ff9a3a', 0, 0.3, 0.52, { emissive: 0xff6a00, emissiveIntensity: 1.2 });
      // 铁砧与木箱
      G.box(s, 0.5, 0.32, 0.32, '#6f7b85', -7.7, 0.35, -5.3, { outline: 0.03, ry: 0.3 });
      G.box(s, 0.36, 0.3, 0.36, '#7a4e2d', -7.7, 0.15, -5.3, { outline: 0.025 });
      G.box(s, 0.9, 0.6, 0.7, '#b9834a', 7.6, 0.3, 0.4, { outline: 0.035, ry: 0.2 });
      G.box(s, 0.7, 0.5, 0.6, '#a57a4a', 8.2, 0.25, -1.2, { outline: 0.03, ry: -0.3 });
      // 工人
      G.villager(s, 2.6, 0.6, { tunic: '#f1e8d6', hat: 'cap', hatColor: '#3f6a9a', tool: 'hammer', ry: 0.6, scale: 0.72 });
      G.villager(s, -2.9, 0.2, { tunic: '#c98555', hat: 'cap', hatColor: '#b5382c', tool: 'basket', ry: -0.4, scale: 0.72 });
      G.villager(s, -6.4, -2.2, { tunic: '#e8dcc4', hat: 'straw', tool: 'hammer', ry: 0.3, scale: 0.72 });
      // 预留基座地基
      G.cyl(s, 2.15, 2.25, 0.12, 18, '#e6d6b6', 0, 0.06, 1.9, { cast: false });
      ctx.goldDust = G.sparkField(s, { count: 26, w: 8, d: 8, h: 6, y0: 1.0, color: 0xffdca0, size: 0.22, opacity: 0.55, seed: 61 });
      ctx.goldDust.points.position.set(0, 0, 1.4);
    },
    makeBuild(ctx) { return makeColossusBuild(ctx); }
  };

  function makeColossusBuild(ctx) {
    const root = ctx.buildRoot, CR = new THREE.Group(); CR.position.set(0, 0, 1.9); root.add(CR);
    const state = { phase: 'parts', placed: 0, done: false, anims: [], dropping: false, balance: 50 };
    const bronze = '#c08545', bronzeD = '#9c6a34', bronzeL = '#d39a58', patina = '#4f8f7f', gold = '#e8b63a';
    const parts = [];
    // 0 基座
    {
      const g = new THREE.Group(); CR.add(g);
      G.box(g, 3.9, 0.35, 3.5, '#efe8da', 0, 0.175, 0, { outline: 0.045 });
      G.cyl(g, 1.55, 1.7, 0.7, 18, '#f6f0e3', 0, 0.7, 0, { outline: 0.045 });
      G.cyl(g, 1.62, 1.62, 0.12, 18, '#d8cdb8', 0, 1.0, 0, { outline: 0.03 });
      g.visible = false; parts.push(g);
    }
    // 1 双脚与脚踝
    {
      const g = new THREE.Group(); CR.add(g);
      for (const sx of [-0.62, 0.62]) {
        G.box(g, 0.78, 0.3, 1.25, bronzeD, sx, 1.2, 0.16, { outline: 0.04 });
        for (let t = -1; t <= 1; t++) G.box(g, 0.22, 0.16, 0.34, bronze, sx + t * 0.24, 1.12, 0.82, { outline: 0.025 });
        G.cyl(g, 0.3, 0.34, 0.62, 10, bronze, sx, 1.62, 0.05, { outline: 0.035 });
        G.torus(g, 0.32, 0.07, gold, sx, 1.74, 0.05, { rx: Math.PI / 2, outline: 0.025 });
      }
      g.visible = false; parts.push(g);
    }
    // 2 双腿
    {
      const g = new THREE.Group(); CR.add(g);
      for (const sx of [-0.62, 0.62]) {
        G.cyl(g, 0.45, 0.36, 1.95, 12, bronze, sx, 2.86, 0.04, { outline: 0.04 });
        G.sphere(g, 0.38, bronzeL, sx, 2.95, 0.22, { outline: 0.035, ws: 12, hs: 9, scale: [1, 0.9, 0.85] });
        G.box(g, 0.5, 0.16, 0.12, gold, sx, 2.3, 0.38, { outline: 0.025 });
        G.cyl(g, 0.4, 0.42, 0.18, 12, bronzeD, sx, 3.78, 0.02, { outline: 0.03 });
      }
      g.visible = false; parts.push(g);
    }
    // 3 躯干与披风
    {
      const g = new THREE.Group(); CR.add(g);
      G.box(g, 1.28, 0.5, 0.88, bronzeD, 0, 3.9, 0.02, { outline: 0.04 });
      G.box(g, 1.62, 1.5, 1.0, bronze, 0, 4.78, 0.02, { outline: 0.045 });
      for (const sx of [-0.36, 0.36]) G.sphere(g, 0.34, bronzeL, sx, 4.95, 0.48, { outline: 0.03, ws: 12, hs: 8, scale: [1.15, 0.72, 0.55] });
      G.box(g, 1.42, 0.2, 1.04, gold, 0, 4.08, 0.02, { outline: 0.03 });
      for (const sx of [-0.9, 0.9]) G.sphere(g, 0.42, bronze, sx, 5.4, 0.02, { outline: 0.04, ws: 12, hs: 9 });
      G.cyl(g, 0.28, 0.32, 0.38, 10, bronze, 0, 5.62, 0.03, { outline: 0.03 });
      // 披风
      G.box(g, 0.95, 3.5, 0.34, patina, 1.2, 4.02, -0.42, { outline: 0.045, rz: -0.06 });
      G.box(g, 0.58, 0.5, 1.05, patina, 1.06, 5.42, 0.02, { outline: 0.04 });
      G.box(g, 0.86, 0.16, 0.36, gold, 1.27, 2.42, -0.42, { rz: -0.06, outline: 0.025 });
      g.visible = false; parts.push(g);
    }
    // 4 双臂
    {
      const g = new THREE.Group(); CR.add(g);
      // 右臂高举火炬
      G.sphere(g, 0.36, bronze, -1.05, 5.36, 0.02, { outline: 0.035, ws: 12, hs: 9 });
      G.box(g, 0.4, 1.2, 0.4, bronze, -1.46, 5.76, 0.04, { rz: 0.72, outline: 0.04 });
      G.sphere(g, 0.3, bronzeL, -1.86, 6.32, 0.06, { outline: 0.03, ws: 10, hs: 8 });
      G.box(g, 0.36, 1.15, 0.36, bronze, -2.0, 6.72, 0.08, { rz: 0.2, outline: 0.04 });
      G.sphere(g, 0.29, bronzeL, -2.12, 7.26, 0.1, { outline: 0.03, ws: 10, hs: 8 });
      G.cyl(g, 0.4, 0.24, 0.4, 12, gold, -2.12, 7.52, 0.1, { outline: 0.035 });
      const flame = G.cone(g, 0.28, 0.7, 7, '#ffb347', -2.12, 8.02, 0.1, { outline: 0.03, emissive: 0xff7a00, emissiveIntensity: 1.1 });
      // 左臂握三叉戟
      G.box(g, 0.4, 1.1, 0.4, bronze, 1.36, 5.1, 0.08, { rz: -0.35, outline: 0.04 });
      G.sphere(g, 0.29, bronzeL, 1.58, 4.66, 0.45, { outline: 0.03, ws: 10, hs: 8 });
      G.box(g, 0.36, 0.36, 0.95, bronze, 1.6, 4.64, 0.56, { outline: 0.04 });
      G.sphere(g, 0.28, bronzeL, 1.6, 4.62, 1.05, { outline: 0.03, ws: 10, hs: 8 });
      G.cyl(g, 0.06, 0.07, 4.7, 7, gold, 1.68, 4.95, 1.08, { outline: 0.03 });
      G.box(g, 0.74, 0.09, 0.09, gold, 1.68, 7.16, 1.08, { outline: 0.025 });
      for (const dx of [-0.33, 0, 0.33]) G.cone(g, 0.09, 0.36, 5, gold, 1.68 + dx, 7.4, 1.08, { outline: 0.025 });
      g.visible = false; parts.push(g);
    }
    // 5 头部与太阳冠
    {
      const g = new THREE.Group(); CR.add(g);
      G.sphere(g, 0.5, bronze, 0, 6.12, 0.05, { outline: 0.045, scale: [1, 1.1, 0.95], ws: 16, hs: 12 });
      G.sphere(g, 0.54, bronzeD, 0, 6.26, -0.05, { outline: 0.035, scale: [1, 0.88, 0.95], ws: 14, hs: 10 });
      G.sphere(g, 0.3, bronzeD, 0, 5.82, 0.38, { outline: 0.03, scale: [1.2, 0.8, 0.7], ws: 10, hs: 8 });
      for (const sx of [-1, 1]) {
        G.sphere(g, 0.055, '#2a1d14', sx * 0.19, 6.16, 0.51, { ws: 8, hs: 6, cast: false });
        G.box(g, 0.18, 0.045, 0.06, bronzeD, sx * 0.19, 6.29, 0.51, { cast: false, rz: sx * -0.15 });
      }
      G.box(g, 0.13, 0.26, 0.16, bronzeL, 0, 6.08, 0.53, { cast: false });
      // 太阳光芒冠
      const rays = [[-75, 0.82], [-50, 0.98], [-25, 1.12], [0, 1.3], [25, 1.12], [50, 0.98], [75, 0.82]];
      rays.forEach(r => {
        const a = r[0] * DEG, len = r[1], rr = 0.62 + len / 2;
        G.cone(g, 0.12, len, 4, gold, Math.sin(a) * rr, 6.28 + Math.cos(a) * rr, 0.02, { rz: -a, outline: 0.03, emissive: 0x7a4a00, emissiveIntensity: 0.25 });
      });
      G.sphere(g, 0.2, gold, 0, 6.3, 0.48, { outline: 0.03, ws: 10, hs: 8 });
      g.visible = false; parts.push(g);
    }
    // 幽灵与点击
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.32, depthWrite: false }));
    CR.add(ghost);
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0x7a4b12 })));
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData.click = () => placeNext(); CR.add(hit);
    const ghostDefs = [
      { y: 0.9, w: 4.4, h: 1.6, d: 4.0 }, { y: 1.55, w: 2.1, h: 0.9, d: 1.6 }, { y: 2.9, w: 1.9, h: 2.1, d: 1.2 },
      { y: 4.7, w: 2.4, h: 2.0, d: 1.5 }, { y: 6.2, w: 5.2, h: 3.2, d: 1.6 }, { y: 6.9, w: 2.4, h: 2.5, d: 1.3 }
    ];
    function updateGhost() {
      if (state.phase !== 'parts' || state.placed >= 6) { ghost.visible = false; hit.visible = false; ctx.buildClickables = ctx.buildClickables.filter(h => h !== hit); return; }
      const d = ghostDefs[state.placed];
      ghost.scale.set(d.w, d.h, d.d); ghost.position.set(0, d.y, 0);
      hit.scale.set(d.w + 0.7, d.h + 0.9, d.d + 0.7); hit.position.set(0, d.y, 0);
      ghost.visible = true; hit.visible = true;
      if (!ctx.buildClickables.includes(hit)) ctx.buildClickables.push(hit);
    }
    function placeNext() {
      if (state.phase !== 'parts' || state.done || state.dropping || state.placed >= 6 || ctx.paused) return;
      const i = state.placed, g = parts[i];
      g.visible = true; g.position.set(0, 3.0, 1.2); g.scale.setScalar(0.86);
      state.anims.push({ g, t: 0, dur: 0.5, from: new THREE.Vector3(0, 3.0, 1.2), fromS: 0.86, idx: i });
      state.placed++; state.dropping = true;
      G.audio.place(12 + i * 5);
      G.spawnBurst(CR, new THREE.Vector3(0, ghostDefs[i].y, 0.3), 0xffd77a, { count: i === 5 ? 28 : 12, power: 2.4, size: 0.32 });
      updateGhost(); syncUI();
    }
    function finishPartAnim(a) {
      state.dropping = false; updateGhost();
      if (state.placed >= 6) {
        state.phase = 'balance';
        updateGhost();
        ctx.refreshPanel();
        ctx.setGuide('六组构件全部就位！现在拖动滑块调整配重，让重心回到基座中央。');
        ctx.toast('⚖️', '巨像立起来了', '最后一步：配重石的位置，决定它站不站得稳。');
      } else {
        ctx.refreshPanel();
        ctx.setGuide(`构件已就位（${state.placed}/6）。继续安装下一组。`);
      }
    }
    function lockBalance() {
      if (state.phase !== 'balance' || state.done || ctx.paused) return;
      if (state.balance < 45 || state.balance > 55) {
        G.audio.error();
        ctx.toast('⚖️ 重心还没对准', state.balance < 45 ? '重心偏左了，把配重石往右移一点。' : '重心偏右了，把配重石往左移一点。');
        return;
      }
      state.done = true; state.phase = 'done';
      G.spawnBurst(CR, new THREE.Vector3(0, 4.6, 0.5), 0xffe08a, { count: 56, power: 4.6, size: 0.44, life: 1.6 });
      ctx.setGuide('配重锁定，巨像稳稳立在曼德拉基港！');
      ctx.finishBuild(7);
    }
    function syncUI() {
      const c = document.getElementById('colCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('colBar'); if (bar) bar.style.width = (state.placed / 6 * 100) + '%';
      const btn = document.querySelector('[data-baction="piece"]'); if (btn) btn.disabled = state.placed >= 6 || state.dropping;
      const needle = document.getElementById('colNeedle'); if (needle) needle.style.left = state.balance + '%';
      const st = document.getElementById('colStatus');
      if (st) {
        if (state.balance < 45) st.textContent = '重心偏左 · 把配重石往右移';
        else if (state.balance > 55) st.textContent = '重心偏右 · 把配重石往左移';
        else st.textContent = '✓ 重心落在基座中央，可以锁定';
        st.style.color = (state.balance >= 45 && state.balance <= 55) ? '#1f5c37' : '#8f2f24';
      }
    }
    return {
      activate() { updateGhost(); },
      panel() {
        if (state.phase === 'parts' || state.phase === 'done') {
          const names = [['大理石基座', '🪨'], ['双脚与脚踝', '🦶'], ['青铜双腿', '🦵'], ['躯干与披风', '🗿'], ['双臂与火炬', '🔥'], ['头部与太阳冠', '☀️']];
          const lines = names.map((n, i) => `<div class="stage-line ${i < state.placed ? 'done' : ''}"><span class="sl-dot"></span><span>${n[0]}</span><em>${i < state.placed ? '✓' : '待安装'}</em></div>`).join('');
          return `<div class="build-lead"><span class="bl-ico">🗿</span><p>巨像不是实心青铜。工匠分段铸造青铜外壳，固定在铁骨架上，再用石块压低重心，自下而上组装。</p></div>
            <div class="big-count"><b id="colCount">${state.placed}</b><span>/ 6 组青铜构件</span><em>薄壳 + 骨架</em></div>
            <div class="progress-bar"><i id="colBar" style="width:${state.placed / 6 * 100}%"></i></div>
            <div class="stage-list" style="margin-top:10px">${lines}</div>
            <div class="quiz-hint"><span>💡</span><span>点击沙盘里发光的金色构件位，或按空格键，让下一组构件从工坊飞来就位。</span></div>`;
        }
        return `<div class="build-lead"><span class="bl-ico">⚖️</span><p>青铜外壳很轻，铁骨架很硬，但真正让它站稳的是<b>重心</b>。拖动滑块移动内部配重石，让重心落在基座中央的绿色区间。</p></div>
          <div class="slider-row"><label>配重石位置</label><input class="range" type="range" id="colBalance" min="0" max="100" step="1" value="${state.balance}"></div>
          <div class="balance-meter"><div class="zone" style="left:45%;width:10%"></div><div class="needle" id="colNeedle" style="left:${state.balance}%"></div></div>
          <div class="balance-labels"><span>偏左</span><span>基座中央</span><span>偏右</span></div>
          <div class="quiz-feedback ${state.balance >= 45 && state.balance <= 55 ? 'ok' : 'bad'}" style="margin-top:2px"><b id="colStatus">${state.balance >= 45 && state.balance <= 55 ? '✓ 重心落在基座中央，可以锁定' : (state.balance < 45 ? '重心偏左 · 把配重石往右移' : '重心偏右 · 把配重石往左移')}</b>重心越靠近基座中心，地震时顶部摆动越小；配重石太靠边，整座像就会向一侧倾倒。</div>`;
      },
      footer() {
        if (state.phase === 'parts') return `<button class="btn btn-primary" data-baction="piece" ${state.placed >= 6 || state.dropping ? 'disabled' : ''}>安装下一组构件（空格）</button>`;
        if (state.phase === 'balance') return `<button class="btn btn-primary" data-baction="balance">锁定配重，完成巨像（空格）</button>`;
        return `<button class="btn btn-primary" disabled>巨像已稳稳立起</button>`;
      },
      bind() {
        const sl = document.getElementById('colBalance');
        if (sl) sl.addEventListener('input', () => {
          state.balance = Number(sl.value);
          syncUI();
          const fb = document.querySelector('.quiz-feedback'); if (fb) { fb.className = 'quiz-feedback ' + (state.balance >= 45 && state.balance <= 55 ? 'ok' : 'bad'); fb.style.marginTop = '2px'; }
        });
      },
      onAction(action) {
        if (action === 'piece') placeNext();
        else if (action === 'balance') lockBalance();
      },
      onSpace() { if (state.phase === 'parts') placeNext(); else if (state.phase === 'balance') lockBalance(); },
      update(dt, t) {
        if (ghost.visible) ghost.material.opacity = 0.24 + Math.sin(t * 4.2) * 0.1;
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeBack(Math.min(1, k));
          a.g.position.lerpVectors(a.from, new THREE.Vector3(0, 0, 0), e);
          a.g.scale.setScalar(G.lerp(a.fromS, 1, G.easeOut(k)));
          if (k >= 1) { a.g.position.set(0, 0, 0); a.g.scale.setScalar(1); state.anims.splice(i, 1); finishPartAnim(a); }
        }
        if (ctx.goldDust) ctx.goldDust.update(t, dt);
      }
    };
  }

  /* ======================================================================
     7. 亚历山大灯塔
     ====================================================================== */
  WONDER_SCENES.lighthouse = {
    chapterTag: 'ALEXANDRIA · PHAROS',
    spawn: [0, 9.2],
    groundY: 0.32,
    walk: [{ x: -4.6, z: 8.85, w: 9.2, d: 2.35 }, { x: -1.5, z: 0.85, w: 3.0, d: 8.75 }, { x: -6.1, z: -7.4, w: 12.2, d: 8.9 }],
    obstacles: [{ x: 0, z: -3.0, w: 5.0, d: 5.2 }],
    strata: ['#415a6b', '#2d4252', '#1b2a36'],
    sky: 0x8fb6d8, ground: 0x1a2c3a, sun: 0xbcd8ff, sunI: 0.9, hemi: 0.62, ambient: [0x2b4f6e, 0.34],
    spark: { color: 0xcfe9ff, count: 60, size: 0.22, opacity: 0.6 },
    map: { bg: '#18455c', water: [] },
    build(ctx) {
      const s = ctx.scene, gy = 0.32;
      // 海面
      G.waterPlane(s, 24, 24, 0, 0.04, 0, '#0e4763', '#2b8fa3', 0.97);
      // 岛屿、堤道、大陆
      const isle = G.slab(s, 13, 9, 1.2, 0.32, '#c9b893', 0, gy, -3.2, { outline: 0.07, cast: false });
      const cause = G.box(s, 3.2, 0.32, 8.8, '#c2b08a', 0, gy - 0.16, 5.2, { cast: false, outline: 0.05 });
      const main = G.slab(s, 10, 2.6, 0.9, 0.32, '#c9b893', 0, gy, 10.0, { outline: 0.07, cast: false });
      // 码头边石
      for (let i = -5; i <= 5; i++) G.box(s, 0.8, 0.12, 0.36, '#e0d2b2', i * 1.05, gy + 0.02, 1.22, { cast: false });
      // 堤道灯柱
      for (const zz of [2.6, 5.4, 8.0]) for (const sx of [-1.42, 1.42]) {
        G.cyl(s, 0.06, 0.08, 0.85, 6, '#6f5a44', sx, gy + 0.42, zz, { outline: 0.025 });
        G.sphere(s, 0.13, '#ffd77a', sx, gy + 0.95, zz, { emissive: 0xffb000, emissiveIntensity: 1.2 });
      }
      // 主岛左侧：铜镜工坊
      const ws = new THREE.Group(); ws.position.set(-5.55, gy, 0.55); s.add(ws);
      G.box(ws, 1.3, 0.5, 0.9, '#8a6a48', 0, 0.25, 0, { outline: 0.035 });
      G.box(ws, 1.1, 0.12, 0.7, '#a57a4a', 0, 0.56, 0, { outline: 0.025 });
      for (const sx of [-0.45, 0.45]) G.cyl(ws, 0.05, 0.06, 1.2, 6, '#7a5a3c', sx, 0.6, -0.3, { outline: 0.02 });
      G.box(ws, 1.3, 0.1, 0.8, '#b0523a', 0, 1.25, -0.05, { outline: 0.025 });
      // 立着的铜镜
      G.cyl(ws, 0.32, 0.32, 0.06, 14, '#f0b64a', 0.25, 0.9, 0.18, { rx: Math.PI / 2, outline: 0.025, emissive: 0x7a4a00, emissiveIntensity: 0.3 });
      // 燃料堆
      for (let i = 0; i < 3; i++) G.cyl(s, 0.11, 0.11, 0.9, 7, i % 2 ? '#8a5a35' : '#a57a4a', -4.0 + (i % 2) * 0.2, gy + 0.15 + (i === 2 ? 0.2 : 0), -6.6, { rz: Math.PI / 2, ry: 0.2, outline: 0.025 });
      // 大陆上的房屋与棕榈
      WU.house(s, -3.5, 10.25, 1.7, 1.3, 1.0, '#d9c9a8', '#a8573f', { y: gy, windows: true, windowGlow: true });
      WU.house(s, 3.5, 10.25, 1.7, 1.3, 1.0, '#d2c2a0', '#9c5039', { y: gy, windows: true, windowGlow: true });
      WU.palmGrove(s, [[-4.6, 9.8, 0.9, 0.18], [4.6, 9.8, 0.95, 0.2]]);
      WU.palmGrove(s, [[-5.9, -7.8, 0.9, 0.18], [5.9, -7.8, 0.92, 0.18], [-5.9, 1.0, 0.8, 0.16], [5.9, 1.0, 0.85, 0.16]], gy);
      // 岛边礁石
      [[-6.6, -1.2, 0.8], [6.7, -2.4, 0.7], [6.5, 0.2, 0.55], [-6.7, -5.8, 0.7]].forEach(r => G.rock(s, r[0], r[1], r[2], '#8a8a86', { y: 0.02 }));
      // 海面帆船
      G.ship(s, -6.6, 0.06, 4.6, { scale: 0.95, ry: 0.25, hull: '#5a3e2a', sail: '#f1e3c4', lantern: true });
      const target = G.ship(s, 5.8, 0.06, 5.2, { scale: 0.95, ry: -0.2, hull: '#6a472e', sail: '#f7ead0', lantern: true });
      // 港内浮标
      G.cyl(s, 0.16, 0.2, 0.35, 8, '#b0523a', 2.0, 0.2, 4.4, { outline: 0.025 });
      G.sphere(s, 0.11, '#ffd77a', 2.0, 0.45, 4.4, { emissive: 0xffb000, emissiveIntensity: 1.0 });
      // 基座施工场
      G.cyl(s, 2.9, 3.0, 0.1, 20, '#b8a98c', 0, gy + 0.05, -3.0, { cast: false });
      [[-2.6, -5.4], [2.6, -5.4], [-2.6, -0.6], [2.6, -0.6]].forEach(p => {
        G.cyl(s, 0.06, 0.08, 1.1, 6, '#a57a4a', p[0], gy + 0.55, p[1], { outline: 0.02 });
        G.sphere(s, 0.1, '#ffd77a', p[0], gy + 1.15, p[1], { outline: 0.02, emissive: 0xffb000, emissiveIntensity: 0.8, ws: 7, hs: 5 });
      });
      // 工人
      G.villager(s, 3.6, 0.4, { y: gy, tunic: '#5f8fa8', hat: 'cap', hatColor: '#2f5f7a', tool: 'basket', ry: -0.5, scale: 0.72 });
      G.villager(s, -3.4, 0.2, { y: gy, tunic: '#c98555', hat: 'straw', tool: 'hammer', ry: 0.5, scale: 0.72 });
      // 炉火占位
      ctx._lhTarget = target;
    },
    makeBuild(ctx) { return makeLighthouseBuild(ctx); }
  };

  function makeLighthouseBuild(ctx) {
    const root = ctx.buildRoot, LR = new THREE.Group(); LR.position.set(0, 0.32, -3.0); root.add(LR);
    const state = { phase: 'parts', placed: 0, done: false, anims: [], dropping: false, angle: 50, aligned: true, lit: false, parts: [] };
    const parts = [];
    // 0 方形基座
    {
      const g = new THREE.Group(); LR.add(g);
      G.box(g, 4.2, 2.3, 4.2, '#e4d7ba', 0, 1.15, 0, { outline: 0.045 });
      for (const sx of [-1.88, 1.88]) for (const sz of [-1.88, 1.88]) G.box(g, 0.56, 2.36, 0.56, '#f0e5cc', sx, 1.18, sz, { outline: 0.035 });
      G.box(g, 4.55, 0.26, 4.55, '#efe5cf', 0, 2.36, 0, { outline: 0.04 });
      WU.arch(g, 0.95, 1.55, 0.1, '#33434e', 0, 0.02, 2.11);
      G.box(g, 0.24, 0.5, 0.08, '#33434e', -1.05, 1.5, 2.11, {}); G.box(g, 0.24, 0.5, 0.08, '#33434e', 1.05, 1.5, 2.11, {});
      G.box(g, 0.24, 0.5, 0.08, '#33434e', 2.11, 1.5, -1.05, { ry: Math.PI / 2 }); G.box(g, 0.24, 0.5, 0.08, '#33434e', 2.11, 1.5, 1.05, { ry: Math.PI / 2 });
      G.box(g, 0.24, 0.5, 0.08, '#33434e', -2.11, 1.5, 0, { ry: Math.PI / 2 });
      g.visible = false; parts.push(g);
    }
    // 1 八角塔身
    {
      const g = new THREE.Group(); LR.add(g);
      G.cyl(g, 1.72, 1.78, 0.18, 8, '#d9ccb0', 0, 2.58, 0, { ry: Math.PI / 8, outline: 0.035 });
      G.cyl(g, 1.42, 1.64, 2.2, 8, '#efe4ca', 0, 3.75, 0, { ry: Math.PI / 8, outline: 0.045 });
      G.cyl(g, 1.5, 1.5, 0.14, 8, '#d9ccb0', 0, 4.88, 0, { ry: Math.PI / 8, outline: 0.03 });
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const r = 1.56;
        G.box(g, 0.24, 0.5, 0.1, '#33434e', Math.sin(a) * r, 3.8, Math.cos(a) * r, { ry: a });
      }
      g.visible = false; parts.push(g);
    }
    // 2 圆柱塔顶
    {
      const g = new THREE.Group(); LR.add(g);
      G.cyl(g, 1.1, 1.14, 0.16, 16, '#d9ccb0', 0, 5.03, 0, { outline: 0.03 });
      G.cyl(g, 0.92, 1.06, 1.45, 16, '#f5ecd8', 0, 5.82, 0, { outline: 0.045 });
      G.cyl(g, 0.98, 0.98, 0.14, 16, '#d9ccb0', 0, 6.6, 0, { outline: 0.03 });
      G.box(g, 0.22, 0.48, 0.08, '#33434e', 0, 5.85, 1.04, {});
      g.visible = false; parts.push(g);
    }
    // 3 回廊平台
    {
      const g = new THREE.Group(); LR.add(g);
      G.cyl(g, 1.52, 1.38, 0.22, 16, '#e6dabd', 0, 6.78, 0, { outline: 0.04 });
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        G.box(g, 0.24, 0.3, 0.3, '#d2c4a6', Math.cos(a) * 1.2, 6.58, Math.sin(a) * 1.2, { ry: -a });
        G.cyl(g, 0.045, 0.055, 0.62, 6, '#e8dcc0', Math.cos(a) * 1.4, 7.2, Math.sin(a) * 1.4, { outline: 0.02 });
      }
      G.torus(g, 1.4, 0.06, '#e8b63a', 0, 7.5, 0, { rx: Math.PI / 2, outline: 0.025 });
      g.visible = false; parts.push(g);
    }
    // 4 火盆与塔亭
    let fireMesh = null;
    {
      const g = new THREE.Group(); LR.add(g);
      for (const sx of [-0.62, 0.62]) for (const sz of [-0.62, 0.62]) G.cyl(g, 0.09, 0.11, 1.25, 8, '#f0e6d0', sx, 7.52, sz, { outline: 0.03 });
      G.cone(g, 1.25, 0.55, 4, '#d9a55a', 0, 8.38, 0, { ry: Math.PI / 4, outline: 0.04 });
      G.sphere(g, 0.17, '#e8b63a', 0, 8.76, 0, { outline: 0.03 });
      G.cyl(g, 0.62, 0.4, 0.42, 12, '#b8823c', 0, 7.14, 0, { outline: 0.035 });
      fireMesh = G.cone(g, 0.36, 0.85, 7, '#ffb347', 0, 7.72, 0, { emissive: 0xff7a00, emissiveIntensity: 1.5, outline: 0.025 });
      fireMesh.visible = false;
      g.visible = false; parts.push(g);
    }
    // 5 铜镜
    {
      const g = new THREE.Group(); LR.add(g);
      G.cyl(g, 0.56, 0.56, 0.08, 18, '#f4c14d', 0, 7.62, 0.58, { rx: Math.PI / 2, outline: 0.035, emissive: 0x7a4a00, emissiveIntensity: 0.35 });
      G.torus(g, 0.6, 0.07, '#b8823c', 0, 7.62, 0.6, { outline: 0.025 });
      G.box(g, 0.14, 0.5, 0.14, '#8a6a48', 0, 7.08, 0.55, { outline: 0.025 });
      g.visible = false; parts.push(g);
    }
    // 幽灵
    const ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.3, depthWrite: false }));
    LR.add(ghost);
    ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: 0x7a4b12 })));
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.userData.click = () => placeNext(); LR.add(hit);
    const ghostDefs = [
      { y: 1.35, w: 4.5, h: 2.6, d: 4.5 }, { y: 3.7, w: 3.7, h: 2.5, d: 3.7 }, { y: 5.8, w: 2.4, h: 1.7, d: 2.4 },
      { y: 7.1, w: 3.2, h: 1.0, d: 3.2 }, { y: 7.7, w: 2.2, h: 1.9, d: 2.2 }, { y: 7.6, w: 1.4, h: 1.3, d: 1.2 }
    ];
    // 光束与光效
    const beamGroup = new THREE.Group(); beamGroup.position.set(0, 0.32 + 7.1, -3.0); beamGroup.rotation.order = 'YXZ'; root.add(beamGroup);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beamOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.22, 13.5, 18, 1, true), beamMat);
    beamOuter.rotation.x = Math.PI / 2; beamOuter.position.z = 6.75; beamGroup.add(beamOuter);
    const beamMat2 = new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const beamInner = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.08, 13.5, 12, 1, true), beamMat2);
    beamInner.rotation.x = Math.PI / 2; beamInner.position.z = 6.75; beamGroup.add(beamInner);
    beamGroup.visible = false;
    const BASE_YAW = Math.atan2(5.8, 8.2), BASE_PITCH = 0.4;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: G.dotTexture(), color: 0xffc45c, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.position.set(0, 0.32 + 7.6, -3.0); halo.scale.set(3.2, 3.2, 1); halo.visible = false; root.add(halo);
    const glowLight = new THREE.PointLight(0xffb347, 0, 18, 1.4); glowLight.position.set(0, 0.32 + 7.3, -3.0); root.add(glowLight);
    const targetIcon = G.iconSprite(root, '⛵', 5.8, 2.4, 5.2, { scale: 1.1, bg: '#dff5ff' }); targetIcon.visible = false;
    const targetRing = G.glowRing(root, 5.8, 0.07, 5.2, 0xffd166, 1.3); targetRing.group.visible = false;

    function applyBeam() {
      const off = (state.angle - 50) / 50 * 0.95;
      beamGroup.rotation.y = BASE_YAW + off; beamGroup.rotation.x = BASE_PITCH;
      state.aligned = Math.abs(state.angle - 50) <= 8;
      const st = document.getElementById('lhsStatus');
      if (st) {
        st.textContent = state.aligned ? '✓ 光束正照在进港的船上，可以点火' : (state.angle < 50 ? '光束偏左了，把铜镜往右转' : '光束偏右了，把铜镜往左转');
        st.style.color = state.aligned ? '#1f5c37' : '#8f2f24';
      }
      const fb = document.querySelector('.quiz-feedback'); if (fb) { fb.className = 'quiz-feedback ' + (state.aligned ? 'ok' : 'bad'); fb.style.marginTop = '2px'; }
      if (targetRing) targetRing.setColor(state.aligned ? 0x62d27e : 0xffd166);
      const btn = document.querySelector('[data-baction="light"]');
      if (btn && state.phase === 'light') { btn.disabled = !state.aligned; btn.textContent = state.aligned ? '点燃圣火，点亮灯塔（空格）' : '先让光束对准进港的船'; }
    }
    function placeNext() {
      if (state.phase !== 'parts' || state.done || state.dropping || state.placed >= 6 || ctx.paused) return;
      const i = state.placed, g = parts[i];
      g.visible = true; g.position.y = 4.2; g.scale.setScalar(0.9);
      state.anims.push({ g, t: 0, dur: 0.46, fromY: 4.2, toY: 0, fromS: 0.9, idx: i });
      state.placed++; state.dropping = true;
      G.audio.place(12 + i * 4);
      G.spawnBurst(LR, new THREE.Vector3(0, ghostDefs[i].y, 0), 0xffe4ad, { count: 12, power: 2.2, size: 0.3 });
      updateGhost(); syncUI();
    }
    function updateGhost() {
      if (state.phase !== 'parts' || state.placed >= 6) { ghost.visible = false; hit.visible = false; ctx.buildClickables = ctx.buildClickables.filter(h => h !== hit); return; }
      const d = ghostDefs[state.placed];
      ghost.scale.set(d.w, d.h, d.d); ghost.position.set(0, d.y, 0);
      hit.scale.set(d.w + 0.7, d.h + 0.8, d.d + 0.7); hit.position.set(0, d.y, 0);
      ghost.visible = true; hit.visible = true;
      if (!ctx.buildClickables.includes(hit)) ctx.buildClickables.push(hit);
    }
    function finishPartAnim(a) {
      state.dropping = false; updateGhost();
      if (state.placed >= 6) {
        state.phase = 'light';
        beamGroup.visible = true; targetIcon.visible = true; targetRing.group.visible = true;
        ctx.refreshPanel(); applyBeam();
        ctx.setGuide('塔身与铜镜都装好了！拖动滑块调整铜镜角度，让光束照到进港的船上。');
        ctx.toast('🪞', '灯塔封顶！', '最后一步：把铜镜转向进港的船，点燃圣火。');
      } else {
        ctx.refreshPanel();
        ctx.setGuide(`构件已就位（${state.placed}/6）。继续搭建下一段。`);
      }
    }
    function lightUp() {
      if (state.phase !== 'light' || state.done || ctx.paused) return;
      if (!state.aligned) { G.audio.error(); ctx.toast('🔭 光束偏了', '再微调一下铜镜角度，让光束落到进港的船上。'); return; }
      state.done = true; state.lit = true; state.phase = 'done';
      fireMesh.visible = true; halo.visible = true; glowLight.intensity = 2.1;
      beamMat.opacity = 0.3; beamMat2.opacity = 0.44;
      G.audio.success();
      G.spawnBurst(LR, new THREE.Vector3(0, 7.8, 0), 0xffd77a, { count: 40, power: 3.6, size: 0.4, life: 1.4 });
      ctx.setGuide('圣火点燃，光束扫过海面——进港的船找到方向了！');
      ctx.refreshPanel();
      setTimeout(() => { if (state.done) ctx.finishBuild(8); }, 900);
    }
    function syncUI() {
      const c = document.getElementById('lhsCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('lhsBar'); if (bar) bar.style.width = (state.placed / 6 * 100) + '%';
      const btn = document.querySelector('[data-baction="piece"]'); if (btn) btn.disabled = state.placed >= 6 || state.dropping;
    }
    return {
      activate() { updateGhost(); },
      panel() {
        if (state.phase === 'parts' || state.phase === 'done') {
          const names = [['方形基座', '🟫'], ['八角塔身', '⬡'], ['圆柱塔顶', '⚪'], ['回廊平台', '🛤️'], ['火盆与塔亭', '🔥'], ['聚光铜镜', '🪞']];
          const lines = names.map((n, i) => `<div class="stage-line ${i < state.placed ? 'done' : ''}"><span class="sl-dot"></span><span>${n[0]}</span><em>${i < state.placed ? '✓' : '待搭建'}</em></div>`).join('');
          return `<div class="build-lead"><span class="bl-ico">🗼</span><p>灯塔从下往上分三段收分：最宽的方形基座、八角形中段、圆柱形塔顶。越往上越细，海风再大也站得稳。</p></div>
            <div class="big-count"><b id="lhsCount">${state.placed}</b><span>/ 6 组塔身构件</span><em>方 · 八 · 圆</em></div>
            <div class="progress-bar"><i id="lhsBar" style="width:${state.placed / 6 * 100}%"></i></div>
            <div class="stage-list" style="margin-top:10px">${lines}</div>
            <div class="quiz-hint"><span>💡</span><span>点击沙盘里发光的金色构件位，或按空格键，让下一段塔身落位。</span></div>`;
        }
        return `<div class="build-lead"><span class="bl-ico">🪞</span><p>塔顶燃起火堆，铜镜把向四面八方散开的火光聚成一束，照向进港的航道。拖动滑块转动铜镜，让光束落在目标船上。</p></div>
          <div class="slider-row"><label>铜镜角度</label><input class="range" type="range" id="lhsAngle" min="0" max="100" step="1" value="${state.angle}"></div>
          <div class="balance-meter"><div class="zone" style="left:42%;width:16%"></div><div class="needle" id="lhsNeedle" style="left:${state.angle}%"></div></div>
          <div class="balance-labels"><span>偏左</span><span>对准航道</span><span>偏右</span></div>
          <div class="quiz-feedback ${state.aligned ? 'ok' : 'bad'}" style="margin-top:2px"><b id="lhsStatus">${state.aligned ? '✓ 光束正照在进港的船上，可以点火' : (state.angle < 50 ? '光束偏左了，把铜镜往右转' : '光束偏右了，把铜镜往左转')}</b>海面上那艘亮着灯的船正在等待进港。铜镜角度越准，光束越亮。</div>`;
      },
      footer() {
        if (state.phase === 'parts') return `<button class="btn btn-primary" data-baction="piece" ${state.placed >= 6 || state.dropping ? 'disabled' : ''}>搭建下一段塔身（空格）</button>`;
        if (state.phase === 'light') return `<button class="btn btn-primary" data-baction="light" ${state.aligned ? '' : 'disabled'}>${state.aligned ? '点燃圣火，点亮灯塔（空格）' : '先让光束对准进港的船'}</button>`;
        return `<button class="btn btn-primary" disabled>灯塔已点亮</button>`;
      },
      bind() {
        const sl = document.getElementById('lhsAngle');
        if (sl) sl.addEventListener('input', () => {
          state.angle = Number(sl.value);
          const nd = document.getElementById('lhsNeedle'); if (nd) nd.style.left = state.angle + '%';
          applyBeam();
        });
      },
      onAction(action) { if (action === 'piece') placeNext(); else if (action === 'light') lightUp(); },
      onSpace() { if (state.phase === 'parts') placeNext(); else if (state.phase === 'light') lightUp(); },
      update(dt, t) {
        if (ghost.visible) ghost.material.opacity = 0.22 + Math.sin(t * 4.2) * 0.09;
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeOut(k);
          a.g.position.y = G.lerp(a.fromY, a.toY, e);
          a.g.scale.setScalar(G.lerp(a.fromS, 1, Math.min(1, k * 1.4)));
          if (k >= 1) { a.g.position.y = 0; a.g.scale.setScalar(1); state.anims.splice(i, 1); finishPartAnim(a); }
        }
        if (state.phase === 'light' || state.lit) {
          beamMat.opacity = (state.lit ? 0.3 : 0.16) + Math.sin(t * 2.6) * 0.04;
          beamMat2.opacity = (state.lit ? 0.44 : 0.24) + Math.sin(t * 3.1 + 1) * 0.05;
          targetIcon.position.y = 2.4 + Math.sin(t * 2.2) * 0.12;
          if (state.lit) {
            fireMesh.scale.set(1 + Math.sin(t * 9) * 0.12, 1 + Math.sin(t * 7) * 0.16, 1 + Math.cos(t * 8) * 0.12);
            halo.scale.setScalar(3.2 + Math.sin(t * 4) * 0.35);
            glowLight.intensity = 2.0 + Math.sin(t * 8) * 0.3;
          }
        }
        for (const m of G.waterMats) if (m.uniforms && m.uniforms.uTime) m.uniforms.uTime.value = t;
      }
    };
  }

  /* ======================================================================
     8. 秦始皇兵马俑
     ====================================================================== */
  WONDER_SCENES.terracotta = {
    chapterTag: 'LINTONG · QIN',
    spawn: [0, 7.6],
    walk: [{ x: -8.5, z: -9.0, w: 17.0, d: 18.0 }],
    obstacles: [{ x: 0.5, z: -2.0, w: 12.0, d: 8.0 }, { x: 7.0, z: -4.8, r: 1.7 }],
    strata: ['#d2a36c', '#ae7a4e', '#7a5238'],
    sky: 0xfff0d4, ground: 0xa97c52, sun: 0xffe2b0, sunI: 1.1, hemi: 0.88,
    spark: { color: 0xffe0a8, count: 56, size: 0.24, opacity: 0.55 },
    map: { bg: '#d9b585' },
    build(ctx) {
      const s = ctx.scene;
      // 俑坑地面
      G.box(s, 11.2, 0.08, 7.4, '#6b4932', 0.5, 0.04, -2.0, { cast: false });
      G.box(s, 11.4, 0.02, 7.6, '#7a553a', 0.5, 0.09, -2.0, { cast: false });
      // 夯土隔墙
      const wallCol = '#b07c50', wallTop = '#c99364';
      function pitWall(w, d, x, z) {
        G.box(s, w, 0.55, d, wallCol, x, 0.28, z, { outline: 0.035 });
        G.box(s, w + 0.06, 0.12, d + 0.06, wallTop, x, 0.58, z, { outline: 0.03 });
        // 夯层横纹
        for (let k = 0; k < 2; k++) G.box(s, w + 0.02, 0.035, d + 0.02, '#96663f', x, 0.2 + k * 0.2, z, { cast: false });
      }
      pitWall(5.2, 0.4, -3.0, 1.72); pitWall(5.2, 0.4, 4.0, 1.72);
      pitWall(11.5, 0.4, 0.5, -5.72);
      pitWall(0.4, 7.6, -5.15, -2.0); pitWall(0.4, 7.6, 6.15, -2.0);
      // 坑内隔梁（两条）
      pitWall(0.28, 5.6, -1.35, -2.5); pitWall(0.28, 5.6, 2.35, -2.5);
      // 木质棚架柱（后侧）
      for (const px of [-4.6, -1.5, 2.5, 5.6]) {
        G.cyl(s, 0.09, 0.11, 2.4, 6, '#8a5a35', px, 1.2, -5.4, { outline: 0.025 });
        G.box(s, 0.7, 0.12, 0.14, '#7a4e2d', px, 2.35, -5.2, { outline: 0.02 });
      }
      // 陶窑
      const kiln = new THREE.Group(); kiln.position.set(7.0, 0, -4.8); s.add(kiln);
      G.cyl(kiln, 1.55, 1.65, 0.7, 14, '#a06a48', 0, 0.35, 0, { outline: 0.045 });
      G.sphere(kiln, 1.38, '#b57a52', 0, 0.75, 0, { outline: 0.05, scale: [1, 0.85, 1], ws: 14, hs: 10 });
      G.cyl(kiln, 0.34, 0.42, 1.5, 8, '#98613f', 0.55, 1.9, -0.45, { outline: 0.035 });
      WU.arch(kiln, 0.85, 0.85, 0.12, '#2f2118', 0, 0.16, 1.42);
      const glow = G.sphere(kiln, 0.34, '#ff8a3a', 0, 0.5, 1.5, { emissive: 0xff6a00, emissiveIntensity: 1.4, ws: 10, hs: 8 });
      glow.visible = false; ctx.kilnGlow = glow;
      const klight = new THREE.PointLight(0xff8a3a, 0, 12, 1.6); klight.position.set(7.0, 1.0, -3.2); s.add(klight); ctx.kilnLight = klight;
      // 烟囱烟雾
      const smoke = new THREE.Group(); smoke.position.set(7.55, 2.75, -5.25); s.add(smoke);
      const puffs = [];
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26 + i * 0.05, 0), new THREE.MeshBasicMaterial({ color: 0xd8d2c8, transparent: true, opacity: 0.5, depthWrite: false }));
        m.userData.phase = i / 5; smoke.add(m); puffs.push(m);
      }
      smoke.visible = false; ctx.kilnSmoke = smoke; ctx.kilnPuffs = puffs;
      // 后排民居（灰瓦）
      WU.house(s, -6.8, -10.3, 2.4, 1.6, 1.25, '#d2ad7e', '#5c6468', { door: '#6b4426', windows: true });
      WU.house(s, -4.0, -10.5, 2.2, 1.5, 1.1, '#caa374', '#565e62', { door: '#6b4426', windows: true });
      WU.house(s, -1.2, -10.4, 2.4, 1.6, 1.3, '#d6b283', '#5c6468', { door: '#6b4426', windows: true });
      WU.house(s, 1.8, -10.5, 2.2, 1.5, 1.15, '#cfaa7a', '#565e62', { door: '#6b4426', windows: true });
      // 黄土崖壁（后侧与两侧）
      const cliff = (x, z, w, h, d) => {
        G.box(s, w, h, d, '#c08e5c', x, h / 2, z, { outline: 0.05 });
        for (let k = 1; k < 4; k++) G.box(s, w + 0.04, 0.12, d + 0.04, k % 2 ? '#a97a4c' : '#d0a06e', x, h * k / 4, z, { cast: false });
        G.box(s, w * 0.7, 0.3, d * 0.8, '#d8b07c', x + 0.2, h + 0.12, z, { outline: 0.035 });
      };
      cliff(-9.8, -9.8, 2.6, 2.4, 2.4); cliff(-9.9, -7.2, 2.2, 1.8, 2.2); cliff(9.9, -9.6, 2.4, 2.6, 2.6); cliff(9.8, -7.0, 2.0, 1.9, 2.2);
      // 树木（黄土塬上的槐树/柳树）
      [[-8.6, 1.6, 1.0, '#4f9c52', '#86c765'], [-8.7, -4.0, 0.95, '#4a9450', '#7fc060'], [8.6, -2.0, 1.0, '#4f9c52', '#86c765'], [8.5, 6.8, 0.95, '#4a9450', '#7fc060'], [-8.5, 8.0, 0.85, '#559f56', '#8ccb6c']].forEach(t => G.tree(s, t[0], t[1], t[2], { base: t[3], light: t[4], trunk: '#7a5a3e' }));
      // 旗帜
      G.flag(s, -8.6, -1.8, '秦', { color: '#a8322a' });
      G.flag(s, 8.6, 3.8, '秦', { color: '#a8322a' });
      // 陶罐架与工具
      for (let i = 0; i < 3; i++) {
        G.cyl(s, 0.2, 0.26, 0.5, 9, i % 2 ? '#b9834a' : '#a06a3e', 7.4, 0.25, 1.6 + i * 0.65, { outline: 0.03 });
        G.cyl(s, 0.3, 0.2, 0.16, 9, '#c9935a', 7.4, 0.58, 1.6 + i * 0.65, { outline: 0.025 });
      }
      G.box(s, 1.1, 0.55, 0.7, '#a57a4a', -7.2, 0.28, 6.8, { outline: 0.035, ry: 0.3 });
      G.box(s, 0.6, 0.35, 0.4, '#8a5a35', -7.1, 0.73, 6.8, { outline: 0.03, ry: -0.2 });
      // 工人
      G.villager(s, 4.6, 3.6, { tunic: '#b5523a', hat: 'cap', hatColor: '#5c3a22', tool: 'hammer', ry: -0.5, scale: 0.72 });
      G.villager(s, -4.0, 4.2, { tunic: '#c98555', hat: 'cap', hatColor: '#5c3a22', tool: 'basket', ry: 0.5, scale: 0.72 });
      G.villager(s, 6.6, -1.2, { tunic: '#8a6a4a', hat: 'cap', hatColor: '#5c3a22', tool: 'hammer', ry: 0.3, scale: 0.72 });
      ctx.goldDust = G.sparkField(s, { count: 24, w: 10, d: 6, h: 5, y0: 0.6, color: 0xffe2ae, size: 0.2, opacity: 0.5, seed: 71 });
      ctx.goldDust.points.position.set(0.5, 0, -2.0);
    },
    makeBuild(ctx) { return makeTerracottaBuild(ctx); }
  };

  function makeWarrior(type, idx) {
    const g = new THREE.Group();
    const clay = G.toon('#b47c50'), clayD = G.toon('#93613e'), clayL = G.toon('#c58e5c');
    const paint = new THREE.Group(); paint.visible = false; g.add(paint);
    const dark = '#4a3426';
    // 腿与靴
    for (const sx of [-0.17, 0.17]) {
      G.box(g, 0.26, 0.62, 0.3, '#8a5a3a', sx, 0.31, 0, { mat: clayD, outline: 0.035 });
      G.box(g, 0.28, 0.14, 0.38, '#7a4e32', sx, 0.07, 0.04, { mat: clayD, outline: 0.025 });
    }
    // 战袍下摆
    G.box(g, 0.76, 0.52, 0.48, '#a56e46', 0, 0.8, 0, { mat: clayD, outline: 0.04 });
    for (let k = -1; k <= 1; k++) G.box(g, 0.62, 0.06, 0.05, '#80512f', 0, 0.72 + k * 0.13, 0.25, { mat: clayD, cast: false });
    // 胸甲
    G.box(g, 0.68, 0.62, 0.44, '#b47c50', 0, 1.32, 0, { mat: clay, outline: 0.04 });
    for (const sx of [-0.16, 0.16]) for (const sy of [1.2, 1.4]) G.box(g, 0.24, 0.14, 0.06, '#96633f', sx, sy, 0.24, { mat: clayD, outline: 0.02 });
    // 肩甲
    for (const sx of [-0.44, 0.44]) G.box(g, 0.3, 0.2, 0.44, '#96633f', sx, 1.6, 0, { mat: clayD, outline: 0.035 });
    // 手臂
    if (type === 'archer') {
      G.box(g, 0.2, 0.5, 0.24, '#b47c50', -0.42, 1.36, 0.2, { mat: clay, rx: -0.85, outline: 0.03 });
      G.box(g, 0.2, 0.5, 0.24, '#b47c50', 0.42, 1.36, 0.2, { mat: clay, rx: -0.85, outline: 0.03 });
      G.sphere(g, 0.13, '#b47c50', -0.42, 1.25, 0.44, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      G.sphere(g, 0.13, '#b47c50', 0.42, 1.25, 0.44, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      // 弓与箭囊
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 6, 16, Math.PI), clayD);
      bow.position.set(0, 1.28, 0.52); bow.rotation.z = Math.PI / 2; bow.rotation.y = 0.25; bow.castShadow = true; G.outline(bow, 0.03); g.add(bow);
      G.box(g, 0.025, 1.02, 0.025, '#e8d8b8', 0, 1.28, 0.46, { mat: G.toon('#e8d8b8'), cast: false });
      G.cyl(g, 0.1, 0.11, 0.62, 7, '#8a5a3a', 0.36, 1.35, -0.3, { mat: clayD, rz: 0.3, outline: 0.025 });
    } else if (type === 'general') {
      G.box(g, 0.22, 0.6, 0.26, '#b47c50', -0.44, 1.28, 0.02, { mat: clay, rz: 0.12, outline: 0.03 });
      G.box(g, 0.22, 0.6, 0.26, '#b47c50', 0.44, 1.28, 0.02, { mat: clay, rz: -0.12, outline: 0.03 });
      G.sphere(g, 0.13, '#b47c50', -0.48, 0.98, 0.04, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      G.sphere(g, 0.13, '#b47c50', 0.48, 0.98, 0.04, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      G.box(g, 0.08, 1.05, 0.12, '#c58e5c', 0.56, 0.95, 0.16, { mat: clayL, rz: -0.12, outline: 0.025 });
      G.box(g, 0.24, 0.08, 0.1, '#96633f', 0.52, 1.5, 0.16, { mat: clayD, outline: 0.02 });
    } else {
      G.box(g, 0.2, 0.62, 0.24, '#b47c50', -0.46, 1.26, 0.02, { mat: clay, rz: 0.1, outline: 0.03 });
      G.box(g, 0.2, 0.56, 0.24, '#b47c50', 0.44, 1.3, 0.14, { mat: clay, rz: -0.25, outline: 0.03 });
      G.sphere(g, 0.13, '#b47c50', -0.49, 0.96, 0.04, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      G.sphere(g, 0.13, '#b47c50', 0.48, 1.04, 0.34, { mat: clay, outline: 0.025, ws: 8, hs: 6 });
      // 长矛
      G.cyl(g, 0.035, 0.04, 2.3, 6, '#7a5236', 0.56, 1.45, 0.28, { outline: 0.025 });
      G.cone(g, 0.09, 0.32, 5, '#c9a45c', 0.56, 2.76, 0.28, { outline: 0.025 });
      // 盾牌
      G.box(g, 0.1, 0.72, 0.56, '#96633f', -0.56, 1.25, 0.2, { mat: clayD, outline: 0.03 });
      G.cyl(g, 0.12, 0.12, 0.08, 8, '#b47c50', -0.63, 1.3, 0.2, { mat: clayL, rz: Math.PI / 2, outline: 0.02 });
    }
    // 头部
    G.sphere(g, 0.28, '#b47c50', 0, 1.94, 0.02, { mat: clay, outline: 0.04, ws: 14, hs: 10 });
    for (const sx of [-0.1, 0.1]) {
      G.sphere(g, 0.038, '#3a2a20', sx, 1.97, 0.27, { ws: 6, hs: 5, cast: false });
      G.box(g, 0.1, 0.03, 0.04, '#80512f', sx, 2.03, 0.27, { mat: clayD, cast: false, rz: sx * -0.15 });
    }
    G.box(g, 0.14, 0.04, 0.04, '#80512f', 0, 1.82, 0.27, { mat: clayD, cast: false });
    if (type === 'general') {
      G.box(g, 0.5, 0.1, 0.42, '#96633f', 0, 2.22, 0, { mat: clayD, outline: 0.03 });
      G.box(g, 0.64, 0.09, 0.46, '#b47c50', 0, 2.32, 0, { mat: clay, outline: 0.03 });
      G.box(g, 0.42, 0.2, 0.32, '#96633f', 0, 2.47, 0, { mat: clayD, outline: 0.03 });
      G.sphere(g, 0.16, '#80512f', 0, 1.76, 0.2, { mat: clayD, outline: 0.025, scale: [1.3, 0.7, 0.7], ws: 8, hs: 6 });
    } else {
      G.sphere(g, 0.13, '#96633f', 0.08, 2.24, -0.02, { mat: clayD, outline: 0.03, ws: 8, hs: 6 });
      G.box(g, 0.16, 0.08, 0.1, '#80512f', 0.08, 2.16, -0.02, { mat: clayD, cast: false });
    }
    // 彩绘（烧成后出现）
    const red = G.toon('#b8462f'), green = G.toon('#4f8a6a'), blue = G.toon('#3f6a9a');
    G.box(paint, 0.72, 0.09, 0.5, '#b8462f', 0, 0.56, 0, { mat: red, outline: 0.02 });
    G.box(paint, 0.52, 0.08, 0.47, '#4f8a6a', 0, 1.12, 0, { mat: green, outline: 0.015 });
    G.box(paint, 0.7, 0.07, 0.46, '#3f6a9a', 0, 1.55, 0, { mat: blue, outline: 0.015 });
    if (type === 'general') G.box(paint, 0.68, 0.1, 0.48, '#b8462f', 0, 2.32, 0, { mat: red, outline: 0.02 });
    g.userData.clayMats = [clay, clayD, clayL];
    g.userData.paint = paint;
    return g;
  }

  function makeTerracottaBuild(ctx) {
    const root = ctx.buildRoot;
    const PAD_Y = 0.1;
    const pads = [
      { x: -1.6, z: 0.5, type: 'archer', ico: '🏹', name: '弓弩手', ry: 0.18 },
      { x: 2.6, z: 0.5, type: 'archer', ico: '🏹', name: '弓弩手', ry: -0.18 },
      { x: -3.2, z: -2.0, type: 'infantry', ico: '🛡️', name: '步兵', ry: 0.1 },
      { x: 0.5, z: -2.0, type: 'infantry', ico: '🛡️', name: '步兵', ry: 0 },
      { x: 4.2, z: -2.0, type: 'infantry', ico: '🛡️', name: '步兵', ry: -0.1 },
      { x: 0.5, z: -4.1, type: 'general', ico: '👑', name: '将军', ry: 0 }
    ];
    const state = { phase: 'sculpt', placed: 0, done: false, fired: false, temp: 20, progress: 0, hold: false, overT: 0, anims: [], warriors: [], pads: [] };
    // 底座与可点击标记
    pads.forEach((p, i) => {
      const g = new THREE.Group(); g.position.set(p.x, PAD_Y, p.z); root.add(g);
      G.box(g, 1.55, 0.12, 1.55, '#8a6244', 0, 0.0, 0, { outline: 0.035, cast: false });
      G.box(g, 1.3, 0.06, 1.3, '#a57952', 0, 0.09, 0, { cast: false });
      const ring = G.glowRing(root, p.x, PAD_Y + 0.14, p.z, 0xffb347, 0.95);
      const icon = G.iconSprite(root, p.ico, p.x, PAD_Y + 2.7, p.z, { scale: 0.95, bg: '#fff1d0' });
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.position.set(p.x, PAD_Y + 1.1, p.z); hit.userData.click = () => sculptPad(i); root.add(hit);
      ctx.buildClickables.push(hit);
      state.pads.push({ group: g, ring, icon, hit, done: false });
    });
    // 提示光圈（建造前）
    function sculptPad(i) {
      if (state.phase !== 'sculpt' || state.done || ctx.paused) return;
      const p = pads[i], pd = state.pads[i];
      if (pd.done) return;
      pd.done = true; pd.ring.group.visible = false; pd.icon.visible = false;
      ctx.buildClickables = ctx.buildClickables.filter(h => h !== pd.hit);
      const w = makeWarrior(p.type, i);
      w.position.set(p.x, PAD_Y + 0.05 - 0.4, p.z); w.rotation.y = p.ry; w.scale.setScalar(0.2); w.visible = true;
      root.add(w);
      state.warriors.push({ g: w, idx: i });
      state.anims.push({ g: w, t: 0, dur: 0.46, fromY: PAD_Y - 0.35, toY: PAD_Y + 0.12, fromS: 0.2, toS: 0.92, scale: true });
      state.placed++;
      G.audio.place(8 + state.placed * 3);
      G.spawnBurst(root, new THREE.Vector3(p.x, PAD_Y + 0.5, p.z), 0xe0b080, { count: 14, power: 2.0, size: 0.3 });
      syncUI();
      if (state.placed >= 6) {
        setTimeout(() => {
          if (state.done || state.phase !== 'sculpt') return;
          state.phase = 'kiln'; state.temp = 20; state.progress = 0;
          ctx.refreshPanel();
          ctx.setGuide('六尊陶俑塑好了！按住“鼓风升温”，把窑温稳定在 950–1050℃ 烧制成陶。');
          ctx.toast('🔥', '入窑烧制', '温度太低陶胎疏松，超过 1100℃ 又会过火开裂。');
        }, 520);
      } else {
        ctx.refreshPanel();
        ctx.setGuide(`陶俑已塑好（${state.placed}/6）。继续点击发光的方阵位，或按空格塑下一尊。`);
      }
    }
    function sculptNext() {
      if (state.phase !== 'sculpt') return;
      const i = state.pads.findIndex(p => !p.done);
      if (i >= 0) sculptPad(i);
    }
    function setHold(on) {
      if (state.phase !== 'kiln' || state.done) { state.hold = false; return; }
      state.hold = on;
      const btn = document.getElementById('kilnHold'); if (btn) btn.classList.toggle('holding', on);
    }
    function finishKiln() {
      if (state.done) return;
      state.done = true; state.phase = 'done'; state.fired = true; state.hold = false;
      state.warriors.forEach(w => {
        w.g.userData.clayMats.forEach((m, k) => { m.color.set(k === 1 ? '#a8603a' : (k === 2 ? '#cf8a58' : '#c26e42')); m.emissive = new THREE.Color(0x2a0e00); m.emissiveIntensity = 0.22; });
        w.g.userData.paint.visible = true;
      });
      G.spawnBurst(root, new THREE.Vector3(0.5, 1.5, -2.0), 0xffd77a, { count: 54, power: 4.2, size: 0.42, life: 1.6 });
      G.spawnBurst(root, new THREE.Vector3(7.0, 1.6, -4.0), 0xff9a3a, { count: 30, power: 3.0, size: 0.4, life: 1.2 });
      ctx.setGuide('窑火渐熄，陶俑披上了彩绘——军阵成军了！');
      ctx.refreshPanel();
      setTimeout(() => { if (state.done) ctx.finishBuild(7); }, 900);
    }
    function syncUI() {
      const c = document.getElementById('terCount'); if (c) c.textContent = state.placed;
      const bar = document.getElementById('terBar'); if (bar) bar.style.width = (state.placed / 6 * 100) + '%';
      const btn = document.querySelector('[data-baction="sculpt"]'); if (btn) btn.disabled = state.placed >= 6;
      document.querySelectorAll('.ter-pad').forEach((el, i) => { el.classList.toggle('done', state.pads[i].done); const em = el.querySelector('em'); if (em) em.textContent = state.pads[i].done ? '✓ 已塑' : '待塑'; });
    }
    return {
      activate() {},
      panel() {
        if (state.phase === 'sculpt' || state.phase === 'done' && !state.fired) {
          const lines = pads.map((p, i) => `<div class="stage-line ter-pad ${state.pads[i].done ? 'done' : ''}"><span class="sl-dot"></span><span>${p.ico} ${p.name}</span><em>${state.pads[i].done ? '✓ 已塑' : '待塑'}</em></div>`).join('');
          return `<div class="build-lead"><span class="bl-ico">🏺</span><p>先用骊山黄土塑出军阵：前方弓弩手，中间步兵方阵，后方将军。每个位置只能塑一尊陶俑。</p></div>
            <div class="big-count"><b id="terCount">${state.placed}</b><span>/ 6 尊陶俑</span><em>千人千面</em></div>
            <div class="progress-bar"><i id="terBar" style="width:${state.placed / 6 * 100}%"></i></div>
            <div class="stage-list" style="margin-top:10px">${lines}</div>
            <div class="quiz-hint"><span>💡</span><span>点击坑内发光的方阵位，或按空格键，在下一个空位塑出陶俑。</span></div>`;
        }
        const temp = Math.round(state.temp);
        let label = '冷窑', cls = '';
        if (state.temp >= 950 && state.temp <= 1050) { label = '✓ 目标温区'; cls = 'ok'; }
        else if (state.temp > 1100) { label = '⚠ 过火'; cls = 'hot'; }
        else if (state.temp > 600) { label = '升温中'; }
        const pct = Math.min(100, Math.round(state.progress));
        return `<div class="build-lead"><span class="bl-ico">🔥</span><p>陶俑已经入窑。按住下方按钮（或按住空格）鼓风升温，把窑温稳定在 <b>950–1050℃</b> 的绿色区间，直到保温进度达到 100%。</p></div>
          <div class="temp-wrap">
            <div class="temp-bar"><div class="temp-zone" style="left:78.8%;width:8.5%"></div><div class="temp-needle" id="kilnNeedle" style="left:${((state.temp - 20) / 1180 * 100).toFixed(1)}%"></div></div>
            <div class="temp-scale"><span>20℃</span><span style="color:#1f5c37;font-weight:800">950–1050℃ 目标</span><span>1200℃</span></div>
            <div class="temp-read"><b id="kilnTemp">${temp}</b><span>℃ 窑温</span><em id="kilnState" class="${cls}">${label}</em></div>
          </div>
          <div class="progress-line"><span>保温进度</span><div class="progress-bar"><i id="kilnBar" style="width:${pct}%"></i></div><span id="kilnPct">${pct}%</span></div>
          <button class="btn btn-primary hold-btn" data-baction="hold" id="kilnHold" ${state.phase === 'done' ? 'disabled' : ''}>🔥 按住鼓风升温（或按住空格）</button>
          <div class="quiz-hint"><span>💡</span><span>松开按钮窑温会自然下降。别让温度冲过 1100℃，否则陶俑会过火开裂，进度也会倒退。</span></div>`;
      },
      footer() {
        if (state.phase === 'sculpt') return `<button class="btn btn-primary" data-baction="sculpt" ${state.placed >= 6 ? 'disabled' : ''}>塑出下一尊陶俑（空格）</button>`;
        if (state.phase === 'kiln') return `<button class="btn btn-primary" disabled>把窑温稳定在绿色区间，烧制成陶</button>`;
        return `<button class="btn btn-primary" disabled>陶俑已烧制完成</button>`;
      },
      bind() {
        const btn = document.getElementById('kilnHold');
        if (btn) {
          btn.addEventListener('pointerdown', (e) => { e.preventDefault(); setHold(true); });
          btn.addEventListener('pointerup', (e) => { e.preventDefault(); setHold(false); });
          btn.addEventListener('pointerleave', () => setHold(false));
          btn.addEventListener('pointercancel', () => setHold(false));
        }
      },
      onAction(action) {
        if (action === 'sculpt') sculptNext();
        else if (action === 'hold') setHold(true);
      },
      onSpaceDown() {
        if (state.phase === 'sculpt') sculptNext();
        else if (state.phase === 'kiln') setHold(true);
      },
      onSpaceUp() { if (state.phase === 'kiln') setHold(false); },
      onSpace() { if (state.phase === 'sculpt') sculptNext(); },
      update(dt, t) {
        // 塑形动画
        for (let i = state.anims.length - 1; i >= 0; i--) {
          const a = state.anims[i]; a.t += dt;
          const k = Math.min(1, a.t / a.dur), e = G.easeOut(k);
          a.g.position.y = G.lerp(a.fromY, a.toY, e);
          a.g.scale.setScalar(G.lerp(a.fromS, a.toS, e));
          if (k >= 1) { a.g.position.y = a.toY; a.g.scale.setScalar(a.toS); state.anims.splice(i, 1); }
        }
        // 窑温模拟
        const kilnActive = state.phase === 'kiln' || state.phase === 'done';
        if (state.phase === 'kiln' && !state.done) {
          const heating = state.hold;
          state.temp += (heating ? 250 : -120) * dt;
          state.temp = G.clamp(state.temp, 20, 1200);
          if (state.temp >= 950 && state.temp <= 1050) { state.progress += dt * 42; state.overT = 0; }
          else if (state.temp > 1100) { state.overT += dt; state.progress -= dt * 38; }
          else if (state.temp < 900) { state.overT = 0; state.progress -= dt * 7; }
          else state.overT = 0;
          state.progress = G.clamp(state.progress, 0, 100);
          const needle = document.getElementById('kilnNeedle'); if (needle) needle.style.left = ((state.temp - 20) / 1180 * 100).toFixed(1) + '%';
          const tEl = document.getElementById('kilnTemp'); if (tEl) tEl.textContent = Math.round(state.temp);
          const sEl = document.getElementById('kilnState');
          if (sEl) {
            let label = '冷窑', cls = '';
            if (state.temp >= 950 && state.temp <= 1050) { label = '✓ 目标温区'; cls = 'ok'; }
            else if (state.temp > 1100) { label = '⚠ 过火'; cls = 'hot'; }
            else if (state.temp > 600) label = '升温中';
            else if (state.temp > 200) label = '余温';
            sEl.textContent = label; sEl.className = cls;
          }
          const bar = document.getElementById('kilnBar'); if (bar) bar.style.width = state.progress + '%';
          const pct = document.getElementById('kilnPct'); if (pct) pct.textContent = Math.round(state.progress) + '%';
          if (state.progress >= 100) finishKiln();
        }
        // 窑火与烟
        if (kilnActive) {
          const heat = G.clamp((state.temp - 250) / 750, 0, 1);
          if (ctx.kilnGlow) { ctx.kilnGlow.visible = state.temp > 220; ctx.kilnGlow.material.emissiveIntensity = 0.5 + heat * 1.4; ctx.kilnGlow.scale.setScalar(0.7 + heat * 0.5 + Math.sin(t * 11) * 0.06 * heat); }
          if (ctx.kilnLight) ctx.kilnLight.intensity = heat * 1.9 + Math.sin(t * 9) * 0.15 * heat;
          if (ctx.kilnSmoke) {
            ctx.kilnSmoke.visible = state.temp > 600;
            if (ctx.kilnSmoke.visible) ctx.kilnPuffs.forEach((p, i) => {
              const k = ((t * 0.32 + p.userData.phase) % 1);
              p.position.set(Math.sin(k * 5 + i) * 0.35, k * 2.6, Math.cos(k * 4 + i) * 0.25);
              p.scale.setScalar(0.6 + k * 1.8); p.material.opacity = 0.55 * (1 - k);
            });
          }
        }
        if (ctx.goldDust) ctx.goldDust.update(t, dt);
      }
    };
  }

})();
