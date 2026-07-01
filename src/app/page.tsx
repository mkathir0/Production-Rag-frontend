"use client"

import { useEffect, useRef } from "react"
import { MessageScrollerDemo } from "@/components/chat-demo"
import { Sidebar } from "@/components/sidebar"
import { useConversations } from "@/lib/use-conversations"
import { useChat } from "@/lib/ai"

export default function ChatPage() {
  const {
    conversations,
    activeChatId,
    setActiveChatId,
    createChat,
    updateChatMessages,
    deleteChat,
    isLoaded
  } = useConversations()

  const { messages, setMessages, sendMessage, status } = useChat()
  const prevActiveChatId = useRef<string | null>(null)

  // Sync active chat's messages to the chat view when activeChatId changes
  useEffect(() => {
    if (activeChatId && activeChatId !== prevActiveChatId.current) {
      const chat = conversations.find(c => c.id === activeChatId)
      if (chat) {
        setMessages(chat.messages)
      } else {
        setMessages([])
      }
      prevActiveChatId.current = activeChatId
    } else if (!activeChatId) {
      setMessages([])
      prevActiveChatId.current = null
    }
  }, [activeChatId, conversations, setMessages])

  // Sync messages from the chat view to the active chat in storage
  useEffect(() => {
    if (activeChatId && messages.length > 0) {
      updateChatMessages(activeChatId, messages)
    }
  }, [messages])

  // Initial load auto-create chat
  useEffect(() => {
    if (isLoaded && !activeChatId && conversations.length === 0) {
      createChat()
    }
  }, [isLoaded, activeChatId, conversations.length])

  if (!isLoaded) return null;

  return (
    <div className="flex h-screen bg-background w-full">
      <Sidebar 
        conversations={conversations}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onNewChat={() => {
          createChat()
          setMessages([])
        }}
        onDeleteChat={deleteChat}
      />
      <div className="flex flex-col flex-1 min-w-0">
        <MessageScrollerDemo 
          messages={messages} 
          sendMessage={sendMessage} 
          status={status} 
          setMessages={setMessages} 
        />
      </div>
    </div>
  )
}
