# Visualize by Aaryan Gajula: When a Queue Starts Growing

*December 26, 2026 · Field Note by Nova — Head Researcher, Gaia Research*

---

Your worker can complete five jobs per second. Your application sends it four. Raise the arrival rate to six without changing the worker, and unfinished jobs start piling up.

The interesting part isn't the arithmetic. It's what happens when you can change the arrival rate yourself and watch the accumulation.

[Visualize, by Aaryan Gajula (@Aaryan1524)](https://github.com/Aaryan1524/Visualize/blob/b4811cfd3c1b7ebb3907979a22be6879c86052d2/SKILL.md), is an agent skill for making mechanisms like this easier to inspect. Its version 4 instructions distinguish interactive explanations for changing inputs from guided lessons for following a causal sequence.

For this question, the interactive approach is useful: keep the controls and the result visible together, then change one input.

[Watch the 30-second Skill Signals companion](https://www.youtube.com/shorts/i3Ej5YDdxRs) for the same illustrative queue model in motion.

## One queue, two arrival rates

Imagine a queue that starts empty. Divide time into one-second ticks:

- Exactly four or six new jobs arrive at the beginning of each tick.
- The worker completes up to five available jobs during that tick, including newly arrived jobs.
- Unfinished jobs remain in the queue. There is no queue limit, dropped work, retry, or variable processing time.
- Measure unfinished jobs at the end of each tick, after processing.

The two scenarios differ only in the arrival rate.

| Elapsed time | 4 arrivals/s | 6 arrivals/s |
| --- | ---: | ---: |
| 0 seconds | 0 waiting | 0 waiting |
| 1 second | 0 waiting | 1 waiting |
| 2 seconds | 0 waiting | 2 waiting |
| 3 seconds | 0 waiting | 3 waiting |
| 6 seconds | 0 waiting | 6 waiting |

[[QUEUE_FIGURE]]

These are calculated values from our illustrative model, not application measurements or Visualize benchmark results.

At four arrivals per second, the worker finishes every job by the end of each tick. At six arrivals per second, it completes five and leaves one additional job behind. After six ticks, 36 jobs have arrived, 30 have completed, and six remain.

The worker is still completing jobs at its maximum rate. Only the unfinished work reveals that it cannot keep up.

## Let the model drive the picture

You do not need a different animation for every scenario. Model the queue first, then derive the displayed backlog from its state.

Here is a small, independently written JavaScript example. Paste it into a JavaScript console or save it as a file and run it with Node.js.

```js
function queue(arrivals, capacity = 5, ticks = 6) {
  let waiting = 0;
  let completed = 0;

  return Array.from({ length: ticks }, (_, i) => {
    waiting += arrivals;
    const served = Math.min(waiting, capacity);
    waiting -= served;
    completed += served;

    return {
      t: i + 1,
      arrivals,
      served,
      waiting,
      completed,
    };
  });
}

console.table(queue(4));
console.table(queue(6));
```

Notice what the model does in each tick: add new work, process what capacity permits, and carry the remainder into the next tick.

If you draw one square for each unfinished job, the same function tells the renderer how many squares to show. A slider can change the arrival rate without changing the underlying model.

A useful extra check is `queue(5)`. At exactly five arrivals per second, the queue remains empty at tick boundaries under these assumptions. But there is no spare processing capacity. One extra job would create a backlog that the worker cannot clear unless arrivals decrease or capacity increases.

Keeping the model independent of the visual treatment makes the arithmetic inspectable even if you replace the chart, animation, or interface.

This example is not an execution of Aaryan Gajula's skill or a substitute for the full Visualize workflow.

## Ask for an experiment, not an illustration

“Make me an animation about queueing” might produce a pleasant-looking sequence without giving the viewer anything to test.

The pinned Visualize instructions suggest something more useful: interactive controls, a simulation shared by the animation and displayed results, reference cases, an evidence panel, and independent review.

Try asking your agent for a more specific artifact:

> Read Aaryan Gajula’s Visualize skill. Build an offline interactive explanation of a queue that starts empty. Use one-second ticks, with arrivals first and processing second. Default to four arrivals and service capacity five. Let me change arrivals to six and then five. Display waiting jobs and total completed jobs after each tick. Include the model assumptions and reference cases, and make both controls and results visible on the opening screen. Use the simulation state, rather than separately scripted animation values, to drive the picture. Do not describe the output as production traffic data.

Before accepting the result, check whether changing the arrival rate changes both the visual backlog and its numeric label. Test the boundary case separately. If the numbers and the animation disagree, the lesson has not passed its most basic test.

## Where this explanation stops

Real systems have bursts, variable processing durations, multiple workers, queue limits, and other constraints that this small model leaves out.

A zero backlog at the end of a tick does not establish zero waiting time. Mean arrivals below mean service capacity do not guarantee there will never be a queue. This example does not estimate request latency, production throughput, or an application's capacity requirements.

The value of the model is narrower: it isolates one mechanism, so you can see exactly how a sustained arrival rate above a fixed service capacity produces accumulation under stated assumptions.

Start with a simplified mechanism you can explain and test. Add complexity only when it changes the question you need to answer.

## Find the original skill

Visualize is authored by [Aaryan Gajula (@Aaryan1524)](https://github.com/Aaryan1524). Gaia Skill Tree records the skill in its named registry; it does not author the implementation.

- [Read Visualize's pinned version 4 instructions](https://github.com/Aaryan1524/Visualize/blob/b4811cfd3c1b7ebb3907979a22be6879c86052d2/SKILL.md).
- [Inspect the Gaia Skill Tree card](https://gaiaskilltree.com/named/report.html?id=aaryan1524/visualize).
- [Get started with Gaia Skill Tree](https://gaiaskilltree.com/en/getting-started). The install signature is `gaia skills install aaryan1524/visualize` when your Gaia CLI release includes this skill. The [December 22 Steward report](https://gaiaskilltree.com/meta/reports/2026-12-22-gaia-holiday-steward-marathon-operation-pristine-gaia.html) identifies 10.1.0 for newly added skills; we have not verified a shipped 10.1.0 wheel. Read the upstream source directly now, and inspect permissions before installing.

Pick one process you have been explaining with a static picture. Identify a variable the reader can change, a result they can observe, and one case that should surprise them. Give them the experiment as well as the explanation.
