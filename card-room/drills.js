'use strict';
/* Card Room: number drills worked out by the app: fractions, decimals and percents; mental math and
   estimating; unit conversions. Every answer is calculated here, so it is exact by construction. */
(function () {
  const G = (window.FC_GEN = window.FC_GEN || []);
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const cut = n => String(+n.toPrecision(12)); // 0.30000000000000004 -> 0.3
  const comma = n => { const [w, d] = cut(n).split('.'); return w.replace(/\B(?=(\d{3})+$)/g, ',') + (d ? '.' + d : ''); };
  const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `\\(\\frac{${n}}{${d}}\\)`; };
  const raw = (n, d) => `\\(\\frac{${n}}{${d}}\\)`;
  // Three different wrong answers. How many are smaller than the right one changes from card to card,
  // so the right answer is not always in the middle.
  const val = x => { const f = /frac\{(\d+)\}\{(\d+)\}/.exec(x); return f ? f[1] / f[2] : parseFloat(x.replace(/,|about /g, '').replace('−', '-')) + (/⅓/.test(x) ? 1 / 3 : /⅔/.test(x) ? 2 / 3 : 0); };
  let turn = 0;
  const three = (right, list) => {
    const l = [...new Set(list)].filter(x => x !== right && !/NaN|undefined/.test(x)), v = val(right);
    const low = l.filter(x => val(x) < v), high = l.filter(x => val(x) >= v);
    const n = Math.max(3 - high.length, Math.min(low.length, turn++ * 3 % 4)); // 0, 3, 2, 1, 0, …
    return [...low.slice(0, n), ...high.slice(0, 3 - n)];
  };
  const above = list => list.filter(x => !/^-|^0(%|$)/.test(x)); // no zero or negative choices

  /* ----- Fractions, decimals, percents ----- */
  const F = [], addF = (lv, id, front, back, wrong, hint, why, from) => F.push({ id, lv, front, back, wrong: three(back, above(wrong)), hint, why, from: 'Fractions, decimals, percents · ' + from });
  const pct = (n, d) => { const v = 100 * n / d; return Number.isInteger(v * 1000) ? cut(v) + '%' : `${Math.floor(v)}${{ 3: ['', '⅓', '⅔'][n % 3], 6: ['', '⅔', '⅓', '', '⅔', '⅓'][n % 6] }[d]}%`; };
  const conv = (lv, n, d) => {
    const near = [[n + 1, d], [n, d + 1], [n + 1, d + 1], [d - n, d], [n, d + 2], [n, d * 2], [n + 1, d + 3], [n * 2, d]].filter(([a, b]) => a > 0 && a !== b && a / b !== n / d);
    const dec = (a, b) => cut(a / b).length <= 6 ? cut(a / b) : cut(Math.floor(1000 * a / b) / 1000).padEnd(5, '0') + '…', p = (a, b) => Number.isInteger(100000 * a / b) || b === 3 || b === 6 ? pct(a, b) : (100 * a / b).toFixed(1) + '%';
    addF(lv, `dec-${n}-${d}`, `${raw(n, d)} as a decimal?`, dec(n, d), near.map(x => dec(...x)).concat(cut(n / 10 + d / 100)), `Divide ${n} by ${d}.`, `${n} ÷ ${d} = ${dec(n, d)}`, 'to decimals');
    addF(lv, `pct-${n}-${d}`, `${raw(n, d)} as a percent?`, p(n, d), near.map(x => p(...x)).concat(`${n * 10 + d}%`), `What is one ${d === 2 ? 'half' : d === 4 ? 'quarter' : `part in ${d}`} of 100?`, `100 ÷ ${d} × ${n} = ${p(n, d)}`, 'to percents');
  };
  [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 3], [2, 3]].forEach(x => conv(1, ...x));
  [[10, 2], [25, 1], [50, 3], [20, 4], [75, 1], [40, 3], [60, 2]].forEach(([p]) => addF(1, `frac-${p}`, `${p}% as a fraction?`, fr(p, 100), [fr(p + 5, 100), fr(p - 5, 100), fr(100 - p, 100), fr(1, p), fr(p + 10, 100), fr(p - 10, 100), fr(p, 200)].filter(x => !/\{0\}/.test(x)), 'Percent means out of 100.', `${p} out of 100, in lowest terms.`, 'to fractions'));
  [[1, 8], [3, 8], [5, 8], [7, 8], [1, 6], [5, 6], [1, 20], [7, 20], [3, 25], [11, 50]].forEach(x => conv(2, ...x));
  [[15, 80], [30, 70], [5, 260], [12, 50], [35, 40], [45, 60], [8, 75], [65, 200], [18, 50], [22, 150]].forEach(([p, n]) => { const v = p * n / 100; addF(2, `of-${p}-${n}`, `${p}% of ${n}?`, cut(v), [v + n / 20, v - n / 20, v * 2, v + n / 10, v / 2, v + 1, v * 0.8, v - n / 10].map(cut), `Find 10% of ${n} first, or swap them: ${n}% of ${p} is the same.`, `${p} × ${n} ÷ 100 = ${cut(v)}`, 'percent of a number'); });
  [[18, 24], [42, 56], [36, 60], [27, 45], [28, 63], [45, 72]].forEach(([n, d]) => { const g = gcd(n, d), a = n / g, b = d / g; addF(2, `low-${n}-${d}`, `${raw(n, d)} in lowest terms?`, fr(n, d), [fr(a + 1, b), fr(a, b + 1), fr(a + 1, b + 2), fr(a + 2, b + 1), fr(a - 1, b - 1), fr(a - 1, b)], 'Look for the largest number that divides both.', `Divide both by ${g}.`, 'lowest terms'); });
  const OPS = { '+': (a, b, c, d) => [a * d + b * c, b * d], '−': (a, b, c, d) => [a * d - b * c, b * d], '×': (a, b, c, d) => [a * c, b * d], '÷': (a, b, c, d) => [a * d, b * c] };
  [[1, 2, '+', 1, 3], [3, 4, '−', 1, 6], [2, 3, '×', 3, 8], [5, 6, '÷', 1, 3], [2, 5, '+', 3, 7], [7, 8, '−', 2, 3], [4, 9, '×', 3, 10], [3, 8, '÷', 9, 16], [5, 12, '+', 3, 8], [11, 15, '−', 2, 5], [6, 7, '×', 14, 15], [2, 9, '÷', 4, 3], [1, 6, '+', 3, 10], [5, 6, '−', 3, 8], [9, 14, '×', 7, 12], [7, 10, '÷', 14, 5], [3, 5, '+', 5, 6], [8, 9, '−', 5, 12]].forEach(([a, b, op, c, d]) => {
    const [n, m] = OPS[op](a, b, c, d), slip = { '+': [[a + c, b + d], [a * d + b * c, b + d], [a + c, b * d]], '−': [[Math.abs(a - c), Math.abs(b - d) || b], [a * d - b * c, b + d], [a, b * d]], '×': [[a * d, b * c], [a + c, b + d], [a * c, b + d]], '÷': [[a * c, b * d], [b * c, a * d], [a + d, b + c]] }[op];
    addF(3, `op-${a}-${b}-${{ '+': 'add', '−': 'sub', '×': 'mul', '÷': 'div' }[op]}-${c}-${d}`, `\\(\\frac{${a}}{${b}} ${{ '+': '+', '−': '-', '×': '\\times', '÷': '\\div' }[op]} \\frac{${c}}{${d}}\\)`, fr(n, m), [...slip, [n + 1, m], [n, m + 1], [n + 2, m], [n * 2, m], [n, m * 2], [n * 3, m * 4]].filter(x => x[0] > 0 && x[1] > 0).map(x => fr(...x)),
      op === '+' || op === '−' ? 'Give both the same denominator first.' : op === '×' ? 'Cancel across before multiplying.' : 'Dividing by a fraction is multiplying by it turned over.', `${raw(n, m)}${gcd(n, m) > 1 ? ', in lowest terms ' + fr(n, m) : ''}`, 'arithmetic');
  });
  [[80, 25, 25], [200, 10, -10], [60, 50, -50], [150, -20, 20], [40, 30, -20], [500, -10, -10], [120, -25, 50], [90, 100, -40], [250, 40, 10], [320, -50, 25]].forEach(([n, p, q]) => { const v = n * (1 + p / 100) * (1 + q / 100), say = x => `${x > 0 ? 'up' : 'down'} ${Math.abs(x)}%`; addF(3, `chain-${n}-${p}-${q}`, `${n} goes ${say(p)}, then ${say(q)}. Where does it end?`, cut(v), [n * (1 + (p + q) / 100), n * (1 + p / 100), n * (1 + q / 100), v + n / 20, v - n / 20, v + n / 10, v - n / 10].map(cut), 'The second percent is of the new number, not the first one.', `${n} × ${cut(1 + p / 100)} × ${cut(1 + q / 100)} = ${cut(v)}`, 'percents in a row'); });
  [[30, 20], [45, 60], [18, 12], [84, 70], [36, 45], [21, 35]].forEach(([v, p]) => { const n = v * 100 / p; addF(3, `back-${v}-${p}`, `${v} is ${p}% of what number?`, cut(n), [v * p / 100, n + v, n - v, n + 10, n - 10, v * 2 + p, n * 1.2].map(cut), `Find what 1% or 10% is first.`, `${v} ÷ ${cut(p / 100)} = ${cut(n)}`, 'working backward'); });

  /* ----- Mental math and estimating: typed at Levels 1 and 2, chosen at Level 3 ----- */
  const M = [], addM = (lv, id, front, back, hint, from) => M.push({ id, lv, front, back: String(back), input: 'number', hint, from: 'Mental math · ' + from });
  [37, 64, 18, 85, 49, 23, 72, 56, 91, 8].forEach(n => addM(1, `to100-${n}`, `100 − ${n}`, 100 - n, '', 'to 100'));
  [36, 47, 58, 125, 75, 89, 160, 235].forEach(n => addM(1, `dbl-${n}`, `2 × ${n}`, 2 * n, '', 'doubling'));
  [74, 96, 130, 58, 170, 214, 350, 92].forEach(n => addM(1, `half-${n}`, `${n} ÷ 2`, n / 2, '', 'halving'));
  [14, 26, 48, 32, 66, 82].forEach(n => addM(1, `x5-${n}`, `5 × ${n}`, 5 * n, '', 'times 5'));
  [[48, 9], [67, 19], [35, 29], [156, 99], [74, 18]].forEach(([a, b]) => addM(1, `near-${a}-${b}`, `${a} + ${b}`, a + b, '', 'near a ten'));
  [23, 45, 36, 72, 58, 81].forEach(n => addM(2, `x11-${n}`, `11 × ${n}`, 11 * n, '×10, then one more.', 'times 11'));
  [25, 35, 45, 65, 75, 85, 95].forEach(n => addM(2, `sq-${n}`, `${n}²`, n * n, 'Tens × (tens + 1), then 25.', 'squares ending in 5'));
  [16, 24, 36, 48, 28].forEach(n => addM(2, `x25-${n}`, `25 × ${n}`, 25 * n, '×100, then a quarter of it.', 'times 25'));
  [7, 12, 23, 34, 45].forEach(n => addM(2, `x99-${n}`, `99 × ${n}`, 99 * n, '×100, then take one away.', 'times 99'));
  [[19, 21], [28, 32], [47, 53], [38, 42], [64, 56], [17, 23]].forEach(([a, b]) => addM(2, `sqd-${a}-${b}`, `${a} × ${b}`, a * b, 'Middle² minus gap².', 'difference of squares'));
  [[400, 163], [1000, 647], [500, 278], [1000, 391], [800, 456]].forEach(([a, b]) => addM(2, `from-${a}-${b}`, `${a} − ${b}`, a - b, 'Take 1 from both first.', 'from a round number'));
  // Estimates: the choices are far enough apart that rounding is all it takes.
  const est = (id, front, v, hint) => { const r = +v.toPrecision(2), f = [[0.5, 0.75, 1.4], [0.7, 1.35, 1.8], [1.4, 1.9, 2.6], [0.35, 0.55, 0.75]][M.length % 4]; M.push({ id, lv: 3, front: front + '<br>Closest to?', back: 'about ' + comma(r), wrong: f.map(x => 'about ' + comma(+(r * x).toPrecision(2))), hint, why: `${Number.isInteger(+cut(v)) ? 'Exactly' : 'More closely,'} ${''}${comma(+v.toFixed(2))}.`, from: 'Estimating' }); };
  [[487, 21], [312, 48], [1980, 31], [73, 68], [619, 82], [2950, 19], [405, 397], [58, 712], [891, 111], [24, 5075]].forEach(([a, b]) => est(`est-${a}x${b}`, `${comma(a)} × ${comma(b)}`, a * b, 'Round each number to one or two digits, one up and one down if you can.'));
  [[8123, 39], [15210, 52], [47900, 81], [6340, 21], [98500, 48], [2770, 0.9], [41800, 690], [7230, 11.8]].forEach(([a, b]) => est(`est-${a}d${String(b).replace('.', '_')}`, `${comma(a)} ÷ ${b}`, a / b, 'Round to numbers that divide neatly.'));
  [50, 90, 200, 630, 1000, 2000].forEach(n => est(`est-r${n}`, `\\(\\sqrt{${n}}\\)`, Math.sqrt(n), 'Which two square numbers is it between?'));
  [[19, 612], [31, 1480], [48, 7950], [6.8, 2900], [97, 431], [12, 8240]].forEach(([p, n]) => est(`est-p${String(p).replace('.', '_')}-${n}`, `${p}% of ${comma(n)}`, p * n / 100, 'Round the percent to a simple fraction.'));

  /* ----- Unit conversions ----- */
  const U = [], addU = (lv, id, front, v, unit, slips, hint, why, approx) => { const t = x => `${approx ? 'about ' : ''}${comma(approx ? +x.toPrecision(approx) : x)} ${unit}`.replace(' °', '°'); U.push({ id, lv, front, back: t(v), wrong: three(t(v), slips.filter(x => x > 0).map(t)), hint, why, from: 'Unit conversions' }); };
  const one = x => x.replace(/feet/, 'foot').replace(/inches/, 'inch').replace(/s\b/, '');
  const by = (lv, list) => list.forEach(([n, a, b, k, div]) => { const v = div ? n / k : n * k; addU(lv, `u-${n}-${a}-${b}`.replace(/[ .]/g, '_'), `${comma(n)} ${a} in ${b}?`, v, b, [v * 2, v / 2, v * 10, v / 10, v * 1.5, v * 0.8], div ? `${comma(k)} ${a} make one ${one(b)}.` : `Each one is ${comma(k)} ${b}.`, `${comma(n)} ${div ? '÷' : '×'} ${comma(k)} = ${comma(v)}`); });
  by(1, [[3, 'feet', 'inches', 12], [5, 'yards', 'feet', 3], [60, 'inches', 'feet', 12, 1], [4, 'hours', 'minutes', 60], [180, 'seconds', 'minutes', 60, 1], [3, 'days', 'hours', 24], [2, 'miles', 'feet', 5280], [5, 'kilometers', 'meters', 1000], [250, 'centimeters', 'meters', 100, 1], [3, 'meters', 'millimeters', 1000], [7, 'kilograms', 'grams', 1000], [2.5, 'liters', 'milliliters', 1000],
    [3, 'pounds', 'ounces', 16], [40, 'ounces', 'pounds', 16, 1], [2, 'gallons', 'quarts', 4], [3, 'quarts', 'cups', 4], [6, 'pints', 'cups', 2], [3, 'tablespoons', 'teaspoons', 3], [2, 'cups', 'tablespoons', 16], [3, 'tons (US)', 'pounds', 2000], [2, 'weeks', 'hours', 168], [4500, 'grams', 'kilograms', 1000, 1], [750, 'milliliters', 'liters', 1000, 1], [9, 'square yards', 'square feet', 9]]);
  // US and metric, by the exact factors, rounded for the card.
  [[10, 'inches', 'centimeters', 2.54], [6, 'feet', 'meters', 0.3048], [100, 'yards', 'meters', 0.9144], [26.2, 'miles', 'kilometers', 1.609344], [100, 'kilometers', 'miles', 1 / 1.609344], [5, 'kilometers', 'miles', 1 / 1.609344], [150, 'pounds', 'kilograms', 0.45359237], [20, 'kilograms', 'pounds', 1 / 0.45359237], [8, 'ounces (weight)', 'grams', 28.349523125], [1, 'gallons (US)', 'liters', 3.785411784], [2, 'liters', 'quarts (US)', 1 / 0.946352946],
    [12, 'fluid ounces (US)', 'milliliters', 29.5735295625], [30, 'centimeters', 'inches', 1 / 2.54], [1000, 'meters', 'feet', 1 / 0.3048], [500, 'grams', 'pounds', 1 / 453.59237], [8848, 'meters', 'feet', 1 / 0.3048]].forEach(([n, a, b, k]) => { const v = n * k; addU(2, `m-${n}-${a}-${b}`.replace(/[ .()]/g, '_'), `${comma(n)} ${a} in ${b}?`, v, b, [v * 1.3, v * 0.75, v * 1.6, v * 0.5, v * 1.9, v * 0.6], `One ${one(a)} is about ${cut(+k.toPrecision(2))} ${b}.`, `${comma(n)} × ${cut(+k.toPrecision(4))}`, 3); });
  [[32, 'F'], [212, 'F'], [68, 'F'], [98.6, 'F'], [-40, 'F'], [350, 'F'], [25, 'C'], [100, 'C'], [10, 'C'], [180, 'C'], [-10, 'C'], [37, 'C']].forEach(([n, s]) => { const toC = s === 'F', v = toC ? (n - 32) * 5 / 9 : n * 9 / 5 + 32, r = Math.round(v * 10) / 10, unit = toC ? '°C' : '°F', t = x => `${cut(Math.round(x * 10) / 10).replace('-', '−')}${unit}`;
    const slips = (toC ? [n * 5 / 9, (n - 32) * 9 / 5, n - 32, (n + 32) * 5 / 9, r + 12, r - 9, r - 18, r + 21] : [n * 9 / 5, n + 32, n * 5 / 9 + 32, (n + 32) * 9 / 5, r + 14, r - 11, r - 22, r + 27]).map(t); 
    U.push({ id: `t-${n}-${s}`.replace('.', '_').replace('--', '-neg'), lv: 2, front: `${String(n).replace('-', '−')}°${s} in °${toC ? 'C' : 'F'}?`, back: t(r), wrong: three(t(r), slips), hint: toC ? 'Take away 32, then multiply by 5 and divide by 9.' : 'Multiply by 9, divide by 5, then add 32.', why: toC ? `(${String(n).replace('-', '−')} − 32) × 5 ÷ 9 = ${cut(r).replace('-', '−')}` : `${String(n).replace('-', '−')} × 9 ÷ 5 + 32 = ${cut(r).replace('-', '−')}`, from: 'Unit conversions · Temperature' }); });
  // Two units at once, areas and volumes.
  const X = (id, front, v, unit, slips, hint, why, approx) => addU(3, 'x-' + id, front, v, unit, slips, hint, why, approx);
  X('60mph', '60 miles per hour in feet per second?', 88, 'ft/s', [44, 60, 5280 / 60, 100, 72, 120], 'Turn miles into feet, and an hour into seconds.', '60 × 5,280 ÷ 3,600 = 88');
  X('45mph', '45 miles per hour in feet per second?', 66, 'ft/s', [45, 88, 54, 75, 33], '60 mph is 88 feet per second.', '45 × 5,280 ÷ 3,600 = 66');
  X('72kmh', '72 kilometers per hour in meters per second?', 20, 'm/s', [259.2, 12, 72, 30, 25], 'Turn kilometers into meters, and an hour into seconds.', '72 × 1,000 ÷ 3,600 = 20');
  X('10ms', '10 meters per second in kilometers per hour?', 36, 'km/h', [2.78, 60, 3.6, 28, 45], 'How many seconds in an hour? How many meters in a kilometer?', '10 × 3,600 ÷ 1,000 = 36');
  X('343ms', '343 meters per second in miles per hour?', 343 * 3600 / 1609.344, 'mph', [343 * 3.6, 343, 540, 980], 'Go through kilometers per hour first.', '343 × 3,600 ÷ 1,609', 3);
  X('m2cm2', '1 square meter in square centimeters?', 10000, 'cm²', [100, 1000, 100000, 1000000], 'It is a square 100 centimeters on a side.', '100 × 100 = 10,000');
  X('m3l', '1 cubic meter in liters?', 1000, 'liters', [100, 10, 10000, 1000000], 'A liter is a cube 10 centimeters on a side.', '10 × 10 × 10 = 1,000');
  X('m3cm3', '1 cubic meter in cubic centimeters?', 1000000, 'cm³', [100, 1000, 10000, 100000], 'It is a cube 100 centimeters on a side.', '100 × 100 × 100 = 1,000,000');
  X('ft2in2', '2 square feet in square inches?', 288, 'square inches', [24, 144, 48, 576], 'One square foot is 12 inches by 12 inches.', '2 × 12 × 12 = 288');
  X('yd3ft3', '2 cubic yards in cubic feet?', 54, 'cubic feet', [6, 18, 27, 36, 216], 'One cubic yard is 3 feet each way.', '2 × 3 × 3 × 3 = 54');
  X('acre', '1 acre is 43,560 square feet. How many acres in a square mile?', 640, 'acres', [160, 320, 1280, 5280, 256], 'A mile is 5,280 feet, and you need it squared.', '5,280² ÷ 43,560 = 640');
  X('hectare', '1 hectare in square meters?', 10000, 'm²', [100, 1000, 100000, 1000000], 'It is a square 100 meters on a side.', '100 × 100 = 10,000');
  X('gcm3', '1 gram per cubic centimeter in kilograms per cubic meter?', 1000, 'kg/m³', [1, 10, 100, 0.001, 1000000], 'Water has this density. What does a cubic meter of water weigh?', '0.001 kg ÷ 0.000001 m³ = 1,000');
  X('kwh', '1 kilowatt-hour in megajoules?', 3.6, 'MJ', [1, 36, 0.36, 60, 3600], 'A watt is a joule per second. How many seconds in an hour?', '1,000 × 3,600 = 3,600,000 J');
  X('psi', '1 atmosphere is 101,325 pascals. What is that in bar?', 1.01325, 'bar', [0.101325, 10.1325, 101.325, 14.7], 'A bar is 100,000 pascals.', '101,325 ÷ 100,000');
  X('mpg', '30 miles per gallon (US) in kilometers per liter?', 30 * 1.609344 / 3.785411784, 'km/L', [30 * 1.609344, 30 / 1.609344, 21, 7.9, 17], 'Miles to kilometers makes it bigger; gallons to liters makes it smaller.', '30 × 1.609 ÷ 3.785', 3);
  X('ly', 'Light goes 300,000 kilometers a second. How far in one hour?', 1080000000, 'km', [18000000, 108000000, 10800000000, 300000 * 24], '3,600 seconds in an hour.', '300,000 × 3,600 = 1,080,000,000');
  X('drip', 'A tap drips 1 milliliter every 2 seconds. How many liters in a day?', 43.2, 'liters', [86.4, 21.6, 4.32, 432, 17.28], 'How many seconds in a day?', '86,400 ÷ 2 = 43,200 mL');
  X('rain', '1 centimeter of rain falls on 1 hectare. How many liters is that?', 100000, 'liters', [1000, 10000, 1000000, 10000000], 'A hectare is 10,000 square meters. Find the volume in cubic meters.', '10,000 m² × 0.01 m = 100 m³ = 100,000 L');
  X('knot', 'A knot is 1.852 kilometers per hour. What is 20 knots in meters per second?', 20 * 1.852 / 3.6, 'm/s', [37.04, 133, 5.14, 20, 14.4], 'Kilometers per hour first, then divide by 3.6.', '20 × 1.852 ÷ 3.6', 3);
  X('fathom', 'A fathom is 6 feet. How many fathoms in a mile?', 880, 'fathoms', [528, 5280, 1760, 440, 1056], 'A mile is 5,280 feet.', '5,280 ÷ 6 = 880');
  X('nano', 'How many nanometers in 0.05 millimeters?', 50000, 'nm', [50, 500, 5000, 500000, 5000000], 'A millimeter is a million nanometers.', '0.05 × 1,000,000 = 50,000');
  X('tile', 'A floor is 12 feet by 15 feet. How many square yards?', 20, 'square yards', [180, 60, 18, 27, 40], 'Work in yards from the start.', '4 yards × 5 yards = 20');
  X('century', 'About how many seconds in a year of 365 days?', 31536000, 'seconds', [3153600, 525600, 8760 * 60, 315360000, 86400 * 100], 'There are 86,400 seconds in a day.', '365 × 86,400 = 31,536,000');

  const mk = (id, name, blurb, levels, cards) => G.push({ id, tile: 'math', name, blurb, sources: ['Worked out by the app'], generated: true, levels, cards });
  mk('math-fractions', 'Fractions, decimals, percents', 'Turn one into another, then work with them.', ['Everyday ones', 'Eighths, sixths and percent of', 'Fraction arithmetic and percents in a row'], F);
  mk('math-mental', 'Mental math and estimating', 'Shortcuts in your head. Level 3 is estimating.', ['Doubles, halves and near tens', 'Shortcuts: ×11, ×25, ×99, squares', 'Estimate: which is closest?'], M);
  mk('math-units', 'Unit conversions', 'Length, weight, volume, time, temperature and speed.', ['Within one system', 'US and metric, and temperature', 'Speed, area, volume and more'], U);
})();
