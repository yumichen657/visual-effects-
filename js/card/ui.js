// ==================== 戰鬥介面：角色、技能、應對牌、強化牌 ====================
// 即時戰鬥，所以按鈕只在開打時建一次，之後只改內容。
// 點角色 → 全場慢動作，旁邊跳出選單選技能；兩種牌都要拖到角色身上，放開才生效
const app = $('app'), esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const ic = k => `<svg class="ic" aria-hidden="true"><use href="#${k}"/></svg>`, natTag = n => `<span class="nat"><span>${NAT[n].n}</span></span>`, dias = n => '<i class="dia"></i>'.repeat(n), JOB3 = ['atk', 'def', 'sup'];

// 頭像：直接用遊戲裡的畫法畫一次
function face(cv, ch, wide) {
  const R = Math.min(2, devicePixelRatio || 1), W = wide ? 240 : 120, H = wide ? 160 : 120; cv.width = W * R; cv.height = H * R; const keep = c, keepClock = clock; c = cv.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); const foeLike = ch.foe, z = wide ? 1.05 : 1.25;
  if (ch.look) { const A = { ch, B: null, ch1: [], gk: 1, f: foeLike ? -1 : 1, aux: {} }; A.J = stickJoints(A, P[ch.idle], 0, 0); const hd = A.J.wh; c.setTransform(R * z, 0, 0, R * z, (W / 2 - (wide ? 0 : hd[0]) * z) * R, (H * (wide ? .32 : .36) - hd[1] * z) * R); drawStick(A); }
  else if (ch.id === 'fox') { const z = 1.75; c.setTransform(R * z, 0, 0, R * z, (W / 2 - 8 * z) * R, (H * .42 + 108 * z) * R); const j = joints(P.idle, 0, 0); FOX.at = {}; foxUpdate(.001, j); try { ch.draw(j); } catch (e) { /* 圖還沒載好 */ } FOX.at = {}; }
  else { const kb = [BJ, BB.v], z = 1.5; c.setTransform(R * z, 0, 0, R * z, W / 2 * R, (H * .34 + 124 * z) * R); const j = bossJoints(P.bidle); bossRestSoft(j); try { drawBossAt(j, 0, 0, 1, 1); } catch (e) { /* 圖還沒載好 */ } [BJ, BB.v] = kb; }
  c = keep; clock = keepClock;
}
function bossRestSoft(j) { const kj = BJ, km = move; BJ = j; move = null; BOSS.at = {}; try { K = BOSS; const r = bossRig(j), W = q => [q[0], q[1]], th = 0; softTick(BOSS, .001, { hair: [W(r.head([374, 160])), r.headA * .5], ribbon: [W(r.head([354, 142])), r.headA * .5], coatB: [W(r.body([392, 545])), 0], coatF: [W(r.body([510, 600])), 0], sash: [W(r.body([498, 446])), 0], skirt: [W(r.body([444, 470])), 0], sleeve: [W(j.fh), 0], tassel: [W(r.sw([226, 560])), 0] }); } catch (e) { /* 同上 */ } BJ = kj; move = km; }

const FACES = {}; const paintFaces = () => { for (const k in HEROES) { FACES[k] = FACES[k] || mk(); face(FACES[k], HEROES[k]); } for (const k in FOES) { FACES[k] = FACES[k] || mk(); face(FACES[k], FOES[k], 1); } };
const putFaces = root => root.querySelectorAll('canvas[data-face]').forEach(k => { const s = FACES[k.dataset.face]; k.width = s.width; k.height = s.height; k.getContext('2d').drawImage(s, 0, 0); });


// 技能按鈕上的一行小字：從 op 整理出來
const brief = sk => sk.brief || (sk.brief = opsOf(sk).map(([o, a, b]) => ({ dmg: () => `傷害 ${a.reduce((x, y) => x + y, 0)}`, sh: () => `${{ self: '自己', all: '全隊', low: '隊友' }[a]}盾 ${b}`, heal: () => `${{ self: '自己', all: '全隊', low: '隊友' }[a]}補 ${b}`, weak: () => '虛弱', vul: () => '易傷', burn: () => '中毒', thorn: () => `反擊 ${a}`, taunt: () => '嘲諷', dodge: () => a === 'all' ? '全隊閃避' : '閃避', tough: () => '減傷', clean: () => '解除', atk: () => a === 'ally' ? `隊友 +${b}%` : `全隊 +${b}%`, qi: () => `氣 +${a}`, draw: () => `抽 ${a}`, poise: () => `架勢 +${a}` }[o] || (() => ''))()).filter(Boolean).slice(0, 3).join('・'));

const E = {};                                           // 介面元件，開打時抓一次
const UI = {
  build() {
    const b = BTL; $('team').innerHTML = b.team.map((h, i) => `<button type="button" class="p" data-hero="${i}" aria-label="${HEROES[h.id].name}"><canvas data-face="${h.id}"></canvas><span class="jb">${ic(h.job)}</span><span class="h"><i></i><u></u></span><span class="s"></span></button>`).join(''); putFaces($('team')); $('jobs').innerHTML = JOB3.map(j => `<button type="button" data-job="${j}" aria-label="換成${JOBS[j].n}職">${ic(j)}${JOBS[j].n}</button>`).join('');
    $('skills').innerHTML = [0, 1, 2].map(k => `<button type="button" class="sk" data-skill="${k}"><b></b><span class="cost"></span><small></small><i class="cd"></i><em></em></button>`).join(''); $('resp').innerHTML = Object.entries(RESP).map(([k, r]) => `<button type="button" class="rc" data-resp="${k}" aria-label="${r.n}，剋${NAT[r.nat].n}：${NAT[r.nat].d}"><span class="t"><b>${r.n}</b>${natTag(r.nat)}</span><small>${NAT[r.nat].s}</small></button>`).join(''); $('qi').innerHTML = '<b></b>' + '<i class="dia"></i>'.repeat(QI_MAX);
    E.p = [...$('team').children]; E.jobs = [...$('jobs').children]; E.sk = [...$('skills').children]; E.rc = [...$('resp').children]; E.qi = [...$('qi').querySelectorAll('.dia')]; $('foeN').textContent = FOE.name; $('foeP').innerHTML = [0, 1, 2].map(() => '<i></i>').join(''); E.po = [...$('foeP').children]; $('warn').hidden = $('ban').hidden = $('out').hidden = $('tip').hidden = true; openMenu(-1); dropAll(); app.classList.remove('charge', 'now', 'locked'); this.key = ''; this.c = 9; this.hand(); this.tick(1); $('hud').hidden = false;
  },
  c: 0, key: '',
  tick(dt) {                                             // 一秒更新十幾次就夠
    if ((this.c += dt) < .06) return; this.c = 0; const b = BTL, f = b.foe, s = UIS.sel, H = b.team[s]; $('foeNow').style.transform = `scaleX(${f.hp / f.max})`; $('foeLag').style.transform = `scaleX(${V1.lag / f.max})`; E.po.forEach((q, i) => q.className = f.broken && f.st === 'stun' || i < f.poise ? 'on' : ''); const st = []; if (b.practice) st.push('練習中'); if (f.st === 'stun' && f.broken) st.push('破防'); if (f.rage) st.push('激怒'); if (f.weak > 0) st.push('虛弱'); if (f.vul > 0) st.push('易傷'); if (f.burnT > 0) st.push('中毒'); if (b.t > FURY) st.push('月蝕'); set($('foeS'), st.join('　'));
    b.team.forEach((h, i) => { const e = E.p[i], k = [h.job, h.hp > 0, i === s].join(); if (e.k !== k) { e.k = k; e.className = 'p' + (i === s ? ' on' : '') + (h.hp <= 0 ? ' off' : ''); e.children[1].innerHTML = ic(h.job); } e.children[2].firstChild.style.width = h.hp / h.max * 100 + '%'; e.children[2].firstChild.className = h.hp < h.max * .35 ? 'lo' : ''; e.children[2].lastChild.style.width = Math.min(100, h.sh / h.max * 160) + '%'; const m = h.buff + (b.nextBy !== i ? b.next : 0), D = Object.keys(h.deb); set(e.children[3], h.hp <= 0 ? '倒下' : D.length ? DEB[D[0]].n : m ? `+${m}%` : h.taunt > 0 ? '嘲諷' : h.dodge ? '閃避' : h.thorn ? '反擊' : Math.ceil(h.hp)); });
    if (H) { E.jobs.forEach((q, i) => { const o = H.job === JOB3[i]; if (q.o !== o) { q.o = o; q.className = o ? 'on' : ''; } }); E.sk.forEach((q, k) => { const sk = skillOf(H.id, H.job, k), id = H.id + H.job + k + (H.deb.numb ? 1 : 0); if (q.id2 !== id) { q.id2 = id; q.children[0].textContent = sk.n; q.children[1].innerHTML = dias(b.cost(H, k)); q.children[2].textContent = brief(sk); q.setAttribute('aria-label', `${sk.n}，${sk.c} 氣，${sk.d}`); } const cd = H.cd[H.job + k] || 0, no = b.canSkill(s, k); q.children[3].style.transform = `scaleY(${cd / CD[sk.c]})`; set(q.children[4], cd > 0 ? Math.ceil(cd) : ''); q.classList.toggle('no', !!no); }); }
    E.qi.forEach((q, i) => { const o = i < b.qi; if (q.o !== o) { q.o = o; q.className = 'dia' + (o ? '' : ' e'); } }); set($('qi').firstChild, '氣 ' + b.qi); for (const q of $('hand').children) q.classList.toggle('no', b.qi < CARDS[q.dataset.k].c);
  },
  hand() { const b = BTL; $('hand').innerHTML = b.hand.map((k, n) => `<button type="button" class="card" data-card="${n}" data-k="${k}" aria-label="${CARDS[k].n}，${CARDS[k].c} 氣，${CARDS[k].d}"><b>${CARDS[k].n}</b><span class="cost">${CARDS[k].c}</span><small>${CARDS[k].s}</small></button>`).join(''); },
  charge(e) { UIS.guide = null; const w = $('warn'); app.classList.toggle('charge', !!e); app.classList.remove('now'); E.rc.forEach(q => q.classList.remove('hint', 'ok', 'bad')); if (!e) { w.hidden = true; return; } const b = BTL, hard = b.diff === 'hard' && !e.known; w.innerHTML = `<span>蓄力</span><b>${hard ? '？？？' : esc(e.mv.n)}</b>${e.known ? natTag(e.mv.nat) + `<small>用「${RESP[NAT[e.mv.nat].card].n}」</small>` : ''}`; w.hidden = false; if (e.known) { const q = E.rc.find(x => x.dataset.resp === NAT[e.mv.nat].card), r = q.getBoundingClientRect(), [x, y] = toLocal({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); q.classList.add('hint'); UIS.guide = { x, y: y - 26 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) / S }; } },
  now(on) { app.classList.toggle('now', on); }, lock(t) { app.classList.add('locked'); clearTimeout(this.lt); this.lt = setTimeout(() => app.classList.remove('locked'), t * 1000); },
  pressed(k, ok) { const q = E.rc.find(x => x.dataset.resp === k); q.classList.add(ok ? 'ok' : 'bad'); },
  outcome(e, b) { const T = { hit: null, miss: ['good', '打空了'], wrong: ['bad', '用錯牌', '受到兩倍傷害'], parry: ['good', '彈反'], dome: ['good', '護幕'], dodge: ['good', '閃身'], spread: ['good', '散開'], block: ['good', '格架'], break: ['good', '斷招'] }[e.out], o = $('out'); o.hidden = true; this.now(false); $('warn').hidden = true; if (!T) { if (!SAVE.taught || b.practice) this.tip(`這招是「${e.mv.n}」，要用「${RESP[NAT[e.mv.nat].card].n}」。拖到他身上，看到白光再放開。`); return; } void o.offsetWidth; const rt = b.resp && b.resp.ok ? b.resp.rt : 0; o.className = T[0]; o.innerHTML = `<b>${T[1]}</b><span>${T[2] || (rt > .02 ? `反應 ${rt.toFixed(2)} 秒` : '')}</span>`; o.hidden = false; clearTimeout(this.ot); this.ot = setTimeout(() => { o.hidden = true; }, 1300); },
  banner(t, small) { const e = $('ban'); e.hidden = true; void e.offsetWidth; e.className = small ? 'small' : ''; e.textContent = t; e.hidden = false; clearTimeout(this.bt); this.bt = setTimeout(() => { e.hidden = true; }, 1600); }, toast(t) { this.banner(t, 1); }, tip(t) { const e = $('tip'); if (e.textContent === t && !e.hidden) return; e.textContent = t; e.hidden = false; clearTimeout(this.tt); this.tt = setTimeout(() => { e.hidden = true; }, 5200); },
};
const set = (e, t) => { t = String(t); if (e.tx !== t) { e.tx = t; e.textContent = t; } };

// ---------- 操作 ----------
const ROT = matchMedia('(orientation:portrait) and (max-width:820px) and (pointer:coarse)'), toLocal = e => { const x = ROT.matches ? e.clientY : e.clientX, y = ROT.matches ? innerWidth - e.clientX : e.clientY; return [x / S, y / S, x, y]; };
const playing = () => BTL && !BTL.over && !PAUSED && $('panel').hidden; let PAUSED = false;
// 點角色：全場變慢，選單出現在他旁邊。-1 是關掉
function openMenu(i) {
  const m = $('menu'), b = BTL; if (i < 0 || !b || b.over || b.team[i].hp <= 0) { if (UIS.sel >= 0) SND.play('fast'); UIS.sel = -1; m.hidden = true; app.classList.remove('slow'); return; }
  UIS.sel = UIS.last = i; m.hidden = false; app.classList.add('slow'); SND.play('slow'); UI.c = 9; UI.tick(0);
  const C = HC[i], k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')), W = stage.clientWidth, H = stage.clientHeight, w = m.offsetWidth, h = m.offsetHeight, [X, Y] = toScreen(C.to[0], C.to[1] - 62), g = 50 * cam.z * S, left = X * S + g + w > W - 8 * k ? X * S - g - w : X * S + g; m.style.left = left + 'px'; m.style.top = clamp(Y * S - h / 2, 68 * k, Math.max(68 * k, H - 76 * k - h)) + 'px';
}
function tapHero(i) { if (BTL.team[i].hp <= 0) { UI.toast('他倒下了，拖「療傷」給他'); return; } openMenu(UIS.sel === i ? -1 : i); }
function doSkill(k) { const b = BTL; if (UIS.sel < 0) return; const no = b.canSkill(UIS.sel, k); if (no) { SND.play('no'); UI.toast(no === '冷卻' ? '還在冷卻' : no); return; } b.skill(UIS.sel, k); openMenu(-1); UI.c = 9; }
function doResp(k, to) { const r = BTL.press(k, to); if (r === 'none') { SND.play('no'); UI.lock(.35); UI.toast('應對牌只能擋蓄力的攻擊'); } else if (r === 'who') { SND.play('no'); UI.toast('要放在被瞄準的人身上'); } else if (r === 'lock') SND.play('no'); }
function doCard(n, to) { const b = BTL, C = CARDS[b.hand[n]]; if (!b.card(n, to)) { SND.play('no'); UI.toast(C && b.qi < C.c ? '氣不夠' : '他倒下了，只有療傷有用'); } UI.c = 9; }

// ---------- 拖牌 ----------
// UIS.card 是正在拖的牌：resp 應對牌、k 強化牌、to 現在對準誰
function canTake(q, i) { const b = BTL, h = b.team[i]; if (q.resp) return (b.foe.st === 'wind' || b.foe.st === 'go') && !b.resp && b.lock <= 0 && b.needs(i); return h.hp > 0 || q.k === 'heal'; }
function aimCard(e) { const q = UIS.card, [lx, ly, x, y] = toLocal(e), over = document.elementFromPoint(e.clientX, e.clientY), chip = over && over.closest('[data-hero]'); let i = chip ? +chip.dataset.hero : heroNear(lx, ly, 1.8, n => canTake(q, n)); if (i != null && !canTake(q, i)) i = null; q.to = i; q.near = chip ? 1 : heroNear(lx, ly, 1.3) != null; const g = $('ghost'); g.style.left = x + 'px'; g.style.top = y + 'px'; g.classList.toggle('ready', i != null); }
function dropAll() { for (const k in PRESS) delete PRESS[k]; UIS.card = UIS.drag = UIS.hover = null; $('ghost').hidden = true; app.classList.remove('hold'); }
const PRESS = {};                                       // 每根手指各自記：在拖角色還是拖牌
$('hud').addEventListener('pointerdown', e => {
  const t = e.target.closest('button'); if (!t) return; SND.boot(); if (t.id === 'pauseB') { showPause(); return; } if (!playing()) return; e.preventDefault(); const d = t.dataset, [, , x, y] = toLocal(e);
  if (d.skill) doSkill(+d.skill); else if (d.job) { if (BTL.job(UIS.sel, d.job)) UI.c = 9; } else if (d.hero) tapHero(+d.hero); else if ((d.resp || d.card) && !Object.values(PRESS).some(q => q.pick)) { PRESS[e.pointerId] = { pick: d.resp ? { resp: d.resp, to: null } : { k: d.k, n: +d.card, to: null }, x, y, el: t }; t.classList.add('held'); if (t.hasPointerCapture && t.hasPointerCapture(e.pointerId)) t.releasePointerCapture(e.pointerId); }
});
$('hud').addEventListener('click', e => { const t = e.target.closest('button'); if (e.detail || !t) return; if (t.id === 'pauseB') { showPause(); return; } if (!playing()) return; const d = t.dataset; if (d.resp) doResp(d.resp); else if (d.skill) doSkill(+d.skill); else if (d.job) BTL.job(UIS.sel, d.job); else if (d.hero) tapHero(+d.hero); else if (d.card) doCard(+d.card); UI.c = 9; });   // 用 Tab 加 Enter 操作的人
$('stage').addEventListener('pointerdown', e => { SND.boot(); if (!playing()) return; const [lx, ly] = toLocal(e), p = pickAt(lx, ly); if (p.hero != null) PRESS[e.pointerId] = { hero: p.hero, lx, ly }; else openMenu(-1); });
addEventListener('pointermove', e => {
  const q = PRESS[e.pointerId]; if (!q || !playing()) return; const [lx, ly, x, y] = toLocal(e);
  if (q.hero != null) { if (!q.on && Math.hypot(lx - q.lx, ly - q.ly) < 9) return; if (!q.on) { q.on = 1; openMenu(-1); } UIS.drag = q; UIS.hover = pickAt(lx, ly).tile; return; }
  if (!q.on) { if (Math.hypot(x - q.x, y - q.y) < 7) return; q.on = 1; UIS.card = q.pick; const g = $('ghost'); g.innerHTML = ''; g.append(q.el.cloneNode(true)); g.className = q.pick.resp ? 'rsp' : ''; g.hidden = false; app.classList.add('hold'); } aimCard(e);
});
const letGo = e => {
  const q = PRESS[e.pointerId]; if (!q) return; delete PRESS[e.pointerId]; const up = e.type === 'pointerup' && playing();
  if (q.hero != null) { const t = UIS.hover; UIS.drag = UIS.hover = null; if (!up) return; if (!q.on) tapHero(q.hero); else if (t && !BTL.move(q.hero, ...t)) SND.play('no'); return; }
  q.el.classList.remove('held'); if (q.on && up) aimCard(e); UIS.card = null; $('ghost').hidden = true; app.classList.remove('hold'); if (!up) return; const c1 = q.pick, b = BTL;
  if (!q.on) { UI.toast('按住牌，拖到角色身上'); return; } if (c1.k && b.hand[c1.n] !== c1.k) c1.n = b.hand.indexOf(c1.k); if (c1.to != null) { if (c1.resp) doResp(c1.resp, c1.to); else if (c1.n >= 0) doCard(c1.n, c1.to); return; }
  if (c1.near) { SND.play('no'); if (c1.resp) UI.toast(b.foe.st !== 'wind' && b.foe.st !== 'go' ? '應對牌只能擋蓄力的攻擊' : b.lock > 0 ? '剛剛放太早，等一下' : b.resp ? '這一下已經放過牌了' : '要放在被瞄準的人身上'); }
}; addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo); addEventListener('contextmenu', e => { if (playing()) e.preventDefault(); });
const KEYR = { u: 'parry', i: 'dome', o: 'dodge', j: 'spread', k: 'block', l: 'break' };
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !BTL) return; const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') { if (playing()) { if (k === 'escape' && UIS.sel >= 0) openMenu(-1); else showPause(); } else if (PAUSED) resume(); return; } if (!playing()) return; if (KEYR[k]) doResp(KEYR[k]); else if ('123'.includes(k)) tapHero(+k - 1); else if ('qwe'.includes(k)) doSkill('qwe'.indexOf(k)); else if ('asd'.includes(k) && UIS.sel >= 0) { BTL.job(UIS.sel, JOB3['asd'.indexOf(k)]); UI.c = 9; } else if ('zxcv'.includes(k) && BTL.hand['zxcv'.indexOf(k)]) doCard('zxcv'.indexOf(k)); else return; e.preventDefault(); });
