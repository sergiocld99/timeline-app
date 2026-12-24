import test from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import Travel from '../models/Travel.js';
import Visit from '../models/Visit.js';
import { calculateVisitsForDate } from '../services/visitService.js';

const SERVER_TIME_ZONES = ['UTC', 'America/Argentina/Buenos_Aires', 'Asia/Tokyo'];
const originalTimeZone = process.env.TZ;

const place = () => ({ _id: new mongoose.Types.ObjectId() });
const [home, work, gym] = [place(), place(), place()];

const travel = (startTime, endTime, origin, destination) => ({
  startTime: new Date(startTime),
  endTime: new Date(endTime),
  origin,
  destination,
});

const TRAVELS = [
  travel('2025-11-07T18:00:00.000Z', '2025-11-07T18:30:00.000Z', home, work),
  travel('2025-11-07T20:00:00.000Z', '2025-11-07T20:30:00.000Z', work, home),
  travel('2025-11-08T00:47:00.000Z', '2025-11-08T01:09:00.000Z', home, gym),
  travel('2025-11-08T22:00:00.000Z', '2025-11-08T22:30:00.000Z', gym, home),
];

const mockTravels = (t) => t.mock.method(Travel, 'find', ({ startTime }) => {
  const found = TRAVELS.filter(({ startTime: s }) => s >= startTime.$gte && s <= startTime.$lte);
  const query = { populate: () => query, sort: () => Promise.resolve(found) };
  return query;
});

for (const timeZone of SERVER_TIME_ZONES) {
  test(`calculateVisitsForDate on a server in ${timeZone}`, async (t) => {
    process.env.TZ = timeZone;
    t.after(() => {
      if (originalTimeZone === undefined) delete process.env.TZ;
      else process.env.TZ = originalTimeZone;
    });

    await t.test('uses only the travels of the requested day', async (t) => {
      mockTravels(t);

      const [visit, ...others] = await calculateVisitsForDate('2025-11-07', 1);

      assert.strictEqual(others.length, 0);
      assert.strictEqual(visit.arrivalTime.toISOString(), '2025-11-07T18:30:00.000Z');
      assert.strictEqual(visit.durationMinutes, 90);
    });

    await t.test('keeps a stay that starts early and ends late on the same day', async (t) => {
      mockTravels(t);

      const visits = await calculateVisitsForDate('2025-11-08', 1);

      assert.deepStrictEqual(visits.map(v => v.arrivalTime.toISOString()), ['2025-11-08T01:09:00.000Z']);
    });

    await t.test('stores the visit date at midnight of its literal day', async (t) => {
      mockTravels(t);

      const [visit] = await calculateVisitsForDate('2025-11-08', 1);

      assert.strictEqual(new Visit(visit).date.toISOString(), '2025-11-08T00:00:00.000Z');
    });
  });
}
