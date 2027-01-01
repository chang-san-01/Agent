import test from 'node:test';
import assert from 'node:assert/strict';

import { greet } from '../src/index.js';

test('greet returns a greeting that includes the name', () => {
  assert.equal(greet('World'), 'Hello, World!');
});

test('greet rejects an empty name', () => {
  assert.throws(() => greet(''), TypeError);
});
