// ==================== 絲偶（火柴人）：身體像被線吊著，動作不照重力走 ====================
FOES.puppet = {
  id: 'puppet', foe: 1, name: '絲偶', pal: PAL.silk, arc: 'cut', hp: 570, idle: 'puppet_idle', reel: 'puppet_reel', guard: 'puppet_guard', hurt: 'puppet_hurt', dodge: 'puppet_guard',
  hint: '前搖看起來都不像要攻擊。越安靜的動作越危險。',
  look: { sz: 1.34, th: .74, len: 34, hr: .94, scarf: [{ n: 10, seg: 9, w: 3, at: 'neck', wind: -40, g: 120, col: '#6b4a8c' }, { n: 8, seg: 9, w: 2.6, at: 'hip', wind: -30, g: 160, col: '#4a2f66' }],
    back(A, j) { c.save(); c.globalAlpha = .55; const ux = -Math.sin(j.rot || 0) * 260, uy = -Math.cos(j.rot || 0) * 260; for (const p of Math.abs(j.rot || 0) > 1 ? [j.ff, j.bf, j.hip] : [j.fh, j.bh, j.head]) line([p, [lerp(p[0], j.o[0], .3) + ux, p[1] + uy]], .8, '#d9c6f2'); c.restore(); if (A.arms) A.ch.armsBack(A, j, A.arms, clock); },
    head(A) { edgePoly([[-9, -8], [9, -9], [11, 2], [4, 12], [-6, 10], [-10, 2]], '#efe6f6', 1.2); dot(4, -1, 3.4, '#1a0f26'); dot(4.6, -1.4, 1.3, A.ch.pal.css); line([[-4, 5], [6, 4.5]], 1.1, '#1a0f26'); for (let i = 0; i < 4; i++) line([[-3 + i * 2.6, 3.4], [-3 + i * 2.6, 6]], .7, '#1a0f26'); line([[-8, -5], [-2, -2]], 1, '#8a6aa8'); },
    weapon(A) { for (const a of [-.24, 0, .24]) { c.save(); c.rotate(a); shape([[2, -1.7], [33, 0], [2, 1.7]], '#0b1c26'); shape([[3, -1], [31, 0], [3, 1]], '#e8def4'); c.restore(); } },
    weaponB(A, j) { const s = j.sh, a = Math.atan2(j.bh[1] - s[1], j.bh[0] - s[0]); c.save(); c.translate(...j.bh); c.rotate(a); c.scale(.85, .85); this.weapon(A); c.restore(); } },
};
poses('puppet_', {
  idle:   '0 -60 .06 8 -5 -6 -2 16 24 -10 28 1.2',
  guard:  '-4 -56 0 14 -2 -16 -2 24 -14 20 -4 -1.2',
  hurt:   '-8 -54 -.5 16 -8 -18 0 -20 14 -28 -4 2',
  reel:   '-10 -46 -.8 26 -12 -8 0 -24 -20 -26 14 -2.4',
  hang:   '0 -56 .1 10 -18 -8 -4 26 28 -24 28 1.3',
  drop:   '0 -56 .2 6 -30 -12 -18 20 30 -6 34 1.5',
  fan:    '0 -60 -.16 10 -4 -10 -2 34 -20 -34 -20 -.7',
  crossS: '6 -52 .4 24 0 -18 -4 -20 14 24 10 2.6',
  strike: '14 -46 .5 36 0 -26 0 36 6 -30 -6 .2',
  hug:    '0 -56 .3 4 -3 -4 -1 -14 14 14 12 2.7',
  hugB:   '2 -54 .5 6 -3 -6 -1 -14 14 14 12 2.7',
  grab:   '20 -40 .9 44 0 -30 -4 36 -4 34 10 0',
  still:  '0 -61 0 3 -3 -3 -2 -10 26 -14 22 1.9',
  jab1:   '10 -52 .3 26 -2 -20 0 37 -8 -20 10 -.2',
  jab2:   '10 -52 .36 26 -2 -20 0 -16 6 37 2 2.6',
  bowB:   '-4 -48 -1.05 30 -6 -10 0 -20 -30 -30 -16 -2.3',
  thrust: '30 -38 .8 56 0 -34 -6 37 2 -34 -4 .02',
  sit:    '0 -30 -.02 22 -22 -20 -20 18 14 -18 14 1.0',
  sitB:   '0 -30 .06 22 -22 -20 -20 30 -16 -30 -16 -.8',
});
// 千手：背後浮出來的手，前搖時慢慢張開，出手時一起刺
FOES.puppet.armsBack = function (A, j, k, t) { if (k < .03) return; const s = [j.sh[0], j.sh[1] + 4]; for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1, a = -1.57 + sd * (.5 + (i >> 1) * .62) * k + Math.sin(t * 2.2 + i) * .07, e = at(s, a, 26 * k), h = at(e, a - sd * .7 + Math.sin(t * 3 + i * 2) * .1, 30 * k); line([s, e, h], 5.6, css(A.ch.pal.deep, .9)); line([s, e, h], 3.2, '#241536'); c.save(); c.translate(...h); c.rotate(Math.atan2(h[1] - e[1], h[0] - e[0])); c.scale(.62, .62); A.ch.look.weapon(A); c.restore(); } };
FOES.puppet.moves = [
  { id: 'hang', n: '倒吊', nat: 'zone', dmg: [23], tell: '頭下腳上，吊在半空', set: '0 idle 0; .4 hang 0 90 r=-3.14; 9 hang 0 104 r=-3.14',
    go: '0 hang 0 104 r=-3.14; .24 hang -60 150 r=-3.14; .5 hang -130 160 r=-3.14; .6 drop -150 20 r=-3.14; .74 crossS -150 0 r=-6.28; 1.2 strike -150 0 r=-6.28; 1.6 idle -110 0 r=-6.28', hit: [.6], fx: '.1 threads 5; .54 cut h 0 -110 340 1.57 5; .56 cut h -34 -100 280 1.5 3; .56 cut h 34 -100 280 1.64 3; .6 dust h 0 34; .6 ring h 0 0 150; .6 pun 0 14; .6 wave h 0 -10 .022' },
  { id: 'fan', n: '絲刃', nat: 'wave', mid: 1, dmg: [9, 9], tell: '雙手張開，指間拉滿了線', set: '0 idle 0; .4 fan 0 12; 9 fan 0 20', web: 1,
    go: '0 fan 0 20; .3 fan 6 30; .4 crossS -20 10; .56 fan -24 20; .66 strike -34 0; 1.1 strike -34 0; 1.5 idle 0', hit: [.5, .74], fx: '.36 arc f 20 -70 190 110 -1.4 1.4 .5; .38 cut h 0 -90 420 -.24 3; .4 cut h -20 -60 440 -.1 3; .42 cut h 0 -34 420 .06 3; .5 pun -8 0; .62 arc f 20 -70 200 120 1.4 -1.4 .5; .64 cut h 0 -80 440 .3 3; .66 cut h 10 -56 460 .14 3; .68 cut h 0 -30 420 -.1 3; .74 pun -10 2; .74 petal h 0 -60 20 240' },
  { id: 'hug', n: '抱影', nat: 'heavy', dmg: [30], tell: '抱住自己，左右搖晃', loop: [.4, 2], set: '0 idle 0; .4 hug 0; .8 hugB 0; 1.2 hug 0; 1.6 hugB -4; 2 hug 0',
    go: '0 hug 0; .24 hugB 10; .36 fan -90 10; .44 grab -110; .6 grab -112; .74 crossS -100; 1.1 crossS -90; 1.5 idle -60', hit: [.72], fx: '.28 ghost2 .3; .36 spl f 0 20 300 -1; .44 ring h 0 -60 70 1; .7 arc h 0 -60 80 80 -.4 -3 .4; .72 cut h 0 -70 200 .8 5; .72 cut h 0 -70 200 -.8 5; .72 pun 0 8; .72 petal h 0 -60 30 300' },
  { id: 'arms', n: '千手', nat: 'combo', dmg: [5, 5, 5, 5, 8], tell: '站直，雙手背在身後，背後浮出很多隻手', set: '0 idle 0; .4 still 0 4; 9 still 0 8', arms: 1,
    go: '0 still 0 8; .2 still -40 6; .3 jab1 -70; .4 jab2 -72; .5 jab1 -74; .6 jab2 -76; .7 fan -70 8; .84 thrust -84 0; 1.3 thrust -84 0; 1.7 idle -50', hit: [.3, .41, .52, .62, .85], fx: '.28 cut h 10 -80 160 .1 3; .4 cut h 0 -56 160 -.2 3; .5 cut h 10 -94 160 .3 3; .6 cut h 0 -40 160 -.1 3; .82 cut h 20 -70 340 0 6; .84 ring h 0 -66 90 1; .85 pun -14 0; .85 wave h 0 -66 .02' },
  { id: 'needle', n: '穿針', nat: 'dash', dmg: [25], tell: '整個人往後折，像拉滿的弓', set: '0 idle 0; .4 bowB 4; 9 bowB 14',
    go: '0 bowB 14; .3 bowB 26; .38 thrust -100; .48 thrust -240; .7 crossS -260 0 s=3.14; 1.2 still -260 0 s=3.14; 1.5 still -260 0 s=3.14', hit: [.41], fx: '.2 spk f -30 -90 14 160 0; .34 spl f 0 24 400 -1; .38 cut f 90 -72 460 0 5; .41 cut h 0 -72 260 .02 4; .41 petal h 0 -60 16 260; .41 pun -14 0', path: [[.34, .46]] },
  { id: 'guillotine', n: '斷頭戲', nat: 'charge', dmg: [32], tell: '盤腿坐在空中，慢慢自轉', loop: [.5, 3.5], set: '0 idle 0; .5 sit 0 50; 1.5 sitB 0 56 s=2.1; 2.5 sit 0 50 s=4.2; 3.5 sitB 0 54 s=6.28',
    go: '0 sitB 0 54; .3 sit 0 70; .5 fan 0 110; .9 fan 0 118; 1 crossS -10 90; 1.4 crossS -10 40; 1.8 idle 0', hit: [1.02], fx: '0 dark .2; .1 threads 9; .4 ring h 0 -60 100 1 .6; .56 guil .46; 1.02 cut h 0 -60 520 0 9; 1.02 wave h 0 -60 .04; 1.02 ring h 0 0 260 .3 .8; 1.02 petal h 0 -60 50 420; 1.02 dust h 0 40; 1.02 quake 10; 1.02 pun 0 18; 1.1 dark 0' },
];
FOES.puppet.small = [
  { n: '飛針', mode: 'two', dmg: 6, T: .68, keys: '0 idle 0 4; .24 bowB 4; .36 bowB 6; .42 jab1 -6; .52 jab2 -8; .9 idle 0 4', fx: '.41 eshot 0 needle .26; .48 eshot 1 needle .2' },
  { n: '絲鞭', mode: 'row', dmg: 6, T: .74, keys: '0 idle 0 4; .28 crossS 6 6; .46 crossS 9 8; .54 strike -10; .7 strike -12; 1 idle 0 4', fx: '.52 arc f 20 -64 120 60 -1.4 1.2 .35; .54 eshot 0 thread .2' },
  { n: '吊釘', mode: 'one', dmg: 8, T: .84, keys: '0 idle 0 4; .3 fan 0 14; .6 fan 0 20; .72 drop -4 6; 1.05 idle 0 4', fx: '.3 fall 0 .54; .84 burst 0 cut' },
];
