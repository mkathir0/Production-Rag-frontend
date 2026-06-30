"use client"

import { MessageScrollerDemo } from "@/components/chat-demo"

export default function ChatPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <MessageScrollerDemo />
    </div>
  )
}
