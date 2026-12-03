# Practice 13 evidence

| File | What it shows |
|---|---|
| 01-baseline-tests-main-0718327.txt | `npx vitest run --reporter=verbose` on `main` before the change: 30/30 pass |
| 02-new-tests-on-old-code-FAIL.txt | the new regression tests run against the old `availability.ts`: R2-1 and U-2 fail (33/35), so the tests detect the old message |
| 03-after-fix-tests-PASS.txt | the same command on `fix/duration-feedback`: 35/35 pass |
| before-121min.png / after-121min.png | the validation message for 900–1021 (121 min) before and after the fix |
| after-120min.png | 900–1020 (120 min) is still Available |
