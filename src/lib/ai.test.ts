import { describe, it, expect } from 'vitest';
import { getMessageText, Message } from './ai';

describe('getMessageText', () => {
  it('returns an empty string when the message is null', () => {
    expect(getMessageText(null)).toBe('');
  });

  it('returns the content of the message when the message is valid', () => {
    const mockMessage: Message = {
      id: '1',
      role: 'user',
      content: 'Hello, World!',
    };

    expect(getMessageText(mockMessage)).toBe('Hello, World!');
  });
});
