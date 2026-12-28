// 用機器人試玩規則，看輸贏和回合數：node tests/play.js [場數]
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const ctx = vm.createContext({ console, Math, Object, Set, foe: {}, BLOOD: {}, foxDraw() {}, P: {}, module: { exports: {} } });
const files = ['setup', ...['fox', 'spear', 'dual', 'fist', 'hammer', 'bow', 'mage', 'chain', 'umbrella'].map(h => 'heroes/' + h), 'foes/crimson', 'foes/brute', 'foes/puppet', 'rules'];
vm.runInContext(files.map(f => fs.readFileSync(path.join(root, 'js/card', f + '.js'), 'utf8')).join('\n') + '\n;this.R = { Battle, HEROES, FOES, CARDS, NAT, skillOf, opsOf };', ctx);
const { Battle, HEROES, FOES, CARDS, NAT, skillOf, opsOf } = ctx.R, IDS = Object.keys(HEROES);

// 三種人：rand 亂按、mid 會打但一半時候看錯前搖、good 看得懂前搖也會顧血
function play(team, foe, diff, seed, kind) {
  const b = new Battle({ team: team.map((id, i) => ({ id, job: ['def', 'atk', 'sup'][i], tile: [i, i === 0 ? 2 : i === 1 ? 1 : 0] })), foe, diff, seed }); let r0 = seed * 7919 % 2147483647; const rnd = () => (r0 = r0 * 48271 % 2147483647) / 2147483647, count = {}; b.start(); let guard = 0;
  while (!b.over && guard++ < 200) {
    const nat = b.mv && b.mv.nat, read = kind === 'good' ? rnd() < .93 : kind === 'mid' ? rnd() < .6 : rnd() < .17, want = nat && (read ? NAT[nat].card : Object.values(NAT)[Math.floor(rnd() * 6)].card);
    const give = k => { const n = b.hand.indexOf(k); if (n < 0 || b.canCard(n)) return 0; const T = b.targets(n); const to = k === 'heal' ? T.slice().sort((x, y) => b.team[x].hp - b.team[y].hp)[0] : T[0]; return b.card(n, to) ? 1 : 0; };
    if (!b.quick) { give('qi'); give('step'); if (want && !b.hand.includes(want) && kind !== 'rand') { give('look'); const bad = b.hand.findIndex(k => CARDS[k].k === 're' && b.hand.filter(q => q === k).length > 1); b.swap(bad < 0 ? 0 : bad); } }
    if (want) give(want); const safe = b.resp || !nat; if (b.quick) { b.strike(); continue; }
    if (kind !== 'rand') { const low = b.team.slice().sort((x, y) => x.hp / x.max - y.hp / y.max)[0]; if (low.hp < low.max * .45) give('heal'); if (!safe && nat === 'zone') { const a = b.aim(); if (a.length) for (let r = 0; r < 3 && b.moves; r++) for (let k = 0; k < 3; k++) if (!b.intent.tiles.some(t => t[0] === r && t[1] === k) && !b.heroAt(r, k) && b.moves) b.move(a[0], r, k); } if (!safe && b.aim().length) { const n = b.hand.indexOf('wall'); if (n >= 0 && !b.canCard(n)) b.card(n, b.aim()[0]); } give('fire'); }
    for (let pass = 0; pass < 6; pass++) {                    // 出招：挑現在最划算的
      const opt = []; for (const h of b.alive) if (!h.used) for (const j of ['atk', 'def', 'sup']) for (let k = 0; k < 3; k++) { if (kind === 'rand' && j !== h.job) continue; const keep = h.job; h.job = j; const no = b.canSkill(h.i, k); h.job = keep; if (no) continue; const sk = skillOf(h.id, j, k); let v = rnd() * 6; if (kind !== 'rand') { for (const [op, a, c] of opsOf(sk)) { const missing = b.alive.reduce((s, q) => s + q.max - q.hp, 0); if (op === 'dmg') v += a.reduce((x, y) => x + y, 0) * (j === 'atk' ? 1.2 : 1) * (1 + h.buff / 100); if (op === 'sh') v += safe ? 2 : c * (a === 'all' && (nat === 'wave' || nat === 'charge') ? 2.4 : .9); if (op === 'heal') v += Math.min(missing, c * (a === 'all' ? 2.4 : 1)) * .8; if (op === 'atk') v += c * (a === 'all' ? .4 : .22) * (pass < 1 ? 1 : .3); if (op === 'weak') v += safe ? 4 : 9; if (op === 'vul') v += a * 4; if (op === 'qi') v += a * 9; if (op === 'draw') v += a * 4; if (op === 'burn') v += a * c * .8; if (op === 'thorn') v += safe ? 0 : a * .6; if (op === 'dodge') v += safe ? 0 : 12; if (op === 'poise') v += 8; } v /= Math.pow(sk.c, .85); } opt.push([v, h, j, k]); }
      if (!opt.length) break; opt.sort((x, y) => y[0] - x[0]); const [, h, j, k] = opt[0]; if (h.job !== j) b.job(h.i, j); const s = skillOf(h.id, j, k).n; if (b.skill(h.i, k)) count[s] = (count[s] || 0) + 1; else break; if (b.over) break;
    }
    if (kind === 'good' && !b.over) for (const h of b.alive) if (b.aim().includes(h.i) && !b.resp) b.job(h.i, 'def'); if (!b.over) give('again'); if (!b.over) b.strike();
  }
  return { win: b.phase === 'win', turn: b.turn, hp: b.team.reduce((s, h) => s + h.hp, 0) / b.team.reduce((s, h) => s + h.max, 0), st: b.stat, stuck: !b.over, count };
}
const N = +process.argv[2] || 300, out = [];
for (const diff of ['easy', 'normal', 'hard']) for (const foe of Object.keys(FOES)) { const row = [diff, foe]; for (const kind of ['rand', 'mid', 'good']) { let w = 0, t = 0, hp = 0, stuck = 0; for (let s = 1; s <= N; s++) { const ids = IDS.slice(); const team = [0, 1, 2].map(i => ids.splice((s * (7 + i * 5) + i * 3) % ids.length, 1)[0]), r = play(team, foe, diff, s * 31 + 7, kind); w += r.win; t += r.turn; hp += r.hp; stuck += r.stuck; } row.push(`${kind} 贏 ${(w / N * 100).toFixed(0)}% ${(t / N).toFixed(1)} 回合 剩血 ${(hp / N * 100).toFixed(0)}%${stuck ? ' 卡住' + stuck : ''}`); } out.push(row.join('　')); }
console.log(out.join('\n'));
if (process.argv[3]) { const by = {}; for (let s = 1; s <= N * 3; s++) { const ids = IDS.slice(), team = [0, 1, 2].map(i => ids.splice((s * (7 + i * 5) + (s >> 3) + i * 3) % ids.length, 1)[0]), r = play(team, Object.keys(FOES)[s % 3], 'hard', s * 17 + 3, 'mid'); for (const h of team) { by[h] = by[h] || [0, 0, 0]; by[h][0] += r.win; by[h][1]++; by[h][2] += r.turn; } } console.log(Object.entries(by).map(([h, [w, n, t]]) => `${HEROES[h].name} ${(w / n * 100).toFixed(0)}% (${n} 場，平均 ${(t / n).toFixed(1)} 回合)`).join('\n')); }
module.exports = { play, ctx };
