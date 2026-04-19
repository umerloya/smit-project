import { cn } from "@/lib/utils"
import type { Profile } from "@/lib/types"

interface UserCardProps {
  user: Profile
  showTrustScore?: boolean
  variant?: "default" | "compact"
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(name: string): string {
  const colors = [
    "bg-primary",
    "bg-amber-500",
    "bg-rose-500",
    "bg-violet-500",
    "bg-emerald-500",
    "bg-blue-500",
  ]
  const index = name.length % colors.length
  return colors[index]
}

export function UserCard({ user, showTrustScore = true, variant = "default" }: UserCardProps) {
  const initials = getInitials(user.name)
  const avatarColor = getAvatarColor(user.name)

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-3 p-4 bg-card rounded-xl border border-border">
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center text-white font-medium text-sm",
            avatarColor
          )}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-foreground truncate">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {user.skills.slice(0, 3).join(", ")}
          </p>
        </div>
        {showTrustScore && (
          <div className="trust-badge">
            Trust {user.trust_score}%
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold",
            avatarColor
          )}
        >
          {initials}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-foreground">{user.name}</h3>
            {showTrustScore && (
              <div className="trust-badge">
                Trust {user.trust_score}%
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            {user.skills.slice(0, 3).join(", ")}
          </p>
          {user.badges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {user.badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
