/**
 * Pedestrian crossing times: WALK, flashing DON'T WALK and RRFB flash time.
 *
 * The rules are the 2023 MUTCD's (the 11th Edition), Section 4I.06 unless
 * another section is named, checked against California's 2026 edition of it.
 * Paragraph numbers ("¶07") are that section's. In short:
 *
 *   - Pedestrian clearance time (PCT): a pedestrian who leaves the curb as
 *     WALK ends reaches the far side of the traveled way at 3.5 ft/s (¶07).
 *     Slower where slow walkers or wheelchair users routinely cross (¶10);
 *     up to 4 ft/s only where an extended pushbutton press gives slower
 *     pedestrians more time (¶08), which needs the R10-32P plaque
 *     (4I.05 ¶18).
 *   - Flashing DON'T WALK plus the steady DON'T WALK buffer that follows it
 *     must add up to at least the PCT, the buffer must run at least 2 s
 *     before conflicting traffic is released, and it may not start later
 *     than the red clearance (¶04, a Standard). So the PCT may run into the
 *     yellow and the red clearance, but no further.
 *   - WALK at least 7 s (¶11), or as short as 4 s where pedestrian volumes
 *     and characteristics allow (¶12); with a leading pedestrian interval,
 *     the LPI plus 7 s (¶24).
 *   - WALK plus clearance lets a pedestrian who leaves the pushbutton (or a
 *     point 6 ft behind the curb) as WALK starts reach the far side at
 *     3 ft/s, any shortfall going on the WALK (¶14).
 *   - An LPI of at least 3 s that lets pedestrians cross at least one lane
 *     of traffic before turning traffic is released (¶22).
 *   - A countdown display wherever flashing DON'T WALK runs over 7 s
 *     (4I.04 ¶01).
 *   - An RRFB flashes for a set time after each push (4L.03 ¶01), based on
 *     the PCT procedure above (¶03), and may add time for a pedestrian to
 *     see that drivers are yielding (¶04). Each push restarts it (¶05).
 *
 * Time zero is the start of WALK (the start of the LPI, if there is one).
 * Distances are feet from the near curb.
 *
 * Framework free, so it runs under `node --test`.
 */

const EPS = 1e-9;

/** Whole seconds, rounded up, without 21.000000001 becoming 22. */
export const ceilSeconds = (x) => Math.ceil(x - EPS);

/** A number, or NaN for a blank field (SliderField emits "" when cleared). */
const num = (value) =>
  value === "" || value === null || value === undefined ? NaN : Number(value);

/** The figures the rules above use. */
export const MUTCD = Object.freeze({
  speed: 3.5, // ¶07
  fastestSpeed: 4, // ¶08, with an extended pushbutton press
  totalSpeed: 3, // ¶14
  californiaSpeed: 2.8, // California's ¶10a, older or disabled pedestrians
  walk: 7, // ¶11
  shortestWalk: 4, // ¶12
  lpiWalk: 7, // ¶24: the LPI plus this
  buffer: 2, // ¶04
  lpi: 3, // ¶22
  countdownOver: 7, // 4I.04 ¶01
  pushbutton: 6, // ¶14, where there is no pushbutton
});

/**
 * What a crosswalk is made of.
 *
 * `traffic`: a lane of traffic, for the LPI's "at least one lane" (¶22).
 * `traveledWay`: part of the traveled way, which the clearance time is
 * measured across (¶07). The MUTCD's traveled way leaves out shoulders and
 * parking lanes; a bike lane carries vehicles, so it stays in.
 */
export const LANE_TYPES = Object.freeze({
  travel: { label: "Travel lane", short: "Travel", width: 12, traffic: true, traveledWay: true },
  turn: { label: "Turn lane", short: "Turn", width: 12, traffic: true, traveledWay: true },
  bike: { label: "Bike lane", short: "Bike", width: 6, traffic: false, traveledWay: true },
  parking: { label: "Parking lane", short: "Parking", width: 8, traffic: false, traveledWay: false },
  shoulder: { label: "Shoulder", short: "Shoulder", width: 6, traffic: false, traveledWay: false },
  median: { label: "Median", short: "Median", width: 6, traffic: false, traveledWay: true },
});

export const laneType = (type) => LANE_TYPES[type] || LANE_TYPES.travel;

/** Starting points for the crosswalk, near curb first. */
export const CROSSING_PRESETS = [
  { id: "two-lane", label: "2 lanes + parking", lanes: ["parking", "travel", "travel", "parking"] },
  { id: "four-lane", label: "4 lanes", lanes: ["travel", "travel", "travel", "travel"] },
  {
    id: "five-lane",
    label: "5 lanes + bike lanes",
    lanes: ["bike", "travel", "travel", "turn", "travel", "travel", "bike"],
  },
  {
    id: "divided",
    label: "6 lanes, divided",
    lanes: ["travel", "travel", "travel", "turn", "median", "turn", "travel", "travel", "travel"],
  },
];

/** A preset's lanes at their usual widths. */
export function presetLanes(id) {
  const preset = CROSSING_PRESETS.find((p) => p.id === id) || CROSSING_PRESETS[0];
  return preset.lanes.map((type) => ({ type, width: LANE_TYPES[type].width }));
}

/**
 * The crosswalk laid out from the near curb.
 *
 * `timedDistance` is what the clearance time is worked out over: the far
 * curb, or with `toFarCurb` off, the far side of the traveled way -- which
 * leaves out a far-side parking lane or shoulder, as ¶07 is worded. A
 * near-side one stays in: the pedestrian leaves from the curb.
 */
export function crossingGeometry(lanes, { toFarCurb = true } = {}) {
  const segments = [];
  let x = 0;
  for (const lane of lanes || []) {
    const width = num(lane.width);
    if (!(width > 0)) continue;
    const seg = { type: lane.type, width, x0: x, x1: x + width };
    // lanes made up for a crossing given only as a length (simpleLanes)
    if (lane.assumed) seg.assumed = true;
    segments.push(seg);
    x += width;
  }
  const curbToCurb = x;
  let traveledEnd = curbToCurb;
  for (let i = segments.length - 1; i >= 0; i--) {
    if (laneType(segments[i].type).traveledWay) break;
    traveledEnd = segments[i].x0;
  }
  const firstTraffic = segments.find((s) => laneType(s.type).traffic) || null;
  return {
    segments,
    curbToCurb,
    traveledEnd,
    farSideExcluded: curbToCurb - traveledEnd,
    timedDistance: toFarCurb ? curbToCurb : traveledEnd,
    // the LPI should get pedestrians past this (¶22)
    firstTrafficEdge: firstTraffic ? firstTraffic.x1 : null,
    trafficLanes: segments.filter((s) => laneType(s.type).traffic).length,
  };
}

/** Where a pedestrian is at time t: waiting until `start`, then walking. */
export function positionAt(t, { start, from, to, speed }) {
  if (t <= start) return from;
  return Math.min(to, from + (t - start) * speed);
}

/** How much of the yellow and red clearance the clearance time may use. */
export const CLEARANCE_MODES = [
  { id: "fdw", label: "Flashing DON'T WALK only", short: "FDW only" },
  { id: "yellow", label: "Into the yellow", short: "+ yellow" },
  { id: "yellow-red", label: "Into the yellow and red clearance", short: "+ yellow + red" },
];

export function countedTime(mode, yellow, redClearance) {
  if (mode === "yellow") return yellow;
  if (mode === "yellow-red") return yellow + redClearance;
  return 0;
}

const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const f2 = (x) => x.toFixed(2);
const ft = (x) => `${Math.round(x)} ft`;
const s = (x) => `${f1(x)} s`;

/** The walking-speed check, shared by signals and RRFBs. */
function speedCheck(speed, { extendedPress = false, rrfb = false } = {}) {
  if (speed > MUTCD.fastestSpeed + EPS) {
    return {
      id: "speed",
      status: "fail",
      text: `${f1(speed)} ft/s is faster than the MUTCD ever allows: 4 ft/s is the most, and only with an extended pushbutton press.`,
      ref: "4I.06 ¶08",
    };
  }
  if (speed > MUTCD.speed + EPS) {
    if (rrfb) {
      return {
        id: "speed",
        status: "fail",
        text: `${f1(speed)} ft/s leans on an extended pushbutton press, a pedestrian signal feature. Time an RRFB at 3.5 ft/s or slower.`,
        ref: "4L.03 ¶03, 4I.06 ¶08",
      };
    }
    return extendedPress
      ? {
          id: "speed",
          status: "pass",
          text: `${f1(speed)} ft/s, on engineering judgment: allowed where an extended pushbutton press gives slower pedestrians more time.`,
          ref: "4I.06 ¶08",
        }
      : {
          id: "speed",
          status: "fail",
          text: `Faster than 3.5 ft/s needs an extended pushbutton press for slower pedestrians, signed with the R10-32P plaque. Turn it on below, or slow down.`,
          ref: "4I.06 ¶08, 4I.05 ¶18",
        };
  }
  if (speed < MUTCD.speed - EPS) {
    return {
      id: "speed",
      status: "pass",
      text:
        speed <= MUTCD.californiaSpeed + EPS
          ? `${f1(speed)} ft/s: slower than 3.5, as suits a crossing that older or disabled pedestrians routinely use. California asks for 2.8 ft/s there.`
          : `${f1(speed)} ft/s: slower than 3.5, as the MUTCD asks where slower walkers or wheelchair users routinely cross.`,
      ref: speed <= MUTCD.californiaSpeed + EPS ? "4I.06 ¶10, CA ¶10a" : "4I.06 ¶10",
    };
  }
  return { id: "speed", status: "pass", text: "3.5 ft/s, the MUTCD's walking speed.", ref: "4I.06 ¶07" };
}

/**
 * Where a pedestrian's arrival lands among the closing intervals.
 * "fdw": before the yellow; "yellow", "red": into those; "after": once
 * conflicting traffic has been released, which the Standard rules out.
 */
export function landing(arrive, times) {
  if (arrive <= times.yellowStart + EPS) return "fdw";
  if (arrive <= times.redStart + EPS) return "yellow";
  if (arrive <= times.release + EPS) return "red";
  return "after";
}

/**
 * Timing for a pedestrian signal, and how it measures up.
 *
 * input:
 *   distance        ft, what the clearance time is worked over
 *   speed           ft/s, the design walking speed
 *   pushbutton      ft behind the curb the pushbutton stands (6 if none)
 *   walkBase        s of WALK with traffic moving a worked-out WALK starts
 *                   from: the MUTCD's 7 (or the 4 s option)
 *   yellow          s, the parallel phase's yellow change interval
 *   redClearance    s, its red clearance
 *   clearanceMode   "fdw" | "yellow" | "yellow-red", see CLEARANCE_MODES
 *   lpi             s of leading pedestrian interval; 0 or absent for none
 *   firstTrafficEdge ft to the far edge of the first lane of traffic
 *   extendedPress   an extended pushbutton press is installed
 *   extendedSpeed   ft/s, the speed an extended press is timed for
 *   override        { walk, fdw }: either or both set, to use instead of
 *                   working them out (null or absent: worked out)
 *
 * The parallel phase is taken to go yellow the moment flashing DON'T WALK
 * ends: the worst case, and what a phase that gaps out does.
 */
export function pedSignalTiming(input = {}) {
  const D = num(input.distance);
  const v = num(input.speed);
  const setback = num(input.pushbutton);
  const walkBase = num(input.walkBase);
  const Y = num(input.yellow);
  const R = num(input.redClearance);
  const lpi = input.lpi ? num(input.lpi) : 0;
  const mode = CLEARANCE_MODES.some((m) => m.id === input.clearanceMode) ? input.clearanceMode : "fdw";
  const override = input.override || null;
  const given = (x) => x !== null && x !== undefined;
  const walkSet = !!override && given(override.walk);
  const fdwSet = !!override && given(override.fdw);

  const errors = [];
  if (!(D > 0)) errors.push("Enter the crosswalk length.");
  if (!(v > 0)) errors.push("Enter a walking speed.");
  if (!(setback >= 0)) errors.push("Enter how far behind the curb the pushbutton is (0 or more).");
  if (!(walkBase > 0)) errors.push("Enter a WALK time.");
  if (!(Y > 0)) errors.push("Enter the yellow change interval.");
  if (!(R >= 0)) errors.push("Enter the red clearance (0 if there is none).");
  if (!(lpi >= 0)) errors.push("Enter the leading pedestrian interval, or turn it off.");
  if (input.extendedPress && !(num(input.extendedSpeed) > 0)) {
    errors.push("Enter the walking speed an extended press is timed for.");
  }
  if (walkSet && !(num(override.walk) > 0)) errors.push("Enter the WALK time.");
  if (fdwSet && !(num(override.fdw) > 0)) errors.push("Enter the flashing DON'T WALK time.");
  if (walkSet && num(override.walk) > 0 && lpi > 0 && !(num(override.walk) > lpi)) {
    errors.push("The WALK time includes the LPI, so it has to be longer than the LPI.");
  }
  if (errors.length) return { ok: false, errors };

  const counted = countedTime(mode, Y, R);
  const buffer = Y + R;
  const pct = D / v;

  // Worked out: flashing DON'T WALK covers what the yellow and red don't...
  const fdwExact = Math.max(pct - counted, 0);
  const fdwCalc = Math.max(1, ceilSeconds(fdwExact));
  const fdw = fdwSet ? num(override.fdw) : fdwCalc;
  // ...and WALK is the LPI plus 7 (or the shorter WALK), plus whatever the
  // 3 ft/s pedestrian from the pushbutton still needs after the flashing
  // DON'T WALK there is, worked out or set (¶14).
  const totalNeeded = (D + setback) / MUTCD.totalSpeed;
  const walkFloor = lpi + walkBase;
  const walkExtra = Math.max(0, totalNeeded - (walkFloor + fdw + counted));
  const walkCalc = ceilSeconds(walkFloor + walkExtra);
  const walk = walkSet ? num(override.walk) : walkCalc;

  const times = {
    greenStart: lpi,
    fdwStart: walk,
    yellowStart: walk + fdw,
    redStart: walk + fdw + Y,
    release: walk + fdw + Y + R,
  };

  // The pedestrian who steps off the curb as WALK ends: the one the
  // clearance time is for.
  const late = { start: walk, from: 0, to: D, speed: v, arrive: walk + pct };
  late.landing = landing(late.arrive, times);
  late.toGoAtYellow = D - positionAt(times.yellowStart, late);
  late.toGoAtRed = D - positionAt(times.redStart, late);
  late.toGoAtRelease = D - positionAt(times.release, late);

  // The slower pedestrian of ¶14, from the pushbutton as WALK starts.
  const slow = { start: 0, from: -setback, to: D, speed: MUTCD.totalSpeed, arrive: totalNeeded };
  slow.landing = landing(slow.arrive, times);
  slow.toGoAtRelease = D - positionAt(times.release, slow);

  // The pedestrian who steps off as WALK starts: where the LPI gets them.
  let lead = null;
  if (lpi > 0) {
    const target = input.firstTrafficEdge > 0 ? Number(input.firstTrafficEdge) : null;
    lead = {
      start: 0,
      from: 0,
      to: D,
      speed: v,
      arrive: pct,
      atGreen: Math.min(D, lpi * v),
      target,
      needed: target ? target / v : null,
      recommended: target ? Math.max(MUTCD.lpi, ceilSeconds(target / v)) : MUTCD.lpi,
    };
  }

  let extended = null;
  if (input.extendedPress) {
    const speed = num(input.extendedSpeed);
    const pctExt = D / speed;
    const fdwExt = Math.max(1, ceilSeconds(Math.max(pctExt - counted, 0)));
    extended = { speed, pct: pctExt, fdw: fdwExt, extra: Math.max(0, fdwExt - fdw) };
  }

  const checks = [];
  checks.push(speedCheck(v, { extendedPress: !!input.extendedPress }));

  const walkWithTraffic = walk - lpi;
  if (lpi > 0) {
    checks.push(
      walk + EPS >= lpi + MUTCD.lpiWalk
        ? { id: "walk", status: "pass", text: `WALK of ${s(walk)} is at least the ${s(lpi)} LPI plus 7 s.`, ref: "4I.06 ¶24" }
        : {
            id: "walk",
            status: "warn",
            text: `With a ${s(lpi)} LPI, WALK should be at least ${s(lpi + MUTCD.lpiWalk)}: the LPI plus 7 s. It is ${s(walk)}.`,
            ref: "4I.06 ¶24",
          },
    );
  } else if (walkWithTraffic + EPS >= MUTCD.walk) {
    checks.push({ id: "walk", status: "pass", text: `WALK of ${s(walk)} is at least 7 s.`, ref: "4I.06 ¶11" });
  } else if (walkWithTraffic + EPS >= MUTCD.shortestWalk) {
    checks.push({
      id: "walk",
      status: "warn",
      text: `WALK of ${s(walk)} is under 7 s: fine only where pedestrian volumes and characteristics don't need 7.`,
      ref: "4I.06 ¶11–12",
    });
  } else {
    checks.push({
      id: "walk",
      status: "fail",
      text: `WALK of ${s(walk)} is shorter than the MUTCD's shortest, 4 s.`,
      ref: "4I.06 ¶12",
    });
  }

  checks.push(
    fdw + buffer + EPS >= pct
      ? {
          id: "clearance",
          status: "pass",
          text: `Flashing DON'T WALK ${s(fdw)} plus the ${s(buffer)} buffer covers the ${s(pct)} clearance time.`,
          ref: "4I.06 ¶04",
        }
      : {
          id: "clearance",
          status: "fail",
          text: `Flashing DON'T WALK ${s(fdw)} plus the ${s(buffer)} buffer falls ${s(pct - fdw - buffer)} short of the ${s(pct)} clearance time.`,
          ref: "4I.06 ¶04",
        },
  );

  checks.push(
    buffer + EPS >= MUTCD.buffer
      ? {
          id: "buffer",
          status: "pass",
          text: `Steady DON'T WALK shows for ${s(buffer)} (the yellow and red clearance) before conflicting traffic goes: at least 2 s.`,
          ref: "4I.06 ¶04",
        }
      : {
          id: "buffer",
          status: "fail",
          text: `Steady DON'T WALK shows for only ${s(buffer)} before conflicting traffic goes; it must be at least 2 s.`,
          ref: "4I.06 ¶04",
        },
  );

  const givenTotal = walk + fdw + counted;
  checks.push(
    givenTotal + EPS >= totalNeeded
      ? {
          id: "total",
          status: "pass",
          text: `At 3 ft/s from the pushbutton, ${ft(D + setback)} takes ${s(totalNeeded)}; WALK and clearance give ${s(givenTotal)}.`,
          ref: "4I.06 ¶14",
        }
      : {
          id: "total",
          status: "warn",
          text: `At 3 ft/s from the pushbutton, ${ft(D + setback)} takes ${s(totalNeeded)}, but WALK and clearance give ${s(givenTotal)}. Add ${ceilSeconds(totalNeeded - givenTotal)} s to the WALK.`,
          ref: "4I.06 ¶14",
        },
  );

  checks.push(
    fdw > MUTCD.countdownOver + EPS
      ? {
          id: "countdown",
          status: "info",
          text: `Flashing DON'T WALK runs over 7 s, so the signal heads need a countdown display.`,
          ref: "4I.04 ¶01",
        }
      : {
          id: "countdown",
          status: "info",
          text: `Flashing DON'T WALK is 7 s or less, so a countdown display is optional.`,
          ref: "4I.04 ¶02",
        },
  );

  if (lead) {
    checks.push(
      lpi + EPS >= MUTCD.lpi
        ? { id: "lpi", status: "pass", text: `The LPI is at least 3 s.`, ref: "4I.06 ¶22" }
        : { id: "lpi", status: "warn", text: `The LPI should be at least 3 s; it is ${s(lpi)}.`, ref: "4I.06 ¶22" },
    );
    if (lead.target) {
      checks.push(
        lead.atGreen + EPS >= lead.target
          ? {
              id: "lpi-lane",
              status: "pass",
              text: `By the time traffic gets green, a pedestrian who left as WALK started is ${ft(lead.atGreen)} out, past the first lane of traffic (${ft(lead.target)}).`,
              ref: "4I.06 ¶22",
            }
          : {
              id: "lpi-lane",
              status: "warn",
              text: `By the time traffic gets green, a pedestrian who left as WALK started is only ${ft(lead.atGreen)} out, short of the first lane of traffic's far edge at ${ft(lead.target)}. A ${lead.recommended} s LPI gets them past it.`,
              ref: "4I.06 ¶22",
            },
      );
    }
  }

  if (extended) {
    checks.push({
      id: "extended",
      status: "info",
      text: `An extended press times the crossing at ${f1(extended.speed)} ft/s: ${s(extended.pct)}, so ${extended.fdw} s of flashing DON'T WALK${extended.extra ? ` (${extended.extra} s more, which may go on the WALK instead)` : ""}. The pushbutton needs its R10-32P plaque.`,
      ref: "4I.06 ¶08–09, 4I.05 ¶18",
    });
  }

  const steps = [
    { label: "Clearance time", text: `${ft(D)} ÷ ${f1(v)} ft/s = ${f2(pct)} s` },
    {
      label: "Counted toward it",
      text:
        mode === "fdw"
          ? "none: flashing DON'T WALK covers it all"
          : mode === "yellow"
            ? `the ${f1(Y)} s yellow`
            : `the ${f1(Y)} s yellow + ${f1(R)} s red clearance = ${f1(counted)} s`,
    },
    {
      label: "Flashing DON'T WALK",
      text: fdwSet
        ? `set: ${f1(fdw)} s (worked out: ${f2(pct)} − ${f1(counted)} = ${f2(fdwExact)} → ${fdwCalc} s)`
        : `${f2(pct)} − ${f1(counted)} = ${f2(fdwExact)} → ${fdwCalc} s, rounded up`,
    },
    { label: "3 ft/s check", text: `(${ft(D)} + ${ft(setback)}) ÷ 3 ft/s = ${f2(totalNeeded)} s` },
    {
      label: "WALK",
      text:
        (walkSet ? `set: ${f1(walk)} s (worked out: ` : "") +
        `${lpi ? `${f1(lpi)} s LPI + ` : ""}${f1(walkBase)} s` +
        (walkExtra > EPS ? ` + ${f2(walkExtra)} s for the 3 ft/s check` : "") +
        ` → ${walkCalc} s` +
        (walkSet ? ")" : ""),
    },
  ];

  return {
    ok: true,
    errors: [],
    distance: D,
    speed: v,
    pushbutton: setback,
    yellow: Y,
    redClearance: R,
    lpi,
    mode,
    pct,
    counted,
    buffer,
    calculated: { walk: walkCalc, walkExtra, fdw: fdwCalc, fdwExact },
    walk,
    fdw,
    // which were set rather than worked out
    set: { walk: walkSet, fdw: fdwSet },
    overridden: walkSet || fdwSet,
    times,
    late,
    slow,
    lead,
    extended,
    totalNeeded,
    minGreen: walk + fdw - lpi,
    checks,
    steps,
  };
}

/**
 * How long an RRFB flashes after a push: start-up time plus the crossing at
 * the walking speed, rounded up to whole seconds.
 *
 * The MUTCD bases it on the clearance-time procedure (4L.03 ¶03) and lets
 * it include time for a pedestrian to see that drivers are yielding
 * (4L.03 ¶04); it names no figure for that, so start-up is the agency's.
 */
export function rrfbTiming(input = {}) {
  const D = num(input.distance);
  const v = num(input.speed);
  const startUp = num(input.startUp);
  const errors = [];
  if (!(D > 0)) errors.push("Enter the crosswalk length.");
  if (!(v > 0)) errors.push("Enter a walking speed.");
  if (!(startUp >= 0)) errors.push("Enter a start-up time (0 or more).");
  if (errors.length) return { ok: false, errors };

  const crossing = D / v;
  const exact = startUp + crossing;
  const duration = ceilSeconds(exact);
  const walker = { start: startUp, from: 0, to: D, speed: v, arrive: startUp + crossing };

  const checks = [
    speedCheck(v, { rrfb: true }),
    {
      id: "restart",
      status: "info",
      text: "Each push starts the full flash time again, even while the beacons are already flashing.",
      ref: "4L.03 ¶05",
    },
    {
      id: "passive",
      status: "info",
      text: "With passive detection, the beacons may instead stop once the pedestrian has cleared the crosswalk.",
      ref: "4L.03 ¶01",
    },
  ];

  return {
    ok: true,
    errors: [],
    distance: D,
    speed: v,
    startUp,
    crossing,
    exact,
    duration,
    walker,
    checks,
    steps: [
      { label: "Crossing", text: `${ft(D)} ÷ ${f1(v)} ft/s = ${f2(crossing)} s` },
      { label: "Flash time", text: `${f1(startUp)} s start-up + ${f2(crossing)} s = ${f2(exact)} → ${duration} s, rounded up` },
    ],
  };
}

/**
 * Lanes for a crossing given only as a length: as many lanes of traffic,
 * about 12 ft wide, as fit. They draw the road and give the LPI a first
 * lane to clear (¶22); they are marked `assumed` so the drawing does not
 * label them as if they had been measured.
 */
export function simpleLanes(distance) {
  const D = num(distance);
  if (!(D > 0)) return [];
  const n = Math.max(1, Math.round(D / LANE_TYPES.travel.width));
  return Array.from({ length: n }, () => ({ type: "travel", width: D / n, assumed: true }));
}

/**
 * Everything worked out from one set of the calculator's settings:
 *
 *   { kind: "signal" | "rrfb", distance, useLanes, lanes, toFarCurb,
 *     pushbutton, speed, extendedPress, extendedSpeed, walkTime, fdwTime,
 *     yellow, redClearance, clearanceMode, lpiOn, lpi, startUp }
 *
 * The crossing is `distance` long unless `useLanes`, when it is built from
 * `lanes`. `walkTime` and `fdwTime` are WALK and flashing DON'T WALK as
 * set, or null to work them out; a worked-out WALK starts from 7 s
 * (`walkBase`, if given, for settings saved before WALK could be set).
 * Both the signal timing and the RRFB flash time are worked out;
 * `current` is the one `kind` picks. Scenarios go through here too, so a
 * comparison runs the very same math as the live numbers.
 */
export function solveCrossing(settings = {}) {
  const st = settings || {};
  const kind = st.kind === "rrfb" ? "rrfb" : "signal";
  const useLanes = !!st.useLanes;
  const crossing = crossingGeometry(useLanes ? st.lanes : simpleLanes(st.distance), {
    toFarCurb: useLanes ? st.toFarCurb !== false : true,
  });
  const timing = pedSignalTiming({
    distance: crossing.timedDistance,
    speed: st.speed,
    pushbutton: st.pushbutton,
    walkBase: st.walkBase === undefined ? MUTCD.walk : st.walkBase,
    yellow: st.yellow,
    redClearance: st.redClearance,
    clearanceMode: st.clearanceMode,
    lpi: st.lpiOn ? st.lpi : 0,
    firstTrafficEdge: crossing.firstTrafficEdge,
    extendedPress: !!st.extendedPress,
    extendedSpeed: st.extendedSpeed,
    override: { walk: st.walkTime, fdw: st.fdwTime },
  });
  const rrfb = rrfbTiming({ distance: crossing.timedDistance, speed: st.speed, startUp: st.startUp });
  return { kind, crossing, timing, rrfb, current: kind === "rrfb" ? rrfb : timing };
}
