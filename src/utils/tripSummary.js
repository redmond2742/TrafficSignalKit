/**
 * The GPX time-space page's trip summary, as tiles a person can read.
 *
 * The page used to show the raw values: a JavaScript Date printed whole
 * ("Tue Apr 14 2026 07:20:59 GMT-0700 (Pacific Daylight Time)"), times as
 * hh:mm:ss.ms, "NaN" for the average stop when there were none, and units
 * that changed case from one box to the next. These take the numbers
 * (processTimeSpace's gpxSummary) and give each tile a value and a unit.
 *
 * Framework free, so it runs under `node --test`.
 */

/** What counts as stopped, as processTimeSpace measures it. */
export const STOP_RULE = "below 3 mph for at least 3 seconds";

const FEET_PER_MILE = 5280;

/** "45 s", "2 min 23 s", "1 h 04 min". */
export function formatTripDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return `${h} h ${String(m).padStart(2, "0")} min`;
  if (m) return `${m} min ${s} s`;
  return `${s} s`;
}

/** Miles for anything from a quarter mile up, feet below that. */
export function formatTripDistance(feet) {
  if (!Number.isFinite(feet) || feet < 0) return { value: "—", unit: "" };
  if (feet >= FEET_PER_MILE / 4) return { value: (feet / FEET_PER_MILE).toFixed(2), unit: "mi" };
  return { value: Math.round(feet).toLocaleString("en-US"), unit: "ft" };
}

/** "Tue, Apr 14, 2026, 7:20:59 AM", in the GPX file's own clock. */
export function formatTripStart(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** The six tiles, in reading order. */
export function tripSummaryTiles(summary) {
  if (!summary) return [];
  const distance = formatTripDistance(summary.feet);
  const stops = Number.isFinite(summary.stops) ? summary.stops : 0;
  const speed = Number.isFinite(summary.mph) ? summary.mph.toFixed(1) : "—";
  return [
    { key: "time", label: "Travel time", value: formatTripDuration(summary.seconds), unit: "" },
    { key: "distance", label: "Distance", value: distance.value, unit: distance.unit },
    { key: "speed", label: "Average speed", value: speed, unit: speed === "—" ? "" : "mph" },
    { key: "stops", label: "Stops", value: String(stops), unit: stops === 1 ? "stop" : "stops" },
    { key: "stopped", label: "Time stopped", value: formatTripDuration(summary.stoppedSeconds), unit: "" },
    {
      key: "average-stop",
      label: "Average stop",
      // no stops, no average: this used to read NaN
      value: stops ? formatTripDuration(summary.stoppedSeconds / stops) : "—",
      unit: "",
    },
  ];
}
