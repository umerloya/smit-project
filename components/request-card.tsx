import Link from "next/link"
import { cn } from "@/lib/utils"
import type { HelpRequest } from "@/lib/types"

interface RequestCardProps {
  request: HelpRequest & { profiles?: { name: string; location: string } }
  showOpenDetails?: boolean
}

export function RequestCard({ request, showOpenDetails = true }: RequestCardProps) {
  const urgencyClass = {
    High: "tag-urgency-high",
    Medium: "tag-urgency-medium",
    Low: "tag-urgency-low",
  }[request.urgency]

  const statusClass = {
    Open: "tag-open",
    "In Progress": "tag-category",
    Solved: "tag-solved",
  }[request.status]

  return (
    <div className="bg-card rounded-2xl p-6 border border-border">
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="tag tag-category">{request.category}</span>
        <span className={cn("tag", urgencyClass)}>{request.urgency}</span>
        <span className={cn("tag", statusClass)}>{request.status}</span>
      </div>

      <h3 className="font-semibold text-lg text-foreground mb-2">{request.title}</h3>
      
      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
        {request.description}
      </p>

      {request.tags && request.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {request.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div>
          <p className="font-medium text-sm text-foreground">
            {request.profiles?.name || "Anonymous"}
          </p>
          <p className="text-xs text-muted-foreground">
            {request.profiles?.location || request.location} 
            {request.helpers_count !== undefined && ` • ${request.helpers_count} helper${request.helpers_count !== 1 ? 's' : ''} interested`}
          </p>
        </div>
        
        {showOpenDetails && (
          <Link
            href={`/request/${request.id}`}
            className="px-4 py-2 rounded-full text-sm font-medium border border-border hover:bg-muted transition-colors"
          >
            Open details
          </Link>
        )}
      </div>
    </div>
  )
}
