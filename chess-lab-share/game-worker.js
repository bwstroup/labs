/* The computer opponent. It runs beside the page, so the board never freezes while it thinks.
   It gets { id, fen, level }. After each round of thinking it posts { id, from, to, done }: its best move so far.
   The page checks every answer with chess.js, and uses the best move so far when time runs out. */
importScripts('engine/js-chess-engine.js');
const { AIEngine } = JsChessEngine.load('ai/AIEngine'), { parseFEN } = JsChessEngine.load('utils/fen'), { indexToSquare } = JsChessEngine.load('utils/conversion');
const TABLE_MB = { 1: .25, 2: .5, 3: 2, 4: 8, 5: 16 };
const ENOUGH_MS = 400; // no new round after this long; each round takes several times longer than the last
const brain = new AIEngine();
onmessage = e => {
  const { id, fen, level } = e.data, start = Date.now();
  const board = parseFEN(fen), L = AIEngine.getLevelDepth(level), full = brain.getAdaptiveDepth(board, L.baseDepth, L.extendedDepth);
  for (let depth = Math.min(2, full); depth <= full; depth++) {
    // The engine's own "randomness" stays at 0. Above level 1 it compares rough scores and can pick a bad move.
    const m = brain.findBestMove(board, level, TABLE_MB[level], { base: depth, extended: 0 }, level === 1 ? 15 : 0);
    const done = !m || depth === full || Date.now() - start > ENOUGH_MS;
    postMessage({ id, done, ...(m ? { from: indexToSquare(m.from).toLowerCase(), to: indexToSquare(m.to).toLowerCase() } : {}) });
    if (done) return;
  }
};
