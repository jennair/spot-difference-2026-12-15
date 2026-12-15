// Scene definitions for Bay 7 Diagnostics.
// Every fault is a named instrument state that changes between the
// reference scan and the live scan: a needle angle, a label number, a
// cable colour, a missing bolt. Nothing is a pixel hunt — each fault
// sits on an object big enough to point at, and harder scenes simply
// switch on more of them at once.

// Fault coordinates live in panel space: each scan panel is 596x492
// logical pixels, and (x, y) is the centre of the changed object.
export const FAULTS = [
  { id: "psi-gauge",    x: 86,  y: 92,  r: 44, label: "PSI gauge reads 47, not 42" },
  { id: "alarm-light",  x: 500, y: 66,  r: 34, label: "alarm lamp flipped to green" },
  { id: "cable-colour", x: 300, y: 66,  r: 46, label: "overhead cable turned magenta" },
  { id: "ring-bolt",    x: 215, y: 144, r: 36, label: "a reactor ring bolt is missing" },
  { id: "bay-label",    x: 448, y: 116, r: 46, label: "the bay sign now says BAY 9" },
  { id: "kettle-arm",   x: 382, y: 212, r: 56, label: "the kettle-arm swung upright" },
  { id: "console-switch", x: 170, y: 402, r: 42, label: "console switch 3 is ON" },
  { id: "wrench",       x: 520, y: 300, r: 42, label: "the big wrench moved a peg" },
  { id: "graph-screen", x: 452, y: 196, r: 50, label: "the heartbeat graph flat-lined" },
  { id: "cat-tail",     x: 512, y: 428, r: 44, label: "the cat-bot's tail points left" },
  { id: "jar-level",    x: 66,  y: 262, r: 40, label: "the blue jar drained half-way" },
  { id: "valve-wheel",  x: 268, y: 356, r: 44, label: "the valve wheel turned red" },
  { id: "hazard-stripe", x: 264, y: 452, r: 50, label: "a hazard stripe segment vanished" },
  { id: "door-sign",    x: 330, y: 120, r: 44, label: "the door sign flipped to SHUT" },
  { id: "bot-antenna",  x: 150, y: 292, r: 44, label: "the floor bot grew an antenna light" },
  { id: "coolant-tank", x: 410, y: 392, r: 48, label: "coolant bubbles rose to the top" },
];

// Six shifts in the same bay. Fault counts climb 5 -> 16 and par time
// grows with them; the palette shifts so each scene reads as a new
// corner of the workshop rather than the same picture re-used.
export const SCENES = [
  { name: "Intake Bench",    faults: 5,  parSeconds: 90,  wall: "#16283f", accent: "#2dd4bf", stars: 3 },
  { name: "Coolant Corner",  faults: 7,  parSeconds: 120, wall: "#1b2440", accent: "#38bdf8", stars: 3 },
  { name: "Tool Wall",       faults: 9,  parSeconds: 150, wall: "#241b3d", accent: "#a78bfa", stars: 2 },
  { name: "Reactor Alcove",  faults: 12, parSeconds: 190, wall: "#102a3a", accent: "#fb923c", stars: 2 },
  { name: "Night Diagnostics", faults: 14, parSeconds: 220, wall: "#0f2233", accent: "#f472b6", stars: 1 },
  { name: "Full Bay Audit",  faults: 16, parSeconds: 240, wall: "#1a1f3d", accent: "#facc15", stars: 0 },
];

// Which faults a scene switches on: a fixed, hand-picked spread so the
// early scenes use the loudest changes and later scenes add the quiet
// ones (bolt, stripe, antenna) that reward a slow second look.
const FAULT_ORDER = [
  "psi-gauge", "kettle-arm", "alarm-light", "cat-tail", "bay-label",
  "cable-colour", "graph-screen", "console-switch", "valve-wheel",
  "jar-level", "door-sign", "wrench", "ring-bolt", "hazard-stripe",
  "coolant-tank", "bot-antenna",
];

export function faultsForScene(sceneIndex) {
  const count = SCENES[sceneIndex].faults;
  const wanted = new Set(FAULT_ORDER.slice(0, count));
  return FAULTS.filter((fault) => wanted.has(fault.id));
}

export function faultById(id) {
  return FAULTS.find((fault) => fault.id === id);
}
