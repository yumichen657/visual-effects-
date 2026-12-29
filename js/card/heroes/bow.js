// ==================== 弓手（長弓）：站得直，動得少。每一支箭都先靜一下 ====================
HEROES.bow = {
  id: 'bow', ranged: 1, name: '弓手', wp: '長弓', pal: PAL.light, arc: 'cut', hp: 85, idle: 'bow_idle', guard: 'bow_guard', dodge: 'bow_dodge', hurt: 'bow_hurt', parry: 'bow_raise',
  look: { sz: 1.05, th: .86, len: 14, scarf: [{ n: 8, seg: 8, w: 3.2, at: 'head', wind: -100 }],
    hood(A) { edgePoly([[-12, -2], [-20, 6], [-17, 14], [-9, 7]], '#c99b4a', 1.2); },
    head(A) { edgePoly([[-14, -3], [14, -5], [8, -9], [5, -17], [-6, -16], [-9, -8]], '#7a5a2c', 1.2); line([[-8, -8.5], [8, -9.5]], 2, A.ch.pal.css); },
    weapon(A, j) {                                      // 弓：手在中間，拉弦的手決定弓張多開
      const d = A.aux.draw || 0, bx = -6 - d * 8, C = Math.cos(j.b), Z = Math.sin(j.b), h = d ? [(j.bh[0] - j.fh[0]) * C + (j.bh[1] - j.fh[1]) * Z, -(j.bh[0] - j.fh[0]) * Z + (j.bh[1] - j.fh[1]) * C] : [bx, 0], S1 = [lerp(bx, h[0], d), lerp(0, h[1], d)];
      c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of [[7.5, '#0b1c26'], [4.2, '#9a6a34'], [1.5, '#e2b46a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(bx, -42 + d * 3); c.quadraticCurveTo(4 + d * 3, -30, 5, 0); c.quadraticCurveTo(4 + d * 3, 30, bx, 42 - d * 3); c.stroke(); }
      line([[bx, -42 + d * 3], S1, [bx, 42 - d * 3]], 1.3, '#f4efe4'); if (d > .1 || A.aux.nock) { line([S1, [22, 0]], 2, '#d9c08a'); shape([[32, 0], [20, -4.5], [23, 0], [20, 4.5]], css(A.ch.pal.core)); } },
    back(A, j) { c.save(); c.translate(j.sh[0] - 5, j.sh[1] + 6); c.rotate(j.lean - .5); edgePoly([[-5, -8], [5, -8], [4, 24], [-4, 24]], '#5a3822', 1.2); for (const x of [-3, 0, 3]) { line([[x, -8], [x * 1.4, -19]], 1.5, '#d9c08a'); line([[x * 1.4 - 2, -20], [x * 1.4 + 2, -16]], 1.8, A.ch.pal.css); } c.restore(); } },
};
poses('bow_', {
  idle:   '-2 -54 0 12 0 -14 0 22 18 4 26 .5',
  nock:   '-2 -52 .04 16 0 -18 0 28 4 20 4 .1',
  draw:   '-6 -50 -.08 24 0 -26 0 37 -4 -10 -6 -.02',
  loose:  '-4 -50 -.12 24 0 -26 0 37 -5 -30 -14 -.05',
  drawL:  '-8 -30 .02 32 0 -32 0 37 -3 -10 -6 -.03',
  looseL: '-6 -30 -.05 32 0 -32 0 37 -4 -32 -10 -.06',
  drawU:  '-4 -52 -.36 18 0 -22 0 12 -35 -10 10 -1.16',
  looseU: '-2 -54 -.4 18 0 -22 0 12 -35 -26 20 -1.2',
  drawA:  '0 -50 .1 20 -20 -14 -4 34 14 -8 -10 .36',
  looseA: '0 -50 .04 20 -22 -14 -4 34 14 -30 -16 .34',
  drawB:  '-6 -44 -.5 30 0 -14 0 36 4 -8 -10 .1',
  tuck:   '0 -42 .8 16 -24 -2 -18 18 14 10 16 .9',
  low:    '-6 -28 .5 32 0 -34 0 22 20 -4 26 .8',
  down:   '6 -42 .5 34 0 -26 0 22 28 -12 -2 1.14',
  downL:  '6 -42 .46 34 0 -26 0 22 28 -34 -6 1.14',
  aim:    '-4 -52 -.02 20 0 -22 0 37 -8 -9 -9 -.1',
  raise:  '0 -57 -.1 10 0 -12 0 14 -35 -8 24 -1.57',
  guard:  '-8 -46 0 20 0 -24 0 28 0 10 14 -.3',
  dodge:  '-12 -38 -.6 26 -8 -16 0 20 -10 -20 6 .4',
  hurt:   '-10 -46 -.4 18 0 -24 0 -6 24 -20 4 1.2',
});
HEROES.bow.skills = {
  atk: [
    { n: '速射', c: 1, d: '走一步射一箭，三箭各 5 傷害。', op: 'dmg 5*3',
      keys: '0 idle -.3; .1 nock -.28; .2 draw -.28; .28 draw -.28; .31 loose -.29; .4 nock -.2; .5 drawL -.16; .57 drawL -.16; .6 looseL -.17; .7 nock -.1 16; .8 drawA -.04 44; .87 drawA -.02 46; .9 looseA -.03 42; 1.06 low .04 0; 1.4 idle 0 0',
      fx: '0 cam 1.14; .1 draw .1; .2 draw 1; .3 draw 0; .3 shot arrow .1 1; .4 draw .1; .48 draw 1; .59 draw 0; .59 shot arrow .1 1 0 14; .7 spl h 0 10 240 0; .7 draw .1; .8 draw 1; .89 draw 0; .89 shot arrow .1 1 0 -10; 1.06 dust h 0 10' },
    { n: '滿月', c: 2, d: '弓拉到底才放。29 傷害。', op: 'dmg 29',
      keys: '0 idle -.36; .16 nock -.36; .4 draw -.38; .6 aim -.4; 1.1 aim -.41; 1.16 loose -.46; 1.3 loose -.45; 1.5 guard -.44; 1.9 idle -.42', dur: 2.2,
      fx: '0 cam 1.24 h 40 -80; .1 draw .1; .3 draw .5; .4 draw .8; .5 draw 1; .5 dark .3; .56 arc w -24 0 60 60 0 -6 .6; .7 spk w 0 0 16 120 3.14; .8 arc w -24 0 72 72 -3 -9 .6; .9 spk w 0 0 20 160 3.14; .9 glw w 0 0 1; 1.12 cam 1.06; 1.14 draw 0; 1.14 dark 0; 1.14 shot arrow .06 3; 1.14 cut w 150 0 460 0 5; 1.15 ring w 0 0 60 1; 1.15 dust h -20 20; 1.15 pun 10 0; 1.22 ring f 0 -76 120 1 .5' },
    { n: '流星雨', c: 3, d: '三箭射向天空，落下來變成一整片。共 45 傷害。', op: 'dmg 5*7 10', dur: 3,
      keys: '0 idle -.3; .12 low -.34; .24 tuck -.3 40 r=2; .4 drawU -.24 0 r=6.28; .54 drawU -.24 0 r=6.28; .58 looseU -.24 0 r=6.28; .74 drawU -.24 0 r=6.28; .78 looseU -.24 0 r=6.28; .94 drawU -.26 0 r=6.28; 1 looseU -.26 0 r=6.28; 1.3 raise -.26 0 r=6.28; 2.2 raise -.26 0 r=6.28; 2.6 idle -.26 0 r=6.28',
      fx: '0 cam 1.14; .4 dust h 0 10; .44 draw 1; .57 draw 0; .57 cut w 10 -40 160 -1.2 4; .57 spk w 0 0 20 300 -1.2 .3; .68 draw 1; .77 draw 0; .77 cut w 10 -40 160 -1.2 4; .88 draw 1; .99 draw 0; .99 cut w 10 -60 240 -1.2 6; 1 ring w 0 0 70 1; 1.2 dark .24; 1.36 cut f 60 -90 230 1.1 4; 1.4 hit 1; 1.4 dust f 30 8; 1.5 cut f -20 -90 230 1.2 4; 1.52 hit 1; 1.54 dust f -30 8; 1.6 cut f 30 -90 250 1 4; 1.63 hit 1; 1.7 cut f 80 -90 230 1.15 4; 1.74 hit 1; 1.74 dust f 60 8; 1.8 cut f 0 -90 240 1.1 4; 1.84 hit 1; 1.9 cut f 40 -90 240 1.2 4; 1.93 hit 1; 1.93 dust f 20 8; 2 cut f -10 -90 260 1.05 4; 2.02 hit 1; 2.14 cut f 10 -120 420 1.35 8; 2.16 hit 3; 2.16 ring f 0 0 180; 2.16 dust f 0 30; 2.16 dark 0; 2.16 pun 0 14' },
  ],
  def: [
    { n: '退射', c: 1, d: '往後跳開再射：6 傷害，自己 10 護盾。', op: 'dmg 6; sh self 10',
      keys: '0 idle -.05; .1 low -.05; .2 drawB -.24 40; .34 drawB -.4 60; .4 looseA -.43 58; .54 tuck -.56 30 r=-3; .68 low -.62 0 r=-6.28; .9 guard -.62 0 r=-6.28; 1.3 idle -.62 0 r=-6.28',
      fx: '0 cam 1.04; .12 spl h 0 20 340 .5; .2 draw 1; .39 draw 0; .39 shot arrow .12 1; .4 ring w 0 0 40 1; .68 dust h 0 16; .74 dome h 78 .7' },
    { n: '光籬', c: 2, d: '箭射在腳前長成籬笆：全隊 11 護盾。', op: 'sh all 11',
      keys: '0 idle; .12 nock 0; .24 down 0; .34 down 0; .38 downL 0; .5 down 0; .54 downL 0; .66 down 0; .7 downL 0; .9 raise 0; 1.4 raise 0; 1.7 idle 0',
      fx: '.22 draw 1; .37 draw 0; .37 cut h 60 -30 90 1.1 3; .38 ice h 70 70; .48 draw 1; .53 draw 0; .53 cut h 90 -34 100 1 3; .54 ice h 100 86; .64 draw 1; .69 draw 0; .69 cut h 44 -24 80 1.2 3; .7 ice h 44 60; .92 ring h 60 0 200 .3 .6; .94 dome h 140 1; 1 spk h 70 -40 30 300 -1.5' },
    { n: '盯梢', c: 3, d: '先射一箭 6 傷害，再架弓等著：虛弱 10 秒，嘲諷，反擊 18。', op: 'dmg 6; weak 10; thorn 18; taunt',
      keys: '0 idle -.3; .2 low -.36; .4 drawL -.4; .7 drawL -.41; .74 looseL -.42; .84 nock -.4; 1 drawL -.4; 1.7 drawL -.4', dur: 2,
      fx: '0 cam 1.1; .2 dust h 0 8; .36 draw 1; .5 cut f 0 -70 40 0 2; .52 cut f 0 -70 40 1.57 2; .73 draw 0; .73 shot arrow .1 1 0 40; .84 rock f 10 30; .9 draw .5; 1 draw 1; 1.06 ring f 0 -70 60 1 .6; 1.2 ring f 0 -70 44 1 .6; 1.34 ring f 0 -70 30 1 .6; 1.2 spk w 0 0 12 100 3.14' },
  ],
  sup: [
    { n: '信號箭', c: 1, d: '抽 2 張強化牌。', op: 'draw 2',
      keys: '0 idle; .14 nock 0; .3 drawU 0; .44 drawU 0; .48 looseU 0; .7 raise 0; 1.2 idle 0',
      fx: '.1 cam 1.2; .24 draw 1; .47 draw 0; .47 cut w 6 -40 200 -1.2 4; .47 ring w 0 0 40 1; .47 pun -2 5; .72 ring h 70 -190 70 1 .6; .72 spk h 70 -190 60 260 0 3; .74 ring h 70 -190 44 1 .5; .9 petal h 70 -170 16 120' },
    { n: '弱點', c: 2, d: '瞄準要害：12 傷害，易傷 14 秒。', op: 'dmg 12; vul 14',
      keys: '0 idle -.3; .16 raise -.3; .3 nock -.32; .5 aim -.34; .9 aim -.34; .94 loose -.38; 1.1 loose -.37; 1.3 raise -.34; 1.7 idle -.34',
      fx: '0 cam 1.1; .3 draw .3; .44 draw .8; .52 draw 1; .5 slow .5 .3; .56 ring f 0 -100 60 1 .4; .7 ring f 0 -100 40 1 .4; .8 ring f 0 -100 24 1 .4; .92 draw 0; .92 shot arrow .06 2 0 -24; .92 cut w 120 0 300 -.02 3; 1 ring f 0 -100 90 1 .6; 1.02 cut f 0 -100 70 0 2.5; 1.02 cut f 0 -100 70 1.57 2.5' },
    { n: '晨星', c: 3, d: '跳上去，把一支箭射成光：全隊回復 20。', op: 'heal all 20',
      keys: '0 idle; .14 low 0; .28 tuck 0 80 r=-3; .44 drawU 0 150 r=-6.28; .7 drawU 0 160 r=-6.28; .76 looseU 0 156 r=-6.28; .96 tuck 0 80 r=-6.28; 1.1 low 0 0 r=-6.28; 1.4 raise 0 0 r=-6.28; 1.9 raise 0 0 r=-6.28', dur: 2.2,
      fx: '.22 spl h 0 26 380 0; .4 draw 1; .5 arc w 0 0 50 50 0 -6 .4; .75 draw 0; .75 cut w 6 -50 260 -1.2 5; .76 ring w 0 0 80 1; .9 ring h 20 -260 160 1 .8; .9 spk h 20 -260 80 320 1.57 2; .96 cut h 20 -200 300 1.57 4; 1.1 dust h 0 12; 1.1 heal 60; 1.1 ring h 0 0 240 .3 .8; 1.3 heal 60; 1.5 heal 40' },
  ],
};
// 普攻：會自己一直打
HEROES.bow.basic = { n: '放箭', dmg: [5], keys: '0 idle; .1 nock 0; .26 draw -.02; .36 draw -.02; .4 loose -.03; .54 loose -.02; .74 idle 0', fx: '.1 draw .1; .22 draw 1; .39 draw 0; .39 shot arrow .16 1; .39 ring w 0 0 24 1' };
