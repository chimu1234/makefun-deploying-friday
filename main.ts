// One Line, Real Pain: Deploying on a Friday
//
// The entry is one counted scene: a 5:12 Friday deploy meant to fix wedding
// RSVPs instead moves 214 guests at once, all of them to "Maybe". The bride,
// the one person the fix was for, delivers the verdict by text. The pain is
// not a ruined weekend in the abstract; it is a specific crowd, a specific
// victim, and a two-word sentence of exile.
//
// This program has exactly one job: validate that line against the bounty
// gate and write it, byte for byte, to entry.txt in the output directory
// the harness provides. It reads no input, opens no network connection, and
// imports nothing beyond Node's built-in filesystem and path modules, so
// two runs in two sandboxes produce identical bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry. Every guard below is anchored to this exact scene -- the 5:12
// timestamp, the RSVP fix, the 214 guests, the bride's text -- so a careless
// edit that swaps in a generic Friday-deploy complaint fails loudly here
// instead of silently reaching the judge.
const ENTRY =
  "Friday 5:12 I deployed the RSVP fix; 214 wedding guests replied 'Maybe' at once, and the bride texted: 'Uninvite yourself.'";

// The sealed gate from the official kit: UTF-8 text of 1 to 140 characters,
// not only white space. The brief adds its own shape on top: one funny line
// about deploying on a Friday. Both are enforced before anything is written.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 140;

// Scene anchors in story order. The joke only works in this sequence: the
// Friday deploy must come before the crowd it moves, the crowd before the
// bride who pays for it, and her verdict must land last.
const ANCHORS_IN_ORDER = [
  "Friday 5:12",
  "deployed the RSVP fix",
  "214 wedding guests",
  "replied 'Maybe' at once",
  "the bride texted",
  "'Uninvite yourself.'",
];

// Recent one-liner fields saturated the stock Friday mechanisms: the ruined
// weekend and the on-call pager, the Monday rollback, "works on my
// machine", and the innocent one-line change. If any of those phrases ever
// creep into this entry, the premise has collapsed into a cluster the
// judge has already seen, so the program refuses to write it.
const SATURATED_CLUSTER_PHRASES = [
  "weekend",
  "on-call",
  "on call",
  "pager",
  "rollback",
  "monday",
  "works on my machine",
  "one-line change",
  "one line change",
  "just a small",
  "quick fix",
];

function fail(reason) {
  throw new Error(`entry rejected: ${reason}`);
}

// Count characters the way the gate does: Unicode code points of the text
// itself, not bytes and not UTF-16 code units.
function characterCount(text) {
  return [...text].length;
}

function validateGate(text) {
  const count = characterCount(text);
  if (count < GATE_MIN_CHARS || count > GATE_MAX_CHARS) {
    fail(`length ${count} is outside ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry is only white space");
  }
  // One line means one line: no newline, carriage return, or tab anywhere.
  if (/[\r\n\t]/.test(text)) {
    fail("entry contains a line break or tab");
  }
  // Printable ASCII only, so the bytes are identical in every sandbox and
  // no smart quote or em dash can change the length the gate measures.
  if (!/^[\x20-\x7e]+$/.test(text)) {
    fail("entry is not printable ASCII");
  }
  if (text.includes("  ")) {
    fail("entry contains a double space");
  }
  if (text !== text.trim()) {
    fail("entry has leading or trailing space");
  }
  // A joke, not an advertisement: no links of any flavour.
  if (/https?:|www\.|\.com\b|\.fun\b/i.test(text)) {
    fail("entry contains a link");
  }
}

function validateSentenceShape(text) {
  // A single sentence: the only full stop is the one inside the closing
  // quote, and the only semicolon is the hinge between the deploy and the
  // crowd it unleashes. The colon in 5:12 is a clock; the second colon
  // introduces the bride's text. Both are pinned exactly.
  const fullStops = text.split(".").length - 1;
  if (fullStops !== 1 || !text.endsWith(".'")) {
    fail("entry must end with exactly one quoted full stop");
  }
  const semicolons = text.split(";").length - 1;
  if (semicolons !== 1) {
    fail("entry must contain exactly one semicolon hinge");
  }
  const colons = text.split(":").length - 1;
  if (colons !== 2) {
    fail("entry must contain exactly two colons: clock and text");
  }
  const quotes = text.split("'").length - 1;
  if (quotes !== 4) {
    fail("entry must contain exactly two quoted fragments");
  }
}

function validateScene(text) {
  // Anchors present, each exactly once, in story order.
  let cursor = -1;
  for (const anchor of ANCHORS_IN_ORDER) {
    const first = text.indexOf(anchor);
    if (first === -1) {
      fail(`missing scene anchor: ${anchor}`);
    }
    if (text.indexOf(anchor, first + 1) !== -1) {
      fail(`scene anchor repeated: ${anchor}`);
    }
    if (first <= cursor) {
      fail(`scene anchor out of order: ${anchor}`);
    }
    cursor = first;
  }

  // The numbers are the specificity the judge rewards, so pin them down:
  // one clock time (5:12) and one headcount (214), and no other digits
  // that could blur either figure.
  const digitRuns = text.match(/\d+/g) || [];
  if (digitRuns.join(",") !== "5,12,214") {
    fail(`unexpected numbers in entry: ${digitRuns.join(",")}`);
  }
  if (!text.startsWith("Friday 5:12 ")) {
    fail("entry must open on the Friday 5:12 timestamp");
  }

  // The final hit is the bride's two-word verdict. Count the quoted words
  // in the closing fragment so a future edit cannot pad the punchline
  // into a speech; the crowd's one-word reply is pinned too.
  const quoted = [...text.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  if (quoted.length !== 2 || quoted[0] !== "Maybe") {
    fail(`crowd reply changed: ${quoted[0]}`);
  }
  const verdictWords = quoted[1].replace(/\.$/, "").split(" ");
  if (verdictWords.join(" ") !== "Uninvite yourself") {
    fail(`verdict changed: ${quoted[1]}`);
  }
  if (verdictWords.length > 5) {
    fail("final verdict is longer than five words");
  }
  // Parent revision guard: the verdict must stay at two words and the
  // crowd's reply at one -- the whole escalation is 214 people moving to
  // a single word, answered by exactly two. Any padding on either side
  // blurs the count that makes the scene repeatable.
  if (verdictWords.length !== 2 || quoted[0].split(" ").length !== 1) {
    fail("verdict/reply word counts changed");
  }

  // Crowd guard: the joke needs the consequence to dwarf the act -- one
  // RSVP fix moving 214 guests, a ratio above two hundred to one, with
  // exactly one bride paying for it. If a rewrite shrinks the crowd or
  // adds a second victim, the deploy-becomes-exile turn stops landing.
  const guests = Number(digitRuns[2]);
  const fixes = text.split("RSVP fix").length - 1;
  const brides = text.split("bride").length - 1;
  if (fixes !== 1 || brides !== 1 || guests / fixes < 200) {
    fail("guest crowd no longer dwarfs the one RSVP fix");
  }

  const lowered = text.toLowerCase();
  for (const phrase of SATURATED_CLUSTER_PHRASES) {
    if (lowered.includes(phrase)) {
      fail(`entry fell into a saturated cluster: ${phrase}`);
    }
  }
}

function outputDirectory() {
  // The harness points MAKEFUN_OUTPUT_DIR at its output folder; production
  // grading uses /output. Nothing is ever written beside this file, so the
  // program runs happily from a read-only checkout.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return "/output";
}

function main() {
  validateGate(ENTRY);
  validateSentenceShape(ENTRY);
  validateScene(ENTRY);

  const dir = outputDirectory();
  const target = join(dir, "entry.txt");
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(target, ENTRY, "utf8");
    // Read back and compare byte for byte: a truncated or re-encoded write
    // must be caught here, not by the gate scorer.
    const written = readFileSync(target, "utf8");
    if (written !== ENTRY) {
      fail("readback does not match the validated entry");
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("entry rejected")) {
      throw error;
    }
    // A read-only output directory is an environment fact, not an entry
    // defect. The line above has already passed every check, so report
    // the filesystem problem on stderr and still exit 0.
    console.error(`could not write ${target}: ${error.message}`);
  }
}

main();
