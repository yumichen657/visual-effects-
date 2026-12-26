// ==================== 核心：畫布、共用小工具、粒子 ====================
const ELEMENTS = [      // 主角的三種屬性：main 主色、core 最亮處、deep 暗部（紅,綠,藍，0~1）
  { name: '霜', css: '#59c4ff', main: [.2,.66,1],   core: [.86,.97,1], deep: [.1,.16,.85] },
  { name: '炎', css: '#ff8a4a', main: [1,.36,.07],  core: [1,.88,.55], deep: [.8,.04,.1] },
  { name: '雷', css: '#c39bff', main: [.62,.32,1],  core: [.96,.9,1],  deep: [.28,.06,.9] },
];

const $ = id => document.getElementById(id), stage = $('stage'), glc = $('gl'), uic = $('ui'), u = uic.getContext('2d');
const mk = () => document.createElement('canvas'), baseC = mk(), fxC = mk(), bgC = mk(), hC = mk(), mC = mk();
const base = baseC.getContext('2d', { alpha: false }), fx = fxC.getContext('2d'), hc = hC.getContext('2d'), mc = mC.getContext('2d');
let c = base;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const css = (v, a = 1) => `rgba(${v.map(x => Math.round(x * 255)).join()},${a})`;
const H1 = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };      // 固定的亂數：同一個 n 永遠一樣
let S = 1, vw = 360, vh = 400, gy = 300, hx = 80, ex = 250, px = 1, quality = 2;                       // gy：湖面高度；hx、ex：演出時主角和 Boss 站的位置
let ei = 1, el = ELEMENTS[1], move = null, mt = 0, fired = {}, clock = 0;                               // move：正在演的招式；mt：演到第幾秒
let parts = [], quads = [], waves = [];                                                                 // 粒子、公式特效、空氣震波
let shake = 0, stop = 0, dim = 0, mono = 0, flash = 0, ca = 0, bars = 0, sx = 0, sy = 0, amb = 0;
const cam = { x: 180, y: 200, z: 1 };

// ---------- 特效工具 ----------
let palNow = null; const withPal = (pal, f) => { const k = palNow; palNow = pal; f(); palNow = k; };       // 在這個函式裡噴出來的粒子都用 pal 的顏色
const Q = o => { const q = Object.assign({ x: 0, y: 0, w: 50, h: 50, rot: 0, life: .4, age: 0, a: 1, sd: rand(0, 50), ax: [1, 0, 0, 0] }, o); quads.push(q); return q; };
const add = o => parts.push(Object.assign({ pal: palNow, age: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 2, life: .5, col: el.main }, o));
const wave = (x, y, s, sp = 1, age = 0) => { if (waves.length > 3) waves.shift(); waves.push({ x, y, s: calm ? 0 : s, sp, age }); };      // age：從多大的圈開始擴散（0 會在中心留下一個小圓）
const quake = v => { if (!calm) shake = Math.max(shake, v * SHAKE); };
const once = (id, t, f) => { if (mt >= t && !fired[id]) { fired[id] = 1; f(); } };
const shape = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
const line = (p, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const snapCam = (x, y, z) => { cam.x = x; cam.y = y; cam.z = z; };
let kick = [0, 0]; const punch = (x, y) => { if (!calm) kick = [x, y]; };        // 鏡頭往出刀方向頓一下，不是亂晃
