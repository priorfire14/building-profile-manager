import Database from 'better-sqlite3';
import * as path from 'path';
import { DocumentChunk } from '../rag/chunker';

const dbPath = path.join(process.cwd(), 'vector_store.db');
const db = new Database(dbPath);

// Initialize the vector store table
db.exec(`
  CREATE TABLE IF NOT EXISTS embeddings (
    id TEXT PRIMARY KEY,
    namespace TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding TEXT, -- JSON stringified array
    filename TEXT NOT NULL,
    page_range TEXT NOT NULL,
    preview TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(namespace, id)
  )
`);

// Create index for faster queries
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_namespace ON embeddings(namespace);
`);

export interface StoredEmbedding {
  id: string;
  namespace: string;
  content: string;
  embedding: number[] | null;
  filename: string;
  pageRange: string;
  preview: string;
  createdAt: string;
}

export function clearNamespace(namespace: string): void {
  const stmt = db.prepare('DELETE FROM embeddings WHERE namespace = ?');
  stmt.run(namespace);
}

export function upsertEmbedding(
  namespace: string,
  chunk: DocumentChunk,
  embedding: number[] | null = null
): void {
  const preview = chunk.content.length > 200 ? 
    chunk.content.substring(0, 200) + '...' : 
    chunk.content;
  
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO embeddings 
    (id, namespace, content, embedding, filename, page_range, preview)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    chunk.id,
    namespace,
    chunk.content,
    embedding ? JSON.stringify(embedding) : null,
    chunk.filename,
    chunk.pageRange,
    preview
  );
}

export function getEmbeddingsByNamespace(namespace: string): StoredEmbedding[] {
  const stmt = db.prepare(`
    SELECT id, namespace, content, embedding, filename, page_range as pageRange, preview, created_at as createdAt
    FROM embeddings 
    WHERE namespace = ?
    ORDER BY created_at DESC
  `);
  
  const rows = stmt.all(namespace) as any[];
  
  return rows.map(row => ({
    ...row,
    embedding: row.embedding ? JSON.parse(row.embedding) : null
  }));
}

export function queryEmbeddings(
  namespace: string,
  queryEmbedding: number[],
  topK: number = 8
): Array<StoredEmbedding & { similarity: number }> {
  const embeddings = getEmbeddingsByNamespace(namespace);
  
  if (embeddings.length === 0) {
    return [];
  }
  
  // Calculate cosine similarity
  const similarities = embeddings.map(emb => {
    if (!emb.embedding) {
      return { ...emb, similarity: 0 };
    }
    
    const similarity = cosineSimilarity(queryEmbedding, emb.embedding);
    return { ...emb, similarity };
  });
  
  // Sort by similarity and return top K
  return similarities
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
}

export function queryByKeywords(
  namespace: string,
  keywords: string[],
  topK: number = 8
): StoredEmbedding[] {
  if (keywords.length === 0) {
    return getEmbeddingsByNamespace(namespace).slice(0, topK);
  }
  
  const embeddings = getEmbeddingsByNamespace(namespace);
  
  // Simple keyword-based scoring
  const scored = embeddings.map(emb => {
    const content = emb.content.toLowerCase();
    let score = 0;
    
    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      if (content.includes(keywordLower)) {
        score += 1;
        // Bonus for exact word matches
        const wordRegex = new RegExp(`\\b${keywordLower}\\b`, 'gi');
        const matches = content.match(wordRegex);
        if (matches) {
          score += matches.length * 0.5;
        }
      }
    }
    
    return { ...emb, score };
  });
  
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    return 0;
  }
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function getNamespaceStats(namespace: string): {
  documentCount: number;
  chunkCount: number;
  latestUpdate: string | null;
} {
  const stmt = db.prepare(`
    SELECT 
      COUNT(DISTINCT filename) as documentCount,
      COUNT(*) as chunkCount,
      MAX(created_at) as latestUpdate
    FROM embeddings 
    WHERE namespace = ?
  `);
  
  return stmt.get(namespace) as any;
}

// Cleanup function
export function cleanup(): void {
  db.close();
}

// Handle process cleanup
process.on('exit', cleanup);
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);