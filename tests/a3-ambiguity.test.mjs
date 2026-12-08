import { test } from 'node:test';
import assert from 'node:assert/strict';
import { infer } from '../src/engine.mjs';

/*
Hypothetical behaviours with matched synthetic inputs.
These are not observations from real participants.
*/

function evaluate(scenario, observations) {
  const result = infer(observations);

  console.log(JSON.stringify({
    scenario,
    ...observations,
    suggest: result.suggest
  }));

  return result;
}

test('A3: productive and unrelated departures are indistinguishable', () => {
  const observations = {
    elapsedMs: 300000,
    switches: 3,
    hiddenMs: 30000
  };

  const productive = evaluate(
    'Hypothetical productive reading',
    {...observations}
  );

  const unrelated = evaluate(
    'Hypothetical social media browsing',
    {...observations}
  );

  assert.equal(productive.suggest, true);
  assert.equal(unrelated.suggest, true);
  assert.deepEqual(productive, unrelated);
});

test('A3: focused study and off-screen distraction are indistinguishable', () => {
  const observations = {
    elapsedMs: 300000,
    switches: 0,
    hiddenMs: 0
  };

  const focused = evaluate(
    'Hypothetical focused study',
    {...observations}
  );

  const distracted = evaluate(
    'Hypothetical off-screen distraction',
    {...observations}
  );

  assert.equal(focused.suggest, false);
  assert.equal(distracted.suggest, false);
  assert.deepEqual(focused, distracted);
});

