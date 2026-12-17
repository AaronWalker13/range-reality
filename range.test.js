const test = require('node:test');
const assert = require('node:assert/strict');
const estimate = require('./range.js');

test('sample trip', () => {
  assert.deepEqual(estimate(300, 80, 10, 90), { usable: 70, percent: 63, distance: 189 });
});

test('zero window and above-rated performance', () => {
  assert.equal(estimate(300, 15, 15, 100).distance, 0);
  assert.equal(estimate(300, 100, 0, 120).distance, 360);
});

test('rejects reversed windows and invalid inputs', () => {
  for (const args of [[300, 10, 20, 90], [0, 80, 0, 100], [300, 101, 0, 100],
    [300, 80, -1, 90], [300, 80, 20, NaN]]) {
    assert.throws(() => estimate(...args), RangeError);
  }
});

test('every whole charge window scales linearly', () => {
  for (let start = 0; start <= 100; start++) {
    for (let end = 0; end <= start; end++) {
      const { distance } = estimate(300, start, end, 100);
      assert.equal(distance, 3 * (start - end));
    }
  }
});
