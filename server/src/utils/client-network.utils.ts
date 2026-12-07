import { isIPv4, isIPv6 } from 'net';

const IPV4_MAPPED_PREFIX = '::ffff:';
const IPV6_GROUPS = 8;
const IPV6_NETWORK_GROUPS = 4;

function ipv4ToHexGroups(ipv4: string): string[] {
  const [a, b, c, d] = ipv4.split('.').map(Number);
  return [((a << 8) | b).toString(16), ((c << 8) | d).toString(16)];
}

function toGroups(part: string): string[] {
  if (!part) return [];
  const groups = part.split(':');
  const last = groups[groups.length - 1];
  return isIPv4(last) ? [...groups.slice(0, -1), ...ipv4ToHexGroups(last)] : groups;
}

function expandIPv6(ip: string): string[] {
  const [head, tail] = ip.split('::');
  const headGroups = toGroups(head);
  const tailGroups = toGroups(tail ?? '');
  const zeros = Array<string>(IPV6_GROUPS - headGroups.length - tailGroups.length).fill('0');
  return [...headGroups, ...zeros, ...tailGroups].map((group) => parseInt(group, 16).toString(16));
}

/** Groups IPv6 clients by /64, the smallest prefix normally assigned to one subscriber. */
export function toClientNetwork(ip: string | undefined): string {
  if (!ip) return 'unknown';
  const address = ip.toLowerCase().split('%')[0];
  if (address.startsWith(IPV4_MAPPED_PREFIX) && isIPv4(address.slice(IPV4_MAPPED_PREFIX.length))) {
    return address.slice(IPV4_MAPPED_PREFIX.length);
  }
  if (!isIPv6(address)) return address;
  return `${expandIPv6(address).slice(0, IPV6_NETWORK_GROUPS).join(':')}::/64`;
}
