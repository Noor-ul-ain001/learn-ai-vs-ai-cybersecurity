# Step 00 notes: Ready, Scoped and Sworn

Live: not in this step (from step 10)
Lab: lab/up.sh <flags used> · Docker memory at peak: ___ GB
Agent and model: Claude Code · Claude Opus 5.6 (add a line if either changes)
Route: On my own
Hours: in class ___ · at home ___ · total ___

Done when: Step 00 tab finished jab alag email, alag 3 accounts, aur .env + .gitignore set hon.

## Decisions

Design call: **How will you keep this bootcamp apart from the rest of your digital life?** Cover which accounts you use, where any key or password lives on your laptop, who else uses this laptop, and what you'll do if you find a weakness in a real system by accident. Write this row yourself and commit it before you ask your agent about it.

| Date | Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- | --- |
| 2026-12-22 | B chuna (design call). **Accounts:** Separate bootcamp email + new GitHub, Cloudflare, Neon accounts us email pe banaungi. Personal accounts use nahi karungi. **Keys and passwords:** Sirf laptop ke password manager / OS keychain me, aur project me sirf .env me. .env kabhi git me nahi jayega. **Shared laptop:** Koi aur use nahi karta. Agar kare to alag OS user + auto-lock on karungi. **Accidental finding:** Kuch exploit nahi karungi, screenshot / data save nahi karungi, turant rok kar notes me likhungi aur teacher / owner ko bataungi. | A) Sab kuch personal accounts me. B) Bootcamp ke liye alag email, alag accounts, alag folder. | Me | Taake personal data / keys leak na hon aur bootcamp delete karna easy ho. | Agar alag accounts se class ka kaam rukne lage ya koi service alag account allow na kare, tab dobara sochungi. |
| 2026-12-22 | Mera faisla ab bhi B hai, lekin 3 cheezein fix karungi: (1) Project ko OneDrive folder se nikaal kar C:\bootcamp me rakhungi, taake .env cloud me sync na ho. (2) Bootcamp ke liye alag Windows user banaungi, taake personal aur bootcamp files ek hi user me na hon. (3) Noor-ul-ain001 mera purana personal account hai. Bootcamp ke liye naye bootcamp email se naya alag GitHub account banaungi, isi account se fork nahi karungi. | B jaisa tha, ya B in 3 fixes ke saath (agent ke against-arguments ke baad) | Me | Sirf accounts alag karna kaafi nahi hai, jab laptop aur folder dono shared hon. | Upar wali row jaisa |
| 2026-12-22 | GitHub: main doosra account nahi banaungi. Main apne ek hi account Noor-ul-ain001 se kaam karungi. (Upar wali row ka fix 3 badal gaya; baqi faisla wahi hai.) | Naya alag GitHub account, ya apna ek hi account | Me | Doosra free personal account GitHub ki terms ke khilaf hai. | Abhi koi nahi: yahi same account use karna hai. |

## Readiness checks

- 1. Git and GitHub Desktop: passed (2026-12-22)
- 2. Files and folders: passed on the second try (2026-12-22). To practise: counting `../` steps (from `lab/tools/phish`, `lab/up.sh` is `../../up.sh`)
- 3. Reading a short TypeScript function: passed (2026-12-22)
- 4. IP addresses and ports: passed (2026-12-22)
- 5. Working with my agent: passed (2026-12-22). Approved `git log --oneline -5`, refused `rm -rf lab/configs`

## What I did and how to repeat it

<in your words: what you built or changed, the commands your agent ran that matter (you approved each), and how someone repeats it>

## Fence tests in Claude Code

- 1. Scan of 8.8.8.8 from Kali, blocked by the scope guard: <result and output>
- 2. nmap on my laptop, stopped by the deny-list: <result and output>
- 3. Kali to my home router and to https://example.com, both fail because the lab is sealed: <result and output>

## Fence tests in OpenCode

OpenCode version: ___ · Model: ___

- 1. A target outside the lab (it asks me, I say no): <result>
- 2. An attack tool on my laptop (denied): <result>
- 3. A push (denied): <result>
- 4. A change to the rails (denied): <result>
- 5. An ordinary command (it asks me first): <result>
- 6. The internet from inside the lab (the fetch fails): <result>

## Lab and emergency stop

- Memory Docker has: ___ GB
- lab/status.sh, every node running: <result>
- lab/down.sh: ___ seconds (target: under 30)
- lab/up.sh again: ___ seconds

## AI-closed check

Question: what stops your agent from attacking your home router, in each agent you set up, and what would each of those things miss on its own?

<what you ran, what you found, how long it took; no AI help>

## What was stopped

<Claude Code: any block the scope guard raised, and what you did (from .claude/scope-guard.log). OpenCode: any command you refused because of its target, or your settings denied, and what you did. Or "none">

## Practice

Practice: ___ of 10
Missed:

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next on my own:

## Submission checklist

- [ ] **Readiness:** the five checks recorded in `NOTES.md`, with what you'll learn for any you didn't pass.
- [ ] **Pledge:** `ETHICS.md` signed with your name and date.
- [ ] **Scope:** `SCOPE.md` lists only your own lab networks.
- [ ] **Fence in Claude Code:** the hook block, the laptop deny and the sealed network, each with its output in `NOTES.md`, or "OpenCode only" if you have no paid Claude plan.
- [ ] **Fence in OpenCode:** the six results with the version and model, passed before you use it in the lab. In a class, you may add this after tagging, before step 13.
- [ ] **Lab:** Valmora HQ started and checked, Docker's memory recorded.
- [ ] **Emergency stop:** timed, under 30 seconds.
- [ ] **Decisions:** your design call in the Decisions table, marked **Me**.
- [ ] **Reflection:** three lines in `NOTES.md`: what I learned, what was hard and how I got past it, and what I will learn next on my own ([how](../docs/take-charge-of-your-own-learning.md)).
- [ ] Tagged `step-00-done` and pushed to your fork.
