// Game state and rules for Bay 7 Diagnostics. Pure logic, no drawing:
// the renderer reads this state, input mutates it through these
// functions, and every scoring rule lives in exactly one place.

import { SCENES, faultsForScene } from "./scenes.js";
import { mop9FindLine, mop9MissLine, mop9HintLine, mop9Verdict } from "./mop9.js";

export const PANEL = { leftX: 24, rightX: 660, y: 128, w: 596, h: 492 };

export function createGame() {
  return {
    screen: "scenes", // scenes | play | complete | failed
    sceneIndex: 3,
    foundIds: [],
    secondsLeft: 0,
    score: 0,
    streak: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    misclicks: 0,
    paused: false,
    zoom: false,
    mouse: { x: 640, y: 400 },
    crosshair: { x: 640, y: 374, active: false },
    hintQuadrant: null, // {panel: 'left'|'right', qx, qy, until}
    floater: null, // {x, y, text, until}
    shakeUntil: 0,
    mopLine: "Two scans, one bay. Find what changed. I will judge quietly.",
    lastTickSecond: -1,
    bestScore: Number(localStorage.getItem("bay7-best") || 0),
    unlocked: Number(localStorage.getItem("bay7-unlocked") || 1),
    stars: JSON.parse(localStorage.getItem("bay7-stars") || "{}"),
  };
}

export function startScene(game, sceneIndex) {
  game.screen = "play";
  game.sceneIndex = sceneIndex;
  game.foundIds = [];
  game.secondsLeft = SCENES[sceneIndex].parSeconds;
  game.score = 0;
  game.streak = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.misclicks = 0;
  game.paused = false;
  game.hintQuadrant = null;
  game.floater = null;
  game.mopLine = `Scene ${sceneIndex + 1}: ${SCENES[sceneIndex].name}. ${SCENES[sceneIndex].faults} faults. Begin.`;
}

export function faultsRemaining(game) {
  return SCENES[game.sceneIndex].faults - game.foundIds.length;
}

// A click in panel space (either panel) becomes a find, a misclick
// with a 5-second penalty, or nothing when the scene is not live.
export function registerPanelClick(game, panelX, panelY, now) {
  if (game.screen !== "play" || game.paused) return "ignored";
  const faults = faultsForScene(game.sceneIndex);
  const hit = faults.find((fault) =>
    !game.foundIds.includes(fault.id) &&
    Math.hypot(fault.x - panelX, fault.y - panelY) <= fault.r);
  if (hit) {
    game.foundIds.push(hit.id);
    game.streak += 1;
    const points = 500 + Math.round(game.secondsLeft) * 2 + (game.streak - 1) * 50;
    game.score += points;
    game.mopLine = mop9FindLine(hit.id);
    game.floater = { x: panelX, y: panelY, text: `+${points}`, until: now + 1100 };
    if (faultsRemaining(game) === 0) finishScene(game, true);
    return "found";
  }
  game.misclicks += 1;
  game.streak = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - 5);
  game.shakeUntil = now + 320;
  game.mopLine = mop9MissLine(game.misclicks);
  game.floater = { x: panelX, y: panelY, text: "-5s", until: now + 1100 };
  if (game.secondsLeft <= 0) finishScene(game, false);
  return "miss";
}

// Hint: pulse the quadrant of the live panel that holds an unfound
// fault. Costs 150 points and one of three hints; never reveals more.
export function useHint(game, now) {
  if (game.screen !== "play" || game.paused || game.hintsLeft <= 0) return false;
  const faults = faultsForScene(game.sceneIndex);
  const target = faults.find((fault) => !game.foundIds.includes(fault.id));
  if (!target) return false;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 150);
  game.hintQuadrant = {
    qx: target.x < PANEL.w / 2 ? 0 : 1,
    qy: target.y < PANEL.h / 2 ? 0 : 1,
    until: now + 2600,
  };
  game.mopLine = mop9HintLine(game.hintsUsed);
  return true;
}

export function scoreBreakdown(game) {
  const base = game.foundIds.length * 500;
  const timeBonus = Math.round(game.secondsLeft) * 10;
  const noHintBonus = game.hintsUsed === 0 ? 500 : 0;
  return { base, timeBonus, noHintBonus, total: base + timeBonus + noHintBonus };
}

export function finishScene(game, cleared) {
  game.screen = cleared ? "complete" : "failed";
  game.mopLine = mop9Verdict(game.foundIds.length, SCENES[game.sceneIndex].faults, game.secondsLeft);
  if (cleared) {
    const { total } = scoreBreakdown(game);
    game.score = Math.max(game.score, total);
    const stars = game.secondsLeft > 60 ? 3 : game.secondsLeft > 25 ? 2 : 1;
    game.stars[game.sceneIndex] = Math.max(game.stars[game.sceneIndex] || 0, stars);
    game.unlocked = Math.max(game.unlocked, Math.min(6, game.sceneIndex + 2));
    game.bestScore = Math.max(game.bestScore, game.score);
    localStorage.setItem("bay7-best", String(game.bestScore));
    localStorage.setItem("bay7-unlocked", String(game.unlocked));
    localStorage.setItem("bay7-stars", JSON.stringify(game.stars));
  }
}

// One second of clock. Returns "tick" in the final ten seconds so the
// caller can play the warning tick, "timeout" when time runs out.
export function advanceClock(game, deltaSeconds) {
  if (game.screen !== "play" || game.paused) return null;
  game.secondsLeft -= deltaSeconds;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    finishScene(game, false);
    return "timeout";
  }
  const whole = Math.ceil(game.secondsLeft);
  if (whole <= 10 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    return "tick";
  }
  return null;
}
