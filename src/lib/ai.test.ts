import { describe, it, expect } from 'vitest';
import { createChat, Message } from './ai';

describe('createChat', () => {
  it('should build a chat script using chaining', () => {
    const chat = createChat()
      .user('Hello')
      .sleep(100)
      .assistant('Hi there!')
      .sleep(200)
      .user('How are you?')
      .assistant('I am an AI.');

    const { script, chunkDelayMs } = chat.transport({ chunkDelayMs: 50 });

    expect(chunkDelayMs).toBe(50);
    expect(script).toEqual([
      { role: 'user', content: 'Hello', sleep: 100 },
      { role: 'assistant', content: 'Hi there!', sleep: 200 },
      { role: 'user', content: 'How are you?', sleep: 0 },
      { role: 'assistant', content: 'I am an AI.', sleep: 0 },
    ]);
  });

  it('should handle sleep() on an empty script without errors', () => {
    const chat = createChat().sleep(100).user('Hello');
    const { script } = chat.transport({ chunkDelayMs: 10 });

    // The sleep before the first message is ignored because the script was empty
    expect(script).toEqual([
      { role: 'user', content: 'Hello', sleep: 0 }
    ]);
  });

  it('should return an empty array for get()', () => {
    const chat = createChat().user('Hello');
    expect(chat.get({ count: 10 })).toEqual([]);
  });

  it('should return the correct next item in the script', () => {
    const chat = createChat()
      .user('Hello')
      .assistant('Hi!');

    const after0: Message[] = [];
    const next0 = chat.next({ after: after0 });
    expect(next0).toEqual({ id: 'msg-0', role: 'user', content: 'Hello' });

    const after1: Message[] = [{ id: 'msg-0', role: 'user', content: 'Hello' }];
    const next1 = chat.next({ after: after1 });
    expect(next1).toEqual({ id: 'msg-1', role: 'assistant', content: 'Hi!' });

    const after2: Message[] = [
      { id: 'msg-0', role: 'user', content: 'Hello' },
      { id: 'msg-1', role: 'assistant', content: 'Hi!' }
    ];
    const next2 = chat.next({ after: after2 });
    expect(next2).toBeNull();
  });
});
