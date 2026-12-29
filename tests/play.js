// 用機器人即時試玩規則，看輸贏和時間：node tests/play.js [場數] [隨便填：加印每個角色的勝率]
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const ctx = vm.createContext({ console, Math, Object, Set, foe: {}, BLOOD: {}, foxDraw() {}, P: {}, module: { exports: {} } });
const files = ['setup', ...['fox', 'spear', 'dual', 'fist', 'hammer', 'bow', 'mage', 'chain', 'umbrella'].map(h => 'heroes/' + h), 'foes/crimson', 'foes/brute', 'foes/puppet', 'rt'];
vm.runInContext(files.map(f => fs.readFileSync(path.join(root, 'js/card', f + '.js'), 'utf8')).join('\n') + '\n;this.R = { Fight, HEROES, FOES, CARDS, NAT, RESP, opsOf, skillOf };', ctx);
const { Fight, HEROES, FOES, CARDS, NAT, RESP, opsOf, skillOf } = ctx.R, IDS = Object.keys(HEROES);
// read 認對前搖的機率　hit 抓到時機的機率　act 幾秒做一件事　dodge 躲小招的機率
const WHO = { '不按應對': { read: 0, hit: 0, act: 1.6, dodge: .3 }, '新手': { read: .5, hit: .55, act: 3.2, dodge: .1 }, '普通': { read: .75, hit: .8, act: 2.2, dodge: .25 }, '熟練': { read: .95, hit: .95, act: 1.3, dodge: .55 } };
function play(team, foe, diff, seed, who) {
  const W = WHO[who], b = new Fight({ team: team.map((id, i) => ({ id, job: ['def', 'atk', 'sup'][i], tile: [[1, 2], [0, 1], [2, 0]][i] })), foe, diff, seed }); let r0 = seed * 7919 % 2147483647; const rnd = () => (r0 = r0 * 48271 % 2147483647) / 2147483647, count = {}; let think = 1, plan = null;
  while (!b.over && b.t < 420) {
    b.tick(1 / 30); for (const e of b.flush()) {
      if (e.t === 'wind') plan = rnd() < (W.read ? (e.known ? .97 : W.read) : 0) ? NAT[e.mv.nat].card : W.read ? Object.keys(RESP)[Math.floor(rnd() * 6)] : null;
      if (e.t === 'flash' && plan) { plan = { k: plan, at: rnd() < W.hit ? b.foe.win * (.45 + rnd() * .45) : rnd() < .5 ? 9 : b.foe.win * .9 }; if (plan.at > 1) plan = null; }
      if (e.t === 'small' && rnd() < W.dodge) { const h = b.team[e.main]; if (b.canMove(h.i)) for (const [r, k] of [[0, 1], [1, 1], [2, 1], [0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]]) if (!b.heroAt(r, k) && !e.tiles.some(t => t[0] === r && t[1] === k)) { b.move(h.i, r, k); break; } }
    }
    if (plan && plan.at && b.foe.st === 'go' && b.foe.t >= plan.at) { b.press(plan.k); plan = null; }
    if ((think -= 1 / 30) > 0) continue; think = W.act * (.6 + rnd() * .8); const low = b.lowest(); if (!low) continue;
    const c = b.hand.findIndex(k => b.qi >= CARDS[k].c && (k === 'heal' ? low.hp < low.max * .55 || b.alive.length < 3 : k === 'qi' ? b.qi < 6 : k === 'wall' ? low.hp < low.max * .7 : k !== 'bait')); if (c >= 0) { b.card(c); continue; }
    const opt = []; for (const h of b.alive) for (const j of ['atk', 'def', 'sup']) for (let k = 0; k < 3; k++) { const kj = h.job; h.job = j; const no = b.canSkill(h.i, k); h.job = kj; if (no) continue; const sk = skillOf(h.id, j, k); let v = rnd() * 5; const miss = b.alive.reduce((s, q) => s + q.max - q.hp, 0); for (const [op, a, c2] of opsOf(sk)) { if (op === 'dmg') v += a.reduce((x, y) => x + y, 0) * (j === 'atk' ? 1.2 : 1); if (op === 'heal') v += Math.min(miss, c2 * (a === 'all' ? 2.4 : 1)) * .9; if (op === 'sh') v += c2 * (a === 'all' ? 1.5 : .7); if (op === 'weak' || op === 'vul') v += a * .8; if (op === 'atk') v += c2 * (a === 'all' ? .4 : .2); if (op === 'burn') v += a * c2 / 2 * .8; if (op === 'qi') v += a * 8; if (op === 'poise') v += 10; if (op === 'draw') v += a * 4; if (op === 'dodge' || op === 'thorn') v += 5; } opt.push([v / Math.pow(sk.c, .85), h, j, k]); }
    if (!opt.length) continue; opt.sort((x, y) => y[0] - x[0]); const [, h, j, k] = opt[0]; b.sel = h.i; b.job(h.i, j); if (b.skill(h.i, k)) { const n = skillOf(h.id, j, k).n; count[n] = (count[n] || 0) + 1; }
  }
  return { win: b.over === 'win', t: b.t, hp: b.team.reduce((s, h) => s + h.hp, 0) / b.team.reduce((s, h) => s + h.max, 0), st: b.stat, stuck: !b.over, count, b };
}
module.exports = { play, ctx };
if (require.main === module) {
  const N = +process.argv[2] || 200; for (const diff of ['easy', 'normal', 'hard']) for (const foe of Object.keys(FOES)) { const row = [diff.padEnd(6), foe.padEnd(7)]; for (const who in WHO) { let w = 0, t = 0, hp = 0, st = 0; for (let s = 1; s <= N; s++) { const ids = IDS.slice(), team = [0, 1, 2].map(i => ids.splice((s * (7 + i * 5) + i * 3) % ids.length, 1)[0]), r = play(team, foe, diff, s * 31 + 7, who); w += r.win; t += r.t; hp += r.hp; st += r.stuck; } row.push(`${who} ${(w / N * 100).toFixed(0)}% ${(t / N).toFixed(0)}秒 血${(hp / N * 100).toFixed(0)}%${st ? ' 沒打完' + st : ''}`); } console.log(row.join('　')); }
  if (process.argv[3]) { const by = {}; for (let s = 1; s <= N * 3; s++) { const ids = IDS.slice(), team = [0, 1, 2].map(i => ids.splice((s * (7 + i * 5) + (s >> 3) + i * 3) % ids.length, 1)[0]), r = play(team, Object.keys(FOES)[s % 3], 'normal', s * 17 + 3, '普通'); for (const h of team) { by[h] = by[h] || [0, 0]; by[h][0] += r.win; by[h][1]++; } } console.log(Object.entries(by).map(([h, [w, n]]) => `${HEROES[h].name} ${(w / n * 100).toFixed(0)}%`).join('　')); }
}
