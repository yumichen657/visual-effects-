// ==================== 緋翼劍姬：困難第 6～15 條血 ====================
// 第 1～5 條沿用 boards.js。這裡的難度來自「疊」，不是把預告變短：每個板子都是好幾層同時進行，躲這一層時要顧到另一層。
//   第 6～10 條：兩層一起來　第 11～14 條：三層，加上輪刃、劍氣流、延遲紅線　第 15 條：全部疊滿，上下兩面都不能一直待著
// 寫法和 boards.js 一樣，多三個小幫手，每個都是「一層」，用 ... 放進 steps：
//   late(t, 線, 等幾秒, 每條隔幾秒)   延遲紅線：先一條一條畫好，等別的招來了才照順序斬
//   reels(t, 隔幾秒, [設定…])         一個接一個的輪刃
//   flip(t, 隔幾秒, 幾次)             逼人換面：輪流打底下和上面，不能一直躲在同一面
const late = (t, L, hold, gap = .3) => L.map((o, i) => [t + i * .12, 'line', { ...(typeof o === 'number' ? { x: o } : o), warn: hold + i * (gap - .12) }]);
const reels = (t, every, L) => L.map((o, i) => [t + i * every, 'reel', o]);
const flip = (t, every, n, size = 's') => row(t, every, n, 'wave', i => i % 2 ? { size, free: 1 } : { side: -1, free: 1 });
const U = o => ({ side: -1, ...o }), LOW = o => ({ high: 44, ...o }), MID = o => ({ high: 150, ...o }), SKY = o => ({ high: 250, ...o });

const HARD = [...BOARDS.slice(0, 5),

  // ---------- 第 6 條：雙層 ----------
  { theme: '雙層', haste: .96, boards: [
    { name: '天蝠地浪', steps: [...row(0, 2.3, 4, 'bats', i => ({ high: 190, n: 9, from: alt(i, 'R', 'L') })), ...row(.7, 1.15, 7, 'wave', i => i % 3 === 2 ? { side: -1 } : {}), [5.2, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '浪下劍', steps: [...row(0, .55, 14, 'blade', () => ({ warn: .85 })), ...row(1, 1.5, 5, 'wave', i => ({ side: 'me' }))] },
    { name: '蝠牆飛劍', steps: [[0, 'gate', { hole: 'ground' }], [1.9, 'gate', { hole: 'under' }], [3.8, 'gate', { hole: 'jump' }], [5.7, 'gate', { hole: 'under' }], [7.4, 'gate', { hole: 'ground' }], ...row(.9, .95, 8, 'blade', () => ({ warn: .85 }))] },
    { name: '上下夾', steps: [...flip(0, 1, 8), ...row(.5, 1.6, 5, 'line', () => ({ warn: 1.05 }))] },
    { name: '墜與蝠', steps: [[0, 'dive', { warn: .92 }], [.9, 'bats', { high: 170, n: 8 }], [2.5, 'dive', { warn: .9 }], [3.4, 'bats', { side: -1, n: 7 }], [5, 'dive', { side: -1, warn: .95 }], [5.9, 'bats', { high: 44, n: 5, from: 'L' }], [7.4, 'dive', { warn: .88 }]] },
  ] },

  // ---------- 第 7 條：輪刃 ----------
  { theme: '輪刃', haste: .97, boards: [
    { name: '三輪', steps: [...reels(0, 1.7, [LOW(), U(), MID(), LOW(), U()]), ...row(1.2, 1.7, 5, 'line', () => ({ warn: 1.05 }))] },
    { name: '輪與浪', steps: [...reels(0, 2.2, [U(), SKY(), U({ from: 'L' }), LOW()]), ...row(1, 1.2, 7, 'wave', i => ({ size: i % 3 === 2 ? 'm' : 's' })), [5.4, 'reel', { high: 44, from: 'L' }], [2.9, 'reel', { high: 44, from: 'R' }]] },
    { name: '對輪', steps: [...reels(0, 2.1, [LOW(), U(), LOW(), U()]), ...reels(1.05, 2.1, [U({ from: 'L' }), LOW({ from: 'L' }), MID({ from: 'L' })]), [7, 'line', { h: 1, side: 'me', warn: 1.05 }], [1.2, 'reel', { high: 44, from: 'L' }]] },
    { name: '輪間突進', steps: [...reels(0, 2, [U(), MID(), U(), MID()]), ...row(1.2, 1.7, 4, 'dash', i => ({ from: alt(i, 'R', 'L'), side: 'me', warn: .8 })), [5.8, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '輪下點名', steps: [...reels(0, 1.8, [SKY(), U(), MID(), U(), LOW()]), ...row(.8, .6, 12, 'blade', () => ({ warn: .82 }))] },
  ] },

  // ---------- 第 8 條：劍氣流 ----------
  { theme: '劍氣流', haste: .97, boards: [
    { name: '穿橋', steps: [[0, 'flow', { n: 12 }], [2.2, 'flow', { n: 12, turn: 3.1, from: 'L' }], [4.4, 'flow', { n: 14, turn: 1.5 }], ...row(1.6, 2.2, 3, 'line', () => ({ warn: 1.05 })), [7, 'wave', { side: 'me' }]] },
    { name: '流與輪', steps: [[0, 'flow', { n: 10 }], [2.6, 'flow', { n: 10, turn: 3.1 }], [5.2, 'flow', { n: 12, from: 'L' }], ...reels(1, 2.6, [U(), SKY(), LOW()]), [3.8, 'reel', { high: 44, from: 'R' }]] },
    { name: '長河', steps: [[0, 'flow', { n: 40, gap: .17, wave: .42, amp: 105, high: 5 }], ...row(2, 1.7, 3, 'line', () => ({ warn: 1.1 })), [5, 'flow', { n: 9, turn: 0, from: 'L' }]] },
    { name: '兩岸', steps: [[0, 'flow', { high: 190, amp: 55, n: 14 }], [.8, 'wave', { side: -1, free: 1 }], [2.2, 'flow', { high: -80, amp: 30, n: 9 }], [2.6, 'wave', { free: 1 }], [4.4, 'flow', { high: 190, amp: 55, n: 14, from: 'L' }], [5.2, 'wave', { side: -1, free: 1, from: 'L' }], [6.6, 'flow', { n: 12 }]] },
    { name: '流上居合', steps: [[0, 'flow', { n: 11 }], [2, 'iai', { warn: .92 }], [3.1, 'flow', { n: 11, turn: 3.1 }], [5.1, 'iai', { band: 'full', from: 'L', warn: .95 }], [6.3, 'flow', { n: 11, turn: 1.6 }]] },
  ] },

  // ---------- 第 9 條：遲斬 ----------
  { theme: '遲斬', haste: .98, boards: [
    { name: '先畫後斬', steps: [...late(0, [40, 150, 260, 370, 480], 2.6), ...row(.9, 1.1, 3, 'wave', i => ({ size: i === 1 ? 'm' : 's' })), ...late(4.6, [550, 440, 330, 220, 110], 2.4), ...row(5.4, 1.1, 3, 'wave', i => ({ side: 'me' })), [3.9, 'bats', { side: 'me', n: 5, from: 'R' }]] },
    { name: '格子浪', steps: [...late(0, [{ h: 1, side: -1 }, 100, 230, 360, 490, { h: 1, side: 1 }], 2.6, .34), [1, 'wave', {}], [2, 'wave', {}], ...late(5, [{ h: 1, side: 1 }, 60, 190, 320, 450, { h: 1, side: -1 }], 2.4, .34), [6, 'wave', { side: 'me' }], [4.1, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '斜雨', steps: [...late(0, [60, 180, 300, 420, 540].map(x => ({ x, d: 1 })), 2.5), ...row(.8, .5, 5, 'blade', () => ({ warn: .85 })), ...late(4.7, [540, 420, 300, 180, 60].map(x => ({ x, d: -1 })), 2.4), ...row(5.5, .5, 4, 'blade', () => ({ warn: .82 })), [2.6, 'reel', { high: 44, from: 'L' }]] },
    { name: '線裡蝠', steps: [...late(0, [90, 210, 330, 450, 570], 2.7), [.8, 'bats', { n: 6 }], [2, 'bats', { high: 150, n: 9, from: 'L' }], ...late(4.8, [20, 140, 260, 380, 500], 2.5), [5.4, 'bats', { side: 'me', n: 6 }], [6.6, 'bats', { side: 'me', n: 6, from: 'L' }], [2.8, 'wave', { side: 'me', free: 1, size: 'm', from: 'R' }]] },
    { name: '記帳', steps: [...late(0, [300, 100, 500, 200, 400], 2.6, .42), [.9, 'dash', { warn: .82 }], [2.1, 'dash', { from: 'L', side: 'me', warn: .8 }], ...late(5, [100, 400, 250, 550, 300], 2.5, .4), [5.9, 'dash', { side: 'me', warn: .8 }], [4.7, 'bats', { side: 'me', n: 5, from: 'R' }], [3.3, 'wave', { side: 'me', free: 1, from: 'R' }]] },
  ] },

  // ---------- 第 10 條：血牢 ----------
  { theme: '血牢', haste: .99, boards: [
    { name: '牢中輪', steps: [[0, 'cage', { l: 110, r: 110, warn: .8, hold: 7.4 }], ...reels(.8, 1.8, [LOW(), U(), MID(), LOW()]), ...row(2, 1.4, 4, 'line', () => ({ warn: .98 }))] },
    { name: '牢中流', steps: [[0, 'cage', { l: 100, r: 100, warn: .8, hold: 7.4 }], [.9, 'flow', { n: 11 }], [3, 'flow', { n: 11, turn: 3.1, from: 'L' }], [5.1, 'flow', { n: 12, turn: 1.5 }], [2.6, 'line', { warn: 1 }], [4.8, 'line', { warn: 1 }]] },
    { name: '牢中帳', steps: [[0, 'cage', { l: 120, r: 120, warn: .8, hold: 7.6 }], ...late(.6, [150, 235, 320, 405], 2.6, .36), [1.4, 'wave', {}], [2.5, 'wave', { side: 'me' }], ...late(4.8, [430, 345, 260, 175], 2.3, .36), [5.5, 'wave', { side: 'me' }]] },
    { name: '牢中雨影', steps: [[0, 'cage', { l: 100, r: 100, warn: .8, hold: 7.4 }], ...row(1, .45, 13, 'blade', () => ({ warn: .82 })), [1.6, 'dash', { ghost: 1, side: 'me', warn: .8 }], [3.4, 'dash', { ghost: 1, side: 'me', from: 'L', warn: .78 }], [5.2, 'dash', { side: 'me', warn: .76 }], [5.2, 'reel', { high: 150, from: 'L' }]] },
    { name: '牢中夾', steps: [[0, 'cage', { l: 110, r: 110, warn: .8, hold: 7.4 }], ...flip(1, 1, 6), ...reels(1.4, 2.6, [SKY(), MID({ from: 'L' })]), [5.6, 'line', { warn: .98 }], [2, 'line', { warn: 1 }]] },
  ] },

  // ---------- 第 11 條：三層 ----------
  { theme: '三層', haste: .99, boards: [
    { name: '輪流線', steps: [...reels(0, 2.2, [LOW(), U(), MID(), U({ from: 'L' })]), [1, 'flow', { high: 200, amp: 60, n: 12 }], [4.6, 'flow', { n: 11, from: 'L' }], ...late(2.6, [120, 260, 400, 540], 2.6, .34), [8.2, 'wave', { side: 'me' }], [2.5, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '潮上輪', steps: [[0, 'tide', { warn: 1, hold: 3.4 }], ...reels(.6, 1.5, [LOW({ from: 'L' }), LOW()]), [1.4, 'bats', { high: 230, n: 8 }], [3.2, 'line', { warn: 1 }], [4.5, 'fire', { warn: 1.05, hold: 2 }], ...row(5.4, .6, 3, 'thorn', () => ({ warn: .88 })), [7.9, 'flow', { n: 11 }]] },
    { name: '浪疊帳', steps: [...late(0, [70, 180, 290, 400, 510], 2.8, .34), ...flip(.8, .95, 4), ...reels(1.2, 2.6, [SKY(), MID()]), ...late(5, [510, 400, 290, 180, 70], 2.4, .32), [5.8, 'wave', { side: 'me' }], [6.8, 'wave', { side: 'me' }], [4.5, 'blade', { warn: 0.82 }], [0.9, 'line', { warn: 1 }]] },
    { name: '劍流夾', steps: [[0, 'flow', { n: 12 }], ...row(1.2, .6, 11, 'blade', () => ({ warn: .82 })), [2.8, 'flow', { n: 12, turn: 3.1, from: 'L' }], [3.4, 'reel', U()], [5.6, 'flow', { n: 12, turn: 1.5 }], [6.2, 'reel', LOW()], [2.5, 'flow', { n: 9, turn: 1.5, from: 'R' }]] },
    { name: '影輪', steps: [...reels(0, 1.9, [U(), SKY(), U({ from: 'L' }), MID(), U()]), ...row(1, 1.5, 5, 'dash', i => ({ ghost: 1, from: alt(i, 'R', 'L'), side: 'me', warn: .78 })), ...row(1.8, 3, 3, 'line', () => ({ warn: 1 })), [5.1, 'wave', { side: 'me', free: 1, from: 'L' }]] },
  ] },

  // ---------- 第 12 條：居合疊 ----------
  { theme: '居合', haste: 1, boards: [
    { name: '輪前居合', steps: [...reels(0, 2.1, [U(), LOW({ from: 'L' }), U({ from: 'L' }), LOW()]), [1.1, 'iai', { warn: .88 }], [2.9, 'iai', { side: 'me', warn: .86 }], [4.6, 'iai', { band: 'high', warn: .84 }], [6.2, 'iai', { side: 'me', band: 'full', from: 'L', warn: .9 }]] },
    { name: '帳上居合', steps: [...late(0, [50, 170, 290, 410, 530], 2.7, .32), [.7, 'iai', { warn: .86 }], [1.8, 'iai', { band: 'high', warn: .84 }], ...late(4.8, [530, 410, 290, 170, 50], 2.4, .3), [5.3, 'iai', { side: 'me', band: 'full', from: 'L', warn: .88 }], [6.3, 'iai', { side: 'me', from: 'L', warn: .82 }], [5.9, 'line', { warn: 1 }], [4.5, 'reel', { side: -1, from: 'R' }], [1.3, 'reel', { high: 44, from: 'L' }]] },
    { name: '流中居合', steps: [[0, 'flow', { n: 12, from: 'L' }], [1.5, 'iai', { warn: .86 }], [2.5, 'flow', { n: 12, turn: 3.1, from: 'L' }], [4, 'iai', { band: 'high', warn: .84 }], [5, 'flow', { high: -80, amp: 28, n: 9 }], [5.6, 'iai', { band: 'low', from: 'L', warn: .86 }], [7.2, 'flow', { n: 12 }]] },
    { name: '一瞬千影', steps: [...row(0, 1.05, 8, 'iai', i => ({ side: i % 3 === 2 ? 'me' : 1, band: ['low', 'high', 'full'][i % 3], from: i > 3 ? 'L' : 'R', warn: .84 })), ...row(.6, 1.6, 5, 'blade', () => ({ warn: .82 })), ...reels(1.4, 3.4, [MID(), U()])] },
    { name: '夾擊', steps: [...row(0, 1.3, 6, 'dash', i => ({ ghost: i % 2, from: alt(i, 'R', 'L'), side: 'me', warn: .76 })), ...reels(.8, 2.5, [U(), SKY(), LOW()]), [2.2, 'line', { warn: .98 }], [4.8, 'line', { warn: .98 }], [7.6, 'iai', { side: 'me', band: 'full', warn: .86 }]] },
  ] },

  // ---------- 第 13 條：鐮與輪 ----------
  { theme: '鐮與輪', haste: 1, boards: [
    { name: '鐮下輪', steps: [[0, 'scythe', { x: 295, n: 4, warn: .95, T: 1.4 }], ...reels(1.2, 2.2, [U(), U({ from: 'L' })]), [5.4, 'flow', { n: 12 }], [6, 'reel', U()], [7.4, 'line', { warn: .98 }], [1.3, 'reel', { high: 44, from: 'R' }]] },
    { name: '輪迴', steps: [[0, 'wheel', { spin: 1.6, warn: 1, turns: 1.5 }], ...row(1.6, 1.5, 3, 'line', () => ({ warn: 1.05 })), [2.6, 'bats', { high: 200, n: 8 }], ...reels(6.4, 1.4, [LOW(), U({ from: 'L' })]), [8.4, 'wave', { side: 'me' }]] },
    { name: '雙鐮', steps: [[0, 'scythe', { x: 150, n: 3, warn: .95, T: 1.35 }], [.6, 'scythe', { x: 450, n: 3, dir: -1, warn: .95, T: 1.35 }], ...row(1.2, .75, 5, 'thorn', () => ({ warn: .85 })), ...late(4.6, [60, 180, 300, 420, 540], 2.2, .3), ...flip(5.2, 1, 3)] },
    { name: '帳中輪', steps: [...late(0, [{ h: 1, side: -1 }, 90, 220, 350, 480, { h: 1, side: 1 }], 3, .38), ...reels(.5, 1.6, [LOW(), SKY(), LOW({ from: 'L' })]), [6, 'flow', { n: 13, turn: 3.1 }], [6.6, 'reel', U({ from: 'L' })], [8, 'line', { warn: .98 }], [6.8, 'reel', { high: 44, from: 'R' }]] },
    { name: '流鐮', steps: [[0, 'flow', { n: 26, gap: .16, wave: .45, amp: 110 }], [2.2, 'line', { warn: 1.05 }], [4, 'line', { warn: 1 }], [5.6, 'scythe', { x: 295, n: 2, warn: .9, T: 1.3 }], [6.4, 'reel', U()], [7.8, 'wave', { side: 'me' }]] },
  ] },

  // ---------- 第 14 條：領域（天色全黑）----------
  { theme: '領域', haste: 1.02, boards: [
    { name: '闇・滿帳', steps: [[0, 'dark', { hold: 10 }], ...late(.3, [{ h: 1, side: 1 }, 60, 180, 300, 420, 540, { h: 1, side: -1 }], 3, .34), [1.2, 'wave', { size: 'm' }], [2.2, 'wave', { side: -1 }], ...reels(1.8, 2.4, [SKY(), LOW()]), ...late(5.8, [120, 240, 360, 480].map(x => ({ x, d: 1 })), 2.4, .32), [6.6, 'wave', { side: 'me' }], [7.6, 'wave', { side: 'me', from: 'L' }]] },
    { name: '闇・流月', steps: [[0, 'dark', { hold: 10 }], [.2, 'flow', { n: 44, gap: .17, wave: .42, amp: 108, high: 2 }], ...reels(2, 2.4, [SKY({ from: 'L' }), LOW({ from: 'L' })]), ...row(2.6, 1.8, 3, 'line', () => ({ warn: 1.02 })), [8.6, 'iai', { side: 'me', warn: .84 }], [2.6, 'reel', { high: 150, from: 'L' }]] },
    { name: '闇・星帳', steps: [[0, 'dark', { hold: 10 }], [.2, 'web', { n: 6, high: -13, turn: .2, warn: 2.4 }], [1, 'wave', { side: 'me' }], [1.9, 'wave', { side: 'me', from: 'L' }], [3.4, 'web', { n: 7, high: 220, turn: .1, warn: 2.2 }], [4, 'reel', U()], [4.4, 'wave', {}], [6.6, 'web', { n: 6, high: -13, turn: .4, warn: 1.9 }], [7.2, 'blade', { warn: .8 }], [7.7, 'blade', { warn: .8 }]] },
    { name: '闇・群影', steps: [[0, 'dark', { hold: 10 }], ...row(.3, .95, 8, 'dash', i => ({ ghost: i % 4 === 3 ? 0 : 1, from: alt(i, 'R', 'L'), side: 'me', warn: .76 })), ...reels(1, 2.3, [U(), SKY(), MID({ from: 'L' })]), ...late(4.6, [80, 200, 320, 440, 560], 2.6, .3), [2.8, 'line', { warn: 1 }], [2.9, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '闇・潮輪', steps: [[0, 'dark', { hold: 10 }], [.2, 'tide', { warn: 1, hold: 3.6 }], [1, 'flow', { high: 190, amp: 60, n: 13 }], [1.6, 'wave', {}], [2.6, 'reel', LOW({ from: 'L' })], [3.4, 'line', { warn: 1 }], [5, 'fire', { warn: 1.05, hold: 1.9 }], ...row(5.9, .55, 4, 'thorn', () => ({ warn: .86 })), [8.4, 'flow', { n: 12 }], [9, 'wave', { side: 'me', from: 'L' }], [1.5, 'reel', { high: 44, from: 'R' }]] },
  ] },

  // ---------- 第 15 條：緋月終幕（最長、疊最多）----------
  { theme: '緋月終幕', haste: 1, boards: [
    { name: '千刃緋月', steps: [[0, 'dark', { hold: 18 }], ...row(.3, .4, 10, 'blade', () => ({ warn: .82 })), ...reels(1, 2.2, [U(), LOW()]), ...late(4.4, [40, 150, 260, 370, 480, 590 - 20], 2.9, .3), ...flip(5.2, 1, 4), [9.4, 'flow', { n: 14 }], [10.2, 'reel', SKY()], [10.8, 'line', { warn: 1 }], [12, 'flow', { n: 14, turn: 3.1, from: 'L' }], [12.6, 'reel', U()], [14.4, 'iai', { band: 'full', warn: .86 }], [15.5, 'iai', { side: 'me', from: 'L', warn: .84 }], [9.7, 'wave', { side: 'me', free: 1, size: 'm', from: 'L' }]] },
    { name: '血月輪舞', steps: [[0, 'dark', { hold: 18 }], ...reels(.2, 1.5, [LOW(), U(), SKY(), U({ from: 'L' }), LOW(), U()]), ...row(1.2, 1.4, 5, 'dash', i => ({ ghost: 1, from: alt(i, 'R', 'L'), side: 'me', warn: .78 })), [9.6, 'wheel', { spin: 1.7, warn: .95, turns: 1 }], [11, 'line', { warn: 1.05 }], [12.6, 'line', { warn: 1 }], ...flip(14, .95, 3), [6.4, 'wave', { side: 'me', free: 1, from: 'L' }]] },
    { name: '無光之海', steps: [[0, 'dark', { hold: 18 }], [.2, 'tide', { warn: 1, hold: 4.4 }], [1, 'wave', { size: 'm' }], ...reels(1.8, 1.8, [LOW({ from: 'L' }), LOW()]), [2.6, 'bats', { high: 230, n: 9 }], [4.4, 'line', { warn: 1 }], [5.8, 'fire', { warn: 1.05, hold: 2.6 }], ...row(6.7, .55, 5, 'thorn', () => ({ warn: .86 })), [9.6, 'cage', { l: 90, r: 90, warn: .8, hold: 6 }], [10.4, 'flow', { n: 12 }], [12.4, 'flow', { n: 12, turn: 3.1, from: 'L' }], [13, 'line', { warn: 1 }], [14.8, 'iai', { side: 'me', warn: .84 }]] },
    { name: '百鬼夜行', steps: [[0, 'dark', { hold: 18 }], ...row(.3, .9, 7, 'dash', i => ({ ghost: i === 6 ? 0 : 1, from: alt(i, 'R', 'L'), side: 'me', warn: .76 })), ...reels(1, 2.4, [U(), SKY(), U()]), ...late(6.2, [80, 200, 320, 440, 560], 2.7, .32), ...row(7, .5, 5, 'blade', () => ({ warn: .82 })), [10.8, 'dive', { warn: .86 }], [11.6, 'bats', { high: 190, n: 9 }], [13.2, 'dive', { side: -1, warn: .92 }], [14, 'reel', LOW()], [15.2, 'line', { warn: .98 }]] },
    { name: '緋月領域', steps: [[0, 'dark', { hold: 18 }], ...late(.3, [{ h: 1, side: -1 }, 60, 180, 300, 420, 540, { h: 1, side: 1 }], 3.2, .34), [1.2, 'wave', {}], [2.2, 'wave', { size: 'm' }], ...reels(1.8, 2.2, [SKY(), LOW({ from: 'L' })]), ...late(6.4, [100, 220, 340, 460].map(x => ({ x, d: -1 })), 2.8, .34), [7.2, 'flow', { n: 13 }], [8.6, 'wave', { side: 'me' }], [11, 'web', { n: 6, high: -13, turn: .2, warn: 2.4 }], [11.8, 'wave', { side: 'me' }], [12.6, 'reel', U()], [14.2, 'iai', { band: 'high', warn: .84 }], [15.2, 'iai', { side: 'me', band: 'full', from: 'L', warn: .88 }]] },
  ] },
];
const boardsOf = mode => MODES[mode].deep ? HARD : BOARDS;
