import { renderHook, act } from '@testing-library/react';
import { useChat, Message } from './ai';
import { describe, it, expect, vi } from 'vitest';

describe('useChat', () => {
  it('initializes with default values', () => {
    const transport = { chunkDelayMs: 10, script: [] };
    const { result } = renderHook(() => useChat({ transport }));

    expect(result.current.messages).toEqual([]);
    expect(result.current.status).toBe('ready');
  });

  it('initializes with provided messages', () => {
    const initialMessages: Message[] = [
      { id: '1', role: 'user', content: 'Hello' }
    ];
    const transport = { chunkDelayMs: 10, script: [] };
    const { result } = renderHook(() => useChat({ messages: initialMessages, transport }));

    expect(result.current.messages).toEqual(initialMessages);
  });

  it('sends a message and streams the assistant response', async () => {
    // Override setTimeout to not use actual timers,
    // we just want to run sequentially in tests.
    // However, to test exact chunk streaming with testing-library
    // using useFakeTimers can be tricky due to promise flushing.
    // Instead we can just wait for state changes since they are fast.
    const transport = {
      chunkDelayMs: 1, // small delay
      script: [
        { role: 'user', content: 'Hi', sleep: 0 },
        { role: 'assistant', content: 'Hello there', sleep: 1 },
      ],
    };

    const { result } = renderHook(() => useChat({ transport }));
    const userMessage: Message = { id: 'u1', role: 'user', content: 'Hi' };

    await act(async () => {
      await result.current.sendMessage(userMessage);
    });

    expect(result.current.status).toBe('ready');
    expect(result.current.messages.length).toBe(2);
    expect(result.current.messages[1].role).toBe('assistant');
    expect(result.current.messages[1].content).toBe('Hello there');
  });

  it('sends a message and resets status if no more steps in script', async () => {
    const transport = {
      chunkDelayMs: 1,
      script: [
        { role: 'user', content: 'Hi', sleep: 0 },
      ],
    };

    const initialMessages: Message[] = [
      { id: '1', role: 'user', content: 'First message' }
    ];

    const { result } = renderHook(() => useChat({ messages: initialMessages, transport }));

    const userMessage: Message = { id: 'u2', role: 'user', content: 'Second message' };

    await act(async () => {
      await result.current.sendMessage(userMessage);
    });

    expect(result.current.messages.length).toBe(2);
    expect(result.current.status).toBe('ready');
  });
});
