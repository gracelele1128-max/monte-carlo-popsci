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

 Grace Le
