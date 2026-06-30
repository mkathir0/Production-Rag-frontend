import { describe, it, expect } from 'vitest';
import { getMessageText, Message } from './ai';

describe('getMessageText', () => {
  it('should return an empty string when the message is null', () => {
    expect(getMessageText(null)).toBe("");
  });

  it('should return the content of the message when a valid message is provided', () => {
    const mockMessage: Message = {
      id: "1",
      role: "user",
      content: "Hello, world!"
    };
    expect(getMessageText(mockMessage)).toBe("Hello, world!");
  });
});
