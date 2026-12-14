/**
 * Scenarios side by side: the pedestrian times each set of settings gives
 * -- WALK, flashing DON'T WALK, the yellow and red, and the pedestrian split
 * they add up to (or an RRFB's flash time) -- each against a base, and the
 * settings that differ between them.
 *
 * Every column comes from solveCrossing, so a comparison runs the same math
 * as the live numbers. Framework free, so it runs under `node --test`.
 */

import { CLEARANCE_MODES } from "./pedCrossing.js";

const round1 = (x) => Math.round(x * 10) / 10;

/** 4, 3.5, 21.6: whole numbers without a trailing ".0". */
export const num1 = (x) => {
  const r = round1(x);
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
};

const blank = (x) => x === "" || x === null || x === undefined || !Number.isFinite(Number(x));
const show = (x, unit) => (blank(x) ? "—" : `${num1(Number(x))}${unit}`);

/** Where a late starter, stepping off as WALK ends, reaches the far side. */
export const LANDING_WORDS = {
  fdw: "before the yellow",
  yellow: "during the yellow",
  red: "during the red clearance",
  after: "after conflicting traffic is released",
};

/** The same, short enough for a table cell. */
export const LANDING_SHORT = {
  fdw: "before yellow",
  yellow: "in the yellow",
  red: "in the red",
  after: "after release",
};

/** The change from the base, to a tenth: 0 when it rounds away. */
const deltaFrom = (base) => (value) => {
  const d = round1(value - base);
  return Math.abs(d) < 0.05 ? 0 : d;
};

/*
 * The figures compared, for a signal and for an RRFB: [id, label, get,
 * extra]. An extra `isSet` marks, per column, a time that was set rather
 * than worked out.
 */
const TIME_ROWS = {
  signal: [
    ["walk", "WALK", (tm) => tm.walk, { isSet: (tm) => !!(tm.set && tm.set.walk) }],
    ["fdw", "Flashing DON'T WALK", (tm) => tm.fdw, { isSet: (tm) => !!(tm.set && tm.set.fdw) }],
    ["yellow", "Yellow", (tm) => tm.yellow],
    ["red", "Red clearance", (tm) => tm.redClearance],
    ["split", "Pedestrian split", (tm) => tm.times.release, { total: true }],
  ],
  rrfb: [
    ["startUp", "Start-up", (r) => r.startUp],
    ["crossing", "Walking across", (r) => r.crossing],
    ["flash", "Flash time", (r) => r.duration, { total: true }],
  ],
};
const MORE_ROWS = {
  signal: [
    ["minGreen", "Minimum green for the ped", (tm) => tm.minGreen],
    ["pct", "Clearance time", (tm) => tm.pct],
    ["margin", "Late starter across before conflicting green by", (tm) => tm.times.release - tm.late.arrive, { signed: true }],
    ["distance", "Crossing distance", (tm) => tm.distance, { unit: "ft" }],
  ],
  rrfb: [["distance", "Crossing distance", (r) => r.distance, { unit: "ft" }]],
};

const isIssue = (c) => !!c && (c.status === "fail" || c.status === "warn");
const worse = (a, b) => b.status === "fail" && a.status !== "fail";

/** How many checks a timing fails (a Standard) and misses (guidance). */
export function issueCounts(checks = []) {
  return {
    fail: checks.filter((c) => c.status === "fail").length,
    warn: checks.filter((c) => c.status === "warn").length,
  };
}

/**
 * Checks not met in `after` that were met in `before` (or got worse,
 * guidance to a Standard), and checks not met in `before` that now are.
 * Matched by id: the wording carries the numbers, so it changes with them.
 */
export function checkChanges(beforeChecks = [], afterChecks = []) {
  const before = new Map(beforeChecks.map((c) => [c.id, c]));
  const after = new Map(afterChecks.map((c) => [c.id, c]));
  const added = afterChecks.filter((c) => {
    if (!isIssue(c)) return false;
    const was = before.get(c.id);
    return !isIssue(was) || worse(was, c);
  });
  const resolved = beforeChecks.filter((c) => isIssue(c) && !isIssue(after.get(c.id)));
  return { added, resolved, counts: { before: issueCounts(beforeChecks), after: issueCounts(afterChecks) } };
}

/**
 * Columns of solved settings ([{ solved }], all one kind, all ok) set side
 * by side against the column at `baseIndex`.
 *
 * `rows` add up: WALK + flashing DON'T WALK + yellow + red clearance = the
 * pedestrian split, the time from the start of WALK to conflicting
 * traffic's green (for an RRFB, start-up + walking across rounds up to the
 * flash time); `total` is that last row. `more` are figures that follow
 * from them. Each row has `values` and `deltas` (from the base), one per
 * column; WALK and flashing DON'T WALK also have `set`, true where that
 * column's time was set rather than worked out. `landing` is where each column's late starter gets across;
 * `issues` what each fails and misses, and what it fails that the base
 * does not.
 */
export function compareScenarios(columns, baseIndex = 0) {
  if (!columns || !columns.length) return null;
  const kind = columns[0].solved.kind;
  const base = Math.min(Math.max(0, baseIndex), columns.length - 1);
  const pick = (col) => (kind === "rrfb" ? col.solved.rrfb : col.solved.timing);
  const timings = columns.map(pick);
  const build = ([id, label, get, extra = {}]) => {
    const { isSet, ...rest } = extra;
    const values = timings.map(get);
    const row = { id, label, unit: "s", ...rest, values, deltas: values.map(deltaFrom(values[base])) };
    if (isSet) row.set = timings.map(isSet);
    return row;
  };
  const rows = TIME_ROWS[kind].map(build);
  return {
    kind,
    base,
    rows,
    total: rows.find((r) => r.total),
    more: MORE_ROWS[kind].map(build),
    landing: kind === "signal" ? timings.map((tm) => tm.late.landing) : null,
    issues: timings.map((tm, i) => ({
      ...issueCounts(tm.checks),
      added: i === base ? [] : checkChanges(timings[base].checks, tm.checks).added,
    })),
  };
}

const modeName = (id) => (CLEARANCE_MODES.find((m) => m.id === id) || CLEARANCE_MODES[0]).short;
const kindName = (kind) => (kind === "rrfb" ? "RRFB" : "Pedestrian signal");
const onOff = (on, text) => (on ? text : "off");
const timeSet = (x) => (x === null || x === undefined ? "worked out" : show(x, " s"));

/** Settings the comparison already shows as rows of times. */
const SHOWN_AS_TIMES = new Set(["walkTime", "fdwTime", "yellow", "red"]);

/**
 * The settings that make a scenario, in words, in a fixed order:
 * [{ id, label, value, key }]. `key` decides whether two scenarios differ
 * (two lane layouts can read alike). Signal-only settings are left out for
 * an RRFB, and the RRFB's start-up for a signal: changing a setting that
 * does not apply does not make a different scenario.
 */
export function settingValues(settings, solved) {
  const st = settings || {};
  const kind = st.kind === "rrfb" ? "rrfb" : "signal";
  const out = [];
  const add = (id, label, value, key = value) => out.push({ id, label, value, key });

  add("kind", "Controlled by", kindName(kind));
  add("distance", "Crossing distance", show(solved.crossing.timedDistance, " ft"));
  if (st.useLanes) {
    const widths = solved.crossing.segments.map((s) => num1(s.width)).join("·");
    const toFar = st.toFarCurb !== false;
    add(
      "lanes",
      "Crosswalk",
      `${widths} ft${toFar ? "" : ", to the traveled way"}`,
      `lanes ${JSON.stringify((st.lanes || []).map((l) => [l.type, Number(l.width)]))} ${toFar}`,
    );
  } else {
    add("lanes", "Crosswalk", "a length");
  }
  add("speed", "Walking speed", show(st.speed, " ft/s"));
  if (kind === "rrfb") {
    add("startUp", "Start-up", show(st.startUp, " s"));
    return out;
  }
  add("extended", "Extended press", onOff(st.extendedPress, `at ${show(st.extendedSpeed, " ft/s")}`));
  add("pushbutton", "Pushbutton behind the curb", show(st.pushbutton, " ft"));
  add("walkTime", "WALK", timeSet(st.walkTime));
  add("fdwTime", "Flashing DON'T WALK", timeSet(st.fdwTime));
  add("yellow", "Yellow", show(st.yellow, " s"));
  add("red", "Red clearance", show(st.redClearance, " s"));
  add("mode", "Clearance may run", modeName(st.clearanceMode));
  add("lpi", "LPI", onOff(st.lpiOn, show(st.lpi, " s")));
  return out;
}

/** One string per scenario that is equal exactly when the settings that apply are. */
export const settingsKey = (settings, solved) =>
  settingValues(settings, solved).map((v) => v.key).join("|");

/**
 * The settings that differ from one scenario to the next: [{ label, before,
 * after }]. Between a signal and an RRFB, the change of kind stands for
 * the settings only one of them has.
 */
export function settingChanges(beforeSettings, afterSettings, beforeSolved, afterSolved) {
  const before = new Map(settingValues(beforeSettings, beforeSolved).map((v) => [v.id, v]));
  const out = [];
  for (const v of settingValues(afterSettings, afterSolved)) {
    const was = before.get(v.id);
    if (was && was.key !== v.key) out.push({ label: v.label, before: was.value, after: v.value });
  }
  return out;
}

/**
 * The settings that are not the same in every column ([{ settings,
 * solved }]), each with its value per column: [{ id, label, values }].
 * The times (WALK, flashing DON'T WALK, the yellow and red) are left out:
 * the comparison has a row for each.
 */
export function differingSettings(columns) {
  if (!columns || columns.length < 2) return [];
  const lists = columns.map((col) => settingValues(col.settings, col.solved).filter((v) => !SHOWN_AS_TIMES.has(v.id)));
  return lists[0]
    .map((first, i) => ({ first, cells: lists.map((list) => list[i]) }))
    .filter(({ first, cells }) => cells.some((c) => !c || c.id !== first.id || c.key !== first.key))
    .map(({ first, cells }) => ({ id: first.id, label: first.label, values: cells.map((c) => (c ? c.value : "—")) }));
}
