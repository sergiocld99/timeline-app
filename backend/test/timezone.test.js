import test from 'node:test';
import assert from 'node:assert/strict';

import Travel from '../models/Travel.js';

const WALL_CLOCK = '2099-08-18T16:20';
const STORED = '2099-08-18T16:20:00.000Z';

test('zoneless dates keep their digits when the machine is not in UTC', async () => {
  process.env.TZ = 'America/Argentina/Buenos_Aires';
  assert.equal(new Date(WALL_CLOCK).toISOString(), '2099-08-18T19:20:00.000Z');

  await import('../config/timezone.js');

  const travel = new Travel({ startTime: WALL_CLOCK });
  assert.equal(travel.startTime.toISOString(), STORED);

  const query = Travel.find({ startTime: { $gte: WALL_CLOCK } });
  query.cast();
  assert.equal(query.getFilter().startTime.$gte.toISOString(), STORED);
});
