// ==================== 規則：即時戰鬥（完全不管畫面，Node 也能跑，機器人就是這樣試玩的） ====================
// 敵人一直出小招；每隔幾招會停下來「蓄力」，擺出前搖，閃一下之後才出手。
// 只有蓄力的那一下能用應對牌：看前搖決定用哪一張，拖到被瞄準的人身上，閃光的瞬間放開。
//   太早放 → 揮空，應對牌鎖一下　　用對 → 化解＋獎勵　　用錯 → 兩倍傷害　　沒用 → 照原本的傷害
// tick(dt) 往前走一小段時間，發生的事都放進 ev，畫面照著演

const NAT = {                                           // 六種蓄力攻擊，一種只怕一張牌
  dash:   { n: '突', s: '直衝', d: '直直衝過來，同一排都會被撞到', card: 'parry' },
  wave:   { n: '波', s: '橫掃', d: '一整片掃過來，全隊都會中', card: 'dome' },
  heavy:  { n: '重', s: '重擊', d: '很痛的一下，只打一個人', card: 'dodge' },
  zone:   { n: '落', s: '打格子', d: '打在標記的格子上，也可以走開', card: 'spread' },
  combo:  { n: '連', s: '連打', d: '對同一個人連打好幾下', card: 'block' },
  charge: { n: '絕', s: '集氣', d: '集氣放大招，全隊重傷', card: 'break' },
};
const RESP = {                                          // 應對牌：六張一直都在，不用抽
  parry:  { n: '彈反', nat: 'dash', d: '把衝刺彈開，反擊 20，被瞄準的人馬上免費放一招攻擊。' },
  dome:   { n: '護幕', nat: 'wave', d: '全隊擋下，每個人留下 10 護盾。' },
  dodge:  { n: '閃身', nat: 'heavy', d: '讓他砸空，被瞄準的人下一招 +60%。' },
  spread: { n: '散開', nat: 'zone', d: '全隊跳開，氣 +2。' },
  block:  { n: '格架', nat: 'combo', d: '一下一下擋住，每擋一下反擊 8。' },
  break:  { n: '斷招', nat: 'charge', d: '衝過去打斷，造成 30 傷害。' },
};
const CARDS = {                                         // 強化牌：每 7 秒抽一張，手上最多 4 張
  heal:  { n: '療傷', c: 1, x: 3, s: '回復 28', d: '他回復 28。拖給倒下的人，讓他用 28 血站起來。', any: 1 },
  fire:  { n: '燃勢', c: 1, x: 2, s: '下一招 +60%', d: '他的下一招傷害 +60%。', any: 1 },
  wall:  { n: '鐵壁', c: 1, x: 2, s: '20 護盾', d: '放在誰身上，誰就有 20 護盾。', any: 1 },
  qi:    { n: '回氣', c: 0, x: 2, s: '氣 +3', d: '氣 +3。' },
  again: { n: '連攜', c: 0, x: 2, s: '冷卻歸零', d: '他的所有技能冷卻歸零。', any: 1 },
  bait:  { n: '挑釁', c: 0, x: 1, s: '引誘 8 秒', d: '8 秒內敵人只打他，他受傷減半。', any: 1 },
  look:  { n: '洞察', c: 0, x: 1, s: '看穿下一次', d: '下一次蓄力會標出該用哪張牌，反應時間也變長。' },
  pose:  { n: '破綻', c: 1, x: 1, s: '架勢 +1', d: '敵人架勢 +1。' },
};
const JOBS = { atk: { n: '攻', d: '傷害 +20%，被打也 +10%' }, def: { n: '守', d: '被打 −35%，容易被盯上；會替同一排後面的人擋單體攻擊' }, sup: { n: '援', d: '補血和護盾 +25%，普攻會順便補血' } };
const DEB = { bleed: { n: '流血' }, numb: { n: '震麻' }, web: { n: '纏絲' } };
const DIFF = {                                          // win：閃光後有幾秒可以放牌　wind：前搖擺多久　gap：小招間隔
  easy:   { n: '入門', hp: .85, dmg: .72, win: 1.2, wind: [1.5, 2.2], gap: [.8, 1.3], small: [4, 6], d: '蓄力時會標出該用哪張牌，只要抓時機。閃光後有 1.2 秒' },
  normal: { n: '普通', hp: 1, dmg: .95, win: .9, wind: [1.2, 2.3], gap: [.5, .95], small: [4, 6], d: '第一次看到的招會標出該用的牌，之後要自己認。閃光後有 0.9 秒' },
  hard:   { n: '困難', hp: 1.15, dmg: 1.08, win: .65, wind: [.9, 2.5], gap: [.42, .75], small: [3, 6], d: '什麼都不提示，只看前搖。閃光後有 0.65 秒' },
};
const QI_MAX = 10, QI_T = 1.55, HAND_MAX = 4, DRAW_T = 7, POISE = 3, RAGE = .45, FURY = 170, SKR = 1.18, DASH = .15, BACK = .3, CD = [0, 5, 9, 17], EARLY = .12;      // SKR 技能播放速度；DASH 衝過去、BACK 跳回來要幾秒；EARLY 閃光前多早放還算

// 能站的格子：4 排（由遠到近）× 5 格（0 離敵人最遠）。HIGH 是高台，站上去打人比較痛
const ROWS = 4, COLS = 5, HIGH = [[2, 1], [2, 2], [1, 4]], HIGHUP = 1.1, isHigh = (r, k) => HIGH.some(q => q[0] === r && q[1] === k), nearF = k => .92 + .16 * k / (COLS - 1);

const opsOf = sk => sk.ops || (sk.ops = sk.op.split(';').map(s => { const a = s.trim().split(/\s+/); if (a[0] === 'dmg') { const l = []; for (const q of a.slice(1)) { const [v, n] = q.split('*').map(Number); for (let i = 0; i < (n || 1); i++) l.push(v); } return ['dmg', l]; } return a.map(q => isNaN(q) ? q : +q); }));
const skillOf = (h, j, i) => HEROES[h].skills[j][i];
const secs = s => s.split(';').map(q => q.trim().split(/\s+/)).filter(q => q[0]);
function timing(sk, r = SKR) {                          // 一招多長、第幾秒打中（真實秒數）。直接讀 keys 和 fx，所以和畫面一定對得上
  if (sk.tm) return sk.tm; if (sk.legacy) return sk.tm = { dur: sk.real[0] / r, hits: sk.real[1].map(t => t / r), ranged: 0 };
  const k = secs(sk.keys), e = secs(sk.fx), hits = []; for (const q of e) { if (q[1] === 'hit') hits.push(+q[0]); if (q[1] === 'shot') hits.push(+q[0] + +q[3]); } hits.sort((a, b) => a - b);
  return sk.tm = { dur: (sk.dur || +k[k.length - 1][0] + .35) / r, hits: hits.map(t => t / r) };
}
const staged = (id, sk) => sk.legacy || timing(sk).hits.length && !HEROES[id].ranged;      // 要不要衝到敵人面前放

class Fight {
  constructor(o) {                                      // o.team [{id, job, tile:[排, 前後]}]　o.foe　o.diff　o.seed　o.add 多放進牌組的牌　o.hp 接續血量　o.practice 練習
    this.seed = o.seed || 1; this.diff = o.diff || 'normal'; const D = this.dk = DIFF[this.diff], f = FOES[o.foe]; this.practice = !!o.practice; this.t = 0; this.ev = []; this.over = '';
    this.team = o.team.map((t, i) => { const h = HEROES[t.id], max = h.hp; return { i, id: t.id, job: t.job || 'atk', tile: t.tile.slice(), max, hp: o.hp ? clampN(o.hp[i], 1, max) : max, sh: 0, act: null, wait: .6 + i * .5, cd: {}, mv: 0, buff: 0, thorn: 0, thornT: 0, dodge: 0, dodgeT: 0, tough: 0, taunt: 0, deb: {}, air: 0, last: 9 }; });
    this.foe = { id: o.foe, max: Math.round(f.hp * HPK * D.hp), poise: 0, weak: 0, vul: 0, burn: 0, burnT: 0, burnC: 0, rage: 0, st: 'gap', t: 0, dur: 1.4, open: 0 }; this.foe.hp = this.foe.max;
    this.qi = 4; this.qt = 0; this.next = 0; this.nextBy = -1; this.sel = 1; this.lock = 0; this.resp = null; this.look = 0; this.hand = []; this.disc = []; this.deck = []; for (const k in CARDS) for (let i = 0; i < CARDS[k].x; i++) this.deck.push(k); for (const k of o.add || []) this.deck.push(k); this.shuffle(this.deck); this.dt = DRAW_T; this.draw(2);
    this.bag = []; this.sbag = []; this.left = this.practice ? 0 : 3; this.seen = Object.assign({}, o.seen); this.stat = { right: 0, wrong: 0, none: 0, early: 0, dealt: 0, taken: 0, best: 9 }; this.freeze = 0;
  }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; let t = this.seed; t ^= t >>> 15; t = Math.imul(t, 2246822519) >>> 0; t ^= t >>> 13; return (t >>> 0) / 4294967296; }
  range(a) { return a[0] + this.rnd() * (a[1] - a[0]); } shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  e(t, o) { this.ev.push(Object.assign({ t }, o)); } flush() { const q = this.ev; this.ev = []; return q; }
  get alive() { return this.team.filter(h => h.hp > 0); } heroAt(r, k) { return this.team.find(h => h.hp > 0 && h.tile[0] === r && h.tile[1] === k); } lowest() { return this.alive.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; }

  // ---------- 時間往前走 ----------
  tick(dt) {
    if (this.over) return; const f = this.foe, F = FOES[f.id]; this.t += dt; if ((this.qt += dt) >= QI_T) { this.qt -= QI_T; if (this.qi < QI_MAX) this.qi++; } if (this.hand.length < HAND_MAX && (this.dt -= dt) <= 0) { this.dt = DRAW_T; this.draw(1); } this.lock = Math.max(0, this.lock - dt);
    for (const k of ['weak', 'vul', 'open']) f[k] = Math.max(0, f[k] - dt); if (f.burnT > 0) { f.burnT -= dt; if ((f.burnC -= dt) <= 0) { f.burnC = 2; this.hurtFoe(f.burn, 'burn'); } }
    for (const h of this.team) this.heroTick(h, dt); if (this.end()) return;
    if (this.freeze > 0) { this.freeze -= dt; return; }      // 裂空：敵人的時間停住
    f.t += dt;
    if (f.st === 'gap' && f.t >= f.dur) { if (this.left > 0) this.small(); else this.wind(); }
    else if (f.st === 'small') { if (!f.done && f.t >= f.sm.T) { f.done = 1; this.smallHit(); } if (f.t >= f.dur) this.gap(); }
    else if (f.st === 'wind' && f.t >= f.dur) { f.st = 'go'; f.t = 0; f.n = 0; this.e('flash', { mv: f.mv, win: f.win }); }
    else if (f.st === 'go') { const H = f.mv.hit; while (f.st === 'go' && f.n < H.length && f.t >= f.win + H[f.n] - H[0]) { this.goHit(f.n); f.n++; if (this.end()) return; } if (f.st === 'go' && f.t >= f.win + H[H.length - 1] - H[0] + .75) this.after(); }
    else if (f.st === 'stun' && f.t >= f.dur) { this.e('ready'); this.gap(); }
  }
  gap(d) { const f = this.foe; f.st = 'gap'; f.t = 0; f.dur = d != null ? d : Math.max(.4, this.range(this.dk.gap) * (f.rage ? .75 : 1)); this.e('gap'); }
  heroTick(h, dt) {
    h.mv = Math.max(0, h.mv - dt); h.air = Math.max(0, h.air - dt); h.last += dt; for (const k in h.cd) h.cd[k] = Math.max(0, h.cd[k] - dt); if (h.sh > 0) h.sh = Math.max(0, h.sh - dt * (h.last < 5 ? .8 : 2.5)); for (const k of ['tough', 'taunt']) h[k] = Math.max(0, h[k] - dt); if (h.dodgeT > 0 && (h.dodgeT -= dt) <= 0) h.dodge = 0; if (h.thornT > 0 && (h.thornT -= dt) <= 0) h.thorn = 0;
    if (h.hp <= 0) { h.act = null; return; } if (h.deb.bleed > 0) { h.deb.bleed -= dt; h.bt = (h.bt || 0) - dt; if (h.bt <= 0) { h.bt = 2; if (h.hp > 3) { h.hp -= 3; this.e('hurt', { i: h.i, v: 3, small: 1 }); } } } for (const k in h.deb) if (k !== 'bleed') h.deb[k] -= dt; for (const k in h.deb) if (h.deb[k] <= 0) delete h.deb[k];
    const A = h.act; if (A) { A.t += dt; while (A.n < A.hits.length && A.t >= A.hits[A.n]) { if (!this.over) this.hurtFoe(A.dmg[A.n], A.kind, h.i, A.n === A.hits.length - 1); A.n++; } if (!A.fxd && A.t >= A.at) { A.fxd = 1; if (A.sk) this.effects(h, A.sk, A.up); else if (h.job === 'sup') { const t = this.lowest(); if (t && t.hp < t.max) { t.hp = Math.min(t.max, t.hp + 3); this.e('heal', { i: t.i, v: 3, small: 1 }); } } } if (A.t >= A.dur) { h.act = null; h.wait = { atk: .75, def: 1.1, sup: 1 }[h.job]; } return; }
    if ((h.wait -= dt) <= 0 && !this.practice) { const b = HEROES[h.id].basic, m = timing(b, 1), k = this.mul(h, 0); h.act = { kind: 'basic', t: 0, dur: m.dur, hits: m.hits, dmg: b.dmg.map(d => d * k), n: 0, at: .4 }; this.e('basic', { i: h.i }); }
  }
  mul(h, use) { const f = this.foe; let m = (h.job === 'atk' ? 1.2 : 1) * nearF(h.tile[1]) * (isHigh(...h.tile) ? HIGHUP : 1) * (h.deb.web ? .65 : 1); if (use) { m *= 1 + h.buff / 100 + (this.nextBy !== h.i ? this.next / 100 : 0); h.buff = 0; if (this.nextBy !== h.i) this.next = 0; } return m; }
  hurtFoe(d, by, i, big) { const f = this.foe; d = Math.round(d * (f.vul > 0 ? 1.25 : 1) * (f.st === 'stun' && f.broken ? 1.5 : f.open > 0 ? 1.2 : 1)); if (this.practice) { this.e('dmg', { v: d, by, i, big }); return; } d = Math.min(f.hp, Math.max(1, d)); f.hp -= d; this.stat.dealt += d; this.e('dmg', { v: d, by, i, big }); if (!f.rage && f.hp < f.max * RAGE && f.hp > 0) { f.rage = 1; this.e('rage'); } }
  end() { if (this.over) return true; if (this.foe.hp <= 0) { this.over = 'win'; this.e('win'); return true; } if (!this.alive.length) { this.over = 'lose'; this.e('lose'); return true; } return false; }

  // ---------- 敵人 ----------
  aggro() { const A = this.alive, T = A.find(h => h.taunt > 0); if (T) return T; const w = A.map(h => h.job === 'def' ? 3 : 1); let r = this.rnd() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < A.length; k++) { r -= w[k]; if (r <= 0) return A[k]; } return A[0]; }
  small() {
    const f = this.foe, L = FOES[f.id].small; if (!this.sbag.length) this.sbag = this.shuffle(L.map((_, i) => i)); const s = L[this.sbag.pop()], m = this.aggro(), T = [m.tile.slice()]; if (s.mode === 'row') for (let k = 0; k < COLS; k++) if (k !== m.tile[1]) T.push([m.tile[0], k]);
    if (s.mode === 'two') { const o = this.alive.filter(h => h !== m); T.push(o.length ? o[Math.floor(this.rnd() * o.length)].tile.slice() : [(m.tile[0] + 1) % ROWS, m.tile[1]]); } const k = secs(s.keys); f.st = 'small'; f.t = 0; f.sm = s; f.tiles = T; f.done = 0; f.dur = +k[k.length - 1][0]; this.left--; this.e('small', { s, tiles: T, main: m.i });
  }
  guardFor(m) { return this.alive.filter(h => h !== m && h.job === 'def' && h.tile[0] === m.tile[0] && h.tile[1] > m.tile[1] && !this.away(h)).sort((a, b) => b.tile[1] - a.tile[1])[0]; } away(h) { return !!(h.act && h.act.away); }
  foeDmg(h, d) { const f = this.foe; return Math.max(1, Math.round(d * this.dk.dmg * (f.weak > 0 ? .75 : 1) * (f.rage ? 1.12 : 1) * (1 + Math.max(0, this.t - FURY) * .012) * { atk: 1.1, def: .65, sup: 1 }[h.job] * nearF(h.tile[1]) * (h.tough > 0 || h.taunt > 0 && h.baited ? .5 : 1))); }
  strike(h, d0, small) {                                // 打到一個人：先看閃避、再扣護盾、最後扣血
    const r = { i: h.i }; h.last = 0; if (h.thorn) this.thornN = (this.thornN || 0) + h.thorn; if (h.dodge > 0) { if (!small || h.dodgeT > 0) { r.dodge = 1; h.dodge--; return r; } } let d = this.foeDmg(h, d0); const a = Math.min(Math.ceil(h.sh), d); h.sh = Math.max(0, h.sh - a); d -= a; r.sh = a; if (this.practice) { r.v = d; return r; } d = Math.min(d, Math.ceil(h.hp)); h.hp -= d; r.v = d; this.stat.taken += d; if (h.hp <= 0) { h.hp = 0; r.down = 1; h.act = null; h.sh = h.buff = h.thorn = h.taunt = h.dodge = 0; h.deb = {}; } return r;
  }
  thorns() { if (this.thornN) { const n = this.thornN; this.thornN = 0; this.hurtFoe(n, 'thorn'); } }
  smallHit() {
    const f = this.foe, hit = []; for (const T of f.tiles) { const h = this.heroAt(...T); if (h && !hit.includes(h)) hit.push(h); } let L = hit; if (f.sm.mode === 'one' && L.length) { const g = this.guardFor(L[0]); if (g) L = [g]; }
    const R = []; for (const h of L) { if (this.away(h) || h.air > 0) continue; R.push(this.strike(h, f.sm.dmg, 1)); } this.e('smallhit', { s: f.sm, tiles: f.tiles, res: R }); this.thorns(); this.end();
  }
  wind() {
    const f = this.foe, F = FOES[f.id], D = this.dk; if (!this.bag.length) { this.bag = this.shuffle(F.moves.map((_, i) => i)); if (this.lastMv === this.bag[this.bag.length - 1]) this.bag.unshift(this.bag.pop()); } const i = this.bag.pop(), mv = F.moves[i]; this.lastMv = i; const m = this.aggro(), tiles = [];
    if (mv.nat === 'zone') { const add = (r, k) => { if (r >= 0 && r < ROWS && k >= 0 && k < COLS && !tiles.some(t => t[0] === r && t[1] === k)) tiles.push([r, k]); }; for (const h of this.alive) add(...h.tile); for (const h of this.alive) { const n = this.shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]); let got = 0; for (const [a, b] of n) { const c0 = tiles.length; add(h.tile[0] + a, h.tile[1] + b); if (tiles.length > c0 && ++got === 2) break; } } }
    f.st = 'wind'; f.t = 0; f.mv = mv; f.main = m.i; f.tiles = tiles; f.win = D.win * (this.look ? 1.5 : 1); f.dur = this.range(D.wind) * (this.chain ? .7 : 1); this.known = this.diff === 'easy' || this.practice || this.look || this.diff === 'normal' && !this.seen[mv.id] ? 1 : 0; this.look = 0; this.resp = null; this.e('wind', { mv, i, dur: f.dur, known: this.known, chain: this.chain ? 1 : 0 });
  }
  aim() {                                               // 這一下會打到誰（會跟著移動改變）
    const f = this.foe; if (f.st !== 'wind' && f.st !== 'go') return []; const n = f.mv.nat, A = this.alive; if (n === 'wave' || n === 'charge') return A.map(h => h.i); if (n === 'zone') return A.filter(h => f.tiles.some(t => t[0] === h.tile[0] && t[1] === h.tile[1])).map(h => h.i);
    let m = A.find(h => h.taunt > 0) || this.team[f.main]; if (m.hp <= 0) m = A[0]; if (!m) return []; const g = m.taunt > 0 ? null : this.guardFor(m); if (g) return [g.i]; return n !== 'dash' || m.job === 'def' ? [m.i] : [m, ...A.filter(h => h !== m && h.tile[0] === m.tile[0])].map(h => h.i);
  }
  goHit(n) {
    const f = this.foe, mv = f.mv, R = this.resp, last = n === mv.hit.length - 1; if (n === 0) { f.aim = this.aimOf(R ? R.by : null); f.out = !f.aim.length ? R && R.ok ? 'spread' : 'miss' : !R ? 'hit' : R.ok ? R.k : 'wrong'; f.lead = R && R.k === 'break' && R.ok ? R.by : f.aim.length ? f.aim[0] : this.alive[0].i; this.seen[mv.id] = 1; if (f.out === 'hit') this.stat.none++; this.e('resolve', { mv, out: f.out, lead: f.lead, aim: f.aim }); if (R && R.ok) this.reward(f.out); if (f.st !== 'go') return; }
    if (f.out === 'block') { this.hurtFoe(8, 'counter', f.lead, last); this.e('blocked', { i: f.lead, n, last }); return; } if (f.out !== 'hit' && f.out !== 'wrong') return; const res = []; for (const i of f.aim) { const h = this.team[i]; if (h.hp <= 0) continue; const r = this.strike(h, mv.dmg[n] * BIG * (f.out === 'wrong' ? 2 : 1)); if (!r.down && r.v > 0 && last && (mv.nat === 'heavy' || mv.nat === 'charge')) { const b = { crimson: 'bleed', brute: 'numb', puppet: 'web' }[f.id]; h.deb[b] = 8; r.deb = b; } res.push(r); } this.e('gohit', { n, last, mv, res, wrong: f.out === 'wrong' }); this.thorns();
  }
  reward(out) {
    const f = this.foe, h = this.team[f.lead]; if (out === 'parry') { this.hurtFoe(20, 'counter', h.i, 1); h.act = null; h.buff = Math.max(h.buff, 20); this.cast(h, opsOf(skillOf(h.id, h.job, 0)).some(q => q[0] === 'dmg') ? h.job : 'atk', 0, 1); this.stun(1.5); } if (out === 'dome') for (const t of this.alive) { t.sh += 10; this.e('sh', { i: t.i, v: 10 }); } if (out === 'dodge') { h.buff += 60; this.e('buff', { i: h.i, v: 60 }); } if (out === 'spread') { this.qi = Math.min(QI_MAX, this.qi + 2); for (const t of this.alive) t.air = .5; } if (out === 'break') { this.hurtFoe(30, 'counter', h.i, 1); h.act = null; h.wait = 1.1; this.stun(1.5); } this.poise(1);
  }
  stun(d, broken) { const f = this.foe; f.st = 'stun'; f.t = 0; f.dur = d; f.broken = broken ? 1 : 0; f.open = Math.max(f.open, d); this.resp = null; this.left = this.nextLeft(); this.e('stun', { d, broken: !!broken }); }
  nextLeft() { if (this.practice) return 0; const s = this.dk.small; return s[0] + Math.floor(this.rnd() * (s[1] - s[0] + 1)); }
  poise(n) { const f = this.foe; if (f.st === 'stun' && f.broken) return; f.poise += n; if (f.poise >= POISE) { f.poise = 0; this.stun(4.2, 1); this.e('broken'); } else this.e('poise', { n: f.poise }); }
  after() {                                             // 一次蓄力結束。被激怒之後，有時會馬上再蓄一次
    const f = this.foe, ok = this.resp && this.resp.ok; this.resp = null; if (ok) { this.stun(f.out === 'block' ? 1.1 : .9); this.chain = 0; return; } if (f.rage && !this.chain && this.rnd() < .5) { this.chain = 1; this.left = 0; this.gap(.45); return; } this.chain = 0; this.left = this.nextLeft(); this.gap();
  }

  // ---------- 玩家 ----------
  aimOf(to) { const A = this.aim(); return to != null && A.includes(to) ? [to, ...A.filter(i => i !== to)] : A; }
  needs(i) {                                            // 這張應對牌可以放在誰身上：打一個人的招只能給被瞄準的人，打全隊的給誰都行
    const f = this.foe, h = this.team[i]; if (!h || h.hp <= 0) return false; if (f.st !== 'wind' && f.st !== 'go') return true; const A = this.aim(); return !A.length || ['wave', 'charge', 'zone'].includes(f.mv.nat) || A.includes(i);
  }
  press(k, to) {                                        // 應對牌放到第 to 個人身上。回傳 '' 代表有效，不然就是原因
    const f = this.foe; if (this.over) return 'over'; if (this.lock > 0) return 'lock'; if (f.st !== 'wind' && f.st !== 'go') { this.lock = .35; return 'none'; } if (this.resp || f.st === 'go' && f.n > 0) return 'done';
    if (f.st === 'wind' && f.dur - f.t > EARLY) { this.lock = .8; this.stat.early++; this.e('whiff', { k, i: to != null ? to : this.aim()[0] }); return 'early'; }
    if (to != null && !this.needs(to)) return 'who'; const rt = f.st === 'go' ? f.t : 0, ok = RESP[k].nat === f.mv.nat, A0 = this.aim(), by = to != null ? to : A0.length ? A0[0] : this.alive[0].i; this.resp = { k, ok, rt, by }; this.stat[ok ? 'right' : 'wrong']++; if (ok && rt > .05) this.stat.best = Math.min(this.stat.best, rt); this.e('resp', { k, ok, rt, by, aim: this.aimOf(by), left: f.st === 'go' ? f.win - f.t : f.win + f.dur - f.t }); return '';
  }
  cost(h, k) { return skillOf(h.id, h.job, k).c + (h.deb.numb ? 1 : 0); }
  canSkill(i, k) { const h = this.team[i]; if (this.over) return '結束了'; if (h.hp <= 0) return '倒下'; if (h.cd[h.job + k] > 0) return '冷卻'; if (h.act && h.act.kind === 'skill') return '出招中'; if (h.air > 0) return '移動中'; if (this.qi < this.cost(h, k)) return '氣不夠'; return ''; }
  skill(i, k) { if (this.canSkill(i, k)) return false; const h = this.team[i], c = skillOf(h.id, h.job, k).c; this.qi -= this.cost(h, k); h.cd[h.job + k] = CD[c]; this.cast(h, h.job, k); return true; }
  cast(h, job, k, free) {
    const sk = skillOf(h.id, job, k), m = timing(sk), st = staged(h.id, sk), o = st ? DASH : 0, D = opsOf(sk).find(q => q[0] === 'dmg'), K = this.mul(h, D ? 1 : 0), dmg = D ? D[1].map(v => v * K) : [], hits = m.hits.map(t => t + o); while (dmg.length > hits.length && hits.length) dmg[hits.length - 1] += dmg.pop();
    h.act = { kind: 'skill', t: 0, dur: o + m.dur + (st ? BACK : 0), hits, dmg, n: 0, sk, up: h.job === 'sup' ? 1.25 : 1, at: hits.length ? hits[hits.length - 1] : Math.min(.55, m.dur * .5), away: st ? 1 : 0 }; if (sk.freeze) this.freeze = o + m.dur; this.e('cast', { i: h.i, job, k, free: !!free, staged: st });
  }
  effects(h, sk, up) {
    const f = this.foe, who = w => w === 'all' ? this.alive : w === 'low' ? [this.lowest()] : [h];
    for (const [op, a, b] of opsOf(sk)) {
      if (op === 'weak') f.weak = Math.max(f.weak, a); if (op === 'vul') f.vul = Math.max(f.vul, a); if (op === 'burn') { f.burn = a; f.burnT = b; f.burnC = 1; } if (op === 'sh') for (const t of who(a)) { const v = Math.round(b * up); t.sh += v; t.last = 0; this.e('sh', { i: t.i, v }); } if (op === 'heal') for (const t of who(a)) this.heal(t, Math.round(b * up));
      if (op === 'thorn') { h.thorn = a; h.thornT = 9; } if (op === 'taunt') { for (const t of this.team) t.taunt = 0; h.taunt = 8; h.baited = 0; } if (op === 'dodge') for (const t of who(a)) { t.dodge = Math.max(t.dodge, b || 1); t.dodgeT = 8 * (b || 1); } if (op === 'tough') h.tough = 8; if (op === 'clean') for (const t of who(a)) t.deb = {};
      if (op === 'atk') { if (a === 'ally') { this.next += b; this.nextBy = h.i; } else for (const t of this.alive) t.buff += b; this.e('buff', { i: a === 'ally' ? -1 : -2, v: b, by: h.i }); } if (op === 'qi') this.qi = Math.min(QI_MAX, this.qi + a); if (op === 'draw') this.draw(a); if (op === 'poise') this.poise(a);
    }
  }
  heal(t, v) { v = Math.min(Math.round(t.max - t.hp), v); if (v > 0) { t.hp += v; this.e('heal', { i: t.i, v }); } }
  job(i, j) { const h = this.team[i]; if (h.hp <= 0 || h.job === j) return false; h.job = j; this.e('job', { i, j }); return true; }
  canMove(i) { const h = this.team[i]; return h.hp > 0 && !this.over && h.mv <= 0 && !(h.act && h.act.kind === 'skill') && h.air <= 0; }
  move(i, r, k) { const h = this.team[i]; if (!this.canMove(i) || h.tile[0] === r && h.tile[1] === k) return false; const o = this.team.find(q => q !== h && q.tile[0] === r && q.tile[1] === k), from = h.tile.slice(); h.tile = [r, k]; h.air = .28; h.mv = 1.1; h.act = null; h.wait = .45; if (o) { o.tile = from; o.air = .28; if (o.act && o.act.kind === 'basic') o.act = null; } this.e('move', { i, o: o ? o.i : -1 }); return true; }
  draw(n) { for (let i = 0; i < n; i++) { if (this.hand.length >= HAND_MAX) break; if (!this.deck.length) { this.deck = this.shuffle(this.disc); this.disc = []; } if (!this.deck.length) break; const k = this.deck.pop(); this.hand.push(k); this.e('draw', { k }); } }
  who(k) { const A = this.team[this.sel] || this.alive[0]; if (k === 'heal') return this.team.find(h => h.hp <= 0) || this.lowest(); if (k === 'wall') { const a = this.aim(); return a.length ? this.team[a[0]] : this.lowest(); } return A.hp > 0 ? A : this.alive[0]; }      // 直接點牌的話會給誰
  card(n, to) {
    const k = this.hand[n], C = CARDS[k]; if (!C || this.over || this.qi < C.c) return false; const h = to != null && C.any ? this.team[to] : this.who(k); if (C.any && h.hp <= 0 && k !== 'heal') return false; this.qi -= C.c; this.hand.splice(n, 1); this.disc.push(k); this.e('card', { k, to: C.any ? h.i : -1 });
    if (k === 'heal') { if (h.hp <= 0) { h.hp = 28; h.wait = .8; this.e('up', { i: h.i }); this.e('heal', { i: h.i, v: 28 }); } else this.heal(h, 28); } if (k === 'fire') { h.buff += 60; this.e('buff', { i: h.i, v: 60 }); } if (k === 'wall') { h.sh += 20; h.last = 0; this.e('sh', { i: h.i, v: 20 }); } if (k === 'qi') this.qi = Math.min(QI_MAX, this.qi + 3); if (k === 'again') h.cd = {}; if (k === 'bait') { for (const t of this.team) t.taunt = 0; h.taunt = 8; h.baited = 1; } if (k === 'look') { this.look = 1; if (this.foe.st === 'wind') { this.known = 1; this.look = 0; this.foe.win = this.dk.win * 1.5; this.e('known'); } } if (k === 'pose') this.poise(1); return true;
  }
}
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)); let HPK = 3.1, BIG = 1.45;      // HPK：敵人總血量倍率　BIG：蓄力攻擊的傷害倍率
if (typeof module !== 'undefined') module.exports = { Fight };
