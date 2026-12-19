/* 方寸奇迹 · 内页探险引擎 */
(function () {
  const G = window.G;
  const STAGE_NAMES = ['勘址', '备料', '运输', '建造'];
  const STAGE_SUB = ['读懂土地', '挑选材料', '推演方案', '亲手营造'];
  const STAGE_ICONS = ['🔍', '🧺', '🧭', '🔨'];

  /* 材料堆外观 */
  G.materialPile = function (parent, kind, color) {
    const g = new THREE.Group();
    const c = color || '#d8c39a';
    if (kind === 'stone') {
      G.box(g, 0.95, 0.55, 0.8, c, 0, 0.28, 0, { outline: 0.04, ry: 0.12 });
      G.box(g, 0.78, 0.5, 0.7, G.shade(c, 0.1), -0.08, 0.8, 0.02, { outline: 0.04, ry: -0.2 });
      G.box(g, 0.5, 0.4, 0.5, G.shade(c, -0.06), 0.7, 0.2, 0.35, { outline: 0.035, ry: 0.5 });
    } else if (kind === 'marble') {
      G.box(g, 0.9, 0.5, 0.72, c, 0, 0.26, 0, { outline: 0.04, ry: -0.1 });
      G.box(g, 0.8, 0.45, 0.62, G.shade(c, 0.08), 0.06, 0.73, 0.04, { outline: 0.04, ry: 0.16 });
      G.box(g, 0.42, 0.36, 0.4, '#ffffff', 0.7, 0.2, 0.34, { outline: 0.035, ry: 0.4 });
    } else if (kind === 'brick') {
      for (let l = 0; l < 3; l++) for (let i = 0; i < 2 - (l % 2); i++) {
        G.box(g, 0.72, 0.26, 0.42, G.shade(c, l * 0.06 - 0.03), (i - 0.5) * 0.78 + (l % 2 ? 0.38 : 0), 0.14 + l * 0.27, 0, { outline: 0.03, ry: 0.05 });
      }
    } else if (kind === 'wood') {
      const cols = [c, G.shade(c, 0.12), G.shade(c, -0.08)];
      for (let i = 0; i < 3; i++) {
        G.cyl(g, 0.17, 0.17, 1.25, 8, cols[i], 0, 0.18 + (i === 1 ? 0.28 : 0), (i - 1) * 0.35, { rz: Math.PI / 2, ry: 0.15, outline: 0.035 });
        G.cyl(g, 0.175, 0.175, 0.05, 8, '#d9b77e', 0.63, 0.18 + (i === 1 ? 0.28 : 0), (i - 1) * 0.35 + 0.06, { rz: Math.PI / 2, ry: 0.15 });
      }
    } else if (kind === 'clay') {
      G.sphere(g, 0.55, c, 0, 0.3, 0, { outline: 0.04, scale: [1.15, 0.6, 0.95], ws: 12, hs: 8 });
      G.cyl(g, 0.22, 0.3, 0.5, 9, G.shade(c, 0.08), 0.52, 0.3, 0.24, { outline: 0.035 });
      G.torus(g, 0.24, 0.07, G.shade(c, -0.06), 0.52, 0.57, 0.24, { rx: Math.PI / 2, outline: 0.025 });
    } else if (kind === 'reed') {
      for (let i = 0; i < 5; i++) G.cyl(g, 0.06, 0.07, 1.2, 6, G.shade(c, i * 0.05 - 0.1), (i - 2) * 0.14, 0.22, 0, { rz: Math.PI / 2, ry: 0.25, outline: 0.025 });
      G.box(g, 0.14, 0.5, 1.0, '#b98c4e', 0, 0.28, 0, { outline: 0.025 });
    } else if (kind === 'gold') {
      G.box(g, 0.7, 0.3, 0.5, c, 0, 0.16, 0, { outline: 0.035, ry: 0.1 });
      G.box(g, 0.62, 0.26, 0.44, G.shade(c, 0.15), -0.05, 0.45, 0.03, { outline: 0.035, ry: -0.12 });
      G.box(g, 0.36, 0.22, 0.3, '#ffe38a', 0.62, 0.12, 0.3, { outline: 0.03, ry: 0.4 });
    } else if (kind === 'bronze') {
      G.box(g, 0.8, 0.28, 0.46, c, 0, 0.15, 0, { outline: 0.035, ry: 0.1 });
      G.box(g, 0.72, 0.26, 0.42, G.shade(c, 0.14), 0.05, 0.43, 0, { outline: 0.035, ry: -0.15 });
      G.box(g, 0.36, 0.24, 0.36, '#5f9a8a', 0.66, 0.13, 0.3, { outline: 0.03, ry: 0.4 });
    } else if (kind === 'lead') {
      G.box(g, 0.86, 0.18, 0.44, c, 0, 0.1, 0, { outline: 0.03, ry: 0.08 });
      G.box(g, 0.82, 0.18, 0.42, G.shade(c, 0.12), 0.02, 0.29, 0, { outline: 0.03, ry: -0.08 });
      G.box(g, 0.78, 0.18, 0.4, G.shade(c, -0.05), 0, 0.48, 0, { outline: 0.03, ry: 0.03 });
    } else {
      G.box(g, 0.9, 0.5, 0.7, c, 0, 0.26, 0, { outline: 0.04 });
    }
    parent.add(g);
    return g;
  };

  class Stage {
    constructor(app, wonder) {
      this.app = app;
      this.wonder = wonder;
      this.id = wonder.id;
      this.def = WONDER_SCENES[wonder.id];
      this.groundY = this.def.groundY || 0;
      this.walkAreas = this.def.walk || [{ x: -10, z: -10, w: 20, d: 20 }];
      this.obstacles = (this.def.obstacles || []).slice();
      this.spawn = this.def.spawn || [0, 7];
      this.paused = false; this.finished = false; this.time = 0;
      this.keys = new Set();
      this.nodeClickables = []; this.buildClickables = [];
      this.nodes = []; this.nodeGroups = [];
      this.camYaw = Math.PI / 4; this.camYawTarget = Math.PI / 4; this.camZoom = 1; this.camZoomTarget = 1;
      this.camElev = 0.61548;
      this.rotating = false; this.pointerDown = false; this.pointerMoved = false;
      this.moveTarget = null; this.pendingNode = null; this.stuckT = 0;
      this.lastMapDraw = -1;
      this.panelCollapsed = false;
      this.shake = 0;
      this.loadProgress();
    }

    loadProgress() {
      const p = this.app.state.progress[this.id] || {};
      this.stageIndex = Math.min(3, p.stage || 0);
      this.surveyDone = new Set(p.survey || []);
      this.mats = Object.assign({}, p.mats || {});
      this.wonder.materials.forEach(m => { if (this.mats[m.id] === undefined) this.mats[m.id] = 0; });
      this.logisticsDone = !!p.logistics;
      this.logisticsAnimating = false;
      this.logisticsTried = {};
      this.buildDone = false;
    }

    saveProgress() {
      const st = this.app.state;
      st.progress[this.id] = {
        stage: this.buildDone ? 4 : this.stageIndex,
        survey: Array.from(this.surveyDone),
        mats: Object.assign({}, this.mats),
        logistics: this.logisticsDone
      };
      this.app.saveState();
    }

    /* ================= 场景搭建 ================= */
    init() {
      const w = this.wonder, def = this.def;
      this.scene = new THREE.Scene();
      const aspect = window.innerWidth / window.innerHeight;
      this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 120);
      // 原色直出管线：把各沙盘自带的灯光权重整体收一档，避免顶面过曝
      const hemiI = (def.hemi === undefined ? 0.82 : def.hemi) * 0.5;
      const sunI = (def.sunI === undefined ? 1.15 : def.sunI) * 0.55;
      this.scene.add(new THREE.HemisphereLight(def.sky || 0xfff4dd, def.ground || 0x6f7a62, hemiI));
      const sun = new THREE.DirectionalLight(def.sun || 0xfff1d6, sunI);
      sun.position.set(-8, 17, 11); sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
      sun.shadow.camera.near = 1; sun.shadow.camera.far = 50; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025;
      this.scene.add(sun); this.sun = sun;
      if (def.ambient) { const a = new THREE.AmbientLight(def.ambient[0], def.ambient[1] * 0.7); this.scene.add(a); }

      // 地形基座
      G.base(this.scene, { w: 24, d: 24, strata: def.strata, seed: w.no * 3 });
      this.buildRoot = new THREE.Group(); this.scene.add(this.buildRoot);
      def.build(this);

      // 主角
      this.avatar = G.avatar(this.scene, { tunic: def.avatarTunic || '#3f6fa8' });
      this.avatar.root.position.set(this.spawn[0], this.groundY, this.spawn[1]);
      this.avatar.root.rotation.y = Math.PI;
      this.avatarPos = new THREE.Vector2(this.spawn[0], this.spawn[1]);
      this.facing = Math.PI;

      // 环境粒子
      const sp = def.spark || {};
      this.spark = G.sparkField(this.scene, Object.assign({ count: 64, w: 22, h: 10, d: 22, y0: this.groundY + 0.4, seed: w.no * 5 }, sp));

      // 移动目标环
      const tm = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.34, 24), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      tm.rotation.x = -Math.PI / 2; tm.visible = false; tm.renderOrder = 6;
      this.targetMarker = tm; this.scene.add(tm);

      this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(this.groundY));
      this.raycaster = new THREE.Raycaster();
      this.mouse = new THREE.Vector2();
      this.camTarget = new THREE.Vector3();
      this.camTargetCur = null;

      // 建造玩法
      this.buildLogic = def.makeBuild ? def.makeBuild(this) : null;

      this.initUI();
      this.bindEvents();
      this.setStage(this.stageIndex, true);
      this.resize(window.innerWidth, window.innerHeight);
      this.updateCamera(0, true);
    }

    /* ================= UI ================= */
    initUI() {
      const w = this.wonder;
      const ui = document.getElementById('stageUI');
      ui.style.setProperty('--accent', w.accent);
      document.getElementById('stageEmblem').textContent = w.emblem;
      document.getElementById('stageTitle').textContent = w.name;
      document.getElementById('stageSub').textContent = w.place;
      document.getElementById('stageSub').style.display = '';
      document.getElementById('panelStripe').style.background = `repeating-linear-gradient(90deg, ${w.accent} 0 18px, #1b2a24 18px 24px)`;
      document.getElementById('sidePanel').style.setProperty('--accent', w.accent);
      document.getElementById('guideBar').classList.remove('hidden');
      document.getElementById('minimapWrap').classList.remove('hidden');
      document.getElementById('controlsHint').classList.remove('hidden');
      this.renderStepper();
    }

    renderStepper() {
      const el = document.getElementById('stepper');
      el.innerHTML = STAGE_NAMES.map((n, i) => {
        const cls = i < this.stageIndex || (this.buildDone) ? 'done' : (i === this.stageIndex ? 'active' : '');
        const no = (i < this.stageIndex || this.buildDone) ? '✓' : (i + 1);
        return `<div class="step ${cls}"><span class="step-no">${no}</span><span>${n}</span></div>`;
      }).join('');
    }

    setGuide(text) {
      const el = document.getElementById('guideText');
      if (el.textContent === text) return;
      el.textContent = text;
      const bar = document.getElementById('guideBar');
      bar.classList.remove('pop'); void bar.offsetWidth; bar.classList.add('pop');
    }

    toast(icon, title, text, ms) {
      const el = document.getElementById('stageToast');
      el.innerHTML = `<span class="st-ico">${icon}</span><div class="st-txt"><b>${title}</b><span>${text || ''}</span></div>`;
      el.classList.add('show');
      clearTimeout(this._toastT);
      this._toastT = setTimeout(() => el.classList.remove('show'), ms || 3600);
    }

    refreshPanel() {
      const w = this.wonder, i = this.stageIndex;
      document.getElementById('panelEyebrow').textContent = `第 ${i + 1} 章 / 共 4 章 · ${this.def.chapterTag || 'EXPLORATION'}`;
      document.getElementById('panelTitle').textContent = `${STAGE_NAMES[i]} · ${STAGE_SUB[i]}`;
      const descEl = document.getElementById('panelDesc');
      const body = document.getElementById('panelBody');
      const foot = document.getElementById('panelFoot');
      if (i === 0) {
        descEl.textContent = '在沙盘里找到 3 处发光的地标。走近观察，读懂这座奇迹为什么建在这里。';
        body.innerHTML = this.surveyHTML();
        foot.innerHTML = this.surveyDone.size >= 3
          ? `<button class="btn btn-primary" data-foot="next">下一步 · 备料 →</button>`
          : `<button class="btn btn-primary" data-foot="next" disabled>完成 3 处勘察（${this.surveyDone.size}/3）</button>`;
      } else if (i === 1) {
        descEl.textContent = '采集足够的材料。每采一处，手册会记下这种材料的脾气。';
        body.innerHTML = this.materialsHTML();
        foot.innerHTML = this.materialsComplete()
          ? `<button class="btn btn-primary" data-foot="next">下一步 · 运输 →</button>`
          : `<button class="btn btn-primary" data-foot="next" disabled>材料还没备齐（${this.matsTotal()}/${this.matsNeed()}）</button>`;
      } else if (i === 2) {
        descEl.textContent = '面对一个真实的工程难题，选出最合理的方案。选错也没关系，手册会告诉你为什么。';
        body.innerHTML = this.quizHTML();
        foot.innerHTML = `<button class="btn btn-primary" data-foot="next" ${this.logisticsDone ? '' : 'disabled'}>${this.logisticsDone ? '下一步 · 开始建造 →' : '先确定运输 / 工程方案'}</button>`;
        this.bindQuiz();
      } else if (i === 3) {
        if (this.finished) {
          // 竣工纪念页：完成后手册不再空白，回顾技能、知识点与传说
          descEl.textContent = '奇迹已经落成。这一章的知识，已经收进你的行囊。';
          body.innerHTML = this.completeHTML();
          foot.innerHTML = `<button class="btn btn-primary" data-foot="home">带着技能返回地球 →</button>`;
        } else if (this.buildLogic) {
          descEl.textContent = w.build.intro;
          body.innerHTML = this.buildLogic.panel();
          foot.innerHTML = this.buildLogic.footer();
          this.buildLogic.bind();
        }
      }
      body.scrollTop = 0;
    }

    surveyHTML() {
      const w = this.wonder;
      const items = w.survey.map(s => {
        const done = this.surveyDone.has(s.id);
        return `<div class="check-item ${done ? 'done' : ''}">
          <span class="ci-ico">${done ? '✅' : s.icon}</span>
          <div><b>${s.name}</b><p>${done ? s.text : '尚未勘察。点击沙盘中对应的发光标记，走近后观察。'}</p></div>
          <span class="ci-state">${done ? '已记录' : '待勘察'}</span>
        </div>`;
      }).join('');
      return `<div class="progress-line"><span>勘察进度</span><div class="progress-bar"><i style="width:${this.surveyDone.size / 3 * 100}%"></i></div><span>${this.surveyDone.size}/3</span></div><div class="check-list">${items}</div>`;
    }

    matsTotal() { return this.wonder.materials.reduce((a, m) => a + Math.min(this.mats[m.id] || 0, m.need), 0); }
    matsNeed() { return this.wonder.materials.reduce((a, m) => a + m.need, 0); }
    materialsComplete() { return this.wonder.materials.every(m => (this.mats[m.id] || 0) >= m.need); }

    materialsHTML() {
      const w = this.wonder;
      const total = this.matsTotal(), need = this.matsNeed();
      const rows = w.materials.map(m => {
        const have = Math.min(this.mats[m.id] || 0, m.need);
        return `<div class="mat-row ${have >= m.need ? 'full' : ''}" data-mat="${m.id}">
          <span class="mat-icon">${m.icon}</span>
          <div class="mat-info"><b><span>${m.name}</span><em>${have} / ${m.need}</em></b><div class="mat-bar"><i style="width:${have / m.need * 100}%"></i></div></div>
        </div>`;
      }).join('');
      const tip = this.lastMatTip ? `<div class="tip-box"><span>💡</span><div><b>${this.lastMatName}：</b>${this.lastMatTip}</div></div>` : `<div class="tip-box"><span>💡</span><div>走近发光的材料堆，点击它或按 <b>E</b> 采集。每种材料只出现在属于自己的产地。</div></div>`;
      return `<div class="progress-line"><span>备料进度</span><div class="progress-bar"><i style="width:${total / need * 100}%"></i></div><span>${total}/${need}</span></div><div class="mat-list">${rows}</div>${tip}`;
    }

    completeHTML() {
      const w = this.wonder;
      const sci = (w.science || []).map(s => `<div class="note-block"><h4><span>${s.tag}</span>${s.title}</h4><p>${s.text}</p></div>`).join('');
      const tl = (w.timeline || []).map(t => `<div class="stage-line done"><span class="sl-dot"></span><span><b>${t.y}</b> · ${t.t}</span></div>`).join('');
      return `<div class="build-lead"><span class="bl-ico">${w.skill.icon}</span><p>你亲手把它建成了。<b>技能「${w.skill.name}」</b>已收入行囊——${w.skill.desc}</p></div>
        <div class="complete-stats" style="margin:10px 0">
          <div class="cs"><b>3/3</b><span>勘址发现</span></div>
          <div class="cs"><b>${this.matsNeed()}/${this.matsNeed()}</b><span>备齐材料</span></div>
          <div class="cs"><b>✓</b><span>建造完成</span></div>
        </div>
        <div class="note-block" style="margin-top:4px"><h4><span>传说</span>${w.legendTitle}</h4><p>${w.legend}</p></div>
        <div class="panel-sub">营建知识 · 力学 · 材料 · 地理 · 气候</div>
        ${sci}
        <div class="panel-sub">它走过的时间</div>
        <div class="stage-list">${tl}</div>`;
    }

    quizHTML() {
      const q = this.wonder.quiz;
      const opts = q.options.map((o, i) => {
        const tried = this.logisticsTried[i];
        const cls = this.logisticsDone && o.ok ? 'correct' : (tried && !o.ok ? 'wrong' : (this.logisticsDone ? 'dim' : ''));
        const dis = this.logisticsDone || this.logisticsAnimating ? 'disabled' : '';
        return `<button class="quiz-opt ${cls}" data-q="${i}" ${dis}><span class="q-key">${'ABC'[i]}</span><span>${o.t}</span></button>`;
      }).join('');
      let fb = '';
      if (this.logisticsDone) {
        const ok = q.options.find(o => o.ok);
        fb = `<div class="quiz-feedback ok"><b>✓ 方案成立</b>${ok.fb}<br><br><b style="margin-top:4px">${q.note}</b></div>`;
      } else if (Object.keys(this.logisticsTried).length) {
        const last = Math.max(...Object.keys(this.logisticsTried).map(Number));
        fb = `<div class="quiz-feedback bad"><b>✗ 再想一想</b>${q.options[last].fb}</div>`;
      } else {
        fb = `<div class="quiz-hint"><span>💡</span><span>${q.hint}</span></div>`;
      }
      return `<div class="quiz-q">${q.q}</div><div class="quiz-opts">${opts}</div>${fb}`;
    }

    bindQuiz() {
      const body = document.getElementById('panelBody');
      body.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.logisticsDone || this.logisticsAnimating) return;
          const idx = Number(btn.dataset.q);
          const opt = this.wonder.quiz.options[idx];
          if (opt.ok) {
            this.logisticsDone = true; this.logisticsAnimating = true;
            this.paused = false;
            G.audio.success();
            this.saveProgress();
            this.refreshPanel();
            this.setGuide('方案正确！正在把材料运往工地……');
            this.playSupplyAnim();
            setTimeout(() => {
              this.logisticsAnimating = false;
              this.refreshPanel();
              this.setGuide('方案确定。翻开下一步，亲手把奇迹立起来吧！');
              this.toast('🧭', '工程方案已确定', this.wonder.quiz.note);
            }, 1900);
          } else {
            this.logisticsTried[idx] = true;
            G.audio.error();
            this.refreshPanel();
            this.setGuide('这个方案行不通，看看手册里的解释，再试一次。');
          }
        });
      });
    }

    playSupplyAnim() {
      const start = new THREE.Vector3(-7.5, this.groundY + 1.0, 5.5);
      const end = new THREE.Vector3(0, this.groundY + 1.4, -0.8);
      const cols = [0xd8b06a, 0xf1e2c4, 0xc98b4a];
      for (let i = 0; i < 5; i++) {
        const c = G.box(this.scene, 0.6, 0.5, 0.6, cols[i % 3], start.x - i * 0.45, start.y, start.z + (i % 2) * 0.4, { outline: 0.035 });
        c.userData.anim = { t: -i * 0.12, dur: 1.25, start: c.position.clone(), end: end.clone().add(new THREE.Vector3((i - 2) * 0.35, 0.2, (i % 2) * 0.35)) };
        this.supplyAnims = this.supplyAnims || [];
        this.supplyAnims.push(c);
      }
      if (this.def.onLogistics) this.def.onLogistics(this);
    }

    updateSupplyAnims(dt) {
      if (!this.supplyAnims) return;
      for (let i = this.supplyAnims.length - 1; i >= 0; i--) {
        const m = this.supplyAnims[i], a = m.userData.anim;
        a.t += dt;
        if (a.t < 0) continue;
        const k = Math.min(1, a.t / a.dur), e = G.easeInOut(k);
        m.position.lerpVectors(a.start, a.end, e);
        m.position.y += Math.sin(k * Math.PI) * 2.2;
        m.rotation.y += dt * 3.5;
        if (k >= 1) {
          G.spawnBurst(this.scene, m.position, 0xffd77a, { count: 8, power: 1.6, size: 0.28 });
          this.scene.remove(m);
          this.supplyAnims.splice(i, 1);
        }
      }
    }

    setStage(idx, initial) {
      this.stageIndex = idx;
      if (!initial) { G.audio.click(); }
      this.moveTarget = null; this.pendingNode = null; this.targetMarker.visible = false;
      this.buildNodes();
      if (idx === 3 && this.buildLogic) { this.buildLogic.activate(); }
      this.renderStepper();
      this.refreshPanel();
      const guides = [
        '点击发光的勘察点，或走近后按 E 观察。',
        '点击发光的材料堆，或走近后按 E 采集。',
        '读一读工程难题，选出最合理的方案。',
        '跟着手册的提示，亲手完成建造。'
      ];
      this.setGuide(guides[idx]);
      this.saveProgress();
    }

    advanceStage() {
      if (this.stageIndex === 0 && this.surveyDone.size < 3) return;
      if (this.stageIndex === 1 && !this.materialsComplete()) return;
      if (this.stageIndex === 2 && !this.logisticsDone) return;
      if (this.stageIndex < 3) this.setStage(this.stageIndex + 1, false);
    }

    /* ================= 交互节点 ================= */
    buildNodes() {
      this.nodeGroups.forEach(g => this.scene.remove(g));
      this.nodeGroups = []; this.nodes = []; this.nodeClickables = [];
      if (this.stageIndex !== 0 && this.stageIndex !== 1) return;
      const w = this.wonder;
      const gy = this.groundY;
      if (this.stageIndex === 0) {
        w.survey.forEach((s, idx) => {
          const g = new THREE.Group(); g.position.set(s.x, gy, s.z);
          G.box(g, 0.72, 0.26, 0.72, '#d8c9ae', 0, 0.13, 0, { outline: 0.035, ry: 0.2 });
          G.box(g, 0.46, 0.9, 0.22, '#f1e4c8', 0, 0.7, 0, { outline: 0.035, ry: -0.12, rz: 0.04 });
          G.box(g, 0.3, 0.12, 0.24, '#c9a45c', 0, 1.12, 0, { outline: 0.025, ry: -0.12 });
          const ring = G.glowRing(g, 0, 0, 0, 0x53d8ff, 0.95);
          const icon = G.iconSprite(g, s.icon || '🔍', 0, 2.05, 0, { scale: 1.0, bg: '#e6f8ff' });
          const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.2, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
          hit.position.y = 1.0; g.add(hit);
          this.scene.add(g);
          const node = { type: 'survey', data: s, x: s.x, z: s.z, y: gy, group: g, ring, icon, hit, done: this.surveyDone.has(s.id), idx };
          hit.userData.click = () => this.onNodeClick(node);
          g.traverse(o => { if (o.isMesh && o !== hit && !o.userData.isOutline) o.userData.click = () => this.onNodeClick(node); });
          if (node.done) { ring.setColor(0x62d27e); ring.mat.opacity = 0.25; ring.mat2.opacity = 0.1; icon.material.opacity = 0.35; }
          else this.nodeClickables.push(hit);
          this.nodeGroups.push(g); this.nodes.push(node);
        });
      } else {
        w.materials.forEach(m => {
          m.nodes.forEach((nd, ni) => {
            const g = new THREE.Group(); g.position.set(nd.x, gy, nd.z);
            const pile = G.materialPile(g, m.kind, m.color);
            const ring = G.glowRing(g, 0, 0, 0, 0xffb347, 0.95);
            const icon = G.iconSprite(g, m.icon, 0, 1.75, 0, { scale: 0.95, bg: '#fff1d0' });
            const hit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.9, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
            hit.position.y = 0.95; g.add(hit);
            this.scene.add(g);
            const node = { type: 'material', mat: m, data: nd, x: nd.x, z: nd.z, y: gy, group: g, ring, icon, hit, done: false, idx: ni, pile };
            hit.userData.click = () => this.onNodeClick(node);
            g.traverse(o => { if (o.isMesh && o !== hit && !o.userData.isOutline) o.userData.click = () => this.onNodeClick(node); });
            this.nodeClickables.push(hit);
            this.nodeGroups.push(g); this.nodes.push(node);
          });
        });
      }
      this.pulseNodes = this.nodes.filter(n => !n.done);
    }

    onNodeClick(node) {
      if (this.paused || this.finished || node.done) return;
      if (this.stageIndex !== 0 && this.stageIndex !== 1) return;
      const d = Math.hypot(node.x - this.avatarPos.x, node.z - this.avatarPos.y);
      if (d < 2.05) { this.stopAt(node); this.interactNode(node); return; }
      // 走向节点
      const dx = this.avatarPos.x - node.x, dz = this.avatarPos.y - node.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      const tx = node.x + dx / len * 1.35, tz = node.z + dz / len * 1.35;
      const p = this.clampToWalk(tx, tz);
      this.moveTarget = new THREE.Vector2(p.x, p.z);
      this.pendingNode = node;
      this.targetMarker.position.set(p.x, this.groundY + 0.06, p.z);
      this.targetMarker.visible = true;
      this.stuckT = 0;
      G.audio.click();
      this.setGuide(`正在走向「${node.data.name || node.mat.name}」…`);
    }

    stopAt(node) {
      this.moveTarget = null; this.pendingNode = null; this.targetMarker.visible = false;
      const ang = Math.atan2(node.x - this.avatarPos.x, node.z - this.avatarPos.y);
      this.facing = ang;
    }

    interactNearest() {
      if (this.paused || this.finished) return;
      let best = null, bd = 2.3;
      for (const n of this.nodes) {
        if (n.done) continue;
        const d = Math.hypot(n.x - this.avatarPos.x, n.z - this.avatarPos.y);
        if (d < bd) { bd = d; best = n; }
      }
      if (best) { this.stopAt(best); this.interactNode(best); }
    }

    interactNode(node) {
      if (node.done) return;
      if (node.type === 'survey') this.openSurveyNote(node);
      else this.collectMaterial(node);
    }

    openSurveyNote(node) {
      const s = node.data;
      this.paused = true;
      const html = `<div class="modal-mask" data-mask><div class="modal-card note-card">
        <div class="nc-top"><div class="nc-ico">${s.icon || '🔍'}</div><div><div class="nc-kicker">勘址发现 · ${this.wonder.name}</div><h3>${s.title}</h3></div></div>
        <p class="nc-text">${s.text}</p>
        <div class="nc-actions"><button class="btn btn-primary" id="noteOk">记入探索手账 ✓</button></div>
      </div></div>`;
      this.app.showModal(html, { dismissible: false });
      G.audio.pickup();
      const root = document.getElementById('modalRoot');
      root.querySelector('#noteOk').addEventListener('click', () => {
        G.audio.click();
        this.app.closeModal();
        this.paused = false;
        this.completeSurveyNode(node);
      });
    }

    completeSurveyNode(node) {
      if (node.done) return;
      node.done = true;
      this.surveyDone.add(node.data.id);
      node.ring.setColor(0x62d27e); node.ring.mat.opacity = 0.3; node.ring.mat2.opacity = 0.12;
      node.icon.material.opacity = 0.35;
      node.hit.userData.click = null;
      this.nodeClickables = this.nodeClickables.filter(h => h !== node.hit);
      G.spawnBurst(this.scene, new THREE.Vector3(node.x, node.y + 1.2, node.z), 0x8ff2c0, { count: 16, power: 2.2 });
      this.addNote(`survey:${this.id}:${node.data.id}`, node.data.icon || '🔍', `${this.wonder.short} · ${node.data.name}`, node.data.text);
      this.saveProgress();
      this.refreshPanel();
      const n = this.surveyDone.size;
      this.toast('📖', `新发现已记入手账（${n}/3）`, node.data.name);
      if (n >= 3) {
        G.audio.success();
        this.setGuide('三处勘察全部完成！翻开手册的下一步，开始备料。');
        this.toast('🗺️', '勘址完成！', '你已经读懂这片土地，下一步去备料。');
      } else {
        this.setGuide(`已记录「${node.data.name}」，还剩 ${3 - n} 处勘察点。`);
      }
    }

    collectMaterial(node) {
      const m = node.mat;
      const have = this.mats[m.id] || 0;
      if (have >= m.need) {
        node.done = true; node.group.visible = false;
        this.nodeClickables = this.nodeClickables.filter(h => h !== node.hit);
        this.toast(m.icon, `${m.name}已经备足`, '去收集其他材料吧。');
        return;
      }
      const add = Math.min(node.data.n, m.need - have);
      this.mats[m.id] = have + add;
      node.done = true;
      this.nodeClickables = this.nodeClickables.filter(h => h !== node.hit);
      node.hit.userData.click = null;
      // 采集动画
      node._collectT = 0; node._collecting = true;
      G.spawnBurst(this.scene, new THREE.Vector3(node.x, node.y + 0.9, node.z), 0xffcf6b, { count: 18, power: 2.4 });
      G.audio.pickup();
      this.lastMatName = m.name; this.lastMatTip = m.tip;
      this.addNote(`material:${this.id}:${m.id}`, m.icon, `${this.wonder.short} · 材料：${m.name}`, m.tip);
      this.saveProgress();
      this.refreshPanel();
      this.toast(m.icon, `采集 ${m.name} ×${add}`, m.tip);
      if (this.materialsComplete()) {
        G.audio.success();
        this.setGuide('材料全部备齐！翻开手册的下一步，推演运输方案。');
        this.toast('🧺', '备料完成！', '所有材料已就位，下一步推演工程方案。');
      } else {
        this.setGuide(`已采集 ${m.name} ×${add}，继续找齐剩余材料。`);
      }
    }

    addNote(key, icon, title, text) {
      const notes = this.app.state.notes;
      if (notes.some(n => n.key === key)) return;
      notes.push({ key, icon, title, text, wid: this.id });
      this.app.saveState();
    }

    /* ================= 输入与循环 ================= */
    bindEvents() {
      const canvas = this.app.renderer.domElement;
      this._keydown = (e) => {
        if (this.app.mode !== 'wonder' || this.paused) return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' && e.target.type !== 'range') return;
        const code = e.code;
        if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
        if (code === 'Space') {
          if (this.stageIndex === 3 && this.buildLogic) {
            if (e.repeat) return;
            if (this.buildLogic.onSpaceDown) this.buildLogic.onSpaceDown();
            else if (this.buildLogic.onSpace) this.buildLogic.onSpace();
          }
          return;
        }
        if (code === 'KeyE') { this.interactNearest(); return; }
        if (code === 'BracketLeft') { this.camYawTarget = G.clamp(this.camYawTarget - 0.22, 0.12, 1.45); return; }
        if (code === 'BracketRight') { this.camYawTarget = G.clamp(this.camYawTarget + 0.22, 0.12, 1.45); return; }
        this.keys.add(code);
      };
      this._keyup = (e) => {
        this.keys.delete(e.code);
        if (e.code === 'Space' && this.app.mode === 'wonder' && this.stageIndex === 3 && this.buildLogic && this.buildLogic.onSpaceUp) this.buildLogic.onSpaceUp();
      };
      window.addEventListener('keydown', this._keydown);
      window.addEventListener('keyup', this._keyup);

      this._pd = (e) => {
        if (this.app.mode !== 'wonder') return;
        if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
          this.rotating = true; this.rotLast = e.clientX; e.preventDefault(); return;
        }
        if (e.button === 0) {
          this.pointerDown = true; this.pointerMoved = false; this.pointerStart = { x: e.clientX, y: e.clientY };
        }
      };
      this._pm = (e) => {
        if (this.app.mode !== 'wonder') return;
        if (this.rotating) {
          const dx = e.clientX - this.rotLast; this.rotLast = e.clientX;
          this.camYawTarget = G.clamp(this.camYawTarget - dx * 0.006, 0.12, 1.45);
          return;
        }
        if (this.pointerDown) {
          const d = Math.hypot(e.clientX - this.pointerStart.x, e.clientY - this.pointerStart.y);
          if (d > 8) this.pointerMoved = true;
        }
      };
      this._pu = (e) => {
        if (this.app.mode !== 'wonder') return;
        if (e.button === 2 || (e.button === 0 && e.shiftKey)) { this.rotating = false; return; }
        if (e.button === 0 && this.pointerDown) {
          this.pointerDown = false;
          if (!this.pointerMoved) this.handleClick(e);
        }
      };
      this._wheel = (e) => {
        if (this.app.mode !== 'wonder') return;
        e.preventDefault();
        this.camZoomTarget = G.clamp(this.camZoomTarget - e.deltaY * 0.0009, 0.72, 1.5);
        const zr = document.getElementById('zoomRange'); if (zr) zr.value = this.camZoomTarget;
      };
      this._ctx = (e) => e.preventDefault();
      canvas.addEventListener('pointerdown', this._pd);
      window.addEventListener('pointermove', this._pm);
      window.addEventListener('pointerup', this._pu);
      canvas.addEventListener('wheel', this._wheel, { passive: false });
      canvas.addEventListener('contextmenu', this._ctx);

      // 面板与 HUD 按钮
      this._onClickDoc = (e) => {
        if (this.app.mode !== 'wonder') return;
        const footBtn = e.target.closest('[data-foot]');
        if (footBtn && !footBtn.disabled) {
          G.audio.click();
          const act = footBtn.dataset.foot || 'next';
          if (act === 'home') this.app.exitWonder();
          else if (this.stageIndex < 3) this.advanceStage();
          else if (this.buildLogic && this.buildLogic.onFoot) this.buildLogic.onFoot(act);
          return;
        }
        const bf = e.target.closest('[data-baction]');
        if (bf && !bf.disabled && this.buildLogic && this.buildLogic.onAction) {
          this.buildLogic.onAction(bf.dataset.baction, bf);
        }
      };
      document.getElementById('stageUI').addEventListener('click', this._onClickDoc);

      document.getElementById('panelToggle').addEventListener('click', () => this.togglePanel(true));
      document.getElementById('panelReopen').addEventListener('click', () => this.togglePanel(false));
      document.getElementById('zoomIn').addEventListener('click', () => { this.camZoomTarget = G.clamp(this.camZoomTarget + 0.12, 0.72, 1.5); document.getElementById('zoomRange').value = this.camZoomTarget; });
      document.getElementById('zoomOut').addEventListener('click', () => { this.camZoomTarget = G.clamp(this.camZoomTarget - 0.12, 0.72, 1.5); document.getElementById('zoomRange').value = this.camZoomTarget; });
      document.getElementById('zoomRange').addEventListener('input', (e) => { this.camZoomTarget = parseFloat(e.target.value); });
      document.getElementById('rotL').addEventListener('click', () => { this.camYawTarget = G.clamp(this.camYawTarget - 0.24, 0.12, 1.45); });
      document.getElementById('rotR').addEventListener('click', () => { this.camYawTarget = G.clamp(this.camYawTarget + 0.24, 0.12, 1.45); });
    }

    togglePanel(collapse) {
      this.panelCollapsed = collapse;
      document.getElementById('sidePanel').classList.toggle('collapsed', collapse);
      document.getElementById('panelReopen').classList.toggle('show', collapse);
    }

    handleClick(e) {
      if (this.paused || this.finished) return;
      const canvas = this.app.renderer.domElement;
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const list = this.nodeClickables.concat(this.buildClickables).filter(o => o && o.userData.click);
      if (list.length) {
        const hits = this.raycaster.intersectObjects(list, false);
        if (hits.length) {
          const o = hits[0].object;
          if (o.userData.click) { o.userData.click(); return; }
        }
      }
      // 点击地面移动
      const pt = new THREE.Vector3();
      const hit = this.raycaster.ray.intersectPlane(this.groundPlane, pt);
      if (hit) {
        const p = this.clampToWalk(pt.x, pt.z);
        this.moveTarget = new THREE.Vector2(p.x, p.z);
        this.pendingNode = null;
        this.targetMarker.position.set(p.x, this.groundY + 0.06, p.z);
        this.targetMarker.visible = true;
        this.stuckT = 0;
      }
    }

    /* ================= 移动与碰撞 ================= */
    inWalk(x, z, r) {
      r = r === undefined ? 0.34 : r;
      for (const a of this.walkAreas) {
        if (x >= a.x + r && x <= a.x + a.w - r && z >= a.z + r && z <= a.z + a.d - r) return true;
      }
      return false;
    }
    hitsObstacle(x, z, r) {
      r = r === undefined ? 0.34 : r;
      for (const o of this.obstacles) {
        if (o.r) { if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true; }
        else if (x > o.x - o.w / 2 - r && x < o.x + o.w / 2 + r && z > o.z - o.d / 2 - r && z < o.z + o.d / 2 + r) return true;
      }
      return false;
    }
    canStand(x, z) { return this.inWalk(x, z, 0.34) && !this.hitsObstacle(x, z, 0.34); }
    clampToWalk(x, z) {
      if (this.canStand(x, z)) return { x, z };
      // 最近可行走点
      let best = null, bd = Infinity;
      for (const a of this.walkAreas) {
        for (let ix = 0; ix <= 12; ix++) for (let iz = 0; iz <= 12; iz++) {
          const px = a.x + 0.4 + (a.w - 0.8) * ix / 12, pz = a.z + 0.4 + (a.d - 0.8) * iz / 12;
          if (!this.canStand(px, pz)) continue;
          const d = Math.hypot(px - x, pz - z);
          if (d < bd) { bd = d; best = { x: px, z: pz }; }
        }
      }
      return best || { x: this.spawn[0], z: this.spawn[1] };
    }

    updateMovement(dt) {
      let ix = 0, iz = 0;
      const k = this.keys;
      if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
      if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
      if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
      if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
      const yaw = this.camYaw;
      let dx = 0, dz = 0;
      if (ix || iz) {
        this.moveTarget = null; this.pendingNode = null; this.targetMarker.visible = false;
        const fwdX = -Math.cos(yaw), fwdZ = -Math.sin(yaw);
        const rgtX = Math.sin(yaw), rgtZ = -Math.cos(yaw);
        dx = fwdX * iz + rgtX * ix; dz = fwdZ * iz + rgtZ * ix;
        const len = Math.hypot(dx, dz); if (len > 0) { dx /= len; dz /= len; }
      } else if (this.moveTarget) {
        const tx = this.moveTarget.x - this.avatarPos.x, tz = this.moveTarget.y - this.avatarPos.y;
        const dist = Math.hypot(tx, tz);
        if (dist < 0.14) { this.moveTarget = null; this.targetMarker.visible = false; }
        else { dx = tx / dist; dz = tz / dist; }
      }
      const speed = 3.9;
      let moved = 0;
      if (dx || dz) {
        const step = speed * dt;
        const nx = this.avatarPos.x + dx * step, nz = this.avatarPos.y + dz * step;
        let finalX = this.avatarPos.x, finalZ = this.avatarPos.y;
        if (this.canStand(nx, nz)) { finalX = nx; finalZ = nz; }
        else {
          if (this.canStand(nx, this.avatarPos.y)) { finalX = nx; }
          else if (this.canStand(this.avatarPos.x, nz)) { finalZ = nz; }
        }
        moved = Math.hypot(finalX - this.avatarPos.x, finalZ - this.avatarPos.y);
        this.avatarPos.set(finalX, finalZ);
        const targetAng = Math.atan2(dx, dz);
        let da = targetAng - this.facing;
        while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        this.facing += da * Math.min(1, dt * 14);
        if (this.moveTarget && moved < step * 0.2) {
          this.stuckT += dt;
          if (this.stuckT > 0.55) {
            this.moveTarget = null; this.pendingNode = null; this.targetMarker.visible = false;
            this.setGuide('前面走不通，换个方向试试。');
          }
        } else this.stuckT = 0;
      }
      this.avatar.root.position.set(this.avatarPos.x, this.groundY, this.avatarPos.y);
      this.avatar.root.rotation.y = this.facing;
      this.avatar.update(dt, moved / Math.max(dt, 0.0001), this.time);
      // 到达待交互节点
      if (this.pendingNode && !this.pendingNode.done) {
        const d = Math.hypot(this.pendingNode.x - this.avatarPos.x, this.pendingNode.z - this.avatarPos.y);
        if (d < 2.05) {
          const n = this.pendingNode; this.stopAt(n); this.interactNode(n);
        }
      }
    }

    /* ================= 相机 ================= */
    updateCamera(dt, snap) {
      this.camYaw += (this.camYawTarget - this.camYaw) * Math.min(1, dt * 5);
      this.camZoom += (this.camZoomTarget - this.camZoom) * Math.min(1, dt * 7);
      const yaw = this.camYaw, el = this.camElev;
      const panelOpen = !this.panelCollapsed;
      const mobile = window.innerWidth < 900;
      const right = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
      const up = new THREE.Vector3(-Math.sin(yaw) * Math.sin(el), Math.cos(el), -Math.cos(yaw) * Math.sin(el));
      let fx = this.avatarPos.x, fz = this.avatarPos.y;
      // 建造阶段把取景中心偏向工地，让高处的构件不被顶栏裁掉
      if (!mobile && this.stageIndex === 3 && !this.finished) {
        const cx = this.def.focusX || 0, cz = this.def.focusZ !== undefined ? this.def.focusZ : -1.8;
        fx += (cx - fx) * 0.55; fz += (cz - fz) * 0.55;
      }
      const desired = new THREE.Vector3(fx, this.groundY + 0.95, fz);
      if (mobile) {
        desired.addScaledVector(up, panelOpen ? -3.6 : -0.8);
        desired.addScaledVector(right, panelOpen ? 0.6 : 0);
      } else if (panelOpen) {
        desired.addScaledVector(up, 1.1);
        // 按手册面板实际宽度把画面中心让到左侧可视区
        const panel = document.getElementById('sidePanel');
        const pw = panel ? panel.offsetWidth + 64 : 372;
        const viewH = (this.camera.top - this.camera.bottom) || 24;
        const pxPerUnit = (this.h / viewH) * (this.camZoom || 1);
        desired.addScaledVector(right, (pw / 2) / pxPerUnit);
      } else {
        desired.addScaledVector(up, 1.1);
      }
      desired.x = G.clamp(desired.x, -9.5, 9.5); desired.z = G.clamp(desired.z, -9.5, 9.5);
      if (snap || !this.camTargetCur) this.camTargetCur = desired.clone();
      else this.camTargetCur.lerp(desired, 1 - Math.exp(-dt * 6.5));
      const D = 42;
      const off = new THREE.Vector3(Math.cos(el) * Math.sin(yaw), Math.sin(el), Math.cos(el) * Math.cos(yaw)).multiplyScalar(D);
      this.camera.position.copy(this.camTargetCur).add(off);
      this.camera.lookAt(this.camTargetCur);
      if (this.shake > 0.002) {
        this.camera.position.x += (Math.random() - 0.5) * this.shake;
        this.camera.position.y += (Math.random() - 0.5) * this.shake;
        this.camera.position.z += (Math.random() - 0.5) * this.shake;
        this.shake *= Math.exp(-dt * 2.2);
      }
      this.camera.zoom = this.camZoom;
      this.camera.updateProjectionMatrix();
    }

    resize(w, h) {
      this.w = w; this.h = h;
      const aspect = w / h;
      let viewH;
      if (w < 900) viewH = 35;
      else viewH = Math.max(25.5, 36 / aspect);
      const halfH = viewH / 2, halfW = halfH * aspect;
      this.camera.left = -halfW; this.camera.right = halfW; this.camera.top = halfH; this.camera.bottom = -halfH;
      this.camera.updateProjectionMatrix();
    }

    /* ================= 每帧 ================= */
    update(dt, t) {
      this.time = t;
      if (!this.paused) {
        this.updateMovement(dt);
      } else {
        this.avatar.update(dt, 0, this.time);
      }
      this.updateCamera(dt, false);
      this.updateSupplyAnims(dt);
      // 节点动效
      for (const n of this.nodes) {
        if (n._collecting) {
          n._collectT += dt;
          const k = Math.min(1, n._collectT / 0.35);
          n.group.scale.setScalar(Math.max(0.01, 1 - k));
          n.group.position.y = n.y + k * 0.6;
          if (k >= 1) { n._collecting = false; n.group.visible = false; }
          continue;
        }
        if (n.done) continue;
        const ph = t * 2.2 + n.idx * 1.3 + (n.type === 'material' ? 0.7 : 0);
        n.icon.position.y = n.y + 1.9 + Math.sin(ph) * 0.14;
        const s = 0.92 + Math.sin(ph * 1.3) * 0.06;
        n.ring.mat.opacity = 0.55 + Math.sin(ph * 1.5) * 0.3;
        n.ring.ring2.scale.setScalar(1 + (Math.sin(t * 2 + n.idx) * 0.5 + 0.5) * 0.28);
        n.ring.ring2.rotation.y = 0;
      }
      // 目标点脉动
      if (this.targetMarker.visible) {
        const s = 1 + Math.sin(t * 6) * 0.15; this.targetMarker.scale.set(s, s, s);
        this.targetMarker.rotation.z = t * 0.8;
      }
      // 水面与粒子
      for (const m of G.waterMats) if (m.uniforms && m.uniforms.uTime) m.uniforms.uTime.value = t;
      this.spark.update(t, dt);
      G.updateBursts(dt);
      if (this.buildLogic && this.buildLogic.update) this.buildLogic.update(dt, t);
      if (this.def.update) this.def.update(this, dt, t);
      // 小地图
      const mt = Math.floor(t * 12);
      if (mt !== this.lastMapDraw) { this.lastMapDraw = mt; this.drawMinimap(); }
    }

    drawMinimap() {
      const cv = document.getElementById('minimap'); if (!cv) return;
      const c = cv.getContext('2d'); const W = cv.width, H = cv.height;
      const map = this.def.map || {};
      c.clearRect(0, 0, W, H);
      c.fillStyle = map.bg || '#e7d2a8'; c.fillRect(0, 0, W, H);
      // 网格
      c.strokeStyle = 'rgba(80,60,30,0.10)'; c.lineWidth = 2;
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(W * i / 6, 0); c.lineTo(W * i / 6, H); c.stroke(); c.beginPath(); c.moveTo(0, H * i / 6); c.lineTo(W, H * i / 6); c.stroke(); }
      const mx = x => (x + 12) / 24 * (W - 20) + 10, mz = z => (z + 12) / 24 * (H - 20) + 10;
      // 水域
      (map.water || []).forEach(r => { c.fillStyle = r.c || '#78c8d6'; c.beginPath(); c.roundRect ? c.roundRect(mx(r.x), mz(r.z), (r.w / 24) * (W - 20), (r.d / 24) * (H - 20), 10) : c.rect(mx(r.x), mz(r.z), (r.w / 24) * (W - 20), (r.d / 24) * (H - 20)); c.fill(); });
      // 可行走区域
      c.fillStyle = 'rgba(255,246,225,0.55)';
      this.walkAreas.forEach(a => { c.beginPath(); c.roundRect ? c.roundRect(mx(a.x), mz(a.z), (a.w / 24) * (W - 20), (a.d / 24) * (H - 20), 12) : c.rect(mx(a.x), mz(a.z), (a.w / 24) * (W - 20), (a.d / 24) * (H - 20)); c.fill(); });
      // 障碍
      c.fillStyle = 'rgba(84,66,45,0.42)';
      this.obstacles.forEach(o => {
        if (o.r) { c.beginPath(); c.arc(mx(o.x), mz(o.z), o.r / 24 * (W - 20) * 0.9, 0, Math.PI * 2); c.fill(); }
        else { const w = o.w / 24 * (W - 20), d = o.d / 24 * (H - 20); c.beginPath(); c.roundRect ? c.roundRect(mx(o.x - o.w / 2), mz(o.z - o.d / 2), w, d, 6) : c.rect(mx(o.x - o.w / 2), mz(o.z - o.d / 2), w, d); c.fill(); }
      });
      // 节点
      for (const n of this.nodes) {
        if (n.done) continue;
        c.beginPath(); c.arc(mx(n.x), mz(n.z), 8, 0, Math.PI * 2);
        c.fillStyle = n.type === 'survey' ? '#2bb6d6' : '#f39a2e'; c.fill();
        c.lineWidth = 3; c.strokeStyle = '#1b2a24'; c.stroke();
        c.beginPath(); c.arc(mx(n.x), mz(n.z), 3, 0, Math.PI * 2); c.fillStyle = '#fff6e0'; c.fill();
      }
      // 目标
      if (this.moveTarget) {
        c.beginPath(); c.arc(mx(this.moveTarget.x), mz(this.moveTarget.y), 9 + Math.sin(this.time * 6) * 2, 0, Math.PI * 2);
        c.strokeStyle = '#d64e3c'; c.lineWidth = 3; c.stroke();
      }
      // 主角
      const ax = mx(this.avatarPos.x), az = mz(this.avatarPos.y);
      c.save(); c.translate(ax, az); c.rotate(-this.facing + Math.PI);
      c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 10); c.lineTo(0, 5); c.lineTo(-9, 10); c.closePath();
      c.fillStyle = '#f39a2e'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#1b2a24'; c.stroke();
      c.restore();
      // 指北
      c.fillStyle = '#1b2a24'; c.font = 'bold 20px sans-serif'; c.textAlign = 'left'; c.fillText('N↑', 12, 28);
      const mc = document.getElementById('mapCoord'); if (mc) mc.textContent = `${this.avatarPos.x.toFixed(1)}, ${this.avatarPos.y.toFixed(1)}`;
    }

    /* ================= 完成 ================= */
    finishBuild(steps) {
      if (this.finished) return;
      this.finished = true; this.buildDone = true;
      this.moveTarget = null; this.pendingNode = null; this.targetMarker.visible = false;
      this.app.state.completed[this.id] = true;
      this.app.state.skills[this.id] = true;
      this.saveProgress();
      G.audio.fanfare();
      this.renderStepper();
      this.setGuide('奇迹落成！可以继续在沙盘里散步，或带着技能返回地球。');
      this.toast('🎉', `${this.wonder.name} 落成！`, `已掌握技能「${this.wonder.skill.name}」`);
      this.paused = true;
      // 立即把手册切到竣工页，避免完成后仍停留在建造进度面板
      this.refreshPanel();
      setTimeout(() => { this.showComplete(steps); }, 1100);
    }

    showComplete(steps) {
      const w = this.wonder;
      const conf = [];
      const cols = ['#f39a2e', '#ffd166', '#3f9d5a', '#2bb6d6', '#d64e3c', '#fff3d6'];
      for (let i = 0; i < 26; i++) conf.push(`<span class="confetti" style="left:${5 + Math.random() * 90}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 0.9).toFixed(2)}s;transform:rotate(${Math.random() * 180}deg)"></span>`);
      const html = `<div class="modal-mask" data-mask><div class="modal-card complete-card">
        <div class="complete-rays"></div>
        ${conf.join('')}
        <div class="complete-kicker">✦ 奇迹落成 ✦</div>
        <h2>${w.name}</h2>
        <div class="complete-wonder">${w.place} · ${w.era}</div>
        <div class="skill-medal">${w.skill.icon}</div>
        <div class="skill-name">获得技能 · ${w.skill.name}</div>
        <p class="skill-desc">${w.skill.desc}</p>
        <div class="complete-stats">
          <div class="cs"><b>3/3</b><span>勘址发现</span></div>
          <div class="cs"><b>${this.matsNeed()}/${this.matsNeed()}</b><span>备齐材料</span></div>
          <div class="cs"><b>${steps || '✓'}</b><span>建造步骤</span></div>
        </div>
        <div class="complete-quote">“${w.tagline}”</div>
        <div class="complete-actions">
          <button class="btn btn-primary btn-lg" id="compHome">带着技能返回地球 →</button>
          <button class="btn btn-paper" id="compStay">留在沙盘里看看</button>
        </div>
      </div></div>`;
      this.app.showModal(html, { dismissible: false });
      const root = document.getElementById('modalRoot');
      root.querySelector('#compHome').addEventListener('click', () => { G.audio.click(); this.app.closeModal(); this.app.exitWonder(); });
      root.querySelector('#compStay').addEventListener('click', () => { G.audio.click(); this.app.closeModal(); this.paused = false; this.refreshPanel(); });
    }

    dispose() {
      window.removeEventListener('keydown', this._keydown);
      window.removeEventListener('keyup', this._keyup);
      const canvas = this.app.renderer.domElement;
      canvas.removeEventListener('pointerdown', this._pd);
      window.removeEventListener('pointermove', this._pm);
      window.removeEventListener('pointerup', this._pu);
      canvas.removeEventListener('wheel', this._wheel);
      canvas.removeEventListener('contextmenu', this._ctx);
      document.getElementById('stageUI').removeEventListener('click', this._onClickDoc);
      // 清理残留特效
      G.bursts.forEach(b => { if (b.pts.parent) b.pts.parent.remove(b.pts); });
      G.bursts.length = 0;
      clearTimeout(this._toastT);
    }
  }

  window.Stage = Stage;
})();
