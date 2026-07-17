# AI Memory & Context Engine Architecture

## Overview

The AI Memory & Context Engine is designed to provide LifeQuest AI's assistant with comprehensive awareness of the user's entire world, enabling personalized, context-aware responses that go beyond simple Q&A.

## Memory Layers

### Level 1: Conversation Memory
- **Scope**: Current chat session
- **Duration**: Temporary, cleared when chat ends
- **Storage**: In-memory (React state)
- **Purpose**: Maintain context within a single conversation
- **Data**: Recent messages, current topic, follow-up questions

### Level 2: Session Memory
- **Scope**: Everything since login
- **Duration**: Session (until logout/browser close)
- **Storage**: SessionStorage + IndexedDB
- **Purpose**: Remember interactions across different AI conversations in current session
- **Data**: 
  - Recent AI conversations
  - Current workspace state
  - Active tasks/goals
  - Recent community activity

### Level 3: Long-Term Memory
- **Scope**: Persistent user data
- **Duration**: Permanent
- **Storage**: Database (Prisma)
- **Purpose**: Remember user preferences, goals, and history across sessions
- **Data**:
  - User profile and preferences
  - Career goals
  - Learning progress
  - Skills and interests
  - Social relationships (mentors, collaborators)
  - Historical AI conversations
  - Project history

### Level 4: Global Knowledge
- **Scope**: Platform-wide data
- **Duration**: Real-time
- **Storage**: Database (Prisma) + Cache
- **Purpose**: Provide context about the broader community and resources
- **Data**:
  - Community posts and discussions
  - Jobs and opportunities
  - Spaces/communities
  - Courses and resources
  - Problems and solutions
  - Trending topics

## AI Pipeline

```
User Message
    │
    ▼
Intent Detection (classify request type)
    │
    ▼
Retrieve User Context (Level 3)
    │
    ▼
Retrieve Workspace State (Level 2)
    │
    ▼
Retrieve Community Context (Level 4)
    │
    ▼
Retrieve Conversation Context (Level 1)
    │
    ▼
Build Context Vector
    │
    ▼
Generate AI Response (LLM)
    │
    ▼
Update Memory (all levels)
    │
    ▼
Return Response
```

## Database Schema Extensions

### AIConversation
```prisma
model AIConversation {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title       String?
  summary     String?  // AI-generated summary
  category    String?  // e.g., 'career', 'learning', 'productivity'
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  messages    AIMessage[]
  
  @@index([userId, createdAt])
  @@map("ai_conversations")
}

model AIMessage {
  id             String          @id @default(cuid())
  conversationId String
  conversation   AIConversation  @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  role           String          // 'user' or 'assistant'
  content        String
  context        Json?           // Context used for generation
  metadata       Json?           // Intent, confidence, etc.
  createdAt      DateTime        @default(now())
  
  @@index([conversationId, createdAt])
  @@map("ai_messages")
}
```

### UserMemory
```prisma
model UserMemory {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  key         String   // e.g., 'career_goal', 'preferred_language'
  value       String
  category    String   // 'preference', 'goal', 'interest', 'relationship'
  confidence  Float    @default(1.0) // AI confidence in this memory
  source      String   // 'user_explicit', 'ai_inferred', 'behavioral'
  expiresAt   DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, key])
  @@index([userId, category])
  @@map("user_memory")
}
```

## Service Architecture

### MemoryService
```typescript
class MemoryService {
  // Level 1: Conversation
  getConversationContext(conversationId: string): ConversationContext
  
  // Level 2: Session
  getSessionContext(userId: string): SessionContext
  
  // Level 3: Long-term
  getUserMemory(userId: string, category?: string): UserMemory[]
  updateUserMemory(userId: string, key: string, value: string, category: string): void
  
  // Level 4: Global
  getCommunityContext(userId: string): CommunityContext
  searchGlobalKnowledge(query: string): KnowledgeItem[]
  
  // Context Building
  buildFullContext(userId: string, conversationId: string): AIContext
}
```

### AIContextService
```typescript
class AIContextService {
  async detectIntent(message: string): Intent
  
  async retrieveContext(userId: string, intent: Intent): Promise<AIContext>
  
  async generateResponse(message: string, context: AIContext): Promise<string>
  
  async updateMemory(conversationId: string, message: string, response: string, context: AIContext): Promise<void>
}
```

## Implementation Priority

1. **Phase 1**: Database schema + MemoryService (Level 3)
2. **Phase 2**: AIConversation + AIMessage models + Conversation Memory (Level 1)
3. **Phase 3**: Session Memory (Level 2) with IndexedDB
4. **Phase 4**: Global Knowledge retrieval (Level 4)
5. **Phase 5**: Intent Detection + AI Pipeline
6. **Phase 6**: Context-aware AI responses

## Key Features

### Smart Context Injection
- Automatically include relevant tasks, goals, and deadlines
- Reference recent community activity
- Suggest connections to mentors/collaborators
- Recommend relevant resources

### Memory Decay
- Old memories decrease in confidence over time
- Important memories (career goals) persist longer
- Behavioral memories adapt based on user actions

### Privacy Controls
- Users can view and delete their memories
- Granular memory category controls
- Session-only mode for sensitive conversations

### Cross-Session Learning
- AI remembers preferences across sessions
- Adapts to user's communication style
- Learns from user's problem-solving patterns
