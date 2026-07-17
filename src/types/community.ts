// ─── Community Types ──────────────────────────────────────────────────────────

export type PostCategory =
  | 'programming'
  | 'ai'
  | 'jobs'
  | 'internships'
  | 'projects'
  | 'college'
  | 'career'
  | 'freelancing'
  | 'startups'
  | 'general'

export const POST_CATEGORIES: { value: PostCategory; label: string; emoji: string }[] = [
  { value: 'programming', label: 'Programming',  emoji: '💻' },
  { value: 'ai',          label: 'AI & ML',       emoji: '🤖' },
  { value: 'jobs',        label: 'Jobs',           emoji: '💼' },
  { value: 'internships', label: 'Internships',    emoji: '🎓' },
  { value: 'projects',    label: 'Projects',       emoji: '🚀' },
  { value: 'college',     label: 'College',        emoji: '🏛️' },
  { value: 'career',      label: 'Career',         emoji: '📈' },
  { value: 'freelancing', label: 'Freelancing',    emoji: '🧑‍💻' },
  { value: 'startups',    label: 'Startups',       emoji: '⚡' },
  { value: 'general',     label: 'General',        emoji: '💬' },
]

export interface PostAuthor {
  id: string
  name: string
  username: string | null
  avatarUrl: string | null
  headline: string | null
  role: string
  level: number
}

export interface Post {
  id: string
  title: string | null
  content: string
  imageUrl: string | null
  category: PostCategory
  tags: string[]
  isEdited: boolean
  isPinned: boolean
  viewCount: number
  authorId: string
  author: PostAuthor
  _count: {
    likes: number
    comments: number
    bookmarks: number
  }
  isLiked: boolean
  isBookmarked: boolean
  createdAt: string
  updatedAt: string
}

export interface PostComment {
  id: string
  content: string
  isEdited: boolean
  authorId: string
  author: PostAuthor
  postId: string
  parentId: string | null
  replies: PostComment[]
  _count: {
    likes: number
    replies: number
  }
  isLiked: boolean
  createdAt: string
  updatedAt: string
}

export interface CreatePostInput {
  title?: string
  content: string
  imageUrl?: string
  category: PostCategory
  tags: string[]
}

export type FeedTab = 'trending' | 'latest' | 'following' | 'recommended' | 'saved' | 'mine'

export interface FeedResponse {
  posts: Post[]
  nextCursor: string | null
  total: number
}
