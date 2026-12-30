# Step check review: step-01-how-networks-work-and-cisco-ios

See step-check.md (code half, saved unedited).

## Agent leads (quoted)
- Reflection/hours missing in NOTES.md (code exception).
- AI-closed instruction 8 record not written in NOTES.md by learner (chat shows commands ran; record required).
- After redeploy, container-local SSH/user/banner/sshd on routers likely reset; FRR hostnames persist in lab/configs. Re-verify all 4 routers before commit.
- Secrets flagged by code: lab\\clab-valmora\\.tls\\ca\\ca.key (line 1) and lab\\soc\\soc-up.sh (lines 35-36). No values shown; confirm gitignored/not committed.
- Evidence present: evidence/first.pcap, evidence/ipv6-ndp.pcap, ios/basic-setup.txt, NOTES has learner verification + correction.

Ready to commit: not yet (reflection/hours + instruction 8 record + router re-verification after redeploy).
