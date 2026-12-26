// ==================== 骨架：所有角色和 Boss 共用 ====================
// ===== 姿勢：hip 腰、lean 前傾、ff/bf 前後腳、fh/bh 前後手、b 劍的角度 =====
const P = {
  idle:  { hip:[0,-56],  lean:.02, ff:[7,0],   bf:[-8,0],   fh:[1,29],   bh:[7,25],  b:.36 },
  wind:  { hip:[-8,-47], lean:-.22,ff:[16,0],  bf:[-24,0],  fh:[-16,-24],bh:[22,4],  b:-2.7 },
  strike:{ hip:[18,-41], lean:.45, ff:[46,0],  bf:[-26,0],  fh:[30,14],  bh:[-24,10],b:.6 },
  low:   { hip:[4,-38],  lean:.3,  ff:[30,0],  bf:[-26,0],  fh:[-18,26], bh:[22,6],  b:2.5 },
  rise:  { hip:[14,-52], lean:-.12,ff:[34,0],  bf:[-18,0],  fh:[22,-30], bh:[-22,14],b:-1.1 },
  call:  { hip:[0,-53],  lean:-.06,ff:[14,0],  bf:[-18,0],  fh:[-14,26], bh:[22,-28],b:2.3 },
  point: { hip:[10,-47], lean:.22, ff:[34,0],  bf:[-24,0],  fh:[-20,18], bh:[36,-2], b:2.6 },
  guard: { hip:[-5,-45], lean:.05, ff:[20,0],  bf:[-24,0],  fh:[24,4],   bh:[20,14], b:-1.75 },
  draw:  { hip:[-8,-44], lean:.1, ff:[22,0], bf:[-26,0], fh:[-20,8], bh:[26,2], b:.12 },
  thrust:{ hip:[24,-40], lean:.55, ff:[52,0], bf:[-30,0], fh:[37,2], bh:[-30,6], b:.04 },
  over:  { hip:[2,-50], lean:-.24, ff:[18,-12], bf:[-16,-4], fh:[-24,-27], bh:[24,-6], b:-2.45 },
  coil:  { hip:[-10,-31], lean:.62, ff:[26,0], bf:[-34,0], fh:[-30,4], bh:[24,18], b:3.05 },
  crouch:{ hip:[-6,-34], lean:.75, ff:[22,0],  bf:[-30,0],  fh:[-22,10], bh:[18,16], b:2.95 },
  dash:  { hip:[10,-39], lean:1,   ff:[28,-8], bf:[-40,-12],fh:[26,6],   bh:[-28,2], b:.05 },
  sheath:{ hip:[2,-45],  lean:.12, ff:[26,0],  bf:[-24,0],  fh:[4,22],   bh:[-10,24],b:2.75 },
  raise: { hip:[0,-54],  lean:-.05,ff:[15,0],  bf:[-17,0],  fh:[34,-13], bh:[-16,16],b:-1.42 },
  air:   { hip:[0,-52],  lean:-.1, ff:[14,-14],bf:[-14,-2], fh:[-25,-26],bh:[27,-2], b:-2.0 },
  slam:  { hip:[0,-50],  lean:.5,  ff:[12,-16],bf:[-22,-8], fh:[30,16],  bh:[-28,-8],b:.9 },
  // 收勢和預備：斬完刀會繼續帶著身體走，下一刀從這裡再出發
  follow:{ hip:[24,-37], lean:.72, ff:[50,0],  bf:[-30,-3], fh:[-2,37],  bh:[-32,-6], b:1.95 },
  riseF: { hip:[12,-58], lean:-.3, ff:[34,0],  bf:[-14,-5], fh:[-6,-37], bh:[-28,18], b:-2.35 },
  twist: { hip:[-14,-40],lean:.2,  ff:[18,0],  bf:[-32,0],  fh:[-34,10], bh:[28,-6],  b:3.0 },
  cross: { hip:[18,-42], lean:.34, ff:[46,0],  bf:[-28,0],  fh:[35,2],   bh:[-32,2],  b:.02 },
  crossF:{ hip:[22,-44], lean:.18, ff:[46,0],  bf:[-24,-4], fh:[12,-34], bh:[-34,10], b:-1.9 },
  land:  { hip:[4,-25],  lean:.95, ff:[34,0],  bf:[-38,0],  fh:[-26,-8], bh:[26,34],  b:3.45 },
  skid:  { hip:[-10,-33],lean:-.2, ff:[36,0],  bf:[-22,0],  fh:[30,20],  bh:[-30,-14],b:.35 },
  noto:  { hip:[4,-40],  lean:.4,  ff:[32,0],  bf:[-30,0],  fh:[4,25],   bh:[-11,23], b:2.7 },
  flick: { hip:[6,-49],  lean:.08, ff:[26,0],  bf:[-24,0],  fh:[33,14],  bh:[-22,18], b:.95 },
  high:  { hip:[-4,-60], lean:-.34,ff:[16,0],  bf:[-20,-4], fh:[-14,-35],bh:[24,-20], b:-2.2 },
  ball:  { hip:[0,-42],  lean:.95, ff:[17,-26],bf:[2,-20],  fh:[-20,12], bh:[22,10],  b:2.9 },
  spike: { hip:[0,-50],  lean:.3,  ff:[6,-22], bf:[-20,-14],fh:[24,28],  bh:[10,30],  b:1.42 },
  // Boss 用的
  hover: { hip:[0,-54],  lean:.1,  ff:[9,-15], bf:[-13,-3], fh:[-16,33], bh:[20,26],  b:.75 },
  curl:  { hip:[-3,-47], lean:.5,  ff:[13,-20],bf:[-8,-10], fh:[14,22],  bh:[18,14],  b:2.2 },
  burst: { hip:[4,-55],  lean:-.42,ff:[20,-8], bf:[-18,0],  fh:[-33,-14],bh:[35,-12], b:-2.7 },
  castU: { hip:[2,-56],  lean:-.2, ff:[20,0],  bf:[-20,0],  fh:[-24,24], bh:[24,-31], b:2.5 },
  castD: { hip:[8,-44],  lean:.44, ff:[32,0],  bf:[-24,0],  fh:[-28,12], bh:[33,20],  b:2.8 },
  castF: { hip:[14,-47], lean:.32, ff:[38,0],  bf:[-24,0],  fh:[-28,16], bh:[39,-3],  b:2.8 },
  iaiset:{ hip:[-8,-34], lean:.56, ff:[32,0],  bf:[-34,0],  fh:[6,22],   bh:[-10,24], b:2.85 },
  tumble:{ hip:[0,-46],  lean:-.8, ff:[28,-22],bf:[10,-2],  fh:[-4,-36], bh:[-26,-22],b:-2.2 },
  bidle: { hip: [0, -57], lean: .01, ff: [9, 0],  bf: [-8, 0],  fh: [-10, 37], bh: [11, 35],  b: .46 },
  hurt:  { hip: [-9, -50], lean: -.36, ff: [18, 0], bf: [-24, 0], fh: [-22, 18], bh: [24, -14], b: 1.1 },
  fly:   { hip: [0, -50], lean: -.95, ff: [30, -26], bf: [14, -10], fh: [24, -26], bh: [2, -36], b: -1.9 },
  kneel: { hip: [-4, -30], lean: .26, ff: [22, 0], bf: [-28, 0], fh: [24, 6], bh: [16, 24], b: 1.42 },
  up:    { hip: [-4, -46], lean: -.08, ff: [22, 0], bf: [-24, 0], fh: [18, -32], bh: [36, -22], b: -.12 },
  press: { hip: [16, -44], lean: .42, ff: [42, 0], bf: [-28, 0], fh: [33, -8], bh: [30, 4], b: -.95 },
  drag:  { hip: [-8, -36], lean: .6, ff: [30, 0], bf: [-34, 0], fh: [-32, 16], bh: [26, 10], b: 2.72 },
  // 遊戲中
  leap: { hip: [0, -52], lean: .16, ff: [17, -20], bf: [-17, -4], fh: [-20, 20], bh: [20, -8], b: 2.75 },
  drop: { hip: [0, -52], lean: .04, ff: [13, -6],  bf: [-17, -16], fh: [-24, -4], bh: [24, -14], b: 3.5 },
  apex: { hip: [0, -49], lean: .26, ff: [17, -29], bf: [-7, -21], fh: [-25, 8], bh: [25, 0], b: 2.95 },      // 跳到最高點：收腿
  reach: { hip: [0, -56], lean: -.06, ff: [11, -1], bf: [-15, -9], fh: [-20, -22], bh: [27, -23], b: 3.65 },    // 快落地：腿往下伸
  tuck: { hip: [0, -46], lean: .6, ff: [15, -24], bf: [-3, -20], fh: [-14, 18], bh: [18, 12], b: 2.8 },
};
const mixPose = (a, b, t) => { const v = k => [lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t)]; return { hip: v('hip'), ff: v('ff'), bf: v('bf'), fh: v('fh'), bh: v('bh'), lean: lerp(a.lean, b.lean, t), b: lerp(a.b, b.b, t) }; };
function bend(a, b, l, dir) { const X = b[0] - a[0], Y = b[1] - a[1], d = Math.max(1, Math.hypot(X, Y)), h = Math.sqrt(Math.max(0, l * l - d * d / 4)); return [(a[0] + b[0]) / 2 + Y / d * h * dir, (a[1] + b[1]) / 2 - X / d * h * dir]; }
function joints(p, x, y) {
  const hip = [x + p.hip[0], y + p.hip[1]], sh = [hip[0] + Math.sin(p.lean) * 31, hip[1] - Math.cos(p.lean) * 31];
  const lim = v => { const d = Math.hypot(...v), f = d > 37 ? 37 / d : 1; return [sh[0] + v[0] * f, sh[1] + v[1] * f]; };
  const fh = lim(p.fh), tip = [fh[0] + Math.cos(p.b) * 66, fh[1] + Math.sin(p.b) * 66];
  const j = { hip, sh, fh, bh: lim(p.bh), rot: p.rot || 0, turn: p.turn || 0, headK: p.head || 0, sq: p.sq || 0, ff: [x + p.ff[0], y + p.ff[1] - 4], bf: [x + p.bf[0], y + p.bf[1] - 4], tip, b: p.b, lean: p.lean, head: [sh[0] + Math.sin(p.lean) * 11 + 2, sh[1] - Math.cos(p.lean * .5) * 15] };
  j.wf = turnPt(j, fh); j.wt = turnPt(j, tip); j.wff = turnPt(j, j.ff); return j;      // wf、wt、wff：翻滾之後，手、刀尖、前腳真正在哪裡
}

// ---------- 把一張立繪切成零件，綁在骨架上 ----------
// 每個零件都貼在一條會彎的帶子上：骨頭怎麼彎，圖就怎麼彎，所以膝蓋、手肘不會斷開
// 大家共用同一套程式，只有「圖、長度、哪些東西會飄」不一樣（寫在各自的 model.js）。K = 現在正在畫誰
let K = null;                                        // K.unit：圖上 1 像素 = 場景裡多大
const fc = mk(), fg = fc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); let foxU, foxB;
function foxInit() {                                 // 兩個角色共用一個繪圖程式
  const g = fg, sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec2 a;layout(location=1) in vec2 b;layout(location=2) in float t;layout(location=3) in vec4 r;uniform vec4 m;uniform vec2 o,z;out vec2 u;out float d;flat out vec4 q;
void main(){vec2 v=(a.x*m.xy+a.y*m.zw+o)/z*2.-1.;gl_Position=vec4(v.x,-v.y,0,1);u=b;d=t;q=r;}`));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `#version 300 es
precision highp float;in vec2 u;in float d;flat in vec4 q;out vec4 c;uniform sampler2D s;uniform vec2 k;
void main(){if(u.x<q.x||u.y<q.y||u.x>q.z||u.y>q.w)discard;c=texture(s,u*k);c.rgb*=mix(vec3(.74,.67,.76),vec3(1),d);}`));
  g.linkProgram(p); g.useProgram(p); foxU = n => g.getUniformLocation(p, n); foxB = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, foxB); [[2, 0], [2, 8], [1, 16], [4, 20]].forEach(([n, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 36, o); });
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
}
const ACTORS = [];
function loadActor(a, src) {
  a.img = new Image(); a.img.onload = () => { if (!foxU) foxInit(); const g = fg; a.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, a.tex); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, a.img); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); a.ready = true; }; a.img.src = src; a.at = {}; a.cache = {}; ACTORS.push(a); return a;
}
let mesh = [];
const vert = (P, p, x, y, t) => { const [ax, ay, sx, sy, w, h] = P; mesh.push(x, y, p[0] - sx + ax, p[1] - sy + ay, t, ax + 1, ay + 1, ax + w - 1, ay + h - 1); };
const frameOf = (piv, pos, a, k = K.unit) => { const C = Math.cos(a) * k, Z = Math.sin(a) * k; return p => { const X = p[0] - piv[0], Y = p[1] - piv[1]; return [pos[0] + X * C - Y * Z, pos[1] + X * Z + Y * C]; }; };
function rigid(name, F, t = 1) { const P = K.meta.p[name], [, , x, y, w, h] = P, q = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]; for (const i of [0, 1, 2, 2, 1, 3]) { const d = F(q[i]); vert(P, q[i], d[0], d[1], t); } }
const N = 7;                                         // 每一段切成 7 小片
function samples(c, smooth) { const o = []; for (let i = 0; i < c.length - 1; i++) for (let k = 0; k < N; k++) o.push([lerp(c[i][0], c[i + 1][0], k / N), lerp(c[i][1], c[i + 1][1], k / N)]); o.push(c[c.length - 1]); for (let s = 0; s < smooth; s++) { const q = o.map(p => p); for (let i = 1; i < o.length - 1; i++) o[i] = [(q[i - 1][0] + q[i][0] * 2 + q[i + 1][0]) / 4, (q[i - 1][1] + q[i][1] * 2 + q[i + 1][1]) / 4]; } return o; }
const normals = o => o.map((_, i) => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], X = b[0] - a[0], Y = b[1] - a[1], d = Math.hypot(X, Y) || 1; return [Y / d, -X / d]; });
function strip(name, src, wl, wr, dst, t = 1, sm = 5) {
  const P = K.meta.p[name], S = K.cache[name] || (K.cache[name] = (() => { const o = samples(src, sm); return [o, normals(o)]; })()), D = samples(dst, sm), M = normals(D), R = [-wl, 0, wr];
  const v = (i, j) => { const w = R[j]; vert(P, [S[0][i][0] + S[1][i][0] * w, S[0][i][1] + S[1][i][1] * w], D[i][0] + M[i][0] * w * K.unit, D[i][1] + M[i][1] * w * K.unit, t); };
  for (let i = 0; i < D.length - 1; i++) for (let j = 0; j < 2; j++) { v(i, j); v(i + 1, j); v(i, j + 1); v(i, j + 1); v(i + 1, j); v(i + 1, j + 1); }
}
// 會飄的零件：一節一節像彈簧，跟著前一節轉，再受到風和移動的影響
const spring = (unit) => (name, src, wl, wr, k, c, wind, wave, limit) => ({ name, src, wl, wr, k, c, wind, wave, limit, f: src.slice(1).map(() => 0), v: src.slice(1).map(() => 0), seg: src.slice(1).map((p, i) => [Math.atan2(p[1] - src[i][1], p[0] - src[i][0]), Math.hypot(p[0] - src[i][0], p[1] - src[i][1]) * unit]) });
function chainPts(s, base) { const o = [base]; s.seg.forEach(([a, l], i) => { const p = o[i], q = a + s.f[i]; o.push([p[0] + Math.cos(q) * l, p[1] + Math.sin(q) * l]); }); return o; }
const thigh = (h, f) => { const k = bend(h, f, 28.5, 1); return Math.atan2(k[0] - h[0], k[1] - h[1]); };
let softG = 0;                                       // 倒掛時頭髮要往水面垂
function softTick(a, dt, at) {                       // 一節一節的彈簧：往前衝，頭髮和披風就往後飄
  for (const n in a.soft) { const s = a.soft[n], [p, base] = at[n], q = a.at[n] || p, V = [clamp((p[0] - q[0]) / dt, -700, 700), clamp((p[1] - q[1]) / dt, -500, 500)]; a.at[n] = p; const F = [-V[0] - 26, -V[1] + softG];
    s.f.forEach((_, i) => { const up = i ? s.f[i - 1] : base, d = s.seg[i][0] + s.f[i], tq = (Math.cos(d) * F[1] - Math.sin(d) * F[0]) * s.wind * (i + 1) * .6; s.v[i] += (s.k * (up - s.f[i]) + tq + Math.sin(clock * 2.3 - i * .7) * s.wave) * dt; s.v[i] *= Math.exp(-s.c * dt); s.f[i] += s.v[i] * dt; s.f[i] = clamp(s.f[i], up - s.limit, up + s.limit); }); }
}
const along = (a, b, l) => { const X = b[0] - a[0], Y = b[1] - a[1], d = Math.hypot(X, Y) || 1; return [b[0] + X / d * l, b[1] + Y / d * l]; };
function legs(h, f, t) { const d = Math.hypot(f[0] - h[0], f[1] - h[1]), k = bend(h, f, Math.max(28.6, d / 2 + .1), 1), top = along(k, h, 3); strip('leg', K.leg, ...K.legW, [top, k, f, along(k, f, 6)], t, 4); }
function arms(s, h, t) { const d = Math.hypot(h[0] - s[0], h[1] - s[1]), e = bend(s, h, Math.max(K.armL, d / 2 + .1), -1); strip('arm', K.arm, ...K.armW, [s, e, h, along(e, h, 4.6)], t, 4); return e; }
const soft = (n, b, t) => { const s = K.soft[n]; strip(n, s.src, s.wl, s.wr, chainPts(s, b), t, 5); };
function flush() {                                    // 把這一格算好的三角形一次畫出來
  const g = fg, T = c.getTransform(), W = c.canvas.width, H = c.canvas.height; if (fc.width !== W || fc.height !== H) { fc.width = W; fc.height = H; }
  g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bindTexture(g.TEXTURE_2D, K.tex); g.uniform2f(foxU('k'), 1 / K.meta.w, 1 / K.meta.h); g.uniform4f(foxU('m'), T.a, T.b, T.c, T.d); g.uniform2f(foxU('o'), T.e, T.f); g.uniform2f(foxU('z'), W, H); g.bufferData(g.ARRAY_BUFFER, new Float32Array(mesh), g.DYNAMIC_DRAW); g.drawArrays(g.TRIANGLES, 0, mesh.length / 9);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fc, 0, 0); c.restore();
}
// 先畫到小畫布，再加上邊緣光（輪廓被特效照亮）
function sprite(draw, x, y, glow, white, only, tone) {
  const s = S * px * 1.25, W = Math.ceil(280 * s), H = Math.ceil(250 * s); if (hC.width !== W || hC.height !== H) { hC.width = mC.width = W; hC.height = mC.height = H; }
  hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, W, H); hc.setTransform(s, 0, 0, s, (150 - x) * s, (200 - y) * s); const keep = c; c = hc; draw(); c = keep;
  mc.setTransform(1, 0, 0, 1, 0, 0); mc.globalCompositeOperation = 'source-over'; mc.clearRect(0, 0, W, H); mc.drawImage(hC, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = tone ? tone : only ? css(el.main) : white ? css(el.core) : css(el.main.map(v => .35 + v * .65)); mc.fillRect(0, 0, W, H);
  if (!only && !white) { mc.globalCompositeOperation = 'destination-out'; mc.drawImage(hC, (x < lp[0] ? -1.8 : 1.8) * s, 1.1 * s); }
  if (!only) c.drawImage(hC, x - 150, y - 200, 280, 250);
  c.globalAlpha = only || (white ? .5 : Math.min(1, .28 + glow)); if (!only) c.globalCompositeOperation = 'lighter'; c.drawImage(mC, x - 150, y - 200, 280, 250); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
