import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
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

async function getInsights() {
  const supabase = await createClient()

  // Get most common category
  const { data: requests } = await supabase
    .from("requests")
    .select("category, urgency")

  const categories = requests?.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}

  const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] || "Web Development"

  // Get high urgency count
  const highUrgencyCount = requests?.filter(r => r.urgency === "High").length || 2

  // Get trusted helpers count
  const { count: helpersCount } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .gte("trust_score", 70)

  return {
    topCategory,
    highUrgencyCount,
    trustedHelpers: helpersCount || 2,
  }
}

async function getRecommendedRequests() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (name, location)
    `)
    .order("urgency", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5)

  return data || []
}

export default async function AICenterPage() {
  const [user, insights, requests] = await Promise.all([
    getUser(),
    getInsights(),
    getRecommendedRequests(),
  ])

  // Sample requests when database is empty
  const sampleRequests = [
    {
      id: "sample-1",
      title: "Need help",
      description: "Web Development request with high urgency. Best suited for members with relevant expertise.",
      category: "Web Development",
      urgency: "High",
      ai_summary: "AI summary: Web Development request with high urgency. Best suited for members with relevant expertise.",
    },
    {
      id: "sample-2",
      title: "Need help making my portfolio responsive before demo day",
      description: "Responsive layout issue with a short deadline. Best helpers are frontend mentors comfortable with CSS grids and media queries.",
      category: "Web Development",
      urgency: "High",
      ai_summary: "Responsive layout issue with a short deadline. Best helpers are frontend mentors comfortable with CSS grids and media queries.",
    },
    {
      id: "sample-3",
      title: "Looking for Figma feedback on a volunteer event poster",
      description: "A visual design critique request where feedback on hierarchy, spacing, and messaging would create the most value.",
      category: "Design",
      urgency: "Medium",
      ai_summary: "A visual design critique request where feedback on hierarchy, spacing, and messaging would create the most value.",
    },
    {
      id: "sample-4",
      title: "Need mock interview support for internship applications",
      description: "Career coaching request focused on confidence-building, behavioral answers, and entry-level frontend interviews.",
      category: "Career",
      urgency: "Low",
      ai_summary: "Career coaching request focused on confidence-building, behavioral answers, and entry-level frontend interviews.",
    },
  ]

  const displayRequests = requests.length > 0 ? requests : sampleRequests

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="AI CENTER"
          title="See what the platform intelligence is noticing."
          description="AI-like insights summarize demand trends, helper readiness, urgency signals, and request recommendations."
        />
        
        {/* Insights Stats */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">TREND PULSE</p>
            <h3 className="text-2xl font-bold text-foreground mb-2">{insights.topCategory}</h3>
            <p className="text-sm text-muted-foreground">
              Most common support area based on active community requests.
            </p>
          </div>

          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-amber-600 mb-2">URGENCY WATCH</p>
            <h3 className="text-2xl font-bold text-foreground mb-2">{insights.highUrgencyCount}</h3>
            <p className="text-sm text-muted-foreground">
              Requests currently flagged high priority by the urgency detector.
            </p>
          </div>

          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-emerald-600 mb-2">MENTOR POOL</p>
            <h3 className="text-2xl font-bold text-foreground mb-2">{insights.trustedHelpers}</h3>
            <p className="text-sm text-muted-foreground">
              Trusted helpers with strong response history and contribution signals.
            </p>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="bg-card rounded-2xl p-8 border border-border mt-8">
          <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">AI RECOMMENDATIONS</p>
          <h2 className="text-2xl font-bold text-foreground mb-6">Requests needing attention</h2>

          <div className="space-y-4">
            {displayRequests.map((request) => {
              const urgencyClass = {
                High: "tag-urgency-high",
                Medium: "tag-urgency-medium",
                Low: "tag-urgency-low",
              }[request.urgency as string] || "tag-urgency-low"

              return (
                <Link
                  key={request.id}
                  href={`/request/${request.id}`}
                  className="block p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                >
                  <h3 className="font-semibold text-foreground mb-2">{request.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {request.ai_summary || request.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span className="tag tag-category">{request.category}</span>
                    <span className={cn("tag", urgencyClass)}>{request.urgency}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
