import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beardDensity } from '../character/runner-grooming.js';

test('full and long beards taper gradually below the chin', () => {
  for (const style of ['full', 'long']) {
    assert.ok(beardDensity(0, 96, style) > beardDensity(0, 106, style));
    assert.ok(beardDensity(0, 106, style) > 0);
    assert.equal(beardDensity(0, 115, style), 0);
  }
});
