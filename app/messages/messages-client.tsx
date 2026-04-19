"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  created_at: string
  sender?: { id: string; name: string }
  receiver?: { id: string; name: string }
}

interface User {
  id: string
  name: string
}

interface MessagesClientProps {
  userId: string
  initialMessages: Message[]
  users: User[]
}

function formatTime(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
}

export function MessagesClient({ userId, initialMessages, users }: MessagesClientProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState(users[0]?.id || "")
  const [messageContent, setMessageContent] = useState("")

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageContent.trim() || !selectedUser) return

    setIsLoading(true)
    const supabase = createClient()

    try {
      await supabase.from("messages").insert({
        sender_id: userId,
        receiver_id: selectedUser,
        content: messageContent.trim(),
      })

      // Create notification for receiver
      await supabase.from("notifications").insert({
        user_id: selectedUser,
        type: "Match",
        title: "New message received",
        message: messageContent.trim().slice(0, 50) + "...",
        link: "/messages",
      })

      setMessageContent("")
      router.refresh()
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Conversation Stream */}
      <div className="bg-card rounded-2xl p-6 border border-border">
        <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">CONVERSATION STREAM</p>
        <h2 className="text-2xl font-bold text-foreground mb-6">Recent messages</h2>

        <div className="space-y-4">
          {initialMessages.length > 0 ? (
            initialMessages.map((message) => (
              <div key={message.id} className="p-4 rounded-xl border border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-foreground">
                    {message.sender?.name} → {message.receiver?.name}
                  </p>
                  <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
                    {formatTime(message.created_at)}
                  </span>
                </div>
                <p className="text-muted-foreground">{message.content}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No messages yet. Start a conversation!
            </p>
          )}
        </div>
      </div>

      {/* Send Message */}
      <div className="bg-card rounded-2xl p-6 border border-border h-fit">
        <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">SEND MESSAGE</p>
        <h2 className="text-2xl font-bold text-foreground mb-6">Start a conversation</h2>

        <form onSubmit={handleSendMessage} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">To</label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              required
            >
              <option value="">Select a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Message</label>
            <textarea
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="Share support details, ask for files, or suggest next steps."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !selectedUser}
            className="w-full py-4 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isLoading ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  )
}
