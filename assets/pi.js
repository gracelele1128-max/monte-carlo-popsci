/* 算子 3：撒点算 π */
(function () {
  'use strict';

  // 在 [-1,1]² 内均匀采样一点，返回 {x, y, inside}
  function throwDart() {
    const x = Math.random() * 2 - 1;
    const y = Math.random() * 2 - 1;
    return { x, y, inside: x * x + y * y <= 1 };
  }

  function estimatePi(inside, total) {
    return total > 0 ? 4 * inside / total : 0;
  }

  function selfTest() {
    const N = 10000;
    let inside = 0;
    for (let i = 0; i < N; i++) if (throwDart().inside) inside++;
    const piHat = estimatePi(inside, N);
    const pass = piHat > 3.10 && piHat < 3.18;
    return {
      pass,
      msg: `[pi] ${N} 镖估计 π=${piHat.toFixed(4)}（应 ∈ [3.10, 3.18]）`,
    };
  }

  let stopRaf = null;

  function mount(root) {
    root.innerHTML = `
      <div class="opdr">
        <h2>🎯 玩飞镖：撒点算 π</h2>
        <p class="lede">朝正方靶子扔飞镖，落进圆里的比例 × 4，就是圆周率 π。</p>

        <div style="display:grid; gap:16px; grid-template-columns: 1fr 1fr;" id="pi-grid">
          <div class="stage-wrap">
            <canvas id="pi-stage" class="stage" style="aspect-ratio:1/1; height:auto;"></canvas>
            <p style="text-align:center;color:var(--gray);font-size:0.9rem;margin:6px 0 0;">飞镖靶（正方形里嵌一个圆）</p>
          </div>
          <div class="stage-wrap">
            <canvas id="pi-curve" class="stage" style="height:280px;"></canvas>
            <p style="text-align:center;color:var(--gray);font-size:0.9rem;margin:6px 0 0;">π 估计随镖数变化（虚线 = 真实 π）</p>
          </div>
        </div>

        <div class="stats">
          <div class="stat">总镖数：<b id="pi-n">0</b></div>
          <div class="stat">中圆：<b id="pi-in">0</b></div>
          <div class="stat">出圆：<b id="pi-out">0</b></div>
          <div class="stat">π 估计：<b id="pi-hat">—</b></div>
        </div>

        <div class="controls">
          <button class="btn" id="pi-1">扔 1 镖</button>
          <button class="btn" id="pi-100">扔 100 镖</button>
          <button class="btn secondary" id="pi-stream">扔到护具达 1 万 😎</button>
          <button class="btn ghost" id="pi-reset">重置</button>
        </div>

        <div class="card" style="margin-top:16px;">
          <h3>👀 看懂了吗</h3>
          <p>正方形面积 = 4，内嵌的圆面积 = π。如果飞镖在正方形里均匀乱飞，
          <b>落在圆里的比例 ≈ 圆面积 / 正方形面积 = π / 4</b>。
          所以 4 × (圆里数 / 总数) 就是 π 的估计。镖越多，越接近 3.14159…</p>
        </div>

        <div class="travel">
          <a class="btn ghost" href="#/dist">← 上一站：采样</a>
          <a class="btn" href="#/about">关于 →</a>
        </div>
      </div>

      <style>
        @media (max-width: 720px) { #pi-grid { grid-template-columns: 1fr !important; } }
      </style>
    `;

    const { throwDart, estimatePi } = window._mcPiInternals;

    const stageCanvas = root.querySelector('#pi-stage');
    const curveCanvas = root.querySelector('#pi-curve');

    let stageView, curveView;
    function setupCanvases() {
      stageView = MC.utils.dpr(stageCanvas);
      curveView = MC.utils.dpr(curveCanvas);
    }
    setupCanvases();

    const state = {
      n: 0,
      inside: 0,
      points: [],
      series: [],
      streaming: false,
      targetN: null,
      flying: [],
    };

    const $n = root.querySelector('#pi-n');
    const $in = root.querySelector('#pi-in');
    const $out = root.querySelector('#pi-out');
    const $hat = root.querySelector('#pi-hat');

    function render() {
      $n.textContent = state.n;
      $in.textContent = state.inside;
      $out.textContent = state.n - state.inside;
      $hat.textContent = state.n > 0 ? estimatePi(state.inside, state.n).toFixed(5) : '—';
    }

    function shootOne(animate) {
      const d = throwDart();
      state.n++;
      if (d.inside) state.inside++;
      state.points.push(d);
      if (state.points.length > 4000) state.points.splice(0, state.points.length - 4000);
      if (state.n <= 200 || state.n % Math.ceil(state.n / 400) === 0) {
        state.series.push({ n: state.n, pi: estimatePi(state.inside, state.n) });
      }
      if (animate && state.flying.length < 12) {
        state.flying.push({ x: d.x, y: d.y, t: 0, dur: 0.45, inside: d.inside });
      }
    }

    function shootMany(k, animate) {
      for (let i = 0; i < k; i++) shootOne(animate && i < 5);
      render();
    }

    function reset() {
      state.n = 0; state.inside = 0;
      state.points = []; state.series = [];
      state.flying = []; state.streaming = false;
      state.targetN = null;
      streamBtn.textContent = '扔到护具达 1 万 😎';
      render();
    }

    function drawStage(dt) {
      const W = stageView.w, H = stageView.h;
      const ctx = stageView.ctx;
      ctx.clearRect(0, 0, W, H);

      const pad = 12;
      const size = Math.min(W, H) - pad * 2;
      const x0 = (W - size) / 2;
      const y0 = (H - size) / 2;

      ctx.fillStyle = '#FFF8EE';
      ctx.fillRect(x0, y0, size, size);
      ctx.strokeStyle = '#3A2E2A';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(x0, y0, size, size);
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(x0 + size / 2, y0 + size / 2, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(78,205,196,0.18)';
      ctx.fill();
      ctx.strokeStyle = '#4ECDC4';
      ctx.lineWidth = 2;
      ctx.stroke();

      function toPx(p) {
        return {
          x: x0 + (p.x + 1) * size / 2,
          y: y0 + (1 - p.y) * size / 2,
        };
      }
      ctx.lineWidth = 1;
      for (const p of state.points) {
        const px = toPx(p);
        ctx.fillStyle = p.inside ? '#4ECDC4' : '#FF6B9D';
        ctx.fillRect(px.x - 1.2, px.y - 1.2, 2.4, 2.4);
      }

      const dts = dt / 1000;
      state.flying.forEach(f => f.t += dts);
      state.flying = state.flying.filter(f => f.t < f.dur);
      for (const f of state.flying) {
        const k = f.t / f.dur;
        const target = toPx(f);
        const sx = x0 - 30;
        const sy = y0 - 30;
        const x = sx + (target.x - sx) * k;
        const y = sy + (target.y - sy) * k - Math.sin(k * Math.PI) * 18;
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🥏', x, y);
      }

      ctx.fillStyle = '#3A2E2A';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`4 × ${state.inside}/${state.n} = ${$hat.textContent}`, x0 + 8, y0 + 18);
    }

    function drawCurve() {
      const W = curveView.w, H = curveView.h;
      const ctx = curveView.ctx;
      ctx.clearRect(0, 0, W, H);

      const pad = 32;
      const left = pad, right = W - 12;
      const top = 16,  bot = H - pad;
      const cw = right - left, ch = bot - top;

      const yMin = 2.4, yMax = 3.9;
      function yToPx(v) { return top + (yMax - v) / (yMax - yMin) * ch; }

      ctx.strokeStyle = '#FF6B9D';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const yPi = yToPx(Math.PI);
      ctx.moveTo(left, yPi); ctx.lineTo(right, yPi);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FF6B9D';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('π ≈ 3.14159', left + 4, yPi - 4);

      ctx.fillStyle = '#A89B91';
      [3.0, 3.5].forEach(v => {
        const y = yToPx(v);
        ctx.fillText(v.toFixed(1), 4, y + 3);
      });

      if (state.series.length > 1) {
        const maxN = state.series[state.series.length - 1].n;
        function xToPx(n) {
          const lg = Math.log10(Math.max(1, n));
          const lgMax = Math.log10(Math.max(10, maxN));
          return left + (lg / lgMax) * cw;
        }

        ctx.strokeStyle = '#FF8C42';
        ctx.lineWidth = 2;
        ctx.beginPath();
        state.series.forEach((p, i) => {
          const x = xToPx(p.n);
          const y = yToPx(MC.utils.clamp(p.pi, yMin + 0.05, yMax - 0.05));
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.lineWidth = 1;
      }

      ctx.fillStyle = '#A89B91';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`镖数 ${state.n}（log）`, right, bot + 14);
    }

    function drawAll(dt) {
      drawStage(dt);
      drawCurve();

      if (state.streaming) {
        shootMany(20, false);
        if (state.targetN && state.n >= state.targetN) {
          state.streaming = false;
          state.targetN = null;
          streamBtn.textContent = '扔到护具达 1 万 😎';
        }
      }
    }

    root.querySelector('#pi-1').addEventListener('click', () => shootMany(1, true));
    root.querySelector('#pi-100').addEventListener('click', () => shootMany(100, true));
    root.querySelector('#pi-reset').addEventListener('click', reset);
    const streamBtn = root.querySelector('#pi-stream');
    streamBtn.addEventListener('click', () => {
      if (!state.streaming) {
        state.streaming = true;
        state.targetN = 10000;
        streamBtn.textContent = '⏸ 暂停';
      } else {
        state.streaming = false;
        state.targetN = null;
        streamBtn.textContent = '扔到护具达 1 万 😎';
      }
    });

    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') { e.preventDefault(); shootMany(1, true); }
      else if (e.key === 'r' || e.key === 'R') reset();
    };
    if (window._mcPiKeyHandler) window.removeEventListener('keydown', window._mcPiKeyHandler);
    window.addEventListener('keydown', onKey);
    window._mcPiKeyHandler = onKey;

    const onResize = () => setupCanvases();
    window.addEventListener('resize', onResize);
    window._mcPiResizeHandler = onResize;

    render();
    stopRaf = MC.utils.rafLoop(drawAll);
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
    if (window._mcPiKeyHandler) {
      window.removeEventListener('keydown', window._mcPiKeyHandler);
      window._mcPiKeyHandler = null;
    }
    if (window._mcPiResizeHandler) {
      window.removeEventListener('resize', window._mcPiResizeHandler);
      window._mcPiResizeHandler = null;
    }
  }

  window._mcPiInternals = { throwDart, estimatePi };
  MC.register({ id: 'pi', mount, unmount, selfTest });
})();
