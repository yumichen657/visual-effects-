// ==================== 把規則的事件演出來 ====================
// rules.js 只回傳「發生了什麼」，這裡照順序一件一件播：切到拉近的畫面、跳傷害數字、回到格子
let BTL = null, BUSY = false, FASTFWD = false; const V1 = { hp: [], sh: [], foe: 0, foeLag: 0, poise: 0 }; const OPT = { fast: false };
const WAITS = []; let NOWT = 0; const wait = s => new Promise(r => WAITS.push([NOWT + s, r]));      // 跟著遊戲時間走的等待，加速時會一起變快
const FADE = { k: 0, to: 0, sp: 9 }; const fadeTo = async (v, s = .1) => { FADE.to = v; FADE.sp = 1 / s; await wait(s); };
let POPS = [], TOT = null;
const pop = (x, y, text, o = {}) => POPS.push(Object.assign({ x, y, text, age: 0, life: 1, size: 17, col: '#fff', w: MODE === 'cut' ? 1 : 0, vx: rand(-14, 14) }, o));
const baseSpeed = () => OPT.fast ? 1.5 : 1;
function tickOver() {}
const tickRaw = tickFrame; tickFrame = function (raw) { const d = Math.min(raw, .05) * SPEED; NOWT += d; for (let i = WAITS.length - 1; i >= 0; i--) if (WAITS[i][0] <= NOWT) WAITS.splice(i, 1)[0][1](); FADE.k += clamp(FADE.to - FADE.k, -d * FADE.sp, d * FADE.sp); for (const p of POPS) p.age += d; POPS = POPS.filter(p => p.age < p.life); if (TOT) TOT.age += d; V1.foeLag += (V1.foe - V1.foeLag) * Math.min(1, d * 3); tickRaw(raw); };
function drawOver() {
  u.textAlign = 'center'; u.textBaseline = 'middle'; u.lineJoin = 'round';
  for (const p of POPS) { let x = p.x, y = p.y; if (p.w) { if (MODE !== 'cut') continue; x = (x - cam.x) * cam.z + vw / 2; y = (y - cam.y) * cam.z + vh / 2; } else if (MODE === 'cut') continue; const k = p.age / p.life, s = p.size * (1 + .9 * Math.exp(-p.age * 16)); x += p.vx * p.age * 1.6; y -= 30 * (1 - Math.exp(-p.age * 3.4)); u.globalAlpha = Math.min(1, (1 - k) * 3.2); u.font = `900 ${s}px "Noto Sans TC",sans-serif`; u.lineWidth = s * .24; u.strokeStyle = 'rgba(6,14,19,.92)'; u.strokeText(p.text, x, y); u.fillStyle = p.col; u.fillText(p.text, x, y); } u.globalAlpha = 1;
  if (MODE === 'cut' && TOT && TOT.n > 1) { const s = 25 * (1 + .35 * Math.exp(-TOT.age * 14)), x = vw - 62, y = 78; u.font = `900 ${s}px "Noto Sans TC",sans-serif`; u.lineWidth = 5; u.strokeStyle = 'rgba(6,14,19,.9)'; u.strokeText(TOT.v, x, y); u.fillStyle = '#ffd9a0'; u.fillText(TOT.v, x, y); u.font = '700 10.5px "Noto Sans TC",sans-serif'; u.lineWidth = 3; u.strokeText(`${TOT.n} 下`, x, y + 20); u.fillStyle = '#f3ead2'; u.fillText(`${TOT.n} 下`, x, y + 20); }
  if (FADE.k > .004) { u.fillStyle = `rgba(4,10,14,${FADE.k})`; u.fillRect(-1, -1, vw + 2, vh + 2); }
}
const clearFx = () => { parts = []; quads = []; waves = []; PROPS.length = 0; bats = []; swords = []; TRAIL.fox.length = TRAIL.boss.length = 0; dim = mono = flash = shake = stop = ca = bars = 0; kick = [0, 0]; sev = null; EXTRA = []; };

// ---------- 切換畫面 ----------
async function toCut(start) {                           // 進入拉近的畫面；start(完成時呼叫)
  if (MODE === 'board' || FADE.k < .5) await fadeTo(1, .1); POPS = []; TOT = null; clearFx(); UI.cine(true); const done = new Promise(r => start(r)); SPEED = FASTFWD ? 4 : baseSpeed(); fadeTo(0, .12); await done; if (!FASTFWD) await wait(.02);
}
async function toBoard(late = true) { if (MODE === 'board') return; await fadeTo(1, .09); clearFx(); MODE = 'board'; move = null; FASTFWD = false; SPEED = baseSpeed(); G.st = 'art'; BB.v = null; foe.gone = 0; foe.vis = 1; bX = bY = 0; for (const U of UNITS) U.A.B.v = null; if (BTL) windTo(BTL.mv, late); el = PAL.light; UI.cine(false); fadeTo(0, .14); await wait(.06); }
const skipCut = () => { if (MODE === 'cut' && BUSY) { FASTFWD = true; SPEED = 4; } };

// ---------- 同步數字 ----------
// 困難不會把落點全部標出來，不然一看就知道是「落」
function syncV() { const b = BTL; if (!b) return; b.team.forEach((h, i) => { V1.hp[i] = h.hp; V1.sh[i] = h.sh; UNITS[i].down = h.hp <= 0; unitTo(i, h.tile); }); V1.foe = b.foe.hp; V1.poise = b.foe.poise; BV.foeDown = b.foe.broken; BV.aim = b.phase === 'play' ? b.aim() : []; BV.tiles = !b.intent || b.phase !== 'play' ? [] : b.diff === 'hard' && !b.known ? BV.aim.map(i => b.team[i].tile) : b.intent.tiles; if (BV.mv !== b.mv) windTo(b.mv, true); UI.draw(); }

// ---------- 每一種事件怎麼演 ----------
const SHOWJOB = { atk: '攻', def: '守', sup: '援' };
const HANDLE = {
  async turn() { await toBoard(); await wait(.1); },
  async draw() { SND.play('card'); },
  async wind(e) { const b = BTL; await toBoard(false); if (e.quick) UI.banner('連擊！只來得及出一張應對牌', 1); SND.play('wind'); if (!OPT.fast || !b.seen[e.mv.id]) await windCut(e.mv, e.quick); await toBoard(true); },
  async skill(e) {
    const h = HEROES[BTL.team[e.i].id], sk = h.skills[e.job][e.k], m = buildSkill(h, sk, e.k), D = e.dmg; let n = 0; const wasVis = MODE === 'cut';
    await toCut(done => { playMove(h, m, done); el = h.pal; UI.caption(h, sk, e.job, e.free); TOT = { v: 0, n: 0, age: 0 }; onHit = (k, x, y, p) => { SND.play('hit', p); if (n >= D.length) return; const last1 = n === (m.hits || []).length - 1; let v = D[n++]; if (last1) while (n < D.length) v += D[n++]; V1.foe = Math.max(0, V1.foe - v); TOT.v += v; TOT.n++; TOT.age = 0; pop(x + rand(-10, 14), y - 26, v, { size: 14 + p * 5, col: p > 2 ? '#ffd08a' : '#fff', life: .9 }); UI.foeBar(); }; }); onHit = null;
    if (e.got.length) { await toBoard(); for (const g of e.got) { const [x, y] = heroXY(g.i), U = UNITS[g.i]; U.glow = 1; if (g.hp) { V1.hp[g.i] = Math.min(BTL.team[g.i].max, V1.hp[g.i] + g.hp); pop(x, y, '+' + g.hp, { col: '#b5f0c4', size: 15 }); } if (g.sh) { V1.sh[g.i] += g.sh; pop(x + (g.hp ? 20 : 0), y - (g.hp ? 12 : 0), '盾 +' + g.sh, { col: '#bfe4ff', size: 13 }); } bMotes(U.X, U.Y, 10, h.pal); bRing(U.X, U.Y, U.Z * .8, h.pal); } SND.play(e.got.some(g => g.hp) ? 'heal' : 'buff'); await wait(.42); }
  },
  async strike(e) {
    const b = BTL, T = b.team, L = T[e.lead], ch = HEROES[L.id], withH = e.with.slice(0, 2).map(i => HEROES[T[i].id]), R = e.res, out = e.out === 'evade' ? 'dodge' : e.out, order = [e.lead, ...e.with]; const cardN = e.tried ? CARDS[e.tried].n : '';
    if (out === 'dodge' && e.out !== 'evade') withH.length = 0;
    await toCut(done => {
      const m = playFoe(FOE, e.mv, ch, out, done, { with: withH, tried: e.tried }); UI.outcome(e, cardN); const X0 = i => heroMid()[0] - (i ? 46 + (i - 1) * 44 : 0);
      onHurt = (k, x, y, p) => { SND.play('hurt', p); order.forEach((i, j) => { const r = R[i]; if (!r || !r.d) return; if (r.dodge) { if (!k) pop(X0(j), y - 46, '閃過', { col: '#d6f5e4', size: 14 }); return; } const v = r.d[k]; if (v == null) return; V1.hp[i] = Math.max(0, V1.hp[i] - v); pop(X0(j) + (j ? 0 : 6), y - 36 - j * 13, v ? '−' + v : '擋住', { col: e.out === 'wrong' ? '#ff9684' : '#ffd6cc', size: e.out === 'wrong' ? 22 : 17, life: 1.1 }); }); UI.draw(); };
      if (out === 'dome' || out === 'block') onHurt = null; const c0 = e.counter; let done1 = 0; onHit = (k, x, y, p) => { SND.play('hit', p); if (!done1 && c0) { done1 = 1; V1.foe = Math.max(0, V1.foe - c0); pop(x, y - 30, c0, { size: 24, col: '#ffd08a' }); UI.foeBar(); } };
      if (out === 'parry') { const E0 = m.events; let f1 = 0; move.events = m.events = function () { E0.call(m); if (!f1 && mt >= e.mv.hit[0]) { f1 = 1; SND.play('parry'); const [x, y] = foeMid(); V1.foe = Math.max(0, V1.foe - c0); pop(x, y - 34, c0, { size: 24, col: '#ffd08a' }); UI.foeBar(); } }; } if (out === 'block') { const E0 = m.events; let n = 0; move.events = m.events = function () { E0.call(m); if (n < e.mv.hit.length && mt >= e.mv.hit[n]) { n++; SND.play('block'); } }; } if (out === 'dome') SND.play('dome'); if (out === 'dodge' || out === 'spread') SND.play('slash');
    });
    onHurt = onHit = null; if (e.thorn) { await toBoard(); const [x, y] = foeXY(); V1.foe = Math.max(0, V1.foe - e.thorn); pop(x, y, '反擊 ' + e.thorn, { size: 18, col: '#ffd08a' }); SND.play('hit', 2); foe.hurt = 1; UI.foeBar(); await wait(.4); }
    const gain = { dome: ['每個人 +10 護盾'], spread: ['氣 +2'], dodge: ['下一招 +60%'], block: ['抽 1 張牌'] }[e.out]; if (gain) { await toBoard(); for (const i of e.out === 'dodge' ? [e.lead] : T.filter(h => h.hp > 0).map(h => h.i)) { const [x, y] = heroXY(i); if (e.out === 'dome') { V1.sh[i] += 10; pop(x, y, '盾 +10', { col: '#bfe4ff', size: 13 }); } else if (e.out === 'dodge') pop(x, y, '下一招 +60%', { col: '#ffd08a', size: 13 }); UNITS[i].glow = 1; } UI.toast(gain[0]); SND.play('buff'); await wait(.4); }
    const down = Object.keys(R).filter(i => R[i].down); if (down.length) { await toBoard(); for (const i of down) { UNITS[i].down = 1; UI.toast(`${HEROES[T[i].id].name}倒下了`); } SND.play('down'); await wait(.5); }
  },
  async burn(e) { await toBoard(); if (!e.d) return; const [x, y] = foeXY(); V1.foe = Math.max(0, V1.foe - e.d); pop(x, y, '毒 ' + e.d, { col: '#cdf08a', size: 16 }); foe.hurt = .5; UI.foeBar(); await wait(.3); },
  async bleed(e) { await toBoard(); const [x, y] = heroXY(e.i); V1.hp[e.i] = Math.max(0, V1.hp[e.i] - e.d); pop(x, y, '流血 −' + e.d, { col: '#ff9684', size: 13 }); UNITS[e.i].hit = 1; await wait(.25); },
  async poise(e) { V1.poise = e.n; UI.foeBar(); }, async broken() { V1.poise = 3; SND.play('broken'); await toBoard(); BV.foeDown = 1; windTo(null); BV.aim = []; BV.tiles = []; const [x, y] = foeXY(); bRing(x, y + 60, 90, FOE.pal, .8); UI.banner('破防！這回合它動不了，受到的傷害 +50%', 1); await wait(.7); },
  async stun() { await toBoard(); BV.foeDown = 1; UI.toast(`${FOE.name}還站不起來`); await wait(.3); }, async recover() { BV.foeDown = 0; V1.poise = 0; }, async rage() { await toBoard(); SND.play('wind'); UI.banner(`${FOE.name}被激怒了：傷害變高，每兩回合會連出兩招`, 1); G.blood = FOE.blood || 0; await wait(1.1); },
  async card(e) { SND.play('card'); if (e.to >= 0) { const U = UNITS[e.to]; U.glow = 1; bRing(U.X, U.Y, U.Z * .7, PAL.light); } }, async back() { SND.play('card'); }, async got(e) { const [x, y] = heroXY(e.i); if (e.hp) pop(x, y, '+' + e.hp, { col: '#b5f0c4', size: 16 }); if (e.sh) pop(x, y, '盾 +' + e.sh, { col: '#bfe4ff', size: 14 }); bMotes(UNITS[e.i].X, UNITS[e.i].Y, 14, PAL.light); SND.play(e.hp ? 'heal' : 'buff'); },
  async job(e) { const U = UNITS[e.i]; U.glow = .8; bRing(U.X, U.Y, U.Z * .6, U.ch.pal, .4); SND.play('tap'); }, async move() { SND.play('step'); }, async win() { await toBoard(); BV.show = 1; }, async lose() { await toBoard(); },
};
async function run(evs) {                               // 播完一串事件；播的時候不能操作
  if (!evs) { SND.play('no'); return; } const b = BTL, light1 = evs.every(e => ['card', 'job', 'move', 'draw', 'back', 'got'].includes(e.t)); if (light1) { for (const e of evs) HANDLE[e.t](e); syncV(); return; }
  BUSY = true; UI.draw(); for (const e of evs) { if (BTL !== b) return; await HANDLE[e.t](e); } if (BTL !== b) return; await toBoard(); BUSY = false; syncV(); if (b.over) UI.result();
}

// ---------- 敵人擺出前搖：拉近看一眼 ----------
function windCut(mv, quick) {
  return toCut(done => { const K = setKeysOf(FOE, mv), dur = OPT.fast ? 1 : 1.35; setHero(HEROES[(BTL.alive[0] || BTL.team[0]).id]); const m = { name: '前搖', raw: 1, dur, keys: [[0, CUR.idle, -1.5], [9, CUR.idle, -1.5]], foe: K, arms: mv.arms, ev: [], events() {}, back() { foeAura(mv, ...bossPos()); }, fx() { windProps(FOE, mv, ...bossPos(), Math.min(1, mt), clock, FA); }, camera: () => { const [x, y] = bossPos(), h = gy - y; return [x - 14, gy - (FOE.look ? 98 : 82) - h * .62, (FOE.look ? 1.3 : 1.52) * (1 + mt * .03)]; }, dim: () => 0 }; ACTOUT = 'wind'; playMove(CUR, m, done, {}); el = FOE.pal; heroGone = 1; wingK = 0; UI.windName(mv, quick); app.classList.add('look'); });
}
