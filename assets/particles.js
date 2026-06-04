/* 首页背景：飘落小骰子粒子 */
(function () {
  'use strict';
  const canvas = document.getElementById('particles-bg');
  if (!canvas) return;

  const EMOJIS = ['🎲', '🪙', '🎯', '🎨', '✨'];
  const COUNT = 24;
  let particles = [];
  let view = { w: 0, h: 0 };
  let stop = null;
  let active = true;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    view.w = rect.width;
    view.h = rect.height;
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function spawn() {
    return {
      x: Math.random() * view.w,
      y: -20 - Math.random() * view.h,
      vy: 15 + Math.random() * 25,        // px/s
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.5,
      size: 16 + Math.random() * 14,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      alpha: 0.18 + Math.random() * 0.22,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, spawn);
    // 一开始平均散布到屏幕，不是从天而降
    particles.forEach(p => { p.y = Math.random() * view.h; });
  }

  function step(dt) {
    if (!active) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, view.w, view.h);
    const dts = dt / 1000;
    for (const p of particles) {
      p.y += p.vy * dts;
      p.rot += p.vrot * dts;
      if (p.y - p.size > view.h) Object.assign(p, spawn(), { y: -20 });

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.font = `${p.size}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.emoji, 0, 0);
      ctx.restore();
    }
  }

  // 仅在首页展示粒子
  function syncVisibility() {
    const onHome = (location.hash === '' || location.hash === '#/' || location.hash === '#');
    canvas.style.display = onHome ? 'block' : 'none';
    active = onHome;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', syncVisibility);
  window.addEventListener('DOMContentLoaded', () => {
    init();
    syncVisibility();
    stop = MC.utils.rafLoop(step);
  });
})();
