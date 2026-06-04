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
    root.innerHTML = '<p>算子 2 占位 - mount 待实现</p>';
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
  }

  // 暴露给 mount 实现用（任务 11）
  window._mcDistInternals = { SAMPLERS };

  MC.register({ id: 'dist', mount, unmount, selfTest });
})();
