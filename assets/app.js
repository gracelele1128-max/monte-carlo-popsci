/* 蒙特卡洛奇遇记 · 路由与全局工具 */
(function () {
  'use strict';

  // ============ MC.utils 命名空间 ============
  const utils = {
    /** 均匀分布 [a, b) */
    randUniform(a, b) { return a + Math.random() * (b - a); },

    /** 正态分布（Box-Muller） */
    randNormal(mu = 0, sigma = 1) {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      return mu + sigma * z;
    },

    /** 高分屏修正：把 canvas 物理像素拉到 css 像素 × dpr */
    dpr(canvas) {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return { ctx, w: rect.width, h: rect.height, ratio };
    },

    /** 启动 RAF 循环，返回 stop 函数 */
    rafLoop(fn) {
      let alive = true;
      let last = performance.now();
      function step(now) {
        if (!alive) return;
        const dt = Math.min(50, now - last); // 防止跳出标签页后超大 dt
        last = now;
        fn(dt);
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      return () => { alive = false; };
    },

    /** clamp */
    clamp(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; },
  };

  // ============ 模块注册表 ============
  const modules = {};         // id -> {mount, unmount, selfTest}
  let currentModule = null;

  function register(mod) {
    if (!mod || !mod.id) throw new Error('register: 模块必须有 id');
    modules[mod.id] = mod;
  }

  function getModule(id) { return modules[id]; }

  // ============ 路由 ============
  const ROUTES = ['home', 'rng', 'dist', 'pi', 'about'];

  function parseRoute() {
    const h = location.hash.replace(/^#\/?/, '');
    return ROUTES.includes(h) ? h : 'home';
  }

  function showSection(routeId) {
    document.querySelectorAll('.section').forEach(el => {
      el.hidden = el.dataset.section !== routeId;
    });
    document.querySelectorAll('.topnav a').forEach(a => {
      a.classList.toggle('active', a.dataset.route === routeId);
    });
  }

  function applyRoute() {
    const route = parseRoute();

    // 卸载上一个模块
    if (currentModule && typeof currentModule.unmount === 'function') {
      try { currentModule.unmount(); }
      catch (e) { console.error('[unmount]', e); }
      currentModule = null;
    }

    showSection(route);

    // 挂载新模块（home/about 没有模块，跳过即可）
    const mod = getModule(route);
    if (mod && typeof mod.mount === 'function') {
      const root = document.querySelector(`.section[data-section="${route}"]`);
      try { mod.mount(root); currentModule = mod; }
      catch (e) { console.error('[mount]', e); }
    }

    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  window.addEventListener('hashchange', applyRoute);
  window.addEventListener('DOMContentLoaded', applyRoute);

  // ============ 暴露全局 ============
  window.MC = { utils, register, getModule, applyRoute };

  // ============ 全站 selfTest 聚合 ============
  window.MC.selfTestAll = function () {
    const results = {};
    for (const id of Object.keys(modules)) {
      const m = modules[id];
      results[id] = (typeof m.selfTest === 'function')
        ? m.selfTest()
        : { pass: false, msg: 'selfTest 未实现' };
    }
    console.table(results);
    return results;
  };
})();
