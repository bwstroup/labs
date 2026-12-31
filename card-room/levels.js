'use strict';
/* Card Room: how each bucket is divided. Card files stay as they are; this file says which
   cards make Level 1, 2 and 3, which buckets are joined or split, and which can be narrowed to one topic.
   Settled by Bryan in the Card Room interview, December 2026.
   A card that moves to another bucket keeps its old progress key in "k", so nothing saved is lost. */
// The card files in decks/.
window.CARD_FILES = ['arts-composers', 'arts-eras', 'arts-literature', 'arts-looking', 'arts-messiaen', 'arts-order', 'arts-paintings', 'arts-terms', 'arts-zoom', 'sci-molecules', 'lang-acronyms', 'lang-hiragana', 'lang-jp-words', 'lang-kanji-n3', 'lang-kanji-n4', 'lang-kanji-n5', 'lang-katakana', 'lang-origins', 'lang-phrases-1', 'lang-phrases-2', 'lang-phrases-3', 'lang-sounds', 'lang-tokipona', 'lang-wordplay', 'math-algebra', 'math-calculus', 'math-linalg', 'math-number', 'math-shapes', 'math-special', 'math-stats', 'math-structures', 'math-trig', 'sci-earth', 'sci-engineering', 'sci-life', 'sci-physics', 'sci-plants', 'sci-reactions'];
window.CARD_LEVELS = function (DECKS) {
  // Give every card its level. names[i] describes level i + 1.
  const level = (id, names, of) => { const d = DECKS[id]; if (!d) return; d.levels = names; d.cards.forEach((c, i) => (c.lv = c.lv || of(c, i))); };
  const topics = (id, label, names, of) => { const d = DECKS[id]; if (!d) return; d.topicLabel = label; d.topics = names; d.cards.forEach(c => (c.tp = of(c))); };
  // Join buckets into one, each becoming a level.
  const join = (id, name, blurb, parts, names) => {
    const found = parts.filter(p => DECKS[p]); if (found.length !== parts.length) return;
    DECKS[id] = { id, tile: DECKS[parts[0]].tile, name, blurb, sources: DECKS[parts[0]].sources, levels: names,
      cards: parts.flatMap((p, i) => DECKS[p].cards.map(c => Object.assign(c, { k: p + '/' + c.id, lv: i + 1 }))) };
    parts.forEach(p => delete DECKS[p]);
  };
  const has = (c, ...words) => words.some(w => c.from.includes(w));

  /* ----- Language ----- */
  const kana = (id, words) => {
    const d = DECKS[id]; if (!d) return;
    level(id, ['Letters', 'Combinations and rules', 'Whole words'], (c, i) => i < 71 ? 1 : 2);
    d.cards.push(...words.map(([w, romaji, means]) => ({ id: 'word-' + w, front: w, back: `${romaji}<br>${means}`, pool: 'kana-word', lv: 3, from: d.name + ' · Whole words' })));
  };
  const jp = DECKS['lang-jp-words'];
  // Hiragana words come from the Japanese words bucket, which gives each word in kana and in romaji.
  kana('lang-hiragana', (jp ? jp.cards : []).map(c => {
    const [means, reading] = c.back.split('<br>'), m = /^([ぁ-ん]+) · ([a-zāīūēō' ]+)$/.exec(reading || '') || (/^[ぁ-ん]+$/.test(c.front) && /^()([a-zāīūēō' ]+)$/.exec(reading || ''));
    return m ? [m[1] || c.front, m[2], means] : null;
  }).filter((x, i, all) => x && all.findIndex(y => y && y[0] === x[0]) === i));
  kana('lang-katakana', [['カメラ', 'kamera', 'camera'], ['テレビ', 'terebi', 'television'], ['ホテル', 'hoteru', 'hotel'], ['トマト', 'tomato', 'tomato'], ['バナナ', 'banana', 'banana'], ['パン', 'pan', 'bread'],
    ['ミルク', 'miruku', 'milk'], ['サラダ', 'sarada', 'salad'], ['レモン', 'remon', 'lemon'], ['メロン', 'meron', 'melon'], ['チキン', 'chikin', 'chicken'], ['オレンジ', 'orenji', 'orange'], ['アメリカ', 'amerika', 'America'],
    ['カナダ', 'kanada', 'Canada'], ['フランス', 'furansu', 'France'], ['ドイツ', 'doitsu', 'Germany'], ['イタリア', 'itaria', 'Italy'], ['スペイン', 'supein', 'Spain'], ['ロシア', 'roshia', 'Russia'], ['インド', 'indo', 'India'],
    ['ブラジル', 'burajiru', 'Brazil'], ['ピアノ', 'piano', 'piano'], ['バイオリン', 'baiorin', 'violin'], ['ギター', 'gitaa', 'guitar'], ['ペン', 'pen', 'pen'], ['ドア', 'doa', 'door'], ['トイレ', 'toire', 'toilet'],
    ['シャツ', 'shatsu', 'shirt'], ['ズボン', 'zubon', 'trousers'], ['ネクタイ', 'nekutai', 'necktie'], ['バス', 'basu', 'bus'], ['タクシー', 'takushii', 'taxi'], ['テスト', 'tesuto', 'test'], ['クラス', 'kurasu', 'class'],
    ['ゲーム', 'geemu', 'game'], ['ニュース', 'nyuusu', 'news'], ['ジュース', 'juusu', 'juice'], ['チョコレート', 'chokoreeto', 'chocolate'], ['アイスクリーム', 'aisukuriimu', 'ice cream'], ['コンピューター', 'konpyuutaa', 'computer']]);
  join('lang-kanji', 'Kanji', 'One deck, easiest first: see the kanji, give its meaning.', ['lang-kanji-n5', 'lang-kanji-n4', 'lang-kanji-n3'], ['The first 100 (N5)', 'The next set (N4)', 'Harder kanji (N3)']);
  level('lang-jp-words', ['Everyday words', 'Verbs, adjectives and how often', 'Slang'], c => has(c, 'Slang') ? 3 : has(c, 'Verbs', 'Adjectives', 'How often') ? 2 : 1);
  level('lang-tokipona', ['Words', 'Phrases and how it works'], c => c.pool === 'tp' ? 1 : 2);
  level('lang-acronyms', ['The best known', 'Less common', 'The hard ones'], (c, i) => 1 + Math.floor(3 * i / DECKS['lang-acronyms'].cards.length));
  join('lang-phrases', 'First letters', 'Famous sayings and lines shown as first letters only. Type the phrase.', ['lang-phrases-1', 'lang-phrases-2', 'lang-phrases-3'], ['Everyday sayings', 'Harder lines', 'Shakespeare, poetry, novels and speeches']);

  /* ----- Arts ----- */
  const art = DECKS['arts-paintings'];
  if (art) {
    // "When was it made?" is worked out from the date in each work's own note. (Works from Wikimedia Commons have a level, and a card of their own for this.)
    const years = art.cards.filter(c => c.pool === 'artist' && !c.lv).map(c => {
      const m = /<\/i>, ((?:c\. )?\d{3,4}(?:[–-]\d{2,4})?(?: CE)?)/.exec(c.why || '');
      return m && { c, text: m[1], y: +/\d+/.exec(m[1])[0] };
    }).filter(x => x && x.y > 1000);
    years.forEach(({ c, text, y }, i) => {
      // Wrong dates sit before and after the right one, near enough to be possible. Which side changes from card to card.
      const step = y > 1850 ? 5 : 30, off = [[-2, -1, 1], [-1, 1, 2], [1, 2, 3], [-3, -2, -1]][i % 4].map(o => o * step + o % 2);
      // A date range moves as a whole, so its shape does not give it away.
      const shift = by => text.replace(/(\d{4})(?:([–-])(\d{2,4}))?/, (_, a, dash, b) => { if (!dash) return +a + by; const end = +(b.length === 2 ? a.slice(0, 2) + b : b) + by; return +a + by + dash + (b.length === 2 && Math.floor(end / 100) === Math.floor((+a + by) / 100) ? String(end).slice(2) : end); });
      art.cards.push({ id: c.id.replace(/-artist$/, '-year'), front: 'When was it made?', back: text, img: c.img, imgAlt: c.imgAlt, credit: c.credit, why: `${c.back}, ${c.why}`, from: c.from,
        wrong: off.map(shift) });
    });
    art.blurb = 'Each level asks for more: who made it, then its title, then its date and movement. Lesser-known works join at Level 2, rarer ones at Level 3.';
    level('arts-paintings', ['Famous works: who made it?', 'Titles, and lesser-known works', 'Dates, movements and rare works'], c => c.pool === 'artist' ? 1 : c.pool === 'title' ? 2 : 3);
    art.cards.forEach(c => { if (!c.also && c.pool === 'artist' && / /.test(c.back) && !/workshop|\(/.test(c.back)) c.also = [c.back.split(' ').pop()]; });
  }
  level('arts-terms', ['Score markings', 'Playing techniques and theory', 'Forms, genres and listening'], c => has(c, 'score markings') ? 1 : has(c, 'Unit 6', 'Listen for it') ? 3 : 2);
  const comp = DECKS['arts-composers'];
  if (comp) {
    // "Which composer?" cards belong to their answer; "period, year, region" cards to the person in the question.
    const names = [...new Set(comp.cards.filter(c => c.pool === 'composer').map(c => c.back))];
    const about = {}; comp.cards.forEach(c => { if (/-period$/.test(c.id)) { const m = /give (.+)\?$/.exec(c.front); if (m) about[c.id.replace(/-period$/, '')] = m[1]; } });
    const who = c => c.pool === 'composer' ? c.back : about[c.id.replace(/-(period|born|region)$/, '')] || '';
    const count = {}; comp.cards.forEach(c => (count[who(c)] = (count[who(c)] || 0) + 1));
    topics('arts-composers', 'Composer', names.filter(n => count[n] >= 10).sort((a, b) => count[b] - count[a]), who);
  }

  /* ----- Science ----- */
  const rx = DECKS['sci-reactions'];
  if (rx) {
    const make = (id, name, blurb, cards) => (DECKS[id] = Object.assign({}, rx, { id, name, blurb, cards: cards.map(c => Object.assign(c, { k: 'sci-reactions/' + c.id })) }));
    make('sci-rx-general', 'General organic reactions', 'What you learn in college: SN2, eliminations, additions, Friedel–Crafts, Diels–Alder. Fill the blank: the reagents, the product or the name.', rx.cards.filter(c => has(c, 'Bachelor')));
    // The Named set mostly asks "see the reaction, say the name", so those cards come first.
    const named = rx.cards.filter(c => !has(c, 'Bachelor'));
    make('sci-rx-named', 'Named reactions', 'The grad school set. See the reaction, say the name. Once you have been through the names, it asks for reagents and products too.', [...named.filter(c => c.ask === 'name'), ...named.filter(c => c.ask !== 'name')]);
    delete DECKS['sci-reactions'];
  }
  level('sci-molecules', ['Everyday molecules', 'The lab bench', 'Drugs and natural products']);
  level('sci-elements', ['Common symbols', 'All 118, and where they sit', 'Electrons, families and trends']);
  // Life Lab's own cards are worked questions, so they are Level 2. The kids' Earth Lab cards are Level 1.
  const named = c => c.from.split(' · ')[1], EVO = /Hardy|Drift|Selection|sex ratio|Hamilton|Hawks/;
  topics('sci-life', 'Topic', ['Cells', 'Genes', 'Evolution', 'The body', 'The living world'], c => c.from.startsWith('Life Lab') ? (EVO.test(c.from) ? 'Evolution' : 'Cells') : named(c));
  level('sci-life', ['The main ideas', 'Worked questions and mechanisms'], () => 2);
  const OLD = { Cycles: 'Water and oceans', 'Weather and Climate': 'Weather and climate' };
  topics('sci-earth', 'Topic', ['Rocks and plates', 'Water and oceans', 'Weather and climate', 'Soil', 'Time and fossils', 'Earth in space'], c => OLD[named(c)] || named(c));
  level('sci-earth', ['The main ideas', 'How and why'], () => 1);
  level('sci-physics', ['Classical', 'Quantum and relativity'], c => /^phys-p[45]/.test(c.id) ? 2 : 1);
  const RARE = ['Eastern hemlock', 'Great Basin bristlecone pine', 'Banyan', "Dragon's blood tree", 'Monkey puzzle tree', 'Bald cypress', 'Rainbow eucalyptus', 'Jacaranda', 'Umbrella thorn acacia', 'Bloodroot', 'Wild columbine', 'Butterfly weed',
    'Cardinal flower', 'Jack-in-the-pulpit', "Dutchman's breeches", "Pink lady's slipper", 'Joe-Pye weed', 'Swamp sunflower', 'King protea', 'Edelweiss', 'Frangipani', 'Purple pitcher plant', 'Sundew', 'Rafflesia', 'Corpse flower (titan arum)',
    'Giant Amazon water lily', 'Welwitschia', 'Living stones', 'Sensitive plant', 'Strangler fig', 'Bromeliad', 'Papyrus', 'Heliconia', 'Kapok tree', 'Christmas fern', 'Tree fern', 'Northern maidenhair fern', 'Sphagnum moss', 'Haircap moss',
    'Field horsetail', 'Club moss', 'Sago palm (a cycad)', 'Amur honeysuckle', 'Poison hemlock', 'Multiflora rose'];
  level('sci-plants', ['Common plants', 'Rarer plants'], c => RARE.includes(c.back) ? 2 : 1);
  const FIELD = { s: 'Basics', me: 'Mechanical', ch: 'Chemical', ee: 'Electrical', ce: 'Computer' }, part = c => /^eng-([a-z]+)(\d+)/.exec(c.id);
  topics('sci-engineering', 'Field', Object.values(FIELD), c => FIELD[part(c)[1]]);
  level('sci-engineering', ['First lessons', 'Later lessons'], c => { const [, f, n] = part(c); return +n > { s: 5, me: 5, ch: 4, ee: 5, ce: 4 }[f] ? 2 : 1; });
};
