import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { ExploreFeed } from "./explore-feed"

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

async function getRequests() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("requests")
    .select(`
      *,
      profiles:user_id (name, location),
      request_helpers (id)
    `)
    .order("created_at", { ascending: false })

  return data?.map(r => ({
    ...r,
    helpers_count: r.request_helpers?.length || 0,
  })) || []
}

export default async function ExplorePage() {
  const [user, requests] = await Promise.all([
    getUser(),
    getRequests(),
  ])

  // Sample requests to show when database is empty
  const sampleRequests = [
    {
      id: "sample-1",
      user_id: "sample",
      title: "Need help",
      description: "helpn needed",
      category: "Web Development",
      urgency: "High" as const,
      status: "Solved" as const,
      tags: [],
      ai_summary: null,
      location: "Karachi",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: { name: "Ayesha Khan", location: "Karachi" },
      helpers_count: 1,
    },
    {
      id: "sample-2",
      user_id: "sample",
      title: "Need help making my portfolio responsive before demo day",
      description: "My HTML/CSS portfolio breaks on tablets and I need layout guidance before tomorrow evening.",
      category: "Web Development",
      urgency: "High" as const,
      status: "Solved" as const,
      tags: ["HTML/CSS", "Responsive", "Portfolio"],
      ai_summary: null,
      location: "Karachi",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: { name: "Sara Noor", location: "Karachi" },
      helpers_count: 1,
    },
    {
      id: "sample-3",
      user_id: "sample",
      title: "Looking for Figma feedback on a volunteer event poster",
      description: "I have a draft poster for a campus community event and want sharper hierarchy, spacing, and CTA copy.",
      category: "Design",
      urgency: "Medium" as const,
      status: "Open" as const,
      tags: ["Figma", "Poster", "Design Review"],
      ai_summary: null,
      location: "Lahore",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: { name: "Ayesha Khan", location: "Lahore" },
      helpers_count: 1,
    },
    {
      id: "sample-4",
      user_id: "sample",
      title: "Need mock interview support for internship applications",
      description: "Applying to frontend internships and need someone to practice behavioral and technical interview questions with me.",
      category: "Career",
      urgency: "Low" as const,
      status: "Solved" as const,
      tags: ["Interview Prep", "Career", "Frontend"],
      ai_summary: null,
      location: "Remote",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      profiles: { name: "Sara Noor", location: "Remote" },
      helpers_count: 2,
    },
  ]

  const displayRequests = requests.length > 0 ? requests : sampleRequests

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="EXPLORE / FEED"
          title="Browse help requests with filterable community context."
          description="Filter by category, urgency, skills, and location to surface the best matches."
        />
        
        <div className="mt-8">
          <ExploreFeed initialRequests={displayRequests} />
        </div>
      </main>
    </div>
  )
}
