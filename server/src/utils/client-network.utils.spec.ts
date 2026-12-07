import { toClientNetwork } from './client-network.utils';

describe('toClientNetwork', () => {
  it('keeps IPv4 addresses', () => {
    expect(toClientNetwork('203.0.113.7')).toBe('203.0.113.7');
  });

  it('unwraps IPv4-mapped IPv6 addresses', () => {
    expect(toClientNetwork('::ffff:203.0.113.7')).toBe('203.0.113.7');
  });

  it('groups IPv6 addresses by /64', () => {
    expect(toClientNetwork('2001:db8:1:2:aaaa:bbbb:cccc:dddd')).toBe('2001:db8:1:2::/64');
    expect(toClientNetwork('2001:DB8:1:2::1')).toBe('2001:db8:1:2::/64');
    expect(toClientNetwork('2001:0db8:0001:0002::ffff')).toBe('2001:db8:1:2::/64');
  });

  it('expands compressed groups inside the network prefix', () => {
    expect(toClientNetwork('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(toClientNetwork('::1')).toBe('0:0:0:0::/64');
  });

  it('ignores zone ids', () => {
    expect(toClientNetwork('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
  });

  it('handles a missing address', () => {
    expect(toClientNetwork(undefined)).toBe('unknown');
  });
});
