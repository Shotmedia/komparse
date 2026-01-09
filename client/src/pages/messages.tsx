import { useState, useEffect } from "react";
import { useConversations, useConversation, useSendMessage } from "@/hooks/use-conversations";
import { useUser } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Send } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function MessagesPage() {
  const { data: conversations, isLoading: isListLoading } = useConversations();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Auto select first conversation on desktop
  useEffect(() => {
    if (!selectedId && conversations?.length && window.innerWidth > 768) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  return (
    <div className="flex h-[calc(100vh-140px)] border border-white/5 rounded-2xl overflow-hidden bg-card/50 backdrop-blur-sm shadow-2xl">
      {/* Sidebar List */}
      <div className={cn(
        "w-full md:w-80 border-r border-white/5 flex flex-col bg-card",
        selectedId ? "hidden md:flex" : "flex"
      )}>
        <div className="p-4 border-b border-white/5">
          <h2 className="font-bold text-lg">Messages</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {isListLoading ? (
            <div className="p-8 flex justify-center"><Loader2 className="animate-spin text-muted-foreground" /></div>
          ) : conversations?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">No messages yet.</div>
          ) : (
            conversations?.map(conv => (
              <div 
                key={conv.id}
                onClick={() => setSelectedId(conv.id)}
                className={cn(
                  "p-4 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5",
                  selectedId === conv.id && "bg-primary/5 border-l-4 border-l-primary"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-sm">
                    {conv.otherUser.firstName} {conv.otherUser.lastName}
                  </span>
                  {conv.lastMessageAt && (
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(conv.lastMessageAt), 'MMM d')}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {conv.lastMessage?.text || "Started a conversation"}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={cn(
        "flex-1 flex-col bg-background/50",
        !selectedId ? "hidden md:flex" : "flex"
      )}>
        {selectedId ? (
          <ChatWindow conversationId={selectedId} onBack={() => setSelectedId(null)} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Select a conversation to start messaging
          </div>
        )}
      </div>
    </div>
  );
}

function ChatWindow({ conversationId, onBack }: { conversationId: number, onBack: () => void }) {
  const { data: conversation, isLoading } = useConversation(conversationId);
  const { data: user } = useUser();
  const { mutate: send, isPending: isSending } = useSendMessage();
  const [text, setText] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    send({ conversationId, text }, { onSuccess: () => setText("") });
  };

  if (isLoading) return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  if (!conversation) return <div>Error loading chat</div>;

  const otherParticipant = conversation.participant1Id === user?.id 
    ? conversation.participant2 
    : conversation.participant1;

  return (
    <>
      <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-card">
        <Button variant="ghost" size="sm" className="md:hidden mr-2" onClick={onBack}>Back</Button>
        <Avatar className="h-8 w-8">
          <AvatarFallback>{otherParticipant.firstName?.[0]}</AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-bold text-sm">{otherParticipant.firstName} {otherParticipant.lastName}</h3>
          <p className="text-xs text-muted-foreground">Active now</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {conversation.messages?.map(msg => {
          const isMe = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                isMe ? "bg-primary text-primary-foreground rounded-br-none" : "bg-card border border-white/5 rounded-bl-none"
              )}>
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-card border-t border-white/5">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" disabled={isSending || !text.trim()} size="icon">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </>
  );
}
