"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { CATEGORIES, URGENCY_LEVELS } from "@/lib/types"
import { detectCategory, detectUrgency, suggestTags, generateAISummary, generateRewriteSuggestion } from "@/lib/ai-utils"

interface CreateRequestFormProps {
  userId: string
}

export function CreateRequestForm({ userId }: CreateRequestFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    tags: "",
    category: "",
    urgency: "Medium" as "Low" | "Medium" | "High",
  })

  // AI suggestions state
  const [aiSuggestions, setAiSuggestions] = useState({
    category: "",
    urgency: "" as "" | "Low" | "Medium" | "High",
    tags: [] as string[],
    rewriteSuggestion: "",
  })

  // Generate AI suggestions when title or description changes
  useEffect(() => {
    const text = `${formData.title} ${formData.description}`
    
    if (text.trim().length > 10) {
      const suggestedCategory = detectCategory(text)
      const suggestedUrgency = detectUrgency(text)
      const suggestedTags = suggestTags(text)
      const rewriteSuggestion = generateRewriteSuggestion(formData.description)

      setAiSuggestions({
        category: suggestedCategory,
        urgency: suggestedUrgency,
        tags: suggestedTags,
        rewriteSuggestion,
      })
    } else {
      setAiSuggestions({
        category: "",
        urgency: "",
        tags: [],
        rewriteSuggestion: "Start describing the challenge to generate a stronger version.",
      })
    }
  }, [formData.title, formData.description])

  const applyAISuggestions = () => {
    setFormData({
      ...formData,
      category: aiSuggestions.category || formData.category,
      urgency: aiSuggestions.urgency || formData.urgency,
      tags: aiSuggestions.tags.join(", ") || formData.tags,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      const tagsArray = formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)

      const aiSummary = generateAISummary(
        formData.title,
        formData.description,
        formData.category,
        formData.urgency
      )

      const { error: insertError } = await supabase.from("requests").insert({
        user_id: userId,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        urgency: formData.urgency,
        tags: tagsArray,
        ai_summary: aiSummary,
      })

      if (insertError) throw insertError

      router.push("/explore")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create request")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-8">
      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 border border-border">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Need review on my JavaScript quiz app before submission"
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain the challenge, your current progress, deadline, and what kind of help would be useful."
              rows={5}
              className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Tags</label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="JavaScript, Debugging, Review"
                className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                required
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Urgency</label>
            <select
              value={formData.urgency}
              onChange={(e) => setFormData({ ...formData, urgency: e.target.value as typeof formData.urgency })}
              className="w-full md:w-1/2 px-4 py-3 rounded-xl border border-border bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              {URGENCY_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-4">
            <button
              type="button"
              onClick={applyAISuggestions}
              className="px-6 py-3 rounded-full border border-border font-medium hover:bg-muted transition-colors"
            >
              Apply AI suggestions
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? "Publishing..." : "Publish request"}
            </button>
          </div>
        </div>
      </form>

      {/* AI Assistant Panel */}
      <div className="bg-card rounded-2xl p-8 border border-border h-fit">
        <p className="text-sm font-medium tracking-wider uppercase text-primary mb-2">AI ASSISTANT</p>
        <h2 className="text-2xl font-bold text-foreground mb-6">Smart request guidance</h2>

        <div className="space-y-4">
          <div className="flex justify-between items-center py-3 border-b border-border">
            <span className="text-muted-foreground">Suggested category</span>
            <span className="font-medium text-foreground">
              {aiSuggestions.category || "Community"}
            </span>
          </div>

          <div className="flex justify-between items-center py-3 border-b border-border">
            <span className="text-muted-foreground">Detected urgency</span>
            <span className="font-medium text-foreground">
              {aiSuggestions.urgency || "Low"}
            </span>
          </div>

          <div className="flex justify-between items-start py-3 border-b border-border">
            <span className="text-muted-foreground">Suggested tags</span>
            <span className="font-medium text-foreground text-right max-w-[180px]">
              {aiSuggestions.tags.length > 0 
                ? aiSuggestions.tags.join(", ")
                : "Add more detail for smarter tags"}
            </span>
          </div>

          <div className="py-3">
            <span className="text-muted-foreground block mb-2">Rewrite suggestion</span>
            <span className="font-medium text-foreground">
              {aiSuggestions.rewriteSuggestion}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
