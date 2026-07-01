import { useState, useEffect } from "react";
import { Message } from "./ai";

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
};

const STORAGE_KEY = "rag_conversations";
const ACTIVE_CHAT_KEY = "rag_active_chat";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setConversations(JSON.parse(stored));
      }
      const active = localStorage.getItem(ACTIVE_CHAT_KEY);
      if (active) {
        setActiveChatId(active);
      }
    } catch (e) {
      console.error("Failed to load conversations", e);
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage whenever conversations change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    }
  }, [conversations, isLoaded]);

  // Save active chat id
  useEffect(() => {
    if (isLoaded) {
      if (activeChatId) {
        localStorage.setItem(ACTIVE_CHAT_KEY, activeChatId);
      } else {
        localStorage.removeItem(ACTIVE_CHAT_KEY);
      }
    }
  }, [activeChatId, isLoaded]);

  const createChat = () => {
    const newChat: Conversation = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      updatedAt: Date.now(),
    };
    setConversations(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    return newChat.id;
  };

  const updateChatMessages = (id: string, messages: Message[]) => {
    setConversations(prev => prev.map(chat => {
      if (chat.id === id) {
        // Auto-generate title from first user message if it's currently "New Chat"
        let title = chat.title;
        if (title === "New Chat" && messages.length > 0) {
          const firstUserMsg = messages.find(m => m.role === "user");
          if (firstUserMsg) {
            // Remove attachments from title generation
            const cleanContent = firstUserMsg.content.replace(/^:::attachment .*? :::\n\n/, '');
            title = cleanContent.slice(0, 30) + (cleanContent.length > 30 ? "..." : "");
          }
        }
        return { ...chat, messages, title, updatedAt: Date.now() };
      }
      return chat;
    }).sort((a, b) => b.updatedAt - a.updatedAt));
  };

  const deleteChat = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  };

  return {
    conversations,
    activeChatId,
    setActiveChatId,
    createChat,
    updateChatMessages,
    deleteChat,
    isLoaded
  };
}
