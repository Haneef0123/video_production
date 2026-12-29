/* CHARACTERS — read out of the reference at its own art grid (4 px = 1 art px).
 * boy (60, 55)   dog (38, 56)
 */
PX.scene({
  name: 'Characters', w: 200, h: 150, fps: 12, duration: 6,
  palette: [
    '#0c0d3d', '#1a1a4a', '#2f2a5c', '#5c4e78', '#8e7ca0', '#c0b0cc', '#e2d8ea', '#ffffff',
    '#7a2f4a', '#b5527a', '#e088a8', '#ffd0c0',
  ],
  setup() {
    const BOY = PX.Buf.sprite([
      '..............................dddd.....................',
      '..........................ddddbbbbdd...................',
      '........................ddcbbbaaaabbd..................',
      '......................ddbaaaaaaaaabadd.................',
      '....................ddcbaaaaaaabababbc.................',
      '...................dcbaaaaabaabbbbbaaab................',
      '...............ddddbaaaaaaabbabbbbabaaa................',
      '...............dcbbaaaaaaabbbbabbabaaaab...............',
      '..............dbabaaaaaaabbbbbbabaaaaaaa...............',
      '..............d..baaaaaaaababbbaaaaaaaaab..............',
      '.................dbbbbbbbaaaaabaaaaaaaaab..............',
      '...................d.bbbbbbaaaaaaaaaaaaab..............',
      '.....................bbbbbbbaaaabbbaaaaab..............',
      '.....................cbbbbbbaaabaabaaaaab..............',
      '....................dabaaabbbbababbaaaaa...............',
      '.....................dbaaabbbbbbbbbaaaaa...............',
      '.....................dcaabbbbbbbbbbaaaac...............',
      '.....................dcbbbbbbbbbbbbaaaad...............',
      '.....................dcbbbbbbbbbbbaaaab................',
      '.....................dcbbbbbbbbbbaaaabd................',
      '.....................ddbbbbbbbbbbbbbabd................',
      '......................ddbbbbbbbbbbbbaaaddd.............',
      '.......................dbbbbbbbbbbaaaacbbbd............',
      '.......................ddcbbbbbaaaaabbaaaacd...........',
      '........................dcbbaaaaabbaaaaaaaacd..........',
      '.........................dddbbabbaaaaaaaaaaabd.........',
      '..........................ddbbbaaaaaccbcbbaaacd........',
      '........................ddcbbbaaabccbbbaaabbaacd.......',
      '......................ddcbbbbaaaaccbaaaaaaaaaabd.......',
      '...................dddccbbaaaaaaccbbbaaaaaaaaaacd......',
      '................dddcbbbbbbaaaabcbbbbaaaaaaaaaaaad......',
      '............ddddccbbbbaaaaaabcabbbbbabaaaaaaaaaacd.....',
      '.........dddcbbbbbaaaaaaaaaaacbbbaaaaaaaaaaaaaaabd.....',
      '.......ddbbaabaaaaaaaabbaaabbaaaaaaaaaaaaaaaaaaaabc....',
      '.....ddcbaaaabaaaaabbaaaccbbaaaaaaaaaaaaaaaaaaaaaac....',
      '....dacbaaaaaaaaaabaacbbbbbbbbbabaaaaaaaaaaaaaaaaab....',
      '.....cbaaaaaaaabbaacbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaac...',
      '.....bbaaaabbaacaccbbbaabaaaaaaaaaaaaabaaaaaaaaaaaac...',
      '...ccbaaabaaaddccbbabaaabaaaaaaaaaaabbbaaaaaaaaaaaab...',
      '..bcbbbaadaddcbbbaaaaaaaaaaaaaaaaaabbaaaaaaaaaaaaaab...',
      'd.cababbccdcbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.d.',
      'dcaabbbbbacaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacd.',
      'dbbabbbbabaabaaaaaaaaaaabbaabaaaaaaaaaaaaaaaaaaaaaaabd.',
      'dbacbbbcabaabaaaabbabbbaabbbabbbaaaaaaaaaaaaaaaaaaaabac',
      'dbacbbbaaaabbaaaaababbbbaaaaaaabbbbaaaaaaaaaaaaaaaaabab',
      'dbbbbabacaabbaaaaabacbabbaaaaaaaaaabbaaaaaaaaaaaaaaabac',
      '.dbbbababaabbaaaaabacbaabaaaaaaaaaaaaaabaaaaaaaaaaaabab',
      '.dbbbababaaaaaaaaabdabbaabaaaaaaaaaaaaaaaaaaaaaaaaaabab',
      '.dbbbababaaaaaaaaabdabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaabab',
      '.dbbbaabaaaaaaaaaaadababaaaaaaaaaaaaaaaaaaaaaaaaaaaabab',
      '.dbbbaaaaaaaaaaaaaaacbabaaaaaaaaaaaaaaaaaaaaaaaaaaaabab',
      '.dbbbaaaaaaaaaaaaababbabaaaaaaaaaaaaaaaaaaaaaaaaaaaabaa',
      '.dbbbaaaaaaaaaaaaaaabaabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaba',
      '.cbbaaaaaaacaaaaaadabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabaa',
      'dcbbaaaaaabcabaaaadabbaaaaabaaaaaaaaaaaaaaaaaaaaaaaabaa',
      'dcbbaaaaaaccacaaaadabbaaaaabaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      'dbbbaaaaabcc.ccaaadcbbaaaaabaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      'dbbbaaaaacc....caadbbbaaaabaaaaaaaaaaaaaaaaaaaaaaaabbaa',
      'dbbbaaaaac.....ccddcbbaaaabaaaaaaaaaaaaaaaaaaaaaaaacaba',
      'dbbaaaaabcc......d.cbbaaaabaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    ], { a: 0, b: 1, c: 2, d: 7 });
    const DOG = PX.Buf.sprite([
      '..............ddd.dd....................................',
      '..............db...bd...................................',
      '..............dbb..cbd..................................',
      '..............dbabcaabd.................................',
      '..............dbaaaaaabd................................',
      '..............dbaaaaaaad................................',
      '...............dbaaaaaabd...............................',
      '................dbaaaaaaad..............................',
      '..............ddbabbaaaaabd.............................',
      '.............dbbabbabbbaaabd............................',
      '............daaaabbaaaabaaaad...........................',
      '............daaaaaaaaaaaaaaabd..........................',
      '..........ddbaaaaabaaaaaaaaaabd.........................',
      '.......dddaaaaaaaabaaaaaaaaaaaad........................',
      '....dddbbbaaaaabbaaaaaaaaaaaaaabdd......................',
      '...dbbbaaaaaaabbaaaaaaaaaaaaaaaabcd.....................',
      '....caaaaaaaaaaaaaabbbbaaaaaaaaaabcdd...................',
      '....caaaaaaaaaaaaaabbbaaaaaaaaaaaabbbdd.................',
      '....ccaaaabccaaaaabbbbbbaaaaaaaaaaaaabdd................',
      '...cc....ccaaaaaaabbbbbbaaaaaaaaaaaaaaaad...............',
      '.........caaaaaaaabbbbbaaaaaaaaaaaaaaaaabb..............',
      '........cbaaaaaacbbbbbbabbbbbaaaaaaaaaaaaab.............',
      '.......ccaaaaacccabbbbbaabaaabaaaaaaaaaaaaab............',
      '........babcccccaabbbbaaaaaaaaaaaaaaaaaaaaaab...........',
      '.......caacccaacadbbbaaaaaabaaaaaaaaaaaaaaaaab..........',
      '.......cacaaaaccadbbbaaababbbbbbbaaaaaaaaaaaaabccc......',
      '.......cbccaaaccadcaaaaabbbbbbbbbaaaaaaaaaaaaaabccc.....',
      '..ccccccccccccccccabaabbabbbbbbbaaaaaaaaaaaaaaaaabc.....',
      'ccccccccccccccccccaaaabaabbbbbbbbaaaaaaaaaaaaaaaaaacc...',
      'ccccccccccccc..ccccababaabbbbbbbbaaaaaaaaaaaaaaaaaaabc..',
      'ccccccccccccc....ccababaabbbbbbbaaaaaaaaaaaaaaaaaaaaaccc',
      'ccccccccc.........cacbbbabbbbbbbaaaaaaaaaaaaaaaaaaaaaabc',
      'ccccccccc..........cdcbbbbbbbbbbbabaaaaaaaaaaaaaaaaaaaab',
      'ccccccc.............cabbbbbbbbbbbabaaaaaaaaaaaaaaaaaaaaa',
      'ccccccc..............cacbbbbbbbbbbaaabaaaaaaaaaaaaaaaaaa',
      'ccccc...............cccabbbbbbbbbbaabbaaaaaaaaaaaaaaaaaa',
      '.cccc...............ccccabbbbbbbbbaabaaaaaaaaaaaaaaaaaaa',
      '.ccccc..............cccccdbbbbbbbababbaaaabaaaaaaaaaaaaa',
    ], { a: 0, b: 1, c: 2, d: 7 });
    return { BOY, DOG };
  },
  draw(b, t, S) {
    const SKY = [8, 9, 9, 10, 10, 11];
    for (let y = 0; y < 150; y++) {
      const v = PX.clamp(y / 138) * 0.92 + 0.04;
      for (let x = 0; x < 200; x++) b.px(x, y, PX.Buf.shadeAt(SKY, v, x, y));
    }
    b.ditherCircle(26, 62, 28, 11, 0.10);
    b.ditherCircle(26, 62, 17, 11, 0.26);
    b.circle(26, 62, 11, 11);
    b.circle(26, 62, 9, 7);

    // a roof plane that slopes the way theirs does: higher on the right
    const roofTop = (x) => 132 - x * 0.13;
    for (let x = 0; x < 200; x++) {
      const ty = Math.round(roofTop(x));
      for (let y = ty; y < 150; y++) b.px(x, y, y < ty + 3 ? 1 : 0);
      b.px(x, ty, 4);
      b.px(x, ty + 1, 2);
      if (x % 9 === 0) { b.px(x, ty + 4, 1); b.px(x, ty + 10, 1); }
    }

    const breathe = Math.round(Math.sin(t * 0.9) * 0.6);
    // bases sit below the roof line, so they dissolve into it instead of being cut
    b.blit(S.DOG, 4, 132 - S.DOG.h);
    b.blit(S.BOY, 112, 122 - S.BOY.h + breathe);
    return { scanlines: 0 };
  },
});
