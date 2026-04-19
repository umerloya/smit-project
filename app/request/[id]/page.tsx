import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { UserCard } from "@/components/user-card"
import { RequestActions } from "./request-actions"
import { cn } from "@/lib/utils"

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

async function getRequest(id: string) {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (*),
      request_helpers (
        *,
        profiles:helper_id (*)
      )
    `)
    .eq("id", id)
    .single()

  return data
}

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [user, request] = await Promise.all([
    getUser(),
    getRequest(id),
  ])

  // Show sample data if request not found
  const displayRequest = request || {
    id: "sample",
    title: "Need mock interview support for internship applications",
    description: "Applying to frontend internships and need someone to practice behavioral and technical interview questions with me.",
    category: "Career",
    urgency: "Low" as const,
    status: "Solved" as const,
    tags: ["Interview Prep", "Career", "Frontend"],
    ai_summary: "Career coaching request focused on confidence-building, behavioral answers, and entry-level frontend interviews.",
    location: "Remote",
    profiles: {
      id: "sample",
      name: "Sara Noor",
      email: null,
      location: "Remote",
      role: "Both" as const,
      skills: ["Python", "Data Analysis"],
      interests: [],
      trust_score: 74,
      contributions: 11,
      badges: ["Community Voice"],
      avatar_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    request_helpers: [
      {
        id: "helper-1",
        request_id: "sample",
        helper_id: "helper-1",
        status: "Interested" as const,
        created_at: new Date().toISOString(),
        profiles: {
          id: "helper-1",
          name: "Ayesha Khan",
          email: null,
          location: "Karachi",
          role: "Both" as const,
          skills: ["Figma", "UI/UX", "HTML/CSS"],
          interests: [],
          trust_score: 100,
          contributions: 35,
          badges: ["Design Ally", "Fast Responder", "Top Mentor"],
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
      {
        id: "helper-2",
        request_id: "sample",
        helper_id: "helper-2",
        status: "Interested" as const,
        created_at: new Date().toISOString(),
        profiles: {
          id: "helper-2",
          name: "Hassan Ali",
          email: null,
          location: "Karachi",
          role: "Can Help" as const,
          skills: ["JavaScript", "React", "Git/GitHub"],
          interests: [],
          trust_score: 88,
          contributions: 24,
          badges: ["Code Rescuer", "Bug Hunter"],
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      },
    ],
  }

  const urgencyClass = {
    High: "tag-urgency-high",
    Medium: "tag-urgency-medium",
    Low: "tag-urgency-low",
  }[displayRequest.urgency]

  const statusClass = {
    Open: "tag-open",
    "In Progress": "tag-category",
    Solved: "tag-solved",
  }[displayRequest.status]

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="page-header mb-8">
          <p className="text-sm font-medium tracking-wider uppercase text-primary-foreground/70 mb-4">
            REQUEST DETAIL
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="tag tag-category">{displayRequest.category}</span>
            <span className={cn("tag", urgencyClass)}>{displayRequest.urgency}</span>
            <span className={cn("tag", statusClass)}>{displayRequest.status}</span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground leading-tight mb-4 text-balance">
            {displayRequest.title}
          </h1>
          <p className="text-primary-foreground/80 text-base md:text-lg max-w-3xl">
            {displayRequest.description}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            {/* AI Summary */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <p className="text-sm font-medium tracking-wider uppercase text-primary mb-4">AI SUMMARY</p>
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground font-bold">H</span>
                </div>
                <span className="font-medium text-foreground">HelpHub AI</span>
              </div>
              <p className="text-muted-foreground mb-4">
                {displayRequest.ai_summary || `${displayRequest.category} request. Best suited for members with relevant expertise.`}
              </p>
              {displayRequest.tags && displayRequest.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {displayRequest.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-muted text-muted-foreground border border-border"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <p className="text-sm font-medium tracking-wider uppercase text-primary mb-4">ACTIONS</p>
              <RequestActions
                requestId={displayRequest.id}
                userId={user?.id}
                ownerId={displayRequest.profiles?.id}
                status={displayRequest.status}
                isHelper={displayRequest.request_helpers?.some(h => h.helper_id === user?.id)}
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Requester */}
            {displayRequest.profiles && (
              <div className="bg-card rounded-2xl p-6 border border-border">
                <p className="text-sm font-medium tracking-wider uppercase text-primary mb-4">REQUESTER</p>
                <UserCard user={displayRequest.profiles} />
              </div>
            )}

            {/* Helpers */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">HELPERS</p>
              <h3 className="text-xl font-bold text-foreground mb-4">People ready to support</h3>
              
              {displayRequest.request_helpers && displayRequest.request_helpers.length > 0 ? (
                <div className="space-y-3">
                  {displayRequest.request_helpers.map((helper) => (
                    helper.profiles && (
                      <UserCard key={helper.id} user={helper.profiles} variant="compact" />
                    )
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No helpers yet. Be the first to offer support!</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
