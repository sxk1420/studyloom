import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createClock,
  advance,
  visibility,
  pause,
  resume,
  infer
} from '../src/engine.mjs';

function threeDepartures(clock) {
  for (const start of [10000, 30000, 50000]) {
    visibility(clock, true, start);
    visibility(clock, false, start + 10000);
  }
}

function verify(name, clock, expected) {
  const actual = {
    elapsedMs: clock.elapsedMs,
    hiddenMs: clock.hiddenMs,
    switches: clock.switches,
    suggest: infer(clock).suggest
  };

  console.log(JSON.stringify({
    scenario: name,
    ...actual
  }));

  assert.deepEqual(actual, expected);
}

test('A3: normal observation', () => {
  const clock = createClock(0, true);

  threeDepartures(clock);
  advance(clock, 300000);

  verify('Normal observation', clock, {
    elapsedMs: 300000,
    hiddenMs: 30000,
    switches: 3,
    suggest: true
  });
});

test('A3: manual pause excludes inactive time', () => {
  const clock = createClock(0, true);

  threeDepartures(clock);
  pause(clock, 60000);
  resume(clock, 120000);
  advance(clock, 300000);

  verify('Manual pause', clock, {
    elapsedMs: 240000,
    hiddenMs: 30000,
    switches: 3,
    suggest: false
  });
});

test('A3: observation disabled', () => {
  const clock = createClock(0, false);

  threeDepartures(clock);
  advance(clock, 300000);

  verify('Observation disabled', clock, {
    elapsedMs: 300000,
    hiddenMs: 0,
    switches: 0,
    suggest: false
  });
});

test('A3: prolonged single departure', () => {
  const clock = createClock(0, true);

  visibility(clock, true, 10000);
  visibility(clock, false, 130000);
  advance(clock, 300000);

  verify('Prolonged departure', clock, {
    elapsedMs: 300000,
    hiddenMs: 120000,
    switches: 1,
    suggest: true
  });
});

test('A3: duplicate visibility events', () => {
  const clock = createClock(0, true);

  visibility(clock, true, 10000);
  visibility(clock, true, 20000);
  visibility(clock, false, 30000);
  advance(clock, 300000);

  verify('Duplicate visibility events', clock, {
    elapsedMs: 300000,
    hiddenMs: 20000,
    switches: 1,
    suggest: false
  });
});

test('A3: departures during manual pause', () => {
  const clock = createClock(0, true);

  pause(clock, 10000);
  visibility(clock, true, 20000);
  visibility(clock, false, 30000);
  resume(clock, 70000);
  advance(clock, 360000);

  verify('Departures during pause', clock, {
    elapsedMs: 300000,
    hiddenMs: 0,
    switches: 0,
    suggest: false
  });
});

test('A3: two short departures', () => {
  const clock = createClock(0, true);

  visibility(clock, true, 10000);
  visibility(clock, false, 20000);

  visibility(clock, true, 30000);
  visibility(clock, false, 40000);

  advance(clock, 300000);

  verify('Two short departures', clock, {
    elapsedMs: 300000,
    hiddenMs: 20000,
    switches: 2,
    suggest: false
  });
});

