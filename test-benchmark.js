import { renderHook, act } from '@testing-library/react';
import { useChat } from './src/lib/ai.ts';

const run = async () => {
    const { result } = renderHook(() => useChat({
      transport: {
        chunkDelayMs: 0,
        script: [
          { role: "user", content: "Hello", sleep: 0 },
          { role: "assistant", content: "Word ".repeat(1000), sleep: 0 }
        ]
      }
    }));

    const start = performance.now();
    await act(async () => {
        await result.current.sendMessage({ id: "1", role: "user", content: "Hello" });
        // Need to wait until it is done
        while (result.current.status !== "ready") {
             await new Promise(r => setTimeout(r, 1));
        }
    });
    const end = performance.now();
    console.log(`Time: ${end - start}ms`);
}

run();
