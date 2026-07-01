"use client"

import { Message as MessageType } from "@/lib/ai"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { FileIcon } from "lucide-react"

export function MessageAnimated({
  message,
  scrollAnchor,
}: {
  message: MessageType
  scrollAnchor?: boolean
}) {
  let contentToRender = message.content;
  let attachedFile = null;
  const attachmentMatch = contentToRender.match(/^:::attachment (.*?) :::\n\n/);
  
  if (attachmentMatch) {
    attachedFile = attachmentMatch[1];
    contentToRender = contentToRender.replace(/^:::attachment .*? :::\n\n/, '');
  }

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
        <div className="flex flex-col gap-2 w-full">
          {attachedFile && message.role === "user" && (
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 border w-fit self-end">
              <FileIcon className="size-4 text-blue-500" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">{attachedFile}</span>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">{attachedFile.split('.').pop()}</span>
              </div>
            </div>
          )}
          {contentToRender && (
            <Bubble variant={message.role === "user" ? "default" : "muted"}>
              <BubbleContent>
                {message.role === "user" ? (
                  <span className="whitespace-pre-wrap">{contentToRender}</span>
                ) : (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc list-outside ml-5 mb-2" {...props} />,
                      ol: ({node, ...props}) => <ol className="list-decimal list-outside ml-5 mb-2" {...props} />,
                      li: ({node, ...props}) => <li className="mb-1" {...props} />,
                      h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-4" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-base font-bold mb-2 mt-4" {...props} />,
                      a: ({node, ...props}) => <a className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                      code: ({node, ...props}) => {
                        return <code className="bg-background/50 px-1.5 py-0.5 rounded text-sm font-mono" {...props} />;
                      },
                      pre: ({node, ...props}) => <pre className="bg-background/50 p-3 rounded-lg overflow-x-auto mb-2 mt-1 text-sm font-mono" {...props} />
                    }}
                  >
                    {contentToRender}
                  </ReactMarkdown>
                )}
              </BubbleContent>
            </Bubble>
          )}
        </div>
      </MessageContent>
    </Message>
  )
}
