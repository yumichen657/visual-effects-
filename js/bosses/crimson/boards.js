// ==================== 緋翼劍姬：第 1～10 條血 × 每條 5 個板子 ====================
// 打到第幾條血，就從那一條的 5 個板子裡隨機抽 1 個。簡單用第 1~5 條、普通用 1~10。困難的 15 條全部寫在 boards-hard.js
//
// ===== 怎麼寫一個新板子 =====
//   { name: '名字', steps: [
//     [0,   'line', {}],                      ← [第幾秒開始, 積木名稱, { 設定 }]，積木和設定的說明在 attacks.js 最上面
//     [1.5, 'wave', { size: 'm' }],
//     ...row(3, .4, 5, 'rain', i => ({ x: 100 + i * 90 })),   ← 連續放：從第 3 秒開始，每隔 .4 秒一個，共 5 個，i 是第幾個（從 0 算）
//   ] }
//   haste：這一條血的 5 個板子整體再快多少（1＝不變）
// 設計原則：① 線一定先從玩家腳下開始，再往外長，不用猜　② 一個板子只教一兩件事，再把它們混在一起
//           ③ 每一刻至少留一個躲得掉的地方（tests/bots.mjs 會自動玩過每個板子檢查）　④ 越後面：預告越短、間隔越密、同時要顧的東西越多
const row = (t, every, n, name, f = () => ({})) => Array.from({ length: n }, (_, i) => [t + i * every, name, f(i)]);
const alt = (i, a, b) => i % 2 ? b : a;

const BOARDS = [

  // ---------- 第 1 條：四招 ----------（一次只出一招，一個板子認一招，最後一個四招輪一遍）
  { theme: '四招', haste: 1, boards: [
    { name: '認月牙', steps: beats(.35, [['moon', { warn: .9 }]], [['moon', { from: 'L', warn: .85 }]], [['moon', { side: 'me', n: 2, gap: .8, warn: .8 }]], [['moon', { size: 'm', warn: .85 }]]) },
    { name: '認衝刺', steps: beats(.45, [['rush', { warn: .95 }]], [['rush', { from: 'L', lane: 'me', warn: .9 }]], [['rush', { lane: 'under', warn: .9 }]], [['rush', { dive: 1, warn: .95 }]], [['rush', { from: 'L', lane: 'me', warn: .85 }]]) },
    { name: '認近身砍', steps: beats(.55, [['near', { warn: .85 }]], [['near', { warn: .8 }]], [['near', { n: 2, gap: .8, warn: .8 }]], [['near', { n: 3, gap: .7, warn: .75 }]]) },
    { name: '認線', steps: beats(.5, [['cut', { L: cols(75, 110, 5), warn: .9 }]], [['cut', { L: cols(20, 110, 6), warn: .9 }]], [['cut', { L: cols(60, 160, 4, { d: 1 }), warn: .95 }]], [['cut', { L: [{ h: 1, side: 'me' }], warn: 1 }]]) },
    { name: '四招輪流', steps: beats(.45, [['moon', { warn: .85 }]], [['rush', { from: 'L', lane: 'me', warn: .9 }]], [['near', { warn: .8 }]], [['cut', { L: cols(75, 110, 5), warn: .9 }]], [['moon', { side: 'me', warn: .8 }]]) },
  ] },

  // ---------- 第 2 條：劍氣 ----------
  { theme: '劍氣', haste: 0.97, boards: [
    { name: '踏浪', steps: row(0, 1.15, 6, 'wave', i => ({ speed: 400 + i * 16, warn: .55 })) },
    { name: '高低浪', steps: [[0, 'wave', {}], [1.2, 'wave', { size: 'm' }], [2.5, 'wave', {}], [3.6, 'wave', { size: 'm' }], [4.9, 'wave', { size: 'm' }], [6, 'wave', {}]] },
    { name: '大月牙', steps: [[0, 'wave', { size: 'l', speed: 360, warn: .8 }], [1.7, 'wave', { side: -1, speed: 360, warn: .7 }], [3.4, 'wave', { size: 'l', speed: 380, warn: .7 }], [5, 'wave', { side: -1, speed: 380, warn: .65 }]] },
    { name: '浪裡線', steps: [[0, 'wave', {}], [1.3, 'line', { warn: 1.1 }], [2.6, 'wave', { size: 'm' }], [4, 'line', { warn: 1.1 }], [4.15, 'line', { dx: 90, warn: 1.1 }], [5.4, 'wave', {}]] },
    { name: '兩面浪', steps: [[0, 'wave', { side: 'me' }], [1.2, 'wave', { side: 'me' }], [2.4, 'wave', { size: 'l', speed: 370, warn: .7 }], [3.9, 'wave', { side: 'me' }], [5, 'wave', { side: 'me', size: 'm' }], [6.2, 'wave', { size: 'l', speed: 390, warn: .65 }]] },
  ] },

  // ---------- 第 3 條：飛劍 ----------
  { theme: '飛劍', haste: 0.98, boards: [
    { name: '點名', steps: [...row(0, .38, 7, 'blade', () => ({ warn: .85 })), ...row(3.5, .3, 9, 'blade', () => ({ warn: .8 }))] },
    { name: '落劍行', steps: [...row(0, .13, 9, 'rain', i => ({ x: 20 + i * 69, warn: .95 })), ...row(.25, .13, 9, 'thorn', i => ({ x: 570 - i * 69, warn: .95 })), ...row(2.5, .12, 9, 'rain', i => ({ x: 570 - i * 69, warn: .92 })), ...row(2.75, .12, 9, 'thorn', i => ({ x: 20 + i * 69, warn: .92 })), ...row(4.8, .08, 9, 'rain', i => ({ x: 20 + i * 69, warn: .92 })), [6, 'line', { h: 1, side: 'me', warn: 1 }]] },
    { name: '天與湖', steps: [...row(0, .08, 7, 'rain', i => ({ x: 25 + i * 90, warn: 1 })), ...row(1.2, .08, 7, 'thorn', i => ({ x: 25 + i * 90, warn: .95 })), ...row(2.4, .08, 7, 'rain', i => ({ x: 565 - i * 90, warn: .92 })), ...row(3.5, .08, 7, 'thorn', i => ({ x: 565 - i * 90, warn: .92 })), [4.6, 'line', { h: 1, side: 'me', warn: 1 }], [5, 'line', { warn: 1.05 }], [6, 'wave', { size: 'm' }]] },
    { name: '劍與浪', steps: [...row(0, .4, 4, 'blade', () => ({ warn: .85 })), [2.4, 'wave', {}], ...row(3.8, .4, 4, 'blade', () => ({ warn: .85 })), [6.1, 'wave', { size: 'm' }]] },
    { name: '缺口', steps: [...[20, 90, 160, 370, 440, 510, 580].flatMap((x, i) => [[i * .06, 'rain', { x, warn: 1.1 }], [i * .06, 'thorn', { x: 600 - x, warn: 1.1 }]]), [1.5, 'wave', { side: 'me' }], ...[20, 230, 300, 370, 440, 510, 580].flatMap((x, i) => [[2.3 + i * .06, 'rain', { x, warn: 1.05 }], [2.3 + i * .06, 'thorn', { x, warn: 1.05 }]]), [3.8, 'wave', { side: 'me' }], ...[20, 90, 160, 230, 300, 510, 580].flatMap((x, i) => [[4.6 + i * .06, 'rain', { x, warn: 1.05 }], [4.6 + i * .06, 'thorn', { x: 600 - x, warn: 1.05 }]]), [6.1, 'line', { warn: .95 }]] },
  ] },

  // ---------- 第 4 條：蝠群 ----------
  { theme: '蝠群', haste: 1, boards: [
    { name: '貼地飛', steps: row(0, 1.5, 4, 'bats', i => ({ n: 6 + i, speed: 410 + i * 14 })) },
    { name: '高低蝠', steps: [[0, 'bats', { high: 140, n: 10 }], [1.3, 'bats', { n: 6 }], [2.9, 'bats', { high: 140, n: 10 }], [3.7, 'line', { warn: 1.1 }], [5, 'bats', { n: 6 }]] },
    { name: '兩面蝠', steps: [[0, 'bats', { side: 'me', n: 9 }], [1.4, 'bats', { side: 'me', n: 9, high: 60 }], [2.8, 'bats', { side: 'me', n: 9 }], [4.2, 'bats', { side: 'me', n: 9, high: 60 }], [5.5, 'bats', { side: 1, n: 6 }]] },
    { name: '蝠環', steps: [[0, 'burst', { x: 420, high: 190, n: 13, warn: .8 }], [1.7, 'bats', { side: 'me', n: 6 }], [2.7, 'burst', { x: 170, high: 190, n: 13, turn: .13, warn: .8 }], [4.3, 'bats', { side: 'me', n: 6 }], [5.2, 'burst', { x: 300, high: 210, n: 15, warn: .75 }]] },
    { name: '蝠與線', steps: [[0, 'bats', { n: 7 }], [1.1, 'line', { warn: 1.1 }], [2.3, 'bats', { high: 140, n: 10 }], [2.8, 'line', { warn: 1.15 }], [2.95, 'line', { dx: 90, warn: 1.15 }], [4.4, 'bats', { n: 8 }], [5.4, 'line', { h: 1, side: 'me', warn: 1.15 }]] },
  ] },

  // ---------- 第 5 條：連招 ----------（同一招換花樣，或兩種招一前一後）
  { theme: '連招', haste: 1, boards: [
    { name: '三道月', steps: beats(.35, [['moon', { n: 3, gap: .75, warn: .8 }]], [['moon', { size: 'l', warn: .85 }]], [['moon', { sky: 1, from: 'L', n: 3, gap: .6, warn: .8 }]], [['moon', { side: -1, warn: .75 }]]) },
    { name: '來回衝', steps: beats(.3, [['rush', { warn: .8 }]], .15, [['rush', { from: 'L', lane: 'me', warn: .75 }]], .15, [['rush', { lane: 'me', warn: .75 }]], [['rush', { dive: 1, from: 'L', warn: .85 }]], .2, [['rush', { dive: 1, warn: .8 }]], [['rush', { lane: 'me', warn: .7 }]]) },
    { name: '砍完接月', steps: beats(.4, [['near', { n: 3, gap: .65, warn: .75 }]], .1, [['moon', { size: 'm', warn: .7 }]], [['near', { n: 3, gap: .62, warn: .7 }]], .1, [['moon', { side: 'me', n: 2, gap: .7, warn: .7 }]]) },
    { name: '線接衝', steps: beats(.4, [['cut', { L: cols(20, 110, 6), warn: .8 }]], .1, [['rush', { lane: 'me', warn: .75 }]], [['cut', { L: cols(75, 110, 5), warn: .8 }]], .1, [['rush', { from: 'L', lane: 'me', warn: .72 }]], [['cut', { web: [295, 260], n: 5, warn: .85 }]]) },
    { name: '連環', steps: beats(.3, [['rush', { warn: .8 }]], .15, [['near', { n: 2, gap: .62, warn: .7 }]], [['cut', { L: cols(75, 110, 5), warn: .75 }]], .15, [['moon', { side: 'me', warn: .65 }]], [['near', { n: 2, gap: .6, warn: .68 }]]) },
  ] },

  // ---------- 第 6 條：蝠牆 ----------
  { theme: '蝠牆', haste: 1.02, boards: [
    { name: '找洞', steps: [[0, 'gate', { hole: 'ground', warn: .8 }], [1.7, 'gate', { hole: 'under' }], [3.4, 'gate', { hole: 'jump' }], [5.1, 'gate', { hole: 'under' }], [6.6, 'gate', { hole: 'ground' }], [1.2, 'line', { warn: 1 }], [4.6, 'line', { warn: 1 }]] },
    { name: '跳洞', steps: [[0, 'gate', { hole: 'jump', warn: .85, speed: 340 }], [1.9, 'gate', { hole: 'ground' }], [3.5, 'gate', { hole: 'jump', speed: 350 }], [5.3, 'gate', { hole: 'high', speed: 340 }], [7, 'gate', { hole: 'under' }]] },
    { name: '牆後線', steps: [[0, 'gate', { hole: 'under' }], [1.5, 'line', { warn: 1 }], [1.6, 'line', { dx: 88, warn: 1 }], [2.8, 'gate', { hole: 'jump' }], [4.3, 'line', { h: 1, side: 'me', warn: 1 }], [5.6, 'gate', { hole: 'ground' }], [6.4, 'line', { warn: 1 }]] },
    { name: '兩面牆', steps: [[0, 'gate', { hole: 'ground', from: 'L' }], [1.6, 'gate', { hole: 'under' }], [3.2, 'gate', { hole: 'jump', from: 'L' }], [4.9, 'gate', { hole: 'under', from: 'L' }], [6.4, 'gate', { hole: 'jump' }]] },
    { name: '牆與浪', steps: [[0, 'wave', {}], [1, 'gate', { hole: 'ground' }], [2.6, 'wave', { size: 'm' }], [3.7, 'gate', { hole: 'under' }], [5.2, 'wave', { from: 'L' }], [6.3, 'gate', { hole: 'jump' }], [2, 'line', { warn: 1 }], [4.7, 'line', { warn: 1 }]] },
  ] },

  // ---------- 第 7 條：繞背 ----------
  { theme: '繞背', haste: 1.02, boards: [
    { name: '前後浪', steps: row(0, 1.15, 7, 'wave', i => ({ from: alt(i, 'R', 'L'), size: i === 3 || i === 5 ? 'm' : 's', warn: .55, speed: 430 + i * 8 })) },
    { name: '突進', steps: [[0, 'dash', { warn: .82 }], [1.3, 'dash', { from: 'L', warn: .78 }], [2.5, 'dash', { side: 'me', warn: .75 }], [3.2, 'line', { warn: 1 }], [3.9, 'dash', { side: 'me', from: 'L', warn: .74 }], [5.1, 'dash', { side: 'me', warn: .72 }], [5.8, 'line', { warn: 1 }], [6.4, 'dash', { side: 'me', from: 'L', warn: .72 }]] },
    { name: '背後居合', steps: [[0, 'iai', { from: 'L', warn: 1 }], [.7, 'line', { warn: 1.05 }], [1.6, 'wave', { from: 'L' }], [2.7, 'iai', { band: 'high', warn: .95 }], [3.1, 'line', { warn: 1 }], [4.1, 'iai', { band: 'full', from: 'L', warn: 1 }], [5.2, 'line', { warn: 1 }], [5.6, 'iai', { side: 'me', warn: .92 }], [6.8, 'wave', { side: 'me' }]] },
    { name: '兩頭蝠', steps: [[0, 'bats', { n: 6 }], [1.4, 'bats', { from: 'L', n: 6 }], [2.8, 'bats', { high: 140, n: 9 }], [3.8, 'bats', { from: 'L', n: 5 }], [5.2, 'bats', { side: 'me', n: 6 }], [6.5, 'bats', { side: 'me', from: 'L', n: 6 }]] },
    { name: '衝與線', steps: [[0, 'dash', { warn: .78 }], [.9, 'line', { warn: .95 }], [1, 'line', { dx: 90, warn: .95 }], [2.2, 'dash', { from: 'L', warn: .74 }], [3, 'line', { h: 1, side: 'me', warn: .98 }], [3.5, 'line', { warn: .98 }], [4.4, 'dash', { side: 'me', warn: .73 }], [5.2, 'line', { d: 1, warn: .98 }], [5.3, 'line', { d: -1, warn: .98 }], [6.4, 'dash', { side: 'me', from: 'L', warn: .72 }]] },
  ] },

  // ---------- 第 8 條：影分身 ----------
  { theme: '影分身', haste: 1.04, boards: [
    { name: '雙影', steps: [[0, 'dash', { ghost: 1, warn: .7 }], [0, 'dash', { ghost: 1, side: -1, from: 'L', warn: .85 }], [1.1, 'dash', { from: 'L', side: 'me', warn: .68 }], [2.2, 'dash', { ghost: 1, side: 'me', warn: .66 }], [2.7, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .66 }], [3.9, 'dash', { side: 'me', warn: .66 }], [4.4, 'dash', { ghost: 1, side: 'other', from: 'L', warn: .75 }], [5.5, 'dash', { ghost: 1, side: 'me', warn: .66 }], [5.9, 'dash', { side: 'me', from: 'L', warn: .68 }], ...row(1.5, 1.4, 4, 'line', () => ({ warn: .92 }))] },
    { name: '影連衝', steps: [...row(0, .62, 10, 'dash', i => ({ ghost: i % 3 ? 1 : 0, from: alt(i, 'R', 'L'), warn: .7, side: i > 3 ? 'me' : 1 }))] },
    { name: '影與墜', steps: [[0, 'dash', { ghost: 1, side: 'me', warn: .7 }], [.6, 'dive', { warn: .85 }], [2.3, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .7 }], [2.9, 'dive', { warn: .82 }], [4.5, 'dash', { ghost: 1, side: 'me', warn: .68 }], [5.1, 'dive', { side: -1, warn: .9 }], [6.6, 'dash', { side: 'me', warn: .68 }], [1.7, 'line', { warn: .95 }], [4, 'line', { warn: .92 }]] },
    { name: '影包圍', steps: [[0, 'dash', { ghost: 1, side: 1, warn: .85 }], [0, 'dash', { ghost: 1, side: 1, from: 'L', warn: 1.25 }], [1.9, 'dash', { ghost: 1, side: 'me', warn: .7 }], [2.2, 'line', { warn: .95 }], [3.6, 'dash', { ghost: 1, side: 'me', warn: .7 }], [4, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .72 }], [4.5, 'dash', { side: 'me', warn: .72 }], [5.8, 'iai', { band: 'full', warn: .85 }], [6.7, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .68 }], [1, 'blade', { warn: .75 }], [2.9, 'blade', { warn: .75 }], [3.2, 'blade', { warn: .75 }], [5.2, 'line', { warn: .9 }]] },
    { name: '影與劍', steps: [...row(0, .5, 4, 'blade', () => ({ warn: .75 })), [1.9, 'dash', { ghost: 1, side: 'me', warn: .75 }], ...row(3, .45, 4, 'blade', () => ({ warn: .72 })), [4.7, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .72 }], [5.7, 'dash', { side: 'me', warn: .7 }], [2.4, 'line', { warn: .92 }], [4.3, 'line', { warn: .92 }], [5.2, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .68 }]] },
  ] },

  // ---------- 第 9 條：血網 ----------
  { theme: '血網', haste: 1.05, boards: [
    { name: '結網', steps: [[0, 'web', { n: 6, high: 210, warn: 1.15 }], [1.3, 'blade', { warn: .75 }], [1.7, 'blade', { warn: .75 }], [2.3, 'web', { n: 7, high: 210, turn: .2, warn: 1.1 }], [3.6, 'blade', { warn: .72 }], [3.95, 'blade', { warn: .72 }], [4.6, 'web', { n: 8, high: 230, turn: .1, warn: 1.1 }], [5.8, 'line', { h: 1, side: 'me', warn: .95 }], [6.4, 'web', { n: 7, high: 230, turn: .3, warn: 1.1 }], [1, 'wave', { side: 'me' }], [3.3, 'wave', { side: 'me' }], [5.4, 'line', { warn: .92 }]] },
    { name: '星斬', steps: [[0, 'web', { n: 5, high: -13, turn: .1, warn: 1.1 }], [1.3, 'wave', { side: 'me' }], [2.1, 'web', { n: 5, high: -13, turn: .5, warn: 1.05 }], [3.4, 'wave', { side: 'me', from: 'L' }], [4.2, 'web', { n: 6, high: -13, turn: .25, warn: 1.05 }], [5.6, 'web', { n: 6, high: -13, turn: 0, warn: 1 }], [1, 'blade', { warn: .72 }], [3, 'blade', { warn: .72 }], [3.3, 'blade', { warn: .72 }], [5, 'blade', { warn: .7 }], [5.3, 'blade', { warn: .7 }]] },
    { name: '網與浪', steps: [[0, 'web', { n: 6, high: 210, warn: 1.15 }], [1.4, 'wave', {}], [2.6, 'web', { n: 6, high: 210, turn: .2, warn: 1.15 }], [4, 'wave', { size: 'l', speed: 410, warn: .6 }], [5.5, 'web', { n: 7, high: 210, warn: 1.1 }], [6.9, 'wave', { size: 'm' }], [1.1, 'line', { warn: .95 }], [3.6, 'line', { warn: .95 }]] },
    { name: '格子', steps: [...row(0, .08, 7, 'line', i => ({ x: 25 + i * 90, warn: 1.1 })), [.3, 'line', { h: 1, side: 'me', warn: 1.1 }], [1.6, 'blade', { warn: .75 }], [1.95, 'blade', { warn: .75 }], ...row(2.4, .08, 7, 'line', i => ({ x: 10 + i * 90, warn: 1.1 })), [2.7, 'line', { h: 1, side: 'me', warn: 1.05 }], [4, 'wave', { side: 'me' }], ...row(4.9, .07, 7, 'line', i => ({ x: 55 + i * 84, warn: 1.05, tilt: .12 })), [5.1, 'line', { h: 1, side: 'me', warn: 1.05 }], [3.4, 'line', { warn: .92 }], [4.3, 'blade', { warn: .72 }]] },
    { name: '網中影', steps: [[0, 'web', { n: 6, high: 220, warn: 1.05 }], [1.1, 'dash', { ghost: 1, side: 'me', warn: .7 }], [2.1, 'web', { n: 5, high: -13, turn: .2, warn: 1.05 }], [3.2, 'dash', { side: 'me', from: 'L', warn: .7 }], [3.7, 'dash', { ghost: 1, side: 'me', warn: .7 }], [4.7, 'web', { n: 7, high: 220, turn: .15, warn: 1.05 }], [5.8, 'dash', { side: 'me', warn: .68 }], [6.3, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .68 }], [1.5, 'line', { warn: .92 }], [4.2, 'line', { warn: .92 }]] },
  ] },

  // ---------- 第 10 條：雙招 ----------（她和黑色分身一起出，最多兩種招同時）
  { theme: '雙招', haste: 1.02, boards: [
    { name: '月過線', steps: beats(.35, [['cut', { L: cols(75, 110, 5), warn: 1.35 }], ['moon', { warn: .65 }, .15]], [['cut', { L: cols(20, 110, 6), warn: 1.35 }], ['moon', { side: 'me', from: 'L', warn: .65 }, .15]], [['moon', { n: 2, gap: .65, warn: .6 }]]) },
    { name: '雙影衝', steps: beats(.35, [['rush', { warn: .75 }], ['rush', { lane: 'air', warn: .85 }, .1]], [['rush', { from: 'L', lane: 'under', warn: .75 }], ['rush', { lane: 'air', warn: .85 }, .1]], [['rush', { dive: 1, warn: .75 }], ['rush', { dive: 1, from: 'L', warn: .75 }, .5]], [['rush', { lane: 'me', warn: .65 }]]) },
    { name: '砍與線', steps: beats(.35, [['cut', { L: cols(75, 110, 5), warn: 1 }], ['near', { warn: .6 }, .2]], [['cut', { L: cols(20, 110, 6), warn: 1 }], ['near', { warn: .6 }, .2]], [['near', { n: 4, gap: .52, warn: .6 }]], [['cut', { web: [295, 260], n: 6, dark: 1, warn: .8 }]]) },
    { name: '上下月', steps: beats(.3, [['moon', { warn: .7 }], ['moon', { side: -1, from: 'L', warn: .7 }, .45]], [['moon', { sky: 1, n: 3, gap: .5, warn: .7 }]], [['moon', { size: 'l', warn: .75 }]], [['moon', { size: 'm', warn: .65 }], ['moon', { side: -1, warn: .65 }]]) },
    { name: '四招齊', steps: beats(.3, [['rush', { lane: 'me', warn: .68 }]], .1, [['near', { n: 2, gap: .52, warn: .6 }]], [['cut', { L: cols(20, 110, 6), warn: 1.2 }], ['moon', { warn: .6 }, .1]], .1, [['rush', { from: 'L', lane: 'me', warn: .65 }]], [['near', { n: 3, gap: .5, warn: .6 }]]) },
  ] },
];
