// ==================== 場景：夜空、湖、石板橋 ====================
const RH = 185, TH = 26, EL = 470, ER = 330, ROOM = EL + ER;                              // 地板離湖面多高；地板多厚；場地多寬
const MX = () => vw / 2, AL = () => MX() - EL, AR = () => MX() + ER, RY = () => gy - RH;               // AL、AR：玩家能走到的左右邊界；RY：地板的高度
// ---------- 地板：湖上的石板橋，完全不會動。上面和底下都可以走 ----------
const STONES = (() => { let k = 11; const R = (a, b) => { k = (k * 16807) % 2147483647; return a + k / 2147483647 * (b - a); }, o = []; for (let x = -1450; x < 1450;) { const w = R(38, 92); o.push({ x, w, d: R(6, 10), b: R(-3, 3), v: Math.floor(R(0, 3)), n: [R(.1, .3), R(.35, .6), R(.7, .9)], ch: R(0, 1) < .45 ? R(4, 9) : 0, cr: R(0, 1) < .5 ? [R(.25, .75), R(-7, 7), R(-6, 6)] : null }); x += w; } return o; })();
const TOPC = ['#8fa3ac', '#849aa4', '#9aacb2'], FRONTC = ['#40555f', '#3a4e59', '#465b64'];
let scars = [];                                        // 紅線斬過地板留下的燙痕
function drawPillars() { const y = RY() + TH - 4; for (let x = -1440; x <= 1440; x += 288) { const X = MX() - 40 + x; shape([[X - 24, y], [X + 24, y], [X + 17, y + 13], [X - 17, y + 13]], '#2b414c'); shape([[X - 13, y + 12], [X + 13, y + 12], [X + 15, gy + 3], [X - 15, gy + 3]], '#223742'); shape([[X - 13, y + 12], [X - 6, y + 12], [X - 7, gy + 3], [X - 15, gy + 3]], '#34505c'); } }
function drawFloor() {
  const Y = RY(), M = MX(); for (const q of STONES) { const x = M + q.x, x1 = x + q.w + .4, bt = Y + TH + q.b;
    shape([[x, Y + 3], [x1, Y + 3], [x1, bt - 2], [x + q.w * .7, bt], [x + q.w * .3, bt - 1], [x, bt - 2]], FRONTC[q.v]); shape([[x, bt - 8], [x1, bt - 7], [x1, bt - 2], [x + q.w * .7, bt], [x + q.w * .3, bt - 1], [x, bt - 2]], '#293d48');
    shape([[x, Y], [x1, Y], [x1, Y + q.d], [x + q.w * q.n[2], Y + q.d - 2], [x + q.w * q.n[1], Y + q.d + 1.5], [x + q.w * q.n[0], Y + q.d - 1], [x, Y + q.d]], TOPC[q.v]); line([[x + 1, Y + .6], [x1 - 1, Y + .6]], 1.2, '#c6d5d8');
    if (q.ch) shape([[x1 - q.ch, Y - .4], [x1 + .4, Y - .4], [x1 + .4, Y + q.ch * .6]], '#4d626c'); line([[x1, Y + 1], [x1, bt - 2]], 1.1, '#1f313b');
    if (q.cr) { const X = x + q.w * q.cr[0]; line([[X, Y + 1], [X + q.cr[1], Y + 9], [X + q.cr[1] * .4 + q.cr[2], Y + 18]], .8, '#33474f'); } }
}
// 兩座石燈：標出能走到哪裡，走到燈前就過不去了
function drawLamps() { for (const x of [AL() - 34, AR() + 34]) { const y = RY(); shape([[x - 13, y], [x + 13, y], [x + 9, y - 7], [x - 9, y - 7]], '#5f757f'); shape([[x - 5, y - 6], [x + 5, y - 6], [x + 5, y - 30], [x - 5, y - 30]], '#74898f'); shape([[x - 12, y - 29], [x + 12, y - 29], [x + 9, y - 34], [x - 9, y - 34]], '#8da1a8'); shape([[x - 8, y - 34], [x + 8, y - 34], [x + 8, y - 48], [x - 8, y - 48]], '#ffcf87'); shape([[x - 9, y - 34], [x - 6, y - 34], [x - 6, y - 48], [x - 9, y - 48]], '#5f757f'); shape([[x + 6, y - 34], [x + 9, y - 34], [x + 9, y - 48], [x + 6, y - 48]], '#5f757f'); shape([[x - 18, y - 47], [x + 18, y - 47], [x + 7, y - 58], [x - 7, y - 58]], '#8da1a8'); shape([[x - 3, y - 57], [x + 3, y - 57], [x, y - 65]], '#74898f'); } }
function lampFx() { for (const x of [AL() - 34, AR() + 34]) { const y = RY() - 41, r = 58 + Math.sin(clock * 7 + x) * 3, g = c.createRadialGradient(x, y, 0, x, y, r); if (raging()) { g.addColorStop(0, 'rgba(255,70,90,.7)'); g.addColorStop(.3, 'rgba(230,30,60,.24)'); g.addColorStop(1, 'rgba(200,10,40,0)'); } else { g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(.3, 'rgba(255,150,70,.16)'); g.addColorStop(1, 'rgba(255,140,60,0)'); } c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }
function scarTick(dt) { for (const q of scars) q.t += dt; scars = scars.filter(q => q.t < .9); }
function scarFx() { for (const q of scars) { const f = 1 - q.t / .9, X = Math.cos(q.a) / Math.sin(q.a) * TH; line([[q.x, RY()], [q.x + X, RY() + TH]], 3.4 * f + .4, css((q.pal || BLOOD).main, .7 * f)); line([[q.x, RY()], [q.x + X, RY() + TH]], 1.2 * f + .2, css((q.pal || BLOOD).core, f)); } }
function drawBg() {
  bgC.width = Math.ceil(vw * 1.7 * S * px); bgC.height = Math.ceil(vh * 1.5 * S * px); const b = bgC.getContext('2d'), W = vw * 1.7, H = vh * 1.5; b.setTransform(S * px, 0, 0, S * px, 0, 0);
  let s = 7; const R = (a, z) => { s = (s * 16807) % 2147483647; return a + s / 2147483647 * (z - a); }; const sky = b.createLinearGradient(0, H * .2, 0, H); [[0, '#071521'], [.45, '#123646'], [.8, '#2f6672'], [1, '#7fa9a3']].forEach(a => sky.addColorStop(...a)); b.fillStyle = sky; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) { b.fillStyle = `rgba(225,240,245,${R(.15, .8)})`; b.beginPath(); b.arc(R(0, W), R(0, H * .8), R(.3, 1.1), 0, TAU); b.fill(); }
  const mx = W * .53, my = H - 185, mr = 62; let g = b.createRadialGradient(mx, my, mr * .8, mx, my, mr * 4); g.addColorStop(0, 'rgba(190,225,225,.42)'); g.addColorStop(1, 'rgba(120,180,190,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H);
  g = b.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr); g.addColorStop(0, '#f3f3df'); g.addColorStop(1, '#9fc2c0'); b.fillStyle = g; b.beginPath(); b.arc(mx, my, mr, 0, TAU); b.fill(); b.fillStyle = 'rgba(110,150,155,.28)'; for (const [x, y, r] of [[-20, -14, 14], [16, 8, 19], [-8, 26, 9], [28, -24, 8]]) { b.beginPath(); b.arc(mx + x, my + y, r, 0, TAU); b.fill(); }
  const cloud = (y, h, col) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, y + h); for (let x = 0; x <= W; x += 3) b.lineTo(x, y - Math.abs(Math.sin(x * .021 + y)) * h * .6 - Math.abs(Math.sin(x * .057 + y * 2)) * h * .3); b.lineTo(W, y + h * .35); b.quadraticCurveTo(W / 2, y + h * .6, 0, y + h * .35); b.fill(); };
  cloud(H - 118, 30, 'rgba(170,205,205,.2)');
  const spire = (x, w, h, col) => { b.fillStyle = col; b.beginPath(); b.moveTo(x - w, H); b.lineTo(x - w * .7, H - h * .72); b.lineTo(x - w * .82, H - h * .75); b.lineTo(x, H - h); b.lineTo(x + w * .82, H - h * .75); b.lineTo(x + w * .7, H - h * .72); b.lineTo(x + w, H); b.fill(); };
  for (let i = 0; i < 9; i++) spire(R(0, W), R(5, 11), R(50, 130), '#3f7079'); cloud(H - 52, 34, 'rgba(120,170,172,.5)');
  for (const [x, w, h] of [[.2, 15, 178], [.26, 9, 112], [.82, 17, 200], [.75, 9, 104], [.9, 11, 130], [.1, 12, 120]]) { spire(W * x, w, h, '#1f4552'); b.fillStyle = 'rgba(255,214,150,.75)'; for (let k = 0; k < 4; k++) b.fillRect(W * x - 1, H - h * (.25 + k * .11), 2, 4); }
  for (const [x, y, w] of [[.33, 208, 24], [.71, 236, 30]]) { const X = W * x, Y = H - y; b.fillStyle = '#1f4552'; b.beginPath(); b.moveTo(X - w, Y); b.lineTo(X + w, Y - 2); b.lineTo(X + w * .4, Y + 14); b.lineTo(X + 2, Y + 32); b.lineTo(X - w * .5, Y + 13); b.fill(); b.fillRect(X - 9, Y - 20, 4, 20); b.fillRect(X + 5, Y - 28, 4, 28); }
  cloud(H - 14, 24, 'rgba(26,66,78,.9)');
}
