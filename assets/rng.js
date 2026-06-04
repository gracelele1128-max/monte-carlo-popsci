/* 算子 1：抛硬币对赌 */
(function () {
  'use strict';

  // ============ 纯函数：单次抛硬币 ============
  // 0 = 正面（A 得分），1 = 反面（B 得分）
  function flipCoin() { return Math.random() < 0.5 ? 0 : 1; }

  // ============ selfTest（先写，先 fail） ============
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

  // ============ Mount/Unmount（先空实现） ============
  let stopRaf = null;

  function mount(root) {
    root.innerHTML = '<p>算子 1 占位 - mount 待实现</p>';
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
  }

  // ============ 注册 ============
  MC.register({ id: 'rng', mount, unmount, selfTest });
})();
