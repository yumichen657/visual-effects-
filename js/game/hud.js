// ==================== 畫面上的字：血條、按鍵、選單 ====================
const HPC = ['#ff5a4d', '#f0903c', '#d9568c'];          // 每一條血換一個顏色，看得出來換條了
const tip = s => { $('tip').textContent = s; $('tip').hidden = !s; };
const inFinale = () => move === FINALE || (G.st === 'end' || G.st === 'win') && !!MODES[G.mode].finale;       // 結局動畫時，畫面上什麼字都不要
function buttons() { const up = player.side < 0; $('bF').classList.toggle('up', up); $('bF').setAttribute('aria-label', up ? '翻上' : '下翻'); $('pad').classList.toggle('dim', FLY.includes(G.st)); $('bA').classList.toggle('lit', BL.held > 0); $('bA').classList.toggle('now', !!BL.now); $('pad').hidden = ['menu', 'art'].includes(G.st) || inFinale(); $('pause').hidden = ['menu', 'art', 'win', 'dead'].includes(G.st); if ($('panel').hidden) $('top').hidden = inFinale(); }
function drawUi() {
  const q = S * px, F = '"Noto Sans TC","PingFang TC",sans-serif'; u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, uic.width, uic.height); u.setTransform(q, 0, 0, q, 0, 0);
  drawChunks();
  const bh = bars * 22; if (bh > .3) { u.fillStyle = '#04090d'; u.fillRect(0, -1, vw, bh + 1); u.fillRect(0, vh - bh, vw, bh + 1); }
  if (['menu', 'art'].includes(G.st) || inFinale()) return; u.globalAlpha = 1 - bars; if (raging() && (G.st !== 'rage' || G.burn > 0)) hudRage(F); else if (!G.prac) hudBoss(F); hudPlayer(); hudBanner(F); u.globalAlpha = 1;
}
function hudRage(F) {                                  // 暴走：血條變成一條燒著的火，越燒越短
  const w = Math.min(230, vw * .46), x = vw / 2 - w / 2, k = clamp(G.burn, 0, 1), X = x + w * k; u.textAlign = 'left'; u.font = `700 12px ${F}`; u.fillStyle = '#f4efe4'; u.fillText(BOSS_NAME, x, 21); const nw = u.measureText(BOSS_NAME).width; u.font = `900 14px ${F}`; u.fillStyle = k > 0 ? '#ff4766' : '#8d98a0'; u.fillText(k > 0 ? '暴走' : '力竭', x + nw + 8, 21);
  u.fillStyle = 'rgba(4,12,18,.75)'; u.fillRect(x - 2, 26, w + 4, 9); if (k <= 0) return; const g = u.createLinearGradient(x, 0, X + .1, 0); g.addColorStop(0, '#7d0a22'); g.addColorStop(.7, '#ff2f4e'); g.addColorStop(1, '#ffd7c2'); u.fillStyle = g; u.beginPath(); u.moveTo(x, 33); for (let i = 0; i <= 26; i++) { const a = i / 26, h = (2 + 5 * Math.abs(Math.sin(i * 2.1 + clock * 13)) * (.35 + a)) * (i % 2 ? 1 : .5); u.lineTo(x + w * k * a, 28 - h); } u.lineTo(X, 33); u.fill();
}
function hudBoss(F) {                                  // 一條一條疊起來的血：最上面那條被打光，就露出下一條
  const n = G.bars.length || 1, v = clamp(foe.hp, 0, 1) * n, lv = clamp(foe.lag, 0, 1) * n, k = Math.max(0, Math.ceil(v - .001)), f = k ? v - (k - 1) : 0, lf = clamp(lv - (k ? k - 1 : 0), 0, 1), w = Math.min(230, vw * .46), x = vw / 2 - w / 2, col = i => HPC[((i % 3) + 3) % 3];
  u.textAlign = 'left'; u.font = `700 12px ${F}`; u.fillStyle = '#f4efe4'; u.fillText(BOSS_NAME, x, 21); const nw = u.measureText(BOSS_NAME).width; u.font = `900 14px ${F}`; u.fillStyle = col(k); u.fillText(`×${k}`, x + nw + 8, 21);
  u.fillStyle = 'rgba(4,12,18,.75)'; u.fillRect(x - 2, 26, w + 4, 9); if (k > 1) { u.fillStyle = col(k - 1); u.globalAlpha *= .45; u.fillRect(x, 28, w, 5); u.globalAlpha /= .45; }
  u.fillStyle = '#fff'; u.fillRect(x, 28, w * lf, 5); u.fillStyle = col(k); u.fillRect(x, 28, w * f, 5); u.fillStyle = 'rgba(255,255,255,.35)'; u.fillRect(x, 28, w * f, 1.4);
  if (!G.rage) for (let i = 1; i <= PARRY.need; i++) { const X = x + w * (1 - PARRY.share / PARRY.need * i); u.fillStyle = f > 1 - PARRY.share / PARRY.need * i - .001 ? '#04090d' : 'rgba(255,255,255,.4)'; u.fillRect(X - 1, 27, 2, 7); }      // 刻度：每彈中一次掉一格，掉到一半就會自動放技能
}
function hudPlayer() {                                 // 玩家血量：一朵狐火一格，沒了就只剩一點灰
  const gap = Math.min(15, (vw / 2 - Math.min(230, vw * .46) / 2 - 24) / player.max); for (let i = 0; i < player.max; i++) { const x = 17 + i * gap, y = 26, o = i < player.hp, s = Math.sin(clock * 7 + i * 1.9) * 1.1, fl = (k, col) => { u.fillStyle = col; u.beginPath(); u.moveTo(0, 6 * k); u.bezierCurveTo(-6.4 * k, 6 * k, -6 * k, -1.5 * k, -2.4 * k, -5 * k); u.bezierCurveTo(-2 * k, -2.5 * k, -.6 * k, -2.6 * k, (-.4 + s * .3) * k, -5 * k); u.bezierCurveTo((-.2 + s * .3) * k, -8 * k, (.6 + s * .5) * k, -10 * k, (2.6 + s) * k, -13 * k); u.bezierCurveTo((2.4 + s * .4) * k, -8.5 * k, 6.6 * k, -5 * k, 6 * k, .4 * k); u.bezierCurveTo(5.4 * k, 4.4 * k, 2.6 * k, 6 * k, 0, 6 * k); u.fill(); }; u.save(); u.translate(x, y); if (o) { fl(1, '#ff7a36'); u.translate(.2, 1.4); fl(.58, '#ffd58a'); } else fl(.8, 'rgba(242,237,226,.16)'); u.restore(); }
}
function hudBanner(F) { const b = G.banner; if (!b) return; const a = Math.min(1, b.t * 6) * Math.min(1, (2.4 - b.t) * 3); u.globalAlpha *= a; u.textAlign = 'center'; u.lineJoin = 'round'; u.strokeStyle = 'rgba(4,12,18,.8)'; u.lineWidth = 3; for (const [s, y, f, col] of [[b.a, 52, `500 11px ${F}`, '#c3d3d6'], [b.b, 68, `900 15px ${F}`, '#fff']]) { u.font = f; u.strokeText(s, vw / 2, y); u.fillStyle = col; u.fillText(s, vw / 2, y); } u.globalAlpha /= a || 1; }
// ---------- 紀錄（存在這台裝置的瀏覽器裡；存不了也不影響遊戲）----------
let best = {}; try { best = JSON.parse(localStorage.getItem('moonlake-best') || '{}') || {}; } catch (e) {}
function saveBest() { const m = G.mode, b = best[m]; if (!b || G.tries < b.tries || G.tries === b.tries && G.hits < b.hits) best[m] = { tries: G.tries, hits: G.hits }; try { localStorage.setItem('moonlake-best', JSON.stringify(best)); } catch (e) {} }

// ---------- 面板 ----------
let panelNow = null; const mmss = t => `${Math.floor(t / 60)} 分 ${String(Math.floor(t % 60)).padStart(2, '0')} 秒`;
function panel(k) {
  panelNow = k; $('panel').hidden = !k; $('top').hidden = !!k && k !== 'menu' || inFinale() && !k; for (const id of ['menu', 'talk', 'prac']) $(id).hidden = !(k && (id === 'menu' ? k === 'menu' : id === 'prac' ? k === 'prac' : ['pause', 'dead', 'win'].includes(k))); if (!k) return;
  if (k === 'menu') for (const m in MODES) { const b = best[m]; $('m-' + m).querySelector('small').textContent = b ? `已通關，重來 ${b.tries} 次、被打 ${b.hits} 次` : MODES[m].note; }
  if (k === 'prac') drawPrac();
  const left = G.bars.length - G.no, T = { pause: ['暫停', G.prac ? raging() ? `練習暴走的「${G.last}」` : `練習第 ${G.prac.bar} 條血的「${G.last}」` : G.rage ? `${MODES[G.mode].name}　她暴走了，撐到那條火燒完` : `${MODES[G.mode].name}　打到第 ${G.no + 1} 條血，還有 ${left} 條`, '繼續'], dead: ['掉進湖裡了', G.rage ? `倒在她暴走時的「${G.last}」。` : G.bars.length ? `倒在第 ${G.no + 1} 條血的「${G.last}」，還剩 ${left} 條。` : '', G.rage ? G.storm ? '從這一招重來' : '從暴走重來' : '從這條血重來'], win: [G.mode === 'hard' ? '緋月落下' : '打贏了', `${MODES[G.mode].name}　用了 ${mmss(G.time)}，被打中 ${G.hits} 次，重來 ${G.tries} 次。`, '再打一次'] }[k];
  if (T) { $('tT').textContent = T[0]; $('tB').textContent = T[1]; $('go').textContent = T[2]; $('sel').hidden = !(k === 'pause' && G.prac); }
  const first = k === 'menu' ? $('m-' + G.mode) : k === 'prac' ? $('pGo') : $('go'); setTimeout(() => first.focus({ preventScroll: true }), 0);
}
const pick = { bar: 1, board: 1, mode: 'normal' };      // 練習：選了哪一條血、哪一個板子、多快
function drawPrac() {
  const B = $('pBar'), L = $('pBoard'), M = $('pMode'), mk1 = (box, n, on1, text, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', on1); b.addEventListener('click', () => { f(); drawPrac(); }); box.append(b); }; for (const x of [B, L, M]) x.textContent = '';
  const A = boardsOf(pick.mode); pick.bar = Math.min(pick.bar, A.length); A.forEach((d, i) => mk1(B, i, pick.bar === i + 1, i === A.length - 1 ? '暴走' : String(i + 1), () => { pick.bar = i + 1; })); $('pTheme').textContent = A[pick.bar - 1].theme;
  pick.board = Math.min(pick.board, A[pick.bar - 1].boards.length); L.style.gridTemplateColumns = `repeat(${A[pick.bar - 1].boards.length}, 1fr)`; A[pick.bar - 1].boards.forEach((d, i) => mk1(L, i, pick.board === i + 1, d.name, () => { pick.board = i + 1; })); for (const m in MODES) mk1(M, m, pick.mode === m, MODES[m].name, () => { pick.mode = m; });
}
function setPause(v) { if (v && ($('pause').hidden || !$('panel').hidden)) return; G.paused = v; last = 0; if (v) { letGo(); panel('pause'); } else panel(null); }
