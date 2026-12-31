# Step 02 notes: Address Plan and Subnetting at Exam Speed

Live: not in this step (from step 10)
Lab: lab/up.sh (core network, 13 nodes up on 2026-12-31) - Docker memory: 1.3 GiB used by all containers with NetBox running (measured once, not the peak)
Agent and model: Claude Code - Claude Opus 5.6
Route: On my own
Hours: in class 0 - at home 8 - total 8

Done when: Step 02 mukammal hoga jab plan NetBox mein bina overlap ke ho, calculator ke tests pass hon, aur main AI ke baghair 10 sawal 30 second se kam mein kar sakun. (Agent ne tajweez kiya, maine 2026-12-31 ko kaam ke dauran qabool kiya.)

## Decisions

Design call: **How will you split addresses across 40 branches, and what does an address tell you at a glance?** Decide the block for branches, how big each branch's block is, where each zone sits inside it, and whether the third octet should mean the branch. Write this row yourself and commit it before you ask your agent about it.

| Date | Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- | --- |
| 2026-12-31 | (design call) **HQ:** `10.66.10.0` se `10.66.19.0`, har zone ka apna /24: 10=servers, 11=staff, 12=voice, 13=ATMs, 14=management, 15=guests. **Branches:** har branch ko /24, teesra octet branch number: branch 1 = 101, branch 2 = 102, branch 3 = 103, isi tarah aage. **Branch ke andar zones:** staff /26, servers /28, voice /26, guests /27, ATMs /28, management /28 | A) Har zone ka ek saaf /24. B) VLSM: chhote zones ko /26 ya /27. HQ ke liye A chuna, branches ke andar B. | Me | Abhi seekhne ke stage par har zone ka ek saaf /24 yaad rakhna aur firewall rules likhna asaan hai, address ki kami nahi hai. Branch ke sizes ki wajah: ek branch mein 40 staff aur 40 phones honge, is liye staff aur voice ko /26 (62 usable hosts). | Jab koi zone 200 se zyada devices par jaye, khaas kar staff. Tab staff ko /23 kar dungi ya floor ke hisab se do /24 mein baant dungi. |
| 2026-12-31 | Faisla barqarar hai, agent ke against-arguments ke baad. | Faisla badalna, ya wahi rakhna | Me | Abhi lab mein sirf 3 branches hain, is liye 7 routes aur alag rules sambhalna aasaan hai. Branches barhne par dobara dekhungi. (Do tajweez agent ne di thin, ye maine chuni.) | Upar wali row jaisa |

## What I did and how to repeat it

Commands, listed by the agent (my own words still to add):

- Lab: `lab/up.sh`; NetBox: `lab/up.sh --with netbox` in the Ubuntu clone, web page on `http://127.0.0.1:8000`.
- Load the plan: in `tools/netbox-load/`, `npm install`, then `node --env-file=<path to lab/secrets/netbox.env> load.ts --apply`. Without `--apply` it only checks the plan. A second run changed nothing.
- Export: the same command with `--export <file>`. Result: `evidence/netbox-prefixes.json`, 578 prefixes.
- Calculator: in `tools/subnet/`, `npm install`, then `npm test`.
- Checked on the export: no two active prefixes overlap, and every branch has one IPv4 /24 and one IPv6 /48 that cover its six zones.

## My agent's mistake (instruction 4)

- 2026-12-31: I compared my ten answers with `plan-ipv4.md`. All ten matched, so no mistake found so far. At my request the agent checked the summary routes of its own plan with a script: they cover HQ (10 to 19), branches 1 to 40 (101 to 140) and 1 to 80 (101 to 180) exactly, with no gap or overlap. I have not checked them by hand.

## Ten hand answers

I worked these ten and drill rounds 1 and 2 out myself, without AI, apart from the hints noted here.

The agent taught the method on other addresses first, and pointed out that `10.66.105.64` is a /26 in the plan, not a /27, before I did answer 2.

| # | Address/prefix | Network | Broadcast | First host | Last host | Usable hosts |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 10.66.105.0/26 | 10.66.105.0 | 10.66.105.63 | 10.66.105.1 | 10.66.105.62 | 62 |
| 2 | 10.66.112.128/27 | 10.66.112.128 | 10.66.112.159 | 10.66.112.129 | 10.66.112.158 | 30 |
| 3 | 10.66.130.160/28 | 10.66.130.160 | 10.66.130.175 | 10.66.130.161 | 10.66.130.174 | 14 |
| 4 | 10.66.10.0/24 | 10.66.10.0 | 10.66.10.255 | 10.66.10.1 | 10.66.10.254 | 254 |
| 5 | 10.66.11.0/24 | 10.66.11.0 | 10.66.11.255 | 10.66.11.1 | 10.66.11.254 | 254 |
| 6 | 10.66.107.64/26 | 10.66.107.64 | 10.66.107.127 | 10.66.107.65 | 10.66.107.126 | 62 |
| 7 | 10.66.109.0/26 | 10.66.109.0 | 10.66.109.63 | 10.66.109.1 | 10.66.109.62 | 62 |
| 8 | 10.66.115.128/27 | 10.66.115.128 | 10.66.115.159 | 10.66.115.129 | 10.66.115.158 | 30 |
| 9 | 10.66.120.176/28 | 10.66.120.176 | 10.66.120.191 | 10.66.120.177 | 10.66.120.190 | 14 |
| 10 | 10.66.125.192/28 | 10.66.125.192 | 10.66.125.207 | 10.66.125.193 | 10.66.125.206 | 14 |

## Drill log (instruction 8)

| Date | Round | Score | Times | What I got wrong |
| --- | --- | --- | --- | --- |
| 2026-12-31 | 1 | 10 of 10 | 8, 3, 3, 4, 4, 3, 2, 4, 4, 5 s (my own stopwatch) | Nothing wrong. Question 1 was answered after the agent gave hints. Questions 7 to 10 were asked together. |
| 2026-12-31 | 2 | 10 of 10 | 4, 2, 3, 4, 5, 3, 3, 4, 6, 5 s (my own stopwatch) | Nothing wrong. Harder sizes (/20 to /23, /29, /30). All ten were asked together. |

## Findings

- n/a (from step 13 onward)

## AI-closed check

- 2026-12-31, attempt 1: ten questions, 10 of 10, 38 s in total. **Does not count:** I used AI for it. Hardest: questions 6 and 10 (/21 and /19), because the mask cuts inside the third octet. To be done again without AI.
- 2026-12-31, attempt 2: ten new questions, 10 of 10. Times on my own stopwatch: 3, 2, 25, 10, 15, 20, 25, 15, 25, 25 s, all under 30. The last eight were asked together. I did it myself, without AI or a calculator.

## What was stopped

- 2026-12-31, scope guard (Claude Code): blocked writing the IPv6 plan, because its explanation named two general IPv6 ranges outside `SCOPE.md`. No target was contacted. The agent left those ranges out of the plan.

## Practice

Practice: ___ of 10
Missed:

## Reflection

- What I learned: Dono. /24 se aage har step par block size aadha ho jata hai: /25 = 128, /26 = 64, /27 = 32. Aur ye bhi ke sirf 10.66.105.64 likhna adhoora hai, jawab hamesha prefix ke saath hota hai, jaise 10.66.105.64/26, kyunki prefix ke baghair subnet ka size pata hi nahi chalta.
- What was hard, and how I got past it: Jab mask teesre octet mein cut karta tha, jaise /20, /21 aur /18 mein, to confuse hoti thi ke block kahan se shuru hoga. Phir samajh aaya ke tareeqa wohi hai jo last octet mein tha: pehle block size nikaalo, phir multiples likho, phir dekho number kis block mein girta hai. Octet badal gaya, hisaab nahi badla.
- What I will learn next on my own: Pehle aur tez raftaar, taake ye hisaab bina soche ho jaye. Us ke baad IPv6 subnetting, kyunki wahan bhi yehi boundary wala pattern chalega, sirf number bare honge.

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
