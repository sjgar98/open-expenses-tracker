import { isIP } from 'net';

const NAMED_SUBNETS = new Set(['loopback', 'linklocal', 'uniquelocal']);

function isValidSubnet(entry: string): boolean {
  if (NAMED_SUBNETS.has(entry)) return true;
  const [address, prefix, ...rest] = entry.split('/');
  if (rest.length > 0) return false;
  const version = isIP(address);
  if (version === 0) return false;
  if (prefix === undefined) return true;
  if (!/^\d+$/.test(prefix)) return false;
  return Number(prefix) <= (version === 4 ? 32 : 128);
}

export function parseTrustProxy(value: string): string[] {
  const entries = value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
  if (entries.length === 0) throw new Error('TRUSTED_PROXIES must list at least one subnet');
  const invalid = entries.filter((entry) => !isValidSubnet(entry));
  if (invalid.length > 0) throw new Error(`Invalid TRUSTED_PROXIES subnet(s): ${invalid.join(', ')}`);
  return entries;
}
