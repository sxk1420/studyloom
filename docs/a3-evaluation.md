# Studyloom — Assignment 3 Evaluation

## Evaluation question

Does Studyloom generate adaptation suggestions only when
its stated observation conditions are satisfied, while
preserving student control over consequential changes?

## Implementation baseline

Original A2 submission commit:
09b74b4de312013b5f0063c5bd8c44ffdd2961de

Evaluation branch: a3-evaluation
Evaluation date: 8 December 2026
Environment: macOS, Node.js v24.9.0, npm 11.6.0.

The original application implementation is unchanged.
Additional experiments evaluate the submitted system.

## Experiment 1: Decision-rule correctness

Method:
A factorial evaluation varied elapsed time, page departures
and hidden duration across four values each, producing
64 synthetic input combinations.

Results:
- 64/64 outcomes matched the specified inference rule.
- 36 positive inferences.
- 28 abstentions.
- All 16 cases below 300 seconds abstained.
- At and above 300 seconds, 12 of 16 cases at each
  elapsed-time level produced positive inferences.

Interpretation:
The implemented inference engine conforms to its specified
decision rule across the tested combinations.

Limitation:
This measures specification agreement, not distraction
detection accuracy. Some synthetic combinations are not
representative of realistic browser sessions.
Interface-level adaptation eligibility is evaluated separately.

## Experiment 2: Student authority

Method:
Fifteen supplementary jsdom interface tests used simulated
observations across seven maximum block settings:
5, 10, 15, 16, 25, 42 and 240 minutes.

Results:
- 15/15 tests passed.
- No shorter-block suggestion at 5, 10 or 15 minutes.
- Suggestions preserved existing settings until acceptance.
- Acceptance changed eligible settings to 15 minutes.
- Rejection preserved original settings.
- Undo restored original settings.

Interpretation:
The tested interaction paths preserve explicit user
authority and reversibility.

Limitation:
Automated interface tests establish functional behaviour,
not whether independent users understand the controls.

## Experiment 3: Observation accounting

Method:
Seven controlled synthetic clock and visibility-event
sequences examined elapsed time, hidden time, repeated
events, manual pauses and disabled observation.

Results:
All seven scenarios matched predefined expectations.

| Scenario | Elapsed seconds | Hidden seconds | Departures | Inference |
|---|---:|---:|---:|---|
| Normal observation | 300 | 30 | 3 | Positive |
| Manual pause | 240 | 30 | 3 | Abstain |
| Observation disabled | 300 | 0 | 0 | Abstain |
| Prolonged departure | 300 | 120 | 1 | Positive |
| Duplicate events | 300 | 20 | 1 | Abstain |
| Departures during pause | 300 | 0 | 0 | Abstain |
| Two short departures | 300 | 20 | 2 | Abstain |

Interpretation:
Excluding a 60-second manual pause changed the inference
from positive to abstention despite identical departure
counts and hidden durations.

Limitation:
Synthetic events establish accounting correctness,
not measurement accuracy across all browsers and devices.

## Experiment 4: Observational ambiguity

Method:
Two pairs of hypothetical behaviours were represented
using identical synthetic observation inputs.

Results:
- Productive reading and social media browsing:
  both produced positive inference.
- Focused study and off-screen distraction:
  both produced abstention.

Both paired demonstrations passed.

Interpretation:
Page visibility cannot distinguish behaviourally different
situations that produce the same observable signals.
Identical inputs producing identical outputs is expected
for a deterministic engine; the demonstration illustrates
an information limitation rather than classifier performance.

Limitation:
These were hypothetical scenarios, not participant
observations or measured false-positive rates.

## Supplementary live evidence from A2

The earlier developer walkthroughs recorded:
- 30 seconds elapsed, one departure and 23 seconds hidden:
  no adaptation proposed.
- 307 seconds elapsed, ten departures and 264 seconds hidden:
  adaptation proposed.

These provide examples of actual browser observation.
They are developer-generated demonstrations, not evidence
of student concentration or educational effectiveness.

## Regression verification

Original automated suite: 63 tests.
Additional A3 automated tests: 24.
Final automated suite: 87 passed, zero failed.

The 64 inference combinations are a separate experiment
and are not included in the automated test-suite count.

## Learning and limitations

The evaluation distinguishes sensing correctness,
decision-rule correctness and human interpretation.

Correct implementation cannot overcome missing contextual
information. This supports the design choice to present
tentative suggestions rather than automatic adaptation.

The fixed thresholds and 15-minute target remain
unvalidated heuristics.

The earlier active-timer Undo defect also demonstrated
that interaction recovery requires careful preservation
of task identity, not merely restoration of visible values.

## Next steps

A controlled participant evaluation could independently vary
explanation detail and recommendation suitability.

Measure initial and final decisions, comprehension,
decision time, acceptance of suitable recommendations and
rejection of unsuitable recommendations.

This would investigate appropriate reliance rather than
assuming that functional correctness implies effective
human-system interaction.

## AI assistance

ChatGPT assisted with evaluation design, supplementary
test-code generation, documentation and interpretation.
I executed the experiments locally and reviewed the
actual terminal outputs.

## Reproduction

Run from the repository root:

npm ci
node scripts/a3-inference.mjs
node --test tests/a3-authority.test.mjs
node --test tests/a3-observation.test.mjs
node --test tests/a3-ambiguity.test.mjs
npm test

Raw evaluation outputs and environment information are
available in docs/a3-evidence/.

