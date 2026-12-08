import { infer } from '../src/engine.mjs';

const elapsedTimes = [299999, 300000, 300001, 600000];
const departures = [0, 2, 3, 4];
const hiddenTimes = [0, 119999, 120000, 120001];

const results = [];

for (const elapsedMs of elapsedTimes) {
  for (const switches of departures) {
    for (const hiddenMs of hiddenTimes) {
      const expected =
        elapsedMs >= 300000 &&
        (switches >= 3 || hiddenMs >= 120000);

      const actual = infer({
        elapsedMs,
        switches,
        hiddenMs
      }).suggest;

      results.push({
        elapsedMs,
        switches,
        hiddenMs,
        expected,
        actual,
        pass: expected === actual
      });
    }
  }
}

const passed = results.filter(r => r.pass).length;
const failed = results.length - passed;

console.table(results);

console.log('\n=== A3 EXPERIMENT 1 ===');
console.log('Total combinations:', results.length);
console.log('Passed:', passed);
console.log('Failed:', failed);
console.log(
  'Agreement with specification:',
  (passed / results.length * 100).toFixed(2) + '%'
);
console.log(
  'Positive inferences:',
  results.filter(r => r.actual === true).length
);
console.log(
  'Abstentions:',
  results.filter(r => r.actual === false).length
);

console.table(elapsedTimes.map(time => {
  const group = results.filter(r => r.elapsedMs === time);

  return {
    elapsedMs: time,
    cases: group.length,
    positive: group.filter(r => r.actual === true).length,
    abstain: group.filter(r => r.actual === false).length,
    passed: group.filter(r => r.pass).length
  };
}));

if (failed > 0) {
  console.table(results.filter(r => !r.pass));
  process.exitCode = 1;
}
