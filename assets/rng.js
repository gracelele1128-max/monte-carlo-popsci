/* 算子 1：抛硬币对赌 */
(function () {
  'use strict';

  // ============ 纯函数：单次抛硬币 ============
  // 0 = 正面（A 得分），1 = 反面（B 得分）
  function flipCoin() { return Math.random() < 0.5 ? 0 : 1; }

  // ============ selfTest ============
  function selfTest() {
    const N = 10000;
    let heads = 0;
    for (let i = 0; i < N; i++) if (flipCoin() === 0) heads++;
    const freq = heads / N;
    const pass = freq > 0.485 && freq < 0.515;
    return {
      pass,
      msg: `[rng] ${N} 次抛硬币，正面频率 ${freq.toFixed(4)}（应 ∈ [0.485, 0.515]）`,
    };
  }

  // ============ Mount/Unmount ============
  let stopRaf = null;

  function mount(root) {
    root.innerHTML = `
      <div class="opdr">
        <h2>🪙 抛硬币对赌</h2>
        <p class="lede">😊 vs 😎，谁猜中正反就得 1 分。一起看看 1 次和 1 万次的差别。</p>

        <div class="stage-wrap">
          <canvas id="rng-stage" class="stage" style="height:280px;"></canvas>
        </div>

        <div class="stats">
          <div class="stat">😊 A：<b id="rng-a">0</b></div>
          <div class="stat">😎 B：<b id="rng-b">0</b></div>
          <div class="stat">总抛数：<b id="rng-n">0</b></div>
          <div class="stat">正面频率：<b id="rng-freq">—</b></div>
        </div>

        <div class="controls">
          <button class="btn" id="rng-1">抛 1 次</button>
          <button class="btn" id="rng-100">抛 100 次</button>
          <button class="btn secondary" id="rng-fast">按住快抛</button>
          <button class="btn ghost" id="rng-reset">重置</button>
        </div>

        <div class="card" style="margin-top:16px;">
          <h3>👀 看懂了吗</h3>
          <p>单次抛硬币谁也猜不准，但抛得越多，<b>正面频率越接近 50%</b>，
          两人得分差距相对总数越来越小。这就是<b>大数定律</b>：
          重复实验的频率会向真实概率收敛。</p>
        </div>

        <div class="travel">
          <a class="btn ghost" href="#/">← 回首页</a>
          <a class="btn" href="#/dist">下一站：采样 →</a>
        </div>
      </div>
    `;

    const canvas = root.querySelector('#rng-stage');
    const view = MC.utils.dpr(canvas);
    const ctx = view.ctx;

    // ===== 状态 =====
    const state = {
      a: 0, b: 0, n: 0,
      history: [],
      freqSeries: [],
      coinPhase: 0,
      coinResult: 0,
      flipping: false,
      fastDown: false,
    };

    // ===== DOM 引用 =====
    const $a = root.querySelector('#rng-a');
    const $b = root.querySelector('#rng-b');
    const $n = root.querySelector('#rng-n');
    const $f = root.querySelector('#rng-freq');

    function render() {
      $a.textContent = state.a;
      $b.textContent = state.b;
      $n.textContent = state.n;
      $f.textContent = state.n > 0 ? (state.a / state.n).toFixed(4) : '—';
    }

    // ===== 抛一次 =====
    function flipOnce() {
      const r = flipCoin();
      if (r === 0) state.a++;
      else state.b++;
      state.n++;
      state.coinResult = r;
      state.coinPhase = 0;
      state.flipping = true;
      if (state.history.length > 200) state.history.shift();
      state.history.push(r);

      if (state.n <= 200 || state.n % Math.ceil(state.n / 200) === 0) {
        state.freqSeries.push({ n: state.n, f: state.a / state.n });
      }
      render();
    }

    function flipMany(k) {
      for (let i = 0; i < k; i++) flipOnce();
    }

    function reset() {
      state.a = 0; state.b = 0; state.n = 0;
      state.history = []; state.freqSeries = [];
      state.flipping = false; state.coinPhase = 0;
      render();
    }

    // ===== 绘制 =====
    function draw(dt) {
      const W = view.w, H = view.h;
      ctx.clearRect(0, 0, W, H);

      // 1. 左右两个小人
      ctx.font = '40px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('😊', 60, H * 0.5);
      ctx.fillText('😎', W - 60, H * 0.5);

      // 2. 中央硬币（翻转动画）
      if (state.flipping) {
        state.coinPhase += dt / 350;
        if (state.coinPhase >= 1) { state.coinPhase = 1; state.flipping = false; }
      }
      const phase = state.coinPhase;
      const sy = Math.abs(Math.cos(phase * Math.PI * 4));
      const cx = W / 2, cy = H * 0.45;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.2 + 0.8 * sy);
      ctx.fillStyle = state.coinResult === 0 ? '#FFC857' : '#A8DADC';
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3A2E2A';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(state.coinResult === 0 ? '正' : '反', 0, 2);
      ctx.restore();

      // 3. 底部频率曲线
      const chartTop = H * 0.7;
      const chartH = H - chartTop - 12;
      const chartLeft = 24, chartRight = W - 24;
      const chartW = chartRight - chartLeft;

      ctx.strokeStyle = '#FF6B9D';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const yMid = chartTop + chartH * 0.5;
      ctx.moveTo(chartLeft, yMid);
      ctx.lineTo(chartRight, yMid);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FF6B9D';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('0.5', chartLeft + 4, yMid - 4);

      if (state.freqSeries.length > 1) {
        ctx.strokeStyle = '#FF8C42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const last = state.freqSeries[state.freqSeries.length - 1];
        const maxN = last.n;
        state.freqSeries.forEach((p, i) => {
          const x = chartLeft + (p.n / maxN) * chartW;
          const y = chartTop + (1 - p.f) * chartH;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.lineWidth = 1;
      }

      ctx.fillStyle = '#A89B91';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('正面频率随抛数变化', W / 2, chartTop - 4);

      if (state.fastDown) flipMany(3);
    }

    // ===== 事件 =====
    const onClick1   = () => flipMany(1);
    const onClick100 = () => flipMany(100);
    const onReset    = () => reset();
    const onFastDown = () => { state.fastDown = true; };
    const onFastUp   = () => { state.fastDown = false; };

    root.querySelector('#rng-1').addEventListener('click', onClick1);
    root.querySelector('#rng-100').addEventListener('click', onClick100);
    root.querySelector('#rng-reset').addEventListener('click', onReset);
    const fastBtn = root.querySelector('#rng-fast');
    fastBtn.addEventListener('mousedown', onFastDown);
    fastBtn.addEventListener('mouseup', onFastUp);
    fastBtn.addEventListener('mouseleave', onFastUp);
    fastBtn.addEventListener('touchstart', (e) => { e.preventDefault(); onFastDown(); }, { passive: false });
    fastBtn.addEventListener('touchend', onFastUp);

    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') { e.preventDefault(); flipMany(1); }
      else if (e.key === 'r' || e.key === 'R') reset();
    };
    if (window._mcRngKeyHandler) window.removeEventListener('keydown', window._mcRngKeyHandler);
    window.addEventListener('keydown', onKey);
    window._mcRngKeyHandler = onKey;

    render();
    stopRaf = MC.utils.rafLoop(draw);
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
    if (window._mcRngKeyHandler) {
      window.removeEventListener('keydown', window._mcRngKeyHandler);
      window._mcRngKeyHandler = null;
    }
  }

  MC.register({ id: 'rng', mount, unmount, selfTest });
})();
