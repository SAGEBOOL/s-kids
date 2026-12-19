/* 方寸奇迹 · 首页地球仪 */
(function () {
  const G = window.G;
  const R = 2.05;
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const LAND = [
    // 北美洲
    [[-168, 66], [-150, 70], [-125, 71], [-100, 73], [-82, 69], [-64, 59], [-56, 50], [-66, 45], [-74, 37], [-81, 26], [-97, 26], [-105, 20], [-112, 30], [-124, 40], [-130, 54], [-150, 60]],
    // 格陵兰
    [[-55, 82], [-22, 81], [-18, 70], [-40, 60], [-58, 67]],
    // 南美洲
    [[-80, 11], [-62, 10], [-50, 0], [-36, -6], [-38, -22], [-50, -35], [-58, -52], [-70, -55], [-75, -40], [-80, -15]],
    // 欧洲
    [[-10, 36], [-9, 43], [-2, 48], [2, 52], [6, 58], [12, 56], [20, 60], [30, 70], [45, 68], [55, 58], [50, 48], [40, 44], [30, 40], [24, 36], [15, 38], [8, 42], [0, 40]],
    // 不列颠
    [[-6, 50], [-2, 54], [-3, 58], [-7, 57]],
    // 非洲
    [[-17, 15], [-10, 5], [8, 4], [10, -2], [13, -12], [15, -28], [22, -35], [32, -28], [40, -15], [42, -2], [51, 12], [43, 12], [35, 22], [32, 31], [10, 37], [-6, 36], [-17, 22]],
    // 马达加斯加
    [[44, -13], [50, -16], [48, -25], [44, -22]],
    // 亚洲
    [[30, 70], [60, 72], [100, 76], [140, 72], [170, 68], [178, 62], [160, 58], [142, 50], [135, 42], [128, 36], [122, 30], [120, 22], [108, 15], [105, 8], [98, 10], [92, 20], [88, 22], [80, 10], [72, 20], [66, 25], [58, 25], [52, 28], [45, 38], [40, 44], [50, 48], [55, 58], [45, 68]],
    // 阿拉伯半岛
    [[35, 30], [45, 30], [58, 22], [55, 15], [45, 12], [38, 22]],
    // 日本
    [[130, 32], [137, 35], [142, 42], [146, 45], [141, 41], [135, 34], [130, 32]],
    // 东南亚群岛
    [[96, 5], [105, 2], [116, 1], [120, -4], [108, -7], [100, -2]],
    [[120, 2], [128, 2], [130, -4], [122, -6], [118, -2]],
    // 澳大利亚
    [[114, -22], [122, -18], [130, -12], [138, -14], [145, -18], [153, -27], [150, -37], [140, -38], [130, -32], [116, -34]],
    // 新西兰
    [[166, -46], [174, -41], [178, -38], [172, -43], [168, -47]],
    // 南极洲
    [[-180, -90], [-180, -72], [-140, -75], [-100, -73], [-60, -66], [-20, -72], [20, -70], [60, -68], [100, -67], [140, -70], [180, -72], [180, -90]]
  ];

  function makeEarthTexture() {
    const W = 2048, H = 1024;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const px = lon => (lon + 180) / 360 * W;
    const py = lat => (90 - lat) / 180 * H;

    // 海洋
    const og = ctx.createLinearGradient(0, 0, 0, H);
    og.addColorStop(0, '#0b2f3e');
    og.addColorStop(0.28, '#14566a');
    og.addColorStop(0.5, '#1a7082');
    og.addColorStop(0.72, '#14566a');
    og.addColorStop(1, '#0b2f3e');
    ctx.fillStyle = og; ctx.fillRect(0, 0, W, H);
    // 海洋深浅色块
    const rnd = G.rng(42);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W, y = rnd() * H, rw = 60 + rnd() * 220, rh = 14 + rnd() * 40;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, rw);
      gr.addColorStop(0, rnd() > 0.5 ? 'rgba(70,190,200,0.10)' : 'rgba(4,28,40,0.16)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, rh / rw); ctx.translate(-x, -y);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, rw, 0, TAU); ctx.fill(); ctx.restore();
    }
    // 经纬线
    ctx.strokeStyle = 'rgba(255,235,190,0.075)'; ctx.lineWidth = 1.5;
    for (let lat = -60; lat <= 60; lat += 20) { ctx.beginPath(); ctx.moveTo(0, py(lat)); ctx.lineTo(W, py(lat)); ctx.stroke(); }
    for (let lon = -180; lon <= 180; lon += 20) { ctx.beginPath(); ctx.moveTo(px(lon), 0); ctx.lineTo(px(lon), H); ctx.stroke(); }
    // 赤道
    ctx.strokeStyle = 'rgba(255,214,120,0.16)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, py(0)); ctx.lineTo(W, py(0)); ctx.stroke();

    function pathPoly(poly) {
      const n = poly.length;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const p1 = poly[(i + 1) % n], p2 = poly[(i + 2) % n];
        const x1 = px(p1[0]), y1 = py(p1[1]), x2 = px(p2[0]), y2 = py(p2[1]);
        if (i === 0) {
          const p0 = poly[0];
          ctx.moveTo((px(p0[0]) + x1) / 2, (py(p0[1]) + y1) / 2);
        }
        ctx.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2);
      }
      ctx.closePath();
    }
    // 大陆：亮绿卡通配色（草原绿 + 沙漠金 + 高纬浅色）
    ctx.save();
    ctx.shadowColor = 'rgba(3,20,28,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
    LAND.forEach(poly => {
      pathPoly(poly);
      const lg = ctx.createLinearGradient(0, py(70), 0, py(-55));
      lg.addColorStop(0, '#8ad06c'); lg.addColorStop(0.45, '#5cb464'); lg.addColorStop(1, '#43985f');
      ctx.fillStyle = lg; ctx.fill();
    });
    ctx.restore();
    // 陆地内部纹理与海岸描边
    LAND.forEach((poly) => {
      ctx.save(); pathPoly(poly); ctx.clip();
      // 沙漠带（撒哈拉—阿拉伯—印度）
      const dg = ctx.createLinearGradient(0, py(36), 0, py(10));
      dg.addColorStop(0, 'rgba(242,206,120,0)'); dg.addColorStop(0.3, 'rgba(242,206,120,0.86)');
      dg.addColorStop(0.7, 'rgba(236,194,104,0.86)'); dg.addColorStop(1, 'rgba(236,194,104,0)');
      ctx.fillStyle = dg; ctx.fillRect(0, py(36), W, py(10) - py(36));
      // 高纬浅色
      const pg = ctx.createLinearGradient(0, py(76), 0, py(60));
      pg.addColorStop(0, 'rgba(238,246,230,0.5)'); pg.addColorStop(1, 'rgba(238,246,230,0)');
      ctx.fillStyle = pg; ctx.fillRect(0, py(76), W, py(60) - py(76));
      // 内部色斑（深绿林带 + 浅黄高地）
      for (let i = 0; i < 34; i++) {
        const p = poly[Math.floor(rnd() * poly.length)];
        const x = px(p[0]) + (rnd() - 0.5) * 190, y = py(p[1]) + (rnd() - 0.5) * 120;
        const r = 16 + rnd() * 44;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        const col = rnd() > 0.5 ? 'rgba(46,120,74,0.30)' : 'rgba(214,232,140,0.30)';
        gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      ctx.restore();
      pathPoly(poly);
      ctx.strokeStyle = 'rgba(255,248,226,0.92)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
      pathPoly(poly);
      ctx.strokeStyle = 'rgba(28,84,62,0.5)'; ctx.lineWidth = 2.4; ctx.stroke();
    });
    // 南极冰盖
    ctx.save();
    ctx.beginPath(); ctx.rect(0, py(-72), W, H - py(-72)); ctx.clip();
    ctx.fillStyle = 'rgba(246,240,226,0.92)';
    ctx.beginPath(); ctx.moveTo(0, py(-72));
    for (let lon = -180; lon <= 180; lon += 12) ctx.lineTo(px(lon), py(-72 - Math.sin(lon * 0.07) * 2.2));
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 细碎颗粒
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,246,220,0.07)' : 'rgba(8,40,52,0.10)';
      ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function makeCloudTexture() {
    const W = 1024, H = 512;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const rnd = G.rng(99);
    for (let i = 0; i < 30; i++) {
      const cx = rnd() * W, cy = 70 + rnd() * (H - 170);
      const n = 4 + Math.floor(rnd() * 4);
      for (let j = 0; j < n; j++) {
        const x = cx + (rnd() - 0.5) * 120, y = cy + (rnd() - 0.5) * 34, r = 22 + rnd() * 36;
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,250,238,0.85)'); gr.addColorStop(0.55, 'rgba(255,250,238,0.4)'); gr.addColorStop(1, 'rgba(255,250,238,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
    }
    return new THREE.CanvasTexture(c);
  }

  const LABEL_OFFSETS = {
    terracotta: [-46, -86]
  };
  // 地中海七座奇迹聚成一簇，用环形标注槽位排布（避免标签相互压叠）
  const CLUSTER_SLOTS = {
    zeus: [-1, -50],
    mausoleum: [-1, -2],
    temple: [-1, 46],
    gardens: [1, -72],
    colossus: [1, -26],
    pyramid: [1, 20],
    lighthouse: [1, 64]
  };

  class HomeScene {
    constructor(app) {
      this.app = app;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
      this.camera.position.set(0, 0.35, 9.3);
      this.camera.lookAt(0, 0, 0);
      this.root = new THREE.Group(); this.scene.add(this.root);
      this.tilt = new THREE.Group(); this.root.add(this.tilt);
      this.spin = new THREE.Group(); this.tilt.add(this.spin);

      // 地球
      const earthTex = makeEarthTexture();
      const earthMat = new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.74, metalness: 0.04 });
      this.earth = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 52), earthMat);
      this.earth.castShadow = false; this.earth.receiveShadow = false;
      this.spin.add(this.earth);

      // 云层
      const cloudMat = new THREE.MeshBasicMaterial({ map: makeCloudTexture(), transparent: true, opacity: 0.3, depthWrite: false });
      this.clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.018, 48, 32), cloudMat);
      this.spin.add(this.clouds);

      // 大气辉光
      const atmoMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
        uniforms: { uColor: { value: new THREE.Color(0x66e0d2) } },
        vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
        fragmentShader: 'uniform vec3 uColor; varying vec3 vN; varying vec3 vV; void main(){ float i=pow(1.0-abs(dot(normalize(vN),normalize(vV))), 2.6); gl_FragColor=vec4(uColor, i*0.9); }'
      });
      this.atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.15, 48, 32), atmoMat);
      this.root.add(this.atmo);

      // 灯光
      this.scene.add(new THREE.AmbientLight(0xa8d0d6, 0.46));
      const key = new THREE.DirectionalLight(0xffe8c8, 1.15); key.position.set(-4, 3.5, 6); this.scene.add(key);
      const rim = new THREE.DirectionalLight(0x5fd8d0, 0.6); rim.position.set(5, -1.5, -4); this.scene.add(rim);
      const fill = new THREE.PointLight(0xffb45e, 0.45, 20); fill.position.set(3.5, 2.0, 4.5); this.scene.add(fill);

      // 星星
      const starGeo = new THREE.BufferGeometry();
      const N = 520, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const rnd = G.rng(7);
      for (let i = 0; i < N; i++) {
        const r = 9 + rnd() * 22, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = r * Math.cos(ph); pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 6;
        const warm = rnd();
        col[i * 3] = 0.75 + warm * 0.25; col[i * 3 + 1] = 0.82 + warm * 0.12; col[i * 3 + 2] = 0.72 + (1 - warm) * 0.26;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const starMat = new THREE.PointsMaterial({ size: 0.11, map: G.dotTexture(), transparent: true, opacity: 0.85, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending });
      this.stars = new THREE.Points(starGeo, starMat); this.scene.add(this.stars);

      // 轨道环与卫星
      this.orbit = new THREE.Group(); this.orbit.rotation.set(1.12, 0, -0.34); this.root.add(this.orbit);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.36 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.08, 0.009, 6, 140), ringMat); this.orbit.add(ring);
      const dotsGeo = new THREE.BufferGeometry(); const dp = [];
      for (let i = 0; i < 120; i++) { const a = i / 120 * TAU; if (i % 3 === 0) dp.push(Math.cos(a) * 3.34, Math.sin(a) * 3.34, 0); }
      dotsGeo.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
      this.orbit.add(new THREE.Points(dotsGeo, new THREE.PointsMaterial({ color: 0xffe2a8, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false })));
      this.moonPivot = new THREE.Group(); this.orbit.add(this.moonPivot);
      const moon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), new THREE.MeshToonMaterial({ color: 0xffe6b0, gradientMap: G.toonGrad }));
      moon.position.set(3.08, 0, 0); this.moonPivot.add(moon);

      // 环境浮尘
      this.spark = G.sparkField(this.scene, { count: 46, w: 16, d: 4, h: 9, y0: -4, color: 0xffdca0, size: 0.14, opacity: 0.5, seed: 5 });

      // 标记
      this.markers = [];
      this.baseYaw = -(90 + 42) * DEG;
      this.baseTilt = 0.38;
      this.yaw = this.baseYaw; this.tiltX = this.baseTilt;
      this.targetYaw = this.baseYaw; this.targetTilt = this.baseTilt;
      this.selected = null; this.dragging = false; this.dragMoved = 0;
      this.zoomFactor = 1; this.zoomTarget = 1;
      this.time = 0; this.baseZ = 9.3;
      this.buildMarkers();
      this.bindDrag();
    }

    latLon(lat, lon, r) {
      const la = lat * DEG, lo = lon * DEG;
      // 与 SphereGeometry 的等距圆柱投影 UV 对齐：lon=0 → +X，lon=90E → -Z
      return new THREE.Vector3(Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r);
    }

    buildMarkers() {
      this.markerLayer = document.getElementById('markers');
      this.lineSvg = document.getElementById('markerLines');
      this.markerLayer.innerHTML = ''; this.lineSvg.innerHTML = '';
      WONDERS.forEach(w => {
        const anchor = new THREE.Group();
        anchor.position.copy(this.latLon(w.coords[0], w.coords[1], R * 1.012));
        this.spin.add(anchor);
        // 3D 小光点
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
        anchor.add(dot);
        // DOM
        const pin = document.createElement('button');
        pin.className = 'pin'; pin.dataset.id = w.id;
        pin.style.setProperty('--accent', w.accent);
        pin.innerHTML = `<span class="pin-pulse"></span><span class="pin-core">${w.no}</span>`;
        pin.setAttribute('aria-label', w.name);
        this.markerLayer.appendChild(pin);
        const label = document.createElement('button');
        label.className = 'pin-label'; label.dataset.id = w.id;
        label.innerHTML = `<b>${w.short}</b><small></small>`;
        this.markerLayer.appendChild(label);
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('class', 'pin-line'); line.dataset.id = w.id;
        this.lineSvg.appendChild(line);
        const onPick = (e) => { e.stopPropagation(); if (this.dragMoved > 6) return; G.audio.click(); this.app.onMarkerPick(w.id); };
        pin.addEventListener('click', onPick);
        label.addEventListener('click', onPick);
        pin.addEventListener('pointerenter', () => this.setHover(w.id, true));
        pin.addEventListener('pointerleave', () => this.setHover(w.id, false));
        label.addEventListener('pointerenter', () => this.setHover(w.id, true));
        label.addEventListener('pointerleave', () => this.setHover(w.id, false));
        this.markers.push({ id: w.id, anchor, pin, label, line, world: new THREE.Vector3(), screen: { x: 0, y: 0, vis: true } });
      });
      this.refresh();
    }

    refresh() {
      const app = this.app;
      this.markers.forEach(m => {
        const w = WONDER_BY_ID[m.id];
        const done = app.state.completed[m.id];
        m.pin.classList.toggle('done', !!done);
        m.label.classList.toggle('done', !!done);
        m.pin.querySelector('.pin-core').textContent = done ? '✓' : w.no;
        m.label.querySelector('small').textContent = done ? `${w.place.split(' · ')[0]} · 已点亮` : w.place.split(' · ')[0];
      });
    }

    setHover(id, on) {
      this.markers.forEach(m => { if (m.id === id) { m.pin.classList.toggle('hover', on); m.label.classList.toggle('hover', on); } });
    }

    select(id) {
      this.selected = id;
      this.markers.forEach(m => {
        m.pin.classList.toggle('selected', m.id === id);
        m.label.classList.toggle('selected', m.id === id);
      });
      if (id) {
        const w = WONDER_BY_ID[id];
        const desired = -(90 + w.coords[1]) * DEG;
        // 找与当前角度最近的等价角
        let d = desired - this.yaw;
        while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
        this.targetYaw = this.yaw + d;
        this.targetTilt = 0.4 - (w.coords[0] - 28) * 0.006;
        this.zoomTarget = 1.07;
      } else {
        this.targetYaw = this.baseYaw;
        this.targetTilt = this.baseTilt;
        this.zoomTarget = 1;
      }
    }

    deselect() { this.select(null); }

    bindDrag() {
      const el = document.getElementById('gl');
      this._down = (e) => {
        if (this.app.mode !== 'home' || e.button === 2) return;
        this.dragging = true; this.dragMoved = 0; this.lastX = e.clientX; this.lastY = e.clientY;
        this._dragStartYaw = this.yaw; this._dragStartTilt = this.tiltX;
      };
      this._move = (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
        this.dragMoved += Math.abs(dx) + Math.abs(dy);
        this.yaw += dx * 0.006;
        this.tiltX = G.clamp(this.tiltX + dy * 0.004, 0.05, 0.85);
        this.targetYaw = this.yaw; this.targetTilt = this.tiltX;
        this.baseYaw = this.yaw; this.baseTilt = this.tiltX;
        this.lastX = e.clientX; this.lastY = e.clientY;
      };
      this._up = (e) => {
        if (!this.dragging) return;
        this.dragging = false;
        if (this.dragMoved < 5 && e.target === el) {
          this.app.onGlobeClickEmpty();
        }
      };
      el.addEventListener('pointerdown', this._down);
      window.addEventListener('pointermove', this._move);
      window.addEventListener('pointerup', this._up);
      el.addEventListener('contextmenu', e => e.preventDefault());
    }

    resize(w, h) {
      this.w = w; this.h = h;
      this.camera.aspect = w / h;
      if (w < 900) {
        this.baseZ = 16.4;
        this.root.position.set(0, -0.52, 0);
      } else {
        this.baseZ = 9.3;
        this.root.position.set(w > 1500 ? 0.34 : 0.22, 0.02, 0);
      }
      this.camera.position.set(0, 0.35, this.baseZ / this.zoomFactor);
      this.camera.lookAt(0, 0, 0);
      this.camera.updateProjectionMatrix();
    }

    update(dt, t) {
      this.time = t;
      if (!this.dragging) {
        if (!this.selected) {
          // 轻轻呼吸摆动
          const osc = Math.sin(t * 0.32) * 0.045;
          this.targetYaw = this.baseYaw + osc;
          this.targetTilt = this.baseTilt + Math.sin(t * 0.23) * 0.012;
        }
        this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 3.2);
        this.tiltX += (this.targetTilt - this.tiltX) * Math.min(1, dt * 3.2);
      }
      this.zoomFactor += (this.zoomTarget - this.zoomFactor) * Math.min(1, dt * 2.4);
      this.camera.position.z = this.baseZ / this.zoomFactor;
      this.camera.lookAt(0, 0, 0);
      this.spin.rotation.y = this.yaw;
      this.tilt.rotation.x = this.tiltX;
      this.tilt.rotation.z = -0.1;
      this.clouds.rotation.y = t * 0.018;
      this.stars.rotation.y = t * 0.008;
      this.moonPivot.rotation.z = t * 0.22;
      this.orbit.rotation.y = Math.sin(t * 0.15) * 0.06;
      this.spark.update(t, dt);
      this.updateMarkers();
    }

    updateMarkers() {
      if (!this.w || !this.h) return;
      const camDir = new THREE.Vector3(0, 0.35, this.baseZ).sub(this.root.position).normalize();
      const center = new THREE.Vector3(); this.root.getWorldPosition(center);
      const small = this.w < 900;
      const offScale = this.w < 1180 ? 0.8 : 1;
      const v = new THREE.Vector3();
      let sx = 0, sy = 0, sn = 0;
      this.markers.forEach(m => {
        m.anchor.getWorldPosition(m.world);
        v.copy(m.world).project(this.camera);
        const x = (v.x * 0.5 + 0.5) * this.w, y = (-v.y * 0.5 + 0.5) * this.h;
        const rel = m.world.clone().sub(center);
        const facing = rel.clone().normalize().dot(camDir);
        const vis = facing > 0.16;
        m.screen.x = x; m.screen.y = y; m.screen.vis = vis;
        if (vis && CLUSTER_SLOTS[m.id]) { sx += x; sy += y; sn++; }
      });
      const cx = sn ? sx / sn : this.w * 0.5, cy = sn ? sy / sn : this.h * 0.5;
      // 移动端：聚簇的图钉沿小环展开，避免互相盖住
      const ringList = small ? this.markers.filter(m => m.screen.vis && CLUSTER_SLOTS[m.id]) : [];
      ringList.sort((a, b) => Math.atan2(a.screen.y - cy, a.screen.x - cx) - Math.atan2(b.screen.y - cy, b.screen.x - cx));
      const ringR = 48;
      this.markers.forEach(m => {
        const vis = m.screen.vis;
        const x = m.screen.x, y = m.screen.y;
        let px = x, py = y, lx = x, ly = y, side = 0;
        if (CLUSTER_SLOTS[m.id] && !small) {
          const slot = CLUSTER_SLOTS[m.id]; side = slot[0];
          px = cx + side * 116 * offScale; py = cy + slot[1] * offScale;
          lx = cx + side * 202 * offScale; ly = py;
          px = G.clamp(px, this.w * 0.36, this.w * 0.70);
          lx = G.clamp(lx, this.w * 0.37 + 30, this.w * 0.72 - 30);
        } else if (CLUSTER_SLOTS[m.id] && small) {
          const i = ringList.indexOf(m);
          const a = -Math.PI / 2 + (i / Math.max(1, ringList.length)) * TAU;
          px = cx + Math.cos(a) * ringR; py = cy + Math.sin(a) * ringR;
          lx = px; ly = py;
        } else {
          const off = LABEL_OFFSETS[m.id] || [90, 0];
          lx = x + off[0] * offScale; ly = y + off[1] * offScale;
          if (!small) { px = Math.min(px, this.w * 0.70); lx = G.clamp(lx, 80, this.w * 0.72 - 50); }
        }
        m.pin.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(-50%,-50%)`;
        m.pin.style.opacity = vis ? 1 : 0;
        m.pin.style.pointerEvents = vis ? 'auto' : 'none';
        m.label.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) translate(-50%,-50%)`;
        m.label.style.opacity = vis && !small ? 1 : 0;
        m.label.style.pointerEvents = (vis && !small) ? 'auto' : 'none';
        m.label.style.textAlign = side < 0 ? 'right' : 'left';
        m.line.setAttribute('x1', x.toFixed(1)); m.line.setAttribute('y1', y.toFixed(1));
        m.line.setAttribute('x2', px.toFixed(1)); m.line.setAttribute('y2', py.toFixed(1));
        m.line.style.opacity = (vis && !small) ? (m.id === this.selected ? 0.95 : 0.5) : 0;
      });
    }
  }

  window.HomeScene = HomeScene;
})();
