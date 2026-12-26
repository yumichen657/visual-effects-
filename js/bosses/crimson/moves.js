// ==================== 緋翼劍姬：身體的短動作 ====================
// 出招時用 act('名字') 播一次，播完自動回到待機（在空中＝飄著、在地上＝站著）。格式和主角的 keys 一樣：[第幾秒, 姿勢, 往前多少, 往上多少, 設定]
// 刀類的動作都在第 STRIKE 秒斬到，所以要提早 STRIKE 秒開始播；下一刀從上一刀的收勢接過去，連續出刀就會連成一串
const STRIKE = .1;
// ---------- 四招的專屬前搖姿勢：一個姿勢只代表一招 ----------
Object.assign(P, {
  moonup:  { hip: [-9, -50],  lean: -.3, ff: [30, 0], bf: [-26, 0], fh: [-35, -8],  bh: [33, -12], b: -2.72 },      // 刀往後舉，上身後仰
  rushlow: { hip: [-8, -25],  lean: 1.02, ff: [36, 0], bf: [-46, 0], fh: [-31, 6], bh: [24, 32],  b: 2.92 },         // 趴低，刀拖在後面
  aloft:   { hip: [0, -61],   lean: -.08, ff: [17, 0], bf: [-17, -3], fh: [2, -39], bh: [-6, -37], b: -1.6 },        // 刀直直舉過頭
  still:   { hip: [0, -57],   lean: .06, ff: [6, -1],  bf: [-6, 0],  fh: [5, 20],   bh: [-8, 23],  b: 2.55 },        // 刀在鞘裡，站直不動
});
Object.assign(P, {
  lance:   { hip: [-12, -46], lean: -.12, ff: [34, 0], bf: [-28, 0], fh: [-26, -24], bh: [36, -16], b: -.04 },      // 丟巨刀：刀平舉在肩膀後面，另一隻手指著你
  reel:    { hip: [-14, -46], lean: -.62, ff: [30, -4], bf: [-24, 0], fh: [-30, -20], bh: [30, -24], b: -2.5 },       // 被自己的刀打中，整個人往後仰
});
const CLIPS = {
  // 四招：…Set 是前搖（擺好就停住），…Cut／…Go 是出手
  moonSet: [[0, 'hover', 0], [.13, 'moonup', -10, 3], [9, 'moonup', -20, 5]],
  moonCut: [[0, 'moonup', -14, 4], [.05, 'moonup', -18, 5], [.1, 'cross', 24, 2], [.17, 'crossF', 30], [.36, 'crossF', 24], [.6, 'hover', 0]],
  rushSet: [[0, 'crouch', 0], [.11, 'rushlow', -14], [9, 'rushlow', -34]],
  rushGo:  [[0, 'cross', 0], [9, 'cross', 0]],
  nearSet: [[0, 'hover', 0], [.1, 'aloft', -4, 8], [9, 'aloft', -8, 14]],
  nearCut: [[0, 'aloft', -8, 12], [.05, 'aloft', -10, 14], [.1, 'strike', 14, 0], [.17, 'follow', 20], [.34, 'follow', 18], [.55, 'hover', 0]],
  cutSet:  [[0, 'bidle', 0], [.14, 'still', 0], [9, 'still', 0]],
  cutGo:   [[0, 'still', 0], [.05, 'still', 0], [.1, 'noto', 5], [.42, 'noto', 5], [.7, 'bidle', 0]],
  chaseRun:[[0, 'rushlow', 0], [9, 'rushlow', 0]],
  chaseCut:[[0, 'rushlow', 0], [.05, 'low', 0], [.12, 'rise', 6], [.2, 'riseF', 6], [.34, 'rushlow', 0], [9, 'rushlow', 0]],
  spearSet:[[0, 'hover', 0], [.16, 'lance', -10], [9, 'lance', -22]],
  spearGo: [[0, 'lance', -20], [.05, 'lance', -24], [.1, 'thrust', 26], [.2, 'thrust', 30], [.5, 'thrust', 26], [.75, 'bidle', 0]],
  reel:    [[0, 'reel', -8], [.08, 'reel', -26, 6], [.34, 'reel', -34], [.5, 'kneel', -30], [.95, 'kneel', -26], [1.15, 'bidle', 0]],      // 被彈回來的刀打中
  // 到位：先站好或飄著，還沒舉刀
  ready:   [[0, 'bidle', 0], [9, 'bidle', 0]],
  readyUp: [[0, 'hover', 0], [9, 'hover', 0]],
  // 其他
  gather:[[0, 'curl', 0], [.2, 'curl', -4, -6], [4, 'curl', -4, -10]],                                                                                      // 縮起來蓄力
  burst: [[0, 'curl', 0, -6], [.07, 'burst', 0, 12], [.45, 'burst', 0, 14], [.75, 'hover', 0]],                                                          // 整個人張開
  skid:  [[0, 'cross', 0], [.08, 'skid', 20], [.34, 'skid', 34], [.62, 'bidle', 0]],                                                                       // 煞車
  bored: [[0, 'bidle', 0], [.35, 'flick', 3], [.75, 'flick', 3], [1.05, 'castU', 0], [1.5, 'bidle', 0]],                                                          // 站太久會甩一下刀
  hop:   [[0, 'crouch', 0], [.09, 'crouch', 0], [.2, 'leap', 0], [.4, 'hover', 0]],
};
const rest = () => G.by < -RH - 14 && G.bu > 0 ? 'hover' : 'bidle';
