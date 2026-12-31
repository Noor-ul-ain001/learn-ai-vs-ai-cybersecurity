// Loads Valmora's address plan into NetBox. Without --apply it only reads the plan files and prints what it would load.
//   node load.ts                                                   check the plan, send nothing
//   node --env-file=<lab/secrets/netbox.env> load.ts --apply       load it
//   node --env-file=<...> load.ts --list branch-17                 one site's prefixes, from NetBox
//   node --env-file=<...> load.ts --export <file.json>             every prefix, for evidence/
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { checkPlan, parsePlan } from "./plan.ts";
import { NetBox, load, prefixes } from "./netbox.ts";

const { values } = parseArgs({ options: { apply: { type: "boolean" }, list: { type: "string" }, export: { type: "string" } } });

function connect(): NetBox {
  const token = process.env["NETBOX_TOKEN"];
  if (!token) throw new Error("NETBOX_TOKEN is not set: run with node --env-file=<path to lab/secrets/netbox.env>.");
  return new NetBox(process.env["NETBOX_URL"] ?? "http://127.0.0.1:8000", token);
}

try {
  if (values.list) {
    console.table(await prefixes(connect(), values.list));
  } else if (values.export) {
    const rows = await prefixes(connect());
    writeFileSync(values.export, JSON.stringify(rows, null, 2) + "\n");
    console.log(`${rows.length} prefixes written to ${values.export}`);
  } else {
    const read = (name: string) => parsePlan(readFileSync(new URL(`../../step-02-address-plan-and-subnetting/${name}`, import.meta.url), "utf8"));
    const plans = { v4: read("plan-ipv4.md"), v6: read("plan-ipv6.md") };
    const problems = [...checkPlan(plans.v4).map((p) => `IPv4: ${p}`), ...checkPlan(plans.v6).map((p) => `IPv6: ${p}`)];
    if (problems.length) throw new Error(`The plan has ${problems.length} problem(s); nothing was sent:\n- ${problems.join("\n- ")}`);
    const subnets = [...plans.v4, ...plans.v6].reduce((n, s) => n + s.subnets.length, 0);
    console.log(`Plan read: ${plans.v4.length} sites, ${subnets} subnets.`);
    if (values.apply) console.table(await load(connect(), plans));
    else console.log("Dry run: nothing was sent. Add --apply to load it.");
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
}
