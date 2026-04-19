import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MessagesClient } from "./messages-client"

async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, name")
      .eq("id", user.id)
      .single()
    return profile
  }
  return null
}

async function getMessages(userId: string) {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("messages")
    .select(`
      *,
      sender:sender_id (id, name),
      receiver:receiver_id (id, name)
    `)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: false })

  return data || []
}

async function getUsers() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("profiles")
    .select("id, name")
    .order("name")

  return data || []
}

export default async function MessagesPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth")
  }

  const [messages, users] = await Promise.all([
    getMessages(user.id),
    getUsers(),
  ])

  // Sample messages when database is empty
  const sampleMessages = [
    {
      id: "sample-1",
      sender_id: "sender-1",
      receiver_id: "user",
      content: "I checked your portfolio request. Share the breakpoint screenshots and I can suggest fixes.",
      request_id: null,
      read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min ago
      sender: { id: "sender-1", name: "Ayesha Khan" },
      receiver: { id: "user", name: "Sara Noor" },
    },
    {
      id: "sample-2",
      sender_id: "sender-2",
      receiver_id: "sender-1",
      content: "Your event poster concept is solid. I would tighten the CTA and reduce the background texture.",
      request_id: null,
      read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 50).toISOString(), // 50 min ago
      sender: { id: "sender-2", name: "Hassan Ali" },
      receiver: { id: "sender-1", name: "Ayesha Khan" },
    },
  ]

  const displayMessages = messages.length > 0 ? messages : sampleMessages

  const sampleUsers = [
    { id: "sender-1", name: "Ayesha Khan" },
    { id: "sender-2", name: "Hassan Ali" },
    { id: "sender-3", name: "Sara Noor" },
  ]

  const displayUsers = users.length > 0 ? users : sampleUsers

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="INTERACTION / MESSAGING"
          title="Keep support moving through direct communication."
          description="Basic messaging gives helpers and requesters a clear follow-up path once a match happens."
        />
        
        <div className="mt-8">
          <MessagesClient
            userId={user.id}
            initialMessages={displayMessages}
            users={displayUsers.filter(u => u.id !== user.id)}
          />
        </div>
      </main>
    </div>
  )
}
