// ==================== 規則（完全不管畫面，用 Node 也能跑，機器人就是這樣試玩的） ====================
// 一回合：敵人擺出前搖 → 玩家出招、出牌、換職業、移動 → 按「迎擊」→ 敵人出手
// 每個動作都回傳一串事件（ev），畫面照著事件一件一件演

// ---------- 攻擊屬性和應對牌：一種屬性只怕一張牌 ----------
const NAT = {
  dash:   { n: '突', d: '直直衝過來，同一排都會被撞到', card: 'parry' },
  wave:   { n: '波', d: '一整片掃過來，全隊都會中', card: 'dome' },
  heavy:  { n: '重', d: '很慢但很痛的一下，只打一個人', card: 'dodge' },
  zone:   { n: '落', d: '打在標記的格子上，走開就沒事', card: 'spread' },
  combo:  { n: '連', d: '對同一個人連打好幾下', card: 'block' },
  charge: { n: '蓄', d: '正在集氣，放出來全隊重傷', card: 'break' },
};
// k 種類：re 應對牌、up 強化牌。to：要給誰（hit 被瞄準的人、any 任何人、used 出過招的人；沒寫就是全隊）。x：牌組裡有幾張
const CARDS = {
  parry:  { k: 're', n: '彈反', c: 1, x: 3, to: 'hit', nat: 'dash', d: '給被攻擊的人。把衝刺彈開，反擊 10，再免費放一次一氣技能。', s: '彈開後免費出招' },
  dome:   { k: 're', n: '護幕', c: 1, x: 3, nat: 'wave', d: '罩住全隊，擋下整片攻擊。每個人留下 10 護盾。', s: '全隊護盾' },
  dodge:  { k: 're', n: '閃身', c: 1, x: 3, to: 'hit', nat: 'heavy', d: '給被攻擊的人。讓那一下砸空，他的下一招 +60%。', s: '閃過，下一招 +60%' },
  spread: { k: 're', n: '散開', c: 1, x: 3, nat: 'zone', d: '全隊跳開落點，沒有人受傷，氣 +2。', s: '全隊跳開，氣 +2' },
  block:  { k: 're', n: '格架', c: 1, x: 3, to: 'hit', nat: 'combo', d: '給被攻擊的人。一下一下擋住，每擋一下反擊 6，抽 1 張牌。', s: '每擋一下反擊 6' },
  break:  { k: 're', n: '斷招', c: 1, x: 3, to: 'any', nat: 'charge', d: '派一個人衝過去打斷集氣，造成 16 傷害，架勢 +1。', s: '衝過去打斷' },
  fire:   { k: 'up', n: '燃勢', c: 1, x: 2, to: 'any', d: '一名角色的下一招傷害 +50%。' },
  heal:   { k: 'up', n: '療傷', c: 1, x: 2, to: 'fallen', d: '一名角色回復 26。給倒下的人，就用 26 血站起來。' },
  wall:   { k: 'up', n: '鐵壁', c: 1, x: 2, to: 'any', d: '一名角色 20 護盾。' },
  qi:     { k: 'up', n: '回氣', c: 0, x: 2, d: '氣 +2。' },
  again:  { k: 'up', n: '連攜', c: 1, x: 1, to: 'used', d: '出過招的角色，這回合可以再出一招。' },
  step:   { k: 'up', n: '換位', c: 0, x: 1, d: '這回合多移動一次，並抽 1 張牌。' },
  look:   { k: 'up', n: '洞察', c: 0, x: 1, d: '看出這一招的屬性，並抽 1 張牌。' },
  bait:   { k: 'up', n: '挑釁', c: 0, x: 1, to: 'any', d: '指定一名角色吃下敵人的單體攻擊，他得到 8 護盾。' },
};
const JOBS = { atk: { n: '攻', d: '傷害 +20%，被打也 +10%' }, def: { n: '守', d: '被打 −35%，但很容易被盯上；會替同一排後面的人擋刀' }, sup: { n: '援', d: '補血和護盾 +25%' } };
const DEB = { bleed: { n: '流血', d: '每回合扣 5' }, numb: { n: '震麻', d: '下一招多花 1 氣' }, web: { n: '纏絲', d: '下一招傷害 −40%' } };
const DIFF = { easy: { n: '入門', hp: .85, dmg: .8, d: '直接寫出屬性，並標出該用哪張牌' }, normal: { n: '普通', hp: 1, dmg: 1, d: '第一次看到的招會寫屬性，之後只寫招名' }, hard: { n: '困難', hp: 1.15, dmg: 1.15, d: '什麼都不寫，只看前搖' } };
const QI_MAX = 8, QI_TURN = 4, HAND_MAX = 8, POISE = 3, RAGE = .45, FURY = 14;      // FURY：打太久的話，第 15 回合起敵人每回合多 10% 傷害

const opsOf = sk => sk.ops || (sk.ops = sk.op.split(';').map(s => { const a = s.trim().split(/\s+/); if (a[0] === 'dmg') { const l = []; for (const q of a.slice(1)) { const [v, n] = q.split('*').map(Number); for (let i = 0; i < (n || 1); i++) l.push(v); } return ['dmg', l]; } return a.map(q => isNaN(q) ? q : +q); }));
const skillOf = (h, j, i) => HEROES[h].skills[j][i];

class Battle {
  constructor(o) {                                      // o.team [{id, job, tile:[排, 前後]}]　o.foe　o.diff　o.seed　o.add 多放進牌組的牌　o.hp 接續上一場的血量
    this.seed = o.seed || 1; const D = DIFF[o.diff || 'normal'], f = FOES[o.foe]; this.diff = o.diff || 'normal'; this.dk = D;
    this.team = o.team.map((t, i) => { const h = HEROES[t.id], max = h.hp; return { i, id: t.id, job: t.job || 'atk', tile: t.tile.slice(), max, hp: o.hp ? Math.max(0, Math.min(max, o.hp[i])) : max, sh: 0, used: 0, buff: 0, thorn: 0, dodge: 0, tough: 0, taunt: 0, deb: {}, cd: {} }; });
    this.foe = { id: o.foe, max: Math.round(f.hp * D.hp), hp: 0, poise: 0, broken: 0, weak: 0, vul: 0, burn: 0, burnT: 0, rage: 0 }; this.foe.hp = this.foe.max;
    this.qi = 0; this.turn = 0; this.hand = []; this.disc = []; this.deck = []; for (const k in CARDS) for (let i = 0; i < CARDS[k].x; i++) this.deck.push(k); for (const k of o.add || []) this.deck.push(k); this.shuffle(this.deck);
    this.bag = []; this.intent = null; this.resp = null; this.next = 0; this.phase = 'deploy'; this.seen = Object.assign({}, o.seen); this.stat = { right: 0, wrong: 0, none: 0, dealt: 0, taken: 0 }; this.ev = [];
  }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; let t = this.seed; t ^= t >>> 15; t = Math.imul(t, 2246822519) >>> 0; t ^= t >>> 13; return (t >>> 0) / 4294967296; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; } shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  e(t, o) { this.ev.push(Object.assign({ t }, o)); } flush() { const q = this.ev; this.ev = []; return q; }
  get alive() { return this.team.filter(h => h.hp > 0); } get over() { return this.phase === 'win' || this.phase === 'lose'; } get mv() { return this.intent && this.intent.mv; }
  heroAt(r, k) { return this.team.find(h => h.hp > 0 && h.tile[0] === r && h.tile[1] === k); }

  // ---------- 牌 ----------
  draw(n) { const got = []; for (let i = 0; i < n; i++) { if (this.hand.length >= HAND_MAX) break; if (!this.deck.length) { this.deck = this.shuffle(this.disc); this.disc = []; } if (!this.deck.length) break; const k = this.deck.pop(); this.hand.push(k); got.push(k); } if (got.length) this.e('draw', { got }); }
  // ---------- 回合 ----------
  start() { this.qi = 0; this.draw(5); this.begin(); return this.flush(); }
  begin() {
    this.turn++; this.phase = 'play'; this.moves = 1; this.redraw = 1; this.resp = null; this.quick = 0; this.known = 0; this.qi = Math.min(QI_MAX, this.qi + QI_TURN); this.e('turn', { n: this.turn });
    for (const h of this.team) { h.used = 0; h.sh = Math.floor(h.sh / 2); for (const k in h.cd) if (h.cd[k] > 0) h.cd[k]--; if (h.hp > 0 && h.deb.bleed) { const d = Math.min(5, h.hp - 1); h.hp -= d; if (d > 0) this.e('bleed', { i: h.i, d }); if (--h.deb.bleed <= 0) delete h.deb.bleed; } }
    const f = this.foe; if (f.burnT > 0) { f.burnT--; this.e('burn', { d: this.hurtFoe(f.burn) }); if (this.checkEnd()) return; }
    if (this.turn > 1) this.draw(3); if (f.broken) { this.intent = null; this.e('stun'); } else this.wind();
  }
  wind(quick) {                                         // 敵人選一招：六招輪完一圈才會重複，所以記得它出過什麼有用
    const F = FOES[this.foe.id]; if (!this.bag.length) { this.bag = this.shuffle(F.moves.map((m, i) => i)); if (this.last === this.bag[this.bag.length - 1]) this.bag.unshift(this.bag.pop()); } const i = this.bag.pop(), mv = F.moves[i]; this.last = i;
    const w = this.alive.map(h => h.job === 'def' ? 3 : 1); let r = this.rnd() * w.reduce((a, b) => a + b, 0), main = this.alive[0]; for (let k = 0; k < w.length; k++) { r -= w[k]; if (r <= 0) { main = this.alive[k]; break; } }
    const tiles = []; if (mv.nat === 'zone') { const c0 = main.tile, all = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== c0[0] || b !== c0[1]) all.push([a, b]); tiles.push(c0.slice()); this.shuffle(all); all.sort((a, b) => !!this.heroAt(...b) - !!this.heroAt(...a)); tiles.push(all[0], all[1], all[all.length - 1]); }
    const first = !this.seen[mv.id]; this.intent = { i, mv, main: main.i, tiles, quick: quick ? 1 : 0, first }; this.known = this.diff === 'easy' || this.diff === 'normal' && first ? 1 : 0; this.e('wind', { mv, quick: !!quick });
  }
  aim() {                                               // 現在出手會打到誰。會隨著移動、嘲諷改變
    const q = this.intent; if (!q) return []; const n = q.mv.nat, A = this.alive; if (n === 'wave' || n === 'charge') return A.map(h => h.i); if (n === 'zone') return A.filter(h => q.tiles.some(t => t[0] === h.tile[0] && t[1] === h.tile[1])).map(h => h.i);
    let m = A.find(h => h.taunt) || this.team[q.main]; if (m.hp <= 0) m = A[0]; if (!m) return []; const g = m.taunt ? null : A.filter(h => h !== m && h.job === 'def' && h.tile[0] === m.tile[0] && h.tile[1] > m.tile[1]).sort((a, b) => b.tile[1] - a.tile[1])[0]; if (g) return [g.i]; if (n !== 'dash' || m.job === 'def') return [m.i]; return [m, ...A.filter(h => h !== m && h.tile[0] === m.tile[0])].map(h => h.i);
  }
  estimate(i) { const q = this.intent; if (!q || !this.aim().includes(i)) return 0; return q.mv.dmg.reduce((s, d) => s + this.foeDmg(this.team[i], d, 1), 0); }
  foeDmg(h, d, mul) { const f = this.foe; return Math.max(1, Math.round(d * this.dk.dmg * mul * (f.weak > 0 ? .75 : 1) * (f.rage ? 1.12 : 1) * (1 + Math.max(0, this.turn - FURY) * .1) * (this.intent && this.intent.quick ? .7 : 1) * ({ atk: 1.1, def: .65, sup: 1 }[h.job]) * [.9, 1, 1.1][h.tile[1]] * (h.tough ? .5 : 1))); }
  hurtFoe(d) { const f = this.foe; d = Math.min(f.hp, Math.max(0, Math.round(d))); f.hp -= d; this.stat.dealt += d; return d; }
  addPoise(n) { const f = this.foe; if (f.broken) return; f.poise += n; if (f.poise >= POISE) { f.poise = 0; f.broken = 1; this.e('broken'); if (this.phase === 'play' && this.intent) { this.intent = null; if (this.resp) this.pullBack(); } } else this.e('poise', { n: f.poise }); }
  checkEnd() { if (this.over) return true; if (this.foe.hp <= 0) { this.phase = 'win'; this.e('win'); return true; } if (!this.alive.length) { this.phase = 'lose'; this.e('lose'); return true; } if (!this.foe.rage && this.foe.hp < this.foe.max * RAGE) { this.foe.rage = 1; this.e('rage'); } return false; }

  // ---------- 玩家能做的事。can… 回傳空字串代表可以，不然就是不行的原因 ----------
  cost(h, k) { return skillOf(h.id, h.job, k).c + (h.deb.numb ? 1 : 0); }
  canSkill(i, k) { const h = this.team[i]; if (this.phase !== 'play') return '現在不能出招'; if (this.quick) return '這是連擊，只來得及出應對牌'; if (h.hp <= 0) return '已經倒下'; if (h.used) return '這回合出過招了'; if (h.cd[h.job + k] > 0) return `還要等 ${h.cd[h.job + k]} 回合`; if (this.qi < this.cost(h, k)) return '氣不夠'; return ''; }
  skill(i, k) { if (this.canSkill(i, k)) return null; const h = this.team[i], sk = skillOf(h.id, h.job, k); this.qi -= this.cost(h, k); delete h.deb.numb; h.used = 1; if (sk.c === 3) h.cd[h.job + k] = 3; this.cast(h, h.job, k); this.checkEnd(); return this.flush(); }
  lowest() { return this.alive.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; }
  cast(h, job, k, free) {
    const sk = skillOf(h.id, job, k), f = this.foe, E = { i: h.i, job, k, dmg: [], got: [], free: !!free }; this.ev.push(Object.assign({ t: 'skill' }, E)); const X = this.ev[this.ev.length - 1], ops = opsOf(sk), up = h.job === 'sup' ? 1.25 : 1; let poise = 0, dr = 0;
    const who = w => w === 'all' ? this.alive : w === 'low' ? [this.lowest()] : [h];
    for (const [op, a, b, c3] of ops) {
      if (op === 'dmg') { let m = (h.job === 'atk' ? 1.2 : 1) * [.9, 1, 1.1][h.tile[1]] * (1 + h.buff / 100 + (this.nextBy !== h.i ? this.next / 100 : 0)) * (f.vul > 0 ? 1.25 : 1) * (f.broken ? 1.5 : 1) * (h.deb.web ? .6 : 1); for (const d of a) X.dmg.push(this.hurtFoe(d * m)); h.buff = 0; if (this.nextBy !== h.i) this.next = 0; delete h.deb.web; }
      if (op === 'weak') f.weak = Math.max(f.weak, a); if (op === 'vul') f.vul = Math.max(f.vul, a); if (op === 'burn') { f.burn = Math.max(f.burn, a); f.burnT = Math.max(f.burnT, b); }
      if (op === 'sh') for (const t of who(a)) { const v = Math.round(b * up); t.sh += v; X.got.push({ i: t.i, sh: v }); } if (op === 'heal') for (const t of who(a)) { const v = Math.min(t.max - t.hp, Math.round(b * up)); t.hp += v; X.got.push({ i: t.i, hp: v }); }
      if (op === 'thorn') h.thorn = Math.max(h.thorn, a); if (op === 'taunt') { for (const t of this.team) t.taunt = 0; h.taunt = 1; } if (op === 'dodge') for (const t of who(a)) t.dodge = Math.max(t.dodge, b || 1); if (op === 'tough') h.tough = 1; if (op === 'clean') for (const t of who(a)) t.deb = {};
      if (op === 'atk') { if (a === 'ally') { this.next += b; this.nextBy = h.i; } else for (const t of this.alive) t.buff += b; } if (op === 'qi') this.qi = Math.min(QI_MAX, this.qi + a); if (op === 'draw') dr += a; if (op === 'poise') poise += a;
    }
    if (dr) this.draw(dr); if (poise && f.hp > 0) this.addPoise(poise);
  }
  job(i, j) { const h = this.team[i]; if (this.phase !== 'play' && this.phase !== 'deploy' || this.quick || h.hp <= 0 || h.job === j) return null; h.job = j; this.e('job', { i, j }); return this.flush(); }
  canMove(i, r, k) { const h = this.team[i]; if (h.hp <= 0) return '已經倒下'; if (this.phase === 'deploy') return ''; if (this.phase !== 'play') return '現在不能移動'; if (this.quick) return '這是連擊，來不及移動'; if (this.moves < 1) return '這回合移動過了'; if (h.tile[0] === r && h.tile[1] === k) return '已經在這裡'; return ''; }
  move(i, r, k) { if (this.canMove(i, r, k)) return null; const h = this.team[i], o = this.team.find(q => q.tile[0] === r && q.tile[1] === k && q !== h), from = h.tile.slice(); h.tile = [r, k]; if (o) o.tile = from; if (this.phase === 'play') this.moves--; this.e('move', { i, o: o ? o.i : -1 }); return this.flush(); }
  canCard(n) { const k = this.hand[n], C = CARDS[k]; if (!C || this.phase !== 'play') return '現在不能出牌'; if (C.k === 're' && !this.intent) return '敵人沒有要攻擊'; if (C.k === 're' && this.resp) return '一次攻擊只能用一張應對牌'; if (this.quick && C.k !== 're' && k !== 'look' && k !== 'qi') return '這是連擊，只來得及出應對牌'; if (this.qi < C.c) return '氣不夠'; if (k === 'bait' && !['dash', 'heavy', 'combo'].includes(this.mv && this.mv.nat) && this.known) return '這一招不是打單體的'; if ((k === 'look' || k === 'bait') && !this.intent) return '敵人沒有要攻擊'; if (!this.targets(n).length) return '沒有可以給的對象'; return ''; }
  targets(n) { const C = CARDS[this.hand[n]]; if (!C || !C.to) return [-1]; if (C.to === 'hit') { const a = this.aim(); return a.length ? a : this.alive.map(h => h.i); } if (C.to === 'used') return this.alive.filter(h => h.used).map(h => h.i); if (C.to === 'fallen') return this.team.filter(h => h.hp < h.max).map(h => h.i); return this.alive.map(h => h.i); }
  card(n, to = -1) {
    if (this.canCard(n)) return null; const T = this.targets(n); if (T[0] !== -1 && !T.includes(to)) return null; const k = this.hand[n], C = CARDS[k], h = this.team[to]; this.qi -= C.c; this.hand.splice(n, 1); this.e('card', { k, to });
    if (C.k === 're') { this.resp = { k, to }; return this.flush(); } this.disc.push(k);
    if (k === 'fire') h.buff += 50; if (k === 'heal') { const v = Math.min(26, h.max - Math.max(0, h.hp)); h.up = h.hp <= 0; h.hp = Math.max(0, h.hp) + v; if (h.up) h.deb = {}; this.e('got', { i: to, hp: v, up: h.up }); } if (k === 'wall') { h.sh += 20; this.e('got', { i: to, sh: 20 }); } if (k === 'qi') this.qi = Math.min(QI_MAX, this.qi + 2); if (k === 'again') h.used = 0; if (k === 'step') { this.moves++; this.draw(1); } if (k === 'look') { this.known = 1; this.draw(1); } if (k === 'bait') { for (const t of this.team) t.taunt = 0; h.taunt = 1; h.sh += 8; this.e('got', { i: to, sh: 8 }); }
    return this.flush();
  }
  pullBack() { this.hand.push(this.resp.k); this.qi = Math.min(QI_MAX, this.qi + CARDS[this.resp.k].c); this.resp = null; this.e('back'); }
  takeBack() { if (!this.resp || this.phase !== 'play') return null; this.pullBack(); return this.flush(); }
  swap(n) { if (this.phase !== 'play' || !this.redraw || !this.hand[n]) return null; this.redraw = 0; this.disc.push(this.hand.splice(n, 1)[0]); this.draw(1); return this.flush(); }      // 每回合可以換掉一張手牌

  // ---------- 迎擊：敵人出手 ----------
  strike() {
    if (this.phase !== 'play') return null; const f = this.foe, q = this.intent;
    if (!q) { if (f.broken) { f.broken = 0; this.e('recover'); } this.tidy(); this.begin(); return this.flush(); }
    const mv = q.mv, R = this.resp, hits = this.aim(), T = this.team, right = R && CARDS[R.k].nat === mv.nat; let out = !hits.length ? 'miss' : !R ? 'hit' : right ? R.k : 'wrong'; if (!hits.length && right) out = 'spread';
    let lead = R && right && R.to >= 0 && (R.k === 'break' ? T[R.to].hp > 0 : hits.includes(R.to)) ? R.to : hits.length ? hits[0] : this.alive[0].i; const X = { mv, out, lead, with: (hits.length ? hits : this.alive.map(h => h.i)).filter(i => i !== lead), res: {}, tried: R ? R.k : '', counter: 0, thorn: 0 }; if (out === 'dodge') X.with = hits.filter(i => i !== lead); this.seen[mv.id] = 1; this.e('strike', X); if (R) this.disc.push(R.k); this.resp = null;
    if (out === 'hit' || out === 'wrong') {
      let th = 0; for (const i of hits) { const h = T[i], r = X.res[i] = { d: [], sh: 0, dodge: 0 }; if (h.thorn) th += h.thorn; if (h.dodge > 0) { r.dodge = 1; h.dodgeUsed = 1; continue; } let lost = 0; for (const d0 of mv.dmg) { let d = this.foeDmg(h, d0, out === 'wrong' ? 2 : 1); const a = Math.min(h.sh, d); h.sh -= a; r.sh += a; d -= a; d = Math.min(d, h.hp); h.hp -= d; lost += d; r.d.push(d); } this.stat.taken += lost; if (h.hp <= 0) { h.hp = 0; r.down = 1; h.sh = h.buff = h.thorn = h.taunt = 0; } else if (lost > 0 && (mv.nat === 'heavy' || mv.nat === 'charge')) { const b = { crimson: 'bleed', brute: 'numb', puppet: 'web' }[f.id]; h.deb[b] = b === 'bleed' ? 2 : 1; r.deb = b; } }
      if (hits.every(i => X.res[i].dodge)) X.out = 'evade'; if (th) X.thorn = this.hurtFoe(th * (f.vul > 0 ? 1.25 : 1)); this.stat[out === 'wrong' ? 'wrong' : 'none']++;
    } else if (right) {
      this.stat.right++; const h = T[lead]; if (out === 'parry') { X.counter = this.hurtFoe(10 * (f.vul > 0 ? 1.25 : 1)); } if (out === 'dome') for (const t of this.alive) { t.sh += 10; X.res[t.i] = { d: [], get: 10 }; } if (out === 'dodge') h.buff += 60; if (out === 'spread') this.qi = Math.min(QI_MAX, this.qi + 2); if (out === 'block') { X.counter = this.hurtFoe(6 * mv.dmg.length * (f.vul > 0 ? 1.25 : 1)); this.draw(1); } if (out === 'break') X.counter = this.hurtFoe(16 * (f.vul > 0 ? 1.25 : 1));
      for (const i of hits) if (T[i].thorn) X.thorn += this.hurtFoe(T[i].thorn); if (!this.checkEnd()) { if (out === 'parry') { this.cast(h, h.job, 0, 1); if (f.hp > 0) this.addPoise(1); } if (out === 'break') this.addPoise(1); }
    }
    if (this.checkEnd()) return this.flush(); this.tidy();
    if (f.rage && !q.quick && !f.broken && this.turn % 2 === 0) { this.quick = 1; this.known = 0; this.moves = 0; this.wind(1); return this.flush(); }      // 暴怒：每兩回合會接著再打一招，只來得及出一張應對牌
    if (f.weak > 0) f.weak--; if (f.vul > 0) f.vul--; this.begin(); return this.flush();
  }
  tidy() { this.intent = null; for (const h of this.team) { h.thorn = h.taunt = h.tough = 0; if (h.dodge > 0) h.dodge--; } }
}
if (typeof module !== 'undefined') module.exports = { Battle, NAT, CARDS, JOBS, DIFF, DEB, opsOf, skillOf };
