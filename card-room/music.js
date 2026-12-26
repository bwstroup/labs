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
    // A copper dot on the root key.
    const black = [1, 3, 6, 8, 10].includes(root % 12);
    const cx = xOf[root] + (black ? BW : W) / 2, cy = black ? BH - 12 : H - 14;
    s += `<circle cx="${cx}" cy="${cy}" r="6" style="fill:var(--t-copper);stroke:var(--t-paper);stroke-width:1.5"/>`;
    return s + '</svg>';
  }

  // Wrong notes for "which notes?": other chords on the same root with as many notes.
  const HALF_DIM = ['R', 'm3', 'd5', 'm7'];
  function otherNotes(ti, rl, ra) {
    const own = TYPES[ti][3], same = [...TYPES.map(t => t[3]), HALF_DIM].filter(iv => iv !== own && iv.length === own.length);
    return same.map((_, i) => same[(i + ti) % same.length]).slice(0, 3).map(iv => iv.map(x => spell(rl, ra, x).name).join(' · '));
  }

  const chords = [];
  TYPES.forEach(([tid, sym, full, ivs], ti) => {
    ROOTS.forEach(([rname, rl, ra], ri) => {
      const notes = ivs.map(iv => spell(rl, ra, iv));
      const names = notes.map(n => n.name).join(' · ');
      const midis = notes.map(n => n.midi);
      const short = rname + sym, long = `${rname} ${full}`;
      const id = `${tid}-${rname.replace('♭', 'b').replace('♯', 's')}`;
      const rank = ti * 12 + ri;
      chords.push({
        id: 'play-' + id, rank: rank * 2,
        front: `Play <b>${short}</b> (${long}). Which notes?`,
        back: names, wrong: otherNotes(ti, rl, ra),
        backSvg: keyboard(midis, midis[0], `Keyboard with ${long} pressed`),
        why: `Root position, root marked with the copper dot. Built as ${ivs.join(' + ').replace('R + ', 'root + ')} above ${rname}.`,
        from: 'Piano chords · ' + full
      });
      chords.push({
        id: 'name-' + id, rank: rank * 2 + 1,
        front: 'Name this chord. The copper dot marks the root.',
        svg: keyboard(midis, midis[0], 'Keyboard with a chord pressed'),
        back: `${short}<br>${long}`, pool: 'chord',
        why: names,
        from: 'Piano chords · ' + full
      });
    });
  });
  chords.sort((a, b) => a.rank - b.rank);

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
  const addNotes = (clef, from, to) => {
    for (let d = from; d <= to; d++) {
      const L = LET[d % 7], oct = Math.floor(d / 7);
      const mid = L === 'C' && oct === 4 ? ' (middle C)' : '';
      staffCards.push({
        id: `${clef}-${L}${oct}`, front: `Which note is this? (${clef} clef)`,
        svg: staff(clef, d), back: `${L}<br>${L}${oct}${mid}`, pool: 'note',
        from: `Notes on the staff · ${clef} clef`, rank: Math.abs(d - (clef === 'treble' ? 34 : 22))
      });
    }
  };
  addNotes('treble', 28, 42); // C4 .. C6
  addNotes('bass', 16, 28);   // E2 .. C4
  staffCards.sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : 1));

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
    keyCards.push({ id: `sig-${slug}`, rank: i * 3, front: `Key signature of <b>${maj} major</b>?`, back: sigText(n), pool: 'sig', from: 'Key signatures', why: `Its relative minor, ${min} minor, shares it.` });
    keyCards.push({ id: `key-${slug}`, rank: i * 3 + 1, front: `Which major key has ${sigShort(n)}?`, back: `${maj} major`, pool: 'majorkey', from: 'Key signatures', why: sigText(n) });
    keyCards.push({ id: `rel-${slug}`, rank: i * 3 + 2, front: `Relative minor of <b>${maj} major</b>?`, back: `${min} minor`, pool: 'minorkey', from: 'Key signatures', why: 'Same key signature; its tonic is a minor third below the major tonic.' });
  });
  keyCards.sort((a, b) => a.rank - b.rank);

  const mk = (id, name, blurb, cards) => ({ id, tile: 'arts', name, blurb, sources: ['Worked out by the app'], generated: true, cards });
  G.push(
    mk('arts-chords', 'Piano chords', '108 chords: 9 common types in 12 keys. Play it from the name, or name it from the keyboard.', chords),
    mk('arts-staff', 'Notes on the staff', 'Read notes on the treble and bass staff, middle C outward.', staffCards),
    mk('arts-keys', 'Key signatures', 'Sharps and flats for all 15 major keys, and their relative minors.', keyCards)
  );
})();
