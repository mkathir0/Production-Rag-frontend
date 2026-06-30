"use client"

import DOMPurify from "isomorphic-dompurify"
import { Message as MessageType } from "@/lib/ai"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@/components/ui/message"
import { Bubble } from "@/components/ui/bubble"

export function MessageAnimated({
  message,
  scrollAnchor,
}: {
  message: MessageType
  scrollAnchor?: boolean
}) {
  return (
    <Message
      align={message.role === "user" ? "end" : "start"}
      className="mb-4 animate-in fade-in slide-in-from-bottom-2"
      data-scroll-anchor={scrollAnchor ? "true" : undefined}
    >
      <MessageAvatar>
        {message.role === "assistant" ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            AI
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            U
          </div>
        )}
      </MessageAvatar>
      <MessageContent>
        {message.role === "assistant" && (
          <MessageHeader>AI Assistant</MessageHeader>
        )}
        <Bubble
          variant={message.role === "user" ? "default" : "muted"}
          className="whitespace-pre-wrap"
        >
          {DOMPurify.sanitize(message.content)}
        </Bubble>
      </MessageContent>
    </Message>
  )
}
