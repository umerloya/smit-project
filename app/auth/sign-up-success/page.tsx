import Link from "next/link"
import { Navbar } from "@/components/navbar"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold text-foreground mb-4">
              Check your email
            </h1>
            
            <p className="text-muted-foreground mb-6">
              We sent you a confirmation link. Please check your email to verify your account and complete the signup process.
            </p>
            
            <Link
              href="/auth"
              className="inline-block px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
