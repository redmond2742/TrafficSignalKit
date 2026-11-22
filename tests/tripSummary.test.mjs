import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTripDuration, formatTripDistance, formatTripStart, tripSummaryTiles } from '../src/utils/tripSummary.js';

test('durations read as seconds, minutes and seconds, or hours and minutes', () => {
  assert.equal(formatTripDuration(45.4), '45 s');
  assert.equal(formatTripDuration(143), '2 min 23 s');
  assert.equal(formatTripDuration(3852), '1 h 04 min');
  assert.equal(formatTripDuration(0), '0 s');
  assert.equal(formatTripDuration(NaN), '—');
});

test('distance is in miles from a quarter mile, in feet below', () => {
  assert.deepEqual(formatTripDistance(6802), { value: '1.29', unit: 'mi' });
  assert.deepEqual(formatTripDistance(1320), { value: '0.25', unit: 'mi' });
  assert.deepEqual(formatTripDistance(1250.6), { value: '1,251', unit: 'ft' });
  assert.deepEqual(formatTripDistance(undefined), { value: '—', unit: '' });
});

test('the start reads as a date and a time, not a printed Date object', () => {
  const text = formatTripStart(new Date(2026, 3, 14, 7, 20, 59));
  assert.equal(text, 'Tue, Apr 14, 2026, 7:20:59 AM');
  assert.ok(!/GMT/.test(text));
  assert.equal(formatTripStart(null), '');
});

test('six tiles in reading order, with consistent units', () => {
  const tiles = tripSummaryTiles({ seconds: 143, feet: 6802, mph: 32.43, stops: 1, stoppedSeconds: 5 });
  assert.deepEqual(tiles.map((t) => [t.label, t.value, t.unit]), [
    ['Travel time', '2 min 23 s', ''],
    ['Distance', '1.29', 'mi'],
    ['Average speed', '32.4', 'mph'],
    ['Stops', '1', 'stop'],
    ['Time stopped', '5 s', ''],
    ['Average stop', '5 s', ''],
  ]);
});

test('no stops gives a dash for the average stop, never NaN', () => {
  const tiles = tripSummaryTiles({ seconds: 60, feet: 2000, mph: 22.7, stops: 0, stoppedSeconds: 0 });
  const byKey = Object.fromEntries(tiles.map((t) => [t.key, t]));
  assert.equal(byKey['average-stop'].value, '—');
  assert.equal(byKey.stops.unit, 'stops');
  assert.ok(tiles.every((t) => !/NaN|undefined/.test(`${t.value}${t.unit}`)));
});

test('nothing plotted, no tiles; a zero-length trip has no speed', () => {
  assert.deepEqual(tripSummaryTiles(null), []);
  const speed = tripSummaryTiles({ seconds: 0, feet: 0, mph: null, stops: 0, stoppedSeconds: 0 }).find((t) => t.key === 'speed');
  assert.deepEqual([speed.value, speed.unit], ['—', '']);
});
