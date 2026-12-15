// Mouse and keyboard input. Clicks land on either scan panel (both
// count — the fault is the same object in both), on the HUD buttons,
// or on a scene card. Keyboard: H hint, Z zoom lens, P pause,
// R restart, Esc scene list, arrows move a crosshair, Enter clicks it.

import { PANEL, startScene, registerPanelClick, useHint } from "./game-state.js";
import { BUTTONS, SCENE_CARDS } from "./hud.js";
import { playFindChime, playMissBuzz, playHintPing, playSceneClear } from "./sound.js";

function panelPointAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) {
    return { panel: "left", px: x - PANEL.leftX, py: y - PANEL.y };
  }
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) {
    return { panel: "right", px: x - PANEL.rightX, py: y - PANEL.y };
  }
  return null;
}

export function handleClick(game, x, y, now) {
  if (game.screen === "scenes") {
    const card = SCENE_CARDS.find((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
    if (card && card.index < game.unlocked) startScene(game, card.index);
    return;
  }
  const button = BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (button) {
    if (button.id === "hint" && useHint(game, now)) playHintPing();
    else if (button.id === "zoom") game.zoom = !game.zoom;
    else if (button.id === "pause" && game.screen === "play") game.paused = !game.paused;
    else if (button.id === "scenes") game.screen = "scenes";
    else if (button.id === "restart") startScene(game, game.sceneIndex);
    else if (button.id === "next" && game.sceneIndex < 5) startScene(game, game.sceneIndex + 1);
    return;
  }
  const point = panelPointAt(x, y);
  if (!point) return;
  const result = registerPanelClick(game, point.px, point.py, now);
  if (game.floater) game.floater.panel = point.panel;
  if (result === "found") {
    playFindChime(game.streak);
    if (game.screen === "complete") playSceneClear();
  } else if (result === "miss") {
    playMissBuzz();
  }
}

export function handleKey(game, key, now) {
  const k = key.toLowerCase();
  if (k === "h" && useHint(game, now)) playHintPing();
  else if (k === "z") game.zoom = !game.zoom;
  else if (k === "p" && game.screen === "play") game.paused = !game.paused;
  else if (k === "r" && game.screen !== "scenes") startScene(game, game.sceneIndex);
  else if (k === "escape") game.screen = "scenes";
  else if (k.startsWith("arrow")) {
    game.crosshair.active = true;
    const step = 26;
    if (k === "arrowleft") game.crosshair.x -= step;
    if (k === "arrowright") game.crosshair.x += step;
    if (k === "arrowup") game.crosshair.y -= step;
    if (k === "arrowdown") game.crosshair.y += step;
    game.crosshair.x = Math.max(24, Math.min(1256, game.crosshair.x));
    game.crosshair.y = Math.max(128, Math.min(620, game.crosshair.y));
  } else if (k === "enter" && game.crosshair.active) {
    handleClick(game, game.crosshair.x, game.crosshair.y, now);
  } else if (/^[1-6]$/.test(k) && game.screen === "scenes") {
    const index = Number(k) - 1;
    if (index < game.unlocked) startScene(game, index);
  }
}
