import {describe, it, expect} from 'vitest';
import {isPrivateHostname, assertFetchableUrl} from '../../scripts/lib/net-guard.js';

describe('isPrivateHostname', () => {
  it('detects loopback, private and link-local hosts', () => {
    expect(isPrivateHostname('localhost')).toBe(true);
    expect(isPrivateHostname('127.0.0.1')).toBe(true);
    expect(isPrivateHostname('10.0.0.5')).toBe(true);
    expect(isPrivateHostname('172.16.0.1')).toBe(true);
    expect(isPrivateHostname('192.168.1.1')).toBe(true);
    expect(isPrivateHostname('169.254.169.254')).toBe(true);
    expect(isPrivateHostname('[::1]')).toBe(true);
    expect(isPrivateHostname('printer.local')).toBe(true);
  });

  it('allows public hosts', () => {
    expect(isPrivateHostname('image.tmdb.org')).toBe(false);
    expect(isPrivateHostname('placehold.co')).toBe(false);
    expect(isPrivateHostname('8.8.8.8')).toBe(false);
  });
});

describe('assertFetchableUrl', () => {
  it('returns the parsed url for public https hosts', () => {
    expect(assertFetchableUrl('https://image.tmdb.org/x.jpg').hostname).toBe('image.tmdb.org');
  });

  it('rejects non-https protocols', () => {
    expect(() => assertFetchableUrl('http://example.com/x.jpg')).toThrow(/must use https/);
  });

  it('rejects invalid urls', () => {
    expect(() => assertFetchableUrl('not-a-url')).toThrow(/Invalid download URL/);
  });

  it('rejects private hosts', () => {
    expect(() => assertFetchableUrl('https://127.0.0.1/x.jpg')).toThrow(/private host/);
    expect(() => assertFetchableUrl('https://localhost/x.jpg')).toThrow(/private host/);
  });
});
