We tested whether GPUs make skill search faster, and most of the time they did not. The one place they clearly won is narrower than the usual story, and a CPU baseline that is tuned and given the same number of threads is what shows it.

Reach is the search layer of Gaia Skill Heaven. It ranks skill records with BM25F, a standard keyword-ranking formula, and then admits every record within a relevance band of the best one. Scoring one query against a few hundred records is cheap. Scoring many queries at once against thousands of records, for many agents at the same time, looks like a job for a GPU. Whether to put it on CPUs, on one GPU or on several is often settled by assumption. The study settled it by measurement.

## What was tested

A tuned multithreaded CPU version and a CUDA version on one, two and three GPUs, on three registries of 300, 1,000 and 10,000 records, on one RTX A6000 node of a shared university cluster. Every version first had to reproduce the decisions of the original Reach code exactly. Hypotheses and verdict rules were written before the jobs ran, and a result inside a 10% tie band counts as a tie.

Both sides always got the same number of host threads, because the GPU version also runs on them. Early in the project, one thread on each side made the GPU look 6.25 times faster at 10,000 records. With eight threads on each side the ratio was 1.60.

## What was confirmed

Each line below is a claim in the [verified ledger](/research/gaia-reach-bm25f/ledger), with the record it was re-derived from.

- **Little work per launch goes to the CPU.** At 10,000 records the CPU wins at 16 queries per batch, where every GPU contender reaches only 0.53 to 0.62 of its throughput ([GR-014](/research/gaia-reach-bm25f/ledger#GR-014)).
- **The largest batch on the largest registry goes to three GPUs.** On the mixed query stream, at 10,000 records and 1,024 queries per batch, three GPUs are the only winner, at 4.30 times the CPU ([GR-011](/research/gaia-reach-bm25f/ledger#GR-011)). That is one scenario, not a rule.
- **The kind of query matters most.** At that size, one GPU against the CPU is 3.57 for long queries and 0.30 for short fuzzy queries ([GR-016](/research/gaia-reach-bm25f/ledger#GR-016)).
- **One GPU alone rarely beats the CPU.** It does in 5 of 36 batch cells and 3 of 192 service cells ([GR-018](/research/gaia-reach-bm25f/ledger#GR-018), [GR-024](/research/gaia-reach-bm25f/ledger#GR-024)).
- **Under many concurrent agents the CPU worker pool wins.** It is the winner in 134 of 192 service cells, and 56 are unresolved ([GR-020](/research/gaia-reach-bm25f/ledger#GR-020)).

## What did not hold up

Of 15 registered tests, 3 were supported, 3 falsified and 9 unresolved ([GR-004](/research/gaia-reach-bm25f/ledger#GR-004)). One falsified prediction is the study's own: it expected that waiting for a full batch would not help short, cheap queries, and it did.

The paper also withdraws something. A planned comparison that would have tied the new service build to an earlier one was never measured, so no result of the final stage is linked to the earlier extension ([GR-034](/research/gaia-reach-bm25f/ledger#GR-034)). The node was shared, service threads were preempted in many cells, and hardware counters were not permitted, so explanations in terms of occupancy and memory remain theoretical. No universal switching threshold is proposed.

## Why it matters

A speedup is only as good as the baseline it beats and the question it answers. For a registry of this size, the honest answer to "should it run on a GPU?" is "it depends on how much work each launch carries, and on which queries arrive". The measured map, including its unresolved cells, is more useful than a single headline number.

## One thing to do tomorrow

Before moving a ranker to a GPU, give the CPU version the same host threads and a tuned loop schedule, then compare at the batch sizes your traffic actually produces.

## Read more

- [The research page](/research/gaia-reach-bm25f), with the design, results, limits and the embedded manuscript.
- [The claim ledger](/research/gaia-reach-bm25f/ledger), with exact wording, pinned source and status for every number.
- [The manuscript (PDF)](/reports/gaia-reach-bm25f/gaia-reach-bm25f-manuscript.pdf), revision 6, 26 November 2026.
- [The code and data](https://github.com/gaia-research/gaia-reach-bm25f). The repository is being prepared for public release, so the link may not resolve until then.

The implementation and experiments were produced by AI coding agents under human direction; the attribution statement is on the research page.
