"""Play-test Earth Lab: every Cycles station, every level, three screen sizes. Usage: python3 playtest.py [shotdir]"""
import sys, os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.join(os.path.dirname(HERE), 'index.html')
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
SIZES = {'ipad-land': (1180, 820), 'ipad-port': (820, 1180), 'phone': (390, 844)}
if os.environ.get('SIZE'): SIZES = {os.environ['SIZE']: SIZES[os.environ['SIZE']]}  # run one size, so the three can run side by side
ZONES = [('cycles', 1, ['loop', 'carbon', 'roots', 'sort', 'quiz', 'mission']), ('weather', 2, ['wvc', 'blanket', 'curve', 'stripes', 'quiz', 'mission']), ('soil', 3, ['core', 'spoon', 'grains', 'clock', 'quiz', 'mission']), ('farming', 4, ['flyover', 'pollen', 'land', 'ways', 'quiz', 'mission']), ('energy', 5, ['grid', 'swap', 'fuels', 'watts', 'quiz', 'mission']), ('water', 6, ['tap', 'clean', 'cups', 'drip', 'quiz', 'mission']), ('waste', 7, ['bins', 'line', 'compost', 'dig', 'patrol', 'quiz', 'mission']), ('conservation', 8, ['eagle', 'shield', 'rescue', 'helper', 'quiz', 'mission'])]
if os.environ.get('DECKS'): ZONES = [z for z in ZONES if str(z[1]) in os.environ['DECKS']]  # e.g. DECKS=45 runs only decks 4 and 5
problems = []
def hscroll(pg, where):
    w = pg.evaluate('[document.documentElement.scrollWidth, window.innerWidth]')
    if w[0] > w[1] + 1: problems.append(f'{where}: sideways scroll {w}')
def solve(pg, name, where):
    # finish a station by always picking the right answer (one wrong tap first, to check the oops path)
    for _ in range(60):
        done = pg.evaluate('''(name) => {
          const Z = EARTH.cycles, X = EARTH.weather, O = EARTH.soil, F = EARTH.farming, N = EARTH.energy, H = EARTH.water, T7 = EARTH.waste, C8 = EARTH.conservation, $ = s => document.querySelector(s), L = JSON.parse(localStorage.getItem('earthlab.v1') || '{"level":1}').level || 1;
          const next = $('#snext,#cnext,#qnext,#tnext,#pnext,#enext,#clNext'); if (next) { next.click(); return 'next'; }
          const th = $('#tbox h3');
          if (th) { const all = [...X.curve.tasks.flat(), ...X.stripes.tasks.flat(), ...X.blanket.check, ...O.core.tasks.flat(), ...O.clock.tasks.flat(), ...F.flyover.tasks.flat(), ...F.pollen.tasks.flat(), ...F.land.tasks.flat(), ...F.ways.tasks.flat(), ...N.grid.tasks.flat(), ...N.swap.tasks.flat(), ...N.fuels.tasks.flat(), ...N.watts.tasks.flat(), ...H.tap.tasks.flat(), ...H.clean.tasks.flat(), ...H.cups.tasks.flat(), ...H.drip.tasks.flat(), ...T7.line.tasks.flat(), ...T7.compost.tasks.flat(), ...T7.dig.tasks.flat(), ...T7.patrol.tasks.flat(), ...C8.eagle.tasks.flat(), ...C8.shield.tasks.flat(), ...C8.rescue.tasks.flat()], t = all.find(t => t.q === th.textContent); if (!t) return 'nocard:' + th.textContent;
            [...document.querySelectorAll('#tbox [data-a]')].find(b => b.dataset.a === t.a).click(); return 'pick'; }
          if (name === 'blanket') { const b = document.querySelector('.segbtn[aria-pressed="false"]:not([data-seen])'); if (b) { b.dataset.seen = 1; b.click(); return 'pick'; } return 'end'; }
          if (name === 'curve' || name === 'stripes') { if (name === 'stripes' && !document.querySelector('.stripe.sel')) { document.querySelector('.stripe[data-i="6"]').dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; } return 'end'; }
          if (name === 'loop') { const J = Z.loop.journeys[L - 1], k = document.querySelectorAll('#loopArt .node.done').length; if (k >= J.stops.length) return 'end';
            document.querySelector(`#loopArt .node[data-s="${J.stops[k].at}"]`).dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'core' || name === 'spoon' || name === 'flyover' || name === 'grid') { const n = [...document.querySelectorAll(`#${name}Art .node:not(.seen)`)]; if (!n.length) { const z = name === 'spoon' && document.querySelector('#zseg .segbtn[aria-pressed="false"]:not([data-seen])'); if (z) { z.dataset.seen = 1; z.click(); return 'pick'; } return 'end'; } n[0].dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'pollen') { if (/All 3/.test($('#polNo').textContent)) return 'end'; const k = +$('#polNo').textContent.match(/\\d+/)[0] - 1, r = F.pollen.rounds[L - 1][k], goal = r.trees[r.g][0];
            const i = r.trees.findIndex(([t, s], j) => j !== r.g && s === 'open' && t !== goal && t !== 'Jonagold'); $(`.treebtn[data-i="${i}"]`).click(); $(`.treebtn[data-i="${r.g}"]`).click(); return $('#pnext') ? 'pick' : 'nocard:pollen ' + k; }
          if (name === 'land') { const go = $('#landGo'); if (!go) return 'end'; F.land.foods.filter(f => f.lv.includes(L)).sort((a, b) => a.m2 - b.m2).forEach(f => $(`.rankbtn[data-f="${f.id}"]`).click()); go.click(); return /whole order/.test($('#landBox').textContent) ? 'pick' : 'nocard:land'; }
          const L7 = +$('#dial [aria-pressed="true"]').dataset.lv, set = (r, n) => { const row = $(`.steprow[data-r="${r}"]`); for (let i = 0; i < 40 && +row.querySelector('.n').textContent !== n; i++) row.querySelector(+row.querySelector('.n').textContent < n ? '[data-d="1"]' : '[data-d="-1"]').click(); };
          if (name === 'eagle') { const b = $('#egBox .num'); if (!b) return 'end'; const k = document.querySelectorAll('#egChain .link:not(.wait)').length, a = C8.eagle.times[L7 - 1] ** k; $(`#egBox [data-v="${a}"]`).click(); return 'pick'; }
          if (name === 'shield') { if (!$('#shGo')) return 'end'; document.querySelectorAll('#shTools .used').forEach(b => b.click()); C8.shield.events.filter(e => e.lv.includes(L7)).forEach(e => $(`#shTools [data-e="${e.id}"]`).click()); $('#shGo').click(); return $('#shGo') ? 'nocard:shield' : 'pick'; }
          if (name === 'rescue') { if (!$('#rvGo')) return 'end'; document.querySelectorAll('#rvTools .used').forEach(b => b.click()); [['pipe', 'sewage'], ['pipe', 'sewage', 'trees', 'marsh'], ['pipe', 'sewage', 'trees', 'marsh', 'ladder']][L7 - 1].forEach(f => $(`#rvTools [data-f="${f}"]`).click()); $('#rvGo').click(); return $('#rvGo') ? 'nocard:rescue' : 'pick'; }
          if (name === 'line') { if (!$('#lnGo')) return 'end'; document.querySelectorAll('#lnTools .used').forEach(b => b.click()); T7.line.levels[L7 - 1].use.forEach(m => $(`#lnTools [data-m="${m}"]`).click()); $('#lnGo').click(); return $('#lnGo') ? 'nocard:line' : 'pick'; }
          if (name === 'compost') { if (!$('#cpGo')) return 'end'; const n = T7.compost.scoops[L7 - 1]; set('browns', 0); set('greens', 0); set('browns', n / 3 * 2); set('greens', n / 3); ['damp', 'week'].forEach(v => { const o = $(`.opt[data-v="${v}"]`); if (o) o.click(); }); $('#cpGo').click(); return $('#cpGo') ? 'nocard:compost' : 'pick'; }
          if (name === 'dig') { const n = $('#digArt .node:not(.seen)'); if (n) { n.dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; } const b = $('#digMix [data-g]'); if (!b) return 'end'; b.click(); return 'pick'; }
          if (name === 'patrol') { if (!$('#ptGo')) return 'end'; const want = [{street: 2, creek: 1}, {street: 2, creek: 3, beach: 1}, {street: 2, creek: 2, beach: 4}][L7 - 1]; ['street', 'creek', 'beach', 'sea'].forEach(k => set(k, 0)); Object.entries(want).forEach(([k, n]) => set(k, n)); $('#ptGo').click(); return $('#ptGo') ? 'nocard:patrol' : 'pick'; }
          if (name === 'tap') { const n = document.querySelectorAll('#tapArt .node.done').length; if (n >= 6) return 'end'; $(`#tapArt .node[data-s="${H.tap.stops[n].id}"]`).dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'clean') { if (!$('#clTools')) return 'end'; const J = Object.values(H.clean.jobs).find(j => j.title === $('#clTitle').textContent && j.show.length === document.querySelectorAll('.tool').length); const n = [...document.querySelectorAll('.tool i')].flatMap(i => i.textContent ? i.textContent.split(',') : []).length;
            $(`.tool[data-t="${J.order[n]}"]`).click(); return 'pick'; }
          if (name === 'cups') { const s = $('#cupR'); if (!s) return 'end'; s.value = H.cups.rounds.find(r => r.q === $('#cupBox h3').textContent).n; s.dispatchEvent(new Event('input')); $('#cupGo').click(); return /Exactly/.test($('#cupBox').textContent) ? 'pick' : 'nocard:cups'; }
          if (name === 'swap') { if (document.querySelector('.blk:disabled')) return 'end'; const plan = [['wind', 'sun', 'wind'], ['wind', 'sun', 'wind', 'sun'], ['wind', 'sun', 'hydro', 'wind']][L - 1], i = [4, 5, 0, 1].find(i => !document.querySelector(`.blk[data-i="${i}"]`).classList.contains('new')), n = document.querySelectorAll('.blk.new').length;
            $(`.blk[data-i="${i}"]`).click(); const b = $(`#swPick [data-k="${plan[n]}"]`); if (!b) return 'nocard:swap ' + n; b.click(); return 'pick'; }
          if (name === 'watts') { const go = $('#wattGo'); if (!go) return 'end'; N.watts.sets[L - 1].list.map(([id, h]) => [id, N.watts.items.find(x => x.id === id).w * (h || 1)]).sort((a, b) => a[1] - b[1]).forEach(([id]) => $(`.rankbtn[data-f="${id}"]`).click()); go.click(); return /whole order/.test($('#wattBox').textContent) ? 'pick' : 'nocard:watts'; }
          if ((name === 'ways' || name === 'fuels') && $('.found')) return 'end';
          if (name === 'clock') { const b = $('#clkNext'); if (b && b.style.display !== 'none') { b.click(); return 'pick'; } return 'end'; }
          if (name === 'roots') { const n = [...document.querySelectorAll('#rootArt .node:not(.seen)')]; if (!n.length) return 'end'; n[0].dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'carbon') { const q = $('#cq').textContent; if (/complete/.test(q)) return 'end'; const s = Z.carbon.trips[L - 1].find(s => s.q === q); if (!s) return 'nocard:' + q;
            document.querySelector(`#cch [data-a="${s.a}"]`).click(); return 'pick'; }
          if (name === 'sort' || name === 'wvc' || name === 'grains' || name === 'ways' || name === 'fuels' || name === 'bins' || name === 'helper') { const t = $('#scard .wordcard'); if (!t || /sorted/.test(t.textContent)) return 'end';
            const c = [...Z.sort.cards, ...X.wvc.cards, ...O.grains.cards, ...F.ways.cards, ...N.fuels.cards, ...T7.bins.cards, ...C8.helper.cards].find(c => c.t === t.textContent.trim()); if (!c) return 'nocard:' + t.textContent; document.querySelector(`.binbtn[data-b="${c.a}"]`).click(); return 'pick'; }
          if (name === 'quiz') { if ($('#qagain')) return 'end'; const h = $('#qbox h3').textContent.replace(/^\\d+\\. /, '');
            const q = [...Z.quiz.flat(), ...X.quiz.flat(), ...O.quiz.flat(), ...F.quiz.flat(), ...N.quiz.flat(), ...H.quiz.flat(), ...T7.quiz.flat(), ...C8.quiz.flat()].find(q => q.q === h); [...document.querySelectorAll('#qbox [data-a]')].find(b => b.dataset.a === q.a).click(); return 'pick'; }
          return 'end'; }''', name)
        if done == 'end': return
        if done.startswith('nocard'): problems.append(f'{where}: {done}'); return
    problems.append(f'{where}: did not finish')
with sync_playwright() as p:
    br = p.chromium.launch()
    for sz, (w, h) in SIZES.items():
        for scheme in ('light', 'dark'):
            pg = br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1, color_scheme=scheme)
            pg.goto(URL); pg.wait_for_timeout(300); hscroll(pg, f'{sz} {scheme} home')
            if SHOT: pg.screenshot(path=f'{SHOT}/{sz}-{scheme}-home.png', full_page=True)
            pg.close()
        pg = br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and errs.append(m.text))
        pg.goto(URL); pg.wait_for_timeout(300)
        # locked zone wiggles, crew quarters opens badges, open zone opens from the map pin
        if pg.locator('.stop.shut').count(): problems.append(f'{sz}: a deck is still shut')
        pg.click('.pin.home'); pg.wait_for_timeout(100)
        if not pg.locator('.over').count(): problems.append(f'{sz}: crew quarters pin did not open badges')
        pg.evaluate("document.querySelectorAll('.over,.toast').forEach(o=>o.remove())")
        for zid, pin, stations in ZONES:
          pg.click('#homeBtn'); pg.wait_for_timeout(100)
          pg.click(f'.pin[data-n="{pin}"]'); pg.wait_for_timeout(100)
          if pg.locator('.tiles').count() != 1: problems.append(f'{sz}: map pin {pin} did not open zone'); continue
          for L in (1, 2, 3):
            pg.click(f'#dial [data-lv="{L}"]'); pg.wait_for_timeout(50)
            for st in stations:
                pg.evaluate("document.querySelectorAll('.over,.toast').forEach(o=>o.remove())")
                pg.click(f'.tile[data-go="{st}"]'); pg.wait_for_timeout(60)
                where = f'{sz} {zid} L{L} {st}'
                if SHOT and L == 2 and st not in ('mission', 'quiz'): pg.screenshot(path=f'{SHOT}/{sz}-{st}-start.png', full_page=True)
                if st == 'mission':
                    if SHOT and L == 1: pg.screenshot(path=f'{SHOT}/{sz}-{zid}-mission.png', full_page=True)
                    pg.click('#stampDone')
                else:
                    if st == 'loop':  # one wrong tap first: the oops message should show
                        J = pg.evaluate(f'EARTH.cycles.loop.journeys[{L - 1}].stops.map(s=>s.at)')
                        wrong = next(n for n in ['snow', 'rain', 'river', 'tree', 'ground'] if n != J[0])
                        pg.locator(f'#loopArt .node[data-s="{wrong}"]').dispatch_event('click')
                        if not pg.locator('#loopFb .oops').count(): problems.append(f'{where}: no oops on wrong tap')
                    if st == 'curve':  # tap the graph: the readout should show a year
                        b = pg.locator('#cvHit').bounding_box(); pg.mouse.click(b['x'] + b['width'] * .5, b['y'] + b['height'] * .5)
                        if not pg.locator('#cvTxt').text_content().startswith(('199', '198')): problems.append(f'{where}: graph readout {pg.locator("#cvTxt").text_content()}')
                    if st == 'pollen':  # wrong ways first: no pollen yet, then (level 1) pollen from the same kind
                        r0 = pg.evaluate(f'EARTH.farming.pollen.rounds[{L - 1}][0]')
                        pg.click(f'.treebtn[data-i="{r0["g"]}"]')
                        if not pg.locator('#polFb .oops').count(): problems.append(f'{where}: no message without pollen')
                        if L == 1:
                            pg.click('.treebtn[data-i="0"]'); pg.click(f'.treebtn[data-i="{r0["g"]}"]')
                            if 'same kind' not in pg.locator('#polFb').text_content(): problems.append(f'{where}: same-kind message missing')
                    if st == 'eagle':
                        pg.click(f'#egBox .num:not([data-v="{[2, 5, 10][L - 1]}"]) >> nth=0')
                        if not pg.locator('#egFb .oops').count(): problems.append(f'{where}: wrong count not caught')
                    if st == 'shield':
                        for e in ['heal', 'all', 'deal', 'hole', 'warn', 'use']:
                            if pg.locator(f'#shTools [data-e="{e}"]').count(): pg.click(f'#shTools [data-e="{e}"]')
                        pg.click('#shGo')
                        if not pg.locator('#shFb .oops').count(): problems.append(f'{where}: backwards story not caught')
                    if st == 'rescue':
                        for f in ['stock', 'fountain'] + (['sewage', 'trees'] if L == 2 else []): pg.click(f'#rvTools [data-f="{f}"]')
                        pg.click('#rvGo')
                        if 'last' not in pg.locator('#rvFb').text_content(): problems.append(f'{where}: weak fixes not caught')
                    if st == 'line':
                        for m in ['kicker', 'magnet', 'eye', 'roller', 'hand']:
                            if pg.locator(f'#lnTools [data-m="{m}"]').count(): pg.click(f'#lnTools [data-m="{m}"]')
                        pg.click('#lnGo')
                        if not pg.locator('#lnFb .oops').count(): problems.append(f'{where}: bad order not caught')
                    if st == 'compost':
                        for _ in range([6, 9, 12][L - 1]): pg.click('.steprow[data-r="greens"] [data-d="1"]')
                        for v in ('wet', 'never'):
                            if pg.locator(f'.opt[data-v="{v}"]').count(): pg.click(f'.opt[data-v="{v}"]')
                        pg.click('#cpGo')
                        if 'stinks' not in pg.locator('#cpFb').text_content(): problems.append(f'{where}: all greens not caught')
                    if st == 'patrol':
                        for _ in range([3, 6, 8][L - 1]): pg.click('.steprow[data-r="sea"] [data-d="1"]')
                        pg.click('#ptGo')
                        if not pg.locator('#ptFb .oops').count(): problems.append(f'{where}: weak plan not caught')
                    if st == 'tap':
                        pg.locator('#tapArt .node[data-s="river"]').dispatch_event('click')
                        if not pg.locator('#tapFb .oops').count(): problems.append(f'{where}: no oops on wrong stop')
                    if st == 'clean':
                        pg.click('.tool[data-t="kill"]')
                        if 'Germs can hide' not in pg.locator('#clFb').text_content(): problems.append(f'{where}: no reason for a wrong step')
                    if st == 'drip':  # play it for real: tap when the job asks. Level 1 first wastes water, to check Try again
                        for job in range(L):
                            for go in (['waste', 'good'] if L == 1 else ['good']):
                                for _ in range(900):
                                    if pg.locator('#enext').count(): break
                                    pg.evaluate('''(waste) => { const b = document.querySelector('#drTap'); if (b && (b.getAttribute('aria-pressed') === 'true') !== (waste || b.dataset.want === '1')) b.click(); }''', go == 'waste'); pg.wait_for_timeout(40)
                                txt = pg.locator('#drBox').text_content()
                                if go == 'waste':
                                    if 'got away' not in txt: problems.append(f'{where}: waste not noticed')
                                    pg.click('#drAgain')
                                elif 'beat the goal' not in txt: problems.append(f'{where}: goal missed: {txt[:90]}')
                            if SHOT and L == 3 and job == 0: pg.screenshot(path=f'{SHOT}/{sz}-drip-result.png', full_page=True)
                            pg.click('#enext')
                    if st == 'swap':  # wrong ways first: three gas swaps are not enough, a fourth is refused (level 1), losing steady power warns (level 2)
                        for i, k in ([(0, 'wind'), (1, 'sun'), (2, 'wind'), (3, 'sun')] if L == 1 else [(6, 'wind'), (7, 'wind'), (0, 'sun'), (1, 'sun')] if L == 2 else [(0, 'hydro'), (1, 'hydro')]):
                            pg.click(f'.blk[data-i="{i}"]'); pg.click(f'#swPick [data-k="{k}"]')
                        want = {1: 'used all 3', 2: 'still, dark night', 3: 'spot for a dam'}[L]
                        if want not in pg.locator('#swFb').text_content(): problems.append(f'{where}: message missing: {want}')
                        pg.click('#swReset')
                    solve(pg, st, where)
                    if SHOT and L == 3 and st in ('loop', 'carbon', 'roots', 'blanket', 'curve', 'stripes', 'core', 'spoon', 'clock', 'flyover', 'land', 'ways', 'grid', 'swap', 'fuels', 'watts', 'tap', 'clean', 'cups', 'drip', 'bins', 'line', 'compost', 'dig', 'patrol', 'eagle', 'shield', 'rescue', 'helper'):
                        pg.screenshot(path=f'{SHOT}/{sz}-{st}-done.png', full_page=True)
                hscroll(pg, where)
                # the star pop-up must wait for the Finish button, so the last card stays readable
                if pg.locator('.over').count(): problems.append(f'{where}: pop-up opened before Finish')
                if pg.locator('#finishBtn').count() != 1: problems.append(f'{where}: no Finish button')
                else: pg.click('#finishBtn')
                won = pg.locator('.over .win').count()
                if not won: problems.append(f'{where}: no win overlay')
                pg.evaluate("document.querySelectorAll('.over').forEach(o=>o.remove())")
                pg.click('.back')  # back to zone
        stars = pg.evaluate("JSON.parse(localStorage.getItem('earthlab.v1')).stars")
        if len(stars) != 3 * sum(len(z[2]) for z in ZONES): problems.append(f'{sz}: stars {len(stars)}')
        pg.click('#starBtn'); hscroll(pg, f'{sz} badges')
        if SHOT: pg.screenshot(path=f'{SHOT}/{sz}-badges.png')
        pg.evaluate("document.querySelectorAll('.over').forEach(o=>o.remove())")
        pg.click('#adultBtn'); hscroll(pg, f'{sz} grownups')
        if SHOT: pg.screenshot(path=f'{SHOT}/{sz}-adults.png')
        pg.locator('#resetBtn').scroll_into_view_if_needed(); b = pg.locator('#resetBtn').bounding_box(); pg.mouse.move(b['x'] + 20, b['y'] + 20); pg.mouse.down(); pg.wait_for_timeout(3300); pg.mouse.up()
        if pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('earthlab.v1')).stars).length"): problems.append(f'{sz}: reset failed')
        if errs: problems.append(f'{sz}: errors {errs[:3]}')
        pg.close()
    br.close()
print(json.dumps(problems, indent=1) if problems else f'all stations pass at 3 levels: {", ".join(SIZES)}; {", ".join(z[0] for z in ZONES)}')
