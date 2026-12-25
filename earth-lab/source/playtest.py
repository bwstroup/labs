"""Play-test Earth Lab: every Cycles station, every level, three screen sizes. Usage: python3 playtest.py [shotdir]"""
import sys, os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.join(os.path.dirname(HERE), 'index.html')
SHOT = sys.argv[1] if len(sys.argv) > 1 else None
SIZES = {'ipad-land': (1180, 820), 'ipad-port': (820, 1180), 'phone': (390, 844)}
if os.environ.get('SIZE'): SIZES = {os.environ['SIZE']: SIZES[os.environ['SIZE']]}  # run one size, so the three can run side by side
ZONES = [('cycles', 1, ['loop', 'carbon', 'roots', 'sort', 'quiz', 'mission']), ('weather', 2, ['wvc', 'blanket', 'curve', 'stripes', 'quiz', 'mission']), ('soil', 3, ['core', 'spoon', 'grains', 'clock', 'quiz', 'mission']), ('farming', 4, ['flyover', 'pollen', 'land', 'ways', 'quiz', 'mission'])]
problems = []
def hscroll(pg, where):
    w = pg.evaluate('[document.documentElement.scrollWidth, window.innerWidth]')
    if w[0] > w[1] + 1: problems.append(f'{where}: sideways scroll {w}')
def solve(pg, name, where):
    # finish a station by always picking the right answer (one wrong tap first, to check the oops path)
    for _ in range(60):
        done = pg.evaluate('''(name) => {
          const Z = EARTH.cycles, X = EARTH.weather, O = EARTH.soil, F = EARTH.farming, $ = s => document.querySelector(s), L = JSON.parse(localStorage.getItem('earthlab.v1') || '{"level":1}').level || 1;
          const next = $('#snext,#cnext,#qnext,#tnext,#pnext'); if (next) { next.click(); return 'next'; }
          const th = $('#tbox h3');
          if (th) { const all = [...X.curve.tasks.flat(), ...X.stripes.tasks.flat(), ...X.blanket.check, ...O.core.tasks.flat(), ...O.clock.tasks.flat(), ...F.flyover.tasks.flat(), ...F.pollen.tasks.flat(), ...F.land.tasks.flat(), ...F.ways.tasks.flat()], t = all.find(t => t.q === th.textContent); if (!t) return 'nocard:' + th.textContent;
            [...document.querySelectorAll('#tbox [data-a]')].find(b => b.dataset.a === t.a).click(); return 'pick'; }
          if (name === 'blanket') { const b = document.querySelector('.segbtn[aria-pressed="false"]:not([data-seen])'); if (b) { b.dataset.seen = 1; b.click(); return 'pick'; } return 'end'; }
          if (name === 'curve' || name === 'stripes') { if (name === 'stripes' && !document.querySelector('.stripe.sel')) { document.querySelector('.stripe[data-i="6"]').dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; } return 'end'; }
          if (name === 'loop') { const J = Z.loop.journeys[L - 1], k = document.querySelectorAll('#loopArt .node.done').length; if (k >= J.stops.length) return 'end';
            document.querySelector(`#loopArt .node[data-s="${J.stops[k].at}"]`).dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'core' || name === 'spoon' || name === 'flyover') { const n = [...document.querySelectorAll(`#${name}Art .node:not(.seen)`)]; if (!n.length) { const z = name === 'spoon' && document.querySelector('#zseg .segbtn[aria-pressed="false"]:not([data-seen])'); if (z) { z.dataset.seen = 1; z.click(); return 'pick'; } return 'end'; } n[0].dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'pollen') { if (/All 3/.test($('#polNo').textContent)) return 'end'; const k = +$('#polNo').textContent.match(/\\d+/)[0] - 1, r = F.pollen.rounds[L - 1][k], goal = r.trees[r.g][0];
            const i = r.trees.findIndex(([t, s], j) => j !== r.g && s === 'open' && t !== goal && t !== 'Jonagold'); $(`.treebtn[data-i="${i}"]`).click(); $(`.treebtn[data-i="${r.g}"]`).click(); return $('#pnext') ? 'pick' : 'nocard:pollen ' + k; }
          if (name === 'land') { const go = $('#landGo'); if (!go) return 'end'; F.land.foods.filter(f => f.lv.includes(L)).sort((a, b) => a.m2 - b.m2).forEach(f => $(`.rankbtn[data-f="${f.id}"]`).click()); go.click(); return /whole order/.test($('#landBox').textContent) ? 'pick' : 'nocard:land'; }
          if (name === 'ways' && $('.found')) return 'end';
          if (name === 'clock') { const b = $('#clkNext'); if (b && b.style.display !== 'none') { b.click(); return 'pick'; } return 'end'; }
          if (name === 'roots') { const n = [...document.querySelectorAll('#rootArt .node:not(.seen)')]; if (!n.length) return 'end'; n[0].dispatchEvent(new MouseEvent('click', {bubbles: true})); return 'pick'; }
          if (name === 'carbon') { const q = $('#cq').textContent; if (/complete/.test(q)) return 'end'; const s = Z.carbon.trips[L - 1].find(s => s.q === q); if (!s) return 'nocard:' + q;
            document.querySelector(`#cch [data-a="${s.a}"]`).click(); return 'pick'; }
          if (name === 'sort' || name === 'wvc' || name === 'grains' || name === 'ways') { const t = $('#scard .wordcard'); if (!t || /sorted/.test(t.textContent)) return 'end';
            const c = [...Z.sort.cards, ...X.wvc.cards, ...O.grains.cards, ...F.ways.cards].find(c => c.t === t.textContent.trim()); if (!c) return 'nocard:' + t.textContent; document.querySelector(`.binbtn[data-b="${c.a}"]`).click(); return 'pick'; }
          if (name === 'quiz') { if ($('#qagain')) return 'end'; const h = $('#qbox h3').textContent.replace(/^\\d+\\. /, '');
            const q = [...Z.quiz.flat(), ...X.quiz.flat(), ...O.quiz.flat(), ...F.quiz.flat()].find(q => q.q === h); [...document.querySelectorAll('#qbox [data-a]')].find(b => b.dataset.a === q.a).click(); return 'pick'; }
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
        pg.click('.stop[data-zone="energy"]'); pg.wait_for_timeout(100)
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
                    solve(pg, st, where)
                    if SHOT and L == 3 and st in ('loop', 'carbon', 'roots', 'blanket', 'curve', 'stripes', 'core', 'spoon', 'clock', 'flyover', 'land', 'ways'):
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
        if len(stars) != 72: problems.append(f'{sz}: stars {len(stars)}')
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
print(json.dumps(problems, indent=1) if problems else 'all stations pass at 3 levels x 3 sizes')
