"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface RequestActionsProps {
  requestId: string
  userId?: string
  ownerId?: string
  status: string
  isHelper?: boolean
}

export function RequestActions({ requestId, userId, ownerId, status, isHelper }: RequestActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const isOwner = userId === ownerId

  const handleOfferHelp = async () => {
    if (!userId) {
      router.push("/auth")
      return
    }

    setIsLoading(true)
    const supabase = createClient()

    try {
      await supabase.from("request_helpers").insert({
        request_id: requestId,
        helper_id: userId,
      })

      // Create notification for request owner
      if (ownerId) {
        await supabase.from("notifications").insert({
          user_id: ownerId,
          type: "Match",
          title: "Someone offered help on your request",
          message: "A new helper is interested in supporting your request.",
          link: `/request/${requestId}`,
        })
      }

      router.refresh()
    } catch (error) {
      console.error("Error offering help:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleMarkSolved = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      await supabase
        .from("requests")
        .update({ status: "Solved" })
        .eq("id", requestId)

      // Create notification
      if (userId) {
        await supabase.from("notifications").insert({
          user_id: userId,
          type: "Status",
          title: "Request marked as solved",
          message: "Your request has been marked as solved.",
          link: `/request/${requestId}`,
        })
      }

      router.refresh()
    } catch (error) {
      console.error("Error marking as solved:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-wrap gap-4">
      {!isOwner && !isHelper && status !== "Solved" && (
        <button
          onClick={handleOfferHelp}
          disabled={isLoading}
          className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isLoading ? "Loading..." : "I can help"}
        </button>
      )}

      {isHelper && (
        <span className="px-6 py-3 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">
          You offered to help
        </span>
      )}

      {isOwner && status !== "Solved" && (
        <button
          onClick={handleMarkSolved}
          disabled={isLoading}
          className="px-6 py-3 rounded-full border border-border font-medium hover:bg-muted transition-colors disabled:opacity-50"
        >
          {isLoading ? "Loading..." : "Mark as solved"}
        </button>
      )}

      {status === "Solved" && (
        <span className="px-6 py-3 rounded-full bg-emerald-100 text-emerald-700 font-medium border border-emerald-200">
          This request has been solved
        </span>
      )}
    </div>
  )
}
