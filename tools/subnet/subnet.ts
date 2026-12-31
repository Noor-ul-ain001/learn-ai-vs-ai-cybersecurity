// An IPv4 subnet calculator. An IPv4 address is one 32-bit number, so the sums are done on numbers.
export interface Subnet {
  network: string;
  prefix: number;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
}

function toNumber(address: string): number {
  const parts = address.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) throw new Error(`Not an IPv4 address: ${address}`);
  return parts.reduce((sum, p) => sum * 256 + Number(p), 0);
}

const toAddress = (n: number): string => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(".");

// Takes any address in the subnet, such as "10.66.101.70/26".
export function subnet(input: string): Subnet {
  const match = input.trim().match(/^([\d.]+)\/(\d{1,2})$/);
  const prefix = Number(match?.[2]);
  if (!match || prefix > 32) throw new Error(`Expected address/prefix, such as 192.0.2.0/24: ${input}`);
  const size = 2 ** (32 - prefix);
  const network = Math.floor(toNumber(match[1]!) / size) * size; // round down to the start of the block
  const broadcast = network + size - 1;
  // /31 (a link between two routers) and /32 (one host) have no network or broadcast address to leave out.
  const small = prefix >= 31;
  return {
    network: toAddress(network),
    prefix,
    broadcast: toAddress(broadcast),
    firstHost: toAddress(small ? network : network + 1),
    lastHost: toAddress(small ? broadcast : broadcast - 1),
    usableHosts: small ? size : size - 2,
  };
}

// The one route that covers exactly these subnets, or null if there is none:
// a gap, an overlap, or a block that doesn't start on its own boundary.
export function summarise(inputs: string[]): string | null {
  if (inputs.length === 0) return null;
  const blocks = inputs.map((i) => {
    const s = subnet(i);
    return { start: toNumber(s.network), size: 2 ** (32 - s.prefix) };
  }).sort((a, b) => a.start - b.start);
  const start = blocks[0]!.start;
  let next = start;
  for (const b of blocks) {
    if (b.start !== next) return null;
    next += b.size;
  }
  const bits = Math.log2(next - start);
  if (!Number.isInteger(bits) || start % (next - start) !== 0) return null;
  return `${toAddress(start)}/${32 - bits}`;
}

export const canSummarise = (inputs: string[]): boolean => summarise(inputs) !== null;

// Whether one route covers every subnet in the list. The route may also cover free space.
export function covers(route: string, inputs: string[]): boolean {
  const range = (i: string) => { const s = subnet(i); return [toNumber(s.network), toNumber(s.broadcast)] as const; };
  const [first, last] = range(route);
  return inputs.length > 0 && inputs.every((i) => { const [a, b] = range(i); return a >= first && b <= last; });
}
