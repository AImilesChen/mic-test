# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-24 · 初始试音按钮必须可用；只有请求权限后才进入等待态，允许取消并释放迟到授权创建的轨道。 — why: 启动就是触发授权的操作，不能把它误当成录音未就绪而禁用。 (from run_da252d9f-886-design)

## Open issues
- 2026-12-27 · D01 mic release QA failed in browser setup at page.evaluateHandle with missing __name; do not add a site shim or change capture to mask it. — why: The static worklet has no helper reference, both engines passed actual record/play/retest with the test-only browser fixture, and platform QA needs to inspect the unavailable serialized release callback. (from run_a6d7d470-b1f)
- 2026-12-26 · QA keeps finding: route-1:jtbd-e2e-failed:mic-capture:mic-capture:sample:record-and-retest:acceptance_failed:mic-capture:record-and-retest: "#tool" data-state="error" — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_8ea08558-d56-infra-qa)

## Lessons
- 2026-12-25 · On immediate mic Stop, keep the input graph alive briefly for its first real buffer; accept silent PCM, never an empty WAV or fabricated samples. — why: Chromium reproduced a 44-byte header-only WAV before the fix; both capture engines now return actual frames or a visible capture error. (from run_1d690e2f-e1b)
- 2026-12-24 · Manual mic stop requires the capture worklet to send 'flushed' after the last samples even when its buffer is empty. — why: MicTool waits for that acknowledgement to finish a take; sending only audio chunks left short recordings to time out. (from run_3cc071db-323)
