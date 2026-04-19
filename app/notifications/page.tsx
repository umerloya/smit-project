import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"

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

async function getNotifications(userId: string) {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  return data || []
}

function formatTimeAgo(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hr ago`
  if (diffDays === 0) return "Today"
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
}

export default async function NotificationsPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth")
  }

  const notifications = await getNotifications(user.id)

  // Sample notifications when database is empty
  const sampleNotifications = [
    {
      id: "notif-1",
      type: "Status",
      title: '"Need help" was marked as solved',
      message: null,
      read: false,
      created_at: new Date().toISOString(),
      link: "/explore",
    },
    {
      id: "notif-2",
      type: "Match",
      title: 'Ayesha Khan offered help on "Need help"',
      message: null,
      read: false,
      created_at: new Date().toISOString(),
      link: "/explore",
    },
    {
      id: "notif-3",
      type: "Request",
      title: 'Your request "Need help" is now live in the community feed',
      message: null,
      read: false,
      created_at: new Date().toISOString(),
      link: "/explore",
    },
    {
      id: "notif-4",
      type: "Status",
      title: '"Need help making my portfolio responsive before demo day" was marked as solved',
      message: null,
      read: false,
      created_at: new Date().toISOString(),
      link: "/explore",
    },
    {
      id: "notif-5",
      type: "Match",
      title: "New helper matched to your responsive portfolio request",
      message: null,
      read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      link: "/explore",
    },
    {
      id: "notif-6",
      type: "Reputation",
      title: "Your trust score increased after a solved request",
      message: null,
      read: false,
      created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      link: "/profile",
    },
    {
      id: "notif-7",
      type: "Insight",
      title: "AI Center detected rising demand for interview prep",
      message: null,
      read: true,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      link: "/ai-center",
    },
  ]

  const displayNotifications = notifications.length > 0 ? notifications : sampleNotifications

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="NOTIFICATIONS"
          title="Stay updated on requests, helpers, and trust signals."
        />
        
        <div className="bg-card rounded-2xl p-8 border border-border mt-8 max-w-3xl mx-auto">
          <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">LIVE UPDATES</p>
          <h2 className="text-2xl font-bold text-foreground mb-6">Notification feed</h2>

          <div className="space-y-2">
            {displayNotifications.map((notification) => (
              <Link
                key={notification.id}
                href={notification.link || "#"}
                className="flex items-center justify-between p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-medium text-foreground mb-1">
                    {notification.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {notification.type} • {formatTimeAgo(notification.created_at)}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
                  notification.read 
                    ? "bg-muted text-muted-foreground border-border" 
                    : "bg-card text-foreground border-border"
                }`}>
                  {notification.read ? "Read" : "Unread"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
