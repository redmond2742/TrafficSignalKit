/**
 * The pedestrian crossing calculator's settings: their defaults, and making
 * whatever was saved (in the browser, or as a scenario) sane again,
 * carrying older saved settings over. Framework free, so it runs under
 * `node --test`.
 */

import { CLEARANCE_MODES, LANE_TYPES, MUTCD, presetLanes, simpleLanes, solveCrossing } from "./pedCrossing.js";

export const DEFAULTS = Object.freeze({
  kind: "signal",
  // the simple calculator: just the crossing's length...
  distance: 72,
  // ...unless it is built lane by lane, in the advanced settings
  useLanes: false,
  preset: "five-lane",
  toFarCurb: true,
  pushbutton: 6,
  speed: 3.5,
  extendedPress: false,
  extendedSpeed: 3.5,
  // WALK and flashing DON'T WALK as set, or null: worked out to the MUTCD
  walkTime: null,
  fdwTime: null,
  yellow: 4,
  redClearance: 1,
  clearanceMode: "fdw",
  lpiOn: false,
  lpi: 3,
  startUp: 3,
});

/** What is saved and set as a scenario: every setting but the lane preset (the lanes are). */
export const SAVED_FIELDS = Object.keys(DEFAULTS).filter((key) => key !== "preset");

/** The times that may be set or left to be worked out. */
const TIME_FIELDS = ["walkTime", "fdwTime"];

export const numberOr = (value, fallback) => {
  const n = Number(value);
  return value === "" || value === null || typeof value === "boolean" || !Number.isFinite(n) ? fallback : n;
};

/** A set time, or null for worked out. A cleared field comes back worked out. */
const cleanTime = (value) => numberOr(value, null);

/**
 * A complete, sane set of settings from whatever was saved (or set as a
 * scenario): anything missing or unreadable falls back to its default.
 * Lanes come back without ids.
 *
 * Settings saved before WALK and flashing DON'T WALK could be set carry
 * over: a field timing that was being checked becomes those times as set,
 * and a WALK worked out from a shorter WALK than 7 s becomes that WALK, set,
 * so nothing saved changes its numbers.
 */
export function cleanSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const key of SAVED_FIELDS) {
    const fallback = DEFAULTS[key];
    const value = src[key];
    if (TIME_FIELDS.includes(key)) out[key] = cleanTime(value);
    else if (!(key in src)) out[key] = fallback;
    else if (typeof fallback === "boolean") out[key] = !!value;
    else if (typeof fallback === "number") out[key] = value === "" ? "" : numberOr(value, fallback);
    else if (key === "kind") out[key] = value === "rrfb" ? "rrfb" : "signal";
    else if (key === "clearanceMode") out[key] = CLEARANCE_MODES.some((m) => m.id === value) ? value : fallback;
    else out[key] = fallback;
  }
  const lanes = Array.isArray(src.lanes)
    ? src.lanes
      .filter((lane) => lane && LANE_TYPES[lane.type])
      .map((lane) => ({ type: lane.type, width: numberOr(lane.width, LANE_TYPES[lane.type].width) }))
    : [];
  out.lanes = lanes.length ? lanes : presetLanes(DEFAULTS.preset);

  const older = !TIME_FIELDS.some((key) => key in src);
  if (older && src.checkExisting) {
    out.walkTime = cleanTime(src.existingWalk);
    out.fdwTime = cleanTime(src.existingFdw);
  } else if (older && "walkBase" in src) {
    const walkBase = numberOr(src.walkBase, MUTCD.walk);
    if (walkBase !== MUTCD.walk) {
      const was = solveCrossing({ ...out, walkBase });
      if (was.timing.ok) out.walkTime = was.timing.walk;
    }
  }
  return out;
}

/** Most scenarios at once: enough to weigh options, few enough to read side by side. */
export const MAX_SCENARIOS = 8;
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Saved scenarios, made sane: a letter each (no repeats), a name, full settings. */
export function cleanScenarios(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const sc of raw) {
    if (!sc || typeof sc.letter !== "string" || !/^[A-Z]$/.test(sc.letter) || seen.has(sc.letter)) continue;
    seen.add(sc.letter);
    out.push({
      letter: sc.letter,
      name: typeof sc.name === "string" ? sc.name.slice(0, 40) : "",
      settings: cleanSettings(sc.settings),
    });
  }
  return out.slice(0, MAX_SCENARIOS);
}

/** The letter after the highest one in use, or the first free one. */
export function nextLetter(scenarios) {
  const used = new Set(scenarios.map((sc) => sc.letter));
  const highest = Math.max(-1, ...scenarios.map((sc) => LETTERS.indexOf(sc.letter)));
  if (highest + 1 < LETTERS.length) return LETTERS[highest + 1];
  return [...LETTERS].find((l) => !used.has(l)) || "";
}

/** Whole lanes of the length given, about 12 ft wide, the last taking any remainder. */
export function lanesForLength(distance) {
  const lanes = simpleLanes(distance);
  if (!lanes.length) return presetLanes(DEFAULTS.preset);
  const width = Math.round(lanes[0].width * 10) / 10;
  const last = Math.round((Number(distance) - width * (lanes.length - 1)) * 10) / 10;
  return lanes.map((lane, i) => ({ type: "travel", width: i === lanes.length - 1 ? last : width }));
}
