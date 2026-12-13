/**
 * Where everything goes in the pedestrian crossing drawings.
 *
 * The scene is a plan view of one crosswalk, the near curb on the left and
 * traffic running up and down. Across the road it is to scale -- each lane
 * at its true width, the pushbutton at its true distance behind the curb --
 * so where a pedestrian is when the yellow comes reads straight off it.
 *
 * The timeline under it has one row per signal and per pedestrian, and is
 * also the scrubber.
 *
 * This works out the positions; the view draws them. Pure arithmetic, so it
 * runs under `node --test`.
 *
 * Framework free.
 */

import { laneType } from './pedCrossing.js';

/** Pixel rows of the scene, top to bottom. */
export const SCENE = {
  height: 250,
  pad: 8,
  labelY: 16, // lane names, above the road
  roadTop: 24,
  roadBottom: 168,
  walkTop: 70, // the crosswalk
  walkBottom: 122,
  markTop: 182, // first row of marker labels, under the road
  markRow: 13,
  markRows: 3,
  rulerY: 224,
  rulerLabelY: 241,
};

/** Rough label width; the page can measure real text instead. */
export const labelWidth = (text, size = 11) => String(text).length * size * 0.56;

/**
 * Marker labels, packed into the rows under the road.
 *
 * Each label sits just right of its marker, or just left of it, in the first
 * row where it overlaps no other label. A marker's line runs down through
 * every row above its own label, so a row where no line crosses the label
 * (and this line crosses no label) is preferred; failing that, the view's
 * halo keeps a crossed label readable. Placed right to left, since labels
 * mostly run rightward and the rightmost taking the top row leaves room for
 * the lines to its left. Past the last row, labels share it rather than
 * vanish. Returned in the order given.
 */
export function packMarks(marks, width, measure = labelWidth) {
  const rows = Array.from({ length: SCENE.markRows }, () => []);
  const placed = [];
  const clear = (box, x) => x < box[0] - 3 || x > box[1] + 3;
  const roomy = (box, r) => rows[r].every(([a, b]) => box[1] + 6 <= a || box[0] >= b + 6);
  const uncrossed = (box, x, r) =>
    placed.every((p) => p.row <= r || clear(box, p.x))
    && rows.slice(0, r).every((taken) => taken.every((other) => clear(other, x)));

  const order = marks.map((_, i) => i).sort((a, b) => marks[b].x - marks[a].x);
  const out = new Array(marks.length);
  for (const i of order) out[i] = place(marks[i]);
  return out;

  function place(mark) {
    const w = measure(mark.label, 10);
    const sides = [];
    if (mark.x + 3 + w <= width - SCENE.pad) sides.push({ anchor: 'start', box: [mark.x, mark.x + 3 + w] });
    if (mark.x - 3 - w >= SCENE.pad || !sides.length) sides.push({ anchor: 'end', box: [mark.x - 3 - w, mark.x] });
    let pick = null;
    for (const strict of [true, false]) {
      for (let r = 0; r < SCENE.markRows && !pick; r++) {
        const side = sides.find((sd) => roomy(sd.box, r) && (!strict || uncrossed(sd.box, mark.x, r)));
        if (side) pick = { row: r, ...side };
      }
      if (pick) break;
    }
    if (!pick) pick = { row: SCENE.markRows - 1, ...sides[0] };
    rows[pick.row].push(pick.box);
    placed.push({ x: mark.x, row: pick.row });
    const ty = SCENE.markTop + pick.row * SCENE.markRow;
    return {
      ...mark,
      row: pick.row,
      tx: pick.anchor === 'start' ? mark.x + 3 : mark.x - 3,
      ty,
      anchor: pick.anchor,
      // the line runs from the crosswalk down to its label
      y1: SCENE.walkTop - 2,
      y2: ty - 9,
    };
  }
}

/** A round tick spacing giving no more than about `count` ticks over `span`. */
export function tickStep(span, count = 8, steps = [1, 2, 5, 10, 20, 25, 50, 100]) {
  const raw = span / count;
  for (const step of steps) {
    if (step >= raw) return step;
  }
  return steps[steps.length - 1];
}

/**
 * The scene's geometry for a crossing (from crossingGeometry) at a given
 * pixel width. Sidewalks are drawn wide enough to hold the pushbutton, and
 * at least 10 ft, so a short crossing still has somewhere to stand.
 */
export function sceneGeometry(crossing, { width, pushbutton = 6, measure = labelWidth } = {}) {
  const sidewalkFt = Math.max(10, (Number(pushbutton) || 0) + 4);
  const D = crossing.curbToCurb;
  const span = D + 2 * sidewalkFt;
  const scale = (width - 2 * SCENE.pad) / span;
  const X = (feet) => SCENE.pad + (feet + sidewalkFt) * scale;

  const lanes = crossing.segments.map((seg) => {
    const type = laneType(seg.type);
    const px0 = X(seg.x0);
    const px1 = X(seg.x1);
    const room = px1 - px0 - 4;
    // the name if it fits, otherwise nothing; lanes made up for a crossing
    // given only as a length are drawn, but not labelled as if measured
    const name = !seg.assumed && measure(type.short, 10) <= room ? type.short : null;
    const widthText = `${Math.round(seg.width)}′`;
    return {
      ...seg,
      px0,
      px1,
      name,
      widthText: !seg.assumed && measure(widthText, 10) <= room ? widthText : null,
      traffic: type.traffic,
    };
  });

  // Lane lines: dashed between two lanes of traffic, solid where traffic
  // meets a bike lane, parking or the median.
  const lines = [];
  for (let i = 1; i < lanes.length; i++) {
    const a = laneType(lanes[i - 1].type);
    const b = laneType(lanes[i].type);
    if (lanes[i - 1].type === 'median' || lanes[i].type === 'median') continue;
    lines.push({ x: lanes[i].px0, dashed: a.traffic && b.traffic });
  }

  // Continental crosswalk bars: 2 ft wide on 4 ft centres, none on a median.
  const bars = [];
  const barW = Math.max(2, 2 * scale);
  for (let at = 1; at + 2 <= D; at += 4) {
    const onMedian = crossing.segments.some(
      (seg) => seg.type === 'median' && at + 2 > seg.x0 && at < seg.x1,
    );
    if (!onMedian) bars.push({ x: X(at), w: barW });
  }

  const step = tickStep(D, Math.max(3, Math.floor((width - 2 * SCENE.pad) / 70)), [5, 10, 20, 25, 50, 100]);
  const ticks = [];
  for (let at = 0; at <= D + 0.01; at += step) ticks.push({ x: X(at), label: String(at) });

  return {
    width,
    height: SCENE.height,
    scale,
    sidewalkFt,
    X,
    nearCurb: X(0),
    farCurb: X(D),
    timedEnd: X(crossing.timedDistance),
    pushbutton: X(-(Number(pushbutton) || 0)),
    lanes,
    lines,
    bars,
    ticks,
    // the signal heads stand on the sidewalk just above the crosswalk
    nearHead: X(-sidewalkFt / 2),
    farHead: X(D + sidewalkFt / 2),
  };
}

/** Split [t0, t1] at the boundaries it crosses, each piece tagged. */
export function splitSpan(t0, t1, cuts) {
  const out = [];
  let from = t0;
  for (const cut of cuts) {
    if (cut.at <= from) continue;
    if (cut.at >= t1) break;
    out.push({ t0: from, t1: cut.at, kind: cut.before });
    from = cut.at;
  }
  const last = cuts.find((c) => c.at >= t1) || null;
  out.push({ t0: from, t1, kind: last ? last.before : cuts.length ? cuts[cuts.length - 1].after : 'ok' });
  return out.filter((p) => p.t1 - p.t0 > 1e-6);
}

/**
 * The cuts a walking pedestrian's bar is coloured by: fine before the
 * yellow, amber into it, red into the red clearance, and dark red once
 * conflicting traffic has been released.
 */
function closingCuts(times) {
  return [
    { at: times.yellowStart, before: 'cross', after: 'cross-yellow' },
    { at: times.redStart, before: 'cross-yellow', after: 'cross-red' },
    { at: times.release, before: 'cross-red', after: 'cross-late' },
  ];
}

/** The timeline's rows for a pedestrian signal timing. */
export function pedSignalRows(timing, end) {
  const { times, lpi, walk, late, slow } = timing;
  const rows = [];
  // Labels are short: the label column eats into a phone's width.
  rows.push({
    id: 'ped',
    label: 'Ped signal',
    spans: [
      ...(lpi > 0 ? [{ t0: 0, t1: lpi, kind: 'lpi', text: 'LPI' }] : []),
      { t0: lpi, t1: walk, kind: 'walk', text: 'WALK' },
      { t0: walk, t1: times.yellowStart, kind: 'fdw', text: "Flashing DON'T WALK" },
      { t0: times.yellowStart, t1: end, kind: 'dw', text: "DON'T WALK" },
    ],
  });
  rows.push({
    id: 'parallel',
    label: 'Parallel',
    spans: [
      ...(lpi > 0 ? [{ t0: 0, t1: lpi, kind: 'red', text: 'Red' }] : []),
      { t0: lpi, t1: times.yellowStart, kind: 'green', text: 'Green' },
      { t0: times.yellowStart, t1: times.redStart, kind: 'yellow', text: 'Yellow' },
      ...(times.release > times.redStart
        ? [{ t0: times.redStart, t1: times.release, kind: 'red-clear', text: 'Red clearance' }]
        : []),
      { t0: times.release, t1: end, kind: 'red', text: 'Red' },
    ],
  });
  rows.push({
    id: 'conflicting',
    label: 'Conflicting',
    spans: [
      { t0: 0, t1: times.release, kind: 'red', text: 'Red' },
      { t0: times.release, t1: end, kind: 'green', text: 'Green' },
    ],
  });
  const cuts = closingCuts(times);
  rows.push({
    id: 'late',
    label: 'Late starter',
    spans: splitSpan(late.start, late.arrive, cuts).map((p) => ({ ...p, text: '' })),
  });
  rows.push({
    id: 'slow',
    label: '3 ft/s walker',
    spans: splitSpan(slow.start, slow.arrive, cuts).map((p) => ({ ...p, text: '' })),
  });
  return rows;
}

/** The timeline's rows for an RRFB. */
export function rrfbRows(timing, end) {
  return [
    {
      id: 'beacons',
      label: 'Beacons',
      spans: [
        { t0: 0, t1: timing.duration, kind: 'flash', text: 'Flashing' },
        { t0: timing.duration, t1: end, kind: 'dark', text: 'Dark' },
      ],
    },
    {
      id: 'walker',
      label: 'Pedestrian',
      spans: [
        ...(timing.startUp > 0 ? [{ t0: 0, t1: timing.startUp, kind: 'startup', text: 'Start-up' }] : []),
        ...splitSpan(timing.walker.start, timing.walker.arrive, [
          { at: timing.duration, before: 'cross', after: 'cross-late' },
        ]).map((p) => ({ ...p, text: '' })),
      ],
    },
  ];
}

/** Pixel rows of the timeline. */
export const TIMELINE = { top: 6, row: 20, gap: 6, axisGap: 6, tickLabel: 13, bottom: 6 };

/**
 * Timeline geometry: rows of spans against a seconds axis, with a label
 * column on the left. Span text is kept only where it fits.
 */
export function timelineGeometry(rows, { start = 0, end, width, labelColumn = 84, measure = labelWidth } = {}) {
  const left = labelColumn;
  const right = width - 8;
  const T = (t) => left + ((t - start) / (end - start)) * (right - left);
  const out = rows.map((row, i) => ({
    ...row,
    y: TIMELINE.top + i * (TIMELINE.row + TIMELINE.gap),
    spans: row.spans
      .filter((sp) => sp.t1 > sp.t0)
      .map((sp) => {
        const x0 = T(Math.max(start, sp.t0));
        const x1 = T(Math.min(end, sp.t1));
        return { ...sp, x0, x1, showText: !!sp.text && measure(sp.text, 10) + 8 <= x1 - x0 };
      }),
  }));
  const axisY = TIMELINE.top + rows.length * (TIMELINE.row + TIMELINE.gap) - TIMELINE.gap + TIMELINE.axisGap;
  const step = tickStep(end - start, Math.max(3, Math.floor((right - left) / 46)), [1, 2, 5, 10, 15, 20, 30, 60]);
  const ticks = [];
  for (let t = Math.ceil(start / step) * step; t <= end + 1e-6; t += step) {
    ticks.push({ x: T(t), label: `${t}` });
  }
  return {
    width,
    height: axisY + TIMELINE.tickLabel + TIMELINE.bottom,
    left,
    right,
    T,
    rows: out,
    axisY,
    ticks,
    start,
    end,
  };
}

/**
 * One bar per scenario ([{ id, label, timing }]), each run from the start
 * of WALK to the moment conflicting traffic is released: the pedestrian's
 * split. For an RRFB, the flash time. Rows for timelineGeometry.
 */
export function scenarioRows(items, kind = 'signal') {
  return items.map(({ id, label, timing: tm }) => {
    if (kind === 'rrfb') {
      return { id, label, spans: [{ t0: 0, t1: tm.duration, kind: 'flash', text: 'Flashing' }] };
    }
    const { times } = tm;
    return {
      id,
      label,
      spans: [
        ...(tm.lpi > 0 ? [{ t0: 0, t1: tm.lpi, kind: 'lpi', text: 'LPI' }] : []),
        { t0: tm.lpi, t1: tm.walk, kind: 'walk', text: 'WALK' },
        { t0: tm.walk, t1: times.yellowStart, kind: 'fdw', text: 'FDW' },
        { t0: times.yellowStart, t1: times.redStart, kind: 'yellow', text: 'Yellow' },
        { t0: times.redStart, t1: times.release, kind: 'red-clear', text: 'Red' },
      ],
    };
  });
}

/** Where a comparison bar ends: the split, or the RRFB's flash time. */
export const barEnd = (tm, kind = 'signal') => (kind === 'rrfb' ? tm.duration : tm.times.release);
