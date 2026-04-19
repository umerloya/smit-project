import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { RequestCard } from "@/components/request-card"

async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  console.log("Fetched user:", user)
  
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    // If profile doesn't exist, create it
    if (!profile) {
      const { data: newProfile } = await supabase
        .from("profiles")
        .insert({
          id: user.id,
          name: user.user_metadata?.name || user.email?.split("@")[0] || "User",
          email: user.email,
          role: user.user_metadata?.role || "Both",
        })
        .select()
        .single()
      
      return newProfile
    }

    return profile
  }
  return null
}

async function getUserRequests(userId: string) {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (name, location),
      request_helpers (id)
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  return data?.map(r => ({
    ...r,
    helpers_count: r.request_helpers?.length || 0,
  })) || []
}

async function getHelpingRequests(userId: string) {
  const supabase = await createClient()
  
  const { data: helpers } = await supabase
    .from("request_helpers")
    .select("request_id")
    .eq("helper_id", userId)

  if (!helpers || helpers.length === 0) return []

  const requestIds = helpers.map(h => h.request_id)

  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (name, location),
      request_helpers (id)
    `)
    .in("id", requestIds)
    .order("created_at", { ascending: false })

  return data?.map(r => ({
    ...r,
    helpers_count: r.request_helpers?.length || 0,
  })) || []
}

async function getStats(userId: string) {
  const supabase = await createClient()

  const [requestsResult, helpingResult, solvedResult] = await Promise.all([
    supabase.from("requests").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("request_helpers").select("id", { count: "exact", head: true }).eq("helper_id", userId),
    supabase.from("requests").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "Solved"),
  ])

  return {
    myRequests: requestsResult.count || 0,
    helping: helpingResult.count || 0,
    solved: solvedResult.count || 0,
  }
}

export default async function DashboardPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth")
  }

  const [myRequests, helpingRequests, stats] = await Promise.all([
    getUserRequests(user.id),
    getHelpingRequests(user.id),
    getStats(user.id),
  ])

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="DASHBOARD"
          title={`Welcome back, ${user.name.split(" ")[0]}`}
          description="Track your requests, see who you're helping, and monitor your community impact."
        />
        
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mt-8">
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-1">MY REQUESTS</p>
            <p className="text-3xl font-bold text-foreground">{stats.myRequests}</p>
          </div>
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-amber-600 mb-1">HELPING</p>
            <p className="text-3xl font-bold text-foreground">{stats.helping}</p>
          </div>
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-emerald-600 mb-1">SOLVED</p>
            <p className="text-3xl font-bold text-foreground">{stats.solved}</p>
          </div>
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-1">TRUST SCORE</p>
            <p className="text-3xl font-bold text-foreground">{user.trust_score}%</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4 mt-8">
          <Link
            href="/create-request"
            className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
          >
            Create new request
          </Link>
          <Link
            href="/explore"
            className="px-6 py-3 rounded-full border border-border font-medium hover:bg-muted transition-colors"
          >
            Browse community feed
          </Link>
        </div>

        {/* My Requests */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-foreground mb-4">My Requests</h2>
          {myRequests.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {myRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-2xl p-8 border border-border text-center">
              <p className="text-muted-foreground mb-4">You haven&apos;t created any requests yet.</p>
              <Link
                href="/create-request"
                className="inline-block px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                Create your first request
              </Link>
            </div>
          )}
        </section>

        {/* Helping */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-foreground mb-4">Requests I&apos;m Helping With</h2>
          {helpingRequests.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {helpingRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-2xl p-8 border border-border text-center">
              <p className="text-muted-foreground mb-4">You haven&apos;t offered to help on any requests yet.</p>
              <Link
                href="/explore"
                className="inline-block px-6 py-3 rounded-full border border-border font-medium hover:bg-muted transition-colors"
              >
                Find requests to help with
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
