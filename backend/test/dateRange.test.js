import test from 'node:test';
import assert from 'node:assert';
import Travel from '../models/Travel.js';
import { getAllTravels } from '../controller/travelController.js';
import { getDateFrom, getDateTo } from '../utils/index.js';

const SERVER_TIME_ZONES = ['UTC', 'America/Argentina/Buenos_Aires', 'Asia/Tokyo'];
const originalTimeZone = process.env.TZ;

const from = (dateFrom) => getDateFrom({ query: { dateFrom } }).toISOString();
const to = (dateTo) => getDateTo({ query: { dateTo } }).toISOString();

for (const timeZone of SERVER_TIME_ZONES) {
  test(`date range on a server in ${timeZone}`, async (t) => {
    process.env.TZ = timeZone;
    t.after(() => {
      if (originalTimeZone === undefined) delete process.env.TZ;
      else process.env.TZ = originalTimeZone;
    });

    await t.test('reads values without a time zone literally', () => {
      assert.strictEqual(from('2025-11-08T00:00'), '2025-11-08T00:00:00.000Z');
      assert.strictEqual(to('2025-11-08T23:59'), '2025-11-08T23:59:00.000Z');
      assert.strictEqual(to('2025-11-08T23:59:59.999'), '2025-11-08T23:59:59.999Z');
    });

    await t.test('keeps date-only values and explicit time zones unchanged', () => {
      assert.strictEqual(from('2025-11-08'), '2025-11-08T00:00:00.000Z');
      assert.strictEqual(from('2025-11-08T10:00:00.000Z'), '2025-11-08T10:00:00.000Z');
      assert.strictEqual(from('2025-11-08T10:00:00-03:00'), '2025-11-08T13:00:00.000Z');
    });

    await t.test('defaults to whole days in Argentina', (t) => {
      // 01:30 UTC on the 10th is still 22:30 on the 9th in Argentina
      t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-03-10T01:30:00.000Z') });

      assert.strictEqual(getDateFrom({ query: {} }).toISOString(), '2026-02-07T00:00:00.000Z');
      assert.strictEqual(getDateTo({ query: {} }).toISOString(), '2026-03-09T23:59:59.000Z');
    });
  });
}

test('getAllTravels assigns each travel to the range where it starts', (t) => {
  const query = { populate: () => query, sort: () => Promise.resolve([]) };
  const find = t.mock.method(Travel, 'find', () => query);

  getAllTravels(
    { query: { dateFrom: '2025-11-07T00:00', dateTo: '2025-11-07T23:59', userId: '1' } },
    { json: () => {}, status: () => ({ json: () => {} }) }
  );

  const filter = find.mock.calls[0].arguments[0];
  assert.deepStrictEqual(filter.startTime, {
    $gte: new Date('2025-11-07T00:00:00.000Z'),
    $lte: new Date('2025-11-07T23:59:00.000Z'),
  });
  assert.strictEqual('endTime' in filter, false);
});
