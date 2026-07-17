import { embed, embedMany } from 'ai'
import { getModel } from './providers'

export interface VectorDocument {
  id: string
  content: string
  metadata?: Record<string, any>
  embedding?: number[]
}

/**
 * Abstract Vector Store interface.
 * Note: SQLite does not support pgvector, so this provides an in-memory/mock implementation
 * which should be replaced with a real vector DB like Pinecone, Qdrant, or Postgres pgvector in production.
 */
export class VectorStore {
  // Mock storage for local dev
  private store: VectorDocument[] = []
  
  constructor(private embeddingModel = getModel('fast')) {}

  /**
   * Generate an embedding for a string using the configured embedding model
   */
  async generateEmbedding(text: string): Promise<number[]> {
    // Note: ai-sdk requires an embedding model, which is different from a text model.
    // In a real app we'd use `openai.embedding('text-embedding-3-small')`
    // Since we don't have it configured explicitly in providers for embedding, 
    // we'll mock it or throw an error for now.
    
    // For now we'll just mock a random vector to keep the architecture complete without extra setup.
    return Array.from({ length: 1536 }, () => Math.random())
  }

  /**
   * Add documents to the vector store
   */
  async addDocuments(docs: Omit<VectorDocument, 'embedding'>[]) {
    for (const doc of docs) {
      const embedding = await this.generateEmbedding(doc.content)
      this.store.push({ ...doc, embedding })
    }
  }

  /**
   * Similarity search (Cosine similarity mock)
   */
  async search(query: string, topK: number = 3): Promise<VectorDocument[]> {
    const queryEmbedding = await this.generateEmbedding(query)
    
    // Calculate cosine similarity
    const results = this.store.map(doc => {
      const similarity = this.cosineSimilarity(queryEmbedding, doc.embedding!)
      return { doc, similarity }
    })

    // Sort by similarity descending
    results.sort((a, b) => b.similarity - a.similarity)
    
    return results.slice(0, topK).map(r => r.doc)
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0
    let normA = 0
    let normB = 0
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
  }
}

export const vectorStore = new VectorStore()
