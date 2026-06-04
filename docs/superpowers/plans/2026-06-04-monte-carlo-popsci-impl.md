# 蒙特卡洛奇遇记 实现计划

**目标：** 实现一个面向高中/大一新生的蒙特卡洛方法科普网站，包含 5 个 hash 路由 section（首页 + 三个算子 + 关于）和可爱卡通风的 Canvas 互动动画。

**架构：** 单 HTML + hash 路由 SPA。`app.js` 是路由 + 模块生命周期管理器，每个算子是独立模块（`rng.js / dist.js / pi.js`）实现统一接口 `{id, mount, unmount, selfTest}`。所有动画基于 Canvas 2D + `requestAnimationFrame`。无构建、无依赖、双击 `index.html` 即可运行。

**技术栈：** HTML5 / CSS3 / 原生 ES2020 JS / Canvas 2D / 字体走 jsDelivr CDN。无 npm、无打包器、无框架。

**测试形态适配：** 项目是纯静态前端，没有 Node 测试框架。按 spec §9，每个模块导出 `selfTest()` 做数学合理性自检；TDD 在此处理为——**先把 selfTest 写完（此时调用未实现的接口会抛错或返回 fail）→ 跑浏览器控制台确认失败 → 实现 → 跑通**。

**项目根：** `/Users/tangjiale/s1/code/skills/monte-carlo-popsci/`
**当前分支：** `feature/initial-build`

---

## 文件结构（最终态）

```
monte-carlo-popsci/
├── index.html                   ← 唯一 HTML，5 个 <section>
├── assets/
│   ├── style.css                ← 全局主题 + 布局 + 响应式 + 5 节样式
│   ├── app.js                   ← 路由 + 导航高亮 + 模块挂载/卸载 + MC.utils 命名空间
│   ├── particles.js             ← 首页背景飘落粒子（独立 Canvas）
│   ├── rng.js                   ← 算子 1：抛硬币对赌
│   ├── dist.js                  ← 算子 2：拍蛋机三种分布
│   └── pi.js                    ← 算子 3：飞镖估算 π
├── docs/superpowers/
│   ├── specs/2026-06-04-monte-carlo-popsci-design.md
│   └── plans/2026-06-04-monte-carlo-popsci-impl.md   ← 本文件
├── README.md                    ← 已存在，M6 任务里更新
└── .gitignore                   ← 已存在
```

**职责边界：**
- `app.js` 只管路由 + 通用工具，不知道任何算子的内部
- 每个算子模块是黑盒，只暴露 `{id, mount(rootEl), unmount(), selfTest()}`
- `style.css` 一个文件统揽全部样式（YAGNI，不拆分）
- 模块通过全局 `window.MC` 命名空间挂载（无 ES Module 加载器，避开 file:// 跨域问题）

---

## 任务索引

| # | 里程碑 | 任务 | 产出 |
|---|--------|------|------|
| 1 | M1 | HTML 骨架 + 5 个空 section | `index.html` |
| 2 | M1 | 全局 CSS 主题（配色/字体/卡片） | `assets/style.css` |
| 3 | M1 | 顶部导航 + 路由 + MC.utils | `assets/app.js` |
| 4 | M1 | 验收 M1：5 节切换 + 控制台 selfTest 报 not-impl | 手工验证 |
| 5 | M2 | 首页 Hero + 三件套卡片内容 | `index.html` 修改 |
| 6 | M2 | 首页背景飘落粒子 | `assets/particles.js` |
| 7 | M3 | 算子 1：HTML + selfTest（先写测） | `rng.js` 骨架 |
| 8 | M3 | 算子 1：抛硬币动画 + 双计分 + 频率曲线 | `rng.js` 完整 |
| 9 | M3 | 验收算子 1：selfTest 通过 + 手工 | 验收 |
| 10 | M4 | 算子 2：HTML + selfTest（先写测） | `dist.js` 骨架 |
| 11 | M4 | 算子 2：拍蛋机 + 三分布 + 直方图 | `dist.js` 完整 |
| 12 | M4 | 验收算子 2：selfTest 通过 + 手工 | 验收 |
| 13 | M5 | 算子 3：HTML + selfTest（先写测） | `pi.js` 骨架 |
| 14 | M5 | 算子 3：飞镖 + 收敛曲线 | `pi.js` 完整 |
| 15 | M5 | 验收算子 3：selfTest 通过 + 手工 | 验收 |
| 16 | M6 | 关于页内容 + 算子页"上一站/下一站" | `index.html` |
| 17 | M6 | 跨浏览器手动验证 + README 更新 + 收尾 | 完工 |

---

## 任务 1：HTML 骨架 + 5 个空 section

**文件：**
- 创建：`index.html`

- [ ] **步骤 1：写 `index.html` 骨架**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>蒙特卡洛奇遇记 🎲</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/cn-fontsource-lxgw-wenkai-screen/font.css">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
  <noscript>本站需要 JavaScript 才能运行，请使用现代浏览器（Chrome/Safari/Edge 最新版）。</noscript>

  <header class="topbar">
    <a class="brand" href="#/">🎲 蒙特卡洛奇遇记</a>
    <nav class="topnav">
      <a href="#/" data-route="home">首页</a>
      <a href="#/rng" data-route="rng">随机数</a>
      <a href="#/dist" data-route="dist">采样</a>
      <a href="#/pi" data-route="pi">π</a>
      <a href="#/about" data-route="about">关于</a>
    </nav>
  </header>

  <main id="app">
    <section data-section="home" class="section">首页（待填充）</section>
    <section data-section="rng" class="section" hidden>算子 1（待填充）</section>
    <section data-section="dist" class="section" hidden>算子 2（待填充）</section>
    <section data-section="pi" class="section" hidden>算子 3（待填充）</section>
    <section data-section="about" class="section" hidden>关于（待填充）</section>
  </main>

  <footer class="footer">
    © 2026 · 给好奇心一点随机性
  </footer>

  <script src="assets/app.js"></script>
</body>
</html>
```

- [ ] **步骤 2：双击打开验证**

在 Finder 中双击 `index.html`，浏览器打开。预期：5 行占位文字按顺序显示（CSS 还没写，无样式不影响），网络面板无 404（除字体 CSS 可暂时报错）。

- [ ] **步骤 3：Commit**

```bash
git add index.html
git commit -m "feat(M1): HTML 骨架与 5 个空 section"
```

---

## 任务 2：全局 CSS 主题

**文件：**
- 创建：`assets/style.css`

- [ ] **步骤 1：写完整 `style.css`**

```css
/* === 全局变量 === */
:root {
  --bg: #FFF8EE;
  --text: #3A2E2A;
  --accent: #FF8C42;
  --teal: #4ECDC4;
  --pink: #FF6B9D;
  --gray: #A89B91;
  --radius: 16px;
  --shadow: 0 4px 12px rgba(58, 46, 42, 0.08);
  --bounce: cubic-bezier(0.5, 1.6, 0.4, 0.8);
}

* { box-sizing: border-box; }

html, body {
  margin: 0; padding: 0;
  background: var(--bg);
  color: var(--text);
  font-family: "LXGW WenKai Screen", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 16px;
  line-height: 1.7;
}

/* === 顶部导航 === */
.topbar {
  position: sticky; top: 0; z-index: 50;
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 24px;
  background: rgba(255, 248, 238, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 2px dashed var(--gray);
}
.brand { font-size: 1.2rem; font-weight: 700; text-decoration: none; color: var(--text); }
.topnav { display: flex; gap: 18px; }
.topnav a {
  text-decoration: none; color: var(--text);
  padding: 6px 12px; border-radius: 12px;
  transition: all 0.2s var(--bounce);
}
.topnav a:hover { background: rgba(255, 140, 66, 0.15); }
.topnav a.active {
  background: var(--accent); color: #fff;
  transform: rotate(-1deg) scale(1.05);
}

/* === Section 容器 === */
#app { min-height: 70vh; padding: 32px 24px; max-width: 1100px; margin: 0 auto; }
.section { animation: fadeIn 0.3s var(--bounce); }
.section[hidden] { display: none; }
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: none; }
}

/* === 卡通卡片通用 === */
.card {
  background: #fff;
  border: 2px dashed var(--gray);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
}

/* === 按钮 === */
.btn {
  display: inline-block;
  padding: 10px 20px;
  background: var(--accent); color: #fff;
  border: none; border-radius: 999px;
  font-family: inherit; font-size: 1rem; font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s var(--bounce);
}
.btn:hover { transform: rotate(-2deg) scale(1.06); }
.btn:active { transform: scale(0.96); }
.btn.secondary { background: var(--teal); }
.btn.ghost { background: transparent; color: var(--text); border: 2px dashed var(--gray); }

/* === Canvas === */
canvas.stage { display: block; width: 100%; background: #fff;
  border: 2px dashed var(--gray); border-radius: var(--radius); }

/* === 控制条 === */
.controls { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }

/* === 数字看板 === */
.stats {
  display: flex; gap: 16px; flex-wrap: wrap; margin-top: 16px;
  font-variant-numeric: tabular-nums;
}
.stats .stat { padding: 8px 14px; border-radius: 12px; background: rgba(78,205,196,0.12); }
.stats .stat b { color: var(--accent); font-size: 1.2rem; }

/* === 页脚 === */
.footer {
  margin-top: 48px; padding: 24px; text-align: center;
  color: var(--gray); border-top: 2px dashed var(--gray);
}

/* === 响应式 === */
@media (max-width: 600px) {
  .topbar { flex-direction: column; gap: 8px; padding: 10px; }
  .topnav { gap: 6px; flex-wrap: wrap; justify-content: center; }
  #app { padding: 20px 14px; }
}

/* === 首页三卡片网格（任务 5 用） === */
.hero { text-align: center; padding: 40px 0; }
.hero h1 { font-size: 2.4rem; margin: 0; transform: rotate(-1deg); }
.hero p.lead { font-size: 1.15rem; color: var(--gray); margin: 12px 0 24px; }

.trio {
  display: grid; gap: 20px; margin-top: 32px;
  grid-template-columns: repeat(3, 1fr);
}
.trio .card { text-align: center; transition: transform 0.25s var(--bounce); }
.trio .card:nth-child(1) { transform: rotate(-1deg); }
.trio .card:nth-child(2) { transform: rotate(0.5deg); }
.trio .card:nth-child(3) { transform: rotate(-0.5deg); }
.trio .card:hover { transform: rotate(0) scale(1.04); }
.trio .emoji { font-size: 3rem; line-height: 1; display: block; margin-bottom: 8px; }
@media (max-width: 900px) { .trio { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .trio { grid-template-columns: 1fr; } }

/* === 算子页通用布局 === */
.opdr { display: grid; gap: 16px; }
.opdr h2 { margin: 0 0 4px 0; }
.opdr .lede { color: var(--gray); margin-top: 0; }
.opdr .stage-wrap { position: relative; }

/* === 上一站/下一站 === */
.travel {
  display: flex; justify-content: space-between; margin-top: 32px;
  padding-top: 16px; border-top: 2px dashed var(--gray);
}

/* === 首页粒子 Canvas（任务 6 用） === */
#particles-bg {
  position: fixed; inset: 0; z-index: -1; pointer-events: none;
  width: 100%; height: 100%;
}
```

- [ ] **步骤 2：刷新浏览器验证**

预期：米白底色、顶部条出现且粘性；导航文字间距正确；点击导航链接 hash 变化但还不会切换 section（路由还没写）。

- [ ] **步骤 3：Commit**

```bash
git add assets/style.css
git commit -m "feat(M1): 全局 CSS 主题与卡通风样式"
```

---

## 任务 3：路由 + 导航高亮 + MC.utils

**文件：**
- 创建：`assets/app.js`

- [ ] **步骤 1：写 `app.js`**

```js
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
```

- [ ] **步骤 2：刷新浏览器，控制台跑 selfTestAll**

打开 DevTools，在 Console 输入：

```js
MC.selfTestAll();
```

预期：返回 `{}`（空对象，因为还没有模块注册），控制台无错。

点击导航：
- 点"随机数" → URL 变 `#/rng` → 只有"算子 1（待填充）"显示
- 点"首页" → URL 变 `#/` → 只有"首页（待填充）"显示
- 当前导航项有橙色高亮

- [ ] **步骤 3：Commit**

```bash
git add assets/app.js
git commit -m "feat(M1): hash 路由 + MC.utils 命名空间 + selfTest 聚合"
```

---

## 任务 4：M1 验收检查点

- [ ] **步骤 1：手工验证清单**

打开 `index.html` 双击或 `open index.html`，逐项打勾：

- [ ] 5 个 section 占位文字按 hash 切换：`#/` `#/rng` `#/dist` `#/pi` `#/about`
- [ ] 顶部导航当前项有橙色高亮（`active` 类生效）
- [ ] 控制台 `MC.utils.randUniform(0, 10)` 返回 [0,10) 浮点数
- [ ] 控制台 `MC.utils.randNormal(0, 1)` 返回值大致在 [-3,3]
- [ ] 控制台 `MC.selfTestAll()` 返回 `{}`
- [ ] 网络面板没有除字体外的 404
- [ ] 移动端宽度（DevTools 切到 iPhone）布局不破

- [ ] **步骤 2：Commit 验收记录（无文件改动则跳过）**

如果有任何小修，commit；否则继续任务 5。

---

## 任务 5：首页 Hero + 三件套卡片

**文件：**
- 修改：`index.html`（替换 home section 内容）

- [ ] **步骤 1：替换 home section**

把 `index.html` 中：

```html
<section data-section="home" class="section">首页（待填充）</section>
```

替换为：

```html
<section data-section="home" class="section">
  <div class="hero">
    <h1>🎲 蒙特卡洛奇遇记 🎯</h1>
    <p class="lead">靠"乱蒙"也能算出答案？<br>——三个最经典的小积木，带你看懂</p>
    <a class="btn" href="#/rng">开始探索 ↓</a>
  </div>

  <div class="trio">
    <a class="card" href="#/rng">
      <span class="emoji">🪙</span>
      <h3>随机数生成</h3>
      <p>从抛硬币说起：单次猜不准，万次稳如老狗</p>
      <span class="btn ghost">进入 →</span>
    </a>
    <a class="card" href="#/dist">
      <span class="emoji">🐣</span>
      <h3>采样分布</h3>
      <p>拍蛋机切换 3 种分布，看形状如何决定结果</p>
      <span class="btn ghost">进入 →</span>
    </a>
    <a class="card" href="#/pi">
      <span class="emoji">🎯</span>
      <h3>撒点算 π</h3>
      <p>朝正方靶子扔飞镖，居然能算出圆周率？</p>
      <span class="btn ghost">进入 →</span>
    </a>
  </div>

  <div class="card" style="margin-top:32px;">
    <h3>💡 什么是蒙特卡洛？</h3>
    <p>一句话：<b>用大量随机的"瞎猜"，逼近真实的答案。</b></p>
    <p>就像你不知道一袋糖果有多少颗，但抓 100 把估个平均，
       误差就比抓 1 把小得多。蒙特卡洛方法就是把这种"反复试 + 求平均"的思路，
       变成各种解题工具。</p>
  </div>
</section>
```

注意 `.card` 元素本身可能被 `<a>` 包裹时下划线影响 — `style.css` 给 `.trio .card` 显式声明：

- [ ] **步骤 2：在 `style.css` 末尾追加**

```css
.trio .card { text-decoration: none; color: inherit; display: block; }
.trio .card h3 { margin: 8px 0; }
.trio .card p { color: var(--gray); margin: 8px 0 12px; font-size: 0.95rem; }
```

- [ ] **步骤 3：刷新验证**

预期：首页有大标题、三张轻微旋转的卡片、点任一卡片跳到对应算子 section。

- [ ] **步骤 4：Commit**

```bash
git add index.html assets/style.css
git commit -m "feat(M2): 首页 Hero 与三件套卡片"
```

---

## 任务 6：首页飘落粒子背景

**文件：**
- 创建：`assets/particles.js`
- 修改：`index.html`（在 body 顶部加 canvas，引入脚本）

- [ ] **步骤 1：在 `index.html` 中 `<body>` 第一行添加**

```html
<canvas id="particles-bg"></canvas>
```

- [ ] **步骤 2：在 `index.html` 末尾、`</body>` 前加（在 app.js 之后）**

```html
<script src="assets/particles.js"></script>
```

- [ ] **步骤 3：写 `assets/particles.js`**

```js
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
```

- [ ] **步骤 4：刷新验证**

- 首页：可见多个浅色 emoji 慢慢飘落，不影响阅读
- 切到其他算子页：粒子 canvas 隐藏，不消耗算力（active=false 后 step 早返）
- 切回首页：粒子继续

- [ ] **步骤 5：Commit**

```bash
git add index.html assets/particles.js
git commit -m "feat(M2): 首页飘落粒子背景"
```

---

## 任务 7：算子 1（抛硬币）骨架 + selfTest 先行

**文件：**
- 创建：`assets/rng.js`
- 修改：`index.html`（rng section 占位 + 引入脚本）
- 修改：`app.js`（无需改，模块自己 register）

- [ ] **步骤 1：先写 selfTest（这是"测试先行"的体现）**

创建 `assets/rng.js`，**先只实现 selfTest 与空 mount/unmount**：

```js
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
```

- [ ] **步骤 2：在 `index.html` `</body>` 前、`particles.js` 之后加**

```html
<script src="assets/rng.js"></script>
```

- [ ] **步骤 3：跑 selfTest 验证它通过**

刷新页面，控制台：

```js
MC.getModule('rng').selfTest();
```

预期：`{pass: true, msg: "[rng] 10000 次抛硬币，正面频率 0.4xxx 或 0.5xxx（应 ∈ ...）"}`。

> 解释：这里 selfTest 测的是 `flipCoin` 这个纯函数的统计正确性 —— 它在 mount/动画之前就独立可测，先确保数学层正确再做视觉层。

- [ ] **步骤 4：跑 selfTest 验证全站聚合**

控制台：

```js
MC.selfTestAll();
```

预期：`console.table` 显示一行 `rng: pass=true`。

- [ ] **步骤 5：Commit**

```bash
git add assets/rng.js index.html
git commit -m "test(M3): 算子 1 selfTest 先行 - flipCoin 统计正确性"
```

---

## 任务 8：算子 1 完整实现 — 抛硬币动画 + 双计分 + 频率曲线

**文件：**
- 修改：`assets/rng.js`（替换 mount/unmount）

- [ ] **步骤 1：替换 `mount` 实现**

把任务 7 的 `mount` 函数替换为：

```js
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
    history: [],        // 最近 N 次：0 或 1
    freqSeries: [],     // 频率历史，画曲线
    coinPhase: 0,       // 翻转动画相位 0..1
    coinResult: 0,      // 当前正在显示的硬币结果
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
    const r = flipCoin();   // 0=正面=A，1=反面=B
    if (r === 0) state.a++;
    else state.b++;
    state.n++;
    state.coinResult = r;
    state.coinPhase = 0;
    state.flipping = true;
    if (state.history.length > 200) state.history.shift();
    state.history.push(r);

    // 频率序列：稀疏存（每 1/100/1000... 倍数存一次，避免内存爆炸）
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
      state.coinPhase += dt / 350; // 350ms 一次翻转
      if (state.coinPhase >= 1) state.coinPhase = 1, state.flipping = false;
    }
    const phase = state.coinPhase;
    const sy = Math.abs(Math.cos(phase * Math.PI * 4));   // 4 次半翻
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

    // 0.5 基准线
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

    // 数据曲线（频率 0..1 映射到 chartH）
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

    // 标题
    ctx.fillStyle = '#A89B91';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('正面频率随抛数变化', W / 2, chartTop - 4);

    // 快抛模式
    if (state.fastDown) {
      flipMany(3); // 每帧抛 3 次（≈ 180/秒，60fps）
    }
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

  // 键盘：空格 = 抛 1 次，R = 重置
  const onKey = (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.code === 'Space') { e.preventDefault(); flipMany(1); }
    else if (e.key === 'r' || e.key === 'R') reset();
  };
  window.addEventListener('keydown', onKey);

  render();
  stopRaf = MC.utils.rafLoop(draw);

  // 把 onKey 句柄挂到 state，unmount 时清
  state._onKey = onKey;
  state._fastBtn = { el: fastBtn, onFastDown, onFastUp };
}
```

- [ ] **步骤 2：替换 `unmount`**

```js
function unmount() {
  if (stopRaf) { stopRaf(); stopRaf = null; }
  // 找到挂在 window 上的事件，需要先 capture 在 mount 中保存
  // 简化：用 cloneNode 方式清掉所有事件 — 但更稳是 mount 中通过 closure 注册到 state
  // 这里依赖 mount 时把 onKey 挂到 root 的 dataset，但更简单的做法：
  // 直接重置 root 内容，DOM 内事件随之消失；window-level 监听单独移除
  // 由于上面 onKey 是闭包作用域，无法在此跨调用访问 — 改进：
  // 将 onKey 暂存到 window._mcRngKeyHandler
  if (window._mcRngKeyHandler) {
    window.removeEventListener('keydown', window._mcRngKeyHandler);
    window._mcRngKeyHandler = null;
  }
  // 清空 root 由 mount 替换 innerHTML 时自动覆盖
}
```

> 注：mount 中需要同步加上一行：`window._mcRngKeyHandler = onKey;`，紧跟在 `window.addEventListener('keydown', onKey);` 之后。

- [ ] **步骤 3：在 mount 中补上键盘句柄保存**

把 mount 内的：

```js
window.addEventListener('keydown', onKey);
```

改为：

```js
if (window._mcRngKeyHandler) window.removeEventListener('keydown', window._mcRngKeyHandler);
window.addEventListener('keydown', onKey);
window._mcRngKeyHandler = onKey;
```

- [ ] **步骤 4：刷新浏览器手工验证**

- [ ] 进入 `#/rng`，看到布局：硬币动画 + 双计分 + 控制按钮 + 频率曲线
- [ ] 点"抛 1 次"：硬币翻转动画播放，A 或 B 加 1，频率显示
- [ ] 点"抛 100 次"：数字快速跳，频率曲线明显波动
- [ ] 按住"快抛"按钮：曲线快速逼近 0.5
- [ ] 按空格：等同抛 1 次
- [ ] 按 R：重置归零
- [ ] 切换到 `#/dist`：rng 的 RAF 停止（DevTools → Performance 录一段 5s 看 raf 没了 — 或简单看 CPU 不再 100%）
- [ ] 切回 `#/rng`：能正常重新初始化

- [ ] **步骤 5：Commit**

```bash
git add assets/rng.js
git commit -m "feat(M3): 算子 1 完整实现 - 硬币翻转动画 + 双计分 + 频率曲线"
```

---

## 任务 9：算子 1 验收

- [ ] **步骤 1：跑 selfTest**

控制台：

```js
MC.getModule('rng').selfTest();
```

预期：`pass: true`，频率 ∈ [0.485, 0.515]。

- [ ] **步骤 2：手工清单（DoD § 检查）**

- [ ] 桌面 Chrome 流畅
- [ ] 桌面 Safari 流畅
- [ ] 手机宽度模拟（DevTools iPhone）布局不破
- [ ] 切走再切回 5 次没内存泄漏（DevTools → Memory 看 JS heap 不持续增长）

- [ ] **步骤 3：无问题则不 commit；有 bug 修完 commit**

---

## 任务 10：算子 2（拍蛋机）骨架 + selfTest 先行

**文件：**
- 创建：`assets/dist.js`
- 修改：`index.html`（引入脚本）

- [ ] **步骤 1：写 `assets/dist.js`，先实现 selfTest 与空 mount**

```js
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

    // 均匀分布：均值约 0.5，方差约 1/12
    let s = 0;
    for (let i = 0; i < N; i++) s += sampleUniform();
    const meanU = s / N;
    const passU = meanU > 0.49 && meanU < 0.51;
    reports.push(`均匀均值=${meanU.toFixed(4)}(±0.01)`);

    // 正态：均值约 0.5
    s = 0;
    for (let i = 0; i < N; i++) s += sampleNormal();
    const meanN = s / N;
    const passN = meanN > 0.49 && meanN < 0.51;
    reports.push(`正态均值=${meanN.toFixed(4)}(±0.01)`);

    // 双峰：均值约 0.5，但靠近 0.3 和 0.7 的桶应该比中间多
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < N; i++) {
      const x = sampleBimodal();
      buckets[Math.min(9, Math.floor(x * 10))]++;
    }
    // bucket[2]+[3]+[6]+[7] > bucket[4]+[5]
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
```

- [ ] **步骤 2：在 `index.html` 加引入**

在 `rng.js` 之后：

```html
<script src="assets/dist.js"></script>
```

- [ ] **步骤 3：跑 selfTest 验证**

控制台：

```js
MC.getModule('dist').selfTest();
```

预期：`pass: true`，三个均值都接近 0.5，双峰区计数 > 中区。

- [ ] **步骤 4：Commit**

```bash
git add assets/dist.js index.html
git commit -m "test(M4): 算子 2 selfTest 先行 - 三种采样函数统计性"
```

---

## 任务 11：算子 2 完整实现 — 拍蛋机 + 直方图

**文件：**
- 修改：`assets/dist.js`

- [ ] **步骤 1：替换 mount**

把任务 10 的 `mount` 替换为：

```js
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
    eggs: [],          // 飞行中的蛋 {x0,y0,x1,y1,t,dur}
    streaming: false,
    machineWobble: 0,  // 切换分布时摇摆相位
  };

  // ===== DOM 引用 =====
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

    // 加入飞行蛋（仅前 50 个时显示动画，多了不渲染避免卡）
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

  // ===== 绘制 =====
  function draw(dt) {
    const W = view.w, H = view.h;
    const dts = dt / 1000;
    ctx.clearRect(0, 0, W, H);

    // 1. 顶部拍蛋机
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

    // 2. 飞行中的蛋
    const dropTop = machineY + 12;
    const histTop = H * 0.55;
    state.eggs.forEach(egg => { egg.t += dts; });
    state.eggs = state.eggs.filter(e => e.t < e.dur);

    state.eggs.forEach(egg => {
      const k = egg.t / egg.dur;
      const cx = egg.x * W;
      const startX = W / 2;
      const x = startX + (cx - startX) * k;
      const y = dropTop + (histTop - dropTop) * (k * k);  // 加速下落
      ctx.fillText('•', x, y);
    });

    // 3. 直方图
    const histH = H - histTop - 24;
    const maxBin = Math.max(1, ...state.bins);
    const barW = W / BIN_COUNT;
    for (let i = 0; i < BIN_COUNT; i++) {
      const h = (state.bins[i] / maxBin) * histH;
      ctx.fillStyle = '#FF8C42';
      ctx.fillRect(i * barW + 1, H - 12 - h, barW - 2, h);
    }
    // 底部 X 轴 0/0.5/1 标注
    ctx.fillStyle = '#A89B91';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';   ctx.fillText('0',   4,           H - 0);
    ctx.textAlign = 'center'; ctx.fillText('0.5', W / 2,       H - 0);
    ctx.textAlign = 'right';  ctx.fillText('1',   W - 4,       H - 0);

    // 4. 持续下蛋
    if (state.streaming) {
      // 每帧最多下 4 颗（≈ 240/秒），保护性能
      dropMany(4);
    }
  }

  // ===== 事件 =====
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
```

- [ ] **步骤 2：刷新手工验证**

- [ ] 进入 `#/dist`，看到拍蛋机 + 控制按钮 + 直方图
- [ ] 点"📏 均匀"：直方图慢慢趋于平的；切到"🔔 钟形"看到中间高两边低；切到"🐫 双峰"两个峰
- [ ] 切换分布时拍蛋机左右抖一下
- [ ] "一直下蛋"按钮可暂停/继续
- [ ] 切走切回不卡

- [ ] **步骤 3：Commit**

```bash
git add assets/dist.js
git commit -m "feat(M4): 算子 2 完整实现 - 拍蛋机三分布 + 直方图"
```

---

## 任务 12：算子 2 验收

- [ ] **步骤 1：跑 selfTest**

```js
MC.getModule('dist').selfTest();
```

预期：`pass: true`。

- [ ] **步骤 2：手工清单**

- [ ] 三种分布的直方图形状直觉上正确（钟形中间高，双峰有两座山，均匀平摊）
- [ ] 100 颗与 10000 颗后形状稳定
- [ ] 离开页面 RAF 停止

---

## 任务 13：算子 3（飞镖）骨架 + selfTest 先行

**文件：**
- 创建：`assets/pi.js`
- 修改：`index.html`（引入脚本）

- [ ] **步骤 1：写 `pi.js` 骨架与 selfTest**

```js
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
```

- [ ] **步骤 2：在 `index.html` 加引入**（dist.js 之后）

```html
<script src="assets/pi.js"></script>
```

- [ ] **步骤 3：跑 selfTest**

```js
MC.getModule('pi').selfTest();
MC.selfTestAll();
```

预期：三个模块全 pass。

- [ ] **步骤 4：Commit**

```bash
git add assets/pi.js index.html
git commit -m "test(M5): 算子 3 selfTest 先行 - throwDart + estimatePi"
```

---

## 任务 14：算子 3 完整实现 — 飞镖 + 收敛曲线

**文件：**
- 修改：`assets/pi.js`

- [ ] **步骤 1：替换 mount**

```js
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

  // 等下一帧再 dpr，让 css aspect-ratio 决定的尺寸先布好
  let stageView, curveView;
  function setupCanvases() {
    stageView = MC.utils.dpr(stageCanvas);
    curveView = MC.utils.dpr(curveCanvas);
  }
  setupCanvases();

  const state = {
    n: 0,
    inside: 0,
    points: [],          // 全部点 {x,y,inside}, 仅最近 N 渲染
    series: [],          // {n, pi}
    streaming: false,
    targetN: null,       // 用于"扔到 1 万"
    flying: [],          // 飞行中的飞镖动画 {x,y,t,dur,inside}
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
    for (let i = 0; i < k; i++) shootOne(animate && i < 5); // 多镖只动画前 5 只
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

  // ===== 绘制：靶子 =====
  function drawStage(dt) {
    const W = stageView.w, H = stageView.h;
    const ctx = stageView.ctx;
    ctx.clearRect(0, 0, W, H);

    const pad = 12;
    const size = Math.min(W, H) - pad * 2;
    const x0 = (W - size) / 2;
    const y0 = (H - size) / 2;

    // 正方形外框
    ctx.fillStyle = '#FFF8EE';
    ctx.fillRect(x0, y0, size, size);
    ctx.strokeStyle = '#3A2E2A';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x0, y0, size, size);
    ctx.setLineDash([]);

    // 内嵌圆
    ctx.beginPath();
    ctx.arc(x0 + size / 2, y0 + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(78,205,196,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#4ECDC4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 已落点
    function toPx(p) {
      return {
        x: x0 + (p.x + 1) * size / 2,
        y: y0 + (1 - p.y) * size / 2,  // y 翻转
      };
    }
    ctx.lineWidth = 1;
    for (const p of state.points) {
      const px = toPx(p);
      ctx.fillStyle = p.inside ? '#4ECDC4' : '#FF6B9D';
      ctx.fillRect(px.x - 1.2, px.y - 1.2, 2.4, 2.4);
    }

    // 飞行动画
    const dts = dt / 1000;
    state.flying.forEach(f => f.t += dts);
    state.flying = state.flying.filter(f => f.t < f.dur);
    for (const f of state.flying) {
      const k = f.t / f.dur;
      const target = toPx(f);
      // 从画布外左上角飞入
      const sx = x0 - 30;
      const sy = y0 - 30;
      const x = sx + (target.x - sx) * k;
      const y = sy + (target.y - sy) * k - Math.sin(k * Math.PI) * 18;
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🥏', x, y);
    }

    // 角标：4×in/n
    ctx.fillStyle = '#3A2E2A';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`4 × ${state.inside}/${state.n} = ${$hat.textContent}`, x0 + 8, y0 + 18);
  }

  // ===== 绘制：收敛曲线 =====
  function drawCurve() {
    const W = curveView.w, H = curveView.h;
    const ctx = curveView.ctx;
    ctx.clearRect(0, 0, W, H);

    const pad = 32;
    const left = pad, right = W - 12;
    const top = 16,  bot = H - pad;
    const cw = right - left, ch = bot - top;

    // 真实 π 基准线（y=π，画布范围 2.4~3.8）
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

    // y 轴刻度：3.0 / 3.5
    ctx.fillStyle = '#A89B91';
    [3.0, 3.5].forEach(v => {
      const y = yToPx(v);
      ctx.fillText(v.toFixed(1), 4, y + 3);
    });

    // 曲线
    if (state.series.length > 1) {
      const maxN = state.series[state.series.length - 1].n;
      const minN = 1;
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

    // x 轴标记
    ctx.fillStyle = '#A89B91';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`镖数 ${state.n}（log）`, right, bot + 14);
  }

  function drawAll(dt) {
    drawStage(dt);
    drawCurve();

    // 流式补射
    if (state.streaming) {
      shootMany(20, false); // 每帧 20 ≈ 1200/秒
      if (state.targetN && state.n >= state.targetN) {
        state.streaming = false;
        state.targetN = null;
        streamBtn.textContent = '扔到护具达 1 万 😎';
      }
    }
  }

  // ===== 事件 =====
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

  // resize 重新对齐 canvas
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
```

- [ ] **步骤 2：刷新手工验证**

- [ ] 进入 `#/pi`，看到正方形+圆 + 收敛曲线两并排
- [ ] 点"扔 1 镖"：飞镖动画从左上飞入靶子，落点为蓝/粉小点
- [ ] 点"扔 100 镖"：曲线明显波动
- [ ] 点"扔到 1 万"：快速达到目标，π 估计稳定在 3.14 附近，曲线收敛
- [ ] 移动端宽度（< 720px）两个 canvas 改为上下叠
- [ ] resize 后 canvas 不变形

- [ ] **步骤 3：Commit**

```bash
git add assets/pi.js
git commit -m "feat(M5): 算子 3 完整实现 - 飞镖动画 + 落点散布 + 收敛曲线"
```

---

## 任务 15：算子 3 验收

- [ ] **步骤 1：跑 selfTest 与全站**

```js
MC.getModule('pi').selfTest();
MC.selfTestAll();   // 期望三个全 pass
```

- [ ] **步骤 2：手工**

- [ ] 1 万镖后 π ∈ [3.10, 3.18]
- [ ] 离开页面 RAF 停止
- [ ] 切回页面状态清零（reset 已发生），无重复事件监听

---

## 任务 16：关于页 + 收尾导航

**文件：**
- 修改：`index.html`（about section）

- [ ] **步骤 1：替换 about section**

```html
<section data-section="about" class="section">
  <div class="card">
    <h2>关于这个网站</h2>
    <p><b>蒙特卡洛奇遇记</b> 是一个面向高中生 / 大一新生的科普小站，
    用三个最经典的"原始算子" —— 抛硬币、拍蛋机、撒飞镖 —— 把蒙特卡洛方法的核心思想讲清楚：
    <b>用大量随机的瞎猜，逼近真实的答案。</b></p>

    <h3>三件套学到了啥</h3>
    <ul>
      <li>🪙 <b>随机数生成</b> → 大数定律：单次摸不准，万次稳。</li>
      <li>🐣 <b>采样分布</b> → 分布形状决定了哪些值容易出现。</li>
      <li>🎯 <b>撒点算 π</b> → 几何概率：落进哪儿的比例 = 面积比。</li>
    </ul>

    <h3>它能延伸到哪里？</h3>
    <p>把这三个积木组合起来，就能解决很多"难以直接计算"的问题：
    估积分、模拟股价、训练 AI、甚至当年制造原子弹时算中子飞行轨迹的曼哈顿计划，用的就是它。</p>

    <h3>技术信息</h3>
    <p>纯 HTML + CSS + 原生 JavaScript，Canvas 2D 画动画，无任何框架与构建工具。
    所有源代码都可阅读，欢迎 fork 与改造。</p>

    <p style="margin-top:24px;">
      <a class="btn" href="#/">回首页</a>
      <a class="btn ghost" href="#/rng">重新看一遍</a>
    </p>
  </div>
</section>
```

- [ ] **步骤 2：刷新验证**

- [ ] `#/about` 显示完整文案
- [ ] 三个算子页底部"上一站/下一站"链接闭环：home ← rng ← dist ← pi → about → home

- [ ] **步骤 3：Commit**

```bash
git add index.html
git commit -m "feat(M6): 关于页内容 + 引导式导航闭环"
```

---

## 任务 17：跨浏览器验证 + README + 收尾

**文件：**
- 修改：`README.md`

- [ ] **步骤 1：手工跨浏览器清单（DoD §13）**

逐项打勾（在每个浏览器跑一遍）：

- [ ] **桌面 Chrome（最新）**
  - [ ] 5 节切换正常
  - [ ] 三个算子动画流畅 60fps
  - [ ] `MC.selfTestAll()` 三项全 pass
  - [ ] 离开页面 RAF 停止（DevTools Performance 录制 5s 看 idle）

- [ ] **桌面 Safari（最新）**
  - [ ] 同上 4 项
  - [ ] 字体回退到 PingFang 不破

- [ ] **iOS Safari（DevTools 模拟 iPhone 14 Pro）**
  - [ ] 三件套卡片单列堆叠
  - [ ] Canvas 不模糊（dpr 修正生效）
  - [ ] 触摸"快抛"按钮按住有效

- [ ] **Android Chrome（DevTools 模拟 Pixel 7）**
  - [ ] 同 iOS

- [ ] **键盘**
  - [ ] 在 rng 页空格 = 抛 1 次
  - [ ] 在 dist 页空格 = 下 1 颗
  - [ ] 在 pi 页空格 = 扔 1 镖
  - [ ] 三页 R 都能重置

- [ ] **首屏大小**
  - [ ] DevTools Network 看 index.html + style.css + 4 个 js + particles.js 总和 < 100 KB（不计字体 CDN）

- [ ] **步骤 2：清理调试 console.log**

```bash
grep -n "console.log" assets/*.js
```

预期：仅 `console.error('[mount]'...)` 与 `[unmount]` 两个错误日志保留；其他 `console.log` 删除（如有）。

- [ ] **步骤 3：替换 `README.md` 全文**

```markdown
# 蒙特卡洛奇遇记 🎲

面向高中生 / 大一新生的蒙特卡洛方法科普网站。
三件套：**随机数生成 / 采样分布 / 撒点算 π**，全部用可爱卡通风的可交互动画讲清楚。

## 在线运行

最简单：双击 `index.html` 即可在浏览器打开。

或起个本地服务（避免某些浏览器对 file:// 的限制）：

```bash
cd monte-carlo-popsci
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080
```

## 路由

- `#/`       — 首页
- `#/rng`    — 算子 1：抛硬币对赌
- `#/dist`   — 算子 2：拍蛋机三种分布
- `#/pi`     — 算子 3：飞镖估算 π
- `#/about`  — 关于

## 数学合理性自检

打开浏览器控制台：

```js
MC.selfTestAll();
```

预期三项全 pass：
- `rng`：1 万次抛硬币正面频率 ∈ [0.485, 0.515]
- `dist`：均匀/正态/双峰三种采样的均值与峰区
- `pi`：1 万镖估计 π ∈ [3.10, 3.18]

## 目录结构

```
monte-carlo-popsci/
├── index.html              单文件 SPA
├── assets/
│   ├── style.css           全局主题
│   ├── app.js              路由 + MC.utils
│   ├── particles.js        首页背景粒子
│   ├── rng.js              算子 1
│   ├── dist.js             算子 2
│   └── pi.js               算子 3
└── docs/superpowers/
    ├── specs/              设计文档
    └── plans/              实现计划
```

## 技术

- HTML5 / CSS3 / 原生 ES2020 JS
- Canvas 2D
- 无构建、无依赖、无框架

## License

MIT
```

- [ ] **步骤 4：Commit**

```bash
git add README.md assets/
git commit -m "chore(M6): 跨浏览器验证 + README 完整化 + 调试日志清理"
```

- [ ] **步骤 5：转入 finishing-branch**

完工。下一步调用 `superpowers-finishing-branch` 决定 merge 到 main 还是开 PR。

---

## 自审

**1. 规格覆盖检查**

| 规格章节 | 任务覆盖 |
|---------|---------|
| §1 项目目标（三件套） | 任务 7-15 |
| §2 受众与基调 | 任务 5,8,11,14（文案 + 视觉） |
| §3.1 算子 1 抛硬币（含 selfTest 阈值） | 任务 7-9 |
| §3.2 算子 2 拍蛋机（含 selfTest 阈值） | 任务 10-12 |
| §3.3 算子 3 飞镖（含 selfTest 阈值） | 任务 13-15 |
| §4 站点结构（5 路由 + 串联） | 任务 1,3,5,16 |
| §5 视觉规范（配色/字体/响应式） | 任务 2 |
| §6 技术架构（无构建 + 模块契约 + MC.utils） | 任务 1,3 |
| §6.3 模块接口 `{id, mount, unmount, selfTest}` | 任务 7,10,13 |
| §7 数据流（state → RAF → 重绘） | 任务 8,11,14 |
| §8 错误处理（noscript / dpr / resize） | 任务 1,3,14 |
| §9.1 selfTest | 任务 7,10,13,15 |
| §9.2 手工清单 | 任务 17 |
| §13 DoD（10 项） | 任务 17（含 selfTest、控制台清洁、双击可开） |

✅ 规格全覆盖。

**2. 占位符扫描**

- 全部 `[]` checkbox 都附了实际命令/代码块 ✓
- 任务 8 步骤 2 提到的 unmount 简化方式与实际选用方案（`window._mcRngKeyHandler`）一致 ✓
- 没有 "TBD/TODO/类似上面/添加适当的"等模糊措辞 ✓

✅ Pass。

**3. 类型/接口一致性**

- `MC.register({id, mount, unmount, selfTest})` 在 app.js 定义，三模块全使用相同签名 ✓
- `MC.utils.dpr(canvas)` 返回 `{ctx, w, h, ratio}`，三模块都按此解构 ✓
- `MC.utils.rafLoop(fn)` 返回 stop 函数，三模块都赋给 `stopRaf` 并在 unmount 调 ✓
- `selfTest()` 返回 `{pass, msg}`，全站聚合 `console.table` 工作 ✓
- `_mcRngKeyHandler / _mcDistKeyHandler / _mcPiKeyHandler` 命名独立不冲突 ✓
- `_mcDistInternals / _mcPiInternals` 内部命名空间，避免污染 ✓

✅ Pass，无歧义。

---

## 计划文档结束

文件保存到 `docs/superpowers/plans/2026-06-04-monte-carlo-popsci-impl.md`。
