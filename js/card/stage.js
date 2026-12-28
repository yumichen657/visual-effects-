// ==================== 舞台：每一格先算、再畫 ====================
// 兩種畫面：'cut' 拉近的橫版演出（放招、敵人出手）、'board' 斜看的格子戰場
let MODE = 'board', FA = null, EXTRA = [], endCb = null, SPEED = 1, quietFoe = 0, afterT = 0;
const FA_OF = {};                                       // 火柴人敵人的身體，每個敵人一份

const NEUTRAL = { main: [.8, .9, .95], core: [1, 1, 1], deep: [.3, .4, .5] };      // 平常的補光，免得人太暗
// ---------- 換成現在演的人 ----------
const view = () => { const q = S * px * cam.z; c.setTransform(q, 0, 0, q, (vw / 2 - cam.x * cam.z + sx) * S * px, (vh / 2 - cam.y * cam.z + sy) * S * px); };
const actorOf = {}; const getActor = ch => actorOf[ch.id] || (actorOf[ch.id] = newActor(ch));
function setHero(ch) { if (CUR === ch) return; CUR = ch; ACT = getActor(ch); CAST = ch; el = ch.pal; PB.v = null; TRAIL.fox.length = 0; if (isStick(ch)) for (const q of ACT.ch1) q.p = null; else FOX.at = {}; }
function setFoe(f) { FOE = f; FA = isStick(f) ? (FA_OF[f.id] || (FA_OF[f.id] = newActor(f))) : null; if (FA) { FA.f = -1; for (const q of FA.ch1) q.p = null; } BB.v = null; foe.gone = 0; foe.vis = 1; }
const foxDraw = hero;                                   // 狐耳劍士原本的立繪畫法（characters/fox/model.js）
hero = function (j) { if (isStick(CUR)) drawStick(ACT); else CUR.draw(j); };
const mapIdle = keys => FOE && isStick(FOE) ? keys.map(k => k[1] === 'bidle' ? [k[0], FOE.id + '_idle', ...k.slice(2)] : k) : keys;

// 敵人消失、出現時的樣子：緋翼劍姬是蝙蝠，火柴人是碎墨
const batScatter = scatter, batGather = gather;
scatter = function (n = 34, vx = 0, vy = -40) { if (!FA) return batScatter(n, vx, vy); foe.gone = 1; for (let i = 0; i < n; i++) { const [x, y] = bodyPt(); add({ k: 'ink', x, y, vx: rand(-200, 200) + vx, vy: rand(-200, 100) + vy, g: 200, drag: 1.6, size: rand(2, 6), life: rand(.4, 1), pal: FOE.pal }); } };
gather = function (t, n, far) { if (!FA) return batGather(t, n, far); };
foeDraw = function () {                                 // 被切開時：變黑影、分成兩半（瞬斬用）
  const one = () => FA ? drawStick(FA) : boss(); if (!sev || mt < .97) { one(); if (foe.ink > .02) inkFill('#1a040d', foe.ink * .95); } else { const [x, y] = foeAt(); for (const [h, s] of [[sev.d, 1], [sev.u, -1]]) { c.save(); c.translate(x + h.x, y + h.y); c.rotate(h.r); c.save(); c.rotate(CUT_A); c.beginPath(); c.rect(-190, s < 0 ? -210 : 0, 380, 210); c.restore(); c.clip(); c.translate(-x, -y); one(); c.restore(); } inkFill('#1a040d', .95); }
  if (sev) { const [x, y] = foeAt(), k = mt < .97 ? .8 * Math.exp(-(mt - .27) * 3.4) + .03 : 1; for (const [h, s] of [[sev.d, 1], [sev.u, -1]]) { c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(x + h.x, y + h.y); c.rotate(h.r + CUT_A); const g = c.createLinearGradient(0, 0, 0, s * (1 + 6 * k)); g.addColorStop(0, css(heatC(k))); g.addColorStop(.35, css(el.main, .8 * k)); g.addColorStop(1, css(el.deep, 0)); c.fillStyle = g; c.fillRect(-150, s < 0 ? -7 : 0, 300, 7); c.restore(); } }
};

// ---------- 演一招 ----------
function playMove(ch, m, cb, o = {}) {                 // o.solo 敵人不在畫面上　o.extra 旁邊的隊友
  setHero(ch); MODE = 'cut'; startMove(m); if (m.foe && !m.raw) move = Object.assign(Object.create(m), m, { foe: mapIdle(m.foe) }); PB.v = null; G.st = 'cine'; G.clip = null; hitN = 0; camTo = null; camZ = 0; dimTo = 0; wideOn = 0; heroGone = 0; slowT = 0; ACT.aux = {}; ACT.rope = null; if (isStick(ch) && ch.look.reset) ch.look.reset(ACT); quietFoe = !!(o.solo || m.solo); foe.gone = quietFoe ? 1 : 0; foe.vis = quietFoe ? 0 : 1; foe.x = foe.vx = foe.hurt = 0; bX = bY = 0; BB.v = null; endCb = cb; EXTRA = o.extra || []; afterT = 0;
  for (const e of EXTRA) { e.A.B.v = null; for (const q of e.A.ch1) q.p = null; } sample(.0001); heroJoints(); const t = camGoal(); snapCam(t[0], t[1], t[2] * 1.05);
}
function heroJoints() { const x = hx + meX, y = gy + meY; if (isStick(CUR)) { const nm = move ? segAt(track(move.keys), mt)[1].name : '', fr = /_o/.test(nm) ? 0 : 1; ACT.gk += (fr - ACT.gk) * .2; ACT.f = 1; J = ACT.J = stickJoints(ACT, me, x, y); } else { J = joints(me, x, y); J.o = [x, y]; } }
function foeTick2(dt) {
  if (!FA) { bossTick(dt); return; } bossSample(dt); const [x, y] = bossPos(), k = move && move.foe; FA.arms = (FA.arms || 0) + (((move && move.arms) ? 1 : 0) - (FA.arms || 0)) * Math.min(1, dt * 7); if (k) FA.gk += ((/_o/.test(segAt(track(k), mt)[1].name) ? 0 : 1) - FA.gk) * .2; FA.J = stickJoints(FA, toPose(BB, 1.3, 1.3, k ? strain(k, mt) : 0), x, y); if (dt > 0) stickTick(FA, dt);
}
function extraTick(dt) { for (const e of EXTRA) { const A = e.A, [x, h] = rootAt(e.keys, mt); follow(A.B, poseAt(e.keys, mt + LEAD), dt, e.keys); const p = toPose(A.B, 1, e.x), X = hx + e.x + x * 218, Y = gy + (e.y || 0) - h; A.f = 1; if (isStick(A.ch)) { A.gk = 1; A.J = stickJoints(A, p, X, Y); stickTick(A, dt); } else { A.J = joints(p, X, Y); A.J.o = [X, Y]; if (dt > 0) foxUpdate(dt, A.J); } } }
const drawActor = A => isStick(A.ch) ? drawStick(A) : A.ch.draw(A.J);

function updateCut(dt) {
  clock += dt; if (slowT > 0) slowT -= dt / Math.max(.05, slowK); if (move) mt += dt * moveRate(); sample(dt); if (move) heroJoints(); const st = move && slashing(PB, move.keys, mt); if (move && !(isM(RIFT) && on(.52, 3.03))) trailPut('fox', J.wt, J.wf, st);
  if (light < .5) { light = Math.max(light, .46); const f = quietFoe ? 0 : .35; lp = [lerp(hx + meX, bossPos()[0], f), gy + meY - 96]; lightEl = NEUTRAL; } else if (lightEl === NEUTRAL) lightEl = null;
  if (move) skillEvents(dt); if (move && mt >= move.dur) { const f = endCb; endCb = null; if (f) f(); }
  fxTick(dt); foeTick(dt); if (!quietFoe) { foeTick2(dt); const fs1 = move && move.foe && slashing(BB, move.foe, mt); trailPut('boss', FA ? FA.J.wt : bossW(BJ.tip), FA ? FA.J.wf : bossW(BJ.fh), fs1); } skillTick(dt); bars += ((wideOn ? 1 : 0) - bars) * Math.min(1, dt * 7); if (move && !move.legacy) dim += (dimTo - dim) * Math.min(1, dt * 9);
  if (move) { if (isStick(CUR)) stickTick(ACT, dt); else if (dt > 0) foxUpdate(dt, J); } extraTick(dt); propTick(dt);
}
function propTick(dt) { for (const q of PROPS) q.age += dt; for (let i = PROPS.length - 1; i >= 0; i--) if (PROPS[i].age >= PROPS[i].life) PROPS.splice(i, 1); }
const drawProps = L => { for (const q of PROPS.slice()) if (q.layer === L) { c.save(); q.draw(q); c.restore(); } };
function drawBits() {                                   // 冰屑、花瓣、墨點：引擎原本沒有的粒子
  for (const p of parts) { if (!['shard', 'leaf', 'ink'].includes(p.k)) continue; const f = 1 - p.age / p.life, z = p.size, E = p.pal || el; c.save(); c.translate(p.x, p.y); c.rotate(p.rot || 0); c.globalAlpha = Math.min(1, f * 2.4);
    if (p.k === 'shard') { shape([[-z * 1.5, 0], [0, -z * .6], [z * 1.7, 0], [0, z * .6]], css(E.core)); shape([[-z * 1.5, 0], [0, z * .6], [z * 1.7, 0]], css(E.main)); } if (p.k === 'leaf') { const w = Math.cos(p.age * 7 + z); shape([[-z * 1.3, 0], [-z * .2, -z * .62 * w], [z * 1.3, 0], [-z * .2, z * .62 * w]], css(w > 0 ? E.core : E.main)); } if (p.k === 'ink') { dot(0, 0, z * f, '#0c1116'); c.strokeStyle = css(E.main, .8); c.lineWidth = .8; c.stroke(); } c.restore(); }
}

// ---------- 畫：拉近的演出 ----------
function drawRedMoon(x, y, z) {                        // 對上緋翼劍姬時，天會變紅
  const b = G.blood; if (b < .02) return; c.globalCompositeOperation = 'multiply'; c.fillStyle = css([1, 1 - .5 * b, 1 - .42 * b]); c.fillRect(0, 0, vw, vh); c.globalCompositeOperation = 'source-over';
  const r = 62 * z * (1 + G.moon * .6), g = c.createRadialGradient(x, y, r * .7, x, y, r * 3); g.addColorStop(0, `rgba(190,20,44,${.5 * b})`); g.addColorStop(1, 'rgba(120,10,30,0)'); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); c.fillStyle = `rgba(206,34,48,${.75 * b})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function drawCutBase() {
  c = base; const q = S * px, hz = (gy - cam.y) * cam.z + vh / 2 + sy, z = 1 + (cam.z - 1) * .45, W = vw * 1.7 * z, H = vh * 1.5 * z, bx0 = vw / 2 - W / 2 - (cam.x - vw / 2) * .25 + sx * .5; c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.drawImage(bgC, bx0, hz - H, W, H); drawRedMoon(bx0 + W * .53, hz - 185 * z, z);
  c.fillStyle = G.blood > .02 ? css([lerp(.04, .1, G.blood), lerp(.11, .05, G.blood), lerp(.15, .08, G.blood)]) : '#0a1c26'; c.fillRect(0, hz, vw, vh); view(); if (move && move.back) move.back(); drawShades(); drawProps('back');
  if (!quietFoe) foeSprite(); for (const e of EXTRA) if (e.A.J && (e.y || 0) <= 0) spr(e.A.ch, () => drawActor(e.A), ...e.A.J.o, Math.min(.42, light * .28), 0);
  if (move && !heroGone) drawSkillHero(); for (const e of EXTRA) if (e.A.J && e.y > 0) spr(e.A.ch, () => drawActor(e.A), ...e.A.J.o, Math.min(.42, light * .28), 0);
  for (const s of swords) drawSword(s); drawProps('base'); drawBossFx(); if (move && move.front) move.front(); parts2(true); drawBits();
}
function foeSprite(tone) {
  if (!FA) { SPB = 0; bossSprite(tone); SPB = null; return; } if (foe.vis < .04 || !FA.J) return; const [x, y] = bossPos(); if (tone) spr(FOE, foeDraw, x, y, 0, 0, foe.vis, tone); else if (foe.vis > .5) spr(FOE, foeDraw, x, y, Math.min(.42, light * .22), 0); else spr(FOE, foeDraw, x, y, 0, 0, foe.vis * 1.6, '#0c1116');
}
function drawCutFx() { c = fx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, fxC.width, fxC.height); view(); c.globalCompositeOperation = 'lighter'; swordFx(); shadeFx(); trailFx('fox', el, .75, CUR && isStick(CUR) ? .3 : .9); if (!quietFoe) trailFx('boss', FOE.pal, .9); if (move && move.fx) move.fx(); drawProps('fx'); parts2(false); c.globalCompositeOperation = 'source-over'; }
const maskC = mk(), mcx = maskC.getContext('2d');
function drawCutMask() {
  const w = baseC.width >> 1, h = baseC.height >> 1; if (maskC.width !== w || maskC.height !== h) { maskC.width = w; maskC.height = h; } mcx.setTransform(1, 0, 0, 1, 0, 0); mcx.fillStyle = '#000'; mcx.fillRect(0, 0, w, h); if (MODE !== 'cut') return;
  const q = S * px * cam.z * .5; c = mcx; c.setTransform(q, 0, 0, q, (vw / 2 - cam.x * cam.z + sx) * S * px * .5, (vh / 2 - cam.y * cam.z + sy) * S * px * .5); if (!quietFoe) foeSprite('#00ff00'); if (move && !heroGone && (!move.hide || !move.hide())) sprite(() => hero(J), hx + meX, gy + meY, 0, 0, 1, '#ff0000');
}
function drawTop() { const q = S * px; u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, uic.width, uic.height); u.setTransform(q, 0, 0, q, 0, 0); drawChunks(); const bh = bars * 22; if (bh > .3) { u.fillStyle = '#04090d'; u.fillRect(0, -1, vw, bh + 1); u.fillRect(0, vh - bh, vw, bh + 1); } drawOver(); }

// 招式一覽的下半部被按鈕擋住，所以鏡頭往下移、畫面往上抬
let camLift = 0; const camGoal = () => { const t = skillCam(); return camLift ? [t[0], t[1] + camLift, t[2] * .8] : t; };
// ---------- 主迴圈 ----------
let last = 0, lag = 0;
function tickFrame(raw) {
  const real = Math.min(raw, .04); lag = raw > .027 && raw < .2 ? lag + 1 : Math.max(0, lag - 1); if (lag > 45 && quality > 1) { quality = quality > 1.5 ? 1.5 : 1; lag = 0; resize(); }
  const up = MODE === 'cut' ? updateCut : updateBoard; if (stop > 0) stop -= real * SPEED; else { const d = real * SPEED * (MODE === 'cut' ? timeScale() : 1); up(d / 2); if (MODE === 'cut' || up === updateBoard) (MODE === 'cut' ? updateCut : updateBoard)(d / 2); }
  if (MODE === 'cut' && move) { const t = camGoal(), e = 1 - Math.exp(-(isM(ULT) && mt < .3 ? 14 : 7) * real * SPEED); cam.x += (t[0] - cam.x) * e; cam.y += (t[1] - cam.y) * e; cam.z += (t[2] - cam.z) * e; }
  const dec = r => Math.exp(-r * real); shake = shake < .15 ? 0 : shake * dec(6); flash *= dec(9); ca *= dec(5); sx = rand(-shake, shake) + kick[0]; sy = rand(-shake, shake) * .7 + kick[1]; kick = [kick[0] * -.55, kick[1] * -.55]; if (Math.abs(kick[0]) + Math.abs(kick[1]) < .4) kick = [0, 0];
}
function drawFrame(real = .016) {
  if (MODE === 'cut' && move) { drawCutBase(); drawCutMask(); drawCutFx(); }
  else { cam.x = vw / 2; cam.y = gy - vh * 1.2; cam.z = 1; drawBoard(); drawCutMask(); drawBoardFx(); move = null; }
  drawGl(); drawTop();
}
function frame(now) { requestAnimationFrame(frame); if (!last) last = now; const raw = (now - last) / 1000; last = now; if (window.__manual) return; tickFrame(raw); drawFrame(raw); }
