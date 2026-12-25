// ==================== 狐耳劍士：零件、會飄的東西、畫法 ====================
// 想換成別的角色：換掉 assets/fox 裡的圖，再改下面的零件座標。招式寫在 skills.js、操作寫在 control.js
const fs = spring(.122), FOX = loadActor({ meta: {"w": 1024, "h": 1044, "p": {"leg": [0, 0, 364, 597, 136, 523], "hair": [136, 0, 184, 151, 233, 410], "tail": [369, 0, 83, 526, 272, 381], "flapB": [641, 0, 275, 503, 130, 337], "body": [771, 0, 332, 253, 219, 334], "arm": [0, 523, 315, 389, 126, 303], "head": [126, 523, 260, 46, 256, 293], "sword": [382, 523, 240, 577, 597, 248], "skirt": [0, 826, 349, 499, 200, 218], "flapF": [200, 826, 451, 631, 67, 188], "tassel": [267, 826, 227, 595, 67, 147]}}, unit: .122, leg: [[422, 610], [415, 850], [404, 1062], [402, 1112]], legW: [60, 96], arm: [[386, 398], [380, 520], [374, 645], [372, 684]], armW: [62, 62], armL: 15, soft: {
  tail: fs('tail', [[343, 590], [292, 622], [256, 688], [244, 752], [228, 806], [180, 840], [92, 822]], 78, 78, 150, 9, .05, 5, .5),
  hair: fs('hair', [[388, 205], [360, 285], [325, 370], [290, 455], [262, 540]], 120, 120, 130, 9, .075, 2.4, .55),
  flapB: fs('flapB', [[372, 500], [352, 610], [334, 720], [346, 834]], 72, 72, 170, 11, .06, 1.6, .5),
  flapF: fs('flapF', [[484, 640], [488, 725], [494, 814]], 46, 46, 170, 11, .05, 1.6, .5),
  skirt: fs('skirt', [[438, 508], [440, 600], [440, 708]], 116, 116, 260, 16, .02, .6, .28),
  tassel: fs('tassel', [[260, 598], [259, 660], [258, 736]], 40, 40, 120, 6, .1, 2, .9),
} }, 'assets/fox/atlas.webp');
const HIPS = [420, 640], sword0 = Math.atan2(805 - 645, 828 - 374);
function rig(j) {                                    // 從骨架算出每個零件的位置
  const body = frameOf(HIPS, j.hip, j.lean), neck = body([414, 296]), headA = j.lean * .32, head = frameOf([414, 296], neck, headA), sw = frameOf([374, 645], j.fh, j.b - sword0, K.unit * 1.13);
  return { body, head, headA, sw, skirt: body([438, 508]) };
}
function foxUpdate(dt, j) {
  if (dt <= 0) return; K = FOX; const r = rig(j), th = Math.max(thigh(j.hip, j.ff), thigh(j.hip, j.bf));
  softTick(FOX, dt, { tail: [r.body([343, 590]), j.lean * .75], hair: [r.head([388, 205]), r.headA * .55], flapB: [r.body([372, 500]), j.lean * .5 + .12 * Math.max(0, th)], flapF: [r.body([484, 640]), j.lean * .4 - th * .45], skirt: [r.skirt, j.lean * .55 - Math.max(0, th) * .34], tassel: [r.sw([260, 598]), 0] });
}
function hero(j) {
  if (!FOX.ready) return; K = FOX; mesh = []; const r = rig(j);
  soft('flapF', r.body([484, 640])); soft('tail', r.body([343, 590])); arms(r.body([424, 408]), j.bh, 0); soft('hair', r.head([388, 205]));
  legs([j.hip[0] + 2.6, j.hip[1]], j.bf, 0); soft('flapB', r.body([372, 500])); legs(j.hip, j.ff); soft('skirt', r.skirt); rigid('body', r.body); rigid('head', r.head);
  soft('tassel', r.sw([260, 598])); rigid('sword', r.sw); arms(r.body([386, 398]), j.fh); flush();
}
const artImg = new Image(); artImg.src = 'assets/fox/art.webp';                       // 特寫用的立繪
