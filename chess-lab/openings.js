/* Opening moves the computer knows, so games start sensibly and not always the same way.
   Standard first moves, in chess notation. The game follows a line while the moves match it. */
const OPENINGS = [
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6', 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5', 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6', 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6', 'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4', 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4', 'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bb4', 'e4 e5 Bc4 Nf6 d3 Nc6 Nf3 Bc5',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6', 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6', 'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7',
  'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7', 'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6', 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', 'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6', 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6', 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7',
  'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4', 'd4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6', 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6',
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O', 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7', 'd4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O',
  'c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5', 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7'
].map(l => l.split(' '));
/* The next move of a line that matches the game so far, or null. */
function openingMove(game) {
  const played = game.history(), fits = OPENINGS.filter(l => l.length > played.length && played.every((m, i) => m === l[i]));
  return fits.length ? fits[Math.floor(Math.random() * fits.length)][played.length] : null;
}
if (typeof module !== 'undefined') module.exports = { OPENINGS, openingMove };
