// MOP-9, the bay's maintenance bot. It watches every click and says
// something about it: praise with a sting when a fault is logged, dry
// sympathy when the player pokes a healthy instrument. The lines are
// keyed to the fault that was found so the reaction always names the
// thing that actually changed.

const FIND_LINES = {
  "psi-gauge": "Fault logged. PSI 47 is showing off again.",
  "alarm-light": "Green alarm. Bold choice, whoever wired that.",
  "cable-colour": "Magenta cable. The kettle-arm was NOT consulted.",
  "ring-bolt": "One bolt short. I counted twice. Still short.",
  "bay-label": "BAY 9? We have never been BAY 9.",
  "kettle-arm": "The kettle-arm salutes nobody. Logged.",
  "console-switch": "Switch 3 was ON. It denies everything.",
  "wrench": "Wrench moved one peg. A tiny migration.",
  "graph-screen": "That graph flat-lined out of boredom.",
  "cat-tail": "The cat-bot's tail changed its mind.",
  "jar-level": "Half a jar gone. Nobody saw anything.",
  "valve-wheel": "Red valve. Subtle as a fire alarm.",
  "hazard-stripe": "A stripe walked off the floor. Logged.",
  "door-sign": "SHUT? The door was open all shift.",
  "bot-antenna": "New antenna light. He feels taller now.",
  "coolant-tank": "Bubbles at the top. The coolant is excited.",
};

const MISS_LINES = [
  "That part is innocent. I checked. Twice.",
  "Poking healthy instruments costs 5 seconds.",
  "No fault there. The bay remains smug.",
  "Bold click. Wrong, but bold.",
];

const HINT_LINES = [
  "Fine. One quadrant. Do not make it a habit.",
  "Hint deployed. The fault is in the glowing quarter.",
  "I am pointing with my whole chassis. There.",
];

export function mop9FindLine(faultId) {
  return FIND_LINES[faultId] ?? "Fault logged. Excellent eyes.";
}

export function mop9MissLine(misclicks) {
  return MISS_LINES[misclicks % MISS_LINES.length];
}

export function mop9HintLine(hintsUsed) {
  return HINT_LINES[hintsUsed % HINT_LINES.length];
}

export function mop9Verdict(found, total, secondsLeft) {
  if (found === total && secondsLeft > 60) return "All faults logged with time to spare. I may retire.";
  if (found === total) return "Every fault found. The bay behaves. For now.";
  return "Shift over. The remaining faults keep their secrets.";
}
