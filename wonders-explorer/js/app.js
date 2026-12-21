/* 方寸奇迹 · 应用入口与首页交互 */
(function () {
  const G = window.G;
  const STORE_KEY = 'fangcun_wonders_v1';
  // 嵌入首页 iframe 时点「开始探险」类入口，改为通知父页新开独立页，不在容器内开玩
  const inFrame = () => window.self !== window.top;
  const popout = () => { try { parent.postMessage({ type: 'wonders:openFull' }, '*'); } catch (e) {} };

  const App = {
    mode: 'home', transitioning: false, selected: null, modalOpen: false, time: 0, last: 0,
    state: { completed: {}, skills: {}, progress: {}, notes: [] },

    loadState() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
          const s = JSON.parse(raw);
          this.state = Object.assign({ completed: {}, skills: {}, progress: {}, notes: [] }, s);
        }
      } catch (e) { /* 忽略损坏存档 */ }
    },
    saveState() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(this.state)); } catch (e) {}
    },

    init() {
      this.loadState();
      const canvas = document.getElementById('gl');
      try {
        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch (e) {
        this.fatal('你的浏览器暂时无法启用 WebGL，请换用最新版 Chrome / Edge / Safari 打开。');
        return;
      }
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      // 卡通配色按 sRGB 原色直出（不做胶片色调映射），保证色板与设计稿一致
      this.renderer.outputEncoding = THREE.LinearEncoding;
      this.renderer.toneMapping = THREE.NoToneMapping;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.setClearColor(0x000000, 0);
      this.canvas = canvas;

      this.home = new HomeScene(this);
      this.home.resize(window.innerWidth, window.innerHeight);

      this.bindUI();
      this.renderDestList();
      this.renderSkillShelf();
      this.renderStats();
      this.syncSoundUI();
      window.addEventListener('resize', () => this.onResize());
      window.addEventListener('orientationchange', () => setTimeout(() => this.onResize(), 220));
      document.addEventListener('pointerdown', () => { G.audio.init(); G.audio.resume(); }, { once: true });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.mode === 'home' && this.selected && !this.modalOpen) this.closeCard();
      });
      // 首次轻提示
      this.last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
      window.__READY = true;
    },

    fatal(msg) {
      const f = document.getElementById('fatal'); f.textContent = msg; f.classList.remove('hidden');
    },

    /* ---------- 全局弹窗 ---------- */
    showModal(html, opts) {
      opts = opts || {};
      const root = document.getElementById('modalRoot');
      root.innerHTML = html;
      this.modalOpen = true;
      this._modalOpts = opts;
      if (opts.dismissible) {
        const mask = root.querySelector('[data-mask]');
        if (mask) mask.addEventListener('pointerdown', (e) => { if (e.target === mask) this.closeModal(); });
        root.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', () => this.closeModal()));
      }
    },
    closeModal() {
      const root = document.getElementById('modalRoot');
      if (!root.innerHTML) return;
      root.innerHTML = '';
      this.modalOpen = false;
      const opts = this._modalOpts || {}; this._modalOpts = null;
      if (opts.onClose) opts.onClose();
    },
    toast(text) {
      const root = document.getElementById('toastRoot');
      const el = document.createElement('div'); el.className = 'toast'; el.textContent = text;
      root.appendChild(el);
      setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 2200);
    },

    /* ---------- 首页 UI ---------- */
    bindUI() {
      document.getElementById('startBtn').addEventListener('click', () => {
        if (inFrame()) { popout(); return; }
        G.audio.click();
        const next = WONDERS.find(w => !this.state.completed[w.id]) || WONDERS[0];
        this.onMarkerPick(next.id);
      });
      document.getElementById('randomBtn').addEventListener('click', () => {
        if (inFrame()) { popout(); return; }
        G.audio.click();
        const w = WONDERS[Math.floor(Math.random() * WONDERS.length)];
        this.onMarkerPick(w.id);
      });
      document.getElementById('homeSound').addEventListener('click', () => this.toggleSound());
      document.getElementById('stageSound').addEventListener('click', () => this.toggleSound());
      document.getElementById('backBtn').addEventListener('click', () => { G.audio.click(); this.exitWonder(); });
      document.getElementById('stageHelp').addEventListener('click', () => this.showHelp());
    },
    toggleSound() {
      G.audio.on = !G.audio.on;
      if (G.audio.on) { G.audio.init(); G.audio.resume(); G.audio.click(); }
      this.syncSoundUI();
    },
    syncSoundUI() {
      const on = G.audio.on;
      ['homeSound', 'stageSound'].forEach(id => {
        const b = document.getElementById(id); if (!b) return;
        b.classList.toggle('off', !on);
        b.title = on ? '音效：开' : '音效：关';
        b.textContent = on ? '♪' : '×';
      });
    },

    renderStats() {
      const done = WONDERS.filter(w => this.state.completed[w.id]).length;
      const skills = WONDERS.filter(w => this.state.skills[w.id]).length;
      document.getElementById('statDone').textContent = done;
      document.getElementById('statSkills').textContent = skills;
      document.getElementById('statNotes').textContent = this.state.notes.length;
      document.getElementById('startBtnTxt').textContent = done >= 8 ? '重温旅程' : (done === 0 ? '开始探险' : '继续探险');
    },

    renderDestList() {
      const el = document.getElementById('destList');
      el.innerHTML = WONDERS.map(w => {
        const done = !!this.state.completed[w.id];
        return `<button class="dest-row ${done ? 'done' : ''} ${this.selected === w.id ? 'active' : ''}" data-id="${w.id}">
          <span class="dest-no" style="background:${w.accent}">${done ? '✓' : String(w.no).padStart(2, '0')}</span>
          <span class="dest-info"><b>${w.name}</b><small>${w.place} · ${w.era}</small></span>
          <span class="dest-status">${done ? '已点亮' : '待探索'}</span>
        </button>`;
      }).join('');
      el.querySelectorAll('.dest-row').forEach(row => {
        const id = row.dataset.id;
        row.addEventListener('click', () => { G.audio.click(); this.onMarkerPick(id); });
        row.addEventListener('pointerenter', () => this.home && this.home.setHover(id, true));
        row.addEventListener('pointerleave', () => this.home && this.home.setHover(id, false));
      });
    },

    renderSkillShelf() {
      const el = document.getElementById('skillShelf');
      el.innerHTML = WONDERS.map(w => {
        const done = !!this.state.skills[w.id];
        return `<div class="shelf-item ${done ? 'earned' : ''}">${done ? w.skill.icon : '<span class="lock">🔒</span>'}<span class="tip">${done ? `${w.skill.name} · ${w.skill.desc}` : `完成「${w.short}」解锁：${w.skill.name}`}</span></div>`;
      }).join('');
    },

    onMarkerPick(id) {
      if (this.transitioning) return;
      this.selected = id;
      this.home.select(id);
      this.home.refresh();
      this.renderHomeCard(id);
      document.getElementById('destPanel').classList.add('has-card');
      this.renderDestList();
      document.getElementById('homeCard').scrollTop = 0;
    },

    onGlobeClickEmpty() {
      if (this.selected && !this.modalOpen) this.closeCard();
    },

    closeCard() {
      this.selected = null;
      this.home.deselect();
      document.getElementById('destPanel').classList.remove('has-card');
      this.renderDestList();
    },

    renderHomeCard(id) {
      const w = WONDER_BY_ID[id];
      const done = !!this.state.completed[id];
      const card = document.getElementById('homeCard');
      card.innerHTML = `
        <div class="card-top">
          <span class="card-no">奇迹 ${String(w.no).padStart(2, '0')} / 08</span>
          <span class="card-place">${w.place}</span>
          <button class="card-close" id="cardClose" title="关闭">×</button>
        </div>
        <div class="card-hero">
          <div class="card-emblem" style="--accent:${w.accent};background:${w.accent}">${w.emblem}</div>
          <div class="card-title-wrap"><h2>${w.name}</h2><p>${w.alias} · ${w.era}</p></div>
        </div>
        <p class="card-intro">${w.intro}</p>
        <div class="card-facts">${w.facts.map(f => `<div class="card-fact"><small>${f.k}</small><b>${f.v}</b></div>`).join('')}</div>
        ${done ? `<div class="card-done-note">✓ 已点亮 · 技能「${w.skill.name}」已收入图鉴 · 可重温建造</div>` : ''}
        <div class="card-skill"><span>${done ? '已获技能' : '完成将获得技能'}</span><b>${w.skill.icon} ${w.skill.name}</b></div>
        <button class="btn btn-primary btn-lg btn-block" id="cardGo">${done ? '重温探险 →' : '启程探险 →'}</button>
        <div style="text-align:center;font-size:10.5px;color:#8b7a62;margin-top:8px">点击确认后，将展开这座奇迹的微缩沙盘</div>
        <button class="card-back" id="cardBack">← 返回目的地列表</button>`;
      card.querySelector('#cardClose').addEventListener('click', () => { G.audio.click(); this.closeCard(); });
      card.querySelector('#cardBack').addEventListener('click', () => { G.audio.click(); this.closeCard(); });
      card.querySelector('#cardGo').addEventListener('click', () => {
        if (inFrame()) { popout(); return; }
        G.audio.click(); this.enterWonder(id);
      });
    },

    /* ---------- 转场 ---------- */
    showCurtain(title, sub) {
      document.getElementById('curtainTitle').textContent = title;
      document.getElementById('curtainSub').textContent = sub || '';
      document.getElementById('curtain').classList.add('show');
    },
    hideCurtain() {
      setTimeout(() => document.getElementById('curtain').classList.remove('show'), 120);
    },

    async enterWonder(id) {
      if (this.transitioning) return;
      const w = WONDER_BY_ID[id];
      this.transitioning = true;
      G.audio.whoosh();
      this.showCurtain('正在展开沙盘', `LOADING · ${w.short}`);
      await G.wait(430);
      // 已完成的重温：重置该奇迹的进度，保留已获技能与手账
      if (this.state.completed[id]) { delete this.state.progress[id]; this.saveState(); }
      if (this.stage) { this.stage.dispose(); this.stage = null; }
      this.closeModal();
      const stage = new Stage(this, w);
      this.stage = stage;
      stage.init();
      this.mode = 'wonder';
      document.getElementById('homeUI').classList.add('hidden');
      document.getElementById('stageUI').classList.remove('hidden');
      document.getElementById('destPanel').classList.remove('has-card');
      this.selected = null; this.home.deselect(); this.renderDestList();
      this.onResize();
      await G.wait(260);
      this.hideCurtain();
      await G.wait(380);
      this.transitioning = false;
      this.openChapterModal();
    },

    async exitWonder() {
      if (this.transitioning) return;
      this.transitioning = true;
      this.closeModal();
      this.showCurtain('返回地球全景', 'BACK TO THE GLOBE');
      await G.wait(430);
      if (this.stage) { this.stage.dispose(); this.stage = null; }
      this.mode = 'home';
      document.getElementById('stageUI').classList.add('hidden');
      document.getElementById('homeUI').classList.remove('hidden');
      this.home.refresh();
      this.renderDestList(); this.renderSkillShelf(); this.renderStats();
      // 地球从稍近处拉回全景
      this.home.zoomFactor = 0.8; this.home.zoomTarget = 1;
      this.home.baseYaw = -(90 + 42) * Math.PI / 180; this.home.baseTilt = 0.38; this.home.targetYaw = this.home.baseYaw; this.home.targetTilt = 0.38;
      await G.wait(220);
      this.hideCurtain();
      await G.wait(420);
      this.transitioning = false;
    },

    openChapterModal() {
      const st = this.stage, w = st.wonder;
      st.paused = true;
      const resume = st.stageIndex > 0 || st.surveyDone.size > 0 || st.matsTotal() > 0;
      const stages = [
        ['🔍', '勘址', '读懂这片土地'],
        ['🧺', '备料', '收集合适的材料'],
        ['🧭', '运输', '选择聪明的方案'],
        ['🔨', '建造', '亲手把奇迹立起来']
      ];
      const html = `<div class="modal-mask"><div class="modal-card chapter-card" style="--accent:${w.accent}">
        <div class="chapter-ribbon">奇迹 ${String(w.no).padStart(2, '0')} / 08 · 微缩沙盘</div>
        <div class="chapter-emblem" style="background:${w.accent}">${w.emblem}</div>
        <h2>${w.name}</h2>
        <div class="chapter-meta"><span>📍 ${w.place}</span><span>🕰️ ${w.era}</span></div>
        <div class="chapter-tagline">“${w.tagline}”</div>
        <p class="chapter-intro">${w.intro}</p>
        <div class="chapter-stages">${stages.map(s => `<div class="chapter-stage"><span class="cs-ico">${s[0]}</span><b>${s[1]}</b><small>${s[2]}</small></div>`).join('')}</div>
        <div class="chapter-skill"><span>完成探险将掌握</span><b>${w.skill.icon} ${w.skill.name}</b></div>
        <div class="chapter-actions">
          <button class="btn btn-paper" id="chBack">先回地球</button>
          <button class="btn btn-primary btn-lg" id="chGo">${resume ? '继续探险 →' : '展开沙盘 · 开始勘址 →'}</button>
        </div>
      </div></div>`;
      this.showModal(html, { dismissible: false });
      document.getElementById('chGo').addEventListener('click', () => {
        G.audio.click(); this.closeModal(); st.paused = false;
        if (!resume) st.setGuide('点击发光的勘察点，或走近后按 E 观察。');
      });
      document.getElementById('chBack').addEventListener('click', () => { G.audio.click(); this.closeModal(); st.paused = false; this.exitWonder(); });
    },

    showHelp() {
      const st = this.stage; if (st) st.paused = true;
      const html = `<div class="modal-mask" data-mask><div class="modal-card" style="width:min(520px,100%)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span style="font-size:30px">🧭</span><div><div class="eyebrow">HOW TO PLAY</div><h2 style="font-family:var(--font-serif);margin:2px 0 0;font-size:26px">探险手册 · 操作说明</h2></div></div>
        <div class="note-block"><h4><span>移动</span>控制你的探险家</h4><p>按 <b>W A S D</b> 或方向键在沙盘上行走；也可以直接点击地面，探险家会自动寻路。点击发光的勘察点或材料堆，探险家会走过去并自动互动；走近后按 <b>E</b> 也可以互动。</p></div>
        <div class="note-block"><h4><span>视角</span>等距第三人称</h4><p>按住 <b>右键拖拽</b>（或 Shift + 左键拖拽）旋转视角，<b>滚轮</b>缩放；右下角的沙盘舆图也有旋转和缩放按钮。按 <b>[</b> / <b>]</b> 同样可以转动视角。</p></div>
        <div class="note-block"><h4><span>建造</span>动手完成奇迹</h4><p>进入第四章后，点击沙盘里半透明的金色构件位，或按 <b>空格键</b>，就能安装下一块石料或构件。每座奇迹都有不同的玩法：选坡度、砌石块、开闸放水、辨构件顺序、抗震测试、调配重、对光束、控窑温。</p></div>
        <div class="note-block"><h4><span>手账</span>进度自动保存</h4><p>勘测发现与材料知识会自动记入探索手账，进度保存在本机。中途点左上角“返回地球”会回到地球全景，下次可以接着探险。</p></div>
        <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-primary" data-close-modal>知道了，继续探险</button></div>
      </div></div>`;
      this.showModal(html, { dismissible: true, onClose: () => { if (st) st.paused = false; } });
    },

    onResize() {
      const w = window.innerWidth, h = window.innerHeight;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
      if (this.home) this.home.resize(w, h);
      if (this.stage) this.stage.resize(w, h);
    },

    loop(now) {
      requestAnimationFrame((t) => this.loop(t));
      const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000));
      this.last = now; this.time += dt;
      if (this.mode === 'home' || !this.stage) {
        if (this.home) { this.home.update(dt, this.time); this.renderer.render(this.home.scene, this.home.camera); }
      } else {
        this.stage.update(dt, this.time);
        this.renderer.render(this.stage.scene, this.stage.camera);
      }
    }
  };

  window.__APP = App;
  window.addEventListener('DOMContentLoaded', () => {
    try { App.init(); } catch (e) {
      console.error(e);
      App.fatal('初始化失败：' + e.message);
    }
  });
  window.addEventListener('error', (e) => { console.error('ERR', e.message, e.filename, e.lineno); });
})();
