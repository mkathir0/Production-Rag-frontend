import { MessageSquareIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Conversation } from "@/lib/use-conversations";

export function Sidebar({
  conversations,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: {
  conversations: Conversation[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}) {
  return (
    <div className="w-64 h-full bg-muted/30 border-r flex flex-col shrink-0 overflow-hidden">
      <div className="p-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-background hover:bg-muted border rounded-lg transition-colors"
        >
          <span className="flex items-center gap-2 text-sm font-medium">
            <PlusIcon className="size-4" />
            New Chat
          </span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
        <div className="text-xs font-semibold text-muted-foreground mb-2 mt-2 px-2 uppercase">
          Recent
        </div>
        {conversations.map((chat) => (
          <div
            key={chat.id}
            className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
              activeChatId === chat.id ? "bg-muted" : "hover:bg-muted/50"
            }`}
            onClick={() => onSelectChat(chat.id)}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <MessageSquareIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="text-sm truncate">{chat.title}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteChat(chat.id);
              }}
              className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2Icon className="size-4" />
            </button>
          </div>
        ))}
        {conversations.length === 0 && (
          <div className="text-xs text-muted-foreground px-2 italic">
            No history yet.
          </div>
        )}
      </div>
    </div>
  );
}
