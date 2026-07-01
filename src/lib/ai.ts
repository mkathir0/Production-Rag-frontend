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

export function useChat({ messages: initialMessages = [] }: { messages?: Message[] } = {}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming">("ready");

  const sendMessage = async (userMessage: Message) => {
    setStatus("submitted");
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No readable stream");
      }

      setStatus("streaming");
      
      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        content: "",
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
      
      let currentContent = "";
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        currentContent += decoder.decode(value, { stream: true });
        
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { 
            ...newMessages[newMessages.length - 1], 
            content: currentContent 
          };
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Error connecting to backend:", error);
      // Optional: add error message handling to UI
    } finally {
      setStatus("ready");
    }
  };

  return { messages, sendMessage, status, setMessages };
}
