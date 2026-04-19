"use client"

import { useState, useMemo } from "react"
import { RequestCard } from "@/components/request-card"
import { CATEGORIES, URGENCY_LEVELS, STATUS_OPTIONS } from "@/lib/types"
import type { HelpRequest } from "@/lib/types"

interface ExploreFeedProps {
  initialRequests: (HelpRequest & { profiles?: { name: string; location: string }; helpers_count: number })[]
}

export function ExploreFeed({ initialRequests }: ExploreFeedProps) {
  const [filters, setFilters] = useState({
    category: "",
    urgency: "",
    skills: "",
    location: "",
  })

  const filteredRequests = useMemo(() => {
    return initialRequests.filter((request) => {
      if (filters.category && request.category !== filters.category) return false
      if (filters.urgency && request.urgency !== filters.urgency) return false
      if (filters.location && !request.location.toLowerCase().includes(filters.location.toLowerCase())) return false
      if (filters.skills) {
        const skillsArray = filters.skills.toLowerCase().split(",").map(s => s.trim())
        const requestTags = request.tags.map(t => t.toLowerCase())
        const requestCategory = request.category.toLowerCase()
        const hasMatch = skillsArray.some(skill => 
          requestTags.some(tag => tag.includes(skill)) || requestCategory.includes(skill)
        )
        if (!hasMatch) return false
      }
      return true
    })
  }, [initialRequests, filters])

  return (
    <div className="grid lg:grid-cols-[320px_1fr] gap-8">
      {/* Filters Sidebar */}
      <div className="bg-card rounded-2xl p-6 border border-border h-fit">
        <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">FILTERS</p>
        <h2 className="text-2xl font-bold text-foreground mb-6">Refine the feed</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Urgency</label>
            <select
              value={filters.urgency}
              onChange={(e) => setFilters({ ...filters, urgency: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All urgency levels</option>
              {URGENCY_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Skills</label>
            <input
              type="text"
              value={filters.skills}
              onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
              placeholder="React, Figma, Git/GitHub"
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Location</label>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              placeholder="Karachi, Lahore, Remote"
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {(filters.category || filters.urgency || filters.skills || filters.location) && (
            <button
              onClick={() => setFilters({ category: "", urgency: "", skills: "", location: "" })}
              className="w-full py-2 text-sm text-primary hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Request Cards */}
      <div className="space-y-6">
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))
        ) : (
          <div className="bg-card rounded-2xl p-8 border border-border text-center">
            <p className="text-muted-foreground">No requests match your filters. Try adjusting your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
