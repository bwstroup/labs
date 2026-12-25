/* History Lab: the 20 five-step Night Cases added in v9 (Dec 2026), with their drawings, codes and sources.
   The app (index.html) runs the five steps; everything a case says or shows is in this file.
   Facts were checked on Dec 25, 2026 against the pages in each case's `sources`.
   A case can hold: find.real and find.fake (the real object and a decoy to tell apart), road (a longer Time Road),
   trace2 (a second pin), and wid (the object is already in the wing list, from the daily cases). */
(function () {
  const G = window.CASE_GLYPHS || {};
  const INK = '#5A3A1E', PAPER = '#F6EEDB';

  // ---------- drawing helpers ----------
  // One sign, fitted into a square box.
  function sign(sys, key, size, color) {
    const col = color || INK;
    let inner = '';
    if (sys === 'braille') {
      const on = BRAILLE[key];
      inner = [1, 2, 3, 4, 5, 6].map(d => { const x = d < 4 ? 36 : 64, y = 22 + ((d - 1) % 3) * 28; return on.includes(d) ? `<circle cx="${x}" cy="${y}" r="10" fill="${col}"/>` : `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="${col}" stroke-width="1.5" opacity=".45"/>`; }).join('');
    } else if (sys === 'ogham') {
      const [n, side] = OGHAM[key], x0 = 50 - (n - 1) * 7;
      inner = `<path d="M4 50 H96" stroke="${col}" stroke-width="4"/>` + Array.from({ length: n }, (_, i) => { const x = x0 + i * 14;
        return side === 'slant' ? `<path d="M${x - 9} 82 L${x + 9} 18" stroke="${col}" stroke-width="5"/>` : side === 'up' ? `<path d="M${x} 50 V18" stroke="${col}" stroke-width="5"/>`
          : side === 'down' ? `<path d="M${x} 50 V82" stroke="${col}" stroke-width="5"/>` : `<path d="M${x} 41 V59" stroke="${col}" stroke-width="6"/>`; }).join('');
    } else if (sys === 'dna') {
      inner = `<rect x="4" y="20" width="92" height="60" rx="4" fill="#FFFBF0" stroke="${col}" stroke-width="2"/>` + DNA[key].map(([x, w]) => `<rect x="${x}" y="25" width="${w}" height="50" fill="${col}"/>`).join('');
    } else if (sys === 'adinkra') inner = ADINKRA[key].replace(/INK/g, col);
    else {
      const g = (G[sys] || {})[key]; if (!g) return '';
      const s = Math.min(84 / g[0], 84 / g[1], 1.5);
      inner = `<path transform="translate(${(50 - g[0] * s / 2).toFixed(1)} ${(50 - g[1] * s / 2).toFixed(1)}) scale(${s.toFixed(3)})" d="${g[2]}" fill="${col}"/>`;
    }
    return `<svg viewBox="0 0 100 100" width="${size || 56}" height="${size || 56}" aria-hidden="true">${inner}</svg>`;
  }
  // A row of signs in their own sizes, standing on one line: [[sys, key, gap], ...]
  function row(list, h, opt) {
    const o = Object.assign({ gap: 8, scale: 1 }, opt); let x = 12, out = '';
    const top = Math.max(...list.map(([s, k]) => G[s] && G[s][k] ? G[s][k][1] : 0)) * o.scale;
    list.forEach(([s, k, gap]) => { const g = (G[s] || {})[k]; if (!g) return;
      out += `<path transform="translate(${x.toFixed(1)} ${(10 + top - g[1] * o.scale).toFixed(1)}) scale(${o.scale})" d="${g[2]}" fill="${INK}"/>`; x += g[0] * o.scale + (gap || o.gap); });
    return frame(x + 4, top + 20, out, h);
  }
  const frame = (w, h, inner, px) => `<svg viewBox="0 0 ${Math.round(w)} ${Math.round(h)}" style="background:${PAPER};border-radius:8px;width:100%;max-width:${Math.round((px || h) * w / h)}px;height:auto;display:block" aria-hidden="true">${inner}</svg>`;
  const times = (n, it) => Array.from({ length: n }, () => it);
  // Egyptian picture number: lotus 1,000, coil 100, heel bone 10, stroke 1
  function egypt(v) {
    const d = [Math.floor(v / 1000), Math.floor(v / 100) % 10, Math.floor(v / 10) % 10, v % 10], S = ['M12', 'V1', 'V20', 'Z1'], out = [];
    d.forEach((n, i) => times(n, 0).forEach((_, j) => out.push(['egypt', S[i], j === n - 1 ? 22 : i === 3 ? 9 : 5])));
    return row(out, 110);
  }
  const digits = v => row(String(v).split('').map(c => ['deva', c]), 90);
  // Notches on a strip of bone, two groups to a row so they stay big enough to count
  function tally(groups) {
    const rows = []; for (let i = 0; i < groups.length; i += 2) rows.push(groups.slice(i, i + 2));
    const wide = r => r.reduce((n, g) => n + (g - 1) * 13 + 40, 34), w = Math.max(...rows.map(wide));
    const out = rows.map((r, k) => { let x = 34; const y = 10 + k * 74;
      return `<rect x="8" y="${y}" width="${wide(r) - 8}" height="60" rx="26" fill="#7A5B3C"/>` + r.map(g => { const m = Array.from({ length: g }, (_, i) => `<path d="M${x + i * 13} ${y + 9 + (i % 2)} V${y + 50}" stroke="#F6EEDB" stroke-width="4.5" stroke-linecap="round"/>`).join(''); x += (g - 1) * 13 + 40; return m; }).join(''); }).join('');
    return frame(w + 8, rows.length * 74 + 8, out, rows.length * 74 + 8);
  }
  // One khipu cord: hundreds on top, tens in the middle, ones at the bottom, with a clear gap between the rows
  function khipu(v) {
    let y = 34, out = '', marks = '';
    [[Math.floor(v / 100), 'hundreds'], [Math.floor(v / 10) % 10, 'tens'], [v % 10, 'ones']].forEach(([n, t], r) => {
      const h = Math.max(n, 2) * 12 + 14;
      marks += `<rect x="20" y="${y}" width="200" height="${h}" rx="6" fill="${r % 2 ? '#EDE0C2' : '#FBF5E6'}"/><text x="128" y="${y + h / 2 + 5}" font-size="16" fill="#625744">${t}</text>`;
      for (let k = 0; k < n; k++) out += `<ellipse cx="80" cy="${y + 13 + k * 12}" rx="${r === 2 ? 9 : 7}" ry="4.6" fill="#8E2A1E"/>`;
      y += h + 12;
    });
    return frame(240, y + 6, `${marks}<path d="M20 16 H220" stroke="#7A4E2A" stroke-width="8" stroke-linecap="round"/><path d="M80 16 V${y - 2}" stroke="#D08A5A" stroke-width="5"/>${out}`, y + 6);
  }
  // Aztec tribute signs: bag 8,000, feather 400, flag 20
  const AZ = {
    flag: x => `<path d="M${x + 8} 12 V92" stroke="${INK}" stroke-width="4"/><path d="M${x + 8} 14 H${x + 42} V50 H${x + 8} Z" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/>`,
    feather: x => `<path d="M${x + 24} 94 Q${x + 2} 60 ${x + 24} 10 Q${x + 46} 60 ${x + 24} 94 Z" fill="#E8E2D2" stroke="${INK}" stroke-width="3"/><path d="M${x + 24} 14 V98 M${x + 24} 36 l-9 9 M${x + 24} 52 l-11 10 M${x + 24} 68 l-10 9 M${x + 24} 36 l9 9 M${x + 24} 52 l11 10 M${x + 24} 68 l10 9" stroke="${INK}" stroke-width="2.4" fill="none"/>`,
    bag: x => `<path d="M${x + 14} 34 Q${x - 4} 90 ${x + 26} 92 Q${x + 58} 90 ${x + 40} 34 Z" fill="#F3EBD6" stroke="${INK}" stroke-width="3"/><path d="M${x + 12} 34 H${x + 42} M${x + 16} 34 L${x + 10} 14 M${x + 27} 34 V12 M${x + 38} 34 L${x + 44} 14" stroke="${INK}" stroke-width="3"/><path d="M${x + 27} 50 V78 M${x + 14} 64 H${x + 40}" stroke="#A33B2A" stroke-width="5"/>` };
  function aztec(b, f, l) {
    let x = 14, out = ''; [['bag', b, 62], ['feather', f, 52], ['flag', l, 50]].forEach(([k, n, w]) => { for (let i = 0; i < n; i++) { out += AZ[k](x); x += w; } if (n) x += 14; });
    return frame(x, 106, out, 106);
  }
  const azOne = k => frame(56, 106, AZ[k](k === 'bag' ? 1 : 4), 60);
  // A chessboard corner: files a to h, ranks 1 to 5. Marks: [[file, rank, piece]]
  function board(marks) {
    let out = ''; const C = 44, F = 'abcdefgh';
    for (let r = 0; r < 5; r++) for (let f = 0; f < 8; f++) out += `<rect x="${30 + f * C}" y="${8 + (4 - r) * C}" width="${C}" height="${C}" fill="${(f + r) % 2 ? '#EADCBB' : '#B08552'}"/>`;
    for (let f = 0; f < 8; f++) out += `<text x="${30 + f * C + C / 2}" y="${8 + 5 * C + 20}" text-anchor="middle" font-size="18" font-weight="700" fill="#221C12">${F[f]}</text>`;
    for (let r = 0; r < 5; r++) out += `<text x="16" y="${8 + (4 - r) * C + 28}" text-anchor="middle" font-size="18" font-weight="700" fill="#221C12">${r + 1}</text>`;
    marks.forEach(([f, r, p]) => { const x = 30 + F.indexOf(f) * C, y = 8 + (5 - r) * C;
      out += p === 'rook' ? `<path d="M${x + 11} ${y + 37} h22 l-3 -8 v-13 l4 -3 v-7 h-5 v3 h-4 v-3 h-6 v3 h-4 v-3 h-5 v7 l4 3 v13 Z" fill="#FFFBF0" stroke="#3A2A18" stroke-width="2"/>`
        : `<path d="M${x + 12} ${y + 37} h21 q1 -16 -5 -23 l-3 -7 -3 4 q-9 3 -12 14 l3 4 7 -4 q0 5 -8 12 Z" fill="#FFFBF0" stroke="#3A2A18" stroke-width="2"/>`; });
    return frame(30 + 8 * C + 8, 8 + 5 * C + 28, out, 256);
  }

  // ---------- codes: how each sign sounds ----------
  const BRAILLE = { L: [1, 2, 3], O: [1, 3, 5], U: [1, 3, 6], I: [2, 4], S: [2, 3, 4], H: [1, 2, 5], E: [1, 5], N: [1, 3, 4, 5], T: [2, 3, 4, 5], M: [1, 3, 4], V: [1, 2, 3, 6], K: [1, 3], A: [1] };
  // Ogham: number of strokes, and where they sit on the edge line
  const OGHAM = { M: [1, 'slant'], A: [1, 'notch'], Q: [5, 'up'], I: [5, 'notch'], C: [4, 'up'], N: [5, 'down'], E: [4, 'notch'], G: [2, 'slant'], T: [3, 'up'], S: [4, 'down'], O: [2, 'notch'] };
  const DNA = { bear: [[12, 6], [24, 3], [32, 9], [48, 4], [60, 4], [70, 10], [86, 3]], deer: [[12, 3], [20, 9], [36, 4], [48, 9], [64, 3], [74, 4], [84, 6]], cattle: [[14, 9], [30, 3], [40, 3], [50, 10], [68, 6], [82, 8]],
    sheep: [[12, 4], [22, 4], [34, 10], [52, 3], [62, 9], [80, 3], [87, 3]], goat: [[12, 4], [22, 4], [34, 4], [46, 9], [62, 9], [80, 8]], wolf: [[12, 6], [24, 9], [40, 3], [48, 4], [60, 10], [78, 3], [86, 3]],
    horse: [[14, 3], [24, 10], [42, 9], [58, 3], [68, 3], [78, 10]], boar: [[12, 9], [28, 9], [44, 3], [54, 3], [64, 9], [84, 5]] };
  const ADINKRA = {
    star: '<path d="M50 8 L58 34 L82 18 L68 42 L94 50 L68 58 L82 82 L58 66 L50 92 L42 66 L18 82 L32 58 L6 50 L32 42 L18 18 L42 34 Z" fill="INK"/><circle cx="50" cy="50" r="8" fill="#F6EEDB"/>',
    drums: '<path d="M10 14 H46 L34 50 L46 86 H10 L22 50 Z M54 14 H90 L78 50 L90 86 H54 L66 50 Z" fill="INK"/><path d="M18 24 L38 24 M18 76 L38 76 M62 24 L82 24 M62 76 L82 76" stroke="#F6EEDB" stroke-width="4"/>',
    fern: '<path d="M50 94 V12" stroke="INK" stroke-width="6" stroke-linecap="round"/><path d="M50 80 Q28 78 20 62 M50 80 Q72 78 80 62 M50 62 Q30 60 23 45 M50 62 Q70 60 77 45 M50 44 Q34 42 29 29 M50 44 Q66 42 71 29 M50 27 Q41 25 38 15 M50 27 Q59 25 62 15" stroke="INK" stroke-width="7" fill="none" stroke-linecap="round"/>',
    heart: '<path d="M50 90 C10 58 8 36 20 24 C32 12 46 20 50 32 C54 20 68 12 80 24 C92 36 90 58 50 90 Z" fill="INK"/>',
    horns: '<path d="M46 50 Q46 14 26 14 Q10 16 12 30 Q16 40 26 34 M54 50 Q54 14 74 14 Q90 16 88 30 Q84 40 74 34 M46 50 Q46 86 26 86 Q10 84 12 70 Q16 60 26 66 M54 50 Q54 86 74 86 Q90 84 88 70 Q84 60 74 66 M30 50 H70" stroke="INK" stroke-width="8" fill="none" stroke-linecap="round"/>',
    bird: '', altar: '' };
  const same = o => Object.fromEntries(o.split(' ').map(k => [k, { say: k }]));
  const SIGNS = {
    egypt: { M17: { say: 'I', tag: 'reed leaf' }, Y5: { say: 'MN', tag: 'game board' }, N35: { say: 'N', tag: 'water' }, X1: { say: 'T', tag: 'bread loaf' }, G43: { say: 'U', tag: 'quail chick' }, S34: { say: 'ANKH', tag: 'the sign of life' },
      G1: { say: 'A', tag: 'vulture' }, G17: { say: 'M', tag: 'owl' }, D21: { say: 'R', tag: 'mouth' }, Q3: { say: 'P', tag: 'stool' }, I9: { say: 'F', tag: 'horned viper' }, S29: { say: 'S', tag: 'folded cloth' }, E23: { say: 'L', tag: 'lion' }, N29: { say: 'Q', tag: 'hill' } },
    phoen: { A: { say: 'A', tag: 'ox (aleph)' }, H2: { say: 'H' }, R: { say: 'R', tag: 'head (resh)' }, M: { say: 'M', tag: 'water (mem)' }, B: { say: 'B' }, D: { say: 'D' }, N: { say: 'N' }, T: { say: 'T' }, O: { say: 'O', tag: 'eye' }, L: { say: 'L' }, S: { say: 'SH', tag: 'tooth' }, G: { say: 'G' } },
    elder: Object.assign(same('H A R F U K B L T M N G O I'), { J: { say: 'J', tag: 'like the Y in yes' } }),
    younger: same('H A R L T U K N S B M I F'),
    cher: same('TSA LA GI TSU LE HI SA NV TA A GE GO QUA WA TLV LI'),
    hangul: { 'ㅎ': { say: 'H' }, 'ㅜ': { say: 'U' }, 'ㄴ': { say: 'N', tag: 'the tongue' }, 'ㅁ': { say: 'M', tag: 'the mouth' }, 'ㅣ': { say: 'I' }, 'ㅇ': { say: 'NG', tag: 'the throat' }, 'ㅗ': { say: 'O' }, 'ㅏ': { say: 'A' }, 'ㄱ': { say: 'G' }, 'ㄷ': { say: 'D' }, 'ㅂ': { say: 'B' }, 'ㅅ': { say: 'S', tag: 'a tooth' } },
    braille: same('L O U I S H E N T M V K A'), ogham: same('M A Q I C N E G T S O'),
    dna: { bear: { say: 'Brown bear' }, deer: { say: 'Roe deer' }, cattle: { say: 'Cattle' }, sheep: { say: 'Sheep' }, goat: { say: 'Goat' }, wolf: { say: 'Wolf' }, horse: { say: 'Horse' }, boar: { say: 'Wild boar' } },
    adinkra: { star: { say: 'Star', tag: 'nsoromma: child of the sky' }, drums: { say: 'Double drums', tag: 'dono ntoasuo' }, fern: { say: 'Fern', tag: 'aya: free and not afraid' }, heart: { say: 'Heart', tag: 'akoma' }, horns: { say: 'Ram’s horns', tag: 'dweninmmen: strength' },
      bird: { say: 'Bird looking back', tag: 'sankofa: turn back and fetch it' }, altar: { say: 'Altar', tag: 'Nyame dua: an altar to the Sky God' } } };

  const W = 'https://en.wikipedia.org/wiki/';
  // ---------- the 20 cases ----------
  const cases = [
    { id: 'ctut', wid: 'tut', civ: 'egypt', obj: 'mask', name: 'Mask of Tutankhamun', place: 'Valley of the Kings, Egypt', lat: 25.74, lon: 32.60, year: -1323, when: 'c. 1323 BCE',
      tease: 'A shining face with blue stripes stares out of a crate. Somebody has rubbed off the label!',
      find: { theme: 'tomb', title: 'Search the royal tomb', clues: ['Guardian statues', 'A stone sarcophagus', 'Nested coffins'], note: 'Howard Carter found the tomb in 1922. His team reached the mask in 1925.',
        real: { say: 'It weighs over 10 kg (22 pounds), and a spell is carved on the back and shoulders.', why: 'Heavy gold and a carved spell: this is the king’s own mask.' },
        fake: { say: 'It is as light as a lunchbox, and gold comes off on your thumb.', why: 'That is gold paint. The real mask is made of gold and weighs over 10 kg.' } },
      date: 'Wine jars in the tomb are marked with the years of the king’s rule, and lists of kings do the rest.',
      read: { type: 'signs', sys: 'egypt', host: 'karim', seq: ['M17', 'Y5', 'N35', 'X1', 'G43', 'X1', 'S34'], n: { sieve: 3, trowel: 6, brush: 7 }, cards: { sieve: 6, trowel: 8, brush: 11 }, more: ['G1', 'D21', 'Q3', 'G17', 'N29', 'S29', 'I9', 'E23'],
        ask: 'The king’s name is written in picture signs.', done: 'I-MN-N, T-U-T, ANKH! Scribes put the god Amun first to honor him. We say the parts in another order: Tut-ankh-Amun, “the living image of Amun”.' },
      trace: 'A dry desert valley where kings were buried, across the Nile from the city of Luxor.',
      label: { name: ['Mask of Tutankhamun', 'Mask of Ramesses the Great', 'Coffin of Cleopatra'], place: ['Valley of the Kings, Egypt', 'Giza, Egypt', 'Alexandria, Egypt'], fact: ['It covered his mummy, in a tomb with 5,398 objects.', 'It was found inside the Great Pyramid.', 'It was found in the sand by a camel.'] },
      hints: { read: { look: 'Each sign is a small picture. Find the card with the same picture.', show: 'Example: wavy water sounds like N. So every time you see the wavy line, you read N.' }, trace: { look: 'Kai’s clue names a river and a city.', show: 'The Nile runs north through Egypt, in the northeast corner of Africa. Luxor is in the south of Egypt.' } },
      sources: [W + 'Mask_of_Tutankhamun', W + 'Tutankhamun', 'https://www.artyfactory.com/egyptian_art/egyptian_hieroglyphs/pectoral.html', 'https://www.irishtimes.com/news/scientists-get-to-the-bottom-of-king-tut-s-wine-stash-1.433916'] },

    { id: 'jelling', civ: 'norse', obj: 'runestone', name: 'King Harald’s rune stone', place: 'Jelling, Denmark', lat: 55.76, lon: 9.42, year: 965, when: 'c. 965 CE',
      tease: 'A photo shows a boulder with a lion, a snake and rows of scratchy letters. Who wrote on it?',
      find: { theme: 'soil', title: 'Dig beside the old church', clues: ['Logs from a burial mound', 'A smaller rune stone', 'Flakes of old paint'],
        real: { say: 'A snake wraps around a lion on one side, and tiny specks of old paint are left in the grooves.', why: 'The real stone was painted in bright colors, and specks of the paint survived.' },
        fake: { say: 'It sounds hollow when you knock, and the runes spell WIFI.', why: 'Real stone is not hollow, and nobody in King Harald’s time had wifi. Bluetooth is another story!' } },
      date: 'Tree rings show that logs in the burial mound next to the stone were cut in the winter of 958 to 959. The stone went up a few years later.',
      read: { type: 'signs', sys: 'younger', host: 'karim', seq: ['H', 'A', 'R', 'A', 'L', 'T', 'R'], n: { sieve: 3, trowel: 5, brush: 7 }, cards: { sieve: 6, trowel: 8, brush: 11 }, more: ['N', 'U', 'K', 'M', 'B', 'S', 'I', 'F'],
        ask: 'The first word on the stone is a Viking king’s name, in runes.', done: 'H-A-R-A-L-T-R: Haraltr! That is King Harald Bluetooth. Bluetooth on your iPad is named after him, and its sign is built from runes. One of them is the H you just read.' },
      trace: 'A small town in Denmark, the country just north of Germany.',
      label: { name: ['King Harald’s rune stone', 'Roman milestone', 'Stone chair of a chief'], place: ['Jelling, Denmark', 'Oslo, Norway', 'Reykjavik, Iceland'], fact: ['King Harald Bluetooth raised it to honor his parents.', 'It marks the spot where Vikings landed in America.', 'It lists the rules of a Viking board game.'] },
      hints: { read: { look: 'Look at where the short lines branch off the tall line.', show: 'Example: the T rune looks like an arrow pointing up. The L rune has just one arm. Match every branch before you choose.' }, trace: { look: 'Kai’s clue names a country and its neighbor.', show: 'Germany is in the middle of Europe. Go up from there to a bit of land that points north.' } },
      card: { material: 'Stone, once painted in bright colors', size: null, sizeSay: '', usedBy: 'King Harald Bluetooth of Denmark', usedFor: 'Honoring his parents, and saying that he won all of Denmark', kind: 'Writing', rarity: 3, museum: 'Still in Jelling, inside a glass case' },
      sources: [W + 'Jelling_stones', 'https://lex.dk/Nordh%C3%B8jen_i_Jelling', 'https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-viking-age/the-monuments-at-jelling/jelling-and-the-new-faith/', W + 'Bluetooth'] },

    { id: 'otzi', civ: 'copperage', obj: 'axe', name: 'Ötzi the Iceman’s copper axe', place: 'Ötztal Alps, Italy', lat: 46.78, lon: 10.84, year: -3250, when: 'c. 3250 BCE',
      road: { min: -4000, ticks: [-4000, -3000, -2000, -1000, 1, 1000, 2000] },
      tease: 'A small axe came in, still tied together, packed in snow. Whose was it?',
      find: { theme: 'ice', title: 'Search the melting ice', clues: ['A birch bark basket', 'A quiver of arrows', 'A grass cloak'], note: 'Two hikers found the Iceman in 1991, about 3,210 metres up in the mountains.',
        real: { say: 'The blade is almost pure copper. Birch tar and leather straps hold it in a yew wood handle.', why: 'Copper, tar and leather: people made tools like this before bronze and iron.' },
        fake: { say: 'The blade is shiny steel, held on with two screws.', why: 'Steel blades and screws came thousands of years after the Iceman.' } },
      date: 'The wooden handle was tested three times with carbon dating.',
      read: { type: 'signs', sys: 'dna', host: 'aile', seq: ['bear', 'deer', 'cattle', 'sheep', 'goat'], names: ['the hat', 'the arrow quiver', 'the shoelaces', 'the loincloth', 'the leggings'], n: { sieve: 3, trowel: 4, brush: 5 }, cards: { sieve: 4, trowel: 6, brush: 8 }, more: ['goat', 'wolf', 'horse', 'boar', 'sheep'],
        ask: 'Scientists read the DNA in the Iceman’s clothes to learn which animals they came from.', done: 'Cracked it! He had a brown bear hat, a roe deer quiver, cattle leather shoelaces, a sheepskin loincloth and goat leather leggings. (The stripes are drawn for this game. The animals are what the scientists found.)' },
      trace: 'High in the snowy Alps, right by the border of Italy and Austria.',
      label: { name: ['Ötzi the Iceman’s copper axe', 'Viking battle axe', 'Stone axe of a mammoth hunter'], place: ['Ötztal Alps, Italy', 'Mount Olympus, Greece', 'Mont Blanc, France'], fact: ['Its copper came from Tuscany, far to the south of the Alps.', 'Its blade was made from a meteorite.', 'It was a toy for a child.'] },
      hints: { read: { look: 'Compare the thick and thin stripes, starting from the left.', show: 'Example: if a sample starts thick, thin, thick, cross out every card that starts another way. Then check the next stripe.' }, trace: { look: 'Kai’s clue names mountains and two countries.', show: 'Italy is shaped like a boot. The Alps run across the top of the boot.' } },
      card: { material: 'Copper blade, yew wood handle, birch tar and leather', size: 60, sizeSay: 'Handle 60 cm long, blade 9.5 cm', usedBy: 'Ötzi the Iceman, who was about 45', usedFor: 'Chopping. He also carried a bow, a knife and a fire kit.', kind: 'Tools', rarity: 3, museum: 'South Tyrol Museum of Archaeology, Bolzano, Italy' },
      sources: [W + '%C3%96tzi', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5497943'] },

    { id: 'phoenix', civ: 'cherokee', obj: 'newspaper', name: 'Cherokee Phoenix, first issue', place: 'New Echota, Georgia', lat: 34.54, lon: -84.91, year: 1828, when: '1828 CE',
      tease: 'An old newspaper has English on one side of the page and curly mystery letters on the other.',
      find: { theme: 'soil', title: 'Dig the old print shop', clues: ['Metal letters for printing', 'A brick from the shop', 'An ink bottle'], note: 'In 1954 diggers at New Echota found many of the metal letters that printed this newspaper.',
        real: { say: 'It is printed in two languages, English and Cherokee.', why: 'The real paper used both languages from its very first issue.' },
        fake: { say: 'It is in English and Cherokee, and there is a web address at the bottom.', why: 'The web was invented more than 150 years later.' } },
      date: 'The day, month and year are printed on the front page. Our copy has a coffee stain on them, so here is the sum.',
      read: { type: 'signs', sys: 'cher', host: 'rose', seq: ['TSA', 'LA', 'GI', 'TSU', 'LE', 'HI', 'SA', 'NV', 'HI'], n: { sieve: 3, trowel: 5, brush: 9 }, cards: { sieve: 6, trowel: 8, brush: 11 }, more: ['TA', 'WA', 'LI', 'A', 'GE', 'GO', 'TLV', 'QUA'],
        ask: 'This is the name of the newspaper in Cherokee. Each sign is a whole syllable.', done: 'TSA-LA-GI means Cherokee, and TSU-LE-HI-SA-NV-HI is the phoenix, the bird that rises again. Sequoyah made these signs. By 1825, most Cherokee people could read and write them, and people still write with them today.' },
      trace: 'The capital of the Cherokee Nation in the 1820s, in the hills of north Georgia. It is the closest pin to home.',
      label: { name: ['Cherokee Phoenix, first issue', 'Letter from George Washington', 'Declaration of Independence'], place: ['New Echota, Georgia', 'Boston, Massachusetts', 'Santa Fe, New Mexico'], fact: ['It was the first Native American newspaper in the United States.', 'It was the first newspaper ever printed.', 'It was written in a code that nobody can read.'] },
      hints: { read: { look: 'Some signs look like our letters, but they have other sounds. Match the shape, not the letter you know.', show: 'Example: the sign that looks like a W sounds like LA.' }, trace: { look: 'Kai’s clue says how far it is.', show: 'Find the blue You dot. Georgia is a little way south of Ohio.' } },
      card: { material: 'Ink on paper', size: null, sizeSay: '', usedBy: 'Cherokee readers, and English readers too. Elias Boudinot was the editor.', usedFor: 'Sharing news and laws of the Cherokee Nation', kind: 'Writing', rarity: 2, museum: 'Libraries in the United States' },
      sources: [W + 'Cherokee_Phoenix', W + 'Cherokee_syllabary', W + 'New_Echota'] },

    { id: 'rhind', civ: 'egypt', obj: 'scroll', name: 'Rhind Math Papyrus', place: 'Luxor, Egypt', lat: 25.73, lon: 32.61, year: -1550, when: 'c. 1550 BCE',
      tease: 'A long brown scroll fell open. It has houses, cats, mice and a lot of sums on it.',
      find: { theme: 'sand', title: 'Sift the sand by the temple', clues: ['A reed pen', 'A cake of ink', 'Broken pottery'], note: 'Alexander Henry Rhind bought most of the scroll in Luxor in 1858.',
        real: { say: 'It is a long roll of papyrus. A piece from the middle is missing.', why: 'An 18 cm piece from the middle of the real scroll is missing.' },
        fake: { say: 'It is written on lined paper with three holes down the side.', why: 'That is school notebook paper. Egyptian scribes wrote on papyrus, made from a river plant.' } },
      date: 'The scribe, Ahmose, wrote down the date himself: year 33 of King Apophis.',
      read: { type: 'pic', host: 'itzel', key: [[() => sign('egypt', 'M12', 44), '1,000 (lotus)'], [() => sign('egypt', 'V1', 44), '100 (coil of rope)'], [() => sign('egypt', 'V20', 44), '10 (heel bone)'], [() => sign('egypt', 'Z1', 44), '1 (stroke)']],
        lvl: { sieve: { q: 'Seven houses each have seven cats. How many cats did the scribe write?', art: () => egypt(49), ans: '49', opts: ['49', '94', '13', '409'] },
          trowel: { q: 'Each of the 49 cats ate seven mice. How many mice did the scribe write?', art: () => egypt(343), ans: '343', opts: ['343', '433', '334', '3,043'] },
          brush: { q: 'Each of the 343 mice would eat seven ears of grain. What number did the scribe write?', art: () => egypt(2301), ans: '2,301', opts: ['2,301', '2,401', '2,031', '231'], done: 'Yes, he wrote 2,301. But 7 × 343 is 2,401. You just caught a mistake that is over 3,500 years old!' } },
        note: 'These are picture numbers. Ahmose used a faster handwriting for the same numbers.' },
      trace: 'Near the city of Luxor, beside the Nile in the south of Egypt.',
      label: { name: ['Rhind Math Papyrus', 'Map of the Nile', 'Diary of a pyramid builder'], place: ['Luxor, Egypt', 'Alexandria, Egypt', 'Babylon, Iraq'], fact: ['One puzzle has 7 houses, 49 cats and 343 mice.', 'It is a list of every king of Egypt.', 'It is a cookbook for the king’s cooks.'] },
      hints: { read: { look: 'Sort the signs first. Count each kind, starting with the biggest.', show: 'Example: 2 coils, 3 heel bones and 4 strokes make 200 + 30 + 4 = 234.' }, trace: { look: 'Kai’s clue names a river and a country.', show: 'Egypt is in the northeast corner of Africa. The south of Egypt is farther from the Mediterranean Sea.' } },
      card: { material: 'Ink on papyrus', size: 495, sizeSay: 'Two long pieces, about 5 m together, 32 cm tall', usedBy: 'The scribe Ahmose', usedFor: 'Solving math problems', kind: 'Counting', rarity: 3, museum: 'British Museum, London' },
      sources: [W + 'Rhind_Mathematical_Papyrus'] },

    { id: 'ogham', civ: 'irish', obj: 'oghamstone', name: 'Ogham stone', place: 'Dunloe, Ireland', lat: 52.06, lon: -9.63, year: 475, when: 'c. 400–550 CE',
      tease: 'A tall stone has little cuts all along one edge. Did somebody sharpen a sword on it?',
      find: { theme: 'cave', title: 'Crawl into the Cave of Dunloe', clues: ['A dry stone wall', 'Another carved stone', 'Damp dirt'], note: 'In 1838 workers found seven of these stones. They were holding up the roof of an underground passage.',
        real: { say: 'The cuts run up one edge of the stone, and you read them from the bottom to the top.', why: 'Ogham was carved along an edge and read upward, like climbing a ladder.' },
        fake: { say: 'The cuts are painted on, and they wash off with water.', why: 'Ogham was carved into the stone. That is how it lasted about 1,500 years outdoors.' } },
      date: 'Experts studied the very old kind of Irish that is carved on it.',
      read: { type: 'signs', sys: 'ogham', host: 'karim', seq: ['M', 'A', 'Q', 'I'], n: { sieve: 3, trowel: 4, brush: 4 }, cards: { sieve: 5, trowel: 8, brush: 11 }, more: ['C', 'E', 'N', 'G', 'O', 'T', 'S'],
        ask: 'Turn the stone on its side and one word shows up again and again.', done: 'M-A-Q-I: maqi means “son of”. The word lived on. It is the Mac in names like MacDonald!' },
      trace: 'The far southwest of Ireland, close to the Atlantic Ocean.',
      label: { name: ['Ogham stone', 'Viking rune stone', 'Sharpening stone'], place: ['Dunloe, Ireland', 'Loch Ness, Scotland', 'Stonehenge, England'], fact: ['Somebody later used it to hold up the roof of an underground passage.', 'It was a doorstep for a Viking hall.', 'It is a calendar with one cut for each day.'] },
      hints: { read: { look: 'Count the strokes. Then check if they go up, go down, cross on a slant, or are short notches.', show: 'Example: three strokes going up are T. Three strokes going down would be another letter.' }, trace: { look: 'Kai’s clue names a country and an ocean.', show: 'Ireland is the smaller island to the left of Great Britain, on the edge of Europe.' } },
      card: { material: 'Stone', size: 205, sizeSay: 'About 2 m long', usedBy: 'People of early Ireland', usedFor: 'Marking a grave with a name', kind: 'Writing', rarity: 2, museum: 'Standing outdoors at Dunloe, County Kerry' },
      sources: [W + 'Dunloe_Ogham_Stones', 'https://www.ucl.ac.uk/archaeology/cisp/database/stone/coolm_1.html', W + 'Ogham', 'https://en.wiktionary.org/wiki/mac'] },

    { id: 'peanutkhipu', civ: 'inca', obj: 'foodkhipu', name: 'Storehouse khipu', place: 'Inkawasi, Peru', lat: -12.97, lon: -76.15, year: 1515, when: 'c. 1515 CE',
      tease: 'Here is a bundle of knotted cords with something crunchy stuck in it. Is that a peanut?',
      find: { theme: 'soil', title: 'Dig the storehouse floor', clues: ['Peanuts', 'Chili peppers', 'Black beans'], note: 'Diggers found 29 khipus in one Inca storehouse here. Most were lying under food.',
        real: { say: 'Many cords hang from one main cord, with the knots in neat rows.', why: 'The rows matter: they show hundreds, tens and ones.' },
        fake: { say: 'The cords are shiny plastic, and the ends have been melted.', why: 'Inca cords were spun from cotton or wool. Plastic is modern.' } },
      date: 'It lay under food that was left in the storehouse a few years before Spanish ships came to Peru.',
      read: { type: 'pic', host: 'itzel', lvl: {
        sieve: { q: 'Read the number on this cord. It showed up on khipus found under peanuts.', art: () => khipu(47), ans: '47', opts: ['47', '74', '11', '407'] },
        trowel: { q: 'Read the number on this cord. It showed up on khipus found under peanuts.', art: () => khipu(208), ans: '208', opts: ['208', '28', '280', '10'] },
        brush: { q: 'A keeper counted 655 and had to set aside the number on this cord. How much was left?', art: () => khipu(208), ans: '447', opts: ['447', '453', '457', '863'], done: 'Yes! 655 − 208 = 447. The 208 is real. Experts think it was a fixed amount set aside, like a tax.' } } },
      trace: 'A valley near the coast of Peru, on the Pacific side of the Andes Mountains.',
      label: { name: ['Storehouse khipu', 'Piece of a rope bridge', 'Fringe from a queen’s dress'], place: ['Inkawasi, Peru', 'Machu Picchu, Peru', 'Quito, Ecuador'], fact: ['It was found with the food it counted, like peanuts and chili peppers.', 'It was hidden in a chest of Inca gold.', 'It was a name tag for a llama.'] },
      hints: { read: { look: 'Count the knots one row at a time. An empty row is a zero.', show: 'Example: 3 knots on top, none in the middle and 5 at the bottom make 305, not 35.' }, trace: { look: 'Kai’s clue names a country, an ocean and mountains.', show: 'Peru is on the left side of South America, just below where the coast sticks out the most.' } },
      card: { material: 'Knotted cords', size: null, sizeSay: '', usedBy: 'Inca khipu keepers', usedFor: 'Counting the food in a storehouse', kind: 'Counting', rarity: 2, museum: 'Peru' },
      sources: ['https://www.sciencenews.org/article/khipus-knotted-cords-incas-taxes', 'https://archaeology.org/issues/online/collection/trenches-peru-inkawasi-khipus'] },

    { id: 'clewis', wid: 'lewis', civ: 'norse', obj: 'chess', name: 'Lewis chessmen', place: 'Isle of Lewis, Scotland', lat: 58.18, lon: -7.03, year: 1175, when: 'c. 1150–1200 CE',
      tease: 'A tiny grumpy queen with her hand on her cheek is sitting in the lost-and-found box.',
      find: { theme: 'sand', title: 'Sift the beach', clues: ['Game counters', 'A belt buckle', 'Sand from the dunes'], note: 'They turned up in 1831. Nobody is sure of the exact spot.',
        real: { say: 'It is carved from walrus tusk, and it is smaller than your hand.', why: 'Most of the pieces are walrus ivory, and the tallest is about 10 cm.' },
        fake: { say: 'It has a seam down its side and a green felt pad under its feet.', why: 'A seam means it was made in a mold. The real ones were carved by hand.' } },
      date: 'Experts studied the shapes of the pieces and the patterns carved on the thrones.',
      read: { type: 'pic', host: 'kai', note: 'Chess players write a square as its letter, then its number.', lvl: {
        sieve: { q: 'A rook stands on the board. Which square is it on?', art: () => board([['d', 4, 'rook']]), ans: 'd4', opts: ['d4', 'c4', 'd5', 'e3'] },
        trowel: { q: 'The knight goes up two squares and then right one square. Where does it land?', art: () => board([['b', 1, 'knight']]), ans: 'c3', opts: ['c3', 'a3', 'd2', 'c2'] },
        brush: { q: 'The knight makes two moves: up two and left one, then up two and right one. Where does it land?', art: () => board([['g', 1, 'knight']]), ans: 'g5', opts: ['g5', 'f3', 'h4', 'e5'] } } },
      trace: 'An island off the northwest coast of Scotland.',
      trace2: { q: 'Now find where the chessmen were probably made.', place: 'Trondheim, Norway', lat: 63.43, lon: 10.40, clue: 'Many experts think carvers made them in a city on the coast of Norway.', line: 'They were probably made in Trondheim, Norway, and crossed the sea to Lewis.' },
      label: { name: ['Lewis chessmen', 'Roman game counters', 'Dolls of a Viking princess'], place: ['Isle of Lewis, Scotland', 'Isle of Man', 'Shetland, Scotland'], fact: ['Some of the rooks are warriors biting their shields.', 'The pawns are carved like little dragons.', 'They were made from whale bones found on the beach.'] },
      hints: { read: { look: 'Letters go along the bottom. Numbers go up the side.', show: 'Example: a piece above the letter f, in row 2, is on f2. Put your finger on the letter and slide up.' }, trace: { look: 'Kai’s clue names a country and a side of it.', show: 'Scotland is the top part of Great Britain. Look for a pin just off its left side.' } },
      sources: [W + 'Lewis_chessmen', 'https://www.britishmuseum.org/collection/object/H_1831-1101-84'] },

    { id: 'colosseum', civ: 'rome', obj: 'arch', name: 'Numbered gate of the Colosseum', place: 'Rome, Italy', lat: 41.89, lon: 12.49, year: 80, when: '80 CE',
      tease: 'A photo of a huge stone arch has letters carved over it. Or are they numbers?',
      find: { theme: 'wall', title: 'Check the great curved wall', clues: ['A numbered pottery ticket', 'A hole from an iron clamp', 'A stair with a number'], note: 'The Colosseum had 80 gates at street level. The numbers from 23 to 54 can still be seen.',
        real: { say: 'The number is cut deep into the stone above the arch.', why: 'The builders carved a number over each public gate.' },
        fake: { say: 'The number is cut into the stone, and it says 54.', why: 'Romans did not write 5 and 4 like we do. They used letters: L, X, V and I.' } },
      date: 'Special coins were made to celebrate the opening games.',
      read: { type: 'pic', host: 'karim', key: [[null, 'L is 50'], [null, 'X is 10'], [null, 'V is 5'], [null, 'I is 1']], lvl: {
        sieve: { q: 'Your ticket says to use this gate. Which gate is it?', art: { roman: 'XXIII' }, ans: '23', opts: ['23', '13', '32', '203'] },
        trowel: { q: 'Your ticket says to use this gate. Which gate is it?', art: { roman: 'XXXVIII' }, ans: '38', opts: ['38', '33', '43', '28'] },
        brush: { q: 'This is the last number you can still see. Which gate is it?', art: { roman: 'LIIII' }, ans: '54', opts: ['54', '49', '64', '104'], done: 'Yes, 54! Most of us learn LIV for 54. The Roman carvers wrote LIIII, and that was fine too.' } } },
      trace: 'The capital of the Roman Empire, halfway down the boot of Italy.',
      label: { name: ['Numbered gate of the Colosseum', 'Roman milestone', 'Door of a Roman bank'], place: ['Rome, Italy', 'Pompeii, Italy', 'Athens, Greece'], fact: ['Gate numbers helped huge crowds find their seats.', 'The number tells how old the arch was.', 'The number was the price of a seat.'] },
      hints: { read: { look: 'Start with the biggest letter and add as you go.', show: 'Example: XXVII is 10 + 10 + 5 + 1 + 1 = 27.' }, trace: { look: 'Kai’s clue names a country shaped like a boot.', show: 'Italy sticks out into the Mediterranean Sea from the south of Europe.' } },
      card: { material: 'Travertine, a pale stone', size: null, sizeSay: 'The whole Colosseum is 189 m long and 48 m high', usedBy: 'Crowds of about 50,000 to 80,000 people', usedFor: 'Finding the right way in', kind: 'Buildings', rarity: 3, museum: 'Still standing in Rome' },
      sources: [W + 'Colosseum'] },

    { id: 'ahiram', civ: 'phoenicia', obj: 'coffin', name: 'Coffin of King Ahiram', place: 'Byblos, Lebanon', lat: 34.12, lon: 35.65, year: -1000, when: 'c. 1000 BCE',
      tease: 'A big stone box has a warning written around its lid. Better read it before you touch it!',
      find: { theme: 'tomb', title: 'Climb down the tomb shaft', clues: ['A broken jar', 'Loose limestone', 'Writing on the shaft wall'], note: 'In 1923 part of a cliff slid down, and royal tombs came into view. This one was 10 metres deep.',
        real: { say: 'The writing runs around the lid from right to left. It warns people not to disturb the coffin.', why: 'Phoenician is read from right to left, and the real coffin does carry a warning.' },
        fake: { say: 'The writing runs from left to right, with every A, E, I, O and U in place.', why: 'Phoenician runs from right to left, and it has no letters for most vowels.' } },
      date: 'Experts compared the shapes of the letters with other old writing. They still argue about the exact age.',
      read: { type: 'signs', sys: 'phoen', host: 'karim', rtl: true, seq: ['A', 'H2', 'R', 'M'], n: { sieve: 3, trowel: 4, brush: 4 }, cards: { sieve: 5, trowel: 8, brush: 12 }, more: ['N', 'D', 'B', 'L', 'T', 'S', 'O', 'G'],
        ask: 'Find the king’s name. Start on the right and read toward the left!', done: 'A-H-R-M: King Ahiram! Phoenicians left out most vowels, so readers had to fill them in. Tip the first letter onto its legs and you can see our A.' },
      trace: 'A very old port city in Lebanon, at the east end of the Mediterranean Sea.',
      label: { name: ['Coffin of King Ahiram', 'Coffin of a pharaoh', 'Stone bathtub from a palace'], place: ['Byblos, Lebanon', 'Petra, Jordan', 'Carthage, Tunisia'], fact: ['It has the oldest known writing in the full Phoenician alphabet, a parent of ours.', 'It is covered in Egyptian picture writing.', 'Nobody has ever been able to read it.'] },
      hints: { read: { look: 'Start at the right end. Then find the card with the same shape.', show: 'Example: a sign shaped like a wiggly line with a tail comes from a picture of water. Its name was mem, so it sounds like M.' }, trace: { look: 'Kai’s clue names a sea, and which end of it.', show: 'The Mediterranean Sea lies between Europe and Africa. Its east end touches the Middle East.' } },
      card: { material: 'Limestone', size: null, sizeSay: '', usedBy: 'King Ahiram of Byblos', usedFor: 'Burying a king', kind: 'Burial', rarity: 3, museum: 'National Museum of Beirut, Lebanon' },
      sources: [W + 'Ahiram_sarcophagus', W + 'Phoenician_alphabet'] },

    { id: 'liye', civ: 'qin', obj: 'slip', name: 'Times table from a well', place: 'Liye, China', lat: 28.78, lon: 109.27, year: -215, when: 'c. 221–206 BCE',
      tease: 'A muddy strip of wood has tiny brush marks on it. It looks like somebody’s homework.',
      find: { theme: 'well', title: 'Empty the old well', clues: ['Wet mud', 'Blank bamboo slips', 'A slip with a letter on it'], note: 'In 2002 diggers found more than 36,000 slips in one old well, 17 metres deep.',
        real: { say: 'It is a thin strip of old wood, with brush writing on both sides.', why: 'The real times table is a wooden slip with writing on both sides.' },
        fake: { say: 'It is a craft stick, and the numbers are in pencil: 9 × 9 = 81.', why: 'People in China then wrote with a brush and ink, and with Chinese numbers.' } },
      date: 'Other slips in the well tell the date. They come from the Qin dynasty, the time of China’s First Emperor.',
      read: { type: 'pic', host: 'itzel', key: Array.from({ length: 10 }, (_, i) => [() => sign('cjk', String(i + 1), 36), String(i + 1)]), lvl: {
        sieve: { q: 'This is the answer to two eights. What number is it?', art: () => row([['cjk', '10'], ['cjk', '6']], 100), ans: '16', opts: ['16', '6', '106', '26'] },
        trowel: { q: 'This is the answer to nine nines. What number is it?', art: () => row([['cjk', '8'], ['cjk', '10'], ['cjk', '1']], 100), ans: '81', opts: ['81', '18', '19', '91'] },
        brush: { q: 'The slip gives two numbers to multiply, but the answer has washed off. What was it?', art: () => row([['cjk', '8', 30], ['cjk', '9']], 100), ans: '72', opts: ['72', '89', '17', '81'], done: 'Yes! Eight nines are 72. You filled in a line of a 2,200-year-old times table.' } },
        note: 'The numbers are shown the way they are written today.' },
      trace: 'A river town in the hills of Hunan, in the south of China.',
      label: { name: ['Times table from a well', 'Fortune-teller’s stick', 'Emperor’s shopping list'], place: ['Liye, China', 'Beijing, China', 'Seoul, Korea'], fact: ['It is one of the oldest times tables ever found, with nine nines are eighty-one.', 'It is a page from a story about dragons.', 'It is a ticket to the Great Wall.'] },
      hints: { read: { look: 'Use the key. A number before ten tells you how many tens.', show: 'Example: three, ten, five means 3 tens and 5. That is 35.' }, trace: { look: 'Kai’s clue names a country and which part of it.', show: 'China is a big country in East Asia. Look for a pin in its lower half.' } },
      card: { material: 'Wood, with brush and ink', size: null, sizeSay: '', usedBy: 'Office workers of the Qin dynasty', usedFor: 'Working out land and taxes', kind: 'Counting', rarity: 2, museum: 'Qin Dynasty Bamboo Slips Museum, Liye' },
      sources: ['https://en.people.cn/n3/2024/0501/c90000-20163922.html', 'https://www.chinadaily.com.cn/a/201908/20/WS5d5b3b6da310cf3e35566a9f.html', W + 'Liye_Qin_Slips'] },

    { id: 'braille', civ: 'france', obj: 'braillebook', name: 'Louis Braille’s book of dots', place: 'Paris, France', lat: 48.85, lon: 2.32, year: 1829, when: '1829 CE',
      tease: 'This book looks nearly blank. Turn off the lamp and try it with your fingers!',
      find: { theme: 'shelf', title: 'Search the school library', clues: ['A leather awl', 'A writing frame', 'A stack of thick paper'], note: 'Louis Braille went to a school for blind students in Paris, and later taught there.',
        real: { say: 'The marks stand up from the page. You can read them in the dark.', why: 'The book was made for fingers, so everything on it is raised.' },
        fake: { say: 'The dots are printed in smooth black ink.', why: 'Fingers cannot feel flat ink. Real braille stands up from the page.' } },
      date: 'The year is printed on the title page.',
      read: { type: 'signs', sys: 'braille', host: 'amina', seq: ['L', 'O', 'U', 'I', 'S'], n: { sieve: 3, trowel: 5, brush: 5 }, cards: { sieve: 6, trowel: 8, brush: 12 }, more: ['V', 'N', 'T', 'K', 'M', 'H', 'E'],
        ask: 'Read the first name of the person who made this code. The big dots are the ones you can feel.', done: 'L-O-U-I-S: Louis! Louis Braille was about 15 when he worked out this code. Look for braille on elevator buttons. It is the same code today.' },
      trace: 'The capital of France, on the Seine River.',
      label: { name: ['Louis Braille’s book of dots', 'Morse code notebook', 'Knitting pattern book'], place: ['Paris, France', 'London, England', 'Vienna, Austria'], fact: ['Louis Braille got the idea from a code called night writing.', 'It was made for ships to send signals.', 'A machine chose the patterns of dots.'] },
      hints: { read: { look: 'Count the big dots, then look at where the gaps are.', show: 'Example: one dot in the top left corner is A. Add a dot below it and it turns into B.' }, trace: { look: 'Kai’s clue names a country in Europe.', show: 'France is in western Europe, between Spain and Germany.' } },
      card: { material: 'Thick paper with raised marks', size: null, sizeSay: '', usedBy: 'Blind students and readers', usedFor: 'Reading and writing words and music by touch', kind: 'Writing', rarity: 2, museum: 'Libraries and museums' },
      sources: [W + 'Louis_Braille', W + 'Braille'] },

    { id: 'ishango', civ: 'ishango', obj: 'tallybone', name: 'Ishango bone', place: 'Ishango, DR Congo', lat: -0.13, lon: 29.60, year: -18000, when: 'c. 18,000 BCE',
      road: { min: -20000, ticks: [-20000, -15000, -10000, -5000, 1, 2000], step: 100, tol: { sieve: 2000, trowel: 1500, brush: 1000 }, hop: 5000 },
      tease: 'A little brown bone is covered in scratches. A dog chewed it, right? Nefertiti says no.',
      find: { theme: 'soil', title: 'Dig the lake shore', clues: ['Fish bones', 'A bone harpoon', 'Stone tools'], note: 'A Belgian scientist, Jean de Heinzelin, found it in 1950.',
        real: { say: 'The notches come in groups, in three rows. A sharp bit of quartz sits in one end.', why: 'Those are the groups people have puzzled over since 1950.' },
        fake: { say: 'The notches are all one centimetre apart, with numbers from 1 to 10.', why: 'That is a ruler! Centimetres are only a bit over 200 years old.' } },
      date: 'Scientists used carbon dating at the site. Old volcanoes nearby make that tricky, so they still argue about the exact age.',
      read: { type: 'pic', host: 'itzel', lvl: {
        sieve: { q: 'Count the notches in this group from the bone.', art: () => tally([11]), ans: '11', opts: ['11', '9', '10', '13'] },
        trowel: { q: 'Here are two groups from one row. How many notches in all?', art: () => tally([11, 13]), ans: '24', opts: ['24', '22', '23', '26'] },
        brush: { q: 'Here is a whole row: four groups. How many notches in all?', art: () => tally([11, 13, 17, 19]), ans: '60', opts: ['60', '58', '50', '62'], done: 'Yes, 60! The groups are 11, 13, 17 and 19. Those are all the prime numbers between 10 and 20. It may be luck. Nobody knows.' } } },
      trace: 'Beside a lake in the middle of Africa, almost on the equator.',
      label: { name: ['Ishango bone', 'Bone flute', 'Dinosaur tooth'], place: ['Ishango, DR Congo', 'Cape Town, South Africa', 'Cairo, Egypt'], fact: ['Its notches come in groups, like 11, 13, 17 and 19, and nobody knows for sure why.', 'It is a ruler marked in centimetres.', 'The notches are bite marks from a crocodile.'] },
      hints: { read: { look: 'Count slowly, one notch at a time. Touch each one.', show: 'Example: to add groups fast, make tens. 12 and 18 make 30, because 2 and 8 make 10.' }, trace: { look: 'Kai’s clue names a continent and a line around the Earth.', show: 'The equator runs around the middle of the Earth. On our map it crosses Africa where the land gets narrow.' } },
      card: { material: 'Bone, with a piece of quartz in one end', size: 10, sizeSay: 'About 10 cm, the size of a short pencil', usedBy: 'People who fished and hunted by the lake', usedFor: 'Maybe counting, maybe a moon calendar. Nobody is sure.', kind: 'Counting', rarity: 3, museum: 'Royal Belgian Institute of Natural Sciences, Brussels' },
      sources: [W + 'Ishango_bone', 'https://arxiv.org/pdf/1204.1019', 'https://dlab.epfl.ch/wikispeedia/wpcd/wp/i/Ishango_bone.htm'] },

    { id: 'dresden', civ: 'maya', obj: 'codex', name: 'Dresden Codex', place: 'Chichén Itzá, Mexico', lat: 20.68, lon: -88.57, year: 1250, when: 'c. 1200–1345 CE',
      tease: 'A book folds out like an accordion, and it keeps on going. It is full of bars and dots.',
      find: { theme: 'shelf', title: 'Search the royal library', clues: ['A bill from 1739', 'A library stamp', 'Water stains'], note: 'A librarian bought it in Vienna in 1739 and took it to Dresden, in Germany.',
        real: { say: 'It is one long strip of fig bark paper, folded back and forth.', why: 'Maya scribes folded their books like that. This one opens to 3.7 metres.' },
        fake: { say: 'It has a hard cover, a spine and page numbers 1, 2, 3.', why: 'That is how books were made in Europe. Maya books fold, and Maya numbers use bars and dots.' } },
      date: 'Experts compared its writing and its calendar pages. They think it is a copy of an older book.',
      read: { type: 'pic', host: 'itzel', note: 'All of these numbers are in the book’s table of the planet Venus.', lvl: {
        sieve: { q: 'Venus hides near the Sun for this many days. Read the Maya number.', art: { fn: 'maya', v: 8 }, ans: '8', opts: ['8', '4', '13', '6'] },
        trowel: { q: 'Venus goes behind the Sun for this many days. The top floor counts twenties.', art: { fn: 'maya', v: 90 }, ans: '90', opts: ['90', '14', '50', '86'] },
        brush: { q: 'Venus is the morning star for this many days. The top floor counts twenties.', art: { fn: 'maya', v: 236 }, ans: '236', opts: ['236', '27', '126', '231'] } } },
      trace: 'Maya scribes probably made it near Chichén Itzá, on the big square bit of Mexico that sticks out into the sea.',
      trace2: { q: 'Now find where the book is kept today.', place: 'Dresden, Germany', lat: 51.05, lon: 13.74, clue: 'It is in a library in the east of Germany.', line: 'It went from Mexico to Dresden, Germany, where it is still kept.' },
      label: { name: ['Dresden Codex', 'Aztec cookbook', 'Diary of a Spanish captain'], place: ['Chichén Itzá, Mexico', 'Copán, Honduras', 'Cusco, Peru'], fact: ['Its tables follow the planet Venus across the sky.', 'It teaches the rules of a ball game.', 'It was made on a printing press.'] },
      hints: { read: { look: 'Count the bars and dots on each floor. Then multiply the top floor by 20.', show: 'Example: 2 dots upstairs and a bar downstairs make 2 × 20 + 5 = 45.' }, trace: { look: 'Kai’s clue names a country and a shape on the map.', show: 'Mexico is just south of the United States. Look for a square of land that points up into the Gulf.' } },
      card: { material: 'Fig bark paper, painted', size: 370, sizeSay: '3.7 m long when it is open, with 78 pages', usedBy: 'Maya scribes who studied the sky', usedFor: 'Following Venus and the calendar', kind: 'Science', rarity: 3, museum: 'Saxon State Library, Dresden, Germany' },
      sources: [W + 'Dresden_Codex', 'https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/maya-numeration-computation-and-calendrical-astronomy'] },

    { id: 'comb', civ: 'irondk', obj: 'comb', name: 'Vimose comb', place: 'Funen, Denmark', lat: 55.40, lon: 10.25, year: 160, when: 'c. 160 CE',
      tease: 'A small comb came out of a muddy bag. There is a word scratched on it. Whose hair did it comb?',
      find: { theme: 'bog', title: 'Feel around in the bog', clues: ['A wood plane', 'A belt buckle', 'Dark, wet peat'], note: 'It came out of the Vimose bog in 1865.',
        real: { say: 'It is carved from antler, and the letters are scratched by hand.', why: 'The real comb is antler, and it lasted over 1,800 years.' },
        fake: { say: 'It is plastic, and there is a price sticker on the back.', why: 'Plastic is only about 100 years old.' } },
      date: 'Diggers studied the layers of the bog. The comb lay in one with things from the same time.',
      read: { type: 'signs', sys: 'elder', host: 'karim', seq: ['H', 'A', 'R', 'J', 'A'], n: { sieve: 3, trowel: 5, brush: 5 }, cards: { sieve: 6, trowel: 9, brush: 13 }, more: ['F', 'N', 'U', 'L', 'B', 'T', 'M', 'K', 'O', 'G', 'I'],
        ask: 'These runes are much older than the Vikings. Spell out the word.', done: 'H-A-R-J-A: harja! It may be the owner’s name. It could also mean “warrior”, or just “comb”. Experts are still not sure.' },
      trace: 'A wet bog on an island in the middle of Denmark.',
      label: { name: ['Vimose comb', 'Tool for combing sheep', 'Harp of a Viking poet'], place: ['Funen, Denmark', 'Stockholm, Sweden', 'Hamburg, Germany'], fact: ['It has some of the oldest runes ever found.', 'The runes tell a story about Thor.', 'It belonged to King Harald Bluetooth.'] },
      hints: { read: { look: 'Look at the straight lines. How many tall ones are there, and which way do the short ones lean?', show: 'Example: the F rune has two arms that point up. The A rune looks almost the same, but its arms point down.' }, trace: { look: 'Kai’s clue names a country made of land and islands.', show: 'Denmark is just north of Germany.' } },
      card: { material: 'Antler', size: null, sizeSay: '', usedBy: 'Maybe somebody named Harja', usedFor: 'Combing hair', kind: 'Tools', rarity: 3, museum: 'National Museum of Denmark, Copenhagen' },
      sources: [W + 'Vimose_inscriptions', 'https://www.worldhistory.org/image/8938/vimose-comb', 'https://jasminhiggs.substack.com/p/prayers-and-advertisements-runic', 'https://www.smithsonianmag.com/smart-news/archaeologists-find-denmarks-oldest-written-word-on-a-2000-year-old-knife-180983650/'] },

    { id: 'gwalior', civ: 'gwalior', obj: 'zero', name: 'The Gwalior zero', place: 'Gwalior, India', lat: 26.23, lon: 78.17, year: 876, when: '876 CE',
      tease: 'A rubbing of an old stone wall has one tiny circle marked in red. Why would anyone care about a circle?',
      find: { theme: 'wall', title: 'Check the temple in the rock', clues: ['A carved doorway', 'Dried flowers', 'Chisel marks'], note: 'The whole temple is cut out of one rock, inside Gwalior Fort.',
        real: { say: 'The stone says a garden must give 50 garlands of flowers every day.', why: 'That is what it says! The 0 in 50 and in 270 is the famous part.' },
        fake: { say: 'The date carved on the stone is “876 CE”.', why: 'The carver used an Indian calendar. In that calendar the year was 933, not 876.' } },
      date: 'The stone says it is the year 933. Its Indian calendar runs 57 years ahead of ours.',
      read: { type: 'pic', host: 'itzel', key: Array.from({ length: 10 }, (_, i) => [() => sign('deva', String(i), 36), String(i)]), lvl: {
        sieve: { q: 'How many garlands of flowers did the garden have to give each day?', art: () => digits(50), ans: '50', opts: ['50', '5', '40', '500'] },
        trowel: { q: 'How long was the garden, in hastas? (One hasta is about 1.5 feet.)', art: () => digits(270), ans: '270', opts: ['270', '27', '207', '720'] },
        brush: { q: 'This is how wide the garden was, in hastas. It was 270 long. How much longer is it than it is wide?', art: () => digits(187), ans: '83', opts: ['83', '93', '117', '87'], done: 'Yes! 270 − 187 = 83. You read the numbers and did the math.' } },
        note: 'The numbers are shown the way they are written in Hindi today. The carved ones look a little different.' },
      trace: 'A hilltop fort in the north of India, south of Delhi.',
      label: { name: ['The Gwalior zero', 'Stone chessboard', 'Sundial of a king'], place: ['Gwalior, India', 'Mumbai, India', 'Kathmandu, Nepal'], fact: ['It has a small round zero, just like ours, from over 1,100 years ago.', 'It is the first time anyone counted to ten.', 'It is a scoreboard from a horse race.'] },
      hints: { read: { look: 'Use the key and read one digit at a time, from left to right.', show: 'Example: a 3 and then a small circle is 30. The circle holds the empty place.' }, trace: { look: 'Kai’s clue names a country and a city.', show: 'India is the big triangle of land that points down into the Indian Ocean. Delhi is near the top.' } },
      card: { material: 'Carved rock', size: null, sizeSay: '', usedBy: 'A temple in Gwalior Fort', usedFor: 'Recording gifts to the temple, like a flower garden', kind: 'Counting', rarity: 3, museum: 'Still on the temple wall in Gwalior' },
      sources: [W + 'Chaturbhuj_Temple,_Gwalior'] },

    { id: 'adinkra', civ: 'asante', obj: 'cloth', name: 'Adinkra cloth', place: 'Kumasi, Ghana', lat: 6.69, lon: -1.62, year: 1817, when: '1817 CE',
      tease: 'A big cloth is stamped all over with little pictures. Every one has a name.',
      find: { theme: 'shelf', title: 'Open the museum drawers', clues: ['A stamp cut from a gourd', 'A pot of bark dye', 'Cotton thread'], note: 'Thomas Bowdich got it in Kumasi in 1817 and gave it to the British Museum in 1818.',
        real: { say: 'The stamps are a bit uneven, because somebody pressed each one by hand.', why: 'The patterns were printed by hand, with stamps carved from calabash gourds.' },
        fake: { say: 'Every star is exactly the same, and a tag says “machine wash cold”.', why: 'A machine printed that one, and washing machines came much later.' } },
      date: 'The museum’s records say when the collector visited Kumasi.',
      read: { type: 'signs', sys: 'adinkra', host: 'amina', words: true, seq: ['star', 'drums', 'fern', 'heart', 'horns'], n: { sieve: 3, trowel: 4, brush: 5 }, cards: { sieve: 5, trowel: 6, brush: 7 }, more: ['altar', 'bird', 'horns', 'heart'],
        ask: 'Each stamp is a symbol with a name. This time the cards have no pictures.', done: 'You can read adinkra! The stars and the double drums are on this very cloth. The other stamps are ones people use today. In Ghana, people still print and wear adinkra.' },
      trace: 'The Asante capital, in the forest of Ghana in West Africa.',
      trace2: { q: 'Now find where the cloth is kept today.', place: 'London, England', lat: 51.52, lon: -0.13, clue: 'It has been in a museum in the capital of England since 1818.', line: 'It went from Kumasi to London, and it is still in the British Museum.' },
      label: { name: ['Adinkra cloth', 'Kente cloth', 'Sail of a trading ship'], place: ['Kumasi, Ghana', 'Lagos, Nigeria', 'Timbuktu, Mali'], fact: ['It is the oldest adinkra cloth that still exists.', 'It was painted with one long brush stroke.', 'It was a map of the stars for sailors.'] },
      hints: { read: { look: 'Say what the stamp looks like in your own words. Then find a card that says the same.', show: 'Example: a bird with its head turned back is sankofa, “turn back and fetch it”.' }, trace: { look: 'Kai’s clue names a country and a part of Africa.', show: 'West Africa is the part that bulges out to the left. Ghana is on the south side of the bulge.' } },
      card: { material: 'Cotton, stamped with plant dye', size: 276, sizeSay: '276 by 202 cm, bigger than a king-size bed', usedBy: 'Asante people', usedFor: 'Wearing, with symbols that say something', kind: 'Art', rarity: 3, museum: 'British Museum, London' },
      sources: [W + 'Adinkra_symbols', 'https://britishartstudies.ac.uk/issues/28/adinkra-from-kumase-to-the-british-museum/'] },

    { id: 'plimpton', civ: 'mesopotamia', obj: 'numtablet', name: 'Plimpton 322, a number tablet', place: 'Larsa, Iraq', lat: 31.29, lon: 45.85, year: -1800, when: 'c. 1800 BCE',
      tease: 'A clay tablet has four columns of tiny wedges, as neat as a spreadsheet.',
      find: { theme: 'soil', title: 'Dig the scribe’s house', clues: ['A reed for writing', 'A lump of clay', 'A broken pot'], note: 'A dealer, Edgar Banks, sold it in about 1922. He said it came from Larsa.',
        real: { say: 'The wedges are pressed into the clay, in rows and columns.', why: 'Scribes pushed a cut reed into wet clay to make each wedge.' },
        fake: { say: 'The wedges are drawn on with a black marker.', why: 'Real cuneiform is pressed in, so you can feel it. Markers are modern.' } },
      date: 'Its handwriting matches tablets from Larsa that have dates on them.',
      read: { type: 'pic', host: 'karim', note: 'All of these numbers are really on the tablet.', lvl: {
        sieve: { q: 'Read this number from row 11. How much is it?', art: { fn: 'cunei', v: 45 }, ans: '45', opts: ['45', '54', '9', '40'] },
        trowel: { q: 'Read this number from row 11. The left group counts sixties.', art: { fn: 'cunei', v: 75 }, ans: '75', opts: ['75', '16', '25', '115'] },
        brush: { q: 'Read this number from row 1. The left group counts sixties.', art: { fn: 'cunei', v: 119 }, ans: '119', opts: ['119', '159', '60', '109'] } } },
      trace: 'An old city in the south of Iraq, near the Euphrates River.',
      label: { name: ['Plimpton 322, a number tablet', 'Clay letter to a king', 'Recipe for barley bread'], place: ['Larsa, Iraq', 'Nineveh, Iraq', 'Persepolis, Iran'], fact: ['Its numbers fit triangles with a square corner.', 'It is a list of sheep and goats.', 'It is a calendar with 365 boxes.'] },
      hints: { read: { look: 'Count the sideways corner wedges first. Then count the tall ones.', show: 'Example: 2 corner wedges and 3 tall ones make 23. If there is a group on the left with 1 tall wedge, add 60.' }, trace: { look: 'Kai’s clue names a country and a river.', show: 'Iraq is in the Middle East, at the top of the Persian Gulf.' } },
      card: { material: 'Clay', size: 13, sizeSay: 'About 13 cm wide and 9 cm tall', usedBy: 'A scribe who liked numbers', usedFor: 'Maybe setting math problems. Nobody is sure.', kind: 'Counting', rarity: 3, museum: 'Columbia University, New York' },
      sources: [W + 'Plimpton_322'] },

    { id: 'hangul', civ: 'joseon', obj: 'hangulbook', name: 'Book of the Korean alphabet', place: 'Seoul, Korea', lat: 37.58, lon: 126.98, year: 1446, when: '1446 CE',
      tease: 'A thin book explains brand-new letters. Its king wanted everybody to be able to read.',
      find: { theme: 'shelf', title: 'Search the family bookshelf', clues: ['An ink stone', 'A silk cord', 'A box of old letters'], note: 'A family in Andong kept this copy safe. It came to light in 1940.',
        real: { say: 'It says that the king made 28 new letters, and it explains their shapes.', why: 'King Sejong’s alphabet started with 28 letters. Today there are fewer.' },
        fake: { say: 'It explains the letters, and how to type them on a phone.', why: 'Nice try! There were no phones in 1446.' } },
      date: 'The book gives its own date, in the ninth month of the Korean calendar.',
      read: { type: 'signs', sys: 'hangul', host: 'hao', seq: ['ㅎ', 'ㅜ', 'ㄴ', 'ㅁ', 'ㅣ', 'ㄴ'], n: { sieve: 3, trowel: 6, brush: 6 }, cards: { sieve: 6, trowel: 8, brush: 12 }, more: ['ㅗ', 'ㄷ', 'ㅇ', 'ㅂ', 'ㅏ', 'ㄱ', 'ㅅ'],
        ask: 'These six letters make the first two blocks of the book’s title.', done: 'H-U-N, M-I-N: hun-min means teaching the people! Korean letters are stacked into blocks, one block for each syllable. Here are your two blocks:', doneArt: () => row([['hangul', '훈'], ['hangul', '민']], 110) },
      trace: 'The king’s city in Korea, on the land that sticks out between China and Japan.',
      label: { name: ['Book of the Korean alphabet', 'Samurai’s code book', 'Guide to growing tea'], place: ['Seoul, Korea', 'Kyoto, Japan', 'Beijing, China'], fact: ['Its letter M is shaped like a mouth, and its N like a tongue.', 'Its letters were copied from Egyptian pictures.', 'It took 1,000 years to finish.'] },
      hints: { read: { look: 'Look at the direction of each line. Is the short stick above the long line or below it?', show: 'Example: a long line with a stick going up is O. Flip it, and it is another letter.' }, trace: { look: 'Kai’s clue names two countries. You want the land in between.', show: 'Japan is the row of islands on the right side of Asia. Korea is just to the left of it.' } },
      card: { material: 'Printed on paper', size: 29.3, sizeSay: '29.3 by 20.1 cm, with 33 leaves', usedBy: 'King Sejong and his scholars', usedFor: 'Teaching a new alphabet', kind: 'Writing', rarity: 3, museum: 'Kansong Art Museum, Seoul' },
      sources: [W + 'Hunminjeongeum_Haerye', W + 'Hunminjeongeum', W + 'Origin_of_Hangul'] },

    { id: 'mendoza', civ: 'aztec', obj: 'mendoza', name: 'Codex Mendoza', place: 'Mexico City, Mexico', lat: 19.43, lon: -99.13, year: 1541, when: 'c. 1541 CE',
      tease: 'A painted book shows shields, feathers, cloaks and rubber balls. Is it a toy catalog?',
      find: { theme: 'sea', title: 'Search the captured ship', clues: ['A coil of rope', 'A wax seal', 'A captain’s chest'], note: 'A writer in 1625 said that French ships captured the fleet carrying this book to the king of Spain.',
        real: { say: 'Aztec pictures are painted by hand, with notes in Spanish beside them.', why: 'Aztec artists painted it, and the Spanish notes explain the pictures.' },
        fake: { say: 'The colors are made of tiny printed dots, like in a comic book.', why: 'Dots like that come from modern printing. This book was painted by hand.' } },
      date: 'It uses a title that Cortés got in 1529, and a later owner wrote 1553 inside. So it was made between those years.',
      read: { type: 'pic', host: 'itzel', key: [[() => azOne('bag'), '8,000 (bag)'], [() => azOne('feather'), '400 (feather)'], [() => azOne('flag'), '20 (flag)']], lvl: {
        sieve: { q: 'A town had to pay this many pots of sweet tree sap each year. How many?', art: () => aztec(0, 0, 5), ans: '100', opts: ['100', '5', '50', '2,000'] },
        trowel: { q: 'The same town paid this many fancy cloaks every six months. How many?', art: () => aztec(0, 4, 0), ans: '1,600', opts: ['1,600', '4', '80', '404'] },
        brush: { q: 'The bags count rubber balls and the flags count loads of cacao. How many is that all together?', art: () => aztec(2, 0, 10), ans: '16,200', opts: ['16,200', '8,200', '16,010', '12'], done: 'Yes! 16,000 rubber balls and 200 loads of cacao make 16,200. One town really had to pay that every year.' } },
        note: 'These amounts are real. They were paid by a place called Tochtepec.' },
      trace: 'A city built on a lake by the Aztecs. Today it is the capital of Mexico.',
      trace2: { q: 'Now find where the book ended up.', place: 'Oxford, England', lat: 51.75, lon: -1.25, clue: 'It has been in a university library in England since 1659.', line: 'It went from Mexico to France, and then to Oxford, England.' },
      label: { name: ['Codex Mendoza', 'Dresden Codex', 'Treasure map of a pirate'], place: ['Mexico City, Mexico', 'Havana, Cuba', 'Lima, Peru'], fact: ['It lists what towns paid the Aztec rulers, even rubber balls.', 'It lists every ship in the Spanish navy.', 'It is a guide to making chocolate.'] },
      hints: { read: { look: 'Use the key. Count one kind of sign at a time.', show: 'Example: 3 flags are 3 × 20 = 60. A feather and a flag are 400 + 20 = 420.' }, trace: { look: 'Kai’s clue names a country.', show: 'Mexico is just south of the United States. Its capital is in the middle, far from both coasts.' } },
      card: { material: 'Ink and paint on Spanish paper', size: 30.6, sizeSay: 'Pages about 20.6 by 30.6 cm, 71 of them', usedBy: 'Made by Aztec artists and scribes for the king of Spain', usedFor: 'Explaining Aztec history, payments and daily life', kind: 'Writing', rarity: 3, museum: 'Bodleian Library, Oxford, England' },
      sources: [W + 'Codex_Mendoza', 'https://uknowledge.uky.edu/world_mexico_codices/11', W + 'Matr%C3%ADcula_de_Tributos'] },
  ];

  // ---------- drawings for the museum cases (100 x 100) ----------
  const lines = (ys, x1, x2, c, w, dash) => ys.map(y => `<path d="M${x1} ${y} H${x2}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('');
  const art = {
    runestone: '<path d="M16 92 L20 40 Q32 8 56 12 Q84 20 84 56 L88 92 Z" fill="#8E8B84"/><path d="M26 84 Q24 44 40 26 Q58 14 72 34 Q82 56 78 84" fill="none" stroke="#B5402E" stroke-width="5"/><path d="M27 72 l6 -2 M27 60 l7 -1 M30 48 l6 2 M36 34 l5 5 M50 21 l1 7 M64 25 l-3 6 M74 42 l-6 3 M78 58 l-7 1 M79 72 l-7 -1" stroke="#F1E3C0" stroke-width="2.4"/><path d="M40 78 Q38 60 50 58 Q62 58 62 70 M44 78 v-8 M58 78 v-8 M50 58 Q44 48 52 44 Q60 46 56 54 M62 68 Q70 62 66 54" stroke="#3E3A34" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
    axe: '<path d="M30 94 Q34 56 42 22 L52 24 Q46 60 42 95 Z" fill="#9A6B3C"/><path d="M42 22 Q46 12 60 14 L62 28 L50 32 Z" fill="#8A5C30"/><path d="M56 12 L86 8 Q92 22 88 36 L58 30 Z" fill="#C4713A"/><path d="M84 9 Q90 22 86 35" stroke="#E8A56C" stroke-width="3" fill="none"/><path d="M52 14 l10 18 M58 12 l6 20 M48 20 l14 10" stroke="#4E3520" stroke-width="3"/>',
    newspaper: '<path d="M14 12 H82 V90 H14 Z" fill="#F0E6CC"/><path d="M82 18 L88 22 V94 H20 L14 90 H82 Z" fill="#CFC09A"/><path d="M22 24 H74" stroke="#2A241A" stroke-width="7"/><path d="M48 34 V84" stroke="#8A7A5A" stroke-width="1.4"/>' + lines([38, 45, 52, 59, 66, 73, 80], 21, 44, '#4A4030', 2, '6 2') + lines([38, 45, 52, 59, 66, 73, 80], 52, 75, '#7A3A2A', 2, '3 2'),
    scroll: '<rect x="20" y="20" width="62" height="60" fill="#DDBF85"/><path d="M20 14 h8 v72 h-8 q-7 -36 0 -72 Z M82 14 h-6 v72 h6 q7 -36 0 -72 Z" fill="#B98F4E"/>' + lines([32, 42, 52, 62, 72], 34, 70, '#3A2A18', 2.2, '5 3 2 3') + '<path d="M60 58 l12 0 l-12 -16 Z" fill="none" stroke="#A33B2A" stroke-width="2.4"/>',
    oghamstone: '<path d="M34 94 L30 40 Q34 10 50 6 Q64 12 66 40 L70 94 Z" fill="#87907F"/><path d="M50 6 Q56 40 54 94" stroke="#5B6455" stroke-width="3" fill="none"/>' + [[24, 0], [30, 0], [40, 1], [46, 1], [52, 1], [62, 0], [70, 1], [76, 1], [84, 0]].map(([y, s]) => s ? `<path d="M55 ${y} h9" stroke="#2F352B" stroke-width="2.8"/>` : `<path d="M44 ${y + 3} l18 -6" stroke="#2F352B" stroke-width="2.8"/>`).join(''),
    foodkhipu: '<path d="M8 20 Q50 10 92 20" stroke="#6E4726" stroke-width="5" fill="none" stroke-linecap="round"/>' + [18, 30, 42, 54, 66, 78].map((x, i) => `<path d="M${x} 18 Q${x + 2} 44 ${x} ${66 + (i % 2) * 6}" stroke="${['#E8DCC2', '#B98F5A'][i % 2]}" stroke-width="3.4" fill="none"/><circle cx="${x + 1}" cy="${34 + (i % 3) * 5}" r="3.2" fill="#6E4726"/><circle cx="${x + 1}" cy="${54 + (i % 2) * 5}" r="3.2" fill="#6E4726"/>`).join('') + '<path d="M20 86 q0 -9 9 -8 q5 2 8 0 q9 -1 9 8 q0 8 -9 7 q-4 -2 -8 0 q-9 1 -9 -7 Z" fill="#D9A760" stroke="#8A5E2A" stroke-width="1.6"/><path d="M58 80 Q74 76 84 92 Q64 96 58 80 Z" fill="#C0392B"/><path d="M58 80 q-4 -4 -7 -3" stroke="#4F7A3A" stroke-width="3" fill="none"/>',
    arch: '<rect x="12" y="10" width="76" height="82" fill="#D8C7A2"/><path d="M30 92 V54 Q30 34 50 34 Q70 34 70 54 V92 Z" fill="#4A3B2A"/><path d="M50 34 V26 M34 42 l-7 -6 M66 42 l7 -6 M30 56 h-9 M70 56 h9" stroke="#A8946A" stroke-width="2.4"/><path d="M12 28 H88 M12 74 H30 M70 74 H88" stroke="#A8946A" stroke-width="2"/><text x="50" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#5A4526" font-family="Georgia, serif">XXIII</text>',
    coffin: '<path d="M10 52 H90 V84 H10 Z" fill="#CDBB94"/><path d="M6 40 Q50 26 94 40 V52 H6 Z" fill="#E0D0AB"/><path d="M12 46 H88" stroke="#6E5530" stroke-width="3" stroke-dasharray="2 3 5 3"/>' + [22, 36, 50, 64, 78].map(x => `<circle cx="${x}" cy="62" r="3.4" fill="#8A6F42"/><path d="M${x} 65 V78 M${x - 5} 70 h10" stroke="#8A6F42" stroke-width="3"/>`).join('') + '<path d="M14 84 q4 10 10 4 M86 84 q-4 10 -10 4" stroke="#A8946A" stroke-width="4" fill="none"/>',
    slip: '<path d="M38 6 h24 v88 h-24 Z" fill="#A87A48"/><path d="M38 6 h24 v88 h-24 Z M44 6 V94 M56 6 V94" stroke="#7A5428" stroke-width="1.2" fill="none"/>' + [16, 28, 40, 52, 64, 76].map((y, i) => `<path d="M43 ${y} h14 ${i % 2 ? 'M50 ' + (y - 5) + ' v11' : 'M44 ' + (y + 5) + ' h12'}" stroke="#241A10" stroke-width="2.4" fill="none"/>`).join(''),
    braillebook: '<path d="M10 22 Q30 16 50 24 Q70 16 90 22 V84 Q70 78 50 86 Q30 78 10 84 Z" fill="#FBF6E8" stroke="#B8A57E" stroke-width="2"/><path d="M50 24 V86" stroke="#B8A57E" stroke-width="2"/>' + [[20, 34], [20, 40], [20, 46], [32, 34], [36, 40], [32, 46], [20, 58], [24, 70], [20, 70], [36, 58], [32, 64], [62, 34], [58, 40], [62, 46], [74, 40], [74, 46], [78, 34], [58, 58], [58, 64], [62, 58], [74, 58], [78, 64], [78, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#8A7A5A"/>`).join(''),
    tallybone: '<path d="M20 78 Q12 88 22 92 Q32 94 34 84 L78 26 Q86 16 78 10 Q70 8 66 16 Z" fill="#7A5B3C"/><path d="M78 10 l9 -5 l-3 11 Z" fill="#D9E2E8"/>' + [0, 1, 2, 3, 5, 6, 7, 9, 10, 11, 12].map(i => `<path d="M${28 + i * 3.5} ${76 - i * 4.6} l7 5" stroke="#F1E3C0" stroke-width="1.8"/>`).join(''),
    codex: [0, 1, 2, 3].map(i => `<path d="M${8 + i * 21} ${i % 2 ? 26 : 18} L${29 + i * 21} ${i % 2 ? 18 : 26} V${i % 2 ? 80 : 88} L${8 + i * 21} ${i % 2 ? 88 : 80} Z" fill="${i % 2 ? '#E2CFA0' : '#F1E4C2'}" stroke="#A8905E" stroke-width="1.4"/><circle cx="${15 + i * 21}" cy="36" r="2.4" fill="#A33B2A"/><circle cx="${22 + i * 21}" cy="36" r="2.4" fill="#A33B2A"/><path d="M${13 + i * 21} 44 h11 M${13 + i * 21} 50 h11" stroke="#2A241A" stroke-width="3"/><path d="M${13 + i * 21} 74 q6 -14 11 0 Z" fill="${i % 2 ? '#2E7D5B' : '#3E6E8C'}"/>`).join(''),
    comb: '<path d="M14 46 Q18 18 50 16 Q82 18 86 46 Z" fill="#8A6238"/><path d="M14 44 H86 V52 H14 Z" fill="#6E4B28"/>' + Array.from({ length: 15 }, (_, i) => `<path d="M${17 + i * 4.7} 52 V${i === 4 || i === 11 ? 66 : 82}" stroke="#8A6238" stroke-width="3" stroke-linecap="round"/>`).join('') + '<path d="M32 40 V26 M40 40 V26 M32 31 l8 4 M46 40 V26 l5 4 M46 31 l5 4 M57 40 V26 l5 4 l-5 3 l5 6 M68 40 V28 l5 4" stroke="#F1E3C0" stroke-width="1.9" fill="none"/>',
    zero: '<path d="M10 16 H90 V86 H10 Z" fill="#B59A78"/><path d="M10 16 H90 V86 H10 Z" fill="none" stroke="#8A7050" stroke-width="3"/>' + lines([28, 40, 72], 18, 82, '#6E5636', 2.6, '6 3 3 3') + '<path d="M30 50 q8 -4 8 4 q-2 6 -8 8 l9 2 M46 50 q-3 8 4 9 q6 -2 3 -8" stroke="#4A3820" stroke-width="3" fill="none"/><circle cx="64" cy="57" r="5" fill="none" stroke="#4A3820" stroke-width="3"/><circle cx="64" cy="57" r="11" fill="none" stroke="#A33B2A" stroke-width="2.4"/>',
    cloth: '<path d="M14 12 H86 V88 H14 Z" fill="#D8B48A"/><path d="M14 36 H86 M14 62 H86 M38 12 V88 M62 12 V88" stroke="#7A4E2A" stroke-width="2.4"/>' + [[26, 24], [74, 49], [50, 75]].map(([x, y]) => `<path d="M${x} ${y - 8} l2.4 5.6 5.6 -1.6 -3.4 4 3.4 4 -5.6 -1.6 -2.4 5.6 -2.4 -5.6 -5.6 1.6 3.4 -4 -3.4 -4 5.6 1.6 Z" fill="#3A2416"/>`).join('') + [[50, 24], [26, 49], [74, 75]].map(([x, y]) => `<path d="M${x - 8} ${y - 7} h7 l-2 7 2 7 h-7 l2 -7 Z M${x + 1} ${y - 7} h7 l-2 7 2 7 h-7 l2 -7 Z" fill="#3A2416"/>`).join('') + [[74, 24], [50, 49], [26, 75]].map(([x, y]) => `<path d="M${x} ${y - 8} l7 8 -7 8 -7 -8 Z" fill="#3A2416"/>`).join(''),
    numtablet: '<path d="M10 22 L18 18 H88 Q92 50 88 82 H16 L8 70 L14 58 L8 44 Z" fill="#C99A68"/><path d="M34 20 V80 M54 20 V80 M74 20 V80" stroke="#8E6238" stroke-width="1.6"/>' + [28, 38, 48, 58, 68].map(y => [20, 40, 60, 78].map(x => `<path d="M${x} ${y} h5 l-2.5 6 Z M${x + 7} ${y + 3} l4 -3 v6 Z" fill="#7A4F2A"/>`).join('')).join(''),
    hangulbook: '<path d="M20 10 H80 V92 H20 Z" fill="#E9D9A8"/><path d="M20 10 H30 V92 H20 Z" fill="#7A5A34"/><path d="M22 20 h6 M22 36 h6 M22 52 h6 M22 68 h6 M22 84 h6" stroke="#F1E3C0" stroke-width="2"/><rect x="38" y="16" width="18" height="70" fill="#FBF5E2" stroke="#8A7A5A"/><path d="M42 24 h10 M44 28 h6 M42 40 h10 v8 h-10 Z M43 56 v8 h9 M47 72 l-5 8 M47 72 l5 8" stroke="#2A241A" stroke-width="2.4" fill="none"/>' + lines([24, 34, 44, 54, 64, 74], 62, 74, '#8A7A5A', 2),
    mendoza: '<path d="M8 20 Q30 14 50 22 Q70 14 92 20 V86 Q70 80 50 88 Q30 80 8 86 Z" fill="#F4EAD0" stroke="#A8905E" stroke-width="1.6"/><path d="M50 22 V88" stroke="#A8905E" stroke-width="2"/><circle cx="28" cy="38" r="9" fill="#3C8A6E" stroke="#2A241A" stroke-width="1.6"/><circle cx="28" cy="38" r="4" fill="#E2B44A"/><path d="M16 56 h24 v16 h-24 Z" fill="#C0503A" stroke="#2A241A" stroke-width="1.6"/><path d="M16 61 h24 M16 67 h24" stroke="#F4EAD0" stroke-width="2"/><circle cx="64" cy="40" r="6" fill="#2A241A"/><circle cx="80" cy="40" r="6" fill="#2A241A"/><path d="M60 54 v20 M60 55 h10 v9 h-10 M78 76 q-7 -12 0 -24 q7 12 0 24" stroke="#2A241A" stroke-width="2" fill="none"/>',
  };
  const civs = { copperage: { name: 'Copper Age Alps', color: '#5E7FA0' }, cherokee: { name: 'Cherokee Nation', color: '#8A3F3F' }, irish: { name: 'Early Ireland', color: '#3F7F55' }, rome: { name: 'Ancient Rome', color: '#9C3B3B' },
    phoenicia: { name: 'Phoenicia', color: '#7A3F86' }, france: { name: 'France', color: '#3D4C9E' }, ishango: { name: 'Stone Age Africa', color: '#7A5B3C' }, irondk: { name: 'Iron Age Denmark', color: '#4E6E7E' },
    gwalior: { name: 'Medieval India', color: '#B8742A' }, asante: { name: 'Asante (Ghana)', color: '#8A6A12' }, joseon: { name: 'Joseon Korea', color: '#2F6F8F' } };
  window.CASE_DATA = { cases, art, civs, signs: SIGNS, sign };
})();
