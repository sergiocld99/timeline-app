import test from 'node:test';
import assert from 'node:assert';
import Travel from '../models/Travel.js';
import { getAllTravels } from '../controller/travelController.js';

const ID_A = '65f000000000000000000001';
const ID_B = '65f000000000000000000002';
const BOTH_DIRECTIONS = [{
  $or: [
    { origin: ID_A, destination: ID_B },
    { origin: ID_B, destination: ID_A }
  ]
}];

const request = (t, query) => {
  const chain = { populate: () => chain, sort: () => Promise.resolve([]) };
  const find = t.mock.method(Travel, 'find', () => chain);
  const res = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json() { return this; } };
  getAllTravels({ query }, res);
  return { find, res };
};

test('locBetween matches both directions and keeps the other filters', (t) => {
  const { find } = request(t, { locBetween: `${ID_A},${ID_B}`, userId: '7', modeOfTransport: 'bus' });
  const filter = find.mock.calls[0].arguments[0];

  assert.deepStrictEqual(filter.$and, BOTH_DIRECTIONS);
  assert.strictEqual(filter.userId, 7);
  assert.strictEqual(filter.modeOfTransport, 'bus');
  assert.ok(filter.startTime.$gte && filter.startTime.$lte);
});

test('locBetween keeps the guest filter', (t) => {
  const { find } = request(t, { locBetween: `${ID_A},${ID_B}` });
  const filter = find.mock.calls[0].arguments[0];

  assert.deepStrictEqual(filter.$or, [{ userId: { $exists: false } }, { userId: null }]);
  assert.deepStrictEqual(filter.$and, BOTH_DIRECTIONS);
});

test('without locBetween the filter is unchanged', (t) => {
  const { find } = request(t, { userId: '7' });
  assert.ok(!('$and' in find.mock.calls[0].arguments[0]));
});

for (const [name, query] of Object.entries({
  'an empty value': { locBetween: '' },
  'a single ID': { locBetween: ID_A },
  'three IDs': { locBetween: `${ID_A},${ID_B},${ID_A}` },
  'an invalid ID': { locBetween: `${ID_A},nope` },
  'a repeated parameter': { locBetween: [ID_A, ID_B] },
  'locFrom': { locBetween: `${ID_A},${ID_B}`, locFrom: ID_A },
  'locTo': { locBetween: `${ID_A},${ID_B}`, locTo: ID_A },
})) {
  test(`locBetween responds 400 with ${name}`, (t) => {
    const { find, res } = request(t, query);
    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(find.mock.callCount(), 0);
  });
}
