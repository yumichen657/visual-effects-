// ==================== 狐耳劍士：操作、跳躍、被打 ====================
const player = { x: 0, vx: 0, h: 0, vh: 0, side: 1, jumps: 0, air: 0, dive: 0, ang: 0, spin: 0, face: 1, run: 0, inv: 0, hurt: 0, hp: 5, max: 5, pose: null, abs: null, wantJ: 0, wantF: 0 };
const key = { l: 0, r: 0 };                             // 現在按著左、右嗎
const runPose = f => { const s = a => [Math.cos(a) * 30 + 4, -Math.max(0, -Math.sin(a)) * 23]; return { hip: [3, -50 - Math.abs(Math.cos(f)) * 5], lean: .46 + Math.sin(f * 2) * .035, ff: s(f), bf: s(f + Math.PI), fh: [-25 + Math.cos(f) * 7, 15 + Math.sin(f * 2) * 2], bh: [16 - Math.cos(f) * 15, 11 + Math.sin(f) * 4], b: 2.85 + Math.cos(f) * .1 }; };

// ---------- 身體怎麼動（只算數字，不畫東西；自動測試也用這一個）----------
// side：1＝地板上面、-1＝地板底下　h：離地多高　ang：翻轉到哪裡（0 → π）
// 回傳剛剛做了什麼：'jump'、'jump2'、'up'（在底下按跳：只翻上來，不會跳起來）、'flip'、'plunge'（空中往下翻）、'land'、'through'
function stepBody(p, dt, dir, jump, flip, push = 0) {
  const turning = p.ang !== (p.side > 0 ? 0 : Math.PI); let did = '';
  p.vx += ((push || dir * TUNE.speed) - p.vx) * Math.min(1, dt * (p.air ? 11 : 20)); p.x = clamp(p.x + p.vx * dt, AL(), AR());
  if (jump) {
    if (p.side < 0) { if (!turning) { p.side = 1; did = 'up'; } }
    else if (!p.air) { if (!turning) { p.air = 1; p.vh = TUNE.jump; p.jumps = 1; did = 'jump'; } }
    else if (p.jumps < 2) { p.jumps = 2; p.vh = TUNE.jump2; did = 'jump2'; }
  }
  if (flip && !turning && !did) { if (p.air) { p.dive = 1; p.vh = -1250; did = 'plunge'; } else { p.side *= -1; did = 'flip'; } }
  if (p.air) {
    p.vh -= TUNE.gravity * (p.vh < 0 ? 1.25 : 1) * dt; p.h += p.vh * dt;
    if (p.h <= 0) { p.h = 0; p.air = 0; p.jumps = 0; p.fell = -p.vh; p.vh = 0; if (p.dive) { p.side = -1; p.dive = 0; did = 'through'; } else did = 'land'; }
  }
  const to = p.side > 0 ? 0 : Math.PI; p.ang += clamp(to - p.ang, -Math.PI / TUNE.flip * dt, Math.PI / TUNE.flip * dt);
  return did;
}
// 會被打到的範圍：從小腿到胸口的一條線（比看起來小，擦到頭髮、尾巴不算）；翻轉時縮成一小段
const BODY_R = 8;
function bodyLine(p) {
  const y = (p.side > 0 ? RY() : RY() + TH) - p.side * p.h, small = p.ang > .01 && p.ang < 3.13 || p.spin > 0 && p.spin < TAU;
  return small ? [p.x, y - p.side * 38, p.x, y - p.side * 58] : [p.x, y - p.side * 16, p.x, y - p.side * 74];
}

// ---------- 每一格 ----------
function airPose(p) {                                   // 在空中：上升 → 最高點收腿 → 下墜時伸腿，照速度連續變化
  const k = clamp(p.vh / 760, -1, 1), T = k > 0 ? mixPose(P.apex, P.leap, Math.pow(k, .8)) : mixPose(P.apex, P.reach, Math.pow(-k, 1.3)), w = Math.sin(clock * 11) * 2.4; T.ff = [T.ff[0] + w, T.ff[1]]; T.bf = [T.bf[0] - w, T.bf[1]]; T.rot = clamp(p.vx * p.face * .0004, -.2, .2) * (.4 + .6 * k); return T;
}
function poseTo(T, dt, stiff = 1, src = T) { if (!player.pose) PB.v = null; follow(PB, toVec(T), dt, src, stiff); player.pose = toPose(PB, 1); }      // 身體追上姿勢 T（彈簧，寫在 engine/motion.js）
const standY = () => RY() + TH * player.ang / Math.PI;    // 腳踩的高度
const centre = () => player.abs ? [player.abs[0], player.abs[1] - 48] : [player.x, standY() - (player.side * player.h + 48 * Math.cos(player.ang))];
function playerTick(dt) {
  const p = player, dir = key.r - key.l; p.inv = Math.max(0, p.inv - dt); p.hurt = Math.max(0, p.hurt - dt); p.wantJ -= dt; p.wantF -= dt;
  if (dir && p.hurt <= 0 && dir !== p.face) { p.face = dir; FOX.at = {}; turnBody(PB); } if (!dir && BL.swing > .45 && G.st !== 'menu' && !p.air && p.face < 0 && Math.abs(p.vx) < 20) { p.face = 1; FOX.at = {}; turnBody(PB); }
  const ok = p.hurt < .2, did = stepBody(p, dt, dir, ok && p.wantJ > 0, ok && p.wantF > 0, p.hurt > 0 ? p.vx * .9 : 0);
  if (did === 'up' || did === 'jump' || did === 'jump2') p.wantJ = 0; if (did === 'flip' || did === 'plunge' || did === 'through') p.wantF = 0;      // 快落地時按下翻：同一格就穿過去了，也要算按過，不然會馬上翻回來
  if (did === 'up') { p.spin = 0; puff(p.x, 10, -1); puff(p.x, 12, 1); } if (did === 'jump') { puff(p.x, 10, 1); PB.qs -= 5; } if (did === 'flip') { puff(p.x, 10, -p.side); puff(p.x, 12, p.side); }
  if (did === 'flip' || did === 'up') PB.qs -= 3;
  if (did === 'jump2') { p.spin = .001; PB.qs -= 3.5; const [x, y] = centre(); flameArc({ x, y: y + 14, w: 44, h: 40, life: .34, ax: p.face > 0 ? [2.6, .2, .5, .34] : [.5, 2.9, .5, .34] }); sparks(x, y + 30, 14, 240, 1.57, .8); }
  if (did === 'land' || did === 'through') { p.spin = 0; const f = Math.min(1, p.fell / 1100); PB.qs += 5 * f; jolt(PB, { 1: 300 * f, 2: 5 * f, 7: -4, 9: 8 }); puff(p.x, 6 + Math.min(1, p.fell / 1100) * 12, 1); if (did === 'through') puff(p.x, 14, -1); }
  if (p.spin) p.spin = Math.min(TAU, p.spin + dt * 17);
  p.run += Math.abs(p.vx) * dt / 88 * TAU; if (!p.air && Math.abs(p.vx) > 160 && Math.random() < dt * 7) puff(p.x - p.face * 8, 1, p.side);
  const turning = p.ang !== (p.side > 0 ? 0 : Math.PI), T = p.hurt > 0 ? P.hurt : BL.swing < .3 ? BL.swing < .05 ? P.twist : BL.swing < .13 ? P.rise : P.riseF : turning || p.spin && p.spin < TAU ? P.tuck : p.air ? airPose(p) : Math.abs(p.vx) > 40 ? runPose(p.run) : P.idle;
  poseTo(T, dt, T === P.hurt ? .8 : Math.abs(p.vx) > 40 && !p.air ? 1.5 : 1.1);
}
function hurtPlayer(dir) {
  const p = player; if (p.inv > 0 || p.hp <= 0) return; if (!G.prac) p.hp--; G.hits++; p.inv = TUNE.safe; p.hurt = .34; p.vx = dir * 260; stop = .1 * HITSTOP; punch(dir * 14, -6); if (!calm) ca = .05;
  const [x, y] = centre(); withPal(BLOOD, () => sparks(x, y, 50, 560, dir > 0 ? -.5 : -2.6, .9)); glow(x, y, 1.6); lightEl = BLOOD;
  for (let i = 0; i < 9; i++) add({ k: 'rock', x, y, vx: dir * rand(40, 240) + rand(-60, 60), vy: rand(-220, 60), g: 300, drag: 1.8, size: rand(1.2, 3), life: rand(.6, 1.2), rot: rand(0, 6), vr: rand(-10, 10) });
  if (p.hp <= 0) { p.abs = [p.x, y + 48]; p.vh = -260; playerDown(); }
}
const puff = (x, n, s) => { const y = s > 0 ? RY() : RY() + TH; for (let i = 0; i < n; i++) add({ k: 'stone', x: x + rand(-8, 8), y, vx: rand(-130, 130), vy: -s * rand(20, 130), g: 260, drag: 2.4, size: rand(.8, 2.4), life: rand(.25, .6), rot: rand(0, 6), vr: rand(-9, 9) }); };      // 石屑：s＝1 往上噴、-1 往下掉
function playerSoft(dt) { const p = player, [x, y] = p.abs || [p.x, RY() - p.h], under = p.side < 0 && !p.abs; softG = under ? -620 : 0; foxUpdate(dt, joints(p.pose || P.idle, x * p.face, under ? 0 : y)); softG = 0; }
function drawPlayer(tone) {
  const p = player; if (G.st === 'dead' && G.t > 1.2) return; if (p.inv > 0 && p.hurt <= 0 && G.st === 'fight' && Math.floor(p.inv * 15) % 2 && !tone && BL.ok <= 0) return;
  const [x, y] = centre(), foot = p.abs ? p.abs[1] : standY() - p.h, q = p.ang / Math.PI, j = joints(p.pose || P.idle, 0, 0);
  // 下翻：身體鑽過石板，從底下頭朝下站好
  const draw = () => { c.save(); c.translate(x, foot); c.rotate(p.ang * p.face); c.scale(p.face * (1 - 2 * q * q * (3 - 2 * q)) || .01, 1); if (p.spin || G.st === 'dead') { c.translate(0, -48); c.rotate(p.spin); c.translate(0, 48); } hero(j); c.restore(); };
  sprite(draw, x, y + 75, tone ? 0 : Math.min(.42, light * .3), 0, tone ? 1 : 0, tone);
}
