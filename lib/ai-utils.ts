// Keyword-based AI utilities for HelpHub

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "Web Development": ["html", "css", "javascript", "react", "next", "node", "web", "frontend", "backend", "api", "website", "responsive", "portfolio"],
  "Design": ["figma", "ui", "ux", "design", "poster", "graphic", "visual", "layout", "typography", "color", "branding"],
  "Career": ["interview", "resume", "job", "career", "internship", "application", "mentor", "guidance", "advice", "professional"],
  "Data Analysis": ["data", "python", "analysis", "sql", "excel", "visualization", "statistics", "machine learning", "ai"],
  "Mobile Development": ["mobile", "android", "ios", "flutter", "react native", "app", "swift", "kotlin"],
  "DevOps": ["docker", "kubernetes", "ci/cd", "deployment", "aws", "cloud", "server", "linux"],
  "Community": ["volunteer", "event", "community", "help", "support", "team", "collaboration"],
}

const URGENCY_KEYWORDS = {
  High: ["urgent", "asap", "deadline", "tomorrow", "today", "immediately", "critical", "emergency", "demo day"],
  Medium: ["soon", "this week", "few days", "moderate", "normal"],
  Low: ["whenever", "no rush", "flexible", "practice", "learning", "eventually"],
}

const TAG_KEYWORDS: Record<string, string[]> = {
  "HTML/CSS": ["html", "css", "styling", "layout"],
  "JavaScript": ["javascript", "js", "typescript", "ts"],
  "React": ["react", "reactjs", "hooks", "components"],
  "Python": ["python", "django", "flask"],
  "Figma": ["figma", "prototype", "wireframe"],
  "UI/UX": ["ui", "ux", "user interface", "user experience"],
  "Responsive": ["responsive", "mobile-first", "breakpoints", "media queries"],
  "Portfolio": ["portfolio", "showcase", "personal site"],
  "Interview Prep": ["interview", "behavioral", "technical interview"],
  "Career": ["career", "job", "internship"],
  "Frontend": ["frontend", "front-end", "client-side"],
  "Backend": ["backend", "back-end", "server-side", "api"],
  "Design Review": ["review", "feedback", "critique"],
  "Poster": ["poster", "flyer", "print"],
  "Debugging": ["debug", "bug", "fix", "error"],
  "Git/GitHub": ["git", "github", "version control"],
}

export function detectCategory(text: string): string {
  const lowerText = text.toLowerCase()
  let bestMatch = "Community"
  let maxScore = 0

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.filter(keyword => lowerText.includes(keyword)).length
    if (score > maxScore) {
      maxScore = score
      bestMatch = category
    }
  }

  return bestMatch
}

export function detectUrgency(text: string): "Low" | "Medium" | "High" {
  const lowerText = text.toLowerCase()

  for (const keyword of URGENCY_KEYWORDS.High) {
    if (lowerText.includes(keyword)) return "High"
  }

  for (const keyword of URGENCY_KEYWORDS.Medium) {
    if (lowerText.includes(keyword)) return "Medium"
  }

  return "Low"
}

export function suggestTags(text: string): string[] {
  const lowerText = text.toLowerCase()
  const suggestedTags: string[] = []

  for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      suggestedTags.push(tag)
    }
  }

  return suggestedTags.slice(0, 5) // Limit to 5 tags
}

export function generateAISummary(title: string, description: string, category: string, urgency: string): string {
  const urgencyText = urgency === "High" ? "with high urgency" : urgency === "Medium" ? "with moderate priority" : "with flexible timing"
  return `${category} request ${urgencyText}. Best suited for members with relevant expertise.`
}

export function generateRewriteSuggestion(description: string): string {
  if (description.length < 50) {
    return "Start describing the challenge to generate a stronger version."
  }
  if (description.length < 100) {
    return "Add more detail for smarter tags and better helper matching."
  }
  return "Your description looks good! Consider adding specific technologies or deadlines."
}

// Match helpers based on their skills vs request tags/category
export function matchHelpers(
  helpers: Array<{ skills: string[]; trust_score: number }>,
  requestTags: string[],
  category: string
): number[] {
  return helpers
    .map((helper, index) => {
      const skillMatch = helper.skills.filter(skill => 
        requestTags.some(tag => skill.toLowerCase().includes(tag.toLowerCase())) ||
        skill.toLowerCase().includes(category.toLowerCase())
      ).length
      return { index, score: skillMatch + helper.trust_score / 100 }
    })
    .sort((a, b) => b.score - a.score)
    .map(h => h.index)
}
