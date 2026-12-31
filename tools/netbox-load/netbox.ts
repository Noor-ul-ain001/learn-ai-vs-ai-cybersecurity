// The NetBox side: finds what is already there, creates what is missing, updates what differs. It never deletes.
import { SCOPE, VLAN_ID, ZONES, parseNet, type Site, type Zone } from "./plan.ts";

type Row = Record<string, unknown> & { id: number };
type Fields = Record<string, string | number>;
export interface Result { created: number; updated: number; unchanged: number }

export class NetBox {
  readonly base: string;
  readonly #token: string;
  constructor(base: string, token: string) {
    const url = new URL(base);
    // The token must never leave this computer.
    if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw new Error("NetBox must be on this computer (127.0.0.1).");
    this.base = url.origin;
    this.#token = token;
  }

  async request(method: string, path: string, body?: unknown): Promise<unknown> {
    const res = await fetch(new URL(path, this.base), {
      method,
      redirect: "error",
      headers: { Authorization: `Bearer ${this.#token}`, "Content-Type": "application/json", Accept: "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status} ${(await res.text()).slice(0, 500)}`);
    return res.json();
  }

  async list(path: string): Promise<Row[]> {
    const rows: Row[] = [];
    for (;;) {
      const page = (await this.request("GET", `${path}?limit=500&offset=${rows.length}&ordering=id`)) as { count: number; results: Row[] };
      rows.push(...page.results);
      if (rows.length >= page.count || page.results.length === 0) return rows;
    }
  }

  // `key` names the same object in the plan and in NetBox, so a second run changes nothing.
  async sync(path: string, wanted: Fields[], key: (f: Record<string, unknown>) => string): Promise<{ ids: Map<string, number>; result: Result }> {
    const found = new Map<string, Row>();
    for (const row of await this.list(path)) {
      const k = key(flat(row));
      if (found.has(k) && wanted.some((w) => key(w) === k)) throw new Error(`NetBox holds ${k} twice in ${path}: fix that by hand first.`);
      found.set(k, row);
    }
    const ids = new Map([...found].map(([k, row]) => [k, row.id]));
    const create = wanted.filter((w) => !found.has(key(w)));
    const update = wanted.flatMap((w) => {
      const row = found.get(key(w));
      if (!row) return [];
      const now = flat(row);
      return Object.entries(w).some(([f, v]) => now[f] !== v) ? [{ id: row.id, ...w }] : [];
    });
    for (let i = 0; i < create.length; i += 100) {
      const rows = (await this.request("POST", path, create.slice(i, i + 100))) as Row[];
      for (const row of rows) ids.set(key(flat(row)), row.id);
    }
    for (let i = 0; i < update.length; i += 100) await this.request("PATCH", path, update.slice(i, i + 100));
    return { ids, result: { created: create.length, updated: update.length, unchanged: wanted.length - create.length - update.length } };
  }
}

// NetBox answers with nested objects ({id: 3}, {value: "active"}); requests use the plain value.
export function flat(row: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const o = v as Record<string, unknown>;
      return [k, "value" in o && !("id" in o) ? o["value"] : "id" in o ? o["id"] : v];
    }
    return [k, v];
  }));
}

const prefixKey = (f: Record<string, unknown>): string => {
  const n = parseNet(String(f["prefix"]));
  return `v${n.version}:${n.first}/${n.length}`;
};
const slugKey = (f: Record<string, unknown>): string => String(f["slug"]);
const vlanKey = (f: Record<string, unknown>): string => `site ${f["site"]} vlan ${f["vid"]}`;
const roleSlug = (zone: Zone): string => zone.toLowerCase();
const LAB_SITES = ["hq", "branch-1", "branch-2", "branch-3"]; // these exist in the lab; the rest are planned

export interface Plans { v4: Site[]; v6: Site[] }

export async function load(nb: NetBox, plans: Plans): Promise<Record<string, Result>> {
  const roles = await nb.sync("/api/ipam/roles/", ZONES.map((z) => ({ name: z, slug: roleSlug(z) })), slugKey);
  const sites = await nb.sync("/api/dcim/sites/", plans.v4.map((s) => ({
    name: s.name, slug: s.slug, status: LAB_SITES.includes(s.slug) ? "active" : "planned",
  })), slugKey);
  const site = (slug: string) => must(sites.ids, slug);
  const role = (zone: Zone) => must(roles.ids, roleSlug(zone));
  const vlans = await nb.sync("/api/ipam/vlans/", plans.v4.flatMap((s) => ZONES.map((z) => ({
    vid: VLAN_ID[z], name: `${s.slug}-${roleSlug(z)}`, site: site(s.slug), role: role(z), status: "active",
  }))), vlanKey);

  const at = (slug: string) => ({ scope_type: "dcim.site", scope_id: site(slug) });
  const both = [...plans.v4, ...plans.v6];
  const prefixes = await nb.sync("/api/ipam/prefixes/", [
    ...SCOPE.map((prefix) => ({ prefix, status: "container", description: "Valmora's whole block" })),
    ...both.flatMap((s) => s.summaries.map((prefix) => ({ prefix, status: "container", description: `${s.name} summary`, ...at(s.slug) }))),
    ...both.flatMap((s) => s.subnets.map(({ zone, prefix }) => ({
      prefix, status: "active", description: `${s.name} ${zone}`, role: role(zone),
      vlan: must(vlans.ids, vlanKey({ site: site(s.slug), vid: VLAN_ID[zone] })), ...at(s.slug),
    }))),
  ], prefixKey);
  return { roles: roles.result, sites: sites.result, vlans: vlans.result, prefixes: prefixes.result };
}

function must(ids: Map<string, number>, key: string): number {
  const id = ids.get(key);
  if (id === undefined) throw new Error(`NetBox gave no ID for ${key}`);
  return id;
}

// What NetBox holds now, in a small form for evidence/ (no IDs, no token).
export async function prefixes(nb: NetBox, slug?: string): Promise<Record<string, unknown>[]> {
  type Named = { name?: string; slug?: string; vid?: number; value?: string } | null;
  const rows = (await nb.list("/api/ipam/prefixes/")).map((r) => ({
    prefix: r["prefix"], status: (r["status"] as Named)?.value, site: (r["scope"] as Named)?.slug ?? null,
    role: (r["role"] as Named)?.slug ?? null, vlan: (r["vlan"] as Named)?.vid ?? null, description: r["description"],
  }));
  return slug ? rows.filter((r) => r.site === slug) : rows;
}
