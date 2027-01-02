import {describe, it, expect} from 'vitest';
import {splitlines} from '../../../src/_config/filters/splitlines.js';

describe('splitlines', () => {
  it('keeps short text on a single line', () => {
    expect(splitlines('Entre jogos e amizades', 22)).toEqual(['Entre jogos e amizades']);
  });

  it('wraps text into lines no longer than the limit', () => {
    expect(splitlines('O que máquinas de pinball, arcades e video games ensinam', 22)).toEqual([
      'O que máquinas de',
      'pinball, arcades e',
      'video games ensinam'
    ]);
  });

  it('keeps words longer than the limit intact', () => {
    expect(splitlines('paralelepipedo', 5)).toEqual(['paralelepipedo']);
  });

  it('handles empty and invalid input', () => {
    expect(splitlines('')).toEqual([]);
    expect(splitlines(null)).toEqual([]);
    expect(splitlines('  ')).toEqual([]);
  });
});
