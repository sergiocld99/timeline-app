import test from 'node:test';
import assert from 'node:assert';
import { TravelRules } from '../domain/travelRules.js';

test('TravelRules.validateDuration', async (t) => {
  await t.test('should throw error if startTime is missing', () => {
    assert.throws(() => TravelRules.validateDuration(null, '2026-02-24T18:00:00Z'), /Start and end time are required/);
  });

  await t.test('should throw error if endTime is missing', () => {
    assert.throws(() => TravelRules.validateDuration('2026-02-24T18:00:00Z', null), /Start and end time are required/);
  });

  await t.test('should throw error if duration is negative', () => {
    const start = '2026-02-24T20:00:00Z';
    const end = '2026-02-24T18:00:00Z';
    assert.throws(() => TravelRules.validateDuration(start, end), /Travel duration cannot be negative/);
  });

  await t.test('should throw error if duration is zero', () => {
    const time = '2026-02-24T18:00:00Z';
    assert.throws(() => TravelRules.validateDuration(time, time), /Travel duration cannot be zero/);
  });

  await t.test('should throw error if duration exceeds 24 hours', () => {
    const start = '2026-02-24T18:00:00Z';
    const end = '2026-02-25T19:00:00Z'; // 25 hours
    assert.throws(() => TravelRules.validateDuration(start, end), /Travel duration cannot exceed 24 hours/);
  });

  await t.test('should not throw error if duration is valid', () => {
    const start = '2026-02-24T18:00:00Z';
    const end = '2026-02-24T19:00:00Z'; // 1 hour
    assert.doesNotThrow(() => TravelRules.validateDuration(start, end));
  });
});

test('TravelRules.validateCrosses', async (t) => {
  await t.test('should accept empty, undefined or non-array values', () => {
    assert.doesNotThrow(() => TravelRules.validateCrosses([]));
    assert.doesNotThrow(() => TravelRules.validateCrosses(undefined));
    assert.doesNotThrow(() => TravelRules.validateCrosses(null));
  });

  await t.test('should accept unique cross IDs', () => {
    assert.doesNotThrow(() => TravelRules.validateCrosses(['a1', 'b2', 'c3']));
  });

  await t.test('should accept unique populated cross objects', () => {
    const crosses = [
      { _id: 'a1', name: 'Cruce A' },
      { _id: 'b2', name: 'Cruce B' },
    ];
    assert.doesNotThrow(() => TravelRules.validateCrosses(crosses));
  });

  await t.test('should reject duplicate cross IDs with BusinessRuleError', () => {
    try {
      TravelRules.validateCrosses(['a1', 'b2', 'a1', 'b2', 'a1']);
      assert.fail('expected TravelRules.validateCrosses to throw');
    } catch (error) {
      assert.strictEqual(error.name, 'BusinessRuleError');
      assert.strictEqual(error.code, 'travel_duplicate_crosses');
      assert.deepStrictEqual(error.params, { crossIds: ['a1', 'b2'] });
    }
  });

  await t.test('should detect duplicates when mixing IDs and populated objects', () => {
    assert.throws(
      () => TravelRules.validateCrosses([{ _id: 'a1' }, 'b2', 'a1']),
      /Travel crosses cannot contain duplicates/
    );
  });
});

test('TravelRules.normalizeCrosses', async (t) => {
  await t.test('should map populated crosses to their ID strings', () => {
    assert.deepStrictEqual(
      TravelRules.normalizeCrosses([{ _id: 'a1' }, 'b2']),
      ['a1', 'b2']
    );
  });

  await t.test('should return non-array values unchanged', () => {
    assert.strictEqual(TravelRules.normalizeCrosses(undefined), undefined);
  });
});
