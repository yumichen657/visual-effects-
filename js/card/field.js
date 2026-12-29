// ==================== 戰場：石板鋪滿整個畫面 ====================
// 引擎一次只會演一個人（move、mt、J、hx、ex… 都只有一份）。
// 所以每個人有自己的一份狀態（Ctx）：輪到他時 load 進去、算或畫、再 store 回來。三個角色和敵人就能同時出招。
// 座標：世界座標，左上角 (0,0)、右下角 (FD.w, FD.h)。人站的位置是腳底。排 r 0～2 由遠到近，前後 k 0～2（2 最靠近敵人）
const FD = { z: .72, w: 990, h: 458, hz: 137, gap: 66, y0: 218, c0: 119, step: 128, fx: 764, zoom: 0 };
function layoutField() { const z = FD.z = Math.min(vh / 458, vw / 900); FD.w = vw / z; FD.h = vh / z; FD.hz = FD.h * .3; FD.gap = clamp(FD.h * .144, 60, 104); FD.y0 = FD.hz + FD.gap * .98; FD.step = Math.min(128, FD.w * .127); FD.c0 = FD.w * .148; FD.fx = FD.w * .775; floorKey = ''; }
const rowY = r => FD.y0 + r * FD.gap, skew = (x, y) => FD.w / 2 + (x - FD.w / 2) * (1 + (y - rowY(1)) * .0011);      // 近的地方寬一點，有一點透視
const tileXY = (r, k) => [skew(FD.c0 + k * FD.step, rowY(r)), rowY(r)];
const tileQuad = (r, k, m = 0) => { const x0 = FD.c0 + (k - .5) * FD.step + m, x1 = FD.c0 + (k + .5) * FD.step - m, y0 = rowY(r - .5) + m * .55, y1 = rowY(r + .5) - m * .55; return [[skew(x0, y1), y1], [skew(x1, y1), y1], [skew(x1, y0), y0], [skew(x0, y0), y0]]; };

// ---------- 每個人的一份狀態 ----------
let HC = [], FC = null, FXC = null;                      // HC 三個角色、FC 敵人、FXC 不屬於誰的特效
const newCtx = (ch, i = -1) => ({ ch, i, A: ch && !ch.foe ? getActor(ch) : null, props: [], tg: -1, move: null, mt: 0, fired: {}, hx: 0, ex: 0, gy: 0, meX: 0, meY: 0, me: P.idle, J: null, el: ch ? ch.pal : PAL.light, bX: 0, bY: 0, PB: newBody(), trail: [], swords: [], sev: null, shades: [], chunks: [], rMono: 0, rDim: 0, gone: 0, dimTo: 0, hold: 0, debt: 0, act: null, x: 0, y: 0, h: 0, q: 1, from: [0, 0], to: [0, 0], pose: '', src: null, hurt: 0, glow: 0, down: 0, over: null, mono: 0 });
function load(C) { CTX = C; move = C.move; mt = C.mt; fired = C.fired; hx = C.hx; ex = C.ex; gy = C.gy; meX = C.meX; meY = C.meY; me = C.me; J = C.J; el = C.el; if (C.ch) { CAST = C.ch; if (!C.ch.foe) { CUR = C.ch; ACT = C.A; } } bX = C.bX; bY = C.bY; if (C !== FC) Object.assign(PB, C.PB); TRAIL.fox = C.trail; swords = C.swords; sev = null; shades = C.shades; chunks = C.chunks; rMono = C.rMono; rDim = C.rDim; heroGone = C.gone; dimTo = C.dimTo; camTo = null; slowT = 0; stop = 0; }
function store(C) { C.move = move; C.mt = mt; C.fired = fired; C.hx = hx; C.ex = ex; C.gy = gy; C.meX = meX; C.meY = meY; C.me = me; C.J = J; C.bX = bX; C.bY = bY; if (C !== FC) Object.assign(C.PB, PB); C.swords = swords; C.shades = shades; C.chunks = chunks; C.rMono = rMono; C.rDim = rDim; C.gone = heroGone; C.dimTo = dimTo; CTX = null; }
function during(C, f) { load(C); const k = [cam.x, cam.y, cam.z], np = parts.length, nq = quads.length, l0 = light, f0 = flash, s0 = shake, k0 = kick; kick = [0, 0]; f(); [cam.x, cam.y, cam.z] = k; for (let i = np; i < parts.length; i++) { const p = parts[i]; if (!p.pal) p.pal = el; p.gy = gy; } for (let i = nq; i < quads.length; i++) if (!quads[i].col) quads[i].col = el; if (light > l0 + .01) lightEl = el; flash = Math.min(flash, Math.max(f0, .22)); if (shake > s0) shake = Math.max(s0, Math.min(5, shake * .6)); kick = [k0[0] + kick[0] * .3, k0[1] + kick[1] * .3]; if (stop > 0) { C.hold = Math.max(C.hold, Math.min(.07, stop)); stop = 0; } store(C); }

function setField(team, foeId) {
  setFoe(FOES[foeId]); layoutField(); HC = team.map((t, i) => { const C = newCtx(HEROES[t.id], i); C.A.B.v = null; C.A.aux = {}; C.A.rope = null; for (const q of C.A.ch1) q.p = null; const p = tileXY(...t.tile); C.tile = t.tile.slice(); C.from = p; C.to = p; [C.x, C.y] = p; return C; }); FC = newCtx(FOE); FXC = newCtx(null); FC.home = [FD.fx, rowY(1)]; FC.lane = null; foeIdle(0); FOX.at = {}; parts = []; quads = []; waves = []; foe.x = foe.vx = foe.hurt = foe.ink = 0; wingK = 0; BB.v = null; dim = mono = bars = 0; G.st = 'art'; MARKS.length = 0;
}
const foeP = { x: 764, y: 284, h: 0, X: 764 };           // 敵人現在的位置：x、腳下的 y、離地多高

// ---------- 角色 ----------
const HOP = .28;
function unitTo(i, tile) { const C = HC[i]; C.tile = tile.slice(); C.from = [C.x, C.y]; C.to = tileXY(...tile); C.q = 0; if (C.act && C.act.kind !== 'skill') endAct(C); }
function endAct(C) { C.act = null; C.move = null; C.mt = 0; C.fired = {}; C.gone = 0; C.dimTo = 0; C.A.aux = Object.assign({}, C.A.aux && C.A.aux.open != null ? { open: C.A.aux.open * 0 } : {}); C.src = null; C.pose = ''; C.shades = []; C.chunks = []; C.mono = 0; C.debt = 0; }
function startAct(C, m, o = {}) { endAct(C); const A = C.A; A.aux = {}; A.rope = null; if (isStick(C.ch) && C.ch.look.reset) C.ch.look.reset(A); C.act = Object.assign({ m, t: 0, ph: o.stage ? 'dash' : 'play', rate: 1, p0: [C.x, C.y, C.h] }, o); if (!o.stage) begin(C); }
function begin(C) { C.move = C.act.m; C.mt = 0; C.fired = {}; C.hitN = 0; C.act.ph = 'play'; C.act.t = 0; }
const stageAt = C => { const k = HC.indexOf(C); return [foeP.x - 160 - (FOE.look ? 14 : 0) - (k - 1) * 10, foeP.y + (C.tile[0] - 1) * 20 + (k - 1) * 4]; };
function react(C, keys, dur) { if (C.act && C.act.kind === 'skill' || C.down) return; startAct(C, { name: '', keys, dur, foe: null, events() {} }, { kind: 'react' }); }
function ghostAt(C, pose, life = .45, col) { const x0 = C.x, y0 = C.y - C.h, ch = C.ch; during(C, () => prop({ life, draw(q) { const k = 1 - q.age / q.life; if (isStick(ch)) { const B1 = { ch, ch1: [], gk: 1, f: 1, aux: C.A.aux }; B1.J = stickJoints(B1, P[pose], x0, y0); spr(ch, () => drawStick(B1), x0, y0, 0, 0, .8 * k, col || css(ch.pal.main)); } else spr(ch, () => ch.draw(joints(P[pose], x0, y0)), x0, y0, 0, 0, .8 * k, col || css(ch.pal.main)); } })); }

function heroTickF(C, dt) {
  C.q = Math.min(1, C.q + dt / HOP); C.hurt *= Math.exp(-7 * dt); C.glow *= Math.exp(-2.6 * dt); const e = C.q * C.q * (3 - 2 * C.q), bx = lerp(C.from[0], C.to[0], e), by = lerp(C.from[1], C.to[1], e), hop = C.q < 1 ? Math.sin(C.q * Math.PI) * 34 : 0, a = C.act;
  if (C.hold > 0) { C.hold -= dt; C.debt += dt; if (a) a.lateHold = 1; dt *= .06; }
  let name = null, x = bx, y = by, h = hop; if (a) {
    a.t += dt; if (a.ph === 'dash') { const k = Math.min(1, a.t / DASH), s = stageAt(C), kx = rootAt(a.m.keys, 0)[0] * 218; C.sx = s[0]; C.sy = s[1]; x = lerp(a.p0[0], s[0] + kx, k * k); y = lerp(a.p0[1], s[1], k); h = Math.sin(k * Math.PI) * 14 + a.p0[2] * (1 - k); name = 'dash'; if (!a.fx) { a.fx = 1; ghostAt(C, 'dash', .3); during(C, () => splash(C.x, 14, 340, -.8)); } if (k >= 1) begin(C); }
    if (a.ph === 'back') { const k = Math.min(1, a.t / BACK); x = lerp(a.p0[0], bx, k); y = lerp(a.p0[1], by, k); h = Math.sin(k * Math.PI) * 58 + a.p0[2] * (1 - k); name = 'leap'; if (k >= 1) { endAct(C); C.squ = 1; name = null; } }
  }
  const play = C.act && C.act.ph === 'play'; if (play) { if (a.stage) { const s = stageAt(C), k = Math.min(1, dt * 9); C.sx += (s[0] - C.sx) * k; C.sy += (s[1] - C.sy) * k; C.hx = C.sx; C.gy = C.sy; C.ex = C.sx + 160; } else { C.hx = bx; C.gy = by; C.ex = foeP.x; h = hop; } } else { C.hx = x; C.gy = y; C.ex = foeP.x; C.meX = 0; C.meY = -h; }
  C.bX = 0; C.bY = foeP.y - C.gy - foeP.h; let done = 0;
  during(C, () => {
    if (play) {
      const cat = C.debt > 0 ? 1.35 : 1; if (C.debt > 0) C.debt = Math.max(0, C.debt - dt * .35); mt += dt * a.rate * cat * moveRate(); for (const [p, q] of move.skip || []) if (mt >= p && mt < q) mt = q;
      const [rx, rh] = rootAt(move.keys, mt); meX = rx * 218; meY = -rh - (a.stage ? 0 : hop); follow(PB, poseAt(move.keys, mt + LEAD), dt, move, 1); me = toPose(PB, rh > 60 ? .4 : 1, C.i * 2.1, strain(move.keys, mt)); heroJoints();
      const bs = BB.s ? BB.s.slice() : null, vx0 = foe.vx; trailPut('fox', J.wt, J.wf, slashing(PB, move.keys, mt) && !(isM(RIFT) && on(.52, 3.03))); skillEvents(dt); if (bs && BB.s) for (let i = 0; i < bs.length; i++) BB.s[i] = bs[i] + (BB.s[i] - bs[i]) * .5; foe.vx = vx0 + (foe.vx - vx0) * .3; foe.gone = 0; foe.vis = 1; foe.ink = 0; sev = null;
      if (move.legacy) { const k = [dim, mono, bars]; skillTick(dt); C.mono = isM(RIFT) ? mono : 0; C.dimR = isM(RIFT) ? dim : 0; [dim, mono, bars] = k; } if (mt >= move.dur) done = 1;
    } else { if (name == null) name = C.down ? 'kneel' : C.q < 1 ? C.ch.dodge : C.hurt > .4 ? C.ch.hurt : C.guard ? C.ch.guard : C.ch.idle; if (C.pose !== name) { C.pose = name; C.src = [name]; } if (C.squ) { PB.qs += 2.6; C.squ = 0; } move = null; follow(PB, toVec(P[name]), dt, C.src, name === 'dash' || name === 'leap' ? 1 : .66); me = toPose(PB, 1.4, C.i * 2.1); heroJoints(); C.trail.length = 0; }
    if (isStick(C.ch)) stickTick(C.A, dt); else if (dt > 0) foxUpdate(dt, J); for (const q of C.props) q.age += dt; });
  C.x = C.hx + C.meX; C.y = C.gy; C.h = -C.meY; C.props = C.props.filter(q => q.age < q.life);
  if (done) { if (a.stage) { a.ph = 'back'; a.t = 0; a.p0 = [C.x, C.y, C.h]; C.move = null; C.src = null; C.pose = ''; C.shades = []; C.chunks = []; C.swords = []; C.meX = C.meY = 0; C.mono = 0; during(C, () => splash(C.x, 10, 260, .6)); } else { endAct(C); C.meX = C.meY = 0; } }
}

// ---------- 敵人 ----------
// keys 的前進量是照「距離 160」寫的。真的要打到人時，依這一招的性質換算成現在的距離
function reachKeys(keys, kind, D) { const m = Math.min(-1, ...keys.map(k => k[2])), t = kind === 'contact' ? -(D - 74) : kind === 'through' ? -(D + 120) : kind === 'over' ? -(D - 8) : m, r = t / m; return kind === 'stay' ? keys : keys.map(k => [k[0], k[1], k[2] < 0 ? k[2] * r : k[2], k[3] || 0, k[4]]); }
const REACHOF = mv => ({ dash: 'through', heavy: 'contact', combo: 'contact', zone: mv.id === 'hang' ? 'over' : 'stay' }[mv.nat] || 'stay');
function foeAct(kind, o) { const x0 = FC.bX || 0, h0 = -(FC.bY || 0); FC.act = Object.assign({ kind, t: 0, x0, h0 }, o); FC.mt = o.at || 0; FC.fired = {}; FC.hold = 0; FC.move = Object.assign({ name: '', keys: [[0, 'idle', 0], [9, 'idle', 0]], dur: 99, events() { const a = FC.act; for (const e of o.ev || []) { if (kind === 'go' && !a.res && e.t >= a.mv.hit[0] - .02) continue; once(e.id, e.t, () => foeEvent(e)); } } }, o.move); }
const EACH = /^(crescent|lines|boom|guil|rock|dust|spl|wat|ring|wave|fire|petal|cut|arc)$/;
function foeEvent(e) {                                   // 打全隊、打格子的招，落在 h 的特效每個被打的人都來一份
  const a = FC.act, L = a.aim || [], many = a.each && L.length > 1 && (e.a[0] === 'h' || ['crescent', 'lines', 'boom', 'guil'].includes(e.v)) && EACH.test(e.v); if (!many) { aimAt(a.mid ? -2 : L[0]); DO[e.v](...e.a); return; } for (const i of L) { aimAt(i); const v = e.a.slice(); if (e.v === 'cut') v[3] *= .45; if (e.v === 'boom') { DO.boom(v[0]); continue; } DO[e.v](...v); } aimAt(L[0]);
}
function aimAt(i) {                                      // 接下來的特效以誰為目標。-2：全隊的中間
  FC.tg = i == null ? -1 : i; let x, y, h = 0; if (i === -2 || i == null || i < 0 || !HC[i]) { const L = HC.filter(C => !C.down); x = L.reduce((s, C) => s + C.x, 0) / (L.length || 1); y = L.reduce((s, C) => s + C.y, 0) / (L.length || 1); } else { x = HC[i].x; y = HC[i].y; h = HC[i].h; } hx = x; meX = 0; meY = y - gy - h;
}
function foeIdle(from) { const f = FOE, x = FC ? FC.bX || 0 : 0, h = FC ? -(FC.bY || 0) : 0; FC.lane = FC.lane && Math.abs(x) > 30 ? FC.lane : null; const K = Math.abs(x) > 30 || h > 12 ? [[0, from || f.idle, x, h], [.16, 'leap', x * .55, Math.max(h, 44)], [.36, f.idle, 0, 0], [99, f.idle, 0, 0]] : [[0, f.idle, x], [.2, f.idle, 0], [99, f.idle, 0]]; foeAct('idle', { move: { foe: K } }); }
function foeSmall(s, tiles, main) { const r = tiles[0][0], T = tiles.map(t => tileXY(...t)), D = foeP.x - T[0][0]; let K = keysOf(s.keys, FOE); if (s.melee) { K = reachKeys(K, 'contact', D); FC.lane = { y: T[0][1], m: D - 74 }; } else FC.lane = null; foeAct('small', { s, T, r, aim: [main], ev: evOf(s.fx), move: { foe: K } }); MARKS.push(...tiles.map(t => ({ tile: t, age: 0, T: s.T, small: 1 }))); }
function foeWind(mv, dur) { FC.lane = null; foeAct('wind', { mv, dur, move: { foe: setKeysOf(FOE, mv), arms: mv.arms } }); }
function foeGo(mv, win, aim) { const D = foeP.x - (HC[aim[0]] ? HC[aim[0]].x : 250), kind = REACHOF(mv), K = reachKeys(keysOf(mv.go, FOE), kind, Math.max(90, D)); FC.lane = kind === 'stay' ? null : { y: HC[aim[0]] ? HC[aim[0]].y : rowY(1), m: D * .7 }; ACTOUT = 'hit'; foeAct('go', { mv, win, aim, each: ['wave', 'zone', 'charge'].includes(mv.nat) && !mv.mid, mid: mv.mid, ev: evOf(mv.fx), move: { foe: K, arms: mv.arms, path: mv.path } }); }
function foeStun(d) { const f = FOE, x = FC.bX, h = -FC.bY, r = f.reel; foeAct('stun', { move: { foe: [[0, r, x, h], [.06, r, x + 18, h + 8], [.34, r, x + 34, 0], [Math.max(.5, d - .5), r, x + 34, 0], [Math.max(.7, d - .3), 'leap', x * .5, Math.abs(x) > 30 ? 48 : 0], [d, f.idle, 0, 0], [99, f.idle, 0, 0]] } }); if (Math.abs(x) <= 30) FC.move.foe = [[0, r, x, h], [.06, r, x + 18, h + 8], [.34, r, x + 34, 0], [Math.max(.5, d - .3), r, x + 34, 0], [d, f.idle, 0], [99, f.idle, 0]]; }

function foeTickF(dt) {
  const C = FC, a = C.act; if (!a) return; a.t += dt; if (FROZEN) dt *= .02; if (C.hold > 0) { C.hold -= dt; dt *= .1; } C.ex = C.home[0]; const k = C.lane ? clamp(Math.abs(C.bX) / Math.max(40, C.lane.m), 0, 1) : 0; C.gy = lerp(C.home[1], C.lane ? C.lane.y : C.home[1], k);
  during(C, () => {
    let r = 1; if (a.kind === 'go') { const H0 = a.mv.hit[0]; r = mt < H0 ? H0 / a.win : 1; } C.raw = (C.raw || 0) + dt * r; if (a.kind === 'wind') { a.w = (a.w || 0) + dt; mt = Math.min(loopTime(a.mv, a.w), 8.9); } else mt += dt * r; aimAt(a.aim ? a.aim[0] : -2);
    foeTick(dt); foeTick2(dt); move.events(); const st = slashing(BB, move.foe, mt); trailPut('boss', FA ? FA.J.wt : bossW(BJ.tip), FA ? FA.J.wf : bossW(BJ.fh), st); wingK += (((a.kind === 'wind' || a.kind === 'go' && mt < a.mv.hit[a.mv.hit.length - 1]) && a.mv.wing ? 1 : 0) - wingK) * Math.min(1, dt * 6); for (const q of C.props) q.age += dt; const p = bossPos(); foeP.X = p[0]; foeP.h = Math.max(0, gy - p[1]); foeP.y = gy; });
  foeP.x += (foeP.X - foeP.x) * Math.min(1, dt * 30); C.x = foeP.x; C.y = C.gy; C.props = C.props.filter(q => q.age < q.life);
}

// ---------- 小招的飛行物 ----------
const ESHOT = {
  blade(q, x, y, a) { c.translate(x, y); c.rotate(a + Math.PI); for (const [r, w, col, al] of [[30, .5, css(q.pal.deep), .6], [27, .38, css(q.pal.main), .9], [23, .2, css(q.pal.core), .95]]) moonShape(r, w, col, al); },
  bats(q, x, y) { for (let i = 0; i < 4; i++) { const X = x + i * 24, Y = y + Math.sin(q.age * 22 + i * 2) * 9 - 8, w = 13 * Math.sin(q.age * 40 + i); shape([[X, Y], [X + 12, Y - w], [X + 24, Y - w * .3], [X + 13, Y + 3], [X, Y + 5], [X - 3, Y + 1]], css(q.pal.main)); shape([[X, Y], [X + 12, Y + w * .8], [X + 22, Y + w * .3], [X + 10, Y + 3]], css(q.pal.deep)); dot(X - 1, Y + 1, 3, css(q.pal.core)); } },
  stone(q, x, y) { c.translate(x, y); c.rotate(-q.age * 14); c.globalCompositeOperation = 'source-over'; edgePoly([[-13, -4], [-5, -13], [8, -11], [14, 1], [6, 12], [-8, 11]], '#7d6a58', 1.4); shape([[-5, -13], [8, -11], [2, -2], [-13, -4]], '#ad9880'); },
  crack(q, x, y) { for (let i = 0; i < 6; i++) { const h = (34 - i * 5) * (.7 + .3 * Math.sin(q.age * 44 + i * 2)); shape([[x + i * 19 + 9, y + 6], [x + i * 19 - 2, y + 6 - h], [x + i * 19 - 9, y + 6]], css(i < 2 ? q.pal.core : q.pal.main, .95 - i * .13)); } },
  needle(q, x, y, a) { c.translate(x, y); c.rotate(a); line([[-54, 0], [0, 0]], 2, css(q.pal.main, .5)); shape([[16, 0], [-8, -2.6], [-12, 0], [-8, 2.6]], css(q.pal.core)); },
  thread(q, x, y) { const [x0, y0] = q.o; for (let i = 0; i < 3; i++) { const p = []; for (let m = 0; m <= 10; m++) { const v = m / 10; p.push([lerp(x0, x, v), lerp(y0, y, v) + Math.sin(v * 7 + q.age * 60 + i * 2) * 10 * (1 - v) + (i - 1) * 7 * v]); } line(p, i === 1 ? 3 : 1.4, css(i === 1 ? q.pal.core : q.pal.main, .85)); } },
};
Object.assign(DO, {
  eshot(i, kind, T) {                                    // 從武器尖飛到第 i 個目標格；row 會沿著整排飛過去
    const a = FC.act, row = a.s.mode === 'row', t = a.T[i] || a.T[0], [x0, y0] = spot('e'), low = kind === 'crack', X = row ? tileXY(a.r, 0)[0] - 70 : t[0], Y = t[1] - (low ? 4 : 46), pal = el, arc = kind === 'stone' ? 90 : 6; prop({ layer: kind === 'stone' ? 'base' : 'fx', life: T * (row ? 1.25 : 1), pal, o: [x0, y0], tg: -1, draw(q) { const k = Math.min(1, q.age / (T * (row ? 1.25 : 1))), x = lerp(x0, X, k), y = (low || row ? lerp(y0, Y, Math.min(1, k * 2.4)) : lerp(y0, Y, k)) - Math.sin(k * Math.PI) * arc; c.save(); ESHOT[kind](q, x, y, Math.atan2(Y - y0, X - x0)); c.restore(); } });
  },
  burst(i, kind) { const t = FC.act.T[i]; if (t) burstAt(t[0], t[1], kind, el); },
  fall(i, T) { const t = FC.act.T[i], pal = el; prop({ layer: 'fx', life: T + .25, pal, tg: -1, draw(q) { const k = Math.min(1, q.age / T), y = lerp(t[1] - 330, t[1] - 4, Math.pow(k, 6)), f = q.age > T ? 1 - (q.age - T) / .25 : 1; line([[t[0], -40], [t[0], y - 40]], 1.2, css(pal.core, .7 * f)); shape([[t[0], y], [t[0] - 7, y - 46], [t[0], y - 58], [t[0] + 7, y - 46]], css(pal.core, .95 * f)); } }); },
});
function burstAt(x, y, kind, pal) { const g = gy; gy = y; if (kind === 'rock') { withPal(pal, () => { spike(x, 62, 'rock'); spike(x - 24, 40, 'rock', 0, -.2); }); DO.dust('h', x - hx - meX, 16); } else { withPal(pal, () => sparks(x, y - 30, 22, 340, -1.57, 1.6)); steel(x, y - 34, 96, rand(-.8, .8), 3); splash(x, 10, 260, 0); } gy = g; }

// ---------- 每一格 ----------
const MARKS = []; let FROZEN = false;
let slowF = 1, slowFT = 0; const slowmo = (k, t) => { slowF = k; slowFT = t; };      // 化解成功時全場慢一下
function tickField(dt) {
  if (slowFT > 0) { slowFT -= dt; dt *= slowF; }
  clock += dt; if (BTL) { fightTick(dt); } G.blood += ((G.bloodTo || 0) - G.blood) * Math.min(1, dt * 1.5); FROZEN = !!(BTL && BTL.freeze > 0); el = PAL.light; foeTickF(dt); for (const C of HC) heroTickF(C, dt);
  for (const m of MARKS) m.age += dt; for (let i = MARKS.length - 1; i >= 0; i--) if (MARKS[i].age > MARKS[i].T + .12) MARKS.splice(i, 1); FXC.props.forEach(q => { q.age += dt; }); FXC.props = FXC.props.filter(q => q.age < q.life);
  fieldFx(dt); const R = HC.find(C => C.mono > .01); mono += ((R ? R.mono : 0) - mono) * Math.min(1, dt * 20); dim += ((R ? R.dimR : 0) - dim) * Math.min(1, dt * 20); FD.zoom *= Math.exp(-5 * dt); cam.z = FD.z * (1 + FD.zoom); cam.x = FD.w / 2; cam.y = FD.h / 2;
}
function fieldFx(dt) {                                  // 跟引擎的 fxTick 一樣，只是每個粒子記得自己的地面多高
  for (const q of quads) { q.age += dt; if (q.upd) q.upd(q); } quads = quads.filter(q => q.age < q.life); for (const p of parts) { const g = p.gy || rowY(1); p.age += dt; p.vy += p.g * dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt; if (p.y > g && p.vy > 0 && p.g > 0) { p.vy *= -.35; p.y = g; } }
  parts = parts.filter(p => p.age < p.life); if (parts.length > 700) parts.splice(0, parts.length - 700); for (const o of waves) o.age += dt; waves = waves.filter(o => o.age < .8); light *= Math.exp(-7 * dt); if (light < .06) lightEl = null;
}

// ---------- 地板：大小改變時才重畫 ----------
const floorC = mk(); let floorKey = '';
function paintFloor() {
  const key = [vw, vh, S, px].join(); if (key === floorKey) return; floorKey = key; floorC.width = baseC.width; floorC.height = baseC.height; const g = floorC.getContext('2d'), keep = c, q = S * px * FD.z; c = g; g.setTransform(q, 0, 0, q, 0, 0); const W = FD.w, H = FD.h, hz = FD.hz, top = hz + 30;
  g.fillStyle = '#0b2029'; g.fillRect(0, 0, W, H); const bw = hz * 4.5, bh = bw * bgC.height / bgC.width, bx = W * .76 - bw * .53, by = hz - bh * .995, cut = bh * .77; for (let i = -3; i < 3; i++) { const X = bx + i * bw; if (X > W || X + bw < 0) continue; if (!i) { g.drawImage(bgC, X, by, bw, bh); continue; } g.drawImage(bgC, 0, 0, 2, bgC.height, X, by, bw + 1, bh); g.save(); if (i % 2) { g.translate(X * 2 + bw, 0); g.scale(-1, 1); } g.drawImage(bgC, 0, bgC.height * .77, bgC.width, bgC.height * .23, X - .5, by + cut, bw + 1, bh - cut); g.restore(); }      // 遠山左右鏡射接起來，月亮只留一個
  const sea = g.createLinearGradient(0, hz, 0, top); sea.addColorStop(0, '#1d4552'); sea.addColorStop(1, '#0d2832'); g.fillStyle = sea; g.fillRect(0, hz, W, top - hz); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(180,220,226,${.05 + .09 * H1(i)})`; g.fillRect((H1(i * 3.3) * 1.2 - .1) * W, hz + 2 + H1(i * 9.7) * 26, 20 + H1(i * 7.1) * 90, .8); } const mx = W / 2; g.fillStyle = 'rgba(214,236,232,.10)'; for (let i = 0; i < 9; i++) g.fillRect(mx - 46 + H1(i) * 20, hz + 2 + i * 3, 60 - i * 3, 1.4);
  // 石板：整個畫面都是，玩家能站的九格比較亮
  g.fillStyle = '#0a171d'; g.fillRect(0, top, W, H - top); const s = FD.step, x0 = FD.c0 - s / 2, n0 = -4, n1 = Math.ceil(W / s) + 4, yb = m => m === -1 ? top + 8 : rowY(m - .5); const rows = []; for (let m = -1; rowY(m - .5) < H + 10; m++) rows.push(m); const Q4 = (m, k, i) => { const a = x0 + k * s + i, b = a + s - i * 2, t = yb(m) + i * .55, d = Math.min(H + 40, rowY(m + .5)) - i * .55; return [[skew(a, d), d], [skew(b, d), d], [skew(b, t), t], [skew(a, t), t]]; };
  for (const m of rows) for (let k = n0; k < n1; k++) { const mine = m >= 0 && m < 3 && k >= 0 && k < 3, v = H1(k * 7.3 + m * 13.1), b = mine ? [74, 103, 110] : [44, 58, 66], f = 1 + (v - .5) * .16, t = Q4(m, k, 1.6); if (t[1][0] < -40 || t[0][0] > W + 40) continue; shape(t, css(b.map(n => n / 255 * f))); line([t[3], t[2]], 1.1, 'rgba(200,224,226,.20)'); line([t[0], t[1]], 1.3, 'rgba(3,10,14,.6)');
    for (let i = 0; i < 4; i++) { const a = H1(i * 3 + k * 11 + m), e = H1(i * 5 + k + m * 17), X = lerp(t[0][0], t[1][0], .1 + a * .7), Y = lerp(t[3][1], t[0][1], .15 + e * .7); line([[X, Y], [X + (H1(i + k) - .3) * 34, Y + (H1(i + m) - .5) * 12]], .8, 'rgba(6,18,24,.3)'); } if (v > .72) shape([[t[0][0] + 12 * v, t[0][1]], [t[0][0] + 34 * v, t[0][1]], [t[0][0] + 12 * v + 6, t[0][1] - 12 * v]], 'rgba(8,22,28,.4)'); }
  shape([[0, top], [W, top], [W, top + 8], [0, top + 8]], '#6f8a90'); g.fillStyle = 'rgba(4,12,16,.55)'; g.fillRect(0, top + 8, W, 3);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const t = tileQuad(r, k, 9), L1 = (a, b, d) => { const p = lerpP(a, b, .2), e = lerpP(a, d, .3); line([p, a, e], 1.6, 'rgba(226,240,238,.38)'); }; L1(t[0], t[1], t[3]); L1(t[1], t[0], t[2]); L1(t[2], t[3], t[1]); L1(t[3], t[2], t[0]); }
  const lg = g.createRadialGradient(W * .5, hz + 10, 20, W * .5, hz + 60, W * .62); lg.addColorStop(0, 'rgba(178,214,216,.20)'); lg.addColorStop(.5, 'rgba(110,160,168,.07)'); lg.addColorStop(1, 'rgba(2,8,12,.42)'); g.fillStyle = lg; g.fillRect(0, top, W, H - top); const bt = g.createLinearGradient(0, H * .74, 0, H); bt.addColorStop(0, 'rgba(3,10,14,0)'); bt.addColorStop(1, 'rgba(3,10,14,.72)'); g.fillStyle = bt; g.fillRect(0, H * .7, W, H * .3 + 2); c = keep;
}
const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const ICON = { atk: new Path2D('M20 3 9 14l1.5 1.5L21.5 5zM7 13l4 4-1.5 1.5-4-4zM6.5 16.5 3 20l1 1 3.5-3.5z'), def: new Path2D('M12 2.5 20 5v7c0 5-3.6 8-8 9.5C7.6 20 4 17 4 12V5z'), sup: new Path2D('M12 3a1.5 1.5 0 0 1 1.5 1.7C16.5 5.5 18 8 18 11v4l2 3H4l2-3v-4c0-3 1.5-5.5 4.5-6.3A1.5 1.5 0 0 1 12 3zM9.5 19.5h5a2.5 2.5 0 0 1-5 0z') };
const icon = (k, x, y, s, col) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.fillStyle = col; c.fill(ICON[k]); c.restore(); };
const ellipse = (x, y, r, w, col, a0 = 0, a1 = TAU) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r * .34, 0, a0, a1); c.stroke(); };

function drawMarks() {
  const k = .5 + .5 * Math.sin(clock * 9), b = BTL; for (const m of MARKS) { const t = tileQuad(...m.tile, 5), p = clamp(m.age / m.T, 0, 1), [x, y] = tileXY(...m.tile); shape(t, `rgba(214,60,54,${.16 + .2 * p})`); line([...t, t[0]], 2, `rgba(255,160,140,${.55 + .4 * p})`); ellipse(x, y, FD.step * (.52 - .3 * p), 2.4, `rgba(255,214,196,${.4 + .5 * p})`); }
  if (b && (b.foe.st === 'wind' || b.foe.st === 'go' && b.foe.n < 1)) { if (b.known) for (const T of b.foe.tiles) { const t = tileQuad(...T, 4); c.save(); shape(t, `rgba(200,40,50,${.4 + .16 * k})`); c.beginPath(); t.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.clip(); for (let i = -2; i < 8; i++) line([[t[0][0] + i * 26, t[0][1]], [t[0][0] + i * 26 + 40, t[3][1]]], 6, 'rgba(255,170,150,.34)'); c.restore(); line([...t, t[0]], 2.6, `rgba(255,150,130,${.7 + .3 * k})`); }
    for (const i of b.aim()) { const C = HC[i], R = FD.step * .44; for (let m = 0; m < 4; m++) ellipse(C.x, C.y, R + 3 * k, 4, '#ff7a68', m * TAU / 4 + clock, m * TAU / 4 + clock + .95); } }
  if (UIS.sel >= 0 && b && !b.over && HC[UIS.sel] && !HC[UIS.sel].down) { const C = HC[UIS.sel]; ellipse(C.to[0], C.to[1], FD.step * .38, 2.6, 'rgba(255,255,255,.9)'); } if (UIS.drag) for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const t = tileQuad(r, q, 5), on1 = UIS.hover && UIS.hover[0] === r && UIS.hover[1] === q; shape(t, `rgba(243,234,210,${on1 ? .42 : .1})`); line([...t, t[0]], on1 ? 3 : 1.4, 'rgba(243,234,210,.8)'); }
}
const greens = mk(), grx = greens.getContext('2d');      // 遮罩：角色紅、敵人綠（給火焰判斷誰在前面、誰要被照亮）
function maskPut(buf, x, y, foeSide) { const g = foeSide ? grx : mcx, q = S * px * cam.z * .5; g.setTransform(q, 0, 0, q, (vw / 2 - cam.x * cam.z + sx) * S * px * .5, (vh / 2 - cam.y * cam.z + sy) * S * px * .5); g.drawImage(buf.a, x - buf.x, y - buf.y, buf.w, buf.h); }
function drawHeroF(C) {
  if (!C.J) return; c.fillStyle = 'rgba(1,7,10,.5)'; c.beginPath(); c.ellipse(C.x, C.y + 2, 32 - Math.min(14, C.h * .08), 9, 0, 0, TAU); c.fill(); if (C.glow > .05) { const g = c.createRadialGradient(C.x, C.y - 60, 4, C.x, C.y - 60, 90); g.addColorStop(0, css(C.ch.pal.main, .5 * C.glow)); g.addColorStop(1, css(C.ch.pal.main, 0)); c.fillStyle = g; c.fillRect(C.x - 90, C.y - 150, 180, 170); }
  load(C); lp = light > .3 ? lp : [1e4, 0]; const hide = C.gone || C.move && C.move.legacy && isM(RIFT) && on(.52, 3.03); if (C.move && !hide) drawSkillHero(); else if (!hide) sprite(() => hero(J), hx + meX, gy + meY, C.hurt * .7, 0, 0, C.down ? null : null); if (!hide) maskPut(BUF[isStick(C.ch) ? 1 : 0], hx + meX, gy + meY, 0); if (C.shades.length) drawShades(); for (const s of swords) drawSword(s); store(C);
}
function drawFoeF() {
  const C = FC; c.fillStyle = 'rgba(1,7,10,.55)'; c.beginPath(); c.ellipse(foeP.x, foeP.y + 2, 48 - Math.min(20, foeP.h * .1), 13, 0, 0, TAU); c.fill(); load(C); const a = C.act, [x, y] = bossPos(); lp = light > .3 ? lp : [-1e4, 0]; if (wingK > .03) drawWings(x + 4, y - 88, wingK, .62, 0); foeSprite(); maskPut(BUF[FA ? 2 : 0], x, y, 1); if (a && a.kind === 'go' && a.move) move = C.move; store(C);
}
function propsOf(L) { for (const C of [FC, ...HC, FXC]) { if (!C || !C.props.some(q => q.layer === L)) continue; load(C); for (const q of C.props.slice()) if (q.layer === L) { if (C === FC && q.tg !== -1) aimAt(q.tg); c.save(); q.draw(q); c.restore(); } store(C); } }
function drawField() {
  if (!FC) return; paintFloor(); const q = S * px, b = BTL; c = base; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (FD.zoom > .002 || sx || sy) { c.fillStyle = '#071218'; c.fillRect(0, 0, baseC.width, baseC.height); const z = 1.008 + FD.zoom; c.setTransform(z, 0, 0, z, baseC.width * (1 - z) / 2 + sx * q, baseC.height * (1 - z) / 2 + sy * q); } c.drawImage(floorC, 0, 0); if (G.blood > .02) { c.setTransform(q, 0, 0, q, 0, 0); drawRedMoon(vw * .76, FD.hz * FD.z * .3, FD.z * .36); }
  const w = baseC.width >> 1, h = baseC.height >> 1; for (const m of [maskC, greens]) if (m.width !== w || m.height !== h) { m.width = w; m.height = h; } for (const g of [mcx, grx]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); }
  view(); drawMarks(); propsOf('back'); const L = [...HC.map(C => [C.y, () => drawHeroF(C)]), [foeP.y - 1, drawFoeF]].sort((m, n) => m[0] - n[0]); SPK = .92; for (const [, f] of L) f(); SPK = 1; propsOf('base'); parts2(true); drawBits(); if (b) for (const C of HC) drawTag(C, b.team[C.i]);
  mcx.setTransform(1, 0, 0, 1, 0, 0); mcx.globalCompositeOperation = 'source-in'; mcx.fillStyle = '#ff0000'; mcx.fillRect(0, 0, w, h); grx.setTransform(1, 0, 0, 1, 0, 0); grx.globalCompositeOperation = 'source-in'; grx.fillStyle = '#00ff00'; grx.fillRect(0, 0, w, h); mcx.globalCompositeOperation = 'source-over'; mcx.drawImage(greens, 0, 0); mcx.globalCompositeOperation = 'destination-over'; mcx.fillStyle = '#000'; mcx.fillRect(0, 0, w, h); mcx.globalCompositeOperation = 'source-over';
  c = fx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, fxC.width, fxC.height); view(); c.globalCompositeOperation = 'lighter'; for (const C of HC) { load(C); if (C.act) { swordFx(); if (C.shades.length) shadeFx(); trailFx('fox', C.ch.pal, .75, isStick(C.ch) ? .3 : .9); } store(C); } trailFx('boss', FOE.pal, .9); const a = FC.act; if (a && (a.kind === 'wind' || a.kind === 'go' && a.t < a.win * .55)) { load(FC); windProps(FOE, a.mv, ...bossPos(), a.kind === 'wind' ? Math.min(1, a.t * 1.6) : 1, clock, FA); store(FC); }
  if (b && RING && b.foe.st === 'wind') { const k = clamp(b.foe.t / b.foe.dur, 0, 1), R = lerp(190, 62, k); c.strokeStyle = `rgba(255,236,200,${.35 + .55 * k})`; c.lineWidth = 3 + 4 * k; c.beginPath(); c.arc(foeP.x, foeP.y - foeP.h - 80, R, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,236,200,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(foeP.x, foeP.y - foeP.h - 80, 62, 0, TAU); c.stroke(); }
  if (b) for (const C of HC) { const u1 = b.team[C.i]; if (u1.sh >= 1 && !C.down) { const y = C.y - C.h - 54, a = Math.min(1, u1.sh / 24); c.strokeStyle = `rgba(140,205,250,${.16 + .3 * a})`; c.lineWidth = 2.4; for (const [p, q] of [[-.9, .9], [2.3, 4]]) { c.beginPath(); c.arc(C.x, y, 60, p, q); c.stroke(); } } } propsOf('fx'); parts2(false); c.globalCompositeOperation = 'source-over';
  // 合成。裂空要用到狐耳劍士的狀態，其他時候不需要主角的
  const R = HC.find(C => C.move && C.move.legacy && C.move.name === RIFT); if (R) { load(R); const y = gy + bY; gy = 1e5; bY = y - 1e5; drawGl(); u.setTransform(1, 0, 0, 1, 0, 0); CTX = null; } else { move = null; gy = 1e5; el = PAL.light; drawGl(); } gy = rowY(1); CTX = null;
}
function drawTag(C, h) {                                 // 腳下的血條和職業
  const w = 66, x = C.x, y = C.y + 15; if (C.act && C.act.stage && C.act.ph === 'play') return; c.fillStyle = 'rgba(3,10,14,.8)'; c.fillRect(x - w / 2 - 1.5, y - 1.5, w + 3, 8); c.fillStyle = h.hp / h.max > .35 ? '#cfe6d6' : '#ff8d7a'; c.fillRect(x - w / 2, y, w * h.hp / h.max, 5); if (h.sh >= 1) { c.fillStyle = '#8fd0ff'; c.fillRect(x - w / 2, y - 4, w * Math.min(1, h.sh / 40), 2.6); } c.fillStyle = '#f3ead2'; c.beginPath(); c.arc(x - w / 2 - 9, y + 2, 9.5, 0, TAU); c.fill(); icon(h.job, x - w / 2 - 9, y + 2, 14, '#132029');
}
let RING = false;
function pickAt(x, y) {                                 // 點到誰、點到哪一格（輸入是螢幕的邏輯座標）
  const X = (x - vw / 2) / cam.z + cam.x, Y = (y - vh / 2) / cam.z + cam.y; let best = null, bd = 1e9; for (const C of HC) { const dx = Math.abs(X - C.to[0]), dy = C.to[1] + 16 - Y; if (dx < 48 && dy > 0 && dy < 138) { const d = dx - C.to[1] * .2; if (d < bd) { bd = d; best = C.i; } } }
  let tile = null; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const t = tileQuad(r, k), v = (Y - t[3][1]) / (t[0][1] - t[3][1]); if (v >= 0 && v < 1 && X >= lerp(t[3][0], t[0][0], v) && X < lerp(t[2][0], t[1][0], v)) tile = [r, k]; } return { hero: best, tile };
}
