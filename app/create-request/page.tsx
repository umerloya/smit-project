import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { CreateRequestForm } from "./create-request-form"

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

export default async function CreateRequestPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 py-8">
        <PageHeader
          label="CREATE REQUEST"
          title="Turn a rough problem into a clear help request."
          description="Use built-in AI suggestions for category, urgency, tags, and a stronger description rewrite."
        />
        
        <div className="mt-8">
          <CreateRequestForm userId={user.id} />
        </div>
      </main>
    </div>
  )
}
