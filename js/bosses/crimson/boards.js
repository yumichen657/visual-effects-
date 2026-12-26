// ==================== 緋翼劍姬：第 1～10 條血 × 每條 5 個板子（簡單、普通）====================
// 打到第幾條血，就從那一條的 5 個板子裡隨機抽 1 個。簡單用第 1~5 條、普通用 1~10。困難的 15 條寫在 boards-hard.js
//
// ===== 怎麼寫一個新板子 =====
//   { name: '名字', steps: beats(.4,                                  ← 每一波結束後空幾秒
//     [['rush', { lane: 'me', warn: .8 }]],                           ← 第一波：一招
//     [['cut', { L: cols(75, 110, 5), warn: 1.3 }], ['moon', { warn: .7 }, .1]],     ← 第二波：線＋晚 .1 秒的月牙（後寫的由黑色分身出）
//   ) },
//   招式只有四種：moon 月牙、rush 衝刺、near 近身砍、cut 線，設定寫在 attacks.js 最上面
//   haste：這一條血整體再快多少（1＝不變）
// 設計原則：① 一波一題：同一波最多兩種招　② 近身砍最多連兩刀　③ 前搖不能省，越後面只是越短　④ 每一刻至少留一個躲得掉的地方（tests/bots.mjs 會檢查）
const BOARDS = [

  // ---------- 第 1 條：四招 ----------（一次只出一招，一個板子認一招，最後一個四招輪一遍）
  { theme: '四招', haste: 1, boards: [
    { name: '認月牙', steps: beats(.5, [['moon', { warn: .88 }]], [['moon', { from: 'L', warn: .88 }]], [['moon', { side: 'me', n: 2, gap: .8, warn: .88 }]], [['moon', { size: 'm', warn: .88 }]]) },
    { name: '認衝刺', steps: beats(.5, [['rush', { warn: .92 }]], [['rush', { from: 'L', lane: 'me', warn: .92 }]], [['rush', { lane: 'under', warn: .92 }]], [['rush', { dive: 1, warn: .95 }]], [['rush', { from: 'L', lane: 'me', warn: .92 }]]) },
    { name: '認近身砍', steps: beats(.5, [['near', { warn: .82 }]], [['near', { warn: .82 }]], [['near', { n: 2, gap: .78, warn: .82 }]], [['moon', { warn: .88 }]], [['near', { n: 2, gap: .78, warn: .82 }]]) },
    { name: '認線', steps: beats(.5, [['cut', { L: cols(75, 110, 5), warn: .92 }]], [['cut', { L: cols(20, 110, 6), warn: .92 }]], [['cut', { L: cols(40, 160, 4, { d: 1 }), warn: .98 }]], [['cut', { L: cols(75, 110, 5), warn: .92 }]]) },
    { name: '四招輪流', steps: beats(.5, [['moon', { warn: .88 }]], [['rush', { from: 'L', lane: 'me', warn: .92 }]], [['near', { warn: .82 }]], [['cut', { L: cols(75, 110, 5), warn: .92 }]], [['moon', { side: 'me', warn: .88 }]]) },
  ] },

  // ---------- 第 2 條：月牙 ----------（高的、低的、一串的）
  { theme: '月牙', haste: 1, boards: [
    { name: '踏浪', steps: beats(.48, [['moon', { n: 2, gap: .78, warn: .86 }]], [['moon', { from: 'L', n: 2, gap: .78, warn: .86 }]], [['moon', { side: -1, warn: .86 }]], [['moon', { n: 2, gap: .78, warn: .86 }]]) },
    { name: '高低月', steps: beats(.48, [['moon', { warn: .86 }]], [['moon', { size: 'm', warn: .86 }]], [['moon', { from: 'L', warn: .86 }]], [['moon', { size: 'm', from: 'L', warn: .86 }]]) },
    { name: '大月牙', steps: beats(.48, [['moon', { size: 'l', warn: .92 }]], [['moon', { side: -1, warn: .86 }]], [['moon', { size: 'l', from: 'L', warn: .92 }]], [['moon', { side: 'me', warn: .86 }]]) },
    { name: '月與砍', steps: beats(.48, [['moon', { warn: .86 }]], [['near', { warn: .8 }]], [['moon', { size: 'm', warn: .86 }]], [['near', { warn: .8 }]], [['moon', { side: 'me', warn: .86 }]]) },
    { name: '月與線', steps: beats(.48, [['moon', { warn: .86 }]], [['cut', { L: cols(75, 110, 5), warn: .9 }]], [['moon', { size: 'm', from: 'L', warn: .86 }]], [['cut', { L: cols(20, 110, 6), warn: .9 }]]) },
  ] },

  // ---------- 第 3 條：衝刺 ----------（離開那條紅帶）
  { theme: '衝刺', haste: 1, boards: [
    { name: '來回衝', steps: beats(.46, [['rush', { lane: 'me', warn: .87 }]], [['rush', { from: 'L', lane: 'me', warn: .87 }]], [['rush', { lane: 'me', warn: .87 }]], [['rush', { from: 'L', lane: 'me', warn: .87 }]]) },
    { name: '俯衝', steps: beats(.46, [['rush', { dive: 1, warn: .9 }]], [['rush', { dive: 1, from: 'L', warn: .9 }]], [['rush', { lane: 'me', warn: .87 }]], [['rush', { dive: 1, warn: .9 }]]) },
    { name: '兩條路', steps: beats(.46, [['rush', { warn: .87 }]], [['rush', { warn: .87 }], ['rush', { lane: 'air', warn: .87 }]], [['rush', { lane: 'under', warn: .87 }]], [['rush', { lane: 'under', warn: .87 }], ['rush', { lane: 'air', warn: .87 }]]) },
    { name: '衝與砍', steps: beats(.46, [['rush', { lane: 'me', warn: .87 }]], [['near', { warn: .78 }]], [['rush', { from: 'L', lane: 'me', warn: .87 }]], [['near', { n: 2, gap: .75, warn: .78 }]], [['rush', { lane: 'me', warn: .87 }]]) },
    { name: '衝與月', steps: beats(.46, [['rush', { lane: 'me', warn: .87 }]], [['moon', { side: 'me', warn: .83 }]], [['rush', { dive: 1, from: 'L', warn: .9 }]], [['moon', { size: 'm', warn: .83 }]], [['rush', { lane: 'me', warn: .87 }]]) },
  ] },

  // ---------- 第 4 條：線 ----------（先畫好，收刀才斬）
  { theme: '線', haste: 1, boards: [
    { name: '格子', steps: beats(.44, [['cut', { L: cols(75, 110, 5), warn: .86 }]], [['cut', { L: cols(20, 110, 6), warn: .86 }]], [['cut', { L: cols(75, 110, 5), warn: .86 }]], [['cut', { L: cols(20, 110, 6), warn: .86 }]]) },
    { name: '斜線', steps: beats(.44, [['cut', { L: cols(40, 160, 4, { d: 1 }), warn: .92 }]], [['cut', { L: cols(100, 160, 3, { d: -1 }), warn: .92 }]], [['cut', { L: cols(75, 110, 5), warn: .86 }]], [['cut', { L: cols(40, 160, 4, { d: 1 }), warn: .92 }]]) },
    { name: '網', steps: beats(.44, [['cut', { web: [190, 260], n: 6, warn: .92 }]], [['rush', { lane: 'me', warn: .84 }]], [['cut', { web: [400, 260], n: 6, warn: .86 }]], [['near', { warn: .77 }]]) },
    { name: '線後衝', steps: beats(.44, [['cut', { L: cols(75, 110, 5), warn: .86 }]], [['rush', { lane: 'me', warn: .84 }]], [['cut', { L: cols(20, 110, 6), warn: .86 }]], [['rush', { from: 'L', lane: 'me', warn: .84 }]]) },
    { name: '線後砍', steps: beats(.44, [['cut', { L: cols(75, 110, 5), warn: .86 }]], [['near', { warn: .77 }]], [['cut', { L: cols(20, 110, 6), warn: .86 }]], [['near', { n: 2, gap: .74, warn: .77 }]], [['cut', { L: cols(40, 160, 4, { d: 1 }), warn: .92 }]]) },
  ] },

  // ---------- 第 5 條：連招 ----------（兩種招一前一後）
  { theme: '連招', haste: 1, boards: [
    { name: '三道月', steps: beats(.42, [['moon', { n: 3, gap: .73, warn: .78 }]], [['moon', { size: 'l', warn: .84 }]], [['moon', { sky: 1, from: 'L', n: 2, gap: .65, warn: .82 }]], [['moon', { side: -1, warn: .78 }]]) },
    { name: '來回連衝', steps: beats(.42, [['rush', { warn: .81 }]], [['rush', { from: 'L', lane: 'me', warn: .81 }]], [['rush', { dive: 1, from: 'L', warn: .84 }]], [['rush', { dive: 1, warn: .84 }]], [['rush', { lane: 'me', warn: .81 }]]) },
    { name: '砍完接月', steps: beats(.42, [['near', { n: 2, gap: .72, warn: .75 }]], [['moon', { size: 'm', warn: .78 }]], [['near', { warn: .75 }]], [['moon', { side: 'me', n: 2, gap: .73, warn: .78 }]], [['near', { warn: .75 }]]) },
    { name: '線接衝', steps: beats(.42, [['cut', { L: cols(20, 110, 6), warn: .84 }]], [['rush', { lane: 'me', warn: .81 }]], [['cut', { L: cols(75, 110, 5), warn: .84 }]], [['rush', { from: 'L', lane: 'me', warn: .81 }]], [['cut', { web: [190, 260], n: 6, warn: .9 }]]) },
    { name: '連環', steps: beats(.42, [['rush', { lane: 'me', warn: .81 }]], [['near', { warn: .75 }]], [['cut', { L: cols(75, 110, 5), warn: .84 }]], [['moon', { side: 'me', warn: .78 }]], [['near', { n: 2, gap: .72, warn: .75 }]]) },
  ] },

  // ---------- 第 6 條：左右 ----------（兩邊都會打，先看分身站在哪）
  { theme: '左右', haste: 1, boards: [
    { name: '左右月', steps: beats(.4, [['moon', { warn: .76 }], ['moon', { from: 'L', warn: .76 }, .9]], [['moon', { size: 'm', warn: .76 }]], [['moon', { from: 'L', warn: .76 }], ['moon', { warn: .76 }, .9]], [['moon', { side: -1, warn: .76 }]]) },
    { name: '對衝', steps: beats(.4, [['rush', { lane: 'me', warn: .79 }], ['rush', { from: 'L', lane: 'me', warn: .79 }, .9]], [['rush', { dive: 1, warn: .82 }]], [['rush', { from: 'L', lane: 'me', warn: .79 }], ['rush', { lane: 'me', warn: .79 }, .9]], [['near', { warn: .73 }]]) },
    { name: '兩角月', steps: beats(.4, [['moon', { sky: 1, n: 2, gap: .64, warn: .8 }]], [['moon', { sky: 1, from: 'L', n: 2, gap: .64, warn: .8 }]], [['near', { warn: .73 }]], [['moon', { sky: 1, n: 1, gap: .64, warn: .8 }], ['moon', { sky: 1, from: 'L', n: 1, gap: .64, warn: .8 }, .5]], [['rush', { lane: 'me', warn: .79 }]]) },
    { name: '前月後衝', steps: beats(.4, [['moon', { warn: .76 }], ['rush', { from: 'L', warn: .79 }, 1.2]], [['near', { warn: .73 }]], [['moon', { from: 'L', warn: .76 }], ['rush', { warn: .79 }, 1.2]], [['cut', { L: cols(75, 110, 5), warn: .82 }]]) },
    { name: '前月後砍', steps: beats(.4, [['moon', { warn: .76 }], ['near', { warn: .73 }, .95]], [['rush', { lane: 'me', warn: .79 }]], [['moon', { from: 'L', warn: .76 }], ['near', { warn: .73 }, .95]], [['moon', { size: 'm', warn: .76 }]]) },
  ] },

  // ---------- 第 7 條：上下 ----------（地板上面和底下一起來）
  { theme: '上下', haste: 1, boards: [
    { name: '上下月', steps: beats(.38, [['moon', { warn: .73 }], ['moon', { side: -1, warn: .73 }, .6]], [['moon', { size: 'l', warn: .79 }]], [['moon', { side: -1, warn: .73 }], ['moon', { warn: .73 }, .6]], [['moon', { size: 'm', warn: .73 }]]) },
    { name: '上下衝', steps: beats(.38, [['rush', { lane: 'under', warn: .76 }], ['rush', { lane: 'air', warn: .76 }]], [['rush', { warn: .76 }], ['rush', { from: 'L', lane: 'air', warn: .76 }]], [['rush', { lane: 'under', warn: .76 }]], [['rush', { lane: 'under', warn: .76 }], ['rush', { lane: 'air', warn: .76 }]]) },
    { name: '翻面線', steps: beats(.38, [['cut', { L: [{ h: 1, side: 1 }, ...cols(40, 104, 6)], warn: .86 }]], [['cut', { L: [{ h: 1, side: -1 }, ...cols(90, 104, 5)], warn: .86 }]], [['near', { warn: .71 }]], [['cut', { L: [{ h: 1, side: 1 }, ...cols(40, 104, 6)], warn: .86 }]], [['moon', { side: -1, warn: .73 }]]) },
    { name: '大月底衝', steps: beats(.38, [['moon', { size: 'l', warn: .79 }]], [['rush', { lane: 'under', warn: .76 }]], [['near', { warn: .71 }]], [['moon', { size: 'l', from: 'L', warn: .79 }]], [['rush', { lane: 'under', warn: .76 }]]) },
    { name: '砍上砍下', steps: beats(.38, [['near', { warn: .71 }]], [['moon', { warn: .73 }], ['moon', { side: -1, warn: .73 }, .6]], [['near', { n: 2, gap: .69, warn: .71 }]], [['moon', { size: 'l', warn: .79 }]]) },
  ] },

  // ---------- 第 8 條：天降 ----------（從天上往下打）
  { theme: '天降', haste: 1, boards: [
    { name: '月雨', steps: beats(.36, [['moon', { sky: 1, n: 3, gap: .6, warn: .75 }]], [['moon', { sky: 1, from: 'L', n: 3, gap: .6, warn: .75 }]], [['moon', { size: 'l', warn: .77 }]], [['moon', { sky: 1, n: 2, gap: .6, warn: .75 }]]) },
    { name: '俯衝雨', steps: beats(.36, [['rush', { dive: 1, warn: .76 }]], [['rush', { dive: 1, from: 'L', warn: .76 }]], [['moon', { sky: 1, n: 2, gap: .6, warn: .75 }]], [['rush', { dive: 1, warn: .76 }]], [['near', { warn: .7 }]]) },
    { name: '天月地線', steps: beats(.36, [['cut', { L: cols(75, 110, 5), warn: .78 }]], [['moon', { sky: 1, n: 2, gap: .6, warn: .75 }]], [['cut', { L: cols(20, 110, 6), warn: .78 }]], [['moon', { sky: 1, from: 'L', n: 2, gap: .6, warn: .75 }]]) },
    { name: '天月地月', steps: beats(.36, [['moon', { sky: 1, n: 2, gap: .6, warn: .75 }]], [['moon', { side: 'me', warn: .71 }]], [['rush', { dive: 1, from: 'L', warn: .76 }]], [['moon', { sky: 1, from: 'L', n: 2, gap: .6, warn: .75 }], ['moon', { side: -1, warn: .71 }, .3]]) },
    { name: '落地就砍', steps: beats(.36, [['rush', { dive: 1, warn: .76 }]], [['near', { warn: .7 }]], [['rush', { dive: 1, from: 'L', warn: .76 }]], [['near', { n: 2, gap: .68, warn: .7 }]], [['rush', { lane: 'me', warn: .73 }]]) },
  ] },

  // ---------- 第 9 條：夾擊 ----------（她和分身一前一後）
  { theme: '夾擊', haste: 1, boards: [
    { name: '前砍後衝', steps: beats(.34, [['near', { warn: .68 }], ['rush', { from: 'L', lane: 'me', warn: .71 }, 1]], [['moon', { side: 'me', warn: .68 }]], [['near', { warn: .68 }], ['rush', { lane: 'me', warn: .71 }, 1]], [['cut', { L: cols(75, 110, 5), warn: .76 }]]) },
    { name: '左右夾月', steps: beats(.34, [['moon', { warn: .68 }], ['moon', { from: 'L', warn: .68 }, .8]], [['moon', { size: 'l', warn: .74 }]], [['moon', { size: 'm', warn: .68 }], ['moon', { side: -1, warn: .68 }, .6]], [['near', { warn: .68 }]]) },
    { name: '線夾衝', steps: beats(.34, [['cut', { L: cols(75, 110, 5), warn: 1.28 }], ['rush', { lane: 'me', warn: .71 }, .4]], [['near', { warn: .68 }]], [['cut', { L: cols(20, 110, 6), warn: 1.28 }], ['rush', { from: 'L', lane: 'me', warn: .71 }, .4]], [['moon', { size: 'm', warn: .68 }]]) },
    { name: '雙衝', steps: beats(.34, [['rush', { lane: 'me', warn: .71 }], ['rush', { from: 'L', lane: 'me', warn: .71 }, .8]], [['near', { warn: .68 }]], [['rush', { dive: 1, warn: .74 }], ['rush', { dive: 1, from: 'L', warn: .74 }, .8]], [['rush', { warn: .71 }], ['rush', { from: 'L', lane: 'air', warn: .71 }]]) },
    { name: '夾砍', steps: beats(.34, [['moon', { side: 'me', warn: .68 }], ['near', { warn: .68 }, .9]], [['rush', { lane: 'me', warn: .71 }]], [['cut', { L: cols(75, 110, 5), warn: 1.28 }], ['near', { warn: .68 }, .4]], [['near', { n: 2, gap: .66, warn: .68 }]]) },
  ] },

  // ---------- 第 10 條：雙招 ----------（她和分身一起出，一次最多兩種招）
  { theme: '雙招', haste: 1, boards: [
    { name: '月過線', steps: beats(.32, [['cut', { L: cols(75, 110, 5), warn: 1.25 }], ['moon', { warn: .66 }, .15]], [['cut', { L: cols(20, 110, 6), warn: 1.25 }], ['moon', { side: 'me', from: 'L', warn: .66 }, .15]], [['moon', { n: 2, gap: .65, warn: .66 }]]) },
    { name: '雙影衝', steps: beats(.32, [['rush', { warn: .68 }], ['rush', { lane: 'air', warn: .68 }]], [['rush', { lane: 'under', warn: .68 }], ['rush', { lane: 'air', warn: .68 }]], [['rush', { dive: 1, warn: .71 }], ['rush', { dive: 1, from: 'L', warn: .71 }, .7]], [['rush', { lane: 'me', warn: .68 }]]) },
    { name: '砍與線', steps: beats(.32, [['cut', { L: cols(75, 110, 5), warn: 1.25 }], ['near', { warn: .66 }, .35]], [['cut', { L: cols(20, 110, 6), warn: 1.25 }], ['near', { warn: .66 }, .35]], [['near', { n: 2, gap: .65, warn: .66 }]], [['cut', { web: [295, 270], n: 8, dark: 1, warn: .8 }]]) },
    { name: '上下夾月', steps: beats(.32, [['moon', { warn: .66 }], ['moon', { side: -1, warn: .66 }, .55]], [['moon', { sky: 1, n: 3, gap: .57, warn: .7 }]], [['moon', { size: 'l', warn: .72 }]], [['moon', { size: 'm', warn: .66 }], ['moon', { side: -1, warn: .66 }, .4]]) },
    { name: '四招齊', steps: beats(.32, [['rush', { lane: 'me', warn: .68 }]], [['near', { n: 2, gap: .65, warn: .66 }]], [['cut', { L: cols(20, 110, 6), warn: 1.25 }], ['moon', { warn: .66 }, .1]], [['rush', { from: 'L', lane: 'me', warn: .68 }]], [['near', { warn: .66 }]]) },
  ] },
];
