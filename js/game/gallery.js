// ==================== 立繪鑒賞 ====================
// 立繪是原圖去背，沒有重畫。頭髮、尾巴、衣襬會輕輕飄：把圖貼在一張網格上，只讓 sway 裡寫的地方動
// 加新角色：把去背的圖放進 assets，再照下面的格式加一筆（座標都是圖上的像素）
//   head：臉在哪裡　top、foot：頭頂和腳底的高度　cx：身體中間　blade：刀柄、護手、刀尖（刀會閃光，而且固定不晃）
//   sway：[根部, 尾端, 半寬, 晃幾像素, 快慢, 錯開]，離根部越遠晃越多
const GALLERY = [
  { name: '狐耳劍士', role: '主角', src: 'assets/fox/full.webp', w: 864, h: 1152, top: 52, foot: 1106, cx: 430, head: [452, 208], blade: [[250, 592], [430, 676], [822, 806]], red: 0, sway: [
    [[335, 590], [110, 850], 135, 11, 1.1, 0], [[345, 225], [248, 525], 88, 8, 1.35, .6], [[347, 178], [295, 285], 46, 5, 1.8, 1.4], [[462, 262], [468, 316], 20, 2.2, 1.6, 2], [[345, 690], [346, 828], 62, 6, 1.25, 1], [[492, 690], [498, 810], 32, 5, 1.3, 2.4], [[522, 470], [524, 568], 26, 4, 1.7, .3], [[262, 612], [262, 732], 30, 5, 1.9, 0]] },
  { name: BOSS_NAME, role: 'Boss', src: 'assets/crimson/full.webp', w: 864, h: 1152, top: 74, foot: 1118, cx: 420, head: [455, 172], blade: [[221, 540], [388, 658], [792, 843]], red: 1, sway: [
    [[352, 140], [212, 245], 42, 9, 1.7, 0], [[352, 172], [256, 288], 30, 7, 1.9, 1.2], [[372, 205], [205, 480], 95, 9, 1.3, .5], [[446, 250], [452, 350], 20, 2.4, 1.5, 2], [[486, 220], [494, 318], 20, 2.4, 1.5, 1], [[305, 520], [165, 690], 78, 8, 1.4, 1], [[335, 670], [215, 1000], 150, 12, 1.05, .4], [[515, 690], [558, 975], 62, 9, 1.15, 2], [[528, 480], [574, 716], 30, 7, 1.5, .2], [[562, 520], [598, 632], 22, 6, 1.9, 1], [[226, 560], [222, 702], 26, 5, 1.8, 0]] },
];
const ART = { i: 0, cam: [0, 0, 1], view: 'half', t: 0, still: false, glint: 2, ptr: new Map(), ui: true, moved: 0, tap: 0 };
const artNow = () => GALLERY[ART.i], artU = g => 250 / (g.foot - g.top), artX = () => vw / 2 + 24, artAt = (g, p) => [artX() + (p[0] - g.cx) * artU(g), gy + (p[1] - g.foot) * artU(g)];      // 圖上的一點 → 場景裡的位置（身高 250，站在湖面上）
const toLine = (x, y, [a, b]) => { const X = b[0] - a[0], Y = b[1] - a[1], s = clamp(((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y), 0, 1); return Math.hypot(x - a[0] - X * s, y - a[1] - Y * s); };
function artMesh(g) {                                  // 先算好每個格點會被哪些 sway 帶動，之後每一格只要套上角度
  const nx = 48, ny = 64, V = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i / nx * g.w, y = j / ny * g.h, W = [], [p, q, r] = g.blade, hard = ss(20, 62, Math.min(toLine(x, y, [p, q]), toLine(x, y, [q, r]))); for (const [a, b, wd, amp, f, ph] of g.sway) { const X = b[0] - a[0], Y = b[1] - a[1], L = Math.hypot(X, Y), s = ((x - a[0]) * X + (y - a[1]) * Y) / L / L, d = Math.abs((x - a[0]) * Y - (y - a[1]) * X) / L, k = clamp(s, 0, 1.15) ** 2 * (1 - ss(wd * .55, wd * 1.15, d)) * (1 - ss(1.1, 1.5, s)) * amp * hard; if (k > .02) W.push([k * -Y / L, k * X / L, f, ph - s * 1.9]); } V.push([x, y, W, 1 - ss(g.top + (g.foot - g.top) * .3, g.top + (g.foot - g.top) * .56, y)]); }
  const D = document.createElement('canvas'), k = 6, d = (D.width = nx * k, D.height = ny * k, D.getContext('2d', { willReadFrequently: true })); d.drawImage(g.actor.img, 0, 0, nx * k, ny * k); const A = d.getImageData(0, 0, nx * k, ny * k).data, cells = [];      // 全透明的格子不用畫
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let on = 0; for (let y = 0; y < k && !on; y++) for (let x = 0; x < k; x++) if (A[((j * k + y) * nx * k + i * k + x) * 4 + 3] > 2) { on = 1; break; } if (on) cells.push(j * (nx + 1) + i); }
  return { nx, cells, V };
}
function drawArtShow(alpha = 1) {
  const g = artNow(); if (!g.actor || !g.actor.ready) return; const M = g.mesh || (g.mesh = artMesh(g)), U1 = artU(g), t = clock, on1 = ART.still ? 0 : 1, br = Math.sin(t * 1.5) * 1.7 * on1; K = g.actor; mesh = [];
  const P1 = M.V.map(([x, y, W, up]) => { let X = x, Y = y - up * br; if (on1) for (const [kx, ky, f, ph] of W) { const s = Math.sin(t * f + ph) * .8 + Math.sin(t * f * 2.3 + ph * 1.7) * .2; X += kx * s; Y += ky * s; } return [artX() + (X - g.cx) * U1, gy + (Y - g.foot) * U1]; }), R = [0, 0, 0, 0, g.w, g.h];
  for (const a of M.cells) { for (const q of [a, a + 1, a + M.nx + 1, a + M.nx + 1, a + 1, a + M.nx + 2]) vert(R, M.V[q], P1[q][0], P1[q][1], 1); }
  c.save(); c.globalAlpha = alpha; flush(); c.restore();
}
const artFade = () => ss(0, .4, ART.t - (artNow().red ? .22 : .08));

// ---------- 鏡頭 ----------
function artView(v) {                                  // 全身、半身、臉
  const g = artNow(), [hx1, hy1] = artAt(g, g.head), z = { full: 1.12, half: 2.1, face: 4 }[v], y = v === 'full' ? gy - 117 : v === 'half' ? gy - 254 + 165 / z : hy1; ART.view = v; ART.cam = [(v === 'face' ? hx1 : artX()) - vw * .1 / z, y, z];
  for (const k of ['full', 'half', 'face']) $('v-' + k).setAttribute('aria-pressed', k === v);
}
function artFree() { ART.view = ''; for (const k of ['full', 'half', 'face']) $('v-' + k).setAttribute('aria-pressed', false); const C = ART.cam; C[2] = clamp(C[2], 1, 6); C[0] = clamp(C[0], artX() - 150, artX() + 130); C[1] = clamp(C[1], gy - 262, gy + 6); snapCam(...C); }
const artPt = e => sideways.matches ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];      // 手指在（轉正之後的）畫面哪裡
function artZoom(k, [x, y]) { const C = ART.cam, z = clamp(C[2] * k, 1, 6), X = (x / S - vw / 2), Y = (y / S - vh / 2); C[0] += X / C[2] - X / z; C[1] += Y / C[2] - Y / z; C[2] = z; artFree(); }      // 手指底下的那一點不會跑掉

// ---------- 進出、換人 ----------
function openArt() {
  clean(); placeAll(); G.banner = null; Object.assign(G, { noFloor: 1, prac: null, bars: [], paused: false }); foe.gone = 1; foe.vis = 0; panel(null); go('art'); $('art').hidden = false; $('tip').classList.add('up'); ART.ui = true; $('art').classList.remove('bare');
  GALLERY.forEach((g, i) => { if (!g.actor) { g.actor = loadActor({ meta: { w: g.w, h: g.h } }, g.src); const b = document.createElement('button'), im = document.createElement('img'); b.type = 'button'; b.setAttribute('aria-label', g.name); im.src = g.src; im.alt = ''; im.draggable = false; const k = 58 / 210; im.style.cssText = `width:${g.w * k}px;margin:${-(g.head[1] - 112) * k}px 0 0 ${-(g.head[0] - 118) * k}px`; b.append(im); b.addEventListener('click', () => pickArt(i)); $('aWho').append(b); } });
  pickArt(ART.i, 1); artView('half'); snapCam(...ART.cam); tip('拖曳移動，兩指放大，點一下隱藏按鈕'); G.tipT = 4;
}
function closeArt() { $('art').hidden = true; $('tip').classList.remove('up'); clearTimeout(ART.wait); $('top').hidden = false; ART.ptr.clear(); toMenu(); snapCam(...gameCam()); }
function pickArt(i, force) {
  if (i === ART.i && !force) return; ART.i = (i + GALLERY.length) % GALLERY.length; const g = artNow(); ART.t = 0; ART.glint = 2.2; bats = []; parts = []; quads = []; [...$('aWho').children].forEach((b, k) => b.setAttribute('aria-pressed', k === ART.i)); $('aName').textContent = g.name; $('aRole').textContent = g.role; ART.enter = true; $('art').classList.remove('in'); void $('art').offsetWidth; $('art').classList.add('in'); if (ART.view) artView(ART.view);
}
function artEnter(g) {                                  // 圖載入好才放進場特效
  if (g.red) for (let k = 0; k < 70; k++) { const a = rand(0, TAU), d = rand(120, 320), x = artX() + rand(-42, 48), y = gy - rand(10, 240); bats.push({ x0: x + Math.cos(a) * d, y0: y + Math.sin(a) * d * .6, x: x, y: y, s: rand(4, 11), ph: rand(0, 9), age: 0, life: rand(.32, .62), home: () => [x, y] }); }      // 她是由蝙蝠聚成的
  else { groundFire(artX(), 120, 70, 1, .1, .9); sparks(artX(), gy - 30, 90, 620, -1.57, 1.1); }
  water(artX(), 130, 74, 1, 1, { beh: 1, col: g.red ? BLOOD : null }); splash(artX(), 40, 460, 0);
}
function artTick(dt) {
  const g = artNow(); if (!g.actor || !g.actor.ready) { ART.t = 0; return; } if (ART.enter) { ART.enter = false; artEnter(g); } ART.t += dt; const red = g.red, up = (v, t, s) => v + (t - v) * Math.min(1, dt * s); G.blood = up(G.blood, red, 3.5); G.moon = up(G.moon, red * .8, 3.5);
  if (red) { if (Math.random() < dt * 5) bats.push({ x: artX() + rand(-330, 330), y: gy - rand(0, 40), vx: rand(-130, 130), vy: -rand(120, 300), s: rand(3, 9), ph: rand(0, 9), age: 0, life: rand(1, 2) }); if (Math.random() < dt * 16) inRed(() => add({ k: 'sp', x: artX() + rand(-300, 300), y: gy - rand(0, 30), vx: rand(-14, 14), vy: -rand(30, 90), g: -26, drag: .5, size: rand(.5, 1.3), life: rand(.8, 2) })); }
  else if (Math.random() < dt * 26) add({ k: 'sp', x: artX() + rand(-300, 300), y: gy - rand(0, 24), vx: rand(-20, 26), vy: -rand(40, 130), g: -40, drag: .6, size: rand(.5, 1.5), life: rand(.7, 1.9) });
  if ((ART.glint -= dt) <= 0) { ART.glint = rand(4, 6); const [a, b] = g.blade.slice(1).map(p => artAt(g, p)); Q({ k: 6, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w: Math.hypot(b[0] - a[0], b[1] - a[1]) * .56, h: 1.6, rot: Math.atan2(b[1] - a[1], b[0] - a[0]), life: .5, line: 1, a: .8, col: g.red ? BLOOD : null }); }
}

// ---------- 手勢：一指拖曳、兩指放大、點一下藏按鈕、點兩下看臉 ----------
$('art').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); ART.ptr.set(e.pointerId, artPt(e)); if (ART.ptr.size === 1) ART.moved = 0; else ART.moved = 99; });
addEventListener('pointermove', e => {
  const o = ART.ptr.get(e.pointerId); if (!o) return; const p = artPt(e), others = [...ART.ptr].filter(([id]) => id !== e.pointerId).map(q => q[1]); ART.ptr.set(e.pointerId, p); ART.moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (ART.moved < 7) return;
  if (others.length) { const q = others[0], m0 = [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2], m1 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], k = Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(20, Math.hypot(o[0] - q[0], o[1] - q[1])); ART.cam[0] -= (m1[0] - m0[0]) / S / ART.cam[2]; ART.cam[1] -= (m1[1] - m0[1]) / S / ART.cam[2]; artZoom(k, m1); }
  else { ART.cam = [cam.x - (p[0] - o[0]) / S / cam.z, cam.y - (p[1] - o[1]) / S / cam.z, cam.z]; artFree(); }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => {
  if (!ART.ptr.delete(e.pointerId) || n === 'pointercancel' || ART.ptr.size || ART.moved >= 7) return; const now = performance.now();
  if (now - ART.tap < 300) { ART.tap = 0; clearTimeout(ART.wait); artView(ART.cam[2] > 3 ? 'half' : 'face'); return; } ART.tap = now; ART.wait = setTimeout(() => { ART.ui = !ART.ui; $('art').classList.toggle('bare', !ART.ui); $('top').hidden = !ART.ui; tip(''); }, 300);
});
$('art').addEventListener('wheel', e => { e.preventDefault(); artZoom(Math.exp(-e.deltaY * .0015), artPt(e)); }, { passive: false });
for (const v of ['full', 'half', 'face']) $('v-' + v).addEventListener('click', () => artView(v));
$('aStill').addEventListener('click', () => { ART.still = !ART.still; $('aStill').textContent = ART.still ? '動起來' : '靜止'; }); $('aBack').addEventListener('click', closeArt); $('toArt').addEventListener('click', openArt);
addEventListener('keydown', e => { if (G.st !== 'art' || e.repeat) return; if (e.code === 'Escape') closeArt(); if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); pickArt(ART.i + (e.code === 'ArrowRight' ? 1 : -1)); } });
