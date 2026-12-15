// The repair bay itself, drawn with canvas shapes. One function draws
// a whole scan panel; the live scan passes the set of fault ids that
// are switched on, and each instrument checks its own id before
// drawing — so a difference is a state toggle on a named object, never
// a second hand-drawn picture that could drift out of alignment.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size, colour, align = "center", weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawWallAndFloor(ctx, scene) {
  const grad = ctx.createLinearGradient(0, 0, 0, 492);
  grad.addColorStop(0, scene.wall);
  grad.addColorStop(0.78, "#0c1626");
  grad.addColorStop(0.79, "#1d2b3f");
  grad.addColorStop(1, "#141f30");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 596, 492);
  ctx.strokeStyle = "rgba(148,197,255,0.13)";
  ctx.lineWidth = 2;
  for (let x = 74; x < 596; x += 74) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 388); ctx.stroke(); }
  for (let y = 64; y < 388; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(596, y); ctx.stroke(); }
  ctx.fillStyle = "rgba(45,212,191,0.10)";
  ctx.fillRect(0, 386, 596, 4);
}

function drawHazardStripe(ctx, altered) {
  // Floor stripe: alternating amber/dark blocks; one block can vanish.
  for (let i = 0; i < 10; i++) {
    if (altered.has("hazard-stripe") && i === 4) continue;
    ctx.fillStyle = i % 2 ? "#f59e0b" : "#24344d";
    ctx.save();
    ctx.translate(120 + i * 36, 452);
    ctx.transform(1, 0, -0.45, 1, 0, 0);
    ctx.fillRect(-16, -11, 32, 22);
    ctx.restore();
  }
}

function drawOverheadCable(ctx, altered, scene) {
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#334155";
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(298, 74, 596, 30); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = altered.has("cable-colour") ? "#e879f9" : "#fb923c";
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.quadraticCurveTo(298, 86, 596, 42); ctx.stroke();
  ctx.fillStyle = scene.accent;
  for (const x of [70, 210, 390, 530]) { ctx.beginPath(); ctx.arc(x, 52 + Math.sin(x) * 4, 6, 0, 7); ctx.fill(); }
}

function drawPsiGauge(ctx, altered) {
  const psi = altered.has("psi-gauge") ? 47 : 42;
  ctx.fillStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(86, 92, 42, 0, 7); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "#e2e8f0"; ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 6);
    ctx.strokeStyle = i > 4 ? "#f87171" : "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(86 + Math.cos(a) * 30, 92 + Math.sin(a) * 30);
    ctx.lineTo(86 + Math.cos(a) * 37, 92 + Math.sin(a) * 37);
    ctx.stroke();
  }
  const needle = Math.PI * 0.75 + (psi / 60) * Math.PI * 1.5;
  ctx.lineWidth = 5; ctx.strokeStyle = "#facc15";
  ctx.beginPath(); ctx.moveTo(86, 92); ctx.lineTo(86 + Math.cos(needle) * 30, 92 + Math.sin(needle) * 30); ctx.stroke();
  ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(86, 92, 6, 0, 7); ctx.fill();
  label(ctx, `PSI ${psi}`, 86, 146, 19, "#fde68a");
}

function drawReactor(ctx, altered, scene) {
  // Big ring with a glowing core; one bolt on the ring can go missing.
  ctx.fillStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(196, 238, 96, 0, 7); ctx.fill();
  ctx.lineWidth = 16; ctx.strokeStyle = "#475569"; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = scene.accent;
  ctx.beginPath(); ctx.arc(196, 238, 82, 0, 7); ctx.stroke();
  const core = ctx.createRadialGradient(196, 238, 6, 196, 238, 62);
  core.addColorStop(0, "#fef9c3"); core.addColorStop(0.45, "#f59e0b"); core.addColorStop(1, "rgba(245,158,11,0.05)");
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(196, 238, 62, 0, 7); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = "rgba(12,18,32,0.75)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(196, 238, 56, 20, i * Math.PI / 3, 0, 7);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    if (altered.has("ring-bolt") && i === 6) continue;
    const a = i * Math.PI / 4 + 0.2;
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath(); ctx.arc(196 + Math.cos(a) * 96, 238 + Math.sin(a) * 96, 8, 0, 7); ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.arc(196 + Math.cos(a) * 96, 238 + Math.sin(a) * 96, 3.5, 0, 7); ctx.fill();
  }
  label(ctx, "CORE", 196, 322, 16, "#fcd34d");
}

function drawBaySign(ctx, altered) {
  roundRect(ctx, 398, 92, 104, 48, 8);
  ctx.fillStyle = "#111c2e"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#38bdf8"; ctx.stroke();
  label(ctx, altered.has("bay-label") ? "BAY 9" : "BAY 7", 450, 117, 30, "#7dd3fc", "center", 800);
}

function drawAlarmLight(ctx, altered) {
  const on = altered.has("alarm-light");
  ctx.fillStyle = "#1e293b"; ctx.fillRect(486, 84, 30, 14);
  const lamp = ctx.createRadialGradient(501, 64, 4, 501, 64, 26);
  lamp.addColorStop(0, on ? "#bbf7d0" : "#fecaca");
  lamp.addColorStop(1, on ? "#16a34a" : "#dc2626");
  ctx.fillStyle = lamp;
  ctx.beginPath(); ctx.arc(501, 64, 22, Math.PI, 0); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#e2e8f0"; ctx.stroke();
  label(ctx, on ? "OK" : "!", 501, 62, 20, "#ffffff", "center", 900);
}

function drawDoorSign(ctx, altered) {
  roundRect(ctx, 292, 96, 84, 44, 8);
  ctx.fillStyle = altered.has("door-sign") ? "#7f1d1d" : "#14532d"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#e2e8f0"; ctx.stroke();
  label(ctx, altered.has("door-sign") ? "SHUT" : "OPEN", 334, 119, 24, "#ffffff", "center", 800);
}

function drawGraphScreen(ctx, altered, scene) {
  roundRect(ctx, 402, 158, 104, 76, 8);
  ctx.fillStyle = "#07131f"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = scene.accent; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = "#4ade80";
  ctx.beginPath();
  if (altered.has("graph-screen")) {
    ctx.moveTo(410, 198); ctx.lineTo(498, 198);
  } else {
    const pts = [[410, 198], [428, 198], [438, 172], [450, 216], [460, 198], [478, 198], [488, 178], [498, 198]];
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  }
  ctx.stroke();
  label(ctx, "PULSE", 454, 222, 14, "#86efac");
}

function drawKettleArm(ctx, altered) {
  // A robot arm holding a kettle; the fault swings it upright.
  const up = altered.has("kettle-arm");
  ctx.fillStyle = "#334155";
  roundRect(ctx, 318, 300, 54, 66, 8); ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath(); ctx.arc(345, 306, 15, 0, 7); ctx.fill();
  const elbow = up ? [345, 222] : [386, 262];
  const wrist = up ? [352, 168] : [424, 238];
  ctx.lineWidth = 17; ctx.lineCap = "round"; ctx.strokeStyle = "#94a3b8";
  ctx.beginPath(); ctx.moveTo(345, 300); ctx.lineTo(elbow[0], elbow[1]); ctx.lineTo(wrist[0], wrist[1]); ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath(); ctx.arc(elbow[0], elbow[1], 13, 0, 7); ctx.fill();
  // Kettle at the wrist.
  ctx.save();
  ctx.translate(wrist[0], wrist[1]);
  ctx.rotate(up ? -0.15 : 0.5);
  ctx.fillStyle = "#38bdf8";
  roundRect(ctx, -24, -6, 48, 38, 10); ctx.fill();
  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath(); ctx.moveTo(22, 4); ctx.lineTo(42, -12); ctx.lineTo(44, 2); ctx.lineTo(24, 16); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "#bae6fd";
  ctx.beginPath(); ctx.arc(0, -8, 17, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawJarShelf(ctx, altered) {
  ctx.fillStyle = "#334155"; ctx.fillRect(22, 300, 96, 10);
  const jars = [
    { x: 42, colour: "#f472b6", level: 0.75 },
    { x: 70, colour: "#38bdf8", level: altered.has("jar-level") ? 0.3 : 0.8 },
    { x: 98, colour: "#a3e635", level: 0.55 },
  ];
  for (const jar of jars) {
    roundRect(ctx, jar.x - 13, 248, 26, 52, 6);
    ctx.fillStyle = "rgba(226,232,240,0.16)"; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = "#cbd5e1"; ctx.stroke();
    ctx.fillStyle = jar.colour;
    ctx.fillRect(jar.x - 10, 248 + 52 * (1 - jar.level), 20, 52 * jar.level - 3);
    ctx.fillStyle = "#e2e8f0"; ctx.fillRect(jar.x - 14, 242, 28, 8);
  }
  label(ctx, "FLUIDS", 70, 326, 14, "#cbd5e1");
}

function drawToolWall(ctx, altered) {
  roundRect(ctx, 478, 252, 96, 96, 8);
  ctx.fillStyle = "rgba(30,41,59,0.85)"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#64748b"; ctx.stroke();
  ctx.fillStyle = "#475569";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    ctx.beginPath(); ctx.arc(494 + c * 22, 268 + r * 22, 3, 0, 7); ctx.fill();
  }
  // The big wrench: hangs on peg 2 normally, peg 3 when faulted.
  const wx = altered.has("wrench") ? 540 : 518;
  ctx.save();
  ctx.translate(wx, 300);
  ctx.rotate(0.5);
  ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.strokeStyle = "#facc15";
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 30); ctx.stroke();
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(0, -34, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#1e293b";
  ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(13, -34); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Screwdriver and hammer stay put.
  ctx.lineWidth = 8; ctx.strokeStyle = "#f87171";
  ctx.beginPath(); ctx.moveTo(494, 282); ctx.lineTo(494, 322); ctx.stroke();
  ctx.fillStyle = "#cbd5e1"; ctx.fillRect(484, 268, 20, 12);
  ctx.lineWidth = 7; ctx.strokeStyle = "#b45309";
  ctx.beginPath(); ctx.moveTo(560, 292); ctx.lineTo(560, 330); ctx.stroke();
  label(ctx, "TOOLS", 526, 362, 14, "#cbd5e1");
}

function drawConsole(ctx, altered) {
  roundRect(ctx, 36, 366, 168, 78, 10);
  ctx.fillStyle = "#16233a"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#38bdf8"; ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 50;
    const isOn = i === 2 ? altered.has("console-switch") : i === 0;
    roundRect(ctx, x - 15, 382, 30, 40, 7);
    ctx.fillStyle = "#0b1220"; ctx.fill();
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2; ctx.stroke();
    roundRect(ctx, x - 10, isOn ? 386 : 402, 20, 16, 5);
    ctx.fillStyle = isOn ? "#4ade80" : "#64748b"; ctx.fill();
    label(ctx, String(i + 1), x, 436, 15, "#e2e8f0");
  }
  label(ctx, "SWITCHES", 66, 378, 12, "#7dd3fc", "left");
}

function drawValve(ctx, altered) {
  ctx.lineWidth = 14; ctx.strokeStyle = "#475569";
  ctx.beginPath(); ctx.moveTo(268, 492); ctx.lineTo(268, 386); ctx.stroke();
  const colour = altered.has("valve-wheel") ? "#ef4444" : "#2dd4bf";
  ctx.lineWidth = 9; ctx.strokeStyle = colour;
  ctx.beginPath(); ctx.arc(268, 356, 30, 0, 7); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + (altered.has("valve-wheel") ? 0.6 : 0);
    ctx.beginPath();
    ctx.moveTo(268 - Math.cos(a) * 28, 356 - Math.sin(a) * 28);
    ctx.lineTo(268 + Math.cos(a) * 28, 356 + Math.sin(a) * 28);
    ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(268, 356, 9, 0, 7); ctx.fill();
  label(ctx, "VALVE", 268, 404, 14, "#99f6e4");
}

function drawCoolantTank(ctx, altered) {
  roundRect(ctx, 376, 330, 68, 116, 14);
  ctx.fillStyle = "rgba(56,189,248,0.18)"; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = "#7dd3fc"; ctx.stroke();
  ctx.fillStyle = "rgba(14,165,233,0.55)";
  ctx.fillRect(380, 372, 60, 70);
  const bubbles = altered.has("coolant-tank")
    ? [[392, 352], [410, 342], [428, 356], [402, 366], [420, 372]]
    : [[392, 420], [410, 432], [428, 416], [402, 404], [420, 428]];
  ctx.fillStyle = "rgba(224,242,254,0.9)";
  for (const [x, y] of bubbles) { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
  label(ctx, "COOLANT", 410, 350, 14, "#bae6fd");
}

function drawFloorBot(ctx, altered) {
  // A small round floor bot; the fault adds a lit antenna.
  ctx.fillStyle = "#7c3aed";
  ctx.beginPath(); ctx.arc(150, 330, 30, Math.PI, 0); ctx.fill();
  ctx.fillRect(120, 330, 60, 16);
  ctx.fillStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(138, 322, 6, 0, 7); ctx.arc(162, 322, 6, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(140, 320, 2.2, 0, 7); ctx.arc(164, 320, 2.2, 0, 7); ctx.fill();
  if (altered.has("bot-antenna")) {
    ctx.lineWidth = 5; ctx.strokeStyle = "#c4b5fd";
    ctx.beginPath(); ctx.moveTo(150, 302); ctx.lineTo(150, 272); ctx.stroke();
    const glow = ctx.createRadialGradient(150, 264, 2, 150, 264, 20);
    glow.addColorStop(0, "#fef08a"); glow.addColorStop(1, "rgba(250,204,21,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(150, 264, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath(); ctx.arc(150, 264, 8, 0, 7); ctx.fill();
  }
}

function drawCatBot(ctx, altered) {
  const tailLeft = altered.has("cat-tail");
  ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.strokeStyle = "#fb923c";
  ctx.beginPath();
  ctx.moveTo(512, 446);
  ctx.quadraticCurveTo(tailLeft ? 468 : 556, 420, tailLeft ? 472 : 552, 382);
  ctx.stroke();
  ctx.fillStyle = "#fb923c";
  ctx.beginPath(); ctx.ellipse(512, 440, 34, 24, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(512, 408, 24, 0, 7); ctx.fill();
  for (const dx of [-16, 16]) {
    ctx.beginPath();
    ctx.moveTo(512 + dx - 9, 394); ctx.lineTo(512 + dx, 372); ctx.lineTo(512 + dx + 10, 394);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(503, 406, 4, 0, 7); ctx.arc(521, 406, 4, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(512, 416, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  label(ctx, "CAT-BOT", 512, 476, 13, "#fdba74");
}

function drawExtras(ctx, scene) {
  // Unchanging dressing: pipes, a clock, crates, a poster. These are
  // the honest furniture the faults hide among.
  ctx.lineWidth = 12; ctx.strokeStyle = "#3b4d68";
  ctx.beginPath(); ctx.moveTo(596, 150); ctx.lineTo(556, 150); ctx.lineTo(556, 250); ctx.stroke();
  ctx.fillStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(250, 84, 26, 0, 7); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = "#e2e8f0"; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = "#facc15";
  ctx.beginPath(); ctx.moveTo(250, 84); ctx.lineTo(250, 66); ctx.moveTo(250, 84); ctx.lineTo(264, 90); ctx.stroke();
  roundRect(ctx, 24, 150, 56, 70, 6);
  ctx.fillStyle = "#1e3a5f"; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = scene.accent; ctx.stroke();
  label(ctx, "FIX", 52, 176, 20, "#ffffff", "center", 900);
  label(ctx, "IT!", 52, 200, 20, "#ffffff", "center", 900);
  ctx.fillStyle = "#7c4a21"; ctx.fillRect(452, 452, 52, 36);
  ctx.fillStyle = "#96602c"; ctx.fillRect(462, 420, 44, 34);
  ctx.strokeStyle = "#5b3413"; ctx.lineWidth = 3;
  ctx.strokeRect(452, 452, 52, 36); ctx.strokeRect(462, 420, 44, 34);
}

// Draw one scan panel with its top-left corner at (ox, oy).
export function drawBayPanel(ctx, ox, oy, scene, alteredIds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, 596, 492);
  ctx.clip();
  ctx.translate(ox, oy);
  const altered = new Set(alteredIds);
  drawWallAndFloor(ctx, scene);
  drawExtras(ctx, scene);
  drawOverheadCable(ctx, altered, scene);
  drawPsiGauge(ctx, altered);
  drawDoorSign(ctx, altered);
  drawBaySign(ctx, altered);
  drawAlarmLight(ctx, altered);
  drawReactor(ctx, altered, scene);
  drawGraphScreen(ctx, altered, scene);
  drawJarShelf(ctx, altered);
  drawKettleArm(ctx, altered);
  drawToolWall(ctx, altered);
  drawFloorBot(ctx, altered);
  drawConsole(ctx, altered);
  drawValve(ctx, altered);
  drawCoolantTank(ctx, altered);
  drawCatBot(ctx, altered);
  drawHazardStripe(ctx, altered);
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(226,232,240,0.55)";
  ctx.strokeRect(ox + 1.5, oy + 1.5, 593, 489);
}

// A found fault: thick lime ring plus a numbered badge, drawn on both
// panels so the pair reads as one answer.
export function drawFoundMarker(ctx, cx, cy, number) {
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#0b1220";
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#a3e635";
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke();
  ctx.fillStyle = "#a3e635";
  ctx.beginPath(); ctx.arc(cx + 30, cy - 30, 15, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#0b1220"; ctx.stroke();
  label(ctx, String(number), cx + 30, cy - 29, 18, "#0b1220", "center", 900);
}

export { roundRect, label };
