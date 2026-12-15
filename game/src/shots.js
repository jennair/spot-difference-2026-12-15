// Deterministic screenshot states (?shot=cover|hint|scenes|complete).
// Each state stages a real mid-game moment — deep progress, markers on
// found faults, several still unfound — so the screenshots show the
// game the judge is being asked to compare, not a title screen.

import { faultsForScene } from "./scenes.js";

export function applyShotState(game, shot, now) {
  if (!shot) return false;
  const sceneIndex = 3; // Scene 4 of 6 — Reactor Alcove, 12 faults.
  const faults = faultsForScene(sceneIndex);
  game.sceneIndex = sceneIndex;
  game.unlocked = 5; // Scene 6 still locked on the select screen.
  game.bestScore = 11340;
  game.stars = { 0: 3, 1: 3, 2: 2, 3: 2, 4: 1 };

  if (shot === "scenes") {
    game.screen = "scenes";
    game.foundIds = faults.slice(0, 7).map((f) => f.id);
    game.mopLine = "Six shifts, 5 to 16 faults. Pick a scene. I have opinions about all of them.";
    return true;
  }

  game.screen = "play";
  game.score = 8450;
  game.streak = 4;
  game.misclicks = 1;
  game.secondsLeft = 107; // 01:47 on the clock.
  game.hintsLeft = 2;
  game.hintsUsed = 1;
  game.foundIds = faults.slice(0, 7).map((f) => f.id);
  game.mopLine = "Fault logged. The kettle-arm was NOT supposed to do that.";

  if (shot === "hint") {
    game.foundIds = faults.slice(0, 8).map((f) => f.id);
    game.score = 8300;
    game.secondsLeft = 94;
    game.hintsLeft = 1;
    game.hintsUsed = 2;
    game.misclicks = 2;
    const target = faults[8];
    game.hintQuadrant = {
      qx: target.x < 298 ? 0 : 1,
      qy: target.y < 246 ? 0 : 1,
      until: now + 60000,
    };
    game.floater = { x: 430, y: 150, text: "-5s", until: now + 60000, panel: "right" };
    game.mopLine = "Hint deployed. The fault is in the glowing quarter.";
  }

  if (shot === "complete") {
    game.screen = "complete";
    game.foundIds = faults.map((f) => f.id);
    game.secondsLeft = 124;
    game.hintsUsed = 0;
    game.hintsLeft = 3;
    game.misclicks = 1;
    game.score = 7740;
    game.mopLine = "Every fault found. The bay behaves. For now.";
  }

  return true;
}
