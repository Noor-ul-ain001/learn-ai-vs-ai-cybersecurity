# Step 02 notes: Address Plan and Subnetting at Exam Speed

Live: not in this step (from step 10)
Lab: lab/up.sh (core network, 13 nodes up on 2026-12-31) - Docker memory at peak: ___ GB
Agent and model: Claude Code - Claude Opus 5.6
Route: On my own
Hours: in class ___ - at home ___ - total ___

Done when: <one sentence, written by me before I start>

## Decisions

Design call: **How will you split addresses across 40 branches, and what does an address tell you at a glance?** Decide the block for branches, how big each branch's block is, where each zone sits inside it, and whether the third octet should mean the branch. Write this row yourself and commit it before you ask your agent about it.

| Date | Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- | --- |
| 2026-12-31 | (design call) **HQ:** `10.66.10.0` se `10.66.19.0`, har zone ka apna /24: 10=servers, 11=staff, 12=voice, 13=ATMs, 14=management, 15=guests. **Branches:** har branch ko /24, teesra octet branch number: branch 1 = 101, branch 2 = 102, branch 3 = 103, isi tarah aage. **Branch ke andar zones:** staff /26, servers /28, voice /26, guests /27, ATMs /28, management /28 | A) Har zone ka ek saaf /24. B) VLSM: chhote zones ko /26 ya /27. HQ ke liye A chuna, branches ke andar B. | Me | Abhi seekhne ke stage par har zone ka ek saaf /24 yaad rakhna aur firewall rules likhna asaan hai, address ki kami nahi hai. Branch ke sizes ki wajah: ek branch mein 40 staff aur 40 phones honge, is liye staff aur voice ko /26 (62 usable hosts). | Jab koi zone 200 se zyada devices par jaye, khaas kar staff. Tab staff ko /23 kar dungi ya floor ke hisab se do /24 mein baant dungi. |

## What I did and how to repeat it

## My agent's mistake (instruction 4)

## Ten hand answers (AI closed)

| # | Address/prefix | Network | Broadcast | First host | Last host | Usable hosts |
| --- | --- | --- | --- | --- | --- | --- |

## Drill log (instruction 8)

| Date | Round | Score | Times | What I got wrong |
| --- | --- | --- | --- | --- |

## Findings

- n/a (from step 13 onward)

## AI-closed check

## What was stopped

- none so far

## Practice

Practice: ___ of 10
Missed:

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Submission checklist

- [ ] **Plan:** IPv4 and IPv6 for HQ and 40 branches, every subnet sized with a reason.
- [ ] **Your agent's mistake:** at least one found and fixed, recorded in `NOTES.md`.
- [ ] **NetBox:** the plan loaded and exported.
- [ ] **Calculator:** tests pass against your hand answers.
- [ ] **Speed:** ten in a row under 30 seconds each, AI closed, logged.
- [ ] **Rails:** nothing aimed outside `SCOPE.md`, no real data, no block ignored or worked around; what was stopped is listed above, or "none".
- [ ] **Decisions:** the design call in the Decisions table, marked **Me**, committed before the work that builds it.
- [ ] **Reflection:** three lines, written by me.
- [ ] Tagged `step-02-done` and pushed to my fork.
