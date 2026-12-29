// ==================== 傘舞者（紙傘）：開傘是盾，收傘是劍。每個動作都踩在拍子上 ====================
HEROES.umbrella = {
  id: 'umbrella', name: '傘舞者', wp: '紙傘', pal: PAL.petal, arc: 'petal', hp: 94, idle: 'umbrella_idle', guard: 'umbrella_guard', dodge: 'umbrella_dodge', hurt: 'umbrella_hurt', parry: 'umbrella_open1',
  look: { sz: 1.03, th: .84, len: 62, scarf: [{ n: 11, seg: 8.5, w: 4.4, at: 'neck', wind: -110, g: 160 }, { n: 9, seg: 8.5, w: 4, at: 'hand', wind: -60, g: 260, col: '#ffd3e4' }],
    head(A, e) { edgePoly([[-13, 4], [-14, -6], [-6, -14], [6, -13], [11, -5], [4, -7], [-5, -5], [-8, 5]], '#4a2036', 1.2); edgePoly([[-17, -9], [-11, -15], [-6, -10], [-12, -5]], '#4a2036', 1); dot(-5, -13, 3.4, A.ch.pal.css); dot(-5, -13, 1.2, '#fff6c8'); },
    robe(A, j, LF, LB) { const h = j.hip, a = Math.sin(clock * 3) * 2, f = lerp(h[0], j.ff[0], .5), b = lerp(h[0], j.bf[0], .55); edgePoly([[h[0] - 7, h[1] - 5], [h[0] + 7, h[1] - 5], [f + 8, lerp(h[1], j.ff[1], .46) + a], [h[0] + 1, lerp(h[1], 0 + j.o[1], .4)], [b - 9, lerp(h[1], j.bf[1], .5) - a]], '#b5476f', 1.5); line([[h[0] - 7, h[1] - 6], [h[0] + 7, h[1] - 6]], 4, '#4a2036'); },
    weapon(A, j) {                                      // 傘：open 0 收起～1 全開
      const o = A.uo = (A.uo || 0) + ((A.aux.open || 0) - (A.uo || 0)) * .3; pole(-20, 52, 1.3, ['#6b4630', '#44291a']); if (o < .2) { edgePoly([[8, -4 - o * 14], [54, -1.6], [62, 0], [54, 1.6], [8, 4 + o * 14]], '#e86a98', 1.3); line([[10, 0], [56, 0]], .9, '#ffd3e4'); line([[10, 2.5], [54, .6]], .8, '#a83a64'); return; }
      const R = 44 * o + 6, n = 8, tipX = 56, base1 = 56 - 26 * o - 4, sp = clock * (A.aux.spin || 0); const P1 = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; P1.push([base1 + 7 * Math.sqrt(Math.max(0, 1 - t * t)) * 0 - 5 * (i % 1), t * R]); }
      c.strokeStyle = '#0b1c26'; c.lineWidth = 3; c.beginPath(); c.moveTo(base1, -R); c.quadraticCurveTo(tipX + 2, -R * .62, tipX + 5, 0); c.quadraticCurveTo(tipX + 2, R * .62, base1, R); for (let i = n - 1; i >= 0; i--) { const y0 = lerp(-R, R, (i + .5) / n), y1 = lerp(-R, R, i / n); c.quadraticCurveTo(base1 + 7, y0, base1, y1); } c.closePath(); c.stroke(); const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#ff9ec6'); g.addColorStop(.55, '#e86a98'); g.addColorStop(1, '#a83a64'); c.fillStyle = g; c.fill();
      for (let i = 0; i < 6; i++) { const k = Math.sin(sp + i * TAU / 6), y = k * R; if (Math.cos(sp + i * TAU / 6) < -.2 && A.aux.spin) continue; c.strokeStyle = i % 2 ? '#fff0f6' : '#7d2448'; c.lineWidth = i % 2 ? 3 : 1.1; c.beginPath(); c.moveTo(tipX + 4, 0); c.quadraticCurveTo(tipX + 1, y * .62, base1 + 2, y); c.stroke(); } dot(tipX + 6, 0, 2.2, '#4a2036'); } },
};
poses('umbrella_', {
  idle:   '0 -56 .02 10 0 -12 0 18 -4 -14 24 -2.0',
  coil:   '-14 -44 -.1 22 0 -30 0 -26 8 26 -6 .06',
  thrust: '24 -42 .5 50 0 -30 0 37 0 -28 -10 0',
  thrustF:'20 -44 .4 46 0 -30 0 32 4 -30 -16 .04',
  open1:  '6 -48 .16 32 0 -24 0 30 2 -24 12 -.1',
  twirl1: '0 -57 0 4 0 -20 -22 22 -26 -28 -14 -1.3',
  twirl2: '0 -57 0 20 -24 -4 0 -20 -28 30 -10 -1.8',
  cross:  '12 -48 .24 38 0 -26 -2 36 -2 -30 -6 .02',
  crossF: '10 -52 0 34 0 -20 -6 18 -30 -30 8 -1.3',
  float:  '0 -52 .04 10 -10 -12 -18 6 -37 -26 -8 -1.55',
  floatB: '0 -52 .12 -6 -16 -14 -6 6 -37 24 -14 -1.5',
  dive:   '0 -50 .4 4 -24 -20 -14 24 28 4 22 1.35',
  land:   '2 -30 .4 32 0 -34 0 26 18 -26 -14 .8',
  bow:    '-6 -50 .9 14 0 -16 0 26 14 -26 6 1.2',
  curtsy: '-4 -42 .16 20 0 -26 0 34 6 -34 6 .3',
  offer:  '6 -52 .14 24 0 -18 0 -30 -22 28 -10 -2.0',
  behind: '-4 -50 -.05 16 0 -18 0 -18 -24 26 2 -2.4',
  kneelO: '-8 -30 .1 24 0 -30 0 26 -16 -12 18 -.5',
  guard:  '-6 -46 .06 20 0 -26 0 30 -2 -16 18 -.15',
  dodge:  '-10 -46 -.5 16 -20 -10 0 -6 -36 -24 0 -2.2',
  hurt:   '-10 -48 -.4 18 0 -24 0 -10 20 -26 -2 1.4',
});
HEROES.umbrella.skills = {
  atk: [
    { n: '收傘刺', c: 1, d: '開傘撥開，收傘直刺。5 + 8 傷害。', op: 'dmg 5 8',
      keys: '0 idle -.1; .14 guard -.06; .26 open1 .1; .4 coil .02; .52 coil -.02; .58 thrust .22; .74 thrustF .22; 1 twirl1 .14; 1.4 idle .1',
      fx: '0 cam 1.24; .14 open 1; .24 aux spin 30; .26 hit 1; .27 ring g 40 0 56 1; .28 petal g 40 0 12 200; .42 open 0; .42 aux spin 0; .56 cut f 40 -76 240 0 5; .58 hit 2; .58 arc h 60 -72 130 22 3 0 .35; .6 spl h 40 14 300 .6; 1 open 1' },
    { n: '旋傘', c: 2, d: '踮腳轉過去，傘緣連削五下。共 25 傷害。', op: 'dmg 5*5',
      keys: '0 idle -.1; .14 curtsy -.14; .3 twirl1 .04 8 s=3.14; .42 twirl2 .16 14 s=6.28; .54 twirl1 .26 10 s=9.42; .66 twirl2 .32 14 s=12.56; .78 cross .34 0 s=12.56; .9 crossF .32 0 s=12.56; 1.1 behind .24 0 s=12.56; 1.5 idle .2 0 s=12.56',
      fx: '0 cam 1.22; .1 open 1; .12 aux spin 40; .3 arc h 0 -100 84 26 0 -6 .4; .36 hit 1; .42 arc h 0 -96 90 28 -3 -9 .4; .48 hit 1; .54 arc h 0 -92 96 30 0 -6 .4; .6 hit 1; .66 arc h 0 -88 100 32 -3 -9 .4; .7 hit 1; .77 arc h 10 -66 120 50 3 -.3 .5; .8 hit 2; .8 petal f 0 -70 26 260; .9 aux spin 6' },
    { n: '落花', c: 3, d: '撐傘飄上去，花落完的時候人也到了。共 45 傷害。', op: 'dmg 4*6 21', dur: 3.2,
      keys: '0 idle -.2; .16 curtsy -.24; .34 float -.2 60; .6 floatB -.1 130 s=3.14; .86 float .1 170 s=6.28; 1.1 floatB .24 180 s=9.42; 1.36 float .34 176 s=12.56; 1.56 coil .38 160 s=12.56; 1.7 dive .4 150 s=12.56; 1.8 dive .46 8 s=12.56; 1.9 land .44 0 s=12.56; 2.2 land .43 0 s=12.56; 2.5 twirl1 .36 0 s=12.56; 2.9 behind .34 0 s=12.56',
      fx: '0 cam 1; .1 open 1; .16 aux spin 12; .3 petal h 0 -40 14 160; .5 petal h 0 -40 12 120; .6 aux spin 30; .74 petal h 20 0 16 200; .8 hit 1; .94 hit 1; .96 petal h 30 0 16 220; 1.08 hit 1; 1.1 petal h 0 0 16 220; 1.22 hit 1; 1.24 petal f 0 -120 20 200; 1.36 hit 1; 1.48 hit 1; 1.54 open 0; 1.6 slow .5 .1; 1.78 cut f 20 -110 380 1.35 6; 1.8 hit 3 0 -60; 1.8 petal f 0 -40 70 420; 1.8 ring f 0 0 240 .3 .8; 1.8 arc f 0 -20 150 50 0 -6 .8; 1.8 arc f 0 -60 120 40 -3 -9 .8; 1.8 wave f 0 0 .03; 1.8 pun 0 14; 2.46 open 1; 2.5 aux spin 4; 2.6 petal h 0 -160 30 60' },
  ],
  def: [
    { n: '撐傘', c: 1, d: '血最少的人 13 護盾，解除不良狀態。', op: 'sh low 13; clean low',
      keys: '0 idle; .16 coil 0; .3 kneelO 0; .5 kneelO 0; 1.1 kneelO 0', fx: '.28 open 1; .3 aux spin 14; .3 ring g 30 0 70 1; .3 petal g 40 0 20 220; .3 dust h 10 8; .44 dome h 82 .8' },
    { n: '傘舞', c: 2, d: '邊轉邊擋：自己 14 護盾，8 秒內閃過下一次攻擊。', op: 'sh self 14; dodge self',
      keys: '0 idle; .14 curtsy 0; .28 twirl1 0 6 s=3.14; .44 twirl2 .04 10 s=6.28; .6 twirl1 0 6 s=9.42; .76 twirl2 -.04 10 s=12.56; .92 behind 0 0 s=12.56; 1.4 curtsy 0 0 s=12.56',
      fx: '.12 open 1; .14 aux spin 26; .28 arc h 0 -110 70 22 0 -6 .5; .44 arc h 0 -70 80 24 -3 -9 .5; .6 arc h 0 -30 90 26 0 -6 .5; .6 petal h 0 -60 26 220; .76 dome h 88 .8; .92 aux spin 4; .92 ring h 0 0 90' },
    { n: '花障', c: 3, d: '花瓣圍成牆：全隊 13 護盾，敵人虛弱 6 秒。', op: 'sh all 13; weak 6',
      keys: '0 idle; .16 behind 0; .34 twirl2 0 20 s=6.28; .5 float 0 50 s=6.28; .8 floatB 0 56 s=9.42; 1.04 land 0 0 s=12.56; 1.3 kneelO 0 0 s=12.56; 1.8 kneelO 0 0 s=12.56', dur: 2.1,
      fx: '.1 cam 1.2; .14 open 1; .3 aux spin 30; .4 petal h -80 -40 20 200; .5 petal h 80 -40 20 200; .6 arc h 0 -40 150 40 0 -6 .8; .75 arc h 0 -80 150 40 -3 -9 .8; .9 arc h 0 -120 140 38 0 -6 .8; 1.04 ring h 0 0 220 .3 .7; 1.04 petal h 0 -40 50 340; 1.06 dome h 144 1; 1.04 squ 3; 1.3 aux spin 5' },
  ],
  sup: [
    { n: '借傘', c: 1, d: '血最少的人回復 14，下一個出招的隊友 +20%。', op: 'heal low 14; atk ally 20',
      keys: '0 idle; .16 twirl1 0 0; .36 offer 0; .7 offer .02; 1.2 offer .02; 1.5 idle 0', fx: '.1 cam 1.4 h -20 -80; .2 open 1; .24 aux spin 10; .36 petal h -50 -140 18 80; .46 heal 34; .7 petal h -50 -140 18 70; .8 heal 30; .6 ring h -40 0 80' },
    { n: '花雨', c: 2, d: '全隊回復 10、護盾 6。', op: 'heal all 10; sh all 6',
      keys: '0 idle; .14 curtsy 0; .28 twirl2 0 8 s=6.28; .44 float 0 30 s=6.28; .7 floatB 0 40 s=9.42; .96 float 0 30 s=12.56; 1.14 curtsy 0 0 s=12.56; 1.7 curtsy 0 0 s=12.56', dur: 2,
      fx: '.1 cam 1.2 h 0 -90; .12 open 1; .2 aux spin 24; .4 petal h -70 -190 20 60; .5 petal h 70 -190 20 60; .6 heal 40; .7 petal h 0 -200 24 60; .8 petal h -100 -180 18 60; .9 heal 40; .9 petal h 100 -180 18 60; 1.14 ring h 0 0 200 .3 .7; 1.2 heal 40; 1.14 aux spin 3' },
    { n: '謝幕', c: 3, d: '一鞠躬：氣 +2，抽 2 張強化牌，全隊 5 護盾。', op: 'qi 2; draw 2; sh all 5',
      keys: '0 idle; .16 twirl1 0 0 s=3.14; .34 twirl2 0 6 s=6.28; .5 crossF 0 0 s=6.28; .66 curtsy 0 0 s=6.28; .86 bow -.02 0 s=6.28; 1.3 bow -.02 0 s=6.28; 1.6 behind 0 0 s=6.28; 2 behind 0 0 s=6.28', dur: 2.2,
      fx: '.1 cam 1.4; .14 open 1; .16 aux spin 20; .2 arc h 0 -80 80 24 0 -6 .5; .46 open 0; .5 arc h 20 -70 90 80 .8 -1.6 .4; .7 petal h 0 -190 30 80; .9 ring h 0 0 160 .3 .7; .9 petal h 0 -190 30 80; 1 heal 30; 1.5 open 1; 1.55 petal h -30 -90 30 260; 1.5 aux spin 5; 1.6 ring h 0 0 220 .3 .7' },
  ],
};
// 普攻：會自己一直打
HEROES.umbrella.basic = { n: '花彈', dmg: [5], keys: '0 idle; .14 coil -.03; .22 coil -.03; .27 thrust .05; .4 thrustF .05; .7 idle 0', fx: '.26 petal w 0 0 6 120; .27 shot petal .28 1' };
