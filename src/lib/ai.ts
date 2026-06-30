import { useState } from "react";

export type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
};

export function getMessageText(message: Message | null): string {
  if (!message) return "";
  return message.content;
}

export function createChat() {
  const script: { role: "user" | "assistant" | "system"; content: string; sleep: number }[] = [];
  let counter = 0;

  const api = {
    user: (content: string) => {
      script.push({ role: "user", content, sleep: 0 });
      return api;
    },
    assistant: (content: string) => {
      script.push({ role: "assistant", content, sleep: 0 });
      return api;
    },
    sleep: (ms: number) => {
      if (script.length > 0) {
        script[script.length - 1].sleep = ms;
      }
      return api;
    },
    get: ({ count: _count }: { count: number }) => {
      return [] as Message[];
    },
    next: ({ after }: { after: Message[] }) => {
      if (after.length >= script.length) return null;
      const nextStep = script[after.length];
      return {
        id: `msg-${counter++}`,
        role: nextStep.role,
        content: nextStep.content,
      };
    },
    transport: ({ chunkDelayMs }: { chunkDelayMs: number }) => {
      return { chunkDelayMs, script };
    },
  };
  return api;
}

export function useChat({ messages: initialMessages, transport }: { messages?: Message[], transport: { chunkDelayMs: number; script: { role: string; content: string; sleep: number }[] } }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming">("ready");

  const sendMessage = async (userMessage: Message) => {
    setStatus("submitted");
    setMessages((prev) => [...prev, userMessage]);

    const nextIndex = messages.length + 1;
    if (nextIndex >= transport.script.length) {
      setStatus("ready");
      return;
    }
    
    const nextStep = transport.script[nextIndex];
    if (nextStep.role === "assistant") {
      await new Promise(resolve => setTimeout(resolve, transport.script[nextIndex - 1]?.sleep || 500));
      
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: "",
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
      setStatus("streaming");

      const fullContent = nextStep.content;
      // split by word boundaries to simulate token streaming
      const chunks = fullContent.split(/(?<=\s)/);
      let currentContent = "";
      let lastUpdateTime = performance.now();
      
      for (let i = 0; i < chunks.length; i++) {
        currentContent += chunks[i];
        const now = performance.now();
        if (now - lastUpdateTime >= 16 || i === chunks.length - 1) {
          setMessages((prev) => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = { ...newMessages[newMessages.length - 1], content: currentContent };
            return newMessages;
          });
          lastUpdateTime = now;
        }
        await new Promise(resolve => setTimeout(resolve, transport.chunkDelayMs));
      }
    }
    
    setStatus("ready");
  };

  return { messages, sendMessage, status, setMessages };
}
