// ==================== 遊戲流程：抽板子 → 躲完 → 勾鎖 → 演出 → 暈眩 → 下一條血 ====================
// G.st 是現在在哪一步：menu 選單、intro 準備、fight 躲板子、orb 球亮了、rage 暴走變身、pull 勾鎖、dive 撞下去、fall 掉到湖面、cine 演出、back 回到橋上、stun 她暈眩、art 立繪鑒賞、end 結尾、win 贏了、dead 輸了
const G = {
  st: 'menu', t: 0, ev: {}, paused: false, mode: 'normal', bars: [], no: 0, tries: 0, hits: 0, time: 0, prac: null, last: '', banner: null,
  bx: SPOT.R, by: -RH, bf: 1, bu: 1, bpose: 'bidle', bsmear: 0, clip: null, ct: 0, rot: 0, hop: 0, busy: 0, blink: 0, hpK: 1, hpMin: 0,      // 她的位置、面向、姿勢
  orb: 0, orbShow: 0, flecks: [], hook: null, seen: {}, tipT: 0, dark: 0, blood: 0, moon: 0, noFloor: 0, rage: 0, left: 0, burn: 0,             // rage：血條歸零後的暴走、left：還要連打幾個板子、burn：那條火燒到哪裡　 小球、提示、天色
};
const FLY = ['pull', 'dive', 'fall', 'cine', 'back', 'dead', 'end', 'win'];                                        // 這些時候不能操作
const go = st => { G.st = st; G.t = 0; G.ev = {}; buttons(); }, at = (id, t, f) => { if (G.t >= t && !G.ev[id]) { G.ev[id] = 1; f(); } };
const barNo = () => G.prac ? G.prac.bar : G.rage ? boardsOf(G.mode).length : G.bars[G.no], isLast = () => !G.prac && G.no === G.bars.length - 1, skillOf = k => G.rage ? MODES[G.mode].finale ? FINALE : RIFT : isLast() ? '瞬斬' : SKILL_ORDER[k % SKILL_ORDER.length];      // 招式照順序放；打光最後一條血用瞬斬（切開後她就暴走），暴走後的最後一擊才是大招
const paceNow = () => { const M = MODES[G.mode], n = M.bars.length; return lerp(M.pace[0], M.pace[1], n > 1 ? clamp((G.prac ? M.bars.indexOf(G.prac.bar) < 0 ? n - 1 : M.bars.indexOf(G.prac.bar) : G.no) / (n - 1), 0, 1) : 0) * boardsOf(G.mode)[barNo() - 1].haste; };

function clean() { run = null; swords = []; bats = []; quads = []; scars = []; G.flecks = []; move = null; G.hook = null; }
function placeAll() {                                  // 兩個人回到橋上的起始位置
  Object.assign(player, { x: MX() - 120, vx: 0, h: 0, vh: 0, side: 1, jumps: 0, face: 1, ang: 0, spin: 0, inv: 0, hurt: 0, pose: null, abs: null, dive: 0, air: 0, wantJ: 0, wantF: 0 });
  Object.assign(G, { bx: SPOT.R, by: -RH, bf: 1, bu: 1, bpose: 'bidle', bsmear: 0, clip: null, rot: 0, hop: 0, busy: 0, blink: 0, orb: 0, orbShow: 0, dark: 0, moon: 0, noFloor: 0, goal: null, wing: 0, perchT: 0, roar: 0, idle: 0 }); foe.gone = 0; foe.vis = 1; foe.ink = 0; FOX.at = {}; BOSS.at = {}; BB.v = null; Object.assign(BM, { x: 0, y: 0, vx: 0, vy: 0 });
}
function startGame(mode, from = 0) {
  Object.assign(G, { mode, bars: MODES[mode].bars, no: from, tries: 0, hits: 0, time: 0, prac: null, show: 0, seen: {}, last: '', rage: 0 }); player.max = player.hp = MODES[mode].hp; foe.hp = foe.lag = 1 - from / G.bars.length; startBar();
}
function startBar() { if (G.rage) { startRage(1); return; } clean(); placeAll(); player.hp = player.max; panel(null); tip(''); go('intro'); }                 // 從這條血的開頭開始（死掉重來也是這裡）
function practice(bar, board) { Object.assign(G, { prac: { bar, board, n: 0 }, bars: [], no: 0, hits: 0, seen: { moon: 1, rush: 1, near: 1, cut: 1, shade: 1 }, rage: 0, burn: 1 }); player.max = player.hp = MODES[G.mode].hp; foe.hp = foe.lag = 1; startBar(); }
function watchFinale() { Object.assign(G, { prac: null, mode: 'hard', bars: MODES.hard.bars, no: MODES.hard.bars.length - 1, rage: 1, burn: 0, hits: 0, tries: 0, time: 0, show: 1 }); player.max = player.hp = MODES.hard.hp; foe.hp = foe.lag = 1 / G.bars.length; clean(); placeAll(); panel(null); player.abs = null; G.bx = G.by = 0; G.hpK = 0; G.hpMin = 0; foe.hp = 0; startMove(FINALE); go('cine'); }
function nextBoard() {                                 // 從這條血的 5 個板子抽 1 個，不會連續兩次一樣
  const B = boardsOf(G.mode)[barNo() - 1], L = B.boards, pool = L.filter(d => d.name !== G.last), d = G.prac ? L[G.prac.board - 1] : pool[Math.floor(Math.random() * pool.length)]; G.last = d.name; if (!G.rage) G.orb = 0; G.orbShow = 0;
  G.banner = { t: 0, a: G.prac ? raging() ? '練習　暴走' : `練習　第 ${barNo()} 條血` : G.rage ? '血條歸零' : `第 ${G.no + 1} 條血`, b: `${B.theme}・${d.name}` }; startBoard(d, paceNow()); go('fight');
}
const onAttack = name => { if (TIPS[name] && !G.seen[name] && !raging()) { G.seen[name] = 1; tip(TIPS[name]); G.tipT = 2.8; } };

function coach() {                                     // 練習的時候，畫面下方直接寫這一段要怎麼躲
  const L = run && run.def.steps.talk; if (!G.prac || !L) return; let k = -1; while (k + 1 < L.length && L[k + 1][0] <= run.t) k++; if (k !== run.said) { run.said = k; tip(k < 0 ? '' : `躲法：${L[k][1].join(' → ')}`); G.tipT = 0; }
}
function fightTick(dt) {
  coach();
  const done = boardTick(dt); boardHits(); if (G.st !== 'fight') return; const all = G.rage ? MODES[G.mode].rage : 1, part = (all - Math.max(G.left, 1) + clamp(run.t / run.total, 0, 1)) / all, k = Math.min(7, Math.floor((G.rage ? part : run.t / run.total) * 7.2)); if (raging()) G.burn = Math.max(0, 1 - (G.rage ? part : run.t / run.total));
  if (k > G.orb) { G.orb = k; for (let i = 0; i < 6; i++) G.flecks.push({ x: player.x + rand(-60, 60), y: RY() + rand(-50, 50), o: rand(-60, 60), t: -i * .03, life: .55 }); }
  if (done && G.rage && --G.left > 0) { run = null; nextBoard(); run.t = -.7; rageRoar(); return; }                                         // 暴走：打完一個板子馬上接下一個
  if (done) { bossHome(); run = null; G.orb = 7;
    if (G.prac) { const n = G.hits - G.prac.n; G.prac.n = G.hits; G.banner = { t: 0, a: '練習', b: n ? `這次被打中 ${n} 次，再來一次` : '全部躲過！再來一次' }; go('again'); } else { G.burn = 0; go('orb'); tip(G.rage ? '她燒完了，按「勾鎖」了結她' : '球亮了，按「勾鎖」飛過去'); } }
}
function gameTick(dt) {
  const p = player, st = G.st; G.t += dt; if (!['menu', 'dead', 'win', 'art'].includes(st)) G.time += dt; if (G.banner && (G.banner.t += dt) > 2.4) G.banner = null; if (G.tipT > 0 && (G.tipT -= dt) <= 0 && st !== 'orb') tip('');
  G.dark = Math.max(0, G.dark - dt * 4); G.ecl = (G.ecl || 0) + ((raging() && !move && (st !== 'rage' || G.t > 1) ? 1 : 0) - (G.ecl || 0)) * Math.min(1, dt * 2.2); for (const f of G.flecks) f.t += dt; G.flecks = G.flecks.filter(f => f.t < f.life);
  const red = ['menu', 'end', 'win'].includes(st) ? 0 : raging() ? 1.27 : G.prac ? (G.prac.bar - 1) / 14 : barNo() ? (barNo() - 1) / 14 : 0, mn = raging() && (st !== 'rage' || G.t > .3) ? .8 : 0; if (st === 'art') artTick(dt); else if (move !== FINALE && !((st === 'end' || st === 'win') && MODES[G.mode].finale)) { G.blood += (Math.min(1, Math.pow(red, 1.5) * .7) - G.blood) * Math.min(1, dt * 1.5); G.moon += (mn - G.moon) * Math.min(1, dt * (mn ? 1.6 : 3)); }
  if (st === 'rage') rageTick(dt);
  if (['menu', 'intro', 'fight', 'orb', 'stun', 'again'].includes(st) || st === 'rage' && !p.abs) { if (st === 'menu') key.l = key.r = 0; playerTick(dt); }
  if (['menu', 'intro'].includes(st) && !G.clip && (G.nb = (G.nb == null ? 2.5 : G.nb) - dt) < 0) { G.nb = rand(4, 8); act('bored'); }
  if (st === 'intro' && G.t > .9) nextBoard();
  if (st === 'again' && G.t > 1.1) nextBoard();
  if (st === 'fight') fightTick(dt);
  if (st === 'orb') { G.orbShow = Math.min(1, G.orbShow + dt * 3); p.inv = Math.max(p.inv, .05); act(G.rage ? 'kneel' : 'bidle'); const [x, y] = orbPos(); if (Math.random() < dt * 9) Q({ k: 12, x: x + rand(-2, 2), y: y - 15, w: 20, h: 30, life: .55, a: .9, ax: [.66, .55, .03, 0] }); if (Math.random() < dt * 40) add({ k: 'sp', x: x + rand(-8, 8), y, vx: rand(-20, 20), vy: -rand(40, 120), g: -60, drag: .8, size: rand(.5, 1.2), life: rand(.3, .8) }); glow(x, y, .5); }
  if (st === 'pull') {                                 // 勾到球 → 被拉過去（全程無敵）
    const [x, y] = orbPos(); if (G.t < .07) G.hook.q = G.t / .07; else { G.hook.q = 1; const q = clamp((G.t - .07) / .15, 0, 1), e = q * q; p.abs = [lerp(G.hook.s[0], x, e), lerp(G.hook.s[1], y + 48, e)]; G.hook.from = [p.abs[0] + 12, p.abs[1] - 60]; poseTo(P.dash, dt); sparks(p.abs[0], p.abs[1] - 48, 2, 200, Math.PI, .6);
      if (q >= 1) { go('dive'); G.hook = null; stop = .06 * HITSTOP; sparks(x, y, 80, 640, 0, 1.4); flameArc({ x, y, w: 70, h: 66, life: .45, ax: [-2.6, .9, .7, .45] }); for (let i = 0; i < 8; i++) add({ k: 'rock', x, y, vx: rand(-200, 260), vy: rand(-260, 60), g: 700, size: rand(1.5, 4), life: .8, rot: rand(0, 6), vr: rand(-9, 9) }); glow(x, y, 1.5); punch(10, 4); } } }
  if (st === 'dive') {                                 // 從球衝向她，把她從橋上打下去
    const [x, y] = orbPos(), bx = ex + G.bx - 34, q = clamp(G.t / .1, 0, 1); p.abs = [lerp(x, bx, q), lerp(y + 48, RY(), q * q)]; poseTo(q < .6 ? P.over : P.strike, dt); act('guard'); G.goal = null; G.by += (-RH - G.by) * Math.min(1, dt * 20);
    if (q >= 1) { const k = skillOf(G.no); G.hpK = 1 / G.bars.length / (k === FINALE ? .66 : HITS[k]); G.hpMin = isLast() ? 0 : 1 - (G.no + 1) / G.bars.length; go('fall'); flameArc({ x: bx + 20, y: RY() - 60, w: 112, h: 104, life: .55, ax: [-2.6, .95, .72, .55] }); steel(bx + 34, RY() - 60, 100, .7, 3); sparks(bx + 34, RY() - 60, 70, 640, .8, .8); chop(120, .1, 8, 14, 0); foe.hurt = 1; punch(9, 14); G.f0 = [G.bx, p.abs[0], p.abs[1]]; } }
  if (st === 'fall') {
    const q = clamp(G.t / .3, 0, 1); act('fly'); G.bx = lerp(G.f0[0], 0, q); G.by = -RH * (1 - q * q); p.abs = [lerp(G.f0[1], hx, q), lerp(G.f0[2], gy, q * q) - Math.sin(q * Math.PI) * 26]; G.rot = -1.9 * ss(0, 1, q); poseTo({ ...P[q < .8 ? 'ball' : 'crouch'], rot: q < .8 ? TAU * ss(0, .8, q) : TAU }, dt, 1.2, 'fall');
    if (q >= 1) { splash(ex, 60, 560, .4); splash(ex, 40, 460, -.8); water(ex, 130, 104, 1, 1); water(ex, 70, 120, .85, 0, { beh: 1 }); splash(hx, 20, 300, -.6); punch(0, 15); wave(ex, gy - 40, .012, 1.2); G.by = G.bx = G.rot = 0; p.abs = null; tip(''); startMove(skillOf(G.no)); go('cine'); } }
  if (st === 'cine') {
    if (isLast() && !G.rage && mt > 1.5) { startRage(); return; }                                                // 血條打光了：她沒有倒下
    if (G.rage && isM(RIFT) && mt > 5.6) move = null;                                                           // 最後一下：她沒有再站起來
    if (!move) { foe.hp = Math.max(0, 1 - (G.no + 1) / G.bars.length); p.side = 1; p.ang = 0; p.face = 1; p.air = 0; p.h = 0; p.spin = 0; FOX.at = {}; p.pose = toPose(PB);
      if (G.rage) { p.abs = [hx + meX, gy]; G.bx = bX; G.by = 0; act('kneel'); go('end'); } else { go('back'); splash(hx, 30, 420, 0); water(hx, 60, 60, .7, 0); } } }
  if (st === 'back') { const q = clamp(G.t / .42, 0, 1), s = Math.sin(q * Math.PI) * 60; p.abs = [lerp(hx, MX() - 90, q), lerp(gy, RY(), q) - s]; poseTo({ ...P[q < .25 ? 'leap' : q < .8 ? 'ball' : 'drop'], rot: TAU * ss(.12, .85, q) }, dt, 1.2, 'back'); G.rot = -TAU * ss(.05, .9, q); G.bx = lerp(0, SPOT.R, q); G.by = -RH * q - s * .7; act(q < .8 ? 'fly' : 'kneel'); if (q >= 1) { p.x = p.abs[0]; p.abs = null; G.rot = 0; BB.v[12] = PB.v[12] = 0; BB.src = PB.src = null; PB.qs += 3.5; BB.qs += 4; puff(p.x, 14, 1); puff(ex + G.bx, 14, 1); p.hp = Math.min(p.max, p.hp + TUNE.heal); G.orb = 0; go('stun'); tip(`她暈了 ${TUNE.stun} 秒，喘口氣`); } }
  if (st === 'stun') { act('kneel'); if (G.t > TUNE.stun) { tip(''); G.no++; act('bidle'); nextBoard(); } }
  if (st === 'end' || st === 'win') poseTo(P.noto, dt);
  if (st === 'end') {                                  // 她化成蝙蝠飛走
    at('s', MODES[G.mode].finale ? 0 : .7, () => { if (!foe.gone) { scatter(60, 40, -200); sparks(ex + G.bx, gy - 60, 40, 420, -1.57, 1.2); } }); at('w', MODES[G.mode].finale ? .9 : 2, () => { if (!G.show) saveBest(); go('win'); panel(G.show ? 'menu' : 'win'); if (G.show) { G.show = 0; toMenu(); } }); }
  if (st === 'dead') { act('sheath'); p.vh += 1500 * dt; p.abs[1] += p.vh * dt; p.abs[0] += p.vx * dt * .4; p.spin += dt * 4 * -p.face; poseTo(P.fly, dt); p.ang = 0; if (p.abs[1] > gy + 30 && !G.ev.w) { G.ev.w = 1; water(p.abs[0], 96, 84, .95, 1); splash(p.abs[0], 60, 520, 0); punch(0, 8); G.t = Math.max(G.t, 1.21); } at('p', 1.7, () => { tip(''); panel('dead'); }); }
  if (st !== 'cine') playerSoft(dt);
}
function playerDown() { run = null; go('dead'); }
function toMenu() { clean(); placeAll(); G.show = 0; G.rage = 0; G.prac = null; G.bars = []; G.no = 0; foe.hp = foe.lag = 1; player.max = player.hp = MODES[G.mode].hp; G.banner = null; tip(''); go('menu'); panel('menu'); }
const gameCam = () => { const m = MX(), z = TUNE.zoom; if (G.st === 'art') return ART.cam; if (G.st === 'rage' && G.t > .75 && G.t < 2.03) { const k = ss(.75, 2, G.t); return [m + 110 - 20 * k, RY() - 165, .6 + .34 * k]; } if (G.st === 'pull' || G.st === 'dive') { const [x, y] = centre(); return [x + 40, y + 20, .8]; } if (G.st === 'fall') return [m + 10, gy - 100, .98]; if (G.st === 'end' || G.st === 'win') return [m + 30, gy - 88, 1.1]; return [m - 50, RY() - vh * (.685 - .5) / z, z]; };      // 平常鏡頭完全固定

// ---------- 能量小球：一開始是燒黑的石頭，躲得越久裂得越亮 ----------
const orbPos = () => [MX() + 135, RY() - 240 + 92 * G.orbShow + Math.sin(clock * 1.6) * 3], CR = Array.from({ length: 7 }, (_, i) => { const a = i * 2.39; return [[Math.cos(a) * 2, Math.sin(a) * 2], [Math.cos(a + .35) * 7, Math.sin(a + .35) * 7], [Math.cos(a + .1) * 13, Math.sin(a + .1) * 13]]; });
const orbOn = () => ['intro', 'fight', 'orb', 'pull', 'dead', 'again'].includes(G.st) && !G.prac;
function drawOrb() { if (!orbOn()) return; const [x, y] = orbPos(); c.save(); c.translate(x, y); c.scale(2.2, 2.2); c.rotate(Math.sin(clock * .7) * .2); const p = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, r = 13 + Math.sin(i * 5.1) * 1.4; return [Math.cos(a) * r, Math.sin(a) * r]; }); shape(p, '#2a1d1c'); shape(p.slice(5, 10), '#6d5650'); shape(p.slice(0, 4), '#160e10'); c.restore(); }
function orbFx() {
  if (!orbOn()) return; const [x, y] = orbPos(), k = G.orb / 7; c.save(); c.translate(x, y); c.scale(2.2, 2.2); c.rotate(Math.sin(clock * .7) * .2); CR.forEach((l, i) => { if (i < G.orb) { line(l, 2.2, css(el.main, .8)); line(l, .9, css(el.core, .9)); } }); c.restore();
  if (k > 0) { const g = c.createRadialGradient(x, y, 0, x, y, 33 + k * 37); g.addColorStop(0, css(el.main, .12 + k * k * .5)); g.addColorStop(1, css(el.main, 0)); c.fillStyle = g; c.fillRect(x - 72, y - 72, 144, 144); }
  for (const f of G.flecks) { const q = clamp(f.t / f.life, 0, 1), e = q * q, X = lerp(f.x, x, e) + Math.sin(q * Math.PI) * f.o, Y = lerp(f.y, y, e) - Math.sin(q * Math.PI) * 40, q2 = Math.max(0, q - .08), e2 = q2 * q2; line([[lerp(f.x, x, e2) + Math.sin(q2 * Math.PI) * f.o, lerp(f.y, y, e2) - Math.sin(q2 * Math.PI) * 40], [X, Y]], 1.5, css(el.core, .9)); }
  if (G.hook) { const [x0, y0] = G.hook.from, q = G.hook.q, X = lerp(x0, x, q), Y = lerp(y0, y, q), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([lerp(x0, X, t), lerp(y0, Y, t) + Math.sin(t * 9 + clock * 50) * 5 * (1 - q) * t]); } line(pts, 3, css(el.main, .6)); line(pts, 1.1, css(el.core, 1)); }
}
