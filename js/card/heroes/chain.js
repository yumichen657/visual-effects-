// ==================== 鎖鐮（鐮刀＋鐵鏈）：先套住，再決定。動作像在甩一條活的東西 ====================
HEROES.chain = {
  id: 'chain', name: '鎖鐮', wp: '鏈鐮', pal: PAL.venom, arc: 'silk', hp: 95, idle: 'chain_idle', guard: 'chain_guard', dodge: 'chain_dodge', hurt: 'chain_hurt', parry: 'chain_rise',
  look: { sz: 1.02, th: .92, len: 34, scarf: [{ n: 6, seg: 8, w: 6, at: 'hip', wind: -50, g: 380 }],
    head(A) { edgePoly([[-11, -2], [-12, -9], [-3, -14], [10, -10], [11, -3]], '#3b4a24', 1.2); shape([[-1, 0], [11, 0], [10, 7.5], [2, 8.5]], '#24301a'); dot(6, -.5, 1.5, '#0b1c26'); },
    weapon(A) { if (A.aux.lost) return; pole(-10, 20, 1.7); c.strokeStyle = '#0b1c26'; edgePoly([[17, -2], [22, 3], [30, 4], [40, -4], [44, -17], [36, -9], [28, -5], [20, -6]], ST[0], 1.4); shape([[30, 4], [40, -4], [44, -17], [38, -6], [29, -.5]], ST[1]); },
    tick(A, j, dt) {                                    // 鐵鏈：從後手連到鐮刀，或甩到指定的地方（aux.reach）
      const R = A.rope || (A.rope = chain(16, 9, { g: 420, wind: 0, drag: .94 })); R.seg = A.aux.long ? 13 : 8; const a = j.wb, to = A.aux.reach ? A.aux.reach(A) : j.wf; if (!R.p) R.p = Array.from({ length: 16 }, (_, i) => [lerp(a[0], to[0], i / 15), lerp(a[1], to[1], i / 15), 0, 0]); chainTick(R, a, dt); const e = R.p[15]; e[0] = to[0]; e[1] = to[1]; e[2] = e[3] = 0; for (let m = 0; m < 5; m++) for (let i = 14; i > 0; i--) { const p = R.p[i + 1], r = R.p[i], X = r[0] - p[0], Y = r[1] - p[1], d = Math.hypot(X, Y) || 1, k = Math.max(0, d - R.seg) / d; r[0] -= X * k * .8; r[1] -= Y * k * .8; } },
  },
};
HEROES.chain.chainBack = function (A) { if (!A.rope || !A.rope.p) return; const p = A.rope.p; line(p.map(q => [q[0], q[1]]), 4.6, '#0b1c26'); for (let i = 0; i < p.length - 1; i++) { const a = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]), m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; c.strokeStyle = i % 2 ? '#c3d0d6' : '#8b9aa4'; c.lineWidth = 1.7; c.beginPath(); c.ellipse(m[0], m[1], 4.2, i % 2 ? 1 : 2.3, a, 0, TAU); c.stroke(); } };
poses('chain_', {
  idle:   '-6 -46 .2 22 0 -24 0 18 16 -12 20 -1.1',
  whirl:  '-2 -54 -.08 18 0 -20 0 20 20 2 -37 -1',
  whirl2: '2 -54 .08 20 0 -18 0 20 20 14 -35 -.9',
  throwC: '-14 -46 -.3 26 0 -30 0 -30 -12 24 -8 -2.6',
  throwF: '16 -42 .46 46 0 -28 0 36 -6 -26 8 -.1',
  reach:  '14 -42 .4 44 0 -28 0 10 24 37 -6 .4',
  pull:   '-22 -36 -.5 24 0 -36 0 4 22 -20 14 -.3',
  coil:   '-10 -36 .4 24 0 -34 0 -28 6 20 16 2.8',
  strike: '16 -40 .5 44 0 -28 0 32 14 -20 16 .7',
  rise:   '10 -54 -.24 30 0 -16 0 20 -32 -24 10 -1.3',
  cross:  '12 -44 .26 38 0 -26 0 36 0 -28 2 .1',
  low:    '-4 -26 .6 34 0 -34 0 26 18 20 26 .5',
  sweep:  '0 -22 .3 50 0 -30 0 -20 24 32 18 2.4',
  hold:   '0 -56 .02 10 0 -12 0 28 -6 26 6 -1.57',
  lick:   '0 -54 -.1 12 0 -14 0 16 -14 -14 24 -1.9',
  air:    '0 -50 .2 18 -22 -8 -16 28 -14 -20 -22 -.6',
  guard:  '-8 -44 .06 22 0 -26 0 30 -10 -26 -6 -1.3',
  dodge:  '-12 -36 -.6 28 -8 -18 0 8 20 -30 -10 .8',
  hurt:   '-10 -46 -.4 18 0 -26 0 -8 22 -24 4 1.3',
});
HEROES.chain.skills = {
  atk: [
    { n: '甩鐮', c: 1, d: '鐮刀飛出去再收回來，來回各割一次：6 + 8。', op: 'dmg 6 8',
      keys: '0 idle -.25; .14 whirl -.26; .28 whirl2 -.26; .4 throwC -.3; .48 throwF -.2; .7 reach -.2; .86 pull -.26; 1 rise -.26; 1.3 idle -.25',
      fx: '0 cam 1.12; .16 arc b 0 0 34 34 0 -6 .3; .3 arc b 0 0 36 36 -3 -9 .3; .46 aux long 1; .47 aux lost 1; .47 aux reach fly; .47 arc h 60 -80 120 40 3 0 .3; .58 hit 1; .58 cut f 0 -76 90 -.6; .82 hit 2 0 -70; .82 cut f 0 -70 120 .6; .82 pun -8 0; .98 aux lost 0; .98 aux reach 0; .98 aux long 0; 1 spk g 0 0 14 200 -1.5' },
    { n: '絞殺', c: 2, d: '套住，拖過來，再補一刀。28 傷害。', op: 'dmg 6 22',
      keys: '0 idle -.3; .14 whirl -.32; .3 throwC -.36; .38 throwF -.26; .56 reach -.26; .7 pull -.34; .9 pull -.42; 1 coil -.3; 1.08 cross -.06; 1.2 strike -.04; 1.6 low -.1', dur: 2,
      fx: '0 cam 1.1; .16 arc b 0 0 36 36 0 -6 .3; .37 aux long 1; .37 aux reach bind; .46 hit 1; .46 ring f 0 -70 50 .4; .7 dust h 0 16; .72 cut h 60 -70 150 0 2; .8 dust f 10 16; 1.06 aux reach 0; 1.06 aux long 0; 1.07 arc h 20 -66 110 84 -2.4 .6 .5; 1.1 hit 3; 1.1 spl h 20 24 380 .6; 1.1 pun 14 4' },
    { n: '群鴉', c: 3, d: '頭上甩出一整圈鐮影，連割八次。共 44 傷害。', op: 'dmg 4*7 16', dur: 2.9,
      keys: '0 idle -.3; .16 whirl -.3; .3 whirl2 -.3; .44 whirl -.28 0; .56 whirl2 -.26 0; .68 whirl -.24 0; .8 air -.2 60 s=6.28; 1 air -.14 100 s=12.56; 1.2 air -.1 104 s=18.85; 1.4 throwC -.06 90 s=18.85; 1.52 strike .16 0 s=18.85; 1.7 low .14 0 s=18.85; 2.3 idle .08 0 s=18.85',
      fx: '0 cam 1.04; .1 aux long 1; .2 aux reach orbit; .2 arc h 0 -110 90 26 0 -6 .3; .36 arc h 0 -110 120 34 0 -6 .3; .5 arc h 0 -108 150 42 0 -6 .3; .56 hit 1; .64 arc h 0 -104 180 50 0 -6 .3; .7 hit 1; .78 arc h 0 -110 190 54 0 -6 .3; .84 hit 1; .92 arc h 0 -110 190 60 0 -6 .3; .96 hit 1; 1.06 arc h 0 -110 190 66 0 -6 .3; 1.08 hit 1; 1.2 arc h 0 -110 190 60 0 -6 .3; 1.2 hit 1; 1.3 hit 1; 1.44 aux reach 0; 1.44 aux long 0; 1.48 arc h 20 -80 130 140 -2.4 1 .5; 1.52 hit 3 0 -60; 1.52 dust f 0 30; 1.52 pun 6 14; 1.52 wave f 0 -20 .025' },
  ],
  def: [
    { n: '鎖陣', c: 1, d: '鐵鏈繞身：自己 11 護盾，反擊 8。', op: 'sh self 11; thorn 8',
      keys: '0 idle; .16 whirl 0; .32 hold 0; .5 whirl2 0; .7 guard 0; 1.2 guard 0',
      fx: '.1 aux long 1; .14 aux reach orbit; .16 arc h 0 -60 60 20 0 -6 .4; .34 arc h 0 -50 66 22 0 -6 .4; .52 arc h 0 -70 60 20 0 -6 .4; .7 aux reach 0; .7 aux long 0; .7 dome h 78 .7; .7 spk g 0 0 12 200 -1.5' },
    { n: '纏足', c: 2, d: '貼地掃腿：12 傷害，虛弱 10 秒。', op: 'dmg 5 7; weak 10',
      keys: '0 idle -.2; .14 coil -.24; .3 sweep -.2 0; .42 sweep -.16 0 s=6.28; .58 low -.1 0 s=6.28; .74 pull -.2 0 s=6.28; 1.1 idle -.2 0 s=6.28',
      fx: '0 cam 1.16; .28 aux long 1; .3 aux reach sweep; .3 arc h 0 -8 170 26 3 -.6 .4; .44 hit 2 0 -14; .44 dust f 0 16; .46 arc h 0 -10 180 28 0 -6 .4; .72 cut f 0 -16 120 0 3; .72 hit 1 0 -20; .74 aux reach 0; .74 aux long 0; .74 pun -8 4' },
    { n: '反絞', c: 3, d: '嘲諷，自己 20 護盾，被打時反擊 20。', op: 'taunt; sh self 20; thorn 20',
      keys: '0 idle; .16 hold 0; .34 pull -.05; .5 hold 0; .64 whirl 0; .8 whirl2 0; .96 guard 0; 1.5 guard 0', dur: 1.9,
      fx: '.18 cut h 24 -80 60 1.57 2; .34 spk g 0 0 14 240 0; .34 pun -4 0; .6 aux long 1; .62 aux reach orbit; .64 arc h 0 -60 90 30 0 -6 .4; .8 arc h 0 -60 110 36 0 -6 .4; .94 aux reach 0; .94 aux long 0; .96 ring h 0 -60 110 1 .6; .96 dome h 92 .8; .96 squ 3; .96 dust h 0 14' },
  ],
  sup: [
    { n: '毒刃', c: 1, d: '抹毒丟出去：4 傷害，中毒 12 秒，每 2 秒扣 4。', op: 'dmg 4; burn 4 12',
      keys: '0 idle -.2; .2 lick -.2; .46 lick -.2; .56 throwC -.24; .64 throwF -.14; .76 throwF -.14; 1 hold -.2; 1.3 idle -.2',
      fx: '0 cam 1.16; .24 spk g 10 -10 14 90 -1.5; .4 petal g 10 -10 8 60; .62 cut h 90 -80 160 0 3; .62 shot scythe .14 1; .8 petal f 0 -70 22 140; .84 ring f 0 0 80; .9 petal f 0 -40 16 100' },
    { n: '鉤回', c: 2, d: '把隊友拉到身邊：血最少的人回復 20、護盾 12。', op: 'heal low 20; sh low 12',
      keys: '0 idle; .16 throwC 0 0 s=3.14; .28 throwF .04 0 s=3.14; .44 reach .04 0 s=3.14; .58 pull -.02 0 s=3.14; .76 hold 0 0 s=6.28; 1.3 guard 0 0 s=6.28',
      fx: '.1 cam 1.2 h -30 -80; .26 aux long 1; .27 aux reach ally; .3 cut h -80 -70 140 0 2; .58 cut h -60 -70 140 0 3; .58 dust h -40 14; .6 ghost guard -110 0 1 .5; .7 aux reach 0; .7 aux long 0; .74 ghost guard -50 0 1 .6; .8 heal 50; .86 dome h 86 .7' },
    { n: '蛇息', c: 3, d: '鐮刀插地，毒霧繞著全隊：每個人下一招 +40%，氣 +1，敵人中毒 10 秒。', op: 'atk all 40; qi 1; burn 4 10',
      keys: '0 idle; .2 hold 0; .4 whirl 0; .54 whirl2 0; .7 low 0; 1.1 low 0; 1.3 rise 0 6; 1.8 rise 0', dur: 2.1,
      fx: '.1 cam 1.5; .2 aux long 1; .22 aux reach orbit; .3 arc h 0 -110 70 22 0 -6 .4; .5 arc h 0 -110 80 24 0 -6 .4; .66 aux reach 0; .66 aux long 0; .7 dust h 24 14; .7 pun 0 6; .72 rune h 0 110 1.2; .8 petal h 0 -20 30 150; 1 petal h 0 -40 24 180; 1.3 arc h 10 -70 90 110 1 -1.9 .5; 1.3 ring h 0 0 220 .3 .8; 1.34 buff 50' },
  ],
};
// 普攻：會自己一直打
HEROES.chain.basic = { n: '拋鐮', dmg: [5], keys: '0 idle; .12 whirl 0; .22 whirl2 0; .3 throwC -.02; .36 throwF .05; .5 reach .05; .76 idle 0', fx: '.12 arc b 0 0 30 30 0 -6 .24; .35 shot scythe .24 1' };
