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
    root.innerHTML = '<p>算子 3 占位 - mount 待实现</p>';
  }

  function unmount() {
    if (stopRaf) { stopRaf(); stopRaf = null; }
  }

  window._mcPiInternals = { throwDart, estimatePi };
  MC.register({ id: 'pi', mount, unmount, selfTest });
})();
