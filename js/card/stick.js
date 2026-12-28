// ==================== 火柴人：九種身形和武器 ====================
// 骨架跟立繪角色共用（engine/rig.js 的 joints），所以加速、慣性、衝過頭再彈回來都一樣有。
// 每個角色在自己的檔案裡寫 look：sz 身高倍率、th 粗細、len 武器多長、grip 兩手握多開、head() 頭上的特徵、weapon() 武器、scarf 飄帶
const INK = { hero: ['#eef2ea', '#0b1c26'], foe: ['#141b22', null] };

// 兩頭粗細不一樣的線段
function taper(a, b, ra, rb, col) {
  const X = b[0] - a[0], Y = b[1] - a[1], d = Math.hypot(X, Y) || 1, nx = -Y / d, ny = X / d; c.fillStyle = col; c.beginPath();
  c.moveTo(a[0] + nx * ra, a[1] + ny * ra); c.lineTo(b[0] + nx * rb, b[1] + ny * rb); c.lineTo(b[0] - nx * rb, b[1] - ny * rb); c.lineTo(a[0] - nx * ra, a[1] - ny * ra); c.closePath(); c.fill(); dot(a[0], a[1], ra, col); dot(b[0], b[1], rb, col);
}
const limb = (pts, rs, col, grow = 0) => { for (let i = 0; i < pts.length - 1; i++) taper(pts[i], pts[i + 1], rs[i] + grow, rs[i + 1] + grow, col); };
const at = (p, a, r) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r];

// ---------- 飄帶：一節一節的繩子（位置法），會跟著人甩 ----------
const chain = (n, seg, o = {}) => Object.assign({ n, seg, p: null, w: 3, g: 260, wind: -120, drag: .9 }, o);
function chainTick(q, a, dt) {
  if (dt <= 0) return; if (!q.p || Math.hypot(a[0] - q.p[0][0], a[1] - q.p[0][1]) > 260) { q.p = Array.from({ length: q.n }, (_, i) => [a[0] - i * q.seg * .8, a[1] + i * q.seg * .5, 0, 0]); }
  const P1 = q.p; dt = Math.min(dt, .033); P1[0][0] = a[0]; P1[0][1] = a[1];
  for (let i = 1; i < P1.length; i++) { const p = P1[i], k = Math.exp(-(1 - q.drag) * 60 * dt), wx = q.wind * (1 + .6 * Math.sin(clock * 3.1 + i * .8)), wy = q.g + 90 * Math.sin(clock * 4.3 - i * .9); p[2] = p[2] * k + wx * dt; p[3] = p[3] * k + wy * dt; p[4] = p[0]; p[5] = p[1]; p[0] += p[2] * dt; p[1] += p[3] * dt; }
  for (let m = 0; m < 4; m++) for (let i = 1; i < P1.length; i++) { const p = P1[i - 1], r = P1[i], X = r[0] - p[0], Y = r[1] - p[1], d = Math.hypot(X, Y) || 1, e = (d - q.seg) / d; if (i === 1) { r[0] -= X * e; r[1] -= Y * e; } else { p[0] += X * e * .5; p[1] += Y * e * .5; r[0] -= X * e * .5; r[1] -= Y * e * .5; } }
  P1[0][0] = a[0]; P1[0][1] = a[1]; for (let i = 1; i < P1.length; i++) { const p = P1[i]; p[2] = clamp((p[0] - p[4]) / dt, -900, 900); p[3] = clamp((p[1] - p[5]) / dt, -900, 900); }
}
function drawRibbon(q, col, edge) {                     // 飄帶：根部寬、尾巴尖
  if (!q.p) return; const L = [], R = [], n = q.p.length; for (let i = 0; i < n; i++) { const a = q.p[Math.max(0, i - 1)], b = q.p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = q.w * (1 - .75 * i / (n - 1)) * (i ? 1 : .6), X = -(b[1] - a[1]) / d * w, Y = (b[0] - a[0]) / d * w; L.push([q.p[i][0] + X, q.p[i][1] + Y]); R.unshift([q.p[i][0] - X, q.p[i][1] - Y]); }
  const p = [...L, ...R]; if (edge) { c.strokeStyle = edge; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); p.forEach((m, i) => i ? c.lineTo(...m) : c.moveTo(...m)); c.closePath(); c.stroke(); } shape(p, col);
}

// ---------- 一個演員：身體（彈簧）＋飄帶 ----------
function newActor(ch) { return { ch, B: newBody(), pose: null, J: null, x: 0, y: 0, f: 1, ch1: (ch.look && ch.look.scarf || []).map(s => chain(s.n, s.seg, s)), gk: 1, vis: 1, rope: null, aux: {} }; }
const isStick = ch => !!ch.look;

// 從姿勢算關節。武器長度、兩手握法、身高都在這裡處理
function stickJoints(A, pose, x, y) {
  const L = A.ch.look, j = joints(pose, x, y), dir = [Math.cos(j.b), Math.sin(j.b)]; if (L.grip && A.gk > .02) { const g = [j.fh[0] - dir[0] * L.grip, j.fh[1] - dir[1] * L.grip], X = g[0] - j.sh[0], Y = g[1] - j.sh[1], d = Math.hypot(X, Y), k = d > 37 ? 37 / d : 1; j.bh = [lerp(j.bh[0], j.sh[0] + X * k, A.gk), lerp(j.bh[1], j.sh[1] + Y * k, A.gk)]; }
  j.o = [x, y]; j.tip = [j.fh[0] + dir[0] * L.len, j.fh[1] + dir[1] * L.len]; j.w = q => { const p = turnPt(j, q); return [x + (p[0] - x) * L.sz * (A.f || 1), y + (p[1] - y) * L.sz]; }; j.wf = j.w(j.fh); j.wt = j.w(j.tip); j.wff = j.w(j.ff); j.wb = j.w(j.bh); j.wh = j.w(j.head); return j;
}
function stickTick(A, dt) { const j = A.J, L = A.ch.look; if (!j) return; A.ch1.forEach((q, i) => { const s = L.scarf[i]; chainTick(q, j.w(s.at === 'hip' ? j.hip : s.at === 'head' ? [j.head[0] - 8, j.head[1] - 3] : s.at === 'hand' ? j.bh : [j.sh[0] - 2, j.sh[1] + 2]), dt); }); if (L.tick) L.tick(A, j, dt); }

function drawStick(A) {
  const j = A.J, L = A.ch.look, H = A.ch.foe ? INK.foe : INK.hero, ink = L.ink || H[0], edge = L.edge || H[1] || A.ch.pal.css, t = L.th, G1 = A.ch.foe ? 1.5 : 1.9, k = j.turn ? Math.cos(j.turn) : 1, [x, y] = j.o, foot = Math.max(j.ff[1], j.bf[1]);
  A.ch1.forEach((q, i) => drawRibbon(q, L.scarf[i].col || A.ch.pal.css, edge === A.ch.pal.css ? null : edge));
  if (A.ch.chainBack) A.ch.chainBack(A);
  c.save(); c.translate(x, y); c.scale(L.sz * (A.f || 1), L.sz); c.translate(-x, -y);
  if (j.sq) { c.translate(j.hip[0], foot); c.scale(1 + j.sq, 1 - j.sq); c.translate(-j.hip[0], -foot); }
  if (j.rot || j.turn) { c.translate(j.hip[0], j.hip[1]); c.rotate(j.rot); c.scale(Math.abs(k) < .35 ? .35 * (k < 0 ? -1 : 1) : k, 1); c.translate(-j.hip[0], -j.hip[1]); }
  const leg = (f, dx) => { const h = [j.hip[0] + dx, j.hip[1]], d = Math.hypot(f[0] - h[0], f[1] - h[1]), kn = bend(h, f, Math.max(28.6, d / 2 + .1), 1), sl = Math.atan2(f[1] - kn[1], f[0] - kn[0]) - 1.35; return [h, kn, f, at(f, clamp(sl, -.9, .5), 7)]; };
  const arm = h => { const s = [j.sh[0], j.sh[1] + 3], d = Math.hypot(h[0] - s[0], h[1] - s[1]); return [s, bend(s, h, Math.max(19.2, d / 2 + .1), -1), h]; };
  const LB = leg(j.bf, -2), LF = leg(j.ff, 2), AB = arm(j.bh), AF = arm(j.fh), R = [5 * t, 3.9 * t, 3 * t, 2.2 * t], Ra = [3.9 * t, 3.2 * t, 2.7 * t], mid = [lerp(j.hip[0], j.sh[0], .5) - Math.cos(j.lean) * -1.5, lerp(j.hip[1], j.sh[1], .5)], T = [[j.hip[0], j.hip[1] + 1], mid, [j.sh[0], j.sh[1] + 1]], Rt = [5.4 * t, 4.8 * t, 6.4 * t], head = j.head, ha = j.lean * .32 + (j.headK || 0), hr = 10.4 * (L.hr || 1);
  const back = L.back ? L.back : null, shade = A.ch.foe ? '#0c1116' : '#c3cfcd';
  if (back) back(A, j, 0);
  for (const g of [G1, 0]) { limb(AB, Ra, g ? edge : shade, g); limb(LB, R, g ? edge : shade, g); }
  if (L.weaponB) L.weaponB(A, j);
  for (const g of [G1, 0]) limb(LF, R, g ? edge : ink, g);
  for (const g of [G1, 0]) limb(T, Rt, g ? edge : ink, g);
  if (L.robe) L.robe(A, j, LF, LB, ink, edge);
  c.save(); c.translate(head[0], head[1]); c.rotate(ha); if (L.hood) L.hood(A, edge, ink); dot(0, 0, hr + G1, edge); dot(0, 0, hr, ink); if (L.head) L.head(A, edge, ink); c.restore();
  if (L.weapon) { c.save(); c.translate(j.fh[0], j.fh[1]); c.rotate(j.b); L.weapon(A, j, edge); c.restore(); }
  for (const g of [G1, 0]) limb(AF, Ra, g ? edge : ink, g);
  if (L.over) L.over(A, j, edge);
  c.restore();
}

// ---------- 武器零件 ----------
const ST = ['#dfe8ee', '#8fa1ad', '#5b6a76'], WD = ['#8a5a38', '#5a3822'];
const pole = (x0, x1, w, col = WD) => { shape([[x0, -w - 1], [x1, -w - 1], [x1, w + 1], [x0, w + 1]], '#0b1c26'); shape([[x0, -w], [x1, -w], [x1, w], [x0, w]], col[0]); shape([[x0, 0], [x1, 0], [x1, w], [x0, w]], col[1]); };
const edgePoly = (p, col, w = 1.4) => { c.strokeStyle = '#0b1c26'; c.lineWidth = w * 2; c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke(); shape(p, col); };

// 畫人用的小畫布：引擎原本是 280×250。火柴人的武器比較長，要用大一點的才不會被切掉，所以準備三種大小
const BUF = [[280, 250, 150, 200], [430, 350, 205, 270], [560, 420, 270, 320]].map(([w, h, x, y]) => { const a = mk(), b = mk(); return { w, h, x, y, a, b, ac: a.getContext('2d'), bc: b.getContext('2d') }; });
let SPK = 1, SPB = null;                                // SPK：在格子上人比較小，解析度可以低一點　SPB：用哪一種大小，null 就看現在是誰在演
sprite = function (draw, x, y, glow, white, only, tone) {
  const B = BUF[SPB == null ? CUR && isStick(CUR) ? 1 : 0 : SPB], s = Math.min(S * px * Math.max(1, cam.z * .9) * SPK, 2600 / B.w), W = Math.ceil(B.w * s), H = Math.ceil(B.h * s), hc = B.ac, mc = B.bc; if (B.a.width !== W || B.a.height !== H) { B.a.width = B.b.width = W; B.a.height = B.b.height = H; }
  hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, W, H); hc.setTransform(s, 0, 0, s, (B.x - x) * s, (B.y - y) * s); const keep = c; c = hc; draw(); c = keep;
  mc.setTransform(1, 0, 0, 1, 0, 0); mc.globalCompositeOperation = 'source-over'; mc.clearRect(0, 0, W, H); mc.drawImage(B.a, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = tone ? tone : only ? css(el.main) : white ? css(el.core) : css(el.main.map(v => .35 + v * .65)); mc.fillRect(0, 0, W, H);
  if (!only && !white) { mc.globalCompositeOperation = 'destination-out'; mc.drawImage(B.a, (x < lp[0] ? -1.8 : 1.8) * s, 1.1 * s); }
  if (!only) c.drawImage(B.a, x - B.x, y - B.y, B.w, B.h);
  const ga = c.globalAlpha; c.globalAlpha = only || (white ? .5 : Math.min(1, .28 + glow)); if (!only) c.globalCompositeOperation = 'lighter'; c.drawImage(B.b, x - B.x, y - B.y, B.w, B.h); c.globalAlpha = ga; c.globalCompositeOperation = 'source-over';
};
const spr = (ch, ...a) => { const k = SPB; SPB = isStick(ch) ? ch.foe ? 2 : 1 : 0; sprite(...a); SPB = k; };
