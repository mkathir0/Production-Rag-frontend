import { describe, it, expect } from "vitest";
import { getMessageText, createChat, useChat, Message } from "./ai";
import { renderHook, act } from "@testing-library/react";

describe("ai lib", () => {
  describe("getMessageText", () => {
    it("returns empty string on null", () => {
      expect(getMessageText(null)).toBe("");
    });

    it("returns message content on valid Message", () => {
      const msg: Message = { id: "1", role: "user", content: "hello world" };
      expect(getMessageText(msg)).toBe("hello world");
    });
  });

  describe("createChat", () => {
    it("builds a correct script using user and assistant methods", () => {
      const chat = createChat();
      chat.user("hi").assistant("hello").sleep(100);

      const transport = chat.transport({ chunkDelayMs: 10 });
      expect(transport.script).toEqual([
        { role: "user", content: "hi", sleep: 0 },
        { role: "assistant", content: "hello", sleep: 100 },
      ]);
    });

    it("next() returns correct messages sequentially based on current script length", () => {
      const chat = createChat();
      chat.user("one").assistant("two");

      // Test next when `after` is empty
      const next1 = chat.next({ after: [] });
      expect(next1).toEqual({ id: expect.any(String), role: "user", content: "one" });

      // Test next when `after` has 1 item
      const next2 = chat.next({ after: [{ id: "x", role: "user", content: "one" }] });
      expect(next2).toEqual({ id: expect.any(String), role: "assistant", content: "two" });

      // Test next when `after` is matching script length
      const next3 = chat.next({
        after: [
          { id: "x", role: "user", content: "one" },
          { id: "y", role: "assistant", content: "two" },
        ],
      });
      expect(next3).toBeNull();
    });
  });

  describe("useChat", () => {
    it("initializes with correct state", () => {
      const transport = { chunkDelayMs: 10, script: [] };
      const { result } = renderHook(() => useChat({ transport }));

      expect(result.current.messages).toEqual([]);
      expect(result.current.status).toBe("ready");
    });

    it("handles sending user message when script has no response", async () => {
      const transport = { chunkDelayMs: 10, script: [] };
      const { result } = renderHook(() => useChat({ transport }));

      await act(async () => {
        await result.current.sendMessage({ id: "m1", role: "user", content: "test" });
      });

      expect(result.current.messages).toEqual([{ id: "m1", role: "user", content: "test" }]);
      expect(result.current.status).toBe("ready");
    });

    it("simulates streaming assistant response", async () => {
      // Vitest fake timers can be tricky with chunks + setTimeout loops,
      // let's do a real-time small test since we have async
      const transport = {
        chunkDelayMs: 1, // very small delay
        script: [
          { role: "user", content: "hi", sleep: 0 },
          { role: "assistant", content: "Hello world!", sleep: 1 } // sleep 1 to not hang tests
        ]
      };

      const { result } = renderHook(() => useChat({ transport }));

      let sendMessagePromise: Promise<void>;

      await act(async () => {
        sendMessagePromise = result.current.sendMessage({ id: "m1", role: "user", content: "hi" });
      });

      // Status goes to submitted immediately after sending
      expect(result.current.status).toMatch(/submitted|streaming/);
      // wait for streaming to complete
      await act(async () => {
        await sendMessagePromise;
      });

      expect(result.current.status).toBe("ready");
      expect(result.current.messages.length).toBe(2);
      expect(result.current.messages[0]).toEqual({ id: "m1", role: "user", content: "hi" });
      expect(result.current.messages[1].role).toBe("assistant");
      expect(result.current.messages[1].content).toBe("Hello world!");
    });
  });
});
