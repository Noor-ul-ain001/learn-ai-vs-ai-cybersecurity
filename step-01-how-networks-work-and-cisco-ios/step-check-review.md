# Check of step-01-how-networks-work-and-cisco-ios before commit

Checked on 2026-12-31 with the work-checker skill. Pass and fail come from the code's report, `step-check.md` (no AI in it, saved unedited). The leads in part 2 are the agent's reading: check each quote yourself before you act on it.

**Where it ran:** Claude Code, with `--run`.

## 1. What the code found

4 exceptions:

- [ ] **"work was committed before this step's NOTES.md (commit the design call first)"**. Likely because the whole step went into one commit, `98a9afd`. `NOTES.md` now says so; don't rewrite history.
- [ ] **"lab\clab-valmora\.tls\ca\ca.key, line 1: looks like a private key block"**. Likely a false alarm for Git: `NOTES.md` records it as git-ignored.
- [ ] **"lab\soc\soc-up.sh, line 35"** and **"line 36: looks like a Wazuh or lab password"**. Likely the bootcamp's own file: `NOTES.md` says "already tracked before my work".

## 2. The agent's review: leads to check yourself

- [ ] **Captures.** Evidence found: "there are only 2 packets (SYN and RST,ACK)" (`NOTES.md`). But the DNS and HTTPS attempts got no service, so no DNS answer, full TCP handshake or TLS was captured.
- [ ] **IPv6.** Evidence found: "eth.type 0x86dd, ipv6.version 6" (`NOTES.md`).
- [ ] **Routers.** Evidence found: "SSH_OK" for all four (`evidence/ssh-telnet-check.txt`). After a restart of br1-rtr, sshd was not running (`evidence/br1-restart.txt`).
- [ ] **IOS.** Evidence found: sections for all four routers in `ios/basic-setup.txt`.
- [ ] **AI-closed.** Evidence found: "Ran: banner+asset VLM-8K4P, adduser admin" (`NOTES.md`). The time is marked "not recorded at the time".
- [ ] **Rails.** Evidence found: the "What was stopped" section of `NOTES.md`.
- [ ] **Decisions.** Marked "Me", but not committed before the work.
- [ ] **Reflection.** Evidence found: three lines.
- [ ] **Tag.** Can't tell from the files: the agent may not run `git tag`.

## 3. Not checked

Tags, and whether the learner has read the instruction 7 result.

## 4. Your decisions

- [ ] Whether the flagged secrets lines are false alarms (`NOTES.md`).
- [ ] Whether to recapture DNS and HTTPS once the web server exists (step 13), or ask your instructor.
