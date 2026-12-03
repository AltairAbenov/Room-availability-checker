# AI review log – PR #3 (Task 07)

- **Tool:** Claude (Anthropic), a separate general-purpose agent, model family Claude Opus 5.5, 3 Dec 2026.
- **Mode:** read-only. The agent was told not to edit, commit or change branches. It could only read the diff and files and run `npx vitest run` and `npm run typecheck`. Mutation experiments ran in a throwaway copy that it then deleted. `git status` was clean after the review.
- **Input:** the PR diff `pr3-reviewed.diff` (`git diff main..fix/duration-feedback -- src` at commit 32dd7cb), plus the acceptance criteria of #1 and #2.
- **Perspectives:** security, performance, tests.
- **Agent verdict:** "comment" (approve after adding the tests from F1 and F2).

Every finding below was checked independently by Altair before it was accepted.

| # | Perspective | Severity | Evidence (file:line) | Finding | Independent check | Status | Action |
|---|---|---|---|---|---|---|---|
| F1 | Tests | medium | availability.ts:39 `const latestEnd = start + MAX_DURATION;`; availability.test.ts R2-1 | With 121 min, `end - 1` equals `start + 120`, so a wrong formula passes every test | Mutated the line to `end - 1`: 35/35 still passed | **Confirmed** | Accepted: R2-5 (900–1100 → 1020; 1300–1440 → 1420). The same mutation now fails |
| F2 | Tests | medium | R2-4 only covers blocked before duration; all 121-min tests use `bookings: []` | Moving the duration check after the overlap loop is not detected | Moved the block after the loop: 35/35 still passed | **Confirmed** | Accepted: R2-6 (590–720 on a room with bookings → "Too long", not "Overlaps"). The mutation now fails |
| F3 | Tests | low | AC5-2/AC5-3 cover only the free and overlap paths | No proof that bookings stay unchanged on the "too long" path | Code reading: that branch returns before reading `room.bookings`, so there is no bug, only missing proof | **Unverified** at review time (judgement) → confirmed as a coverage gap | Accepted: R2-7 (`toBe(ref)`, `toEqual(before)` for 860–981) |
| F4 | Tests | low | R2-2 `toBe('Test Room is available from 900-1020 (15:00–17:00).')`; U-2 exact phrase | Exact-string assertions are brittle | AC-2 of #1 requires that the success message is *unchanged*, so an exact match is the requirement itself. U-2 pins the wording agreed in #1 | **Unsupported** | Rejected: kept on purpose; the reason is recorded in the PR |
| F5 | Tests | info | – | Optional extra boundaries (1 min, 1300–1440) | 1300–1440 is now covered by R2-5; 1 min is outside #1/#2 | Unverified | Partly covered by R2-5; the rest is not needed |
| F6 | Security (input) | info | time.ts:11-12, availability.ts:44 | Decimal start 900.5 prints "15:0.5" | `node`: printed `15:0.5` | **Confirmed** (existed before this PR) | Out of scope: follow-up issue #4 |
| – | Security | – | BookingPanel.tsx:72 `{result.reason}` | No XSS: React escapes text, no `dangerouslySetInnerHTML` in `src` | `grep` in src: no matches | Confirmed: no issue | – |
| – | Performance | – | – | One addition and two formatter calls, only on the reject path | Judgement | No issue | – |
| – | Repo hygiene | – | p13-evidence/*.png about 4.2 MB | Large screenshots | `ls -l` | Confirmed | Accepted: images reduced to about 85 KB each |

**Result after acting on the review:** `npx vitest run` gives 38/38 (`04-after-ai-review-tests.txt`). Rule: no AI claim was accepted without an independent check.
