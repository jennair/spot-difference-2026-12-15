// Bay 7 Diagnostics — entry point. Owns the canvas, the letterboxed
// 1280x800 stage, the animation loop and the zoom lens; every other
// module has one job (scenes, art, state, HUD, input, sound, shots).

import { createGame, advanceClock } from "./game-state.js";
import { drawPlayScreen, drawSceneSelect } from "./hud.js";
import { handleClick, handleKey } from "./input.js";
import { applyShotState } from "./shots.js";
import { playTick } from "./sound.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const game = createGame();

const params = new URLSearchParams(location.search);
applyShotState(game, params.get("shot"), performance.now());

// The stage is always 1280x800 logical pixels; the window letterboxes
// around it so panel coordinates never depend on the display size.
function stageTransform() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  return {
    scale,
    offsetX: (innerWidth - 1280 * scale) / 2,
    offsetY: (innerHeight - 800 * scale) / 2,
  };
}

function toStage(clientX, clientY) {
  const { scale, offsetX, offsetY } = stageTransform();
  return { x: (clientX - offsetX) / scale, y: (clientY - offsetY) / scale };
}

canvas.addEventListener("pointermove", (event) => {
  game.mouse = toStage(event.clientX, event.clientY);
});

canvas.addEventListener("pointerdown", (event) => {
  const point = toStage(event.clientX, event.clientY);
  handleClick(game, point.x, point.y, performance.now());
  status.textContent = game.mopLine;
});

addEventListener("keydown", (event) => {
  if (event.key.startsWith("Arrow")) event.preventDefault();
  handleKey(game, event.key, performance.now());
  status.textContent = game.mopLine;
});

// Zoom lens: redraw the stage region under the mouse at 2x inside a
// ring, so small state changes can be inspected without guessing.
function drawZoomLens() {
  if (!game.zoom || game.screen === "scenes") return;
  const { x, y } = game.mouse;
  const radius = 110;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.clip();
  ctx.drawImage(canvas, x - radius / 2, y - radius / 2, radius, radius,
    x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 7);
  ctx.stroke();
}

function drawCrosshair() {
  if (!game.crosshair.active || game.screen !== "play") return;
  const { x, y } = game.crosshair;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(x, y, 24, 0, 7);
  ctx.moveTo(x - 36, y); ctx.lineTo(x - 14, y);
  ctx.moveTo(x + 14, y); ctx.lineTo(x + 36, y);
  ctx.moveTo(x, y - 36); ctx.lineTo(x, y - 14);
  ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 36);
  ctx.stroke();
}

let lastFrame = performance.now();
function frame(now) {
  const delta = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (advanceClock(game, delta) === "tick") playTick();

  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  const { scale, offsetX, offsetY } = stageTransform();
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.fillStyle = "#070f1d";
  ctx.fillRect(0, 0, innerWidth, innerHeight);
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const backdrop = ctx.createLinearGradient(0, 0, 0, 800);
  backdrop.addColorStop(0, "#0a1830");
  backdrop.addColorStop(1, "#070f1d");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, 1280, 800);

  if (game.screen === "scenes") drawSceneSelect(ctx, game);
  else drawPlayScreen(ctx, game, now);
  drawCrosshair();
  drawZoomLens();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
