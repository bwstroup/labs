/* Sound Atlas saves: one versioned record in localStorage, with a migration step.
   Written to the shape planned for shared/core/store.js, so it can move there later
   without changing what is saved.

   Record: localStorage["sa-save"] = {"v": 1, "data": {page, tlang, drills, speak, hanzi, shorthand, ...}}

   Version history
   - v0: the chat artifact (to 2026-12-05) kept one key per item: sa-page, sa-tlang, sa-drills, sa-speak, sa-hanzi.
   - v1: one record. The old keys are copied in and left in place, so the chat copy keeps its scores too. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  else root.SAStore = factory(root.localStorage);
})(typeof self !== "undefined" ? self : this, function makeStore(ls) {
  const KEY = "sa-save", VERSION = 1;
  const LEGACY = ["page", "tlang", "drills", "speak", "hanzi"];
  const read = k => { try { const v = ls.getItem(k); return v == null ? undefined : JSON.parse(v); } catch (e) { return undefined; } };
  const write = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  /* Each step takes a record at version n and returns it at version n+1. */
  const MIGRATIONS = {
    0: () => {
      const data = {};
      for (const k of LEGACY) { const v = read("sa-" + k); if (v !== undefined) data[k] = v; }
      return { v: 1, data };
    }
  };

  function load() {
    let rec = read(KEY);
    if (!rec || typeof rec !== "object" || typeof rec.v !== "number") rec = { v: 0 };
    while (rec.v < VERSION) rec = MIGRATIONS[rec.v](rec);
    if (!rec.data || typeof rec.data !== "object") rec.data = {};
    return rec;
  }
  let rec = load();
  write(KEY, rec);

  return {
    version: VERSION,
    get(k, d) { return k in rec.data ? rec.data[k] : d; },
    set(k, v) { rec.data[k] = v; write(KEY, rec); },
    /* Grown-ups reset: clears this app's saves, old keys included. */
    reset() {
      try { ls.removeItem(KEY); for (const k of LEGACY) ls.removeItem("sa-" + k); } catch (e) {}
      rec = { v: VERSION, data: {} }; write(KEY, rec);
    },
    /* For the About screen: how much is saved. */
    summary() { return Object.keys(rec.data); }
  };
});
