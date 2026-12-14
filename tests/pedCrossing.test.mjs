import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUTCD,
  ceilSeconds,
  crossingGeometry,
  presetLanes,
  positionAt,
  pedSignalTiming,
  rrfbTiming,
  landing,
  simpleLanes,
  solveCrossing,
} from '../src/utils/pedCrossing.js';
import {
  checkChanges,
  compareScenarios,
  differingSettings,
  issueCounts,
  num1,
  settingChanges,
  settingsKey,
} from '../src/utils/pedCrossingCompare.js';
import {
  DEFAULTS,
  SAVED_FIELDS,
  cleanScenarios,
  cleanSettings,
  nextLetter,
} from '../src/utils/pedCrossingSettings.js';
import {
  SCENE,
  packMarks,
  sceneGeometry,
  splitSpan,
  pedSignalRows,
  rrfbRows,
  timelineGeometry,
  scenarioRows,
  barEnd,
} from '../src/utils/pedCrossingScene.js';

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
const check = (timing, id) => timing.checks.find((c) => c.id === id);

// The five-lane preset: bike 6, four travel lanes and a turn lane at 12, bike 6.
const FIVE = crossingGeometry(presetLanes('five-lane'));
const base = {
  distance: 72,
  speed: 3.5,
  pushbutton: 6,
  walkBase: 7,
  yellow: 4,
  redClearance: 1,
  clearanceMode: 'fdw',
  firstTrafficEdge: FIVE.firstTrafficEdge,
};

test('ceilSeconds rounds up without float noise adding a second', () => {
  assert.equal(ceilSeconds(21), 21);
  assert.equal(ceilSeconds(21 + 1e-12), 21);
  assert.equal(ceilSeconds(20.01), 21);
  assert.equal(ceilSeconds(0.3 * 3 / 0.9 * 7), 7); // 7.000000000000001
});

test('the crosswalk adds up from the near curb, and finds the first lane of traffic', () => {
  assert.equal(FIVE.curbToCurb, 72);
  assert.equal(FIVE.timedDistance, 72);
  // the bike lane is not a lane of traffic, so the LPI has to clear 6 + 12
  assert.equal(FIVE.firstTrafficEdge, 18);
  assert.equal(FIVE.trafficLanes, 5);
  assert.deepEqual(FIVE.segments.map((s) => [s.x0, s.x1]).slice(0, 2), [[0, 6], [6, 18]]);
});

test('timed to the far side of the traveled way, only a far-side parking lane drops out', () => {
  const lanes = presetLanes('two-lane'); // parking 8, travel 12, travel 12, parking 8
  const curb = crossingGeometry(lanes);
  const traveled = crossingGeometry(lanes, { toFarCurb: false });
  assert.equal(curb.timedDistance, 40);
  assert.equal(traveled.timedDistance, 32, 'the near parking lane stays: the pedestrian leaves from the curb');
  assert.equal(traveled.farSideExcluded, 8);
  assert.equal(curb.firstTrafficEdge, 20);
});

test('blank and zero-width lanes are skipped', () => {
  const g = crossingGeometry([{ type: 'travel', width: 12 }, { type: 'travel', width: '' }, { type: 'turn', width: 0 }]);
  assert.equal(g.curbToCurb, 12);
  assert.equal(g.segments.length, 1);
});

test('positionAt waits, walks, then stops at the far side', () => {
  const ped = { start: 7, from: 0, to: 72, speed: 3.5 };
  assert.equal(positionAt(0, ped), 0);
  assert.equal(positionAt(9, ped), 7);
  assert.equal(positionAt(100, ped), 72);
  assert.equal(positionAt(0, { start: 0, from: -6, to: 72, speed: 3 }), -6);
});

test('with flashing DON\'T WALK covering it all, the late starter is across before the yellow', () => {
  const t = pedSignalTiming(base);
  assert.ok(t.ok);
  close(t.pct, 72 / 3.5);
  assert.equal(t.fdw, 21);
  assert.equal(t.walk, 7);
  assert.equal(t.times.yellowStart, 28);
  assert.equal(t.late.landing, 'fdw');
  close(t.late.arrive, 7 + 72 / 3.5);
  assert.equal(t.minGreen, 28);
});

test('counting the yellow shortens flashing DON\'T WALK, and the crossing runs into the yellow', () => {
  const t = pedSignalTiming({ ...base, clearanceMode: 'yellow' });
  assert.equal(t.fdw, 17); // 20.57 - 4 = 16.57, up
  assert.equal(t.late.landing, 'yellow');
  // at the yellow, 17 s after leaving: 59.5 ft out, 12.5 to go
  close(t.late.toGoAtYellow, 12.5);
  assert.equal(t.late.toGoAtRelease, 0);
});

test('counting the yellow and red clearance is the MUTCD minimum: across as traffic is released', () => {
  const t = pedSignalTiming({ ...base, clearanceMode: 'yellow-red' });
  assert.equal(t.fdw, 16); // 20.57 - 5 = 15.57, up
  assert.equal(t.times.release, 7 + 16 + 4 + 1);
  assert.equal(t.late.landing, 'red');
  assert.equal(t.late.toGoAtRelease, 0);
  assert.equal(check(t, 'clearance').status, 'pass');
  assert.equal(check(t, 'buffer').status, 'pass');
});

test('the 3 ft/s check from the pushbutton adds its shortfall to the WALK', () => {
  // 102 ft, pushbutton 10 ft back: 112 ft at 3 ft/s = 37.33 s.
  // FDW = 29.14 - 6 = 23.14 -> 24; 4 + 24 + 6 = 34, so 3.33 s more WALK.
  const t = pedSignalTiming({
    ...base,
    distance: 102,
    pushbutton: 10,
    walkBase: 4,
    yellow: 4,
    redClearance: 2,
    clearanceMode: 'yellow-red',
  });
  assert.equal(t.fdw, 24);
  close(t.calculated.walkExtra, 112 / 3 - 34);
  assert.equal(t.walk, 8);
  assert.equal(check(t, 'total').status, 'pass');
  assert.equal(check(t, 'walk').status, 'pass', '8 s of WALK clears 7');
});

test('a WALK under 7 s is the 4 s option, and under 4 s is out', () => {
  const short = pedSignalTiming({ ...base, distance: 24, walkBase: 4 });
  assert.equal(short.walk, 4);
  assert.equal(check(short, 'walk').status, 'warn');
  const tooShort = pedSignalTiming({ ...base, override: { walk: 3, fdw: 21 } });
  assert.equal(check(tooShort, 'walk').status, 'fail');
});

test('walking speed: 3.5 is the rule, slower is fine, faster needs an extended press, over 4 never', () => {
  assert.equal(check(pedSignalTiming(base), 'speed').status, 'pass');
  assert.equal(check(pedSignalTiming({ ...base, speed: 3 }), 'speed').status, 'pass');
  assert.match(check(pedSignalTiming({ ...base, speed: 2.8 }), 'speed').ref, /CA ¶10a/);
  assert.equal(check(pedSignalTiming({ ...base, speed: 4 }), 'speed').status, 'fail');
  const fast = pedSignalTiming({ ...base, speed: 4, extendedPress: true, extendedSpeed: 3.5 });
  assert.equal(check(fast, 'speed').status, 'pass');
  assert.equal(fast.fdw, 18);
  assert.equal(fast.extended.fdw, 21);
  assert.equal(fast.extended.extra, 3);
  assert.match(check(fast, 'extended').text, /R10-32P/);
  const tooFast = pedSignalTiming({ ...base, speed: 4.5, extendedPress: true, extendedSpeed: 3.5 });
  assert.equal(check(tooFast, 'speed').status, 'fail');
});

test('the buffer has to be at least 2 s of steady DON\'T WALK', () => {
  const t = pedSignalTiming({ ...base, yellow: 1.5, redClearance: 0 });
  assert.equal(check(t, 'buffer').status, 'fail');
  assert.equal(t.buffer, 1.5);
});

test('a checked timing that is too short lands after conflicting traffic is released', () => {
  const t = pedSignalTiming({ ...base, override: { walk: 7, fdw: 10 } });
  assert.ok(t.overridden);
  assert.equal(t.fdw, 10);
  assert.equal(t.calculated.fdw, 21, 'the worked-out figure is still there to compare');
  assert.equal(t.late.landing, 'after');
  assert.equal(check(t, 'clearance').status, 'fail');
  // released at 22 s, 15 s after leaving: 52.5 ft out, 19.5 to go
  close(t.late.toGoAtRelease, 19.5);
});

test('countdown displays: required over 7 s of flashing DON\'T WALK, optional at 7 or less', () => {
  assert.match(check(pedSignalTiming(base), 'countdown').ref, /4I\.04 ¶01/);
  const short = pedSignalTiming({ ...base, distance: 24 });
  assert.equal(short.fdw, 7);
  assert.match(check(short, 'countdown').ref, /4I\.04 ¶02/);
});

test('an LPI shows where it lands, and asks for enough to clear the first lane of traffic', () => {
  const t = pedSignalTiming({ ...base, lpi: 3 });
  assert.equal(t.walk, 10, 'the LPI plus 7 s');
  assert.equal(t.times.greenStart, 3);
  close(t.lead.atGreen, 10.5);
  assert.equal(t.lead.target, 18);
  assert.equal(t.lead.recommended, 6); // 18 / 3.5 = 5.14
  assert.equal(check(t, 'lpi').status, 'pass');
  assert.equal(check(t, 'lpi-lane').status, 'warn');
  assert.equal(check(t, 'walk').status, 'pass');
  assert.equal(t.minGreen, 10 + 21 - 3);

  const enough = pedSignalTiming({ ...base, lpi: 6 });
  assert.equal(check(enough, 'lpi-lane').status, 'pass');

  const shortWalk = pedSignalTiming({ ...base, lpi: 3, walkBase: 4 });
  assert.equal(shortWalk.walk, 7);
  assert.equal(check(shortWalk, 'walk').status, 'warn', 'with an LPI, WALK should be the LPI plus 7');
});

test('missing inputs are reported rather than computed', () => {
  const t = pedSignalTiming({ ...base, speed: '', yellow: '' });
  assert.equal(t.ok, false);
  assert.equal(t.errors.length, 2);
  const lpiWalk = pedSignalTiming({ ...base, lpi: 4, override: { walk: 3, fdw: 20 } });
  assert.equal(lpiWalk.ok, false);
});

test('landing sorts an arrival into the closing intervals', () => {
  const times = { yellowStart: 10, redStart: 14, release: 15 };
  assert.equal(landing(9, times), 'fdw');
  assert.equal(landing(10, times), 'fdw');
  assert.equal(landing(12, times), 'yellow');
  assert.equal(landing(14.5, times), 'red');
  assert.equal(landing(15.1, times), 'after');
});

test('RRFB flash time is start-up plus the crossing, rounded up', () => {
  const r = rrfbTiming({ distance: 72, speed: 3.5, startUp: 3 });
  close(r.crossing, 72 / 3.5);
  assert.equal(r.duration, 24);
  assert.equal(r.walker.start, 3);
  assert.equal(check(r, 'speed').status, 'pass');
  assert.match(check(r, 'restart').ref, /4L\.03 ¶05/);
  assert.equal(check(rrfbTiming({ distance: 72, speed: 4, startUp: 3 }), 'speed').status, 'fail');
  assert.equal(rrfbTiming({ distance: 72, speed: 3.5, startUp: '' }).ok, false);
});

test('the MUTCD figures are the ones the rules name', () => {
  assert.equal(MUTCD.speed, 3.5);
  assert.equal(MUTCD.fastestSpeed, 4);
  assert.equal(MUTCD.totalSpeed, 3);
  assert.equal(MUTCD.walk, 7);
  assert.equal(MUTCD.shortestWalk, 4);
  assert.equal(MUTCD.buffer, 2);
  assert.equal(MUTCD.lpi, 3);
});

/* The drawings */

test('the scene puts both curbs and every lane at scale, lanes edge to edge', () => {
  const g = sceneGeometry(FIVE, { width: 600, pushbutton: 6 });
  close(g.X(0), g.nearCurb);
  close(g.X(72), g.farCurb);
  close(g.farCurb - g.nearCurb, 72 * g.scale);
  for (let i = 1; i < g.lanes.length; i++) close(g.lanes[i].px0, g.lanes[i - 1].px1);
  assert.ok(g.pushbutton < g.nearCurb && g.pushbutton > 0, 'the pushbutton stands on the near sidewalk');
  // the sidewalks always hold the pushbutton
  const deep = sceneGeometry(FIVE, { width: 600, pushbutton: 10 });
  assert.ok(deep.pushbutton > 8);
});

test('lane lines are dashed between lanes of traffic, solid at a bike lane, and skip the median', () => {
  const g = sceneGeometry(FIVE, { width: 600 });
  assert.equal(g.lines.length, 6);
  assert.equal(g.lines[0].dashed, false, 'bike lane | travel lane');
  assert.equal(g.lines[1].dashed, true, 'travel | travel');
  const divided = sceneGeometry(crossingGeometry(presetLanes('divided')), { width: 600 });
  assert.equal(divided.lines.length, 6, 'nothing drawn either side of the median');
});

test('crosswalk bars stop at a median', () => {
  const crossing = crossingGeometry(presetLanes('divided'));
  const median = crossing.segments.find((s) => s.type === 'median');
  const g = sceneGeometry(crossing, { width: 800 });
  for (const bar of g.bars) {
    const at = (bar.x - g.X(0)) / g.scale;
    assert.ok(at + 2 <= median.x0 || at >= median.x1, `a bar at ${at} ft is on the median`);
  }
});

test('lane names only appear where they fit', () => {
  const narrow = sceneGeometry(FIVE, { width: 260 });
  assert.ok(narrow.lanes.every((l) => l.name === null || l.px1 - l.px0 > 20));
  const wide = sceneGeometry(FIVE, { width: 1000 });
  assert.ok(wide.lanes.filter((l) => l.name).length >= 5);
});

test('splitSpan cuts a crossing at the intervals it runs into', () => {
  const cuts = [
    { at: 23, before: 'cross', after: 'cross-yellow' },
    { at: 27, before: 'cross-yellow', after: 'cross-red' },
    { at: 28, before: 'cross-red', after: 'cross-late' },
  ];
  assert.deepEqual(splitSpan(7, 20, cuts).map((p) => p.kind), ['cross']);
  assert.deepEqual(splitSpan(7, 27.5, cuts).map((p) => [p.t0, p.t1, p.kind]), [
    [7, 23, 'cross'],
    [23, 27, 'cross-yellow'],
    [27, 27.5, 'cross-red'],
  ]);
  assert.deepEqual(splitSpan(7, 30, cuts).map((p) => p.kind), ['cross', 'cross-yellow', 'cross-red', 'cross-late']);
  assert.deepEqual(splitSpan(24, 26, cuts).map((p) => p.kind), ['cross-yellow']);
  // no red clearance: the red and release cuts coincide
  const noRed = [cuts[0], { at: 27, before: 'cross-yellow', after: 'cross-red' }, { at: 27, before: 'cross-red', after: 'cross-late' }];
  assert.deepEqual(splitSpan(7, 28, noRed).map((p) => p.kind), ['cross', 'cross-yellow', 'cross-late']);
});

test('the signal timeline rows follow the timing', () => {
  const t = pedSignalTiming({ ...base, clearanceMode: 'yellow-red', lpi: 3 });
  const rows = pedSignalRows(t, 40);
  const ped = rows.find((r) => r.id === 'ped');
  assert.deepEqual(ped.spans.map((s) => s.kind), ['lpi', 'walk', 'fdw', 'dw']);
  assert.deepEqual(ped.spans.map((s) => s.t0), [0, 3, 10, 26]);
  const parallel = rows.find((r) => r.id === 'parallel');
  assert.deepEqual(parallel.spans.map((s) => s.kind), ['red', 'green', 'yellow', 'red-clear', 'red']);
  const late = rows.find((r) => r.id === 'late');
  assert.deepEqual(late.spans.map((s) => s.kind), ['cross', 'cross-yellow', 'cross-red']);
  const noLpi = pedSignalRows(pedSignalTiming({ ...base, redClearance: 0 }), 40);
  assert.ok(!noLpi[1].spans.some((s) => s.kind === 'red-clear'), 'no red clearance, no red clearance span');
});

test('the RRFB timeline flashes for the flash time and walks after start-up', () => {
  const r = rrfbTiming({ distance: 72, speed: 3.5, startUp: 3 });
  const rows = rrfbRows(r, 30);
  assert.deepEqual(rows[0].spans.map((s) => [s.t0, s.t1, s.kind]), [[0, 24, 'flash'], [24, 30, 'dark']]);
  assert.deepEqual(rows[1].spans.map((s) => s.kind), ['startup', 'cross']);
  const slow = rrfbRows(rrfbTiming({ distance: 72, speed: 3.5, startUp: 0 }), 30);
  assert.deepEqual(slow[1].spans.map((s) => s.kind), ['cross'], 'no start-up, no start-up span');
});

test('timeline geometry spans the axis and keeps text only where it fits', () => {
  const t = pedSignalTiming(base);
  const g = timelineGeometry(pedSignalRows(t, 32), { end: 32, width: 640 });
  close(g.T(0), g.left);
  close(g.T(32), g.right);
  assert.equal(g.ticks[0].label, '0');
  assert.ok(g.ticks.length >= 4);
  const walk = g.rows[0].spans.find((s) => s.kind === 'walk');
  assert.ok(walk.showText, 'WALK fits in 7 s at this width');
  const tiny = timelineGeometry(pedSignalRows(t, 32), { end: 32, width: 200, labelColumn: 70 });
  assert.ok(!tiny.rows[0].spans.find((s) => s.kind === 'fdw').showText);
});

test('marker labels pack into rows without touching each other or another marker\'s line', () => {
  const measure = (text) => text.length * 6;
  const box = (m) => (m.anchor === 'start' ? [m.tx, m.tx + measure(m.label)] : [m.tx - measure(m.label), m.tx]);
  const tidy = (packed, strictLines = true) => {
    for (const a of packed) {
      for (const b of packed) {
        if (a === b) continue;
        const [a0, a1] = box(a);
        const [b0, b1] = box(b);
        if (a.row === b.row) assert.ok(a1 <= b0 || b1 <= a0, `${a.label} overlaps ${b.label}`);
        // b's line runs down through every row above b's label
        if (a.row < b.row && strictLines) {
          assert.ok(b.x < a0 - 1 || b.x > a1 + 1, `${b.label}'s line runs through ${a.label}`);
        }
      }
    }
  };
  // far apart: one row
  const apart = packMarks([{ x: 100, label: 'at yellow' }, { x: 300, label: 'at red' }], 600, measure);
  assert.deepEqual(apart.map((m) => m.row), [0, 0]);
  // close together: one goes left of its marker, or down a row, and no line crosses a label
  const near = packMarks([{ x: 100, label: 'at yellow' }, { x: 120, label: 'at red clearance' }], 600, measure);
  tidy(near);
  const stacked = packMarks([{ x: 100, label: 'at yellow' }, { x: 112, label: 'at red clearance' }], 160, measure);
  tidy(stacked, false);
  // the yellow, red and release markers of a real crossing, bunched up
  const real = packMarks(
    [{ x: 420, label: 'at yellow' }, { x: 470, label: 'at red clearance' }, { x: 478, label: 'at conflicting green' }, { x: 90, label: 'LPI ends' }],
    600,
    measure,
  );
  tidy(real, false); // labels never overlap; here a line has to pass behind one
  assert.deepEqual(real.map((m) => m.label), ['at yellow', 'at red clearance', 'at conflicting green', 'LPI ends'], 'given order kept');
  // a label left of its marker near the right edge
  const edge = packMarks([{ x: 590, label: 'at conflicting green' }], 600, measure);
  assert.equal(edge[0].anchor, 'end');
  assert.ok(edge[0].tx < 590);
  // lines reach down to their own label
  for (const m of real) assert.ok(m.y2 < m.ty && m.y1 === SCENE.walkTop - 2);
  // too many to fit share the last row rather than vanish
  const crowd = packMarks([1, 2, 3, 4, 5].map((i) => ({ x: 100 + i, label: 'label' })), 600, measure);
  assert.equal(crowd.length, 5);
  assert.ok(crowd.every((m) => m.row < SCENE.markRows));
});

/* The simple calculator, and locking settings to compare against */

// The calculator's own defaults: a 72 ft crossing given only as a length.
const SETTINGS = {
  kind: 'signal',
  distance: 72,
  useLanes: false,
  lanes: presetLanes('five-lane'),
  toFarCurb: true,
  pushbutton: 6,
  speed: 3.5,
  extendedPress: false,
  extendedSpeed: 3.5,
  walkTime: null,
  fdwTime: null,
  yellow: 4,
  redClearance: 1,
  clearanceMode: 'fdw',
  lpiOn: false,
  lpi: 3,
  startUp: 3,
};
const solve = (changes = {}) => solveCrossing({ ...SETTINGS, ...changes });

test('simpleLanes: lanes about 12 ft wide, marked as assumed', () => {
  const six = simpleLanes(72);
  assert.equal(six.length, 6);
  assert.ok(six.every((l) => l.type === 'travel' && l.width === 12 && l.assumed));
  const four = simpleLanes(50);
  assert.equal(four.length, 4);
  close(four[0].width, 12.5);
  assert.equal(simpleLanes(8).length, 1);
  assert.deepEqual(simpleLanes(''), []);
  assert.deepEqual(simpleLanes(0), []);
});

test('solveCrossing: a length alone gives WALK and flashing DON\'T WALK', () => {
  const r = solve();
  assert.equal(r.kind, 'signal');
  assert.equal(r.current, r.timing);
  assert.equal(r.crossing.timedDistance, 72);
  assert.equal(r.timing.walk, 7);
  assert.equal(r.timing.fdw, 21); // 72 / 3.5 = 20.6
  // the LPI's first lane is the first assumed 12 ft lane
  assert.equal(r.crossing.firstTrafficEdge, 12);
  assert.equal(solve({ distance: '' }).current.ok, false);
  assert.deepEqual(solve({ distance: '' }).current.errors, ['Enter the crosswalk length.']);
});

test('solveCrossing: lanes, the far side, set times and an RRFB', () => {
  const lanes = [{ type: 'travel', width: 12 }, { type: 'travel', width: 12 }, { type: 'parking', width: 8 }];
  assert.equal(solve({ useLanes: true, lanes }).crossing.timedDistance, 32);
  assert.equal(solve({ useLanes: true, lanes, toFarCurb: false }).crossing.timedDistance, 24);
  // toFarCurb only applies to a lane layout
  assert.equal(solve({ lanes, toFarCurb: false }).crossing.timedDistance, 72);
  const field = solve({ walkTime: 5, fdwTime: 18 });
  assert.equal(field.timing.walk, 5);
  assert.equal(field.timing.fdw, 18);
  assert.deepEqual(field.timing.set, { walk: true, fdw: true });
  assert.deepEqual(solve().timing.set, { walk: false, fdw: false });
  const lpi = solve({ lpiOn: true, lpi: 3 });
  assert.equal(lpi.timing.lpi, 3);
  assert.equal(lpi.timing.walk, 10);
  const rrfb = solve({ kind: 'rrfb' });
  assert.equal(rrfb.current, rrfb.rrfb);
  assert.equal(rrfb.rrfb.duration, 24); // 3 + 72 / 3.5 = 23.6
});

// Scenarios as the view builds them: settings, and what they solve to.
const column = (changes = {}) => {
  const settings = { ...SETTINGS, ...changes };
  return { settings, solved: solveCrossing(settings) };
};
const rowsById = (c) => Object.fromEntries([...c.rows, ...c.more].map((r) => [r.id, r]));

test('scenarios: counting a 4 s yellow cuts flashing DON\'T WALK and the split by 4 s', () => {
  const c = compareScenarios([column(), column({ clearanceMode: 'yellow' })]);
  const by = rowsById(c);
  assert.equal(c.kind, 'signal');
  assert.deepEqual(by.fdw.values, [21, 17]);
  assert.deepEqual(by.fdw.deltas, [0, -4]);
  assert.deepEqual(by.walk.deltas, [0, 0]);
  // 7 + 21 + 4 + 1 = 33, then 29
  assert.deepEqual(by.split.values, [33, 29]);
  assert.deepEqual(by.split.deltas, [0, -4]);
  assert.equal(c.total, by.split);
  assert.deepEqual(c.landing, ['fdw', 'yellow']);
});

test('scenarios: many at once, each against the base', () => {
  const cols = [
    column(),
    column({ clearanceMode: 'yellow' }),
    column({ clearanceMode: 'yellow-red' }),
    column({ walkTime: 4, speed: 3 }),
  ];
  const c = compareScenarios(cols, 1);
  const by = rowsById(c);
  assert.equal(c.base, 1);
  assert.deepEqual(by.fdw.values, [21, 17, 16, 24]);
  assert.deepEqual(by.fdw.deltas, [4, 0, -1, 7]);
  assert.deepEqual(by.walk.deltas, [0, 0, 0, -3]);
  assert.deepEqual(by.split.values, [33, 29, 28, 33]);
  assert.deepEqual(by.split.deltas, [4, 0, -1, 4]);
  // the rows add up to the split in every column
  const parts = c.rows.filter((r) => !r.total);
  cols.forEach((_, i) => close(parts.reduce((sum, r) => sum + r.values[i], 0), c.total.values[i]));
  // the late starter: 33 - (7 + 20.57) = 5.4 s to spare; 33 - (4 + 24) = 5
  assert.equal(num1(by.margin.values[0]), '5.4');
  assert.equal(num1(by.margin.values[3]), '5');
  close(by.pct.values[3], 24);
  assert.deepEqual(c.landing, ['fdw', 'yellow', 'red', 'fdw']);
  // an out-of-range base falls back to the nearest column
  assert.equal(compareScenarios(cols, 9).base, 3);
  assert.equal(compareScenarios([], 0), null);
});

test('scenarios: an RRFB compares start-up, walking across and flash time', () => {
  const c = compareScenarios([column({ kind: 'rrfb' }), column({ kind: 'rrfb', startUp: 5 }), column({ kind: 'rrfb', distance: 60 })]);
  const by = rowsById(c);
  assert.equal(c.kind, 'rrfb');
  assert.equal(c.total.id, 'flash');
  assert.deepEqual(by.flash.values, [24, 26, 21]);
  assert.deepEqual(by.flash.deltas, [0, 2, -3]);
  assert.deepEqual(by.distance.values, [72, 72, 60]);
  assert.equal(c.landing, null);
});

test('scenarios: what each one fails, and fails that the base does not', () => {
  // A field FDW of 10 s plus a 5 s buffer falls short of 20.6 s
  const short = column({ walkTime: 7, fdwTime: 10 });
  const c = compareScenarios([column(), short]);
  assert.deepEqual(c.issues[0], { fail: 0, warn: 0, added: [] });
  assert.ok(c.issues[1].fail >= 1);
  assert.ok(c.issues[1].added.some((x) => x.id === 'clearance' && x.status === 'fail'));
  // against that as the base, the worked-out timing adds nothing
  const back = compareScenarios([column(), short], 1);
  assert.deepEqual(back.issues[0].added, []);
  // guidance turning into a Standard not met counts as newly not met
  assert.equal(checkChanges([{ id: 'x', status: 'warn' }], [{ id: 'x', status: 'fail' }]).added.length, 1);
  const same = checkChanges([{ id: 'x', status: 'fail', text: 'a' }], [{ id: 'x', status: 'fail', text: 'b' }]);
  assert.equal(same.added.length, 0);
  assert.deepEqual(same.counts, { before: { fail: 1, warn: 0 }, after: { fail: 1, warn: 0 } });
  assert.deepEqual(issueCounts([{ status: 'fail' }, { status: 'warn' }, { status: 'pass' }]), { fail: 1, warn: 1 });
});

test('scenarios: the settings that differ, one value per column', () => {
  const rows = differingSettings([
    column(),
    column({ clearanceMode: 'yellow' }),
    column({ yellow: 4.5, lpiOn: true, walkTime: 12, fdwTime: 18 }),
  ]);
  // the times have rows of their own, so they are not repeated here
  assert.deepEqual(rows, [
    { id: 'mode', label: 'Clearance may run', values: ['FDW only', '+ yellow', 'FDW only'] },
    { id: 'lpi', label: 'LPI', values: ['off', 'off', '3 s'] },
  ]);
  assert.deepEqual(differingSettings([column(), column()]), []);
  assert.deepEqual(differingSettings([column()]), []);
  // an RRFB's start-up only matters to an RRFB
  assert.deepEqual(differingSettings([column(), column({ startUp: 9 })]), []);
  assert.equal(differingSettings([column({ kind: 'rrfb' }), column({ kind: 'rrfb', startUp: 9 })])[0].id, 'startUp');
});

test('settingsKey: equal exactly when the settings that apply are', () => {
  const key = (changes) => settingsKey({ ...SETTINGS, ...changes }, solve(changes));
  assert.equal(key({}), key({}));
  assert.equal(key({}), key({ startUp: 9 }));
  assert.notEqual(key({}), key({ yellow: 4.5 }));
  assert.notEqual(key({}), key({ kind: 'rrfb' }));
  // a WALK set to what would be worked out is still set: change the crossing and it stays put
  assert.notEqual(key({}), key({ walkTime: 7 }));
  assert.notEqual(key({ fdwTime: 21 }), key({ fdwTime: 20 }));
  // two lane layouts of the same length are different scenarios
  const lanes = presetLanes('five-lane');
  const swapped = [...lanes].reverse().map((l, i) => (i === 1 ? { type: 'turn', width: 12 } : l));
  assert.notEqual(key({ useLanes: true, lanes }), key({ useLanes: true, lanes: swapped }));
});

test('settingChanges: names what changed, in words', () => {
  const a = SETTINGS;
  const b = { ...SETTINGS, clearanceMode: 'yellow', yellow: 4.5, lpiOn: true };
  const list = settingChanges(a, b, solveCrossing(a), solveCrossing(b));
  assert.deepEqual(list, [
    { label: 'Yellow', before: '4 s', after: '4.5 s' },
    { label: 'Clearance may run', before: 'FDW only', after: '+ yellow' },
    { label: 'LPI', before: 'off', after: '3 s' },
  ]);
  assert.deepEqual(settingChanges(a, a, solveCrossing(a), solveCrossing(a)), []);
  const setTimes = { ...SETTINGS, walkTime: 5, fdwTime: 18 };
  assert.deepEqual(settingChanges(a, setTimes, solveCrossing(a), solveCrossing(setTimes)), [
    { label: 'WALK', before: 'worked out', after: '5 s' },
    { label: "Flashing DON'T WALK", before: 'worked out', after: '18 s' },
  ]);
  // a lane layout of the same length
  const lanes = { ...SETTINGS, useLanes: true };
  const swapped = { ...lanes, lanes: [...lanes.lanes].reverse().map((l, i) => (i === 1 ? { type: 'turn', width: 12 } : l)) };
  const laneList = settingChanges(lanes, swapped, solveCrossing(lanes), solveCrossing(swapped));
  assert.deepEqual(laneList, [{ label: 'Crosswalk', before: '6·12·12·12·12·12·6 ft', after: '6·12·12·12·12·12·6 ft' }]);
  const fromLength = settingChanges(a, lanes, solveCrossing(a), solveCrossing(lanes));
  assert.deepEqual(fromLength, [{ label: 'Crosswalk', before: 'a length', after: '6·12·12·12·12·12·6 ft' }]);
  const toTraveled = { ...lanes, toFarCurb: false };
  assert.deepEqual(settingChanges(lanes, toTraveled, solveCrossing(lanes), solveCrossing(toTraveled)), [
    { label: 'Crosswalk', before: '6·12·12·12·12·12·6 ft', after: '6·12·12·12·12·12·6 ft, to the traveled way' },
  ]);
  // an RRFB leaves out the signal's settings
  const r = { ...SETTINGS, kind: 'rrfb' };
  const r2 = { ...r, startUp: 4, yellow: 5 };
  assert.deepEqual(settingChanges(r, r2, solveCrossing(r), solveCrossing(r2)), [
    { label: 'Start-up', before: '3 s', after: '4 s' },
  ]);
  // from an RRFB to a signal, the kind stands for the signal's own settings
  const sig = { ...r2, kind: 'signal', walkTime: 5 };
  assert.deepEqual(settingChanges(r2, sig, solveCrossing(r2), solveCrossing(sig)), [
    { label: 'Controlled by', before: 'RRFB', after: 'Pedestrian signal' },
  ]);
});

test('scene: lanes made up for a length are drawn but not labelled', () => {
  const g = sceneGeometry(solve().crossing, { width: 600 });
  assert.equal(g.lanes.length, 6);
  assert.ok(g.lanes.every((l) => l.name === null && l.widthText === null));
  assert.equal(g.lines.length, 5);
  assert.ok(g.lines.every((ln) => ln.dashed));
});

test('scenarioRows: one split bar per scenario', () => {
  const a = solve().timing;
  const b = solve({ clearanceMode: 'yellow', lpiOn: true }).timing;
  const [first, second] = scenarioRows([{ id: 'A', label: 'A', timing: a }, { id: 'now', label: 'Now', timing: b }]);
  assert.equal(first.label, 'A');
  assert.deepEqual(first.spans.map((sp) => sp.kind), ['walk', 'fdw', 'yellow', 'red-clear']);
  assert.deepEqual(second.spans.map((sp) => sp.kind), ['lpi', 'walk', 'fdw', 'yellow', 'red-clear']);
  assert.equal(first.spans[first.spans.length - 1].t1, barEnd(a));
  assert.equal(barEnd(a), 33);
  const r = scenarioRows(
    [5, 3].map((startUp) => ({ id: `s${startUp}`, label: 'x', timing: solve({ kind: 'rrfb', startUp }).rrfb })),
    'rrfb',
  );
  assert.deepEqual(r.map((row) => row.spans[0].t1), [26, 24]);
  assert.equal(barEnd(solve({ kind: 'rrfb' }).rrfb, 'rrfb'), 24);
});

test('set times: each of WALK and flashing DON\'T WALK is set or worked out on its own', () => {
  // FDW set short of the worked-out 21 s: the worked-out WALK takes up the
  // 3 ft/s check's shortfall, 78 ft / 3 = 26 s - 16 = 10 s (¶14)
  const fdwOnly = solve({ fdwTime: 16 });
  assert.equal(fdwOnly.timing.fdw, 16);
  assert.equal(fdwOnly.timing.walk, 10);
  assert.equal(fdwOnly.timing.calculated.fdw, 21, 'the worked-out figure is still there');
  assert.deepEqual(fdwOnly.timing.set, { walk: false, fdw: true });
  // WALK set short: used as set, and the checks say what it misses
  const walkOnly = solve({ walkTime: 4 });
  assert.equal(walkOnly.timing.walk, 4);
  assert.equal(walkOnly.timing.fdw, 21);
  assert.equal(walkOnly.timing.times.release, 30);
  assert.equal(walkOnly.timing.calculated.walk, 7);
  assert.equal(check(walkOnly.timing, 'walk').status, 'warn');
  assert.equal(check(walkOnly.timing, 'total').status, 'warn', '4 + 21 < 26 s at 3 ft/s');
  // set times show in the math, with what they would be worked out to
  assert.match(walkOnly.timing.steps.find((st) => st.label === 'WALK').text, /^set: 4\.0 s \(worked out: .* → 7 s\)$/);
  // a cleared field is a missing input, not zero
  assert.deepEqual(solve({ walkTime: '' }).current.errors, ['Enter the WALK time.']);
  assert.deepEqual(solve({ fdwTime: '' }).current.errors, ["Enter the flashing DON'T WALK time."]);
  // a set WALK includes the LPI, so it has to be longer
  assert.equal(solve({ walkTime: 3, lpiOn: true, lpi: 3 }).current.ok, false);
});

test('scenarios: the comparison marks the times that were set', () => {
  const c = compareScenarios([column(), column({ walkTime: 5 }), column({ walkTime: 7, fdwTime: 16 })]);
  const by = rowsById(c);
  assert.deepEqual(by.walk.values, [7, 5, 7]);
  assert.deepEqual(by.walk.set, [false, true, true]);
  assert.deepEqual(by.fdw.values, [21, 21, 16]);
  assert.deepEqual(by.fdw.set, [false, false, true]);
  assert.deepEqual(by.split.values, [33, 31, 28]);
  assert.equal(by.yellow.set, undefined);
});

test('settings: cleaned up, and older saved settings keep their numbers', () => {
  assert.deepEqual(cleanSettings(null), { ...Object.fromEntries(SAVED_FIELDS.map((k) => [k, DEFAULTS[k]])), lanes: presetLanes('five-lane') });
  const clean = cleanSettings({ walkTime: '12', fdwTime: '', yellow: 'x', kind: 'rrfb', clearanceMode: 'nope' });
  assert.equal(clean.walkTime, 12);
  assert.equal(clean.fdwTime, null, 'a cleared field comes back worked out');
  assert.equal(clean.yellow, 4);
  assert.equal(clean.kind, 'rrfb');
  assert.equal(clean.clearanceMode, 'fdw');
  assert.equal(cleanSettings({ walkTime: true }).walkTime, null);

  // a field timing that was being checked becomes those times, set
  const { walkTime, fdwTime, ...before } = SETTINGS;
  const field = cleanSettings({ ...before, checkExisting: true, existingWalk: 10, existingFdw: 18 });
  assert.equal(field.walkTime, 10);
  assert.equal(field.fdwTime, 18);
  // a WALK worked out from the 4 s option (topped up to 5 s by the 3 ft/s check) stays 5 s
  const older = { ...before, walkBase: 4 };
  const was = solveCrossing(older).timing;
  assert.equal(was.walk, 5);
  const now = cleanSettings(older);
  assert.equal(now.walkTime, 5);
  assert.equal(now.fdwTime, null);
  assert.equal(solveCrossing(now).timing.times.release, was.times.release);
  // the usual 7 s needs nothing set
  const seven = { ...older, walkBase: 7 };
  assert.equal(cleanSettings(seven).walkTime, null);
  // settings saved since are left as they are
  assert.equal(cleanSettings({ ...SETTINGS, checkExisting: true, existingWalk: 10 }).walkTime, null);
});

test('scenarios: saved ones made sane, and the next letter', () => {
  const list = cleanScenarios([
    { letter: 'A', name: 'Existing', settings: { walkTime: 7, fdwTime: 16 } },
    { letter: 'A', name: 'again' },
    { letter: 'b' },
    null,
    { letter: 'C', name: 5, settings: {} },
  ]);
  assert.deepEqual(list.map((sc) => [sc.letter, sc.name]), [['A', 'Existing'], ['C', '']]);
  assert.equal(list[0].settings.fdwTime, 16);
  assert.deepEqual(cleanScenarios('x'), []);
  assert.equal(nextLetter([]), 'A');
  assert.equal(nextLetter(list), 'D');
  assert.equal(nextLetter([{ letter: 'Z' }, { letter: 'A' }]), 'B');
});
