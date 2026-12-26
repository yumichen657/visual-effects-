// ==================== 畫面上的字：血條、按鍵、選單 ====================
const HPC = ['#ff5a4d', '#f0903c', '#d9568c'];          // 每一條血換一個顏色，看得出來換條了
const tip = s => { $('tip').textContent = s; $('tip').hidden = !s; };
const inFinale = () => move === FINALE || (G.st === 'end' || G.st === 'win') && !!MODES[G.mode].finale;       // 結局動畫時，畫面上什麼字都不要
function buttons() { const o = G.st === 'orb'; $('bF').textContent = o ? '勾鎖' : player.side < 0 ? '翻上' : '下翻'; $('bF').classList.toggle('hook', o); $('pad').classList.toggle('dim', FLY.includes(G.st)); $('pad').hidden = G.st === 'menu' || inFinale(); $('pause').hidden = ['menu', 'win', 'dead'].includes(G.st); if ($('panel').hidden) $('top').hidden = inFinale(); }
function drawUi() {
  const q = S * px, F = '"Noto Sans TC","PingFang TC",sans-serif'; u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, uic.width, uic.height); u.setTransform(q, 0, 0, q, 0, 0);
  if (cut >= 0) drawCut(); drawArt(); if (move && move.ui) move.ui(); if (on(2.15, 3.02)) return; drawChunks();
  const bh = bars * 22; if (bh > .3) { u.fillStyle = '#04090d'; u.fillRect(0, -1, vw, bh + 1); u.fillRect(0, vh - bh, vw, bh + 1); }
  if (G.st === 'menu' || inFinale()) return; u.globalAlpha = 1 - bars; if (!G.prac) hudBoss(F); hudPlayer(); hudBanner(F); u.globalAlpha = 1;
}
function hudBoss(F) {                                  // 一條一條疊起來的血：最上面那條被打光，就露出下一條
  const n = G.bars.length || 1, v = clamp(foe.hp, 0, 1) * n, lv = clamp(foe.lag, 0, 1) * n, k = Math.max(0, Math.ceil(v - .001)), f = k ? v - (k - 1) : 0, lf = clamp(lv - (k ? k - 1 : 0), 0, 1), w = Math.min(230, vw * .46), x = vw / 2 - w / 2, col = i => HPC[((i % 3) + 3) % 3];
  u.textAlign = 'left'; u.font = `700 12px ${F}`; u.fillStyle = '#f4efe4'; u.fillText(BOSS_NAME, x, 21); const nw = u.measureText(BOSS_NAME).width; u.font = `900 14px ${F}`; u.fillStyle = col(k); u.fillText(`×${k}`, x + nw + 8, 21);
  u.fillStyle = 'rgba(4,12,18,.75)'; u.fillRect(x - 2, 26, w + 4, 9); if (k > 1) { u.fillStyle = col(k - 1); u.globalAlpha *= .45; u.fillRect(x, 28, w, 5); u.globalAlpha /= .45; }
  u.fillStyle = '#fff'; u.fillRect(x, 28, w * lf, 5); u.fillStyle = col(k); u.fillRect(x, 28, w * f, 5); u.fillStyle = 'rgba(255,255,255,.35)'; u.fillRect(x, 28, w * f, 1.4);
}
function hudPlayer() {                                 // 玩家血量：一把小刀一格，沒了就變暗
  const gap = Math.min(14, (vw / 2 - Math.min(230, vw * .46) / 2 - 24) / player.max); for (let i = 0; i < player.max; i++) { const x = 16 + i * gap, y = 21, o = i < player.hp; u.save(); u.translate(x, y); u.rotate(.5); u.fillStyle = o ? '#f2ede2' : 'rgba(242,237,226,.16)'; u.beginPath(); u.moveTo(0, -12); u.lineTo(3, -7); u.lineTo(2.4, 5); u.lineTo(-2, 5); u.lineTo(-2, -9); u.fill(); u.fillStyle = o ? '#ff8a4a' : 'rgba(255,138,74,.18)'; u.fillRect(-4.4, 5, 9, 2); u.fillRect(-1.6, 7, 3.4, 6); u.restore(); }
}
function hudBanner(F) { const b = G.banner; if (!b) return; const a = Math.min(1, b.t * 6) * Math.min(1, (2.4 - b.t) * 3); u.globalAlpha *= a; u.textAlign = 'center'; u.lineJoin = 'round'; u.strokeStyle = 'rgba(4,12,18,.8)'; u.lineWidth = 3; for (const [s, y, f, col] of [[b.a, 52, `500 11px ${F}`, '#c3d3d6'], [b.b, 68, `900 15px ${F}`, '#fff']]) { u.font = f; u.strokeText(s, vw / 2, y); u.fillStyle = col; u.fillText(s, vw / 2, y); } u.globalAlpha /= a || 1; }
function drawCut() {                                   // 大招前的眼神特寫
  const t = cut, op = ss(0, .12, t) * (1 - ss(.72, .86, t)), y = vh * .47, h = 62 * op, W = vw + 30; if (op <= 0) return;
  u.save(); u.beginPath(); u.moveTo(-15, y - h + 16); u.lineTo(W, y - h - 16); u.lineTo(W, y + h - 16); u.lineTo(-15, y + h + 16); u.clip();
  const g = u.createLinearGradient(0, 0, vw, 0); g.addColorStop(0, css(el.deep.map(v => v * .5))); g.addColorStop(1, css(el.main.map(v => v * .7))); u.fillStyle = g; u.fillRect(-20, 0, W + 30, vh);
  u.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { u.fillStyle = css(el.main, .3); const X = ((i * 97.3 - clock * 900) % (vw + 200) + vw + 200) % (vw + 200) - 160; u.fillRect(X, y - 78 + (i * 37) % 156, 150, i % 3 ? 1 : 2.5); } u.globalCompositeOperation = 'source-over';
  const { img, eye: [EX, EY], k } = cutArt; if (img.naturalWidth) { const X = vw * .56 + 90 * Math.pow(1 - ss(0, .3, t), 2) + t * 12, Y = y - 4, gl = ss(.25, .4, t) * (1 - ss(.55, .8, t)); u.drawImage(img, X - EX * k, Y - EY * k, img.naturalWidth * k, img.naturalHeight * k);
    u.globalCompositeOperation = 'lighter'; const r = u.createRadialGradient(X, Y, 0, X, Y, 40); r.addColorStop(0, css(el.main, .7 * gl)); r.addColorStop(1, css(el.main, 0)); u.fillStyle = r; u.fillRect(X - 40, Y - 40, 80, 80); u.fillStyle = css(el.core, gl); u.beginPath(); u.moveTo(X - 100 * gl, Y + 8 * gl); u.lineTo(X, Y - 1.4); u.lineTo(X + 130 * gl, Y - 10 * gl); u.lineTo(X, Y + 1.4); u.fill(); }
  u.restore(); u.strokeStyle = css(el.core); u.lineWidth = 2; for (const s of [-1, 1]) { u.beginPath(); u.moveTo(-15, y + h * s + 16); u.lineTo(W, y + h * s - 16); u.stroke(); }
}
const CUTS = { fox: { img: artImg, eye: [545, 392], k: .5 }, boss: { img: bossArt, eye: [454, 205], k: .62 } }; let cutArt = CUTS.fox;      // 特寫用的立繪、眼睛在圖上的哪裡

// ---------- 紀錄（存在這台裝置的瀏覽器裡；存不了也不影響遊戲）----------
let best = {}; try { best = JSON.parse(localStorage.getItem('moonlake-best') || '{}') || {}; } catch (e) {}
function saveBest() { const m = G.mode, b = best[m]; if (!b || G.tries < b.tries || G.tries === b.tries && G.hits < b.hits) best[m] = { tries: G.tries, hits: G.hits }; try { localStorage.setItem('moonlake-best', JSON.stringify(best)); } catch (e) {} }

// ---------- 面板 ----------
let panelNow = null; const mmss = t => `${Math.floor(t / 60)} 分 ${String(Math.floor(t % 60)).padStart(2, '0')} 秒`;
function panel(k) {
  panelNow = k; $('panel').hidden = !k; $('top').hidden = !!k && k !== 'menu' || inFinale() && !k; for (const id of ['menu', 'talk', 'prac']) $(id).hidden = !(k && (id === 'menu' ? k === 'menu' : id === 'prac' ? k === 'prac' : ['pause', 'dead', 'win'].includes(k))); if (!k) return;
  if (k === 'menu') for (const m in MODES) { const b = best[m]; $('m-' + m).querySelector('small').textContent = b ? `已通關，重來 ${b.tries} 次、被打 ${b.hits} 次` : MODES[m].note; }
  if (k === 'prac') drawPrac();
  const left = G.bars.length - G.no, T = { pause: ['暫停', G.prac ? `練習第 ${G.prac.bar} 條血的「${G.last}」` : `${MODES[G.mode].name}　打到第 ${G.no + 1} 條血，還有 ${left} 條`, '繼續'], dead: ['掉進湖裡了', G.bars.length ? `倒在第 ${G.no + 1} 條血的「${G.last}」，還剩 ${left} 條。` : '', '從這條血重來'], win: [G.mode === 'hard' ? '緋月落下' : '打贏了', `${MODES[G.mode].name}　用了 ${mmss(G.time)}，被打中 ${G.hits} 次，重來 ${G.tries} 次。`, '再打一次'] }[k];
  if (T) { $('tT').textContent = T[0]; $('tB').textContent = T[1]; $('go').textContent = T[2]; $('sel').hidden = !(k === 'pause' && G.prac); }
  const first = k === 'menu' ? $('m-' + G.mode) : k === 'prac' ? $('pGo') : $('go'); setTimeout(() => first.focus({ preventScroll: true }), 0);
}
const pick = { bar: 1, board: 1, mode: 'normal' };      // 練習：選了哪一條血、哪一個板子、多快
function drawPrac() {
  const B = $('pBar'), L = $('pBoard'), M = $('pMode'), mk1 = (box, n, on1, text, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-pressed', on1); b.addEventListener('click', () => { f(); drawPrac(); }); box.append(b); }; for (const x of [B, L, M]) x.textContent = '';
  const A = boardsOf(pick.mode); pick.bar = Math.min(pick.bar, A.length); A.forEach((d, i) => mk1(B, i, pick.bar === i + 1, String(i + 1), () => { pick.bar = i + 1; })); $('pTheme').textContent = A[pick.bar - 1].theme;
  A[pick.bar - 1].boards.forEach((d, i) => mk1(L, i, pick.board === i + 1, d.name, () => { pick.board = i + 1; })); for (const m in MODES) mk1(M, m, pick.mode === m, MODES[m].name, () => { pick.mode = m; });
}
function setPause(v) { if (v && ($('pause').hidden || !$('panel').hidden)) return; G.paused = v; last = 0; if (v) { touch.clear(); held.l = held.r = 0; syncKeys(); panel('pause'); } else panel(null); }
