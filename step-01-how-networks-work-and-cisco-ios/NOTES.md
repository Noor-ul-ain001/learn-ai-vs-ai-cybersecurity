# Step 01 notes: How Networks Work, and Cisco IOS

Live: not in this step (from step 10)
Lab: (not started yet this session) - Docker memory at peak: ___ GB
Agent and model: OpenCode - iceman-free (model ID as reported by environment)
Route: On my own
Hours: in class ___ - at home 5 - total 5

Done when: I can explain three lab captures layer by layer (and catch at least one AI mistake), and all four routers have a hostname/banner/local user/SSH-only management with config saved and IOS equivalents in ios/basic-setup.txt.

## Decisions

Design call: **What should every Valmora router's login banner say, and what must it never reveal?** Write your options, your choice and why before asking the agent, and commit it before building.

| Date | Decision | Options I considered | Who decided | Why | What would change it |
| --- | --- | --- | --- | --- | --- |
| 2026-12-30 | A: "Authorized access only. Unauthorized use is prohibited and may be monitored/logged. Disconnect if not authorized." Must never reveal: device model/software version, internal hostnames/topology, admin names/contacts/emails, IP/network details, or "Welcome" wording. (design call) | A generic warning; B Valmora-named warning; C detailed/banner with system info (rejected) | Me | Legal warning mil jati hai baghair org ka naam ya system ki info leak kiye; attacker ko target confirm nahi hota. | Agar legal/compliance likh kar bole ke ownership ka naam banner mein lazmi hai, to B par chala jaunga. |

Note: this design call was not committed before the work. It went into the same commit as the rest of the step (`98a9afd`).

## What I did and how to repeat it

- 2026-12-30: Checked lab status with `bash lab/status.sh` (13/13 nodes up). Found data-plane links missing (only lo/eth0 on routers); with approval ran `bash lab/down.sh` then `bash lab/up.sh` to recreate lab. Verified eth1-eth5 back on hq-rtr.
- Added temporary in-scope IPs for capture (not saved to configs): hq-rtr eth1 10.66.10.1/24, hq-staff1 eth1 10.66.10.10/24, hq-admin eth1 10.66.10.20/24; plus minimal temp route to br1 (hq-rtr eth2 10.66.12.1/30, br1-rtr eth1 10.66.12.2/30, br1-rtr eth2 10.66.21.1/24, br1-staff1 eth1 10.66.21.10/24, default/static routes, ip_forward on) so traffic to br1-staff1 crossed hq-rtr eth1.
- Captured 30s on hq-rtr eth1: `timeout 30 tshark -i eth1 -w /tmp/first.pcap -f 'not port 22'`. Generated traffic from hq-staff1: `ping -c 4 10.66.21.10`, `dig @10.66.21.10 web.valmora.lab A +tries=1 +time=2`, `curl -k -m 5 https://10.66.21.10/`. Copied capture to `step-01-how-networks-work-and-cisco-ios/evidence/first.pcap` (16 packets).

## Capture explanation (agent; learner must verify/correct)

Capture: `evidence/first.pcap` (HQ router staff-side interface eth1). 16 packets.

1. **ARP (frames 1-2) — Ethernet + ARP**
   - Frame 1: Eth src `aa:c1:ab:d3:b0:d8` (hq-staff1) dst `ff:ff:ff:ff:ff:ff` (broadcast), eth.type `0x0806` (ARP). ARP opcode 1 (request): who has 10.66.10.1? tell 10.66.10.10.
   - Frame 2: Eth src `aa:c1:ab:34:19:7a` (hq-rtr eth1) dst `aa:c1:ab:d3:b0:d8`, ARP opcode 2 (reply): 10.66.10.1 is at aa:c1:ab:34:19:7a.
   - Proof/meaning: ARP resolves L3 IPv4 -> L2 MAC on local link; request is broadcast, reply unicast.

2. **ICMP echo across branch (frames 3-10) — Ethernet + IPv4 + ICMP**
   - Frame 3: Eth src staff1 -> hq-rtr eth1. IP v4 src 10.66.10.10 dst 10.66.21.10 ttl 64 proto 1 (ICMP). ICMP type 8 code 0 (echo request) id 0xc9d1 seq 1.
   - Frame 4: IP src 10.66.21.10 dst 10.66.10.10 ttl 62 proto 1 ICMP type 0 code 0 (echo reply) id 0xc9d1 seq 1. TTL dropped 64->62 (crossed 2 router hops on return path) — evidence of routing hops.
   - Frames 5-10 repeat seq 2-4. ICMP is carried inside IP (no TCP/UDP).

3. **DNS query attempt (frame 13) — Ethernet + IPv4 + UDP + DNS**
   - Frame 13: IP src 10.66.10.10 dst 10.66.21.10 proto 17 (UDP). UDP srcport 35701 dstport 53. DNS id 0x9a7a qr=False (query), qname `web.valmora.lab`, qtype A.
   - Frame 14: ICMP type 3 code 3 (Destination unreachable, Port unreachable) from 10.66.21.10 -> 10.66.10.10 (no DNS service listening).
   - Note: DNS used UDP/53 (normal). No TCP fallback seen (error was ICMP port unreachable, not truncated DNS).

4. **HTTPS/TCP attempt to port 443 (frames 15-16) — Ethernet + IPv4 + TCP**
   - Frame 15: IP proto 6 (TCP). TCP 57162 -> 443, SYN=1 ACK=0 RST=0, seq_raw 2621259658, ack 0, len 0.
   - Frame 16: TCP 443 -> 57162, SYN=0 ACK=1 RST=1, seq_raw 0, ack_raw 2621259659. RST,ACK = connection refused (no listener).
   - Note: Full HTTPS would be SYN/SYN-ACK/ACK then TLS ClientHello etc. We only saw SYN then RST,ACK because no HTTPS service was running; no TLS records exchanged.

## Learner verification (instruction 4) — written by learner

I verified 5 claims in `evidence/first.pcap` myself:
1. ARP broadcast: packet 1, dst `ff:ff:ff:ff:ff:ff`, eth.type `0x0806`. ✅
2. ICMP echo routed (not direct): request TTL 64, reply TTL 62 = 2 router hops (id 0xc9d1, seq 1-4). ✅
3. DNS over UDP: packet 13, dst port 53, query `web.valmora.lab` A, id 0x9a7a. ✅
4. DNS failed because no server: answer was not DNS, it was ICMP type 3 code 3 (port unreachable). ✅
5. HTTPS/TLS never started: packet 15 SYN to 443, packet 16 RST,ACK, no TLS record. ✅

**Wrong/vague in agent explanation:** Agent offered "3 TCP handshake packets" but there are only 2 packets (SYN and RST,ACK) — no handshake completed (port 443 closed). Corrected here.

## Instruction 5 — IPv4 vs IPv6 (agent captured; learner to verify)

- Branch router link-local (br1-rtr eth1): `fe80::a8c1:abff:fe83:2e65/64`. HQ router eth1: `fe80::a8c1:abff:fe34:197a/64`. hq-staff1 eth1: `fe80::a8c1:abff:fed3:b0d8/64`.
- Capture: `evidence/ipv6-ndp.pcap` (NDP + ICMPv6 on hq-rtr eth1).
- NDP observed (replaces ARP in IPv6, uses ICMPv6): frame 1 Neighbor Solicitation (type 135) to solicited-node multicast `ff02::1:ff34:197a` asking for `fe80::a8c1:abff:fe34:197a`; frame 2 Neighbor Advertisement (type 136) reply with MAC `aa:c1:ab:34:19:7a`. IPv6 has no broadcast; it uses multicast (e.g., solicited-node multicast ff02::1:ffXX:XXXX, all-nodes ff02::1).
- IPv6 echo (frame 3, ipv6ndp2): eth.type 0x86dd, ipv6.version 6, src fe80::a8c1:abff:fed3:b0d8 dst fe80::a8c1:abff:fe34:197a, hlim 64, nxt 58 (ICMPv6), plen 64. No header checksum field.
- IPv4 echo (frame 3, first.pcap): eth.type 0x0800, ip.version 4, src 10.66.10.10 dst 10.66.21.10, ttl 64, proto 1 (ICMP), ihl 20 bytes, header checksum 0x6fb3. Variable header length / has checksum / uses broadcast+ARP (seen earlier).

## Instruction 6 — Router setup (agent; learner must verify)

- Generated per-router admin passwords into `lab/secrets/router-admin-passwords.json` (gitignored, not shown).
- Per-device opaque asset IDs (internal mapping only): hq-rtr=VLM-7F3K, br1-rtr=VLM-2Q9M, br2-rtr=VLM-8T4P, br3-rtr=VLM-5R6N.
- Applied on all 4 routers (hq-rtr, br1-rtr, br2-rtr, br3-rtr): hostname set in FRR (`vtysh ... hostname ... write file`), banner written to `/etc/issue.net` (generic warning + Asset ID, no org/model/version/hostname/welcome), local `admin` user created with password from secrets, sshd configured (PermitRootLogin no, PasswordAuthentication yes, Banner /etc/issue.net), host keys generated, sshd started.
- Proof:
  - Telnet refused: `curl --max-time 2 telnet://10.66.10.1:23` from hq-admin -> "Connection refused".
  - SSH works (hq-rtr): `ssh admin@10.66.10.1 hostname; whoami` -> banner shown (Asset VLM-7F3K), `hq-rtr`, `admin`, `SSH_OK`.
  - SSH works (br1-rtr): `ssh admin@10.66.12.2 ...` -> banner (Asset VLM-2Q9M), `br1-rtr`, `admin`, `SSH_OK`.
  - br2-rtr/br3-rtr: sshd listening on :22 confirmed (`ss -ltnp`), same config applied (hostname/banner/user/sshd). (No cross-network route in current temp setup, but local service/config verified.)
- IOS equivalents written to `ios/basic-setup.txt`.
- Note: temp data-plane IPs/routes added earlier for capture are still present (not saved to FRR startup config except hostname). A reload would lose temp IPs.

## Instruction 7 - restart test on br1-rtr (agent ran it, 2026-12-31; learner to verify)

- Agent and model for this part: Claude Code - Claude Opus 5.6.
- Docker had been stopped. When it started again, the routers crash-looped (`cannot run : /etc/frr/daemons does not exist`): `/etc/frr` was not mounted. Restarting br1-rtr did not fix it; rebuilding with `lab/up.sh` did.
- After the rebuild, the banner, admin user and SSH settings were applied again on all four routers, with new passwords in the Ubuntu clone's `lab/secrets/` (git-ignored).
- Then `docker restart clab-valmora-br1-rtr`, with the settings compared before and after. Full output: `evidence/br1-restart.txt`.
- **Unchanged:** FRR running configuration, saved `frr.conf`, hostname, admin user and its password entry, banner, SSH settings file.
- **Changed:** sshd was no longer running (port 22 closed) and eth1, eth2 and eth3 were gone, with their addresses. sshd is not started by the router image, and the lab's cables are made by containerlab, not by `docker restart`.
- So the saved configuration survives a restart, but SSH access does not come back by itself in this lab. A rebuild with `lab/up.sh` also removes the banner, admin user and SSH settings, because they are outside `/etc/frr`.
- IOS commands that show the same: `show running-config`, `show startup-config`, `show version`, `show ip interface brief`.

- After the test the lab was rebuilt and the settings applied again. Final check on hq-rtr, br1-rtr, br2-rtr and br3-rtr: SSH login as admin works with the banner shown, and Telnet (port 23) fails to connect. Output: `evidence/ssh-telnet-check.txt`.

## Findings

- n/a (from step 13 onward)

## Drill

- n/a

## AI-closed check

- Done on 2026-12-30: see "Instruction 8 (AI-closed check)" below.

## What was stopped

- 2026-12-31, Claude Code: a command with `git tag` (settings deny list), one that listed Docker processes and logs (automatic check), and one that listed `lab/secrets/` (denied). The work went on without tags, the process list or the secrets listing.

## Secret check (2026-12-30)

- ca.key: gitignored (`.gitignore: lab/clab-*/`), not tracked. No action.
- lab/soc/soc-up.sh: already tracked before my work; flagged for password-like line by checker; not opened, not changed by me. Lab-only credential — to confirm with bootcamp owner whether it should be rotated/removed from history.

## Practice

Practice: ___ of 10
Missed:

## Instruction 8 (AI-closed check) — br3-rtr (learner record)

- Date: 2026-12-30
- Ran: banner+asset VLM-8K4P, adduser admin (uid 1000), sshd with Banner=/etc/issue.net and PermitRootLogin=no, hostname br3-rtr, write memory
- Found: running and saved config both showed hostname br3-rtr (MATCH), SSH port 22 open, telnet port 23 refused
- Stuck on: PowerShell quoting for the banner command
- How long it took: not recorded at the time.
- Note: after redeploy, banner re-applied on all 4 routers; br3-rtr asset is now VLM-5R6N

## Reflection

1. Sab se zyada ye seekha ke jo config save na ho wo restart/redeploy par ud jati hai, running aur saved config ka farq asal mein dekha.
2. PowerShell quoting aur banner design call par atki thi, generic banner vs naam wala, phir opaque asset ID wala middle ground liya.
3. Agli dafa har setup ke baad foran verify aur NOTES mein record likhungi, aakhir mein ikatha nahi karungi.
