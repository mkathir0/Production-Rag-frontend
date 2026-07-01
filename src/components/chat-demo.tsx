"use client"

import { useState, useRef } from "react"
import { useChat } from "@/lib/ai"
import {
  ArrowUpIcon,
  GlobeIcon,
  ImageIcon,
  MessageCircleDashedIcon,
  PaperclipIcon,
  PlusIcon,
  RotateCwIcon,
  TelescopeIcon,
  UserIcon,
  FileIcon,
  Loader2Icon,
  CheckCircle2Icon,
  XCircleIcon,
  XIcon,
} from "lucide-react"

import { Message } from "@/lib/ai"
import { MessageAnimated } from "@/components/message-animated"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

function ChatHeader({ isBusy, onReset }: { isBusy: boolean; onReset: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b px-4 w-full">
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger>
            <div className="flex size-8 items-center justify-center rounded-full bg-muted">
              <UserIcon className="size-4 text-muted-foreground" />
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Profile Info Placeholder</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Reset conversation"
                onClick={onReset}
                disabled={isBusy}
              />
            }
          >
            <RotateCwIcon />
          </TooltipTrigger>
          <TooltipContent>
            <p>Reset</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  )
}

function ChatMessages({ messages, isBusy }: { messages: Message[]; isBusy: boolean }) {
  return (
    <div className="flex-1 overflow-hidden flex flex-col relative w-full items-center">
      <div className="absolute inset-0 w-full max-w-3xl mx-auto flex flex-col">
        {messages.length === 0 ? (
          <Empty className="h-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageCircleDashedIcon />
              </EmptyMedia>
              <EmptyTitle>Morning!</EmptyTitle>
              <EmptyDescription>
                What are we working on today? Press send to start a new
                conversation
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <MessageScroller className="h-full w-full">
            <MessageScrollerViewport>
              <MessageScrollerContent
                aria-busy={isBusy}
                className="p-4 flex flex-col gap-4"
              >
                {messages.map((message: Message) => (
                  <MessageAnimated
                    key={message.id}
                    message={message}
                    scrollAnchor={message.role === "user"}
                  />
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        )}
      </div>
    </div>
  )
}

function ChatInput({ sendMessage, isBusy }: { sendMessage: (message: Message) => void; isBusy: boolean }) {
  const [inputValue, setInputValue] = useState("")
  const [attachedFile, setAttachedFile] = useState<{name: string, type: string, status: 'uploading' | 'success' | 'error'} | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const fileType = file.name.split('.').pop()?.toUpperCase() || 'DOCUMENT'
    setAttachedFile({ name: file.name, type: fileType, status: 'uploading' })
    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      if (response.ok) {
        setAttachedFile({ name: file.name, type: fileType, status: 'success' })
      } else {
        setAttachedFile({ name: file.name, type: fileType, status: 'error' })
      }
    } catch (error) {
      console.error(error)
      setAttachedFile({ name: file.name, type: fileType, status: 'error' })
    } finally {
      // Reset input so the same file can be uploaded again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleSend = () => {
    if (!inputValue.trim() || isBusy || attachedFile?.status === 'uploading') {
      return
    }
    
    // Inject the attached file into the prompt text so it feels like it's sent along with the message
    let finalContent = inputValue.trim()
    if (attachedFile?.status === 'success') {
      finalContent = `:::attachment ${attachedFile.name} :::\n\n${finalContent}`
    }

    void sendMessage({ id: Date.now().toString(), role: "user", content: finalContent })
    
    // Clear state
    setInputValue("")
    if (attachedFile?.status !== 'error') {
      setAttachedFile(null)
    }
  }

  return (
    <div className="shrink-0 p-4 w-full mx-auto max-w-3xl flex flex-col gap-2">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSend()
        }}
        className="w-full"
      >
        <InputGroup>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload}
            className="hidden" 
          />
          <div className="flex flex-col w-full">
            {attachedFile && (
              <div className="flex px-3 pt-3 pb-1">
                <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2 border w-fit">
                  {attachedFile.status === 'uploading' ? (
                    <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
                  ) : attachedFile.status === 'success' ? (
                    <CheckCircle2Icon className="size-4 text-green-500" />
                  ) : (
                    <XCircleIcon className="size-4 text-red-500" />
                  )}
                  <div className="flex flex-col ml-1">
                    <span className="text-sm font-medium truncate max-w-[200px]">{attachedFile.name}</span>
                    <span className="text-[10px] font-semibold text-muted-foreground">{attachedFile.type}</span>
                  </div>
                  
                  {attachedFile.status !== 'uploading' && (
                    <button 
                      type="button" 
                      className="ml-2 hover:bg-muted rounded-full p-0.5 text-muted-foreground self-start mt-0.5"
                      onClick={() => setAttachedFile(null)}
                    >
                      <XIcon className="size-3" />
                    </button>
                  )}
                </div>
              </div>
            )}
            <InputGroupTextarea
              placeholder="Ask anything"
              disabled={isBusy || attachedFile?.status === 'uploading'}
              className="min-h-14 w-full px-3 py-3 placeholder:text-muted-foreground/50 resize-none"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
            />
          </div>
          <InputGroupAddon align="block-end" className="pt-1">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <InputGroupButton
                    aria-label="Add files"
                    type="button"
                    size="icon-sm"
                    variant="outline"
                  />
                }
              >
                <PlusIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                side="top"
                className="w-44"
              >
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()} disabled={attachedFile?.status === 'uploading'}>
                  <PaperclipIcon />
                  Add Photos & Files
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <ImageIcon />
                  Create Image
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <TelescopeIcon />
                  Deep Research
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <GlobeIcon />
                  Web Search
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <InputGroupButton
              type="submit"
              variant="default"
              size="icon-sm"
              disabled={!inputValue.trim() || isBusy || attachedFile?.status === 'uploading'}
              className="ml-auto"
            >
              <ArrowUpIcon />
              <span className="sr-only">Send</span>
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}

export function MessageScrollerDemo({
  messages,
  sendMessage,
  status,
  setMessages
}: {
  messages: Message[];
  sendMessage: (msg: Message) => void;
  status: string;
  setMessages: (msgs: Message[]) => void;
}) {
  const isBusy = status === "submitted" || status === "streaming"

  return (
    <MessageScrollerProvider>
      <div className="flex flex-col h-full w-full">
        <ChatHeader isBusy={isBusy} onReset={() => setMessages([])} />
        <ChatMessages messages={messages} isBusy={isBusy} />
        <ChatInput sendMessage={sendMessage} isBusy={isBusy} />
      </div>
    </MessageScrollerProvider>
  )
}
