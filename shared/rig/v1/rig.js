/* Parts rig v1: rigid parts joined at pivots, assembled and animated on a canvas.
   Load with <script src="../shared/rig/v1/rig.js"></script>; it defines window.Rig.

   A kit (shared/rig/kits/<name>/) holds:
     kit.json      parts (box, joints, drawn art, optional Playground art), rig settings, layers, credits
     drawn/*.svg   Claude's drawn parts: the geometry source and the fallback
     playground/   Playground parts as transparent WebP, plus measured.json from tools/rig/cutout.py

   Rig.loadKit(url, {art}) loads a kit and runs the proportion checker. A Playground part that fails
   the checker is replaced by its drawn part, and kit.report says which and why.
   Rig.motions.pedal(kit, theta) poses the bike and rider for crank angle theta.
   Rig.clip(name) makes a motion from data in the kit (kit.clips[name]): spin, swing, bob and IK limbs, no new code.
   Rig.dress(kit, opts) makes a light copy of a loaded kit: other colours, and pictures shrunk to the size they are shown.
   Rig.player(canvas, kit, opts) draws and animates it; it pauses when hidden or off screen.

   Units: kit units, y down. The bike's rear axle is at (0, 0). Angles in degrees unless named *Rad. */
(function (root) {
  'use strict';
  var Rig = { VERSION: '1.3.0' };
  var D2R = Math.PI / 180;

  /* ---------- geometry ---------- */

  // 2-bone IK. From joint `from`, bones of length a then b, reach `to`.
  // `pick(c1, c2)` chooses between the two bend directions; default: the first bone points most forward (+x).
  // Returns {mid, a1, a2, inner, reach, straight}: mid joint, bone angles (deg), inner angle at the mid joint (deg),
  // reach as a fraction of a+b, and whether the target was out of reach (the limb then locks straight).
  function ik2(from, to, a, b, pick) {
    var dx = to[0] - from[0], dy = to[1] - from[1], d0 = Math.hypot(dx, dy);
    var d = Math.max(Math.abs(a - b) + 1e-6, Math.min(d0, a + b - 1e-6));
    var base = Math.atan2(dy, dx);
    var t = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
    var c1 = base - t, c2 = base + t;
    var a1 = pick ? pick(c1, c2) : (Math.cos(c1) >= Math.cos(c2) ? c1 : c2);
    var mid = [from[0] + a * Math.cos(a1), from[1] + a * Math.sin(a1)];
    var a2 = Math.atan2(to[1] - mid[1], to[0] - mid[0]);
    var inner = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b)))) / D2R;
    return { mid: mid, a1: a1 / D2R, a2: a2 / D2R, inner: inner, reach: d0 / (a + b), straight: d0 >= a + b };
  }
  Rig.ik2 = ik2;

  function polar(p, len, deg) { return [p[0] + len * Math.cos(deg * D2R), p[1] + len * Math.sin(deg * D2R)]; }
  function add(p, q) { return [p[0] + q[0], p[1] + q[1]]; }
  Rig.polar = polar;

  // Similarity transform that sends picture pixels P1, P2 to local points p1, p2: [a, b, c, d, e, f] for ctx.transform.
  function fit2(P1, P2, p1, p2) {
    var s = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / Math.hypot(P2[0] - P1[0], P2[1] - P1[1]);
    var r = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) - Math.atan2(P2[1] - P1[1], P2[0] - P1[0]);
    var a = s * Math.cos(r), b = s * Math.sin(r);
    return [a, b, -b, a, p1[0] - (a * P1[0] - b * P1[1]), p1[1] - (b * P1[0] + a * P1[1])];
  }
  function apply(m, P) { return [m[0] * P[0] + m[2] * P[1] + m[4], m[1] * P[0] + m[3] * P[1] + m[5]]; }

  /* ---------- loading ---------- */

  function loadImage(url) {
    return new Promise(function (ok, fail) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { fail(new Error('could not load ' + url)); };
      im.src = url;
    });
  }
  function getJSON(url, optional) {
    return fetch(url).then(function (r) {
      if (!r.ok) { if (optional) return null; throw new Error('could not load ' + url); }
      return r.json();
    }).catch(function (e) { if (optional) return null; throw e; });
  }

  // A darker copy for far-side limbs. Done once at load: canvas filters are not on every iPad.
  function shaded(img, w, h, amount) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(20,16,12,' + amount + ')';
    g.fillRect(0, 0, w, h);
    return c;
  }

  // Map a part's picture into its local units. Returns the ctx.transform matrix, or throws with a reason.
  function placeArt(part, art, meas) {
    if (art === 'cut') {
      // Cut from a whole picture: the part's origin sits at cut.origin (pixels of the cut file)
      // and its +x axis points along cut.angle (degrees, in the picture).
      var a = -part.cut.angle * D2R, ca = Math.cos(a), sa = Math.sin(a), o = part.cut.origin;
      return [ca, sa, -sa, ca, -(ca * o[0] - sa * o[1]), -(sa * o[0] + ca * o[1])];
    }
    if (art === 'drawn') {
      var bx = part.box, s = bx[2] / part.drawnImg.naturalWidth;
      return [s, 0, 0, s, bx[0], bx[1]];
    }
    var fit = part.playground.fit;
    if (fit === 'circle') {
      if (!meas.center || !meas.radius) throw new Error('no measured circle');
      var k = part.radius / meas.radius;
      return [k, 0, 0, k, -meas.center[0] * k, -meas.center[1] * k];
    }
    var names = Object.keys(fit);
    if (names.length < 2) throw new Error('fit needs two joints');
    var P1 = meas.points && meas.points[names[0]], P2 = meas.points && meas.points[names[1]];
    if (!P1 || !P2) throw new Error('joint ' + (!P1 ? names[0] : names[1]) + ' was not measured');
    return fit2(P1, P2, fit[names[0]], fit[names[1]]);
  }

  // Check a Playground part's other measured joints against the joint map: each within tol of the fit span.
  // Joints named in playground.follow (attachment points such as a saddle) may sit up to followTol away;
  // they then move to where the art has them, in part.at. Every other joint must be within tol.
  function checkJoints(name, part, m, meas, tol, followTol, lines) {
    var fit = part.playground.fit, ok = true, follow = part.playground.follow || [];
    if (fit === 'circle') {
      lines.push({ ok: true, part: name, text: name + ': circle fitted, radius ' + meas.radius.toFixed(0) + ' px → ' + part.radius + ' units' });
      return true;
    }
    var names = Object.keys(fit), span = Math.hypot(fit[names[1]][0] - fit[names[0]][0], fit[names[1]][1] - fit[names[0]][1]);
    Object.keys(meas.points || {}).forEach(function (j) {
      if (fit[j] || !part.joints[j]) return;
      var got = apply(m, meas.points[j]), want = part.joints[j];
      var err = Math.hypot(got[0] - want[0], got[1] - want[1]) / span;
      var follows = follow.indexOf(j) >= 0, lim = follows ? followTol : tol, pass = err <= lim;
      ok = ok && pass;
      if (pass && follows) part.at[j] = [got[0], got[1]];
      lines.push({ ok: pass, part: name, text: name + ': ' + j + ' off by ' + (err * 100).toFixed(1) + '% of ' + names[0] + '–' + names[1] +
        (follows ? (pass ? ', within ' + (lim * 100) + '%, so the rig uses the art\'s ' + j : ' (limit ' + (lim * 100) + '%)') : (pass ? '' : ' (limit ' + (lim * 100) + '%)')) });
    });
    return ok;
  }

  // opts.art: 'best' (Playground where it passes, drawn otherwise) or 'drawn' (drawn parts only).
  Rig.loadKit = function (url, opts) {
    opts = opts || {};
    var base = url.replace(/[^\/]*$/, '');
    var want = opts.art || 'best';
    return getJSON(url).then(function (k) {
      // A variant kit ("extends": "kit.json") takes everything from its base and replaces what it names.
      if (!k.extends) return k;
      return getJSON(base + k.extends).then(function (b) {
        Object.keys(k).forEach(function (key) {
          if (key === 'parts') Object.keys(k.parts).forEach(function (n) {
            b.parts[n] = b.parts[n] || {};
            Object.keys(k.parts[n]).forEach(function (f) { b.parts[n][f] = k.parts[n][f]; });
          });
          else if (key === 'rig' || key === 'checks') Object.keys(k[key]).forEach(function (r) { b[key][r] = k[key][r]; });
          else if (key !== 'extends') b[key] = k[key];
        });
        return b;
      });
    }).then(function (kit) {
      var anyPg = Object.keys(kit.parts).some(function (n) { return kit.parts[n].playground; });
      return Promise.all([kit, anyPg ? getJSON(base + (kit.measured || 'playground/measured.json'), true) : null]);
    }).then(function (res) {
      var kit = res[0], measured = res[1] || {};
      kit.base = base;
      kit.report = [];
      var tol = (kit.checks && kit.checks.joint_tolerance) || 0.03;
      var followTol = (kit.checks && kit.checks.follow_tolerance) || tol;
      var names = Object.keys(kit.parts);
      return Promise.all(names.map(function (name) {
        var part = kit.parts[name];
        part.name = name;
        var jobs = [];
        if (part.drawn) jobs.push(loadImage(base + part.drawn).then(function (im) { part.drawnImg = im; }));
        if (part.cut) jobs.push(loadImage(base + part.cut.file).then(function (im) { part.cutImg = im; }));
        var mname = part.playground && part.playground.measured || name;
        if (want !== 'drawn' && part.playground && measured[mname]) {
          measured[name] = measured[mname];
          jobs.push(loadImage(base + measured[name].file).then(function (im) { part.pgImg = im; }, function () { part.pgImg = null; }));
        }
        return Promise.all(jobs);
      })).then(function () {
        names.forEach(function (name) {
          var part = kit.parts[name], use = 'drawn', m;
          part.at = {};
          if (part.pgImg) {
            try {
              m = placeArt(part, 'playground', measured[name]);
              if (checkJoints(name, part, m, measured[name], tol, followTol, kit.report)) use = 'playground';
              else { part.at = {}; kit.report.push({ ok: false, part: name, text: name + ': Playground part failed the check, using the drawn part' }); }
            } catch (e) {
              kit.report.push({ ok: false, part: name, text: name + ': ' + e.message + ', using the drawn part' });
            }
          }
          if (use === 'drawn' && part.cutImg) use = 'cut';
          if (use === 'drawn') m = placeArt(part, 'drawn');
          if (use === 'cut') m = placeArt(part, 'cut');
          Object.keys(part.joints).forEach(function (j) { if (!part.at[j]) part.at[j] = part.joints[j]; });
          var img = use === 'drawn' ? part.drawnImg : use === 'cut' ? part.cutImg : part.pgImg;
          var w = img.naturalWidth, h = img.naturalHeight;
          part.use = use;
          part.img = img;
          part.m = m;
          part.dark = shaded(img, w, h, (kit.rig && kit.rig.far_shade) || 0.32);
        });
        return kit;
      });
    });
  };

  /* ---------- drawing ---------- */

  // Draw one part with its parent joint at (x, y), turned by deg. item: {part, x, y, deg, far}
  function drawPart(ctx, kit, it) {
    var p = kit.parts[it.part];
    ctx.save();
    ctx.translate(it.x, it.y);
    if (it.deg) ctx.rotate(it.deg * D2R);
    if (it.scale) ctx.scale(it.scale, it.scale);
    ctx.transform(p.m[0], p.m[1], p.m[2], p.m[3], p.m[4], p.m[5]);
    ctx.drawImage(it.far ? p.dark : p.img, 0, 0);
    ctx.restore();
  }
  Rig.drawPart = drawPart;

  function drawItems(ctx, kit, pose) {
    for (var i = 0; i < pose.items.length; i++) {
      var it = pose.items[i];
      if (it.draw) it.draw(ctx); else drawPart(ctx, kit, it);
    }
  }
  Rig.drawPose = drawItems;

  /* ---------- motions ---------- */

  Rig.motions = {};

  // Bike and rider. theta: crank angle in radians. Everything follows it:
  // chainring turns with theta, wheels with theta x gear, pedals stay level, legs by IK, a small bob of sin(2 theta).
  Rig.motions.pedal = function (kit, theta) {
    var R = kit.rig, P = kit.parts, L = kit.lengths;
    var F = P['02-frame'].at || P['02-frame'].joints;   // joints where the art in use has them
    var bb = F.bb, crank = P['04-crank-arm'].joints.pedal[0];
    var th0 = R.theta0 || 0;                      // crank angle of the source picture: the pose it shows
    var bob = (R.bob || 0) * (Math.sin(2 * theta) - Math.sin(2 * th0));
    var hip = [F.saddle[0] + R.hip_from_saddle[0], F.saddle[1] + R.hip_from_saddle[1] + bob];
    var tj = P['07-torso'].joints;
    function onTorso(v) {                         // a torso joint, turned with the torso
      var a = R.torso_lean * D2R, c = Math.cos(a), s = Math.sin(a);
      return [hip[0] + c * v[0] - s * v[1], hip[1] + s * v[0] + c * v[1]];
    }
    var shoulder = onTorso(tj.shoulder), neck = onTorso(tj.neck);
    var hand = add(F.bar, R.hand_from_bar);
    var thetaDeg = theta / D2R, turnDeg = (theta - th0) / D2R;
    var items = [], checks = [];

    function leg(t, far) {
      var pd = polar(bb, crank, t / D2R);
      var ankle = add(pd, R.ankle_from_pedal);
      var k = ik2(hip, ankle, L.thigh, L.shin);
      checks.push({ limb: far ? 'far leg' : 'near leg', ik: k });
      var f = far ? 'far-' : '';
      return [
        { key: f + 'crank', part: '04-crank-arm', x: bb[0], y: bb[1], deg: t / D2R, far: far },
        { key: f + 'pedal', part: '05-pedal', x: pd[0], y: pd[1], deg: 0, far: far },
        { key: f + 'thigh', part: '10-thigh', x: hip[0], y: hip[1], deg: k.a1, far: far },
        { key: f + 'shin', part: '11-shin', x: k.mid[0], y: k.mid[1], deg: k.a2, far: far },
        { key: f + 'shoe', part: '12-shoe', x: ankle[0], y: ankle[1], deg: 0, far: far }
      ];
    }
    function arm(far) {
      var sh = far ? add(shoulder, R.far_offset) : shoulder, hd = far ? add(hand, R.far_offset) : hand;
      var pick = R.elbow === 'down' ? function (c1, c2) { return Math.sin(c1) > Math.sin(c2) ? c1 : c2; }
                                    : function (c1, c2) { return Math.sin(c1) < Math.sin(c2) ? c1 : c2; };
      var k = ik2(sh, hd, L.upper_arm, L.forearm, pick);
      checks.push({ limb: far ? 'far arm' : 'near arm', ik: k });
      var f = far ? 'far-' : '';
      return [
        { key: f + 'upper', part: '08-upper-arm', x: sh[0], y: sh[1], deg: k.a1, far: far },
        { key: f + 'fore', part: '09-forearm-hand', x: k.mid[0], y: k.mid[1], deg: k.a2, far: far }
      ];
    }
    var chain = {
      key: 'chain',
      draw: function (ctx) {
        var rr = R.rear_cog, cr = R.chain_ring;
        ctx.save();
        ctx.strokeStyle = R.chain_color; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -rr); ctx.lineTo(bb[0], bb[1] - cr);
        ctx.moveTo(0, rr); ctx.lineTo(bb[0], bb[1] + cr);
        ctx.stroke();
        ctx.fillStyle = R.cog_color;
        ctx.beginPath(); ctx.arc(0, 0, rr, 0, 2 * Math.PI); ctx.fill();
        ctx.restore();
      }
    };
    var wheelDeg = turnDeg * R.gear;
    // Back to front (kit.rig.order can change this).
    items = items.concat(leg(theta + Math.PI, true), arm(true));
    items.push({ key: 'wheel-r', part: '01-wheel', x: 0, y: 0, deg: wheelDeg });
    items.push({ key: 'wheel-f', part: '01-wheel', x: F.front_axle[0], y: F.front_axle[1], deg: wheelDeg });
    if (R.chain !== false) items.push(chain);
    items.push({ key: 'ring', part: '03-chainring', x: bb[0], y: bb[1], deg: turnDeg });
    items.push({ key: 'frame', part: '02-frame', x: 0, y: 0, deg: 0 });
    items.push({ key: 'torso', part: '07-torso', x: hip[0], y: hip[1], deg: R.torso_lean });
    // Hips: optional parts that fill between shirt and thighs. They stay with the hip and do not turn.
    if (P['13-hips']) items.push({ key: 'hips', part: '13-hips', x: hip[0], y: hip[1], deg: 0 });
    if (P['14-hips-front']) items.push({ key: 'hips-front', part: '14-hips-front', x: hip[0], y: hip[1], deg: 0 });
    var head = add(neck, R.head_from_neck);
    items.push({ key: 'head', part: '06-head', x: head[0], y: head[1], deg: R.head_tilt || 0 });
    items = items.concat(arm(false), leg(theta, false));
    if (R.order) {
      var rank = {};
      R.order.forEach(function (k, i) { rank[k] = i; });
      items.sort(function (a, b) { return (rank[a.key] === undefined ? 99 : rank[a.key]) - (rank[b.key] === undefined ? 99 : rank[b.key]); });
    }
    return {
      items: items, checks: checks,
      anchors: { hip: hip, shoulder: shoulder, neck: neck, head: head, hand: hand, bb: bb, saddle: F.saddle, bar: F.bar, front_axle: F.front_axle },
      joints: { torso_neck: neck, head_neck: head }
    };
  };

  /* ---------- motions from data ---------- */

  // A clip is a list of moves in the kit: kit.clips[name] = {root, moves, order}. The driver p runs 0 to 2 pi and repeats.
  //   root   {at: [x, y], bob: {amp, times, phase}}: where the subject's main joint is.
  //   moves  each places one part, or one two-bone limb, in the order given (a parent before its children):
  //     {key, part, on, angle, spin | swing, far}            one part turning about its own origin
  //     {key, limb: [upper, lower, end], on, lengths, path, bend, end_angle, far}   a limb whose end follows a path
  //   on     'root', '<key>:<joint>' (a joint of a part already placed) or [x, y]
  //   relative  true: angle is measured from the parent part, as a forearm is from its upper arm
  //   spin   whole turns per cycle (keep it a whole number, or the loop will jump)
  //   swing  {amp, times, phase}: degrees either side of angle
  //   path   {kind: 'step', at, stride, lift, stance, phase}, {kind: 'circle', at, r, phase} or {kind: 'fixed', at}
  //          at is relative to the root's resting place; stance is the share of the cycle the foot is on the ground
  //   order  keys back to front; without it, parts are drawn in the order of moves
  // Phases are parts of a cycle, 0 to 1, so 0.5 is the opposite leg.
  function wave(w, p) { return w ? w.amp * Math.sin((w.times || 1) * p + 2 * Math.PI * (w.phase || 0)) : 0; }
  function pathPoint(h, p) {
    var t = p / (2 * Math.PI) + (h.phase || 0), u = t - Math.floor(t), at = h.at;
    if (h.kind === 'fixed') return { p: at, lift: 0 };
    if (h.kind === 'circle') return { p: polar(at, h.r, u * 360), lift: 0 };
    if (h.kind !== 'step') throw new Error('unknown path ' + h.kind);
    var st = h.stance || 0.6;
    if (u < st) return { p: [at[0] + h.stride * (0.5 - u / st), at[1]], lift: 0 };
    // In the air the foot starts and ends at the ground's speed, so it neither skids nor stamps.
    var v = (u - st) / (1 - st), m = -(1 - st) / st, v2 = v * v, v3 = v2 * v;
    var x = -0.5 * (2 * v3 - 3 * v2 + 1) + m * (v3 - 2 * v2 + v) + 0.5 * (-2 * v3 + 3 * v2) + m * (v3 - v2);
    var up = Math.pow(Math.sin(Math.PI * v), 2);
    return { p: [at[0] + h.stride * x, at[1] - h.lift * up], lift: up };
  }
  Rig.clip = function (name) {
    return function (kit, p) {
      var C = kit.clips && kit.clips[name];
      if (!C) throw new Error('this kit has no clip called ' + name);
      var rest = C.root.at, root = [rest[0], rest[1] + wave(C.root.bob, p)], placed = {}, items = [], checks = [];
      function where(on) {
        if (!on || on === 'root') return root;
        if (typeof on !== 'string') return on;
        var bits = on.split(':'), it = placed[bits[0]];
        if (!it) throw new Error('clip ' + name + ': ' + on + ' is used before it is placed');
        var j = kit.parts[it.part].at[bits[1]];
        if (!j) throw new Error('clip ' + name + ': no joint ' + on);
        var a = it.deg * D2R, c = Math.cos(a), s = Math.sin(a);
        return [it.x + c * j[0] - s * j[1], it.y + s * j[0] + c * j[1]];
      }
      function put(key, part, at, deg, far) { items.push(placed[key] = { key: key, part: part, x: at[0], y: at[1], deg: deg, far: !!far }); }
      C.moves.forEach(function (m) {
        var at = where(m.on);
        if (m.nudge) at = add(at, m.nudge);
        if (!m.limb) { put(m.key, m.part, at, (m.relative ? placed[m.on.split(':')[0]].deg : 0) + (m.angle || 0) + (m.spin || 0) * p / D2R + wave(m.swing, p), m.far); return; }
        var h = pathPoint(m.path, p), to = add(rest, h.p), back = m.bend === 'back';
        var k = ik2(at, to, m.lengths[0], m.lengths[1], function (c1, c2) {
          var one = Math.cos(c1) >= Math.cos(c2) ? c1 : c2, two = one === c1 ? c2 : c1;
          return back ? two : one;
        });
        checks.push({ limb: m.key + (m.joint ? ' ' + m.joint : ' leg'), ik: k });
        put(m.key + '-upper', m.limb[0], at, k.a1, m.far);
        put(m.key + '-lower', m.limb[1], k.mid, k.a2, m.far);
        if (m.limb[2]) put(m.key + '-end', m.limb[2], polar(k.mid, m.lengths[1], k.a2), (m.end_angle || 0) + (m.end_lift || 0) * h.lift, m.far);
      });
      if (C.order) {
        C.order.forEach(function (k) { if (!placed[k]) throw new Error('clip ' + name + ': order names ' + k + ', which is not placed'); });
        items.sort(function (a, b) { return C.order.indexOf(a.key) - C.order.indexOf(b.key); });
      }
      return { items: items, checks: checks, anchors: { root: root } };
    };
  };

  /* ---------- outfits and sizes ---------- */

  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  // Colour as hue (degrees), saturation and brightness (0 to 1).
  function hsv(r, g, b) {
    var x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, h = 0;
    if (d) h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, x ? d / x : 0, x / 255];
  }

  // A light copy of a loaded kit. opts.scale: screen pixels per kit unit, so big pictures are shrunk once instead of on
  // every frame. opts.recolor: [{parts, hue: [from, to], sat: [from, to], from: '#hex', to: '#hex'}]: pixels in that range
  // of hue and saturation change from one colour to the other and keep their light and dark, so outlines stay dark.
  Rig.dress = function (kit, opts) {
    var out = {}, scale = opts.scale || 0;
    Object.keys(kit).forEach(function (k) { out[k] = kit[k]; });
    out.parts = {};
    Object.keys(kit.parts).forEach(function (name) {
      var p = kit.parts[name], q = {};
      Object.keys(p).forEach(function (k) { q[k] = p[k]; });
      var w0 = p.img.naturalWidth || p.img.width, h0 = p.img.naturalHeight || p.img.height;
      var f = scale ? Math.min(1, Math.hypot(p.m[0], p.m[1]) * scale) : 1;
      var w = Math.max(1, Math.round(w0 * f)), h = Math.max(1, Math.round(h0 * f));
      // Halve in steps, so thin outlines survive a big reduction.
      var src = p.img, sw = w0, sh = h0, c, g;
      do {
        var tw = Math.max(w, Math.ceil(sw / 2)), th = Math.max(h, Math.ceil(sh / 2));
        c = document.createElement('canvas'); c.width = tw; c.height = th;
        g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(src, 0, 0, sw, sh, 0, 0, tw, th);
        src = c; sw = tw; sh = th;
      } while (sw > w || sh > h);
      (opts.recolor || []).forEach(function (rc) {
        if (rc.parts && rc.parts.indexOf(name) < 0) return;
        var A = rgb(rc.from), B = rgb(rc.to), im = g.getImageData(0, 0, w, h), d = im.data;
        for (var i = 0; i < d.length; i += 4) {
          if (!d[i + 3]) continue;
          var v = hsv(d[i], d[i + 1], d[i + 2]);
          if (v[0] < rc.hue[0] || v[0] > rc.hue[1] || v[1] < rc.sat[0] || v[1] > rc.sat[1]) continue;
          for (var j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * B[j] / A[j]);
        }
        g.putImageData(im, 0, 0);
      });
      q.img = c;
      q.m = [p.m[0] * w0 / w, p.m[1] * w0 / w, p.m[2] * h0 / h, p.m[3] * h0 / h, p.m[4], p.m[5]];
      q.dark = shaded(c, w, h, (kit.rig && kit.rig.far_shade) || 0.32);
      out.parts[name] = q;
    });
    return out;
  };

  /* ---------- proportion checker ---------- */

  // Runs the motion over a full cycle and checks limbs and joins. Returns [{ok, text}].
  Rig.checkMotion = function (kit, motion, steps) {
    var C = kit.checks || {}, out = [], n = steps || 72, worst = {};
    var maxInner = C.max_inner_angle || {}, minInner = C.min_inner_angle || 25;
    for (var i = 0; i < n; i++) {
      var pose = motion(kit, i / n * 2 * Math.PI);
      pose.checks.forEach(function (c) {
        var w = worst[c.limb] || (worst[c.limb] = { maxInner: 0, minInner: 180, straight: false, maxReach: 0 });
        w.maxInner = Math.max(w.maxInner, c.ik.inner);
        w.minInner = Math.min(w.minInner, c.ik.inner);
        w.maxReach = Math.max(w.maxReach, c.ik.reach);
        w.straight = w.straight || c.ik.straight;
      });
    }
    Object.keys(worst).forEach(function (limb) {
      var w = worst[limb], kind = /leg/.test(limb) ? 'knee' : 'elbow', lim = maxInner[kind] || 170;
      var ok = !w.straight && w.maxInner <= lim && w.minInner >= minInner;
      out.push({ ok: ok, text: limb + ': ' + kind + ' opens to ' + w.maxInner.toFixed(0) + '° at most (limit ' + lim + '°)' +
        ', closes to ' + w.minInner.toFixed(0) + '°' + (w.straight ? ', and cannot reach its target' : '') });
    });
    var parts = kit.parts;
    (C.pairs || []).forEach(function (pair) {
      var r1 = parts[pair[0]].radius, r2 = parts[pair[1]].radius, e = Math.abs(r1 - r2) / Math.max(r1, r2);
      out.push({ ok: e <= (C.pair_tolerance || 0.02), text: pair.join(' and ') + ' differ by ' + (e * 100).toFixed(1) + '%' });
    });
    return out;
  };

  /* ---------- player ---------- */

  // opts: motion (function), view [x, y, w, h] in kit units, background (CSS colour or null),
  //       rate (crank turns per second), after(ctx, pose) for effects drawn on top, ground (y of the road or null),
  //       ease (seconds; default 0.3): a new pace is reached smoothly, about 95% of the way in 3 x ease.
  Rig.player = function (canvas, kit, opts) {
    var ctx = canvas.getContext('2d');
    var theta = opts.theta || 0, target = opts.rate || 0, rate = target, running = false, raf = 0, last = 0;
    var ease = opts.ease === undefined ? 0.3 : opts.ease;
    var visible = true, onScreen = true, wanted = false;
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function size() {
      var dpr = Math.min(root.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    function draw() {
      size();
      var v = opts.view, s = Math.min(canvas.width / v[2], canvas.height / v[3]);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (opts.background) { ctx.fillStyle = opts.background; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(s, 0, 0, s, (canvas.width - v[2] * s) / 2 - v[0] * s, (canvas.height - v[3] * s) / 2 - v[1] * s);
      if (opts.before) opts.before(ctx);
      var pose = opts.motion(kit, theta);
      drawItems(ctx, kit, pose);
      if (opts.after) opts.after(ctx, pose);
      return pose;
    }
    function frame(t) {
      raf = 0;
      if (!running) return;
      var dt = last ? Math.min(0.1, (t - last) / 1000) : 0;
      last = t;
      // Ease toward the target pace: an exponential approach, so speed never jumps (ease-out, no bounce).
      rate += (target - rate) * (ease > 0 ? 1 - Math.exp(-dt / ease) : 1);
      if (Math.abs(target - rate) < 1e-4) rate = target;
      theta = (theta + 2 * Math.PI * rate * dt) % (2 * Math.PI);
      draw();
      if (rate === 0 && target === 0) { running = false; return; }   // coasted to a stop
      raf = root.requestAnimationFrame(frame);
    }
    function update() {
      var go = wanted && visible && onScreen && (rate > 0 || target > 0) && !reduce;
      if (go && !running) { running = true; last = 0; raf = root.requestAnimationFrame(frame); }
      if (!go && running) { running = false; if (raf) root.cancelAnimationFrame(raf); raf = 0; }
      if (reduce) rate = target;
    }
    function onVis() { visible = !document.hidden; update(); }
    document.addEventListener('visibilitychange', onVis);
    var io = null;
    if (root.IntersectionObserver) {
      io = new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; update(); });
      io.observe(canvas);
    }
    var ro = null;
    if (root.ResizeObserver) { ro = new ResizeObserver(function () { if (!running) draw(); }); ro.observe(canvas); }
    draw();
    return {
      start: function () { wanted = true; update(); },
      stop: function () { wanted = false; update(); },
      setRate: function (r) { target = r; if (!running) draw(); update(); },
      get rate() { return rate; },
      setTheta: function (t) { theta = t; draw(); },
      get theta() { return theta; },
      get running() { return running; },
      draw: draw,
      destroy: function () {
        wanted = false; update();
        document.removeEventListener('visibilitychange', onVis);
        if (io) io.disconnect();
        if (ro) ro.disconnect();
      }
    };
  };

  root.Rig = Rig;
})(typeof window !== 'undefined' ? window : globalThis);
