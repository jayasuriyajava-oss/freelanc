// ============================================================
// Knowledge Types — Domain model for knowledge base
// ============================================================

export type KnowledgeItemType = 'note' | 'link' | 'article' | 'resource'

export interface KnowledgeItem {
  id: string
  title: string
  content: string
  url?: string
  type: KnowledgeItemType
  tags: string[]
  isFavorited: boolean
  createdAt: string
  updatedAt: string
}

export type CreateKnowledgeItemInput = Omit<KnowledgeItem, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateKnowledgeItemInput = Partial<CreateKnowledgeItemInput>

export const KNOWLEDGE_TYPE_ICON: Record<KnowledgeItemType, string> = {
  note:     '📝',
  link:     '🔗',
  article:  '📰',
  resource: '📦',
}
