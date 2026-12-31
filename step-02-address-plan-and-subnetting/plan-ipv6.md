# Valmora IPv6 address plan (draft)

Drafted by the agent on 2026-12-31 to go with `plan-ipv4.md`. Not yet checked by the learner. Every address is inside `fd66::/32`, the lab's unique local block in `SCOPE.md`, as a stand-in for Valmora's allocation.

## How to read an address

`fd66:0:SITE:ZONE::/64`

- **SITE** (third group, one /48 per site): `10` is HQ; `101` to `140` are branches 1 to 40, the same numbers as the IPv4 third octet. `141` to `180` are kept free for branches 41 to 80.
- **ZONE** (fourth group, one /64 per subnet): `10` servers, `11` staff, `12` voice, `13` ATMs, `14` management, `15` guests: the numbers of HQ's IPv4 plan, used at every site.
- IPv6 groups are hexadecimal. The plan uses only the digits 0 to 9, so the numbers read like the IPv4 ones, but routers treat `101` as hexadecimal 101.

Example: `fd66:0:117:13::/64` is branch 17's ATMs. In IPv4 the same subnet is `10.66.117.176/28`.

## Sizes and reasons

- **/48 per site:** 65,536 possible /64 subnets, so a site never has to be renumbered to add a zone.
- **/64 per subnet:** the size hosts need to make their own addresses (SLAAC). Unlike IPv4, it isn't sized to the number of devices.

## How one branch summarises

Branch 17 has six /64 subnets, and all of them start with `fd66:0:117`, the first 48 bits. One route, `fd66:0:117::/48`, covers them:

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:117:10::/64` |
| Staff | `fd66:0:117:11::/64` |
| Voice | `fd66:0:117:12::/64` |
| ATMs | `fd66:0:117:13::/64` |
| Management | `fd66:0:117:14::/64` |
| Guests | `fd66:0:117:15::/64` |

## Summary routes

- **HQ:** `fd66:0:10::/48`
- **Each branch:** `fd66:0:(100 + branch)::/48`
- **All branches, now and up to 80, in one route:** `fd66:0:100::/40`. It covers sites `100` to `1ff`, so it doesn't cover HQ.

## Link-local and unique local addresses

- **Link-local (addresses that start with `fe80`):** every IPv6 interface makes its own. It works only on its own link and is never routed. Neighbour Discovery and routers' next hops use it. It isn't in this plan or in NetBox.
- **Unique local (addresses that start with `fd`):** routed inside the company, not on the internet. All of this plan is unique local.
- An interface has both: a link-local address, and one from its /64.
- A real unique local block uses a random 40-bit number after `fd` (RFC 4193), so two companies that merge don't clash. `fd66::/32` is the lab's fixed stand-in.

## HQ: `fd66:0:10::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:10:10::/64` |
| Staff | `fd66:0:10:11::/64` |
| Voice | `fd66:0:10:12::/64` |
| ATMs | `fd66:0:10:13::/64` |
| Management | `fd66:0:10:14::/64` |
| Guests | `fd66:0:10:15::/64` |

## Branches

### Branch 1: `fd66:0:101::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:101:10::/64` |
| Staff | `fd66:0:101:11::/64` |
| Voice | `fd66:0:101:12::/64` |
| ATMs | `fd66:0:101:13::/64` |
| Management | `fd66:0:101:14::/64` |
| Guests | `fd66:0:101:15::/64` |

### Branch 2: `fd66:0:102::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:102:10::/64` |
| Staff | `fd66:0:102:11::/64` |
| Voice | `fd66:0:102:12::/64` |
| ATMs | `fd66:0:102:13::/64` |
| Management | `fd66:0:102:14::/64` |
| Guests | `fd66:0:102:15::/64` |

### Branch 3: `fd66:0:103::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:103:10::/64` |
| Staff | `fd66:0:103:11::/64` |
| Voice | `fd66:0:103:12::/64` |
| ATMs | `fd66:0:103:13::/64` |
| Management | `fd66:0:103:14::/64` |
| Guests | `fd66:0:103:15::/64` |

### Branch 4: `fd66:0:104::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:104:10::/64` |
| Staff | `fd66:0:104:11::/64` |
| Voice | `fd66:0:104:12::/64` |
| ATMs | `fd66:0:104:13::/64` |
| Management | `fd66:0:104:14::/64` |
| Guests | `fd66:0:104:15::/64` |

### Branch 5: `fd66:0:105::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:105:10::/64` |
| Staff | `fd66:0:105:11::/64` |
| Voice | `fd66:0:105:12::/64` |
| ATMs | `fd66:0:105:13::/64` |
| Management | `fd66:0:105:14::/64` |
| Guests | `fd66:0:105:15::/64` |

### Branch 6: `fd66:0:106::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:106:10::/64` |
| Staff | `fd66:0:106:11::/64` |
| Voice | `fd66:0:106:12::/64` |
| ATMs | `fd66:0:106:13::/64` |
| Management | `fd66:0:106:14::/64` |
| Guests | `fd66:0:106:15::/64` |

### Branch 7: `fd66:0:107::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:107:10::/64` |
| Staff | `fd66:0:107:11::/64` |
| Voice | `fd66:0:107:12::/64` |
| ATMs | `fd66:0:107:13::/64` |
| Management | `fd66:0:107:14::/64` |
| Guests | `fd66:0:107:15::/64` |

### Branch 8: `fd66:0:108::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:108:10::/64` |
| Staff | `fd66:0:108:11::/64` |
| Voice | `fd66:0:108:12::/64` |
| ATMs | `fd66:0:108:13::/64` |
| Management | `fd66:0:108:14::/64` |
| Guests | `fd66:0:108:15::/64` |

### Branch 9: `fd66:0:109::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:109:10::/64` |
| Staff | `fd66:0:109:11::/64` |
| Voice | `fd66:0:109:12::/64` |
| ATMs | `fd66:0:109:13::/64` |
| Management | `fd66:0:109:14::/64` |
| Guests | `fd66:0:109:15::/64` |

### Branch 10: `fd66:0:110::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:110:10::/64` |
| Staff | `fd66:0:110:11::/64` |
| Voice | `fd66:0:110:12::/64` |
| ATMs | `fd66:0:110:13::/64` |
| Management | `fd66:0:110:14::/64` |
| Guests | `fd66:0:110:15::/64` |

### Branch 11: `fd66:0:111::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:111:10::/64` |
| Staff | `fd66:0:111:11::/64` |
| Voice | `fd66:0:111:12::/64` |
| ATMs | `fd66:0:111:13::/64` |
| Management | `fd66:0:111:14::/64` |
| Guests | `fd66:0:111:15::/64` |

### Branch 12: `fd66:0:112::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:112:10::/64` |
| Staff | `fd66:0:112:11::/64` |
| Voice | `fd66:0:112:12::/64` |
| ATMs | `fd66:0:112:13::/64` |
| Management | `fd66:0:112:14::/64` |
| Guests | `fd66:0:112:15::/64` |

### Branch 13: `fd66:0:113::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:113:10::/64` |
| Staff | `fd66:0:113:11::/64` |
| Voice | `fd66:0:113:12::/64` |
| ATMs | `fd66:0:113:13::/64` |
| Management | `fd66:0:113:14::/64` |
| Guests | `fd66:0:113:15::/64` |

### Branch 14: `fd66:0:114::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:114:10::/64` |
| Staff | `fd66:0:114:11::/64` |
| Voice | `fd66:0:114:12::/64` |
| ATMs | `fd66:0:114:13::/64` |
| Management | `fd66:0:114:14::/64` |
| Guests | `fd66:0:114:15::/64` |

### Branch 15: `fd66:0:115::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:115:10::/64` |
| Staff | `fd66:0:115:11::/64` |
| Voice | `fd66:0:115:12::/64` |
| ATMs | `fd66:0:115:13::/64` |
| Management | `fd66:0:115:14::/64` |
| Guests | `fd66:0:115:15::/64` |

### Branch 16: `fd66:0:116::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:116:10::/64` |
| Staff | `fd66:0:116:11::/64` |
| Voice | `fd66:0:116:12::/64` |
| ATMs | `fd66:0:116:13::/64` |
| Management | `fd66:0:116:14::/64` |
| Guests | `fd66:0:116:15::/64` |

### Branch 17: `fd66:0:117::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:117:10::/64` |
| Staff | `fd66:0:117:11::/64` |
| Voice | `fd66:0:117:12::/64` |
| ATMs | `fd66:0:117:13::/64` |
| Management | `fd66:0:117:14::/64` |
| Guests | `fd66:0:117:15::/64` |

### Branch 18: `fd66:0:118::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:118:10::/64` |
| Staff | `fd66:0:118:11::/64` |
| Voice | `fd66:0:118:12::/64` |
| ATMs | `fd66:0:118:13::/64` |
| Management | `fd66:0:118:14::/64` |
| Guests | `fd66:0:118:15::/64` |

### Branch 19: `fd66:0:119::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:119:10::/64` |
| Staff | `fd66:0:119:11::/64` |
| Voice | `fd66:0:119:12::/64` |
| ATMs | `fd66:0:119:13::/64` |
| Management | `fd66:0:119:14::/64` |
| Guests | `fd66:0:119:15::/64` |

### Branch 20: `fd66:0:120::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:120:10::/64` |
| Staff | `fd66:0:120:11::/64` |
| Voice | `fd66:0:120:12::/64` |
| ATMs | `fd66:0:120:13::/64` |
| Management | `fd66:0:120:14::/64` |
| Guests | `fd66:0:120:15::/64` |

### Branch 21: `fd66:0:121::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:121:10::/64` |
| Staff | `fd66:0:121:11::/64` |
| Voice | `fd66:0:121:12::/64` |
| ATMs | `fd66:0:121:13::/64` |
| Management | `fd66:0:121:14::/64` |
| Guests | `fd66:0:121:15::/64` |

### Branch 22: `fd66:0:122::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:122:10::/64` |
| Staff | `fd66:0:122:11::/64` |
| Voice | `fd66:0:122:12::/64` |
| ATMs | `fd66:0:122:13::/64` |
| Management | `fd66:0:122:14::/64` |
| Guests | `fd66:0:122:15::/64` |

### Branch 23: `fd66:0:123::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:123:10::/64` |
| Staff | `fd66:0:123:11::/64` |
| Voice | `fd66:0:123:12::/64` |
| ATMs | `fd66:0:123:13::/64` |
| Management | `fd66:0:123:14::/64` |
| Guests | `fd66:0:123:15::/64` |

### Branch 24: `fd66:0:124::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:124:10::/64` |
| Staff | `fd66:0:124:11::/64` |
| Voice | `fd66:0:124:12::/64` |
| ATMs | `fd66:0:124:13::/64` |
| Management | `fd66:0:124:14::/64` |
| Guests | `fd66:0:124:15::/64` |

### Branch 25: `fd66:0:125::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:125:10::/64` |
| Staff | `fd66:0:125:11::/64` |
| Voice | `fd66:0:125:12::/64` |
| ATMs | `fd66:0:125:13::/64` |
| Management | `fd66:0:125:14::/64` |
| Guests | `fd66:0:125:15::/64` |

### Branch 26: `fd66:0:126::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:126:10::/64` |
| Staff | `fd66:0:126:11::/64` |
| Voice | `fd66:0:126:12::/64` |
| ATMs | `fd66:0:126:13::/64` |
| Management | `fd66:0:126:14::/64` |
| Guests | `fd66:0:126:15::/64` |

### Branch 27: `fd66:0:127::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:127:10::/64` |
| Staff | `fd66:0:127:11::/64` |
| Voice | `fd66:0:127:12::/64` |
| ATMs | `fd66:0:127:13::/64` |
| Management | `fd66:0:127:14::/64` |
| Guests | `fd66:0:127:15::/64` |

### Branch 28: `fd66:0:128::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:128:10::/64` |
| Staff | `fd66:0:128:11::/64` |
| Voice | `fd66:0:128:12::/64` |
| ATMs | `fd66:0:128:13::/64` |
| Management | `fd66:0:128:14::/64` |
| Guests | `fd66:0:128:15::/64` |

### Branch 29: `fd66:0:129::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:129:10::/64` |
| Staff | `fd66:0:129:11::/64` |
| Voice | `fd66:0:129:12::/64` |
| ATMs | `fd66:0:129:13::/64` |
| Management | `fd66:0:129:14::/64` |
| Guests | `fd66:0:129:15::/64` |

### Branch 30: `fd66:0:130::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:130:10::/64` |
| Staff | `fd66:0:130:11::/64` |
| Voice | `fd66:0:130:12::/64` |
| ATMs | `fd66:0:130:13::/64` |
| Management | `fd66:0:130:14::/64` |
| Guests | `fd66:0:130:15::/64` |

### Branch 31: `fd66:0:131::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:131:10::/64` |
| Staff | `fd66:0:131:11::/64` |
| Voice | `fd66:0:131:12::/64` |
| ATMs | `fd66:0:131:13::/64` |
| Management | `fd66:0:131:14::/64` |
| Guests | `fd66:0:131:15::/64` |

### Branch 32: `fd66:0:132::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:132:10::/64` |
| Staff | `fd66:0:132:11::/64` |
| Voice | `fd66:0:132:12::/64` |
| ATMs | `fd66:0:132:13::/64` |
| Management | `fd66:0:132:14::/64` |
| Guests | `fd66:0:132:15::/64` |

### Branch 33: `fd66:0:133::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:133:10::/64` |
| Staff | `fd66:0:133:11::/64` |
| Voice | `fd66:0:133:12::/64` |
| ATMs | `fd66:0:133:13::/64` |
| Management | `fd66:0:133:14::/64` |
| Guests | `fd66:0:133:15::/64` |

### Branch 34: `fd66:0:134::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:134:10::/64` |
| Staff | `fd66:0:134:11::/64` |
| Voice | `fd66:0:134:12::/64` |
| ATMs | `fd66:0:134:13::/64` |
| Management | `fd66:0:134:14::/64` |
| Guests | `fd66:0:134:15::/64` |

### Branch 35: `fd66:0:135::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:135:10::/64` |
| Staff | `fd66:0:135:11::/64` |
| Voice | `fd66:0:135:12::/64` |
| ATMs | `fd66:0:135:13::/64` |
| Management | `fd66:0:135:14::/64` |
| Guests | `fd66:0:135:15::/64` |

### Branch 36: `fd66:0:136::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:136:10::/64` |
| Staff | `fd66:0:136:11::/64` |
| Voice | `fd66:0:136:12::/64` |
| ATMs | `fd66:0:136:13::/64` |
| Management | `fd66:0:136:14::/64` |
| Guests | `fd66:0:136:15::/64` |

### Branch 37: `fd66:0:137::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:137:10::/64` |
| Staff | `fd66:0:137:11::/64` |
| Voice | `fd66:0:137:12::/64` |
| ATMs | `fd66:0:137:13::/64` |
| Management | `fd66:0:137:14::/64` |
| Guests | `fd66:0:137:15::/64` |

### Branch 38: `fd66:0:138::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:138:10::/64` |
| Staff | `fd66:0:138:11::/64` |
| Voice | `fd66:0:138:12::/64` |
| ATMs | `fd66:0:138:13::/64` |
| Management | `fd66:0:138:14::/64` |
| Guests | `fd66:0:138:15::/64` |

### Branch 39: `fd66:0:139::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:139:10::/64` |
| Staff | `fd66:0:139:11::/64` |
| Voice | `fd66:0:139:12::/64` |
| ATMs | `fd66:0:139:13::/64` |
| Management | `fd66:0:139:14::/64` |
| Guests | `fd66:0:139:15::/64` |

### Branch 40: `fd66:0:140::/48`

| Zone | Subnet |
| --- | --- |
| Servers | `fd66:0:140:10::/64` |
| Staff | `fd66:0:140:11::/64` |
| Voice | `fd66:0:140:12::/64` |
| ATMs | `fd66:0:140:13::/64` |
| Management | `fd66:0:140:14::/64` |
| Guests | `fd66:0:140:15::/64` |
