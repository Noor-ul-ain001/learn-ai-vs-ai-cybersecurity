// Reads the two address plans (Markdown) and checks them before anything is sent to NetBox.
export type Zone = "Servers" | "Staff" | "Voice" | "ATMs" | "Management" | "Guests";
// One VLAN ID per zone, the same at every site: the zone numbers of HQ's plan.
export const VLAN_ID: Record<Zone, number> = { Servers: 10, Staff: 11, Voice: 12, ATMs: 13, Management: 14, Guests: 15 };
export const ZONES = Object.keys(VLAN_ID) as Zone[];

export interface Subnet { zone: Zone; prefix: string }
export interface Site { slug: string; name: string; summaries: string[]; subnets: Subnet[] }
export interface Net { version: 4 | 6; first: bigint; last: bigint; length: number }

export const SCOPE = ["10.66.0.0/16", "fd66::/32"]; // the lab's blocks in SCOPE.md
export const BRANCHES = 40;

export function parseNet(prefix: string): Net {
  const [address = "", bits = ""] = prefix.split("/");
  const version = address.includes(":") ? 6 : 4;
  const width = version === 6 ? 128 : 32;
  const length = Number(bits);
  if (bits === "" || !Number.isInteger(length) || length < 0 || length > width) throw new Error(`Bad prefix length: ${prefix}`);
  let first = 0n;
  if (version === 4) {
    const parts = address.split(".");
    if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) throw new Error(`Bad IPv4 address: ${prefix}`);
    for (const p of parts) first = (first << 8n) + BigInt(p);
  } else {
    const [head = "", tail] = address.split("::");
    const left = head ? head.split(":") : [];
    const right = tail ? tail.split(":") : [];
    const fill = tail === undefined ? 0 : 8 - left.length - right.length;
    const groups = [...left, ...Array<string>(Math.max(fill, 0)).fill("0"), ...right];
    if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/i.test(g))) throw new Error(`Bad IPv6 address: ${prefix}`);
    for (const g of groups) first = (first << 16n) + BigInt(`0x${g}`);
  }
  const size = 1n << BigInt(width - length);
  if (first % size !== 0n) throw new Error(`${prefix} doesn't start on a /${length} boundary`);
  return { version, first, last: first + size - 1n, length };
}

export const contains = (outer: Net, inner: Net): boolean =>
  outer.version === inner.version && outer.first <= inner.first && inner.last <= outer.last;

// A site starts at its heading; its subnets are the table rows below it.
export function parsePlan(markdown: string): Site[] {
  const sites: Site[] = [];
  let site: Site | undefined;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = line.match(/^(#+) (.*)$/);
    if (heading) {
      const branch = heading[2]!.match(/^Branch (\d+):/);
      if (branch) site = { slug: `branch-${branch[1]}`, name: `Branch ${branch[1]}`, summaries: codes(heading[2]!), subnets: [] };
      else if (/^HQ\b/.test(heading[2]!)) site = { slug: "hq", name: "HQ", summaries: [], subnets: [] };
      else site = undefined;
      if (site) sites.push(site);
      continue;
    }
    const cells = line.split("|").map((c) => c.trim().replaceAll("`", ""));
    const zone = ZONES.find((z) => z === cells[1]);
    if (site && zone && cells[2]) site.subnets.push({ zone, prefix: cells[2] });
  }
  // HQ's summaries are on the "- **HQ**" line of the summary section.
  const hq = sites.find((s) => s.slug === "hq");
  const hqLine = markdown.split(/\r?\n/).find((l) => l.startsWith("- **HQ"));
  if (hq && hqLine) hq.summaries = codes(hqLine);
  return sites;
}

const codes = (text: string): string[] => [...text.matchAll(/`([^`]+\/\d+)`/g)].map((m) => m[1]!);

// Every problem found, in plain words. An empty list means the plan may be loaded.
export function checkPlan(sites: Site[]): string[] {
  const problems: string[] = [];
  const net = (prefix: string): Net | undefined => {
    try { return parseNet(prefix); } catch (e) { problems.push((e as Error).message); return undefined; }
  };
  const scope = SCOPE.map(parseNet);
  const expected = ["hq", ...Array.from({ length: BRANCHES }, (_, i) => `branch-${i + 1}`)];
  for (const slug of expected) if (sites.filter((s) => s.slug === slug).length !== 1) problems.push(`${slug} must appear exactly once`);
  const all: { label: string; net: Net }[] = [];
  for (const site of sites) {
    const summaries = site.summaries.flatMap((s) => net(s) ?? []);
    for (const s of summaries) if (!scope.some((o) => contains(o, s))) problems.push(`${site.name}: a summary is outside SCOPE.md`);
    for (const zone of ZONES) if (site.subnets.filter((s) => s.zone === zone).length !== 1) problems.push(`${site.name}: ${zone} must appear exactly once`);
    for (const { zone, prefix } of site.subnets) {
      const n = net(prefix);
      if (!n) continue;
      const label = `${site.name} ${zone} ${prefix}`;
      if (!scope.some((o) => contains(o, n))) problems.push(`${label} is outside SCOPE.md`);
      if (!summaries.some((s) => contains(s, n))) problems.push(`${label} is outside its site's summary`);
      all.push({ label, net: n });
    }
  }
  all.sort((a, b) => a.net.version - b.net.version || (a.net.first < b.net.first ? -1 : a.net.first > b.net.first ? 1 : 0));
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1]!, b = all[i]!;
    if (a.net.version === b.net.version && b.net.first <= a.net.last) problems.push(`${a.label} overlaps ${b.label}`);
  }
  return problems;
}
