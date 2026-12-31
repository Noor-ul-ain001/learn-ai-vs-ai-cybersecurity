import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { checkPlan, parsePlan, parseNet, type Site } from "./plan.ts";
import { NetBox, load, prefixes } from "./netbox.ts";

const file = (name: string) => readFileSync(new URL(`../../step-02-address-plan-and-subnetting/${name}`, import.meta.url), "utf8");
const v4 = () => parsePlan(file("plan-ipv4.md"));
const v6 = () => parsePlan(file("plan-ipv6.md"));
const change = (sites: Site[], slug: string, i: number, prefix: string) => { sites.find((s) => s.slug === slug)!.subnets[i]!.prefix = prefix; return sites; };

test("reads both plans: 41 sites, six zones each", () => {
  for (const sites of [v4(), v6()]) { assert.equal(sites.length, 41); assert.ok(sites.every((s) => s.subnets.length === 6)); }
});
test("a prefix off its boundary is refused", () => assert.throws(() => parseNet("10.66.101.10/26"), /boundary/));
test("an overlap, a wrong site and an address outside scope are each reported", () => {
  assert.match(checkPlan(change(v4(), "branch-1", 1, "10.66.101.0/27")).join("\n"), /overlaps/);
  assert.match(checkPlan(change(v4(), "branch-1", 1, "10.66.200.0/26")).join("\n"), /outside its site's summary/);
  assert.match(checkPlan(change(v4(), "branch-1", 1, "192.0.2.0/26")).join("\n"), /outside SCOPE/);
});
test("a missing branch is reported", () => assert.match(checkPlan(v4().slice(0, -1)).join("\n"), /branch-40/));
test("the token is never sent to another computer", () => assert.throws(() => new NetBox("http://10.66.10.1:8000", "x"), /this computer/));

// A stand-in for NetBox's API, in memory: it answers in NetBox's nested form.
function fake(): Server {
  const tables = new Map<string, Record<string, unknown>[]>();
  const nest = (r: Record<string, unknown>): Record<string, unknown> => ({
    ...r,
    ...(r["status"] ? { status: { value: r["status"], label: "x" } } : {}),
    ...Object.fromEntries(["site", "role", "vlan"].filter((k) => r[k]).map((k) => [k, ref(k, r[k] as number)])),
    ...(r["scope_id"] ? { scope: ref("site", r["scope_id"] as number) } : {}),
  });
  const paths: Record<string, string> = { site: "/api/dcim/sites/", role: "/api/ipam/roles/", vlan: "/api/ipam/vlans/" };
  const ref = (kind: string, id: number) => { const r = tables.get(paths[kind]!)!.find((x) => x["id"] === id)!; return { id, name: r["name"], slug: r["slug"], vid: r["vid"] }; };
  return createServer(async (req, res) => {
    const url = new URL(req.url!, "http://localhost");
    const rows = tables.get(url.pathname) ?? [];
    tables.set(url.pathname, rows);
    let text = ""; for await (const c of req) text += c;
    const send = (code: number, body: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
    if (req.headers.authorization !== "Bearer test-token") return send(403, { detail: "no" });
    if (req.method === "GET") {
      const from = Number(url.searchParams.get("offset")), size = Number(url.searchParams.get("limit"));
      return send(200, { count: rows.length, results: rows.slice(from, from + size).map(nest) });
    }
    const body = JSON.parse(text) as Record<string, unknown>[];
    if (req.method === "POST") { const made = body.map((b, i) => ({ id: rows.length + i + 1, ...b })); rows.push(...made); return send(201, made.map(nest)); }
    for (const b of body) Object.assign(rows.find((r) => r["id"] === b["id"])!, b);
    return send(200, body);
  });
}

test("loads everything once, changes nothing the second time, and updates a changed row", async () => {
  const server = fake();
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  try {
    const nb = new NetBox(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, "test-token");
    const plans = { v4: v4(), v6: v6() };
    const summaries = [...plans.v4, ...plans.v6].reduce((n, s) => n + s.summaries.length, 0);
    const first = await load(nb, plans);
    assert.deepEqual([first["roles"]!.created, first["sites"]!.created, first["vlans"]!.created, first["prefixes"]!.created], [6, 41, 246, 2 + summaries + 492]);
    const second = await load(nb, plans);
    assert.ok(Object.values(second).every((r) => r.created === 0 && r.updated === 0), JSON.stringify(second));
    await nb.request("PATCH", "/api/dcim/sites/", [{ id: 1, name: "Wrong" }]);
    assert.equal((await load(nb, plans))["sites"]!.updated, 1);
    assert.equal((await prefixes(nb, "branch-17")).length, 14); // six zones and one summary, in IPv4 and IPv6
  } finally { server.closeAllConnections(); server.close(); }
});
