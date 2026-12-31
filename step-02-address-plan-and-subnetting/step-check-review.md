# Check of step-02-address-plan-and-subnetting before commit

Checked on 2026-12-31 with the work-checker skill. Pass and fail come from the code's report, `step-check.md` (no AI in it, saved unedited). The leads in part 2 are the agent's reading: check each quote yourself before you act on it.

**Where it ran:** Claude Code, with `--run`.

## 1. What the code found

4 exceptions:

- [ ] **"work was committed before this step's NOTES.md (commit the design call first)"**. Likely a false alarm: the design call has its own commit, `e892a5c`, and the plans and tools are not committed yet. Check: `git log -- step-02-address-plan-and-subnetting`.
- [ ] **"ca.key, line 1"**, **"soc-up.sh, line 35"** and **"line 36"**. The same three as in step 01.

## 2. The agent's review: leads to check yourself

- [ ] **Plan.** Evidence found: `plan-ipv4.md`, `plan-ipv6.md`. Every branch size has a reason; four use estimates the agent suggested and the learner accepted.
- [ ] **Your agent's mistake.** Evidence missing: "no mistake found so far" (`NOTES.md`). The agent checked the summary routes with a script; the learner has not checked them by hand.
- [ ] **NetBox.** Evidence found: "578 prefixes" (`NOTES.md`), `evidence/netbox-prefixes.json`.
- [ ] **Calculator.** Evidence found: the ten answers in `tools/subnet/subnet.test.ts`. The learner states they were worked out "myself, without AI, apart from the hints noted here" (`NOTES.md`).
- [ ] **Speed.** Attempt 2: 10 of 10, all under 30 s. The learner states: "I did it myself, without AI or a calculator" (`NOTES.md`). Attempt 1 used AI and is recorded as not counting.
- [ ] **Rails.** Evidence found: "blocked writing the IPv6 plan" (`NOTES.md`). No target was contacted.
- [ ] **Decisions.** Evidence found: the design call, marked "Me", in commit `e892a5c`. The second row says why the risks are accepted.
- [ ] **Reflection.** Evidence found: three lines (`NOTES.md`).
- [ ] **Tag.** Not yet.

## 3. Not checked

Tags. NetBox's web page was not looked at by eye, only its API.

## 4. Your decisions

- [ ] Whether "checked, no mistake found" is enough for the checklist item on the agent's mistake (ask your instructor).
