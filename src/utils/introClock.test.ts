import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INTRO_TIMING,
  introClock,
  introFastForward,
  onIntroFast,
  resetIntroClockSettled,
} from './introClock.ts';

test('introClock runs crisp fast-paced timing constants (~40% faster than default)', () => {
  assert.ok(INTRO_TIMING.wordAt < 0.25);
  assert.ok(INTRO_TIMING.wordDur <= 0.5);
  assert.ok(INTRO_TIMING.instrAt < 0.5);
  assert.ok(INTRO_TIMING.copyAt < 0.7);
});

test('introFastForward accelerates playback scale cleanly and triggers registered callbacks', () => {
  introClock.t = 0.2;
  introClock.scale = 1;
  introClock.done = false;

  let fired = 0;
  const unsub = onIntroFast(() => {
    fired += 1;
  });

  introFastForward();
  assert.equal(introClock.scale, INTRO_TIMING.ffScale);
  assert.equal(fired, 1);

  // Calling again while already accelerated is idempotent
  introFastForward();
  assert.equal(fired, 1);

  unsub();
  resetIntroClockSettled();
  assert.equal(introClock.done, true);
  assert.equal(introClock.t, 999);
});
