import { describe, expect, test } from "vitest";
import { canSummarise, covers, subnet, summarise } from "./subnet.ts";

// The learner's ten hand answers, copied from step 02's NOTES.md.
const HAND = [
  ["10.66.105.0/26", "10.66.105.0", "10.66.105.63", "10.66.105.1", "10.66.105.62", 62],
  ["10.66.112.128/27", "10.66.112.128", "10.66.112.159", "10.66.112.129", "10.66.112.158", 30],
  ["10.66.130.160/28", "10.66.130.160", "10.66.130.175", "10.66.130.161", "10.66.130.174", 14],
  ["10.66.10.0/24", "10.66.10.0", "10.66.10.255", "10.66.10.1", "10.66.10.254", 254],
  ["10.66.11.0/24", "10.66.11.0", "10.66.11.255", "10.66.11.1", "10.66.11.254", 254],
  ["10.66.107.64/26", "10.66.107.64", "10.66.107.127", "10.66.107.65", "10.66.107.126", 62],
  ["10.66.109.0/26", "10.66.109.0", "10.66.109.63", "10.66.109.1", "10.66.109.62", 62],
  ["10.66.115.128/27", "10.66.115.128", "10.66.115.159", "10.66.115.129", "10.66.115.158", 30],
  ["10.66.120.176/28", "10.66.120.176", "10.66.120.191", "10.66.120.177", "10.66.120.190", 14],
  ["10.66.125.192/28", "10.66.125.192", "10.66.125.207", "10.66.125.193", "10.66.125.206", 14],
] as const;

describe("hand answers", () => {
  test.each(HAND)("%s", (input, network, broadcast, firstHost, lastHost, usableHosts) => {
    expect(subnet(input)).toMatchObject({ network, broadcast, firstHost, lastHost, usableHosts });
  });
});

describe("other cases", () => {
  test("finds the subnet of a host in the middle", () => expect(subnet("192.0.2.77/27").network).toBe("192.0.2.64"));
  test("a /31 has two usable addresses and a /32 has one", () => {
    expect(subnet("192.0.2.0/31").usableHosts).toBe(2);
    expect(subnet("192.0.2.1/32").usableHosts).toBe(1);
  });
  test.each(["192.0.2.256/24", "192.0.2/24", "192.0.2.0/33", "192.0.2.0"])("refuses %s", (bad) => expect(() => subnet(bad)).toThrow());
});

describe("summaries", () => {
  test("two halves make one block, in any order", () => expect(summarise(["192.0.2.128/25", "192.0.2.0/25"])).toBe("192.0.2.0/24"));
  test("different sizes can fill one block", () => expect(summarise(["192.0.2.0/25", "192.0.2.128/26", "192.0.2.192/26"])).toBe("192.0.2.0/24"));
  test("refuses a gap", () => expect(canSummarise(["192.0.2.0/26", "192.0.2.128/26"])).toBe(false));
  test("refuses neighbours that aren't aligned", () => expect(canSummarise(["192.0.2.64/26", "192.0.2.128/26"])).toBe(false));
  test("refuses an overlap", () => expect(canSummarise(["192.0.2.0/25", "192.0.2.0/26"])).toBe(false));
  test("refuses an empty list", () => expect(canSummarise([])).toBe(false));
});

describe("a branch and its route", () => {
  const zones = ["0/26", "64/26", "128/27", "160/28", "176/28", "192/28"];
  test("all 40 branches of the plan fit their one /24, with space left over", () => {
    for (let b = 101; b <= 140; b++) {
      const subnets = zones.map((z) => `10.66.${b}.${z}`);
      expect(covers(`10.66.${b}.0/24`, subnets)).toBe(true);
      expect(canSummarise(subnets)).toBe(false); // .208 to .255 is free
    }
  });
  test("refuses a subnet from another branch", () => expect(covers("10.66.101.0/24", ["10.66.102.0/26"])).toBe(false));
});
