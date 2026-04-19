export interface Profile {
  id: string
  name: string
  email: string | null
  location: string
  role: 'Need Help' | 'Can Help' | 'Both'
  skills: string[]
  interests: string[]
  trust_score: number
  contributions: number
  badges: string[]
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface HelpRequest {
  id: string
  user_id: string
  title: string
  description: string
  category: string
  urgency: 'Low' | 'Medium' | 'High'
  status: 'Open' | 'In Progress' | 'Solved'
  tags: string[]
  ai_summary: string | null
  location: string
  created_at: string
  updated_at: string
  // Joined data
  profiles?: Profile
  request_helpers?: RequestHelper[]
  helpers_count?: number
}

export interface RequestHelper {
  id: string
  request_id: string
  helper_id: string
  status: 'Interested' | 'Helping' | 'Completed'
  created_at: string
  // Joined data
  profiles?: Profile
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  request_id: string | null
  read: boolean
  created_at: string
  // Joined data
  sender?: Profile
  receiver?: Profile
}

export interface Notification {
  id: string
  user_id: string
  type: 'Status' | 'Match' | 'Request' | 'Reputation' | 'Insight'
  title: string
  message: string | null
  read: boolean
  link: string | null
  created_at: string
}

export const CATEGORIES = [
  'Web Development',
  'Design',
  'Career',
  'Data Analysis',
  'Mobile Development',
  'DevOps',
  'Machine Learning',
  'Community',
  'Other'
] as const

export const URGENCY_LEVELS = ['Low', 'Medium', 'High'] as const

export const STATUS_OPTIONS = ['Open', 'In Progress', 'Solved'] as const
