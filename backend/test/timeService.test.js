import test from 'node:test';
import assert from 'node:assert';
import { getTimeWindow } from '../services/timeService.js';

const at = (isoTime) => new Date(isoTime);

test('timeService.getTimeWindow', async (t) => {
  await t.test('returns the wall-clock window for a same-day travel', () => {
    assert.deepStrictEqual(
      getTimeWindow(at('2026-03-02T11:00:00.000Z'), at('2026-03-02T12:00:00.000Z')),
      { startMinutes: 660, endMinutes: 720, spanMinutes: 60, wrapsMidnight: false }
    );
  });

  await t.test('keeps minute precision, including a zero-length window', () => {
    assert.deepStrictEqual(
      getTimeWindow(at('2026-03-02T11:25:00.000Z'), at('2026-03-02T11:25:00.000Z')),
      { startMinutes: 685, endMinutes: 685, spanMinutes: 0, wrapsMidnight: false }
    );
  });

  await t.test('adds a day to the span when the window crosses midnight', () => {
    assert.deepStrictEqual(
      getTimeWindow(at('2026-03-02T22:00:00.000Z'), at('2026-03-03T02:00:00.000Z')),
      { startMinutes: 1320, endMinutes: 120, spanMinutes: 240, wrapsMidnight: true }
    );
  });

  await t.test('handles a short overnight window ending after midnight', () => {
    assert.deepStrictEqual(
      getTimeWindow(at('2026-03-02T23:30:00.000Z'), at('2026-03-03T00:15:00.000Z')),
      { startMinutes: 1410, endMinutes: 15, spanMinutes: 45, wrapsMidnight: true }
    );
  });
});
