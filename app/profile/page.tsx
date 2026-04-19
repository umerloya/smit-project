import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { ProfileForm } from "./profile-form"

async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()
    return profile
  }
  return null
}

export default async function ProfilePage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="page-header mb-8">
          <p className="text-sm font-medium tracking-wider uppercase text-primary-foreground/70 mb-4">
            PROFILE
          </p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground leading-tight mb-2">
            {user.name}
          </h1>
          <p className="text-primary-foreground/80">
            {user.role} • {user.location}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Public Profile */}
          <div className="bg-card rounded-2xl p-8 border border-border">
            <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">PUBLIC PROFILE</p>
            <h2 className="text-2xl font-bold text-foreground mb-6">Skills and reputation</h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted-foreground">Trust score</span>
                <span className="font-semibold text-foreground">{user.trust_score}%</span>
              </div>

              <div className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-muted-foreground">Contributions</span>
                <span className="font-semibold text-foreground">{user.contributions}</span>
              </div>

              <div className="py-3 border-b border-border">
                <span className="text-muted-foreground block mb-2">Skills</span>
                <div className="flex flex-wrap gap-2">
                  {user.skills && user.skills.length > 0 ? (
                    user.skills.map((skill: string) => (
                      <span
                        key={skill}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-muted text-muted-foreground border border-border"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-sm">No skills added yet</span>
                  )}
                </div>
              </div>

              <div className="py-3">
                <span className="text-muted-foreground block mb-2">Badges</span>
                <div className="flex flex-wrap gap-2">
                  {user.badges && user.badges.length > 0 ? (
                    user.badges.map((badge: string) => (
                      <span
                        key={badge}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20"
                      >
                        {badge}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-sm">No badges earned yet</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Edit Profile */}
          <ProfileForm user={user} />
        </div>
      </main>
    </div>
  )
}
