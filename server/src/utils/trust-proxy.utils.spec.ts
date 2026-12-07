import { parseTrustProxy } from './trust-proxy.utils';

describe('parseTrustProxy', () => {
  it('accepts named subnets, IPs and CIDR ranges', () => {
    expect(parseTrustProxy('loopback, 172.16.0.0/12,10.0.0.1, fd00::/8')).toEqual([
      'loopback',
      '172.16.0.0/12',
      '10.0.0.1',
      'fd00::/8',
    ]);
  });

  it('rejects invalid entries', () => {
    expect(() => parseTrustProxy('foo')).toThrow('foo');
    expect(() => parseTrustProxy('10.0.0.0/33')).toThrow();
    expect(() => parseTrustProxy('10.0.0.0/8/1')).toThrow();
    expect(() => parseTrustProxy('10.0.0.0/abc')).toThrow();
    expect(() => parseTrustProxy('::1/129')).toThrow();
  });

  it('rejects an empty list', () => {
    expect(() => parseTrustProxy(' , ')).toThrow();
  });
});
