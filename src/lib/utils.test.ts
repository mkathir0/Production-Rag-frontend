import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('cn utility', () => {
  it('merges class names correctly', () => {
    expect(cn('bg-red-500', 'text-white')).toBe('bg-red-500 text-white');
  });

  it('resolves tailwind class conflicts', () => {
    // tailwind-merge resolves p-4 and p-8 to p-8
    expect(cn('p-4', 'p-8')).toBe('p-8');
    // More complex resolution
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    expect(cn('px-2 py-1', 'p-4')).toBe('p-4');
  });

  it('handles conditional classes', () => {
    // clsx handles conditional objects
    expect(cn('text-sm', { 'font-bold': true, 'italic': false })).toBe('text-sm font-bold');
  });

  it('handles arrays of classes', () => {
    expect(cn(['text-sm', 'font-bold'], 'p-4')).toBe('text-sm font-bold p-4');
  });

  it('handles falsy values', () => {
    expect(cn('text-sm', null, undefined, false, 0, '')).toBe('text-sm');
  });

  it('handles combination of features', () => {
    const isHovered = true;
    const isError = false;

    expect(
      cn(
        'base-class',
        isHovered && 'hover:bg-gray-100',
        isError ? 'text-red-500' : 'text-gray-900',
        { 'opacity-50': false },
        ['flex', 'items-center'],
        'p-4 p-8' // self-conflict resolution
      )
    ).toBe('base-class hover:bg-gray-100 text-gray-900 flex items-center p-8');
  });
});
