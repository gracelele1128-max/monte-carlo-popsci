/* 算子 2：拍蛋机三种分布 */
(function () {
  'use strict';

  // ============ 三种采样函数（纯函数，独立可测） ============
  // 全部输出归一化到 [0, 1]，便于直方图统一处理

  function sampleUniform() { return Math.random(); }

  function sampleNormal() {
    // 中心 0.5，标准差 0.12，截断到 [0,1]
    let x;
    do { x = MC.utils.randNormal(0.5, 0.12); }
    while (x < 0 || x > 1);
    return x;
  }

  function sampleBimodal() {
    // 50% 来自 N(0.3, 0.07)，50% 来自 N(0.7, 0.07)
    const mu = Math.random() < 0.5 ? 0.3 : 0.7;
    let x;
    do { x = MC.utils.randNormal(mu, 0.07); }
    while (x < 0 || x > 1);
    return x;
  }

  const SAMPLERS = {
    uniform:  { fn: sampleUniform,  label: '均匀分布', emoji: '📏' },
    normal:   { fn: sampleNormal,   label: '钟形分布', emoji: '🔔' },
    bimodal:  { fn: sampleBimodal,  label: '双峰分布', emoji: '🐫' },
  };

  // ============ selfTest ============
  function selfTest() {
    const N = 10000;
    const reports = [];

    let s = 0;
    for (let i = 0; i < N; i++) s += sampleUniform();
    const meanU = s / N;
    const passU = meanU > 0.49 && meanU < 0.51;
    reports.push(`均匀均值=${meanU.toFixed(4)}(±0.01)`);

    s = 0;
    for (let i = 0; i < N; i++) s += sampleNormal();
    const meanN = s / N;
    const passN = meanN > 0.49 && meanN < 0.51;
    reports.push(`正态均值=${meanN.toFixed(4)}(±0.01)`);

    const buckets = new Array(10).fill(0);
    for (let i = 0; i < N; i++) {
      const x = sampleBimodal();
      buckets[Math.min(9, Math.floor(x * 10))]++;
    }
    const peakSide = buckets[2] + buckets[3] + buckets[6] + buckets[7];
    const middle   = buckets[4] + buckets[5];
    const passB = peakSide > middle;
    reports.push(`双峰: 峰区=${peakSide} 中区=${middle}`);

    return {
      pass: passU && passN && passB,
      msg: `[dist] ${reports.join(' | ')}`,
    };
  }

  // ============ Mount/Unmount（先空） ============
  let stopRaf = null;

  function mount(root) {
    root.innerHTML = `
      <div class="opdr">
        <h2>🐣 拍蛋机：采样分布</h2>
        <p class="lede">按下按钮就吐一颗蛋；蛋落到哪儿，由"分布形状"决定。</p>

        <div class="stage-wrap">
          <canvas id="dist-stage" class="stage" style="height:360px;"></canvas>
        </div>

        <div class="controls">
          <button class="btn ghost dist-mode" data-mode="uniform">📏 均匀</button>
          <button class="btn ghost dist-mode" data-mode="normal">🔔 钟形</button>
          <button class="btn ghost dist-mode" data-mode="bimodal">🐫 双峰</button>
          <span style="flex:1"></span>
          <button class="btn" id="dist-1">下 1 颗</button>
          <button class="btn" id="dist-100">下 100 颗</button>
          <button class="btn secondary" id="dist-stream">一直下蛋</button>
          <button class="btn ghost" id="dist-reset">重置</button>
        </div>

        <div class="stats">
          <div class="stat">当前分布：<b id="dist-modeName">均匀分布</b></div>
          <div class="stat">已下蛋数：<b id="dist-n">0</b></div>
          <div class="stat">样本均值：<b id="dist-mean">—</b></div>
        </div>

        <div class="card" style="margin-top:16px;">
          <h3>👀 看懂了吗</h3>
          <p>切换分布，观察直方图变高的位置不一样。<b>分布的形状决定了哪些值容易抽到。</b>
          蒙特卡洛方法的另一个原始算子，就是"按某种分布产生一堆样本"。</p>
        </div>

        <div class="travel">
          <a class="btn ghost" href="#/rng">← 上一站：随机数</a>
          <a class="btn" href="#/pi">下一站：π →</a>
        </div>
      </div>
    `;

    const { SAMPLERS } = window._mcDistInternals;

    const canvas = root.querySelector('#dist-stage');
    const view = MC.utils.dpr(canvas);
    const ctx = view.ctx;

    const BIN_COUNT = 30;
    const state = {
      mode: 'uniform',
      n: 0,
      sum: 0,
      bins: new Array(BIN_COUNT).fill(0),
      eggs: [],
      streaming: false,
      machineWobble: 0,
    };

    const $name = root.querySelector('#dist-modeName');
    const $n = root.querySelector('#dist-n');
    const $mean = root.querySelector('#dist-mean');
    const modeBtns = root.querySelectorAll('.dist-mode');

    function refreshModeButtons() {
      modeBtns.forEach(b => {
        const on = b.dataset.mode === state.mode;
        b.classList.toggle('btn', true);
        b.classList.toggle('ghost', !on);
      });
      $name.textContent = SAMPLERS[state.mode].label;
    }

    function setMode(mode) {
      if (!SAMPLERS[mode]) return;
      state.mode = mode;
      state.machineWobble = 1;
      refreshModeButtons();
    }

    function reset() {
      state.n = 0; state.sum = 0;
      state.bins = new Array(BIN_COUNT).fill(0);
      state.eggs = [];
      render();
    }

    function dropOne() {
      const sampler = SAMPLERS[state.mode].fn;
      const x = sampler();
      const bin = Math.min(BIN_COUNT - 1, Math.floor(x * BIN_COUNT));
      state.bins[bin]++;
      state.n++;
      state.sum += x;

      if (state.eggs.length < 50) {
        state.eggs.push({ x: x, t: 0, dur: 0.6 + Math.random() * 0.3 });
      }
      render();
    }

    function dropMany(k) { for (let i = 0; i < k; i++) dropOne(); }

    function render() {
      $n.textContent = state.n;
      $mean.textContent = state.n > 0 ? (state.sum / state.n).toFixed(4) : '—';
    }

    function draw(dt) {
      const W = view.w, H = view.h;
      const dts = dt / 1000;
      ctx.clearRect(0, 0, W, H);

      const machineY = 50;
      const wob = Math.sin(state.machineWobble * Math.PI * 4) * 6 * state.machineWobble;
      state.machineWobble = Math.max(0, state.machineWobble - dts * 2);
      ctx.save();
      ctx.translate(W / 2 + wob, machineY);
      ctx.font = '52px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐣', 0, 0);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#A89B91';
      ctx.fillText(SAMPLERS[state.mode].emoji + ' ' + SAMPLERS[state.mode].label, 0, 30);
      ctx.restore();

      const dropTop = machineY + 12;
      const histTop = H * 0.55;
      state.eggs.forEach(egg => { egg.t += dts; });
      state.eggs = state.eggs.filter(e => e.t < e.dur);

      state.eggs.forEach(egg => {
        const k = egg.t / egg.dur;
        const cx = egg.x * W;
        const startX = W / 2;
        const x = startX + (cx - startX) * k;
        const y = dropTop + (histTop - dropTop) * (k * k);
        ctx.fillText('•', x, y);
      });

      const histH = H - histTop - 24;
      const maxBin = Math.max(1, ...state.bins);
      const barW = W / BIN_COUNT;
      for (let i = 0; i < BIN_COUNT; i++) {
        const h = (state.bins[i] / maxBin) * histH;
        ctx.fillStyle = '#FF8C42';
        ctx.fillRect(i * barW + 1, H - 12 - h, barW - 2, h);
      }
      ctx.fillStyle = '#A89B91';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';   ctx.fillText('0',   4,           H - 0);
      ctx.textAlign = 'center'; ctx.fillText('0.5', W / 2,       H - 0);
      ctx.textAlign = 'right';  ctx.fillText('1',   W - 4,       H - 0);

      if (state.streaming) {
        dropMany(4);
      }
    }

    modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
    root.querySelector('#dist-1').addEventListener('click', () => dropMany(1));
    root.querySelector('#dist-100').addEventListener('click', () => dropMany(100));
    root.querySelector('#dist-reset').addEventListener('click', reset);
    const streamBtn = root.querySelector('#dist-stream');
    streamBtn.addEventListener('click', () => {
      state.streaming = !state.streaming;
      streamBtn.textContent = state.streaming ? '⏸ 暂停' : '一直下蛋';
    });

    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') { e.preventDefault(); dropMany(1); }
      else if (e.key === 'r' || e.key === 'R') reset();
    };
    if (window._mcDistKeyHandler) window.removeEventListener('keydown', window._mcDistKeyHandler);
    window.addEventListener('keydown', onKey);
    window._mcDistKeyHandler = onKey;

    refreshModeButtons();
    render();
    stopRaf = MC.utils.rafLoop(draw);
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
    if (window._mcDistKeyHandler) {
      window.removeEventListener('keydown', window._mcDistKeyHandler);
      window._mcDistKeyHandler = null;
    }
  }

  // 暴露给 mount 实现用（任务 11）
  window._mcDistInternals = { SAMPLERS };

  MC.register({ id: 'dist', mount, unmount, selfTest });
})();
