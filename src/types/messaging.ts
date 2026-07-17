// ─── Messaging Types ──────────────────────────────────────────────────────────

export interface ChatParticipant {
  id: string
  name: string
  username: string | null
  avatarUrl: string | null
  headline: string | null
}

export interface ChatMessage {
  id: string
  content: string
  fileUrl: string | null
  fileType: string | null
  isRead: boolean
  senderId: string
  sender: ChatParticipant
  conversationId: string
  createdAt: string
}

export interface ChatConversation {
  id: string
  participants: ChatParticipant[]
  lastMessage: ChatMessage | null
  lastMessageAt: string | null
  unreadCount: number
  createdAt: string
}

export interface SendMessageInput {
  conversationId: string
  content: string
  fileUrl?: string
  fileType?: string
}
