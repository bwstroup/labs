'use strict';
/* Card Room: the periodic table deck. Symbols, places on the table and electron arrangements are
   worked out here from one list, so the picture, the question and the answer always agree. */
(function () {
  const LIST = ('H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminum,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,' +
    'K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,' +
    'Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,' +
    'Cs Cesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,' +
    'Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,' +
    'Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,' +
    'Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson')
    .split(',').map((x, i) => { const [sym, name] = x.split(' '); return { z: i + 1, sym, name }; });
  const ALSO = { Aluminum: ['Aluminium'], Sulfur: ['Sulphur'], Cesium: ['Caesium'], Tungsten: ['Wolfram'] };
  const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
  LIST.forEach(e => { // where it sits: column 1 to 18, row 1 to 7, and 8.5 or 9.5 for the two rows below
    const p = NOBLE.findIndex((n, i) => e.z > n && e.z <= NOBLE[i + 1]) + 1, k = e.z - NOBLE[p - 1], len = NOBLE[p] - NOBLE[p - 1];
    e.p = p; e.row = p;
    if (len === 32 && k >= 3 && k <= 17) { e.g = 0; e.col = k; e.row = p + 2.4; }
    else e.g = e.col = k <= 2 && !(p === 1 && k === 2) ? k : 18 - (len - k);
  });
  const at = z => LIST[z - 1], bySym = Object.fromEntries(LIST.map(e => [e.sym, e]));
  // Alphabetical neighbors make believable wrong answers: same first letter first, then close on the table.
  const gap = (a, b) => Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
  const uniq = a => [...new Set(a)];
  const alike = e => uniq([...LIST.filter(x => x !== e && x.name[0] === e.name[0]).sort((a, b) => gap(a, e) - gap(b, e)).slice(0, 3), ...LIST.filter(x => x !== e && x.sym[0] === e.sym[0]).slice(0, 2),
    ...LIST.filter(x => x !== e).sort((a, b) => gap(a, e) - gap(b, e)).slice(0, 4)]).map(x => x.name);
  const symLike = e => { // symbols someone might guess from the name
    const n = e.name, up = x => x[0].toUpperCase() + (x[1] || ''), fromName = [n[0], ...[1, 2, 3, 4].map(i => n[0] + (n[i] || ''))].map(up);
    return uniq([...fromName, ...LIST.filter(x => x.sym[0] === e.sym[0]).map(x => x.sym)]).filter(s => s !== e.sym).slice(0, 5);
  };
  const table = (e, label) => {
    const S = 28, y = r => 1 + (r - 1) * S;
    return `<svg class="ptable" viewBox="0 0 ${18 * S + 2} ${9.4 * S + 2}" role="img" aria-label="${label}">${LIST.map(x => `<rect x="${1 + (x.col - 1) * S}" y="${y(x.row)}" width="${S - 3}" height="${S - 3}" class="${x === e ? 'here' : ''}"/>`).join('')}</svg>`;
  };
  const place = e => e.g ? `Group ${e.g}, period ${e.p}` : e.p === 6 ? 'A lanthanide, in the upper of the two rows below' : 'An actinide, in the lower of the two rows below';

  const COMMON = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Ti Cr Mn Fe Co Ni Cu Zn Br Kr Ag Sn I Ba W Pt Au Hg Pb U'.split(' ');
  const cards = [], add = (id, lv, from, c) => cards.push(Object.assign({ id, lv, from: 'Periodic table · ' + from }, c));
  const LATIN = { Na: 'natrium', K: 'kalium', Fe: 'ferrum', Cu: 'cuprum', Ag: 'argentum', Sn: 'stannum', Au: 'aurum', Hg: 'hydrargyrum, liquid silver', Pb: 'plumbum, as in plumbing' };
  const why = e => `Number ${e.z}. ${place(e)}.` + (LATIN[e.sym] ? ` ${e.sym} is from the Latin ${LATIN[e.sym]}.` : e.sym === 'W' ? ' W is from the German wolfram.' : e.sym === 'Sb' ? ' Sb is from the Latin stibium.' : '');
  const name = (e, lv) => add('sym-' + e.sym, lv, 'Symbols', { front: `Which element is <b>${e.sym}</b>?`, back: e.name, also: ALSO[e.name], near: alike(e), pool: 'element', why: why(e) });
  COMMON.forEach(s => name(bySym[s], 1));
  COMMON.forEach(s => add('name-' + s, 1, 'Symbols', { front: `What is the symbol for ${bySym[s].name.toLowerCase()}?`, back: s, near: symLike(bySym[s]), pool: 'symbol', why: why(bySym[s]) }));

  /* Level 2: the rest of the 118, and naming an element from its place on an empty table. */
  const placed = [...LIST.filter(e => e.z <= 56), ...'W Pt Au Hg Tl Pb Bi Po At Rn Fr Ra'.split(' ').map(s => bySym[s]), bySym.U];
  const rest = LIST.filter(e => !COMMON.includes(e.sym));
  placed.forEach((e, i) => {
    add('at-' + e.sym, 2, 'Places', { front: 'Which element sits here?', svg: table(e, `An empty periodic table with one square marked: ${place(e).toLowerCase()}`), back: e.name, also: ALSO[e.name], pool: 'element',
      near: LIST.filter(x => x !== e).sort((a, b) => gap(a, e) - gap(b, e)).slice(0, 5).map(x => x.name), why: why(e) });
    if (rest[i]) name(rest[i], 2);
  });
  rest.slice(placed.length).forEach(e => name(e, 2));

  /* Level 3: electrons, families and trends. */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).replace(/\d/g, d => SUP[d]);
  const ODD = { Cr: '3d5 4s1', Cu: '3d10 4s1', Mo: '4d5 5s1', Ag: '4d10 5s1', Pd: '4d10', Au: '4f14 5d10 6s1' };
  const shells = '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6'.split(' ').map(x => /(\d[spdf])(\d+)/.exec(x)).map(m => [m[1], +m[2]]);
  function electrons(e) {
    const core = NOBLE[e.p - 1]; let left = e.z, out = [], used = 0;
    if (ODD[e.sym]) out = ODD[e.sym].split(' ').map(x => [x.slice(0, 2), +x.slice(2)]);
    else for (const [o, n] of shells) { const k = Math.min(n, left); if (!k) break; if (used >= core) out.push([o, k]); used += n; left -= k; }
    return (core ? `[${at(core).sym}] ` : '') + out.sort((a, b) => a[0][0] - b[0][0] || 'spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1])).map(([o, n]) => o + sup(n)).join(' ');
  }
  const near3 = z => [z - 1, z + 1, z + 2, z - 2, z + 3].filter(n => n > 0).slice(0, 3).map(n => at(n).name);
  const FAMILY = [['Alkali metal', 'Li Na K Rb Cs Fr'], ['Alkaline earth metal', 'Be Mg Ca Sr Ba Ra'], ['Halogen', 'F Cl Br I'], ['Noble gas', 'He Ne Ar Kr Xe Rn'], ['Transition metal', 'Ti V Cr Fe Ni Mo Pd W Pt'], ['Lanthanide', 'Ce Nd Eu Gd'], ['Actinide', 'Th U Pu Am'], ['Metalloid', 'B Si Ge As']];
  const famNames = FAMILY.map(f => f[0]);
  const conf = [5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35, 37, 38, 42, 46, 47, 50, 53, 79].map(at);
  const fam = FAMILY.flatMap(([f, syms]) => syms.split(' ').map(s => [bySym[s], f]));
  const TALK = [
    ['Which of these atoms is the largest?', 'Cesium', ['Sodium', 'Fluorine', 'Iodine'], 'Atoms get bigger going down a group, and smaller going across a period.'],
    ['Which of these atoms is the smallest?', 'Fluorine', ['Lithium', 'Oxygen', 'Chlorine'], 'Across a period, more protons pull the same shell in tighter.'],
    ['Which element is the most electronegative?', 'Fluorine', ['Oxygen', 'Chlorine', 'Cesium'], 'It scores 3.98 on the Pauling scale. Oxygen is next, at 3.44.'],
    ['Which element has the highest first ionization energy?', 'Helium', ['Hydrogen', 'Fluorine', 'Neon'], 'Its two electrons sit close to the nucleus with nothing in between.'],
    ['Why is the first ionization energy of oxygen lower than that of nitrogen?', 'Oxygen has a pair in one 2p orbital, and the pair repels', ['Oxygen has fewer protons than nitrogen does', 'Oxygen’s outer electrons are in a higher shell', 'Nitrogen’s outer electrons are in the 2s only'], 'Nitrogen’s three 2p electrons each have an orbital to themselves.'],
    ['Which ion is the smallest?', 'Al³⁺', ['Na⁺', 'F⁻', 'O²⁻'], 'All four have ten electrons. Aluminum has the most protons pulling on them.'],
    ['How many valence electrons does sulfur have?', '6', ['2', '4', '8'], 'It is in group 16: two in 3s and four in 3p.'],
    ['Which charge does an alkaline earth metal take in its compounds?', '2+', ['1+', '3+', '2−'], 'It loses both of its outer s electrons.'],
    ['Why do hafnium and zirconium have nearly the same size?', 'The 14 lanthanides before hafnium shield the nucleus poorly', ['They have the same number of protons and neutrons', 'Hafnium has lost its outer shell of electrons', 'They sit next to each other in the same period'], 'This is the lanthanide contraction. It makes the pair hard to separate.'],
    ['Why is chromium [Ar] 3d⁵ 4s¹ and not [Ar] 3d⁴ 4s²?', 'Six unpaired electrons repel each other less', ['Chromium has one fewer proton than expected', 'The 4s orbital can hold only one electron', 'It has already lost an electron to the air'], 'Copper does something similar: [Ar] 3d¹⁰ 4s¹.'],
    ['Which two elements are liquid at 25 °C?', 'Mercury and bromine', ['Mercury and iodine', 'Gallium and bromine', 'Cesium and mercury'], 'Gallium melts at 29.8 °C and cesium at 28.5 °C, so a warm hand is enough.'],
    ['Which metal has the highest melting point?', 'Tungsten', ['Platinum', 'Titanium', 'Osmium'], 'About 3,420 °C, which is why it was used for light bulb filaments.'],
    ['Which element is the densest?', 'Osmium', ['Lead', 'Gold', 'Uranium'], 'About 22.6 g/cm³, a hair ahead of iridium. Lead is 11.3.'],
    ['Which is the lightest element with no stable isotope?', 'Technetium', ['Bismuth', 'Uranium', 'Promethium'], 'Number 43. It was the first element made artificially, in 1937.'],
    ['Which element did Mendeleev predict and call eka-silicon?', 'Germanium', ['Gallium', 'Scandium', 'Tin'], 'It was found in 1886, close to what he had said.'],
    ['What sets an element’s place in the modern table?', 'Its number of protons', ['Its atomic mass', 'Its number of neutrons', 'Its density'], 'Henry Moseley showed this with X-rays in 1913. Going by mass would swap tellurium and iodine.'],
    ['Which element has the highest electrical conductivity?', 'Silver', ['Copper', 'Gold', 'Aluminum'], 'Copper is close behind and far cheaper.'],
    ['Which is the most common metal in Earth’s crust?', 'Aluminum', ['Iron', 'Calcium', 'Copper'], 'About 8% by mass. Iron is about 5%.'],
    ['Which element was found in the Sun before it was found on Earth?', 'Helium', ['Hydrogen', 'Neon', 'Radium'], 'It showed up as a yellow line in sunlight in 1868 and is named after the Greek word for Sun.'],
    ['Which village in Sweden gave its name to four elements?', 'Ytterby', ['Uppsala', 'Falun', 'Kiruna'], 'Yttrium, ytterbium, terbium and erbium all came from a mine there.'],
    ['Which of these oxides is the most acidic?', 'SO₃', ['Na₂O', 'MgO', 'Al₂O₃'], 'Oxides turn from basic to acidic going left to right. SO₃ and water make sulfuric acid.'],
    ['Which alkali metal reacts most violently with water?', 'Cesium', ['Lithium', 'Sodium', 'Potassium'], 'The outer electron is held more loosely going down the group.']
  ];
  const trio = [[], [], []];
  conf.forEach(e => trio[0].push(['el-' + e.sym, 'Electrons', { front: `Which element is ${electrons(e)}?`, back: e.name, wrong: near3(e.z), wait: true, why: why(e) + (ODD[e.sym] ? ' It breaks the usual filling order.' : '') }]));
  TALK.forEach(([q, a, wrong, w], i) => trio[1].push(['talk-' + (i + 1), 'Trends and facts', { front: q, back: a, wrong, wait: true, why: w }]));
  fam.forEach(([e, f], i) => trio[2].push(['fam-' + e.sym, 'Families', { front: `Which family is ${e.name.toLowerCase()} in?`, back: f, wrong: (i % 2 ? [2, 4, 7] : [1, 3, 6]).map(k => famNames[(famNames.indexOf(f) + k) % 8]), wait: true, why: why(e) }]));
  for (let i = 0; trio.some(t => i < t.length); i++) trio.forEach(t => t[i] && add(t[i][0], 3, t[i][1], t[i][2]));
  cards.forEach(c => { if (!c.also) delete c.also; });
  (window.FC_GEN = window.FC_GEN || []).push({ id: 'sci-elements', tile: 'science', name: 'Periodic table', sources: ['Worked out by the app'],
    blurb: 'All 118 elements: symbols, then places on an empty table, then electrons, families and trends.', cards });
})();
