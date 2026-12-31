'use strict';
/* Card Room: music decks worked out by the app from music theory, so every
   chord, note and key signature is exact by construction:
   piano chords (keyboard pictures), notes on the staff, key signatures. */
(function () {
  const G = (window.FC_GEN = window.FC_GEN || []);
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const ACC = { '-2': '♭♭', '-1': '♭', '0': '', '1': '♯', '2': '♯♯' };

  // Roots in the order a pianist usually meets them (round the circle of fifths).
  const ROOTS = [['C', 0, 0], ['G', 4, 0], ['F', 3, 0], ['D', 1, 0], ['B♭', 6, -1], ['A', 5, 0],
    ['E♭', 2, -1], ['E', 2, 0], ['A♭', 5, -1], ['B', 6, 0], ['D♭', 1, -1], ['F♯', 3, 1]];
  // Intervals as [letter steps, semitones].
  const I = { R: [0, 0], M2: [1, 2], m3: [2, 3], M3: [2, 4], P4: [3, 5], d5: [4, 6], P5: [4, 7], A5: [4, 8], m7: [6, 10], M7: [6, 11] };
  const TYPES = [
    ['maj', '', 'major', ['R', 'M3', 'P5']],
    ['min', 'm', 'minor', ['R', 'm3', 'P5']],
    ['dom7', '7', 'dominant 7th', ['R', 'M3', 'P5', 'm7']],
    ['maj7', 'maj7', 'major 7th', ['R', 'M3', 'P5', 'M7']],
    ['min7', 'm7', 'minor 7th', ['R', 'm3', 'P5', 'm7']],
    ['dim', '°', 'diminished', ['R', 'm3', 'd5']],
    ['aug', '+', 'augmented', ['R', 'M3', 'A5']],
    ['sus2', 'sus2', 'suspended 2nd', ['R', 'M2', 'P5']],
    ['sus4', 'sus4', 'suspended 4th', ['R', 'P4', 'P5']]
  ];

  function spell(rootLetter, rootAcc, iv) {
    const [steps, semis] = I[iv];
    const rootPc = (NAT[rootLetter] + rootAcc + 12) % 12;
    const letter = (rootLetter + steps) % 7;
    let acc = ((rootPc + semis) - NAT[letter]) % 12;
    if (acc > 6) acc -= 12;
    if (acc < -6) acc += 12;
    return { name: LET[letter] + ACC[acc], midi: 60 + rootPc + semis };
  }

  /* Two-octave keyboard from C4 to B5. on: list of midi numbers; root: midi of the root. */
  function keyboard(on, root, label) {
    const W = 26, H = 120, BW = 16, BH = 74, whites = [], blacks = [];
    for (let m = 60; m < 84; m++) ([1, 3, 6, 8, 10].includes(m % 12) ? blacks : whites).push(m);
    const xOf = {};
    whites.forEach((m, i) => (xOf[m] = 2 + i * W));
    blacks.forEach(m => (xOf[m] = xOf[m - 1] + W - BW / 2));
    const lit = new Set(on);
    let s = `<svg class="kb" viewBox="0 0 ${whites.length * W + 4} ${H + 4}" role="img" aria-label="${label}">`;
    whites.forEach(m => {
      s += `<rect x="${xOf[m]}" y="2" width="${W}" height="${H}" style="fill:${lit.has(m) ? 'var(--t-patina)' : 'var(--kb-white)'};stroke:var(--kb-black);stroke-width:1"/>`;
    });
    blacks.forEach(m => {
      s += `<rect x="${xOf[m]}" y="2" width="${BW}" height="${BH}" style="fill:${lit.has(m) ? 'var(--t-patina)' : 'var(--kb-black)'};stroke:var(--kb-black);stroke-width:1"/>`;
    });
    if (root === null) return s + '</svg>';
    // A copper dot on the root key.
    const black = [1, 3, 6, 8, 10].includes(root % 12);
    const cx = xOf[root] + (black ? BW : W) / 2, cy = black ? BH - 12 : H - 14;
    s += `<circle cx="${cx}" cy="${cy}" r="6" style="fill:var(--t-copper);stroke:var(--t-paper);stroke-width:1.5"/>`;
    return s + '</svg>';
  }

  /* Three levels (Bryan, December 2026).
     1: see the keys, with a dot on the root, and name the chord. The 12 major chords.
     2: every other kind, and major and minor chords turned over. No dot.
     3: "Play G major": tap the keys, with a real piano alongside. Any of the 108. */
  const chords = [], pcs = ms => [...new Set(ms.map(m => m % 12))].sort((a, b) => a - b).join();
  const all = [];
  TYPES.forEach(([tid, sym, full, ivs], ti) => ROOTS.forEach(([rname, rl, ra], ri) => {
    const notes = ivs.map(iv => spell(rl, ra, iv));
    all.push({ tid, ti, ri, rname, full, notes, names: notes.map(n => n.name).join(' · '), midis: notes.map(n => n.midi), short: rname + sym, long: `${rname} ${full}`,
      slug: `${tid}-${rname.replace('♭', 'b').replace('♯', 's')}`, built: `Built as ${ivs.join(' + ').replace('R + ', 'root + ')} above ${rname}.` });
  }));
  all.forEach(x => (x.pcs = pcs(x.midis)));
  const label = x => `${x.short}<br>${x.long}`;
  // Wrong names for a chord: the same root as another kind, then chords that start on the lowest key shown.
  // A chord with the very same keys (C augmented is also E augmented) is never offered.
  function others(x, bass, seed) {
    const near = all.filter(y => y.pcs !== x.pcs && y.midis.length === x.midis.length);
    const list = [...near.filter(y => y.ri === x.ri), ...near.filter(y => y.midis[0] % 12 === bass % 12 && y.ri !== x.ri), ...near.filter(y => y.tid === x.tid)];
    const out = []; for (let i = 0; out.length < 3; i++) { const y = list[(seed * 5 + i * 3) % list.length] || list[i % list.length], alt = i > 40 ? list[i % list.length] : y; if (!out.some(z => z.pcs === alt.pcs)) out.push(alt); }
    return out.map(label);
  }
  const place = ms => { ms = ms.slice().sort((a, b) => a - b); return Math.max(...ms) > 83 ? ms.map(m => m - 12) : ms; };
  all.forEach((x, n) => {
    const from = 'Piano chords · ' + x.full;
    if (x.tid === 'maj') chords.push({ id: 'name-' + x.slug, lv: 1, rank: n, front: 'Name this chord. The copper dot marks the root.', svg: keyboard(x.midis, x.midis[0], 'Keyboard with a chord pressed'), sound: x.midis, back: label(x), pool: 'major', why: x.names, from });
    else chords.push({ id: 'name-' + x.slug, lv: 2, rank: x.ti * 100 + x.ri, front: 'Name this chord.', svg: keyboard(x.midis, null, 'Keyboard with a chord pressed'), sound: x.midis, back: label(x), wrong: others(x, x.midis[0], n), why: `${x.names}. ${x.built}`, from });
    if (x.ti < 2) [1, 2].forEach(k => {
      const ms = place(x.midis.map((m, i) => i < k ? m + 12 : m));
      chords.push({ id: `turn${k}-${x.slug}`, lv: 2, rank: x.ti * 100 + 50 * k + x.ri, front: 'Name this chord. It is turned over: the root is not at the bottom.', svg: keyboard(ms, null, 'Keyboard with a chord pressed'), sound: ms, back: label(x), wrong: others(x, ms[0], n + k),
        why: `${x.names}. ${k === 1 ? 'First' : 'Second'} inversion: ${x.notes[k].name} is at the bottom.`, from: from + ', turned over' });
    });
    chords.push({ id: 'play-' + x.slug, lv: 3, rank: n, front: `Play <b>${x.long}</b>`, sub: x.tid === 'maj' ? '' : x.short, play: x.midis, sound: x.midis, back: x.names, backSvg: keyboard(x.midis, x.midis[0], `Keyboard with ${x.long} pressed`), why: x.built, from });
  });
  chords.sort((a, b) => a.lv - b.lv || a.rank - b.rank);

  /* Notes on the staff: treble C4 to C6, bass E2 to C4 (naturals). */
  function staff(clef, d) {
    const bottomD = clef === 'treble' ? 30 : 18; // E4 or G2 on the bottom line
    const S = 6, bottomY = 104, x0 = 16, x1 = 204, nx = 126;
    const y = dd => bottomY - (dd - bottomD) * S;
    let s = `<svg class="staff" viewBox="0 0 220 150" role="img" aria-label="A note on the ${clef} staff">`;
    s += `<text x="${x0}" y="22" class="staff-label">${clef === 'treble' ? 'Treble clef' : 'Bass clef'}</text>`;
    for (let k = 0; k <= 8; k += 2) s += `<line x1="${x0}" x2="${x1}" y1="${y(bottomD + k)}" y2="${y(bottomD + k)}" style="stroke:var(--t-ink);stroke-width:1.2"/>`;
    const led = [];
    for (let k = bottomD - 2; k >= d; k -= 2) led.push(k);
    for (let k = bottomD + 10; k <= d; k += 2) led.push(k);
    led.forEach(k => (s += `<line x1="${nx - 16}" x2="${nx + 16}" y1="${y(k)}" y2="${y(k)}" style="stroke:var(--t-ink);stroke-width:1.2"/>`));
    s += `<ellipse cx="${nx}" cy="${y(d)}" rx="8.5" ry="6" transform="rotate(-20 ${nx} ${y(d)})" style="fill:none;stroke:var(--t-ink);stroke-width:2.6"/>`;
    return s + '</svg>';
  }
  const staffCards = [];
  const addNotes = (clef, from, to, lv) => {
    for (let d = from; d <= to; d++) {
      const L = LET[d % 7], oct = Math.floor(d / 7);
      const mid = L === 'C' && oct === 4 ? ' (middle C)' : '';
      staffCards.push({
        id: `${lv === 3 ? 'mix-' : ''}${clef}-${L}${oct}`, lv, front: `Which note is this? (${clef} clef)`,
        svg: staff(clef, d), back: `${L}<br>${L}${oct}${mid}`, pool: 'note',
        from: `Notes on the staff · ${clef} clef`, rank: Math.abs(d - (clef === 'treble' ? 34 : 22))
      });
    }
  };
  addNotes('treble', 28, 42, 1); // C4 .. C6
  addNotes('bass', 16, 28, 2);   // E2 .. C4
  addNotes('treble', 26, 44, 3); // both clefs mixed, with more ledger lines: A3 .. E6 and C2 .. E4
  addNotes('bass', 14, 30, 3);
  staffCards.sort((a, b) => a.lv - b.lv || a.rank - b.rank || (a.id < b.id ? -1 : 1));

  /* Every key on the piano: the whole keyboard, A0 to C8, with one key lit (asked for by Bryan, December 2026).
     Level 1 asks for the note, Level 2 for the note and its octave. */
  const isBlack = m => [1, 3, 6, 8, 10].includes(m % 12);
  const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const noteName = (m, oct) => { const o = oct ? Math.floor(m / 12) - 1 : ''; return isBlack(m) ? `${SHARP[m % 12]}${o} / ${FLAT[m % 12]}${o}` : SHARP[m % 12] + o; };
  function piano88(lit, from, to, cls) {
    const W = 14, H = 84, BW = 8.6, BH = 52, whites = [], xOf = {}; let keys = '', tops = '';
    for (let m = from; m <= to; m++) if (!isBlack(m)) { xOf[m] = 1 + whites.length * W; whites.push(m); }
    const fill = (m, c) => `fill:${m === lit ? 'var(--t-copper)' : c};stroke:var(--kb-black);stroke-width:.8`;
    whites.forEach(m => (keys += `<rect x="${xOf[m]}" y="14" width="${W}" height="${H}" style="${fill(m, 'var(--kb-white)')}"/>`));
    for (let m = from; m <= to; m++) if (isBlack(m)) { xOf[m] = (m === from ? 1 : xOf[m - 1] + W) - BW / 2; tops += `<rect x="${xOf[m]}" y="14" width="${BW}" height="${BH}" style="${fill(m, 'var(--kb-black)')}"/>`; }
    const cx = xOf[lit] + (isBlack(lit) ? BW : W) / 2;
    return `<svg class="${cls}" viewBox="0 0 ${whites.length * W + 2} 100" role="img" aria-label="${cls === 'kb88' ? 'A piano keyboard with one key lit' : 'The same key, closer'}">${keys}${tops}<path d="M${cx - 6} 1H${cx + 6}L${cx} 11Z" style="fill:var(--t-copper)"/></svg>`;
  }
  const whiteDown = m => isBlack(m) ? m - 1 : m, whiteUp = m => isBlack(m) ? m + 1 : m;
  const keyNames = [];
  for (let m = 21; m <= 108; m++) {
    // On a phone the keys are thin, so a closer view of the same spot is shown under the whole keyboard.
    const svg = piano88(m, 21, 108, 'kb88') + piano88(m, whiteDown(Math.max(21, m - 9)), whiteUp(Math.min(108, m + 9)), 'kbnear');
    const n = m - 20, spot = `${isBlack(m) ? 'Black' : 'White'} key. Number ${n} of 88, counting from the left.`;
    // Wrong names: keys close by. At Level 2: two notes, each in the same two octaves, so the letters alone settle nothing.
    const kin = d => m + d >= 21 && m + d <= 108 && isBlack(m + d) === isBlack(m);
    const shift = (list, k) => list.map((_, i) => list[(i + k) % list.length]);
    const near = [...new Set(shift([-5, -4, -3, -2, 2, 3, 4, 5, -7, 7, 1, -1, 8, -8, 10, -10].filter(kin), n % 5).map(d => m + d))].filter((x, i, a) => x % 12 !== m % 12 && a.findIndex(y => y % 12 === x % 12) === i);
    keyNames.push({ id: `note-${m}`, lv: 1, front: 'Which note is this key?', svg, sound: [m], back: noteName(m), wrong: near.slice(0, 3).map(x => noteName(x)), why: spot, from: 'Keys on the piano' });
    const ups = shift([12, -12], n % 2), at = x => x >= 21 && x <= 108;
    const [close, o] = near.flatMap(x => ups.map(u => [x, u])).find(([x, u]) => at(m + u) && at(x + u));
    keyNames.push({ id: `oct-${m}`, lv: 2, front: 'Which note, and which octave?', svg, sound: [m], back: noteName(m, 1), wrong: [m + o, close, close + o].map(x => noteName(x, 1)), why: `${spot} ${m === 60 ? 'This is middle C.' : `Middle C is C4, ${Math.abs(m - 60)} key${Math.abs(m - 60) === 1 ? '' : 's'} to the ${m > 60 ? 'left' : 'right'}.`}`, hint: 'Middle C is C4. Each octave number starts at a C, and the lowest C on the piano is C1.', from: 'Keys on the piano' });
  }

  /* Key signatures: 15 major keys and their relative minors. */
  const SHARPS = ['F♯', 'C♯', 'G♯', 'D♯', 'A♯', 'E♯', 'B♯'], FLATS = ['B♭', 'E♭', 'A♭', 'D♭', 'G♭', 'C♭', 'F♭'];
  const KEYS = [['C', 0, 'A'], ['G', 1, 'E'], ['F', -1, 'D'], ['D', 2, 'B'], ['B♭', -2, 'G'], ['A', 3, 'F♯'], ['E♭', -3, 'C'],
    ['E', 4, 'C♯'], ['A♭', -4, 'F'], ['B', 5, 'G♯'], ['D♭', -5, 'B♭'], ['F♯', 6, 'D♯'], ['G♭', -6, 'E♭'], ['C♯', 7, 'A♯'], ['C♭', -7, 'A♭']];
  const sigText = n => n === 0 ? 'No sharps or flats' :
    n > 0 ? `${n} sharp${n > 1 ? 's' : ''}: ${SHARPS.slice(0, n).join(' ')}` : `${-n} flat${n < -1 ? 's' : ''}: ${FLATS.slice(0, -n).join(' ')}`;
  const sigShort = n => n === 0 ? 'no sharps or flats' : n > 0 ? `${n} sharp${n > 1 ? 's' : ''}` : `${-n} flat${n < -1 ? 's' : ''}`;
  const keyCards = [];
  KEYS.forEach(([maj, n, min], i) => {
    const slug = maj.replace('♭', 'b').replace('♯', 's');
    keyCards.push({ id: `sig-${slug}`, lv: Math.abs(n) > 3 ? 2 : 1, rank: i * 3, front: `Key signature of <b>${maj} major</b>?`, back: sigText(n), pool: 'sig', from: 'Key signatures', why: `Its relative minor, ${min} minor, shares it.` });
    keyCards.push({ id: `key-${slug}`, lv: Math.abs(n) > 3 ? 2 : 1, rank: i * 3 + 1, front: `Which major key has ${sigShort(n)}?`, back: `${maj} major`, pool: 'majorkey', from: 'Key signatures', why: sigText(n) });
    keyCards.push({ id: `min-${slug}`, lv: 3, rank: i * 3 + 2.5, front: `Key signature of <b>${min} minor</b>?`, back: sigText(n), pool: 'sig', from: 'Key signatures', why: `It shares the signature of ${maj} major, its relative major.` });
    keyCards.push({ id: `rel-${slug}`, lv: 3, rank: i * 3 + 2, front: `Relative minor of <b>${maj} major</b>?`, back: `${min} minor`, pool: 'minorkey', from: 'Key signatures', why: 'Same key signature; its tonic is a minor third below the major tonic.' });
  });
  keyCards.sort((a, b) => a.rank - b.rank);

  const mk = (id, name, blurb, cards, levels) => ({ id, levels, tile: 'arts', name, blurb, sources: ['Worked out by the app'], generated: true, cards });
  G.push(
    mk('arts-chords', 'Piano chords', 'See the chord on the keyboard and name it. At Level 3 you play it instead.', chords, ['The 12 major chords, with a dot on the root', 'Every other kind, and chords turned over. No dot', 'Play it: 108 chords, on your piano and on the screen']),
    Object.assign(mk('arts-pianokeys', 'Keys on the piano', 'The whole keyboard with one key lit. Name the key, black or white.', keyNames, ['Name the note', 'Name the note and its octave']), { full: 'All 88' }),
    mk('arts-staff', 'Notes on the staff', 'See a note, name it.', staffCards, ['Treble clef', 'Bass clef', 'Both mixed, with more ledger lines']),
    mk('arts-keys', 'Key signatures', 'Sharps and flats for every major and minor key.', keyCards, ['Major keys with up to 3 sharps or flats', 'Major keys with 4 to 7', 'Minor keys'])
  );
})();
