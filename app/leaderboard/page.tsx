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

async function getTopHelpers() {
  const supabase = await createClient()
  
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .order("trust_score", { ascending: false })
    .order("contributions", { ascending: false })
    .limit(10)

  return data || []
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(index: number): string {
  const colors = [
    "bg-primary",
    "bg-amber-500",
    "bg-rose-500",
    "bg-violet-500",
    "bg-emerald-500",
    "bg-blue-500",
  ]
  return colors[index % colors.length]
}

export default async function LeaderboardPage() {
  const [user, topHelpers] = await Promise.all([
    getUser(),
    getTopHelpers(),
  ])

  // Sample helpers when database is empty
  const sampleHelpers = [
    {
      id: "helper-1",
      name: "Ayesha Khan",
      skills: ["Figma", "UI/UX", "HTML/CSS"],
      trust_score: 100,
      contributions: 35,
      badges: ["Design Ally", "Fast Responder", "Top Mentor"],
    },
    {
      id: "helper-2",
      name: "Hassan Ali",
      skills: ["JavaScript", "React", "Git/GitHub"],
      trust_score: 88,
      contributions: 24,
      badges: ["Code Rescuer", "Bug Hunter"],
    },
    {
      id: "helper-3",
      name: "Sara Noor",
      skills: ["Python", "Data Analysis"],
      trust_score: 74,
      contributions: 11,
      badges: ["Community Voice"],
    },
  ]

  const displayHelpers = topHelpers.length > 0 ? topHelpers : sampleHelpers

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="LEADERBOARD"
          title="Recognize the people who keep the community moving."
          description="Trust score, contribution count, and badges create visible momentum for reliable helpers."
        />
        
        <div className="grid lg:grid-cols-2 gap-8 mt-8">
          {/* Rankings */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">TOP HELPERS</p>
            <h2 className="text-2xl font-bold text-foreground mb-6">Rankings</h2>

            <div className="space-y-4">
              {displayHelpers.map((helper, index) => (
                <div
                  key={helper.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-border"
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-white font-medium text-sm",
                      getAvatarColor(index)
                    )}
                  >
                    {getInitials(helper.name)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      #{index + 1} {helper.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {helper.skills?.slice(0, 3).join(", ") || "No skills listed"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">{helper.trust_score}%</p>
                    <p className="text-sm text-muted-foreground">
                      {helper.contributions} contributions
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Badge System */}
          <div className="bg-card rounded-2xl p-6 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">BADGE SYSTEM</p>
            <h2 className="text-2xl font-bold text-foreground mb-6">Trust and achievement</h2>

            <div className="space-y-6">
              {displayHelpers.slice(0, 3).map((helper, index) => (
                <div key={helper.id} className="p-4 rounded-xl border border-border">
                  <h3 className="font-semibold text-foreground mb-1">{helper.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {helper.badges?.join(" • ") || "No badges yet"}
                  </p>
                  
                  {/* Progress bars */}
                  <div className="space-y-2">
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${helper.trust_score}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(helper.contributions * 3, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
