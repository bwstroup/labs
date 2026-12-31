/* Vroom Garage number checks: Number Lot. Run: node vroom-garage/tests/check.js  (tools/check_numbers.js runs it too)
   Checks, independent of the app's code where it counts:
     1. Every number from 1 to 2,000 is said by the right clips: the words the clips spell match a separate
        number-to-words function, in at most three clips, and every clip is in number-lot-voice.json.
     2. Odd, Even, count by 2s, 5s and 10s light exactly the right numbers on every page of every level.
     3. Pages: 1-20 is one page; 1-200 and 1-2,000 are pages of 50 that cover every number once.
   Exit code 1 if anything fails. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, '..');
let fails = 0, passes = 0;
const ok = (what, cond, detail = '') => { if (cond) passes++; else { fails++; console.log(`  FAIL ${what}${detail ? ': ' + detail : ''}`); } };
const win = { __vgNB: { store: { get: (k, d) => d, set() {} } } };
vm.runInNewContext(fs.readFileSync(path.join(DIR, 'number-lot.js'), 'utf8'), { window: win, setTimeout, Promise });
const NL = win.NumberLot;
const script = JSON.parse(fs.readFileSync(path.join(DIR, 'number-lot-voice-script.json'), 'utf8')).lines;
const voice = JSON.parse(fs.readFileSync(path.join(DIR, 'number-lot-voice.json'), 'utf8'));

/* 1. words, by a separate route */
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words(n) { const p = []; if (n >= 1000) { p.push(ONES[Math.floor(n / 1000)] + ' thousand'); n %= 1000; }
  if (n >= 100) { p.push(ONES[Math.floor(n / 100)] + ' hundred'); n %= 100; }
  if (n >= 20) p.push(TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '')); else if (n) p.push(ONES[n]);
  return p.join(' '); }
let wrong = [], missing = new Set(), long = [];
for (let n = 1; n <= 2000; n++) { const k = NL.clipsFor(n), said = k.map(x => script[x]).join(' ');
  if (said !== words(n)) wrong.push(`${n}: "${said}"`); if (k.length > 3) long.push(n); k.forEach(x => { if (!voice[x]) missing.add(x); }); }
ok('every number 1 to 2,000 is said with the right words', !wrong.length, wrong.slice(0, 4).join(' | '));
ok('no number needs more than three clips', !long.length, long.slice(0, 5).join(','));
ok('every clip a number needs is recorded', !missing.size, [...missing].slice(0, 5).join(','));
ok('spot checks: 7, 40, 115, 1,234, 2,000', ['seven', 'forty', 'one hundred fifteen', 'one thousand two hundred thirty-four', 'two thousand'].join('|') === [7, 40, 115, 1234, 2000].map(n => NL.clipsFor(n).map(x => script[x]).join(' ')).join('|'));
ok('every instruction line is recorded', ['nb_intro', 'nb_odd', 'nb_even', 'nb_2', 'nb_5', 'nb_10', 'nb_mine'].every(k => voice[k]));
ok('the recording has exactly the lines in the script', JSON.stringify(Object.keys(voice).sort()) === JSON.stringify(Object.keys(script).sort()));

/* 2 and 3. sets and pages */
const want = { odd: n => n % 2 === 1, even: n => n % 2 === 0, by2: n => n % 2 === 0, by5: n => n % 5 === 0, by10: n => n % 10 === 0 };
const maxes = [20, 200, 2000], per = [20, 50, 50];
for (let lv = 0; lv < 3; lv++) {
  const all = []; let pagesOk = true;
  for (let p = 0; p < NL.pages(lv); p++) { const nums = NL.pageNums(lv, p); if (nums.length !== per[lv]) pagesOk = false; all.push(...nums);
    for (const m of Object.keys(want)) { const got = NL.lit(m, nums), exp = nums.filter(want[m]); if (JSON.stringify(got) !== JSON.stringify(exp)) { ok(`level ${lv + 1} page ${p + 1} ${m}`, false); } } }
  ok(`level 1-${maxes[lv]}: pages of ${per[lv]} cover every number once, in order`, pagesOk && all.length === maxes[lv] && all.every((n, i) => n === i + 1));
}
ok('1-20 is one page; 1-200 is 4 pages; 1-2,000 is 40 pages', [0, 1, 2].map(NL.pages).join() === '1,4,40');
ok('1-20: Odd lights 10 numbers, count by 5s lights 5, 10, 15, 20', NL.lit('odd', NL.pageNums(0, 0)).length === 10 && NL.lit('by5', NL.pageNums(0, 0)).join() === '5,10,15,20');
ok('1,951-2,000: count by 10s lights 1,960 to 2,000', NL.lit('by10', NL.pageNums(2, 39)).join() === '1960,1970,1980,1990,2000');
console.log(`Vroom Garage checks: ${passes} passed, ${fails} failed.`);
process.exit(fails ? 1 : 0);
