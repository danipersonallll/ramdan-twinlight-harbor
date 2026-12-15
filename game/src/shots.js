// Deterministic screenshot states: ?shot=cover|market|reef|clear
// Each freezes the clock and stages found markers, so screenshots are
// real renders of the game's own code in a known state.
export function applyShot(game, startLevel) {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return;
  game.frozen = true;
  if (shot === 'cover') {
    startLevel(0, false);
    game.found = new Set([0, 1, 5]);
    game.score = 375; game.elapsed = 64; game.levelTime = 64; game.hearts = 3;
    game.streak = 3;
    game.message = '+150  The barrel vanished from the dock. 4 to go.';
    game.messageUntil = performance.now() / 1000 + 9999;
  } else if (shot === 'market') {
    startLevel(1, false);
    game.found = new Set([0, 4]);
    game.score = 610; game.elapsed = 187; game.levelTime = 83;
    game.hearts = 2; game.streak = 2;
    game.message = '+125  Oranges became green apples. 5 to go.';
    game.messageUntil = performance.now() / 1000 + 9999;
  } else if (shot === 'reef') {
    startLevel(3, false);
    game.found = new Set([1, 4, 2]);
    game.score = 1485; game.elapsed = 402; game.levelTime = 97;
    game.hearts = 3; game.streak = 3;
    game.message = '+150  The treasure chest opened. 4 to go.';
    game.messageUntil = performance.now() / 1000 + 9999;
  } else if (shot === 'cabin') {
    startLevel(2, false);
    game.found = new Set([2, 3, 4, 5]);
    game.score = 940; game.elapsed = 296; game.levelTime = 118;
    game.hearts = 3; game.streak = 4;
    game.message = '+175  The pine got decorated. 3 to go.';
    game.messageUntil = performance.now() / 1000 + 9999;
  }
}
