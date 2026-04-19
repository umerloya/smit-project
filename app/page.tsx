import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { RequestCard } from "@/components/request-card"

async function getStats() {
  const supabase = await createClient()
  
  const [profilesResult, requestsResult, solvedResult] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("requests").select("id", { count: "exact", head: true }),
    supabase.from("requests").select("id", { count: "exact", head: true }).eq("status", "Solved"),
  ])

  return {
    members: (profilesResult.count || 0) + 384,
    requests: (requestsResult.count || 0) + 72,
    solved: (solvedResult.count || 0) + 69,
  }
}

async function getFeaturedRequests() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (name, location),
      request_helpers (id)
    `)
    .order("created_at", { ascending: false })
    .limit(3)

  return data?.map(r => ({
    ...r,
    helpers_count: r.request_helpers?.length || 0,
  })) || []
}

export default async function HomePage() {
  const [stats, featuredRequests] = await Promise.all([
    getStats(),
    getFeaturedRequests(),
  ])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {/* Left - Hero Content */}
          <div className="bg-card rounded-2xl p-8 md:p-12 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-4">
              SMIT GRAND CODING NIGHT 2026
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
              Find help faster. Become help that matters.
            </h1>
            <p className="text-muted-foreground text-lg mb-8 max-w-lg">
              HelpHub AI is a community-powered support network for students, mentors, creators, and builders. Ask for help, offer help, track impact, and let AI surface smarter matches across the platform.
            </p>
            
            <div className="flex flex-wrap gap-4 mb-10">
              <Link
                href="/explore"
                className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                Open product demo
              </Link>
              <Link
                href="/create-request"
                className="px-6 py-3 rounded-full border border-border font-medium hover:bg-muted transition-colors"
              >
                Post a request
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-border">
              <div>
                <p className="text-sm font-medium tracking-wider uppercase text-primary mb-1">MEMBERS</p>
                <p className="text-3xl font-bold text-foreground">{stats.members}+</p>
                <p className="text-sm text-muted-foreground">Students, mentors, and helpers in the loop.</p>
              </div>
              <div>
                <p className="text-sm font-medium tracking-wider uppercase text-primary mb-1">REQUESTS</p>
                <p className="text-3xl font-bold text-foreground">{stats.requests}+</p>
                <p className="text-sm text-muted-foreground">Support posts shared across learning journeys.</p>
              </div>
              <div>
                <p className="text-sm font-medium tracking-wider uppercase text-primary mb-1">SOLVED</p>
                <p className="text-3xl font-bold text-foreground">{stats.solved}+</p>
                <p className="text-sm text-muted-foreground">Problems resolved through fast community action.</p>
              </div>
            </div>
          </div>

          {/* Right - Product Features */}
          <div className="page-header relative overflow-hidden">
            <div className="absolute top-4 right-4 w-24 h-24 rounded-full bg-amber-400/80"></div>
            
            <p className="text-sm font-medium tracking-wider uppercase text-primary-foreground/70 mb-4">
              LIVE PRODUCT FEEL
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground leading-tight mb-6">
              More than a form. More like an ecosystem.
            </h2>
            <p className="text-primary-foreground/80 text-base mb-8 max-w-md">
              A polished multi-page experience inspired by product platforms, with AI summaries, trust scores, contribution signals, notifications, and leaderboard momentum built directly in HTML, CSS, JavaScript, and Supabase.
            </p>

            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                <h3 className="font-semibold text-primary-foreground mb-1">AI request intelligence</h3>
                <p className="text-sm text-primary-foreground/70">
                  Auto-categorization, urgency detection, tags, rewrite suggestions, and trend snapshots.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                <h3 className="font-semibold text-primary-foreground mb-1">Community trust graph</h3>
                <p className="text-sm text-primary-foreground/70">
                  Badges, helper rankings, trust score boosts, and visible contribution history.
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur rounded-xl p-4">
                <h3 className="font-semibold text-primary-foreground">100%</h3>
                <p className="text-sm text-primary-foreground/70">
                  Top trust score currently active across the sample mentor network.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Core Flow Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">CORE FLOW</p>
              <h2 className="text-3xl font-bold text-foreground">From struggling alone to solving together</h2>
            </div>
            <Link
              href="/auth"
              className="hidden md:inline-flex px-5 py-2 rounded-full border border-border font-medium hover:bg-muted transition-colors"
            >
              Try onboarding AI
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="font-semibold text-lg text-foreground mb-3">Ask for help clearly</h3>
              <p className="text-muted-foreground">
                Create structured requests with category, urgency, AI suggestions, and tags that attract the right people.
              </p>
            </div>
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="font-semibold text-lg text-foreground mb-3">Discover the right people</h3>
              <p className="text-muted-foreground">
                Use the explore feed, helper lists, notifications, and messaging to move quickly once a match happens.
              </p>
            </div>
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="font-semibold text-lg text-foreground mb-3">Track real contribution</h3>
              <p className="text-muted-foreground">
                Trust scores, badges, solved requests, and rankings help the community recognize meaningful support.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Requests Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">FEATURED REQUESTS</p>
              <h2 className="text-3xl font-bold text-foreground">Community problems currently in motion</h2>
            </div>
            <Link
              href="/explore"
              className="hidden md:inline-flex px-5 py-2 rounded-full border border-border font-medium hover:bg-muted transition-colors"
            >
              View full feed
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {featuredRequests.length > 0 ? (
              featuredRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))
            ) : (
              // Sample requests when database is empty
              <>
                <div className="bg-card rounded-2xl p-6 border border-border">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="tag tag-category">Web Development</span>
                    <span className="tag tag-urgency-high">High</span>
                    <span className="tag tag-solved">Solved</span>
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Need help</h3>
                  <p className="text-muted-foreground text-sm mb-4">helpn needed</p>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <p className="font-medium text-sm">Ayesha Khan</p>
                      <p className="text-xs text-muted-foreground">Karachi • 1 helper interested</p>
                    </div>
                    <Link href="/explore" className="px-4 py-2 rounded-full text-sm font-medium border border-border hover:bg-muted">
                      Open details
                    </Link>
                  </div>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="tag tag-category">Web Development</span>
                    <span className="tag tag-urgency-high">High</span>
                    <span className="tag tag-solved">Solved</span>
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Need help making my portfolio responsive before demo day</h3>
                  <p className="text-muted-foreground text-sm mb-4">My HTML/CSS portfolio breaks on tablets and I need layout guidance before tomorrow evening.</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">HTML/CSS</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Responsive</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Portfolio</span>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <p className="font-medium text-sm">Sara Noor</p>
                      <p className="text-xs text-muted-foreground">Karachi • 1 helper interested</p>
                    </div>
                    <Link href="/explore" className="px-4 py-2 rounded-full text-sm font-medium border border-border hover:bg-muted">
                      Open details
                    </Link>
                  </div>
                </div>
                <div className="bg-card rounded-2xl p-6 border border-border">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="tag tag-category">Design</span>
                    <span className="tag tag-urgency-medium">Medium</span>
                    <span className="tag tag-open">Open</span>
                  </div>
                  <h3 className="font-semibold text-lg text-foreground mb-2">Looking for Figma feedback on a volunteer event poster</h3>
                  <p className="text-muted-foreground text-sm mb-4">I have a draft poster for a campus community event and want sharper hierarchy, spacing, and CTA copy.</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Figma</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Poster</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Design Review</span>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <p className="font-medium text-sm">Ayesha Khan</p>
                      <p className="text-xs text-muted-foreground">Lahore • 1 helper interested</p>
                    </div>
                    <Link href="/explore" className="px-4 py-2 rounded-full text-sm font-medium border border-border hover:bg-muted">
                      Open details
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-8 border-t border-border">
          <p className="text-sm text-muted-foreground">
            HelpHub AI is built as a premium-feel, multi-page community support product using Next.js, TypeScript, Tailwind CSS, and Supabase.
          </p>
        </footer>
      </main>
    </div>
  )
}
