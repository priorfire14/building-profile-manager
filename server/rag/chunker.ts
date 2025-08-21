export interface TextChunk {
  content: string;
  startIndex: number;
  endIndex: number;
  tokens: number;
}

export interface DocumentChunk {
  id: string;
  content: string;
  filename: string;
  pageRange: string;
  chunkIndex: number;
  embedding?: number[];
}

export function chunkText(
  text: string, 
  maxTokens: number = 1000, 
  overlapTokens: number = 200
): TextChunk[] {
  const chunks: TextChunk[] = [];
  
  // Simple word-based tokenization (rough approximation)
  const words = text.split(/\s+/);
  const wordsPerToken = 0.75; // Rough approximation: ~0.75 words per token
  const maxWords = Math.floor(maxTokens * wordsPerToken);
  const overlapWords = Math.floor(overlapTokens * wordsPerToken);
  
  let startIndex = 0;
  let chunkIndex = 0;
  
  while (startIndex < words.length) {
    const endIndex = Math.min(startIndex + maxWords, words.length);
    const chunkWords = words.slice(startIndex, endIndex);
    const content = chunkWords.join(' ');
    
    chunks.push({
      content,
      startIndex,
      endIndex,
      tokens: Math.ceil(chunkWords.length / wordsPerToken)
    });
    
    // Move to next chunk with overlap
    startIndex = endIndex - overlapWords;
    chunkIndex++;
    
    // Prevent infinite loop
    if (startIndex >= endIndex) {
      break;
    }
  }
  
  return chunks;
}

export function chunkDocumentByPages(
  text: string,
  pages: Array<{ pageNumber: number; content: string }>,
  filename: string,
  maxTokens: number = 1000
): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let globalChunkIndex = 0;
  
  for (const page of pages) {
    const pageChunks = chunkText(page.content, maxTokens);
    
    for (let i = 0; i < pageChunks.length; i++) {
      const chunk = pageChunks[i];
      chunks.push({
        id: `${filename}_page${page.pageNumber}_chunk${i}`,
        content: chunk.content,
        filename,
        pageRange: `Page ${page.pageNumber}`,
        chunkIndex: globalChunkIndex++
      });
    }
  }
  
  return chunks;
}

export function chunkDocumentBySheets(
  sheets: Array<{ sheetName: string; content: string }>,
  filename: string,
  maxTokens: number = 1000
): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let globalChunkIndex = 0;
  
  for (const sheet of sheets) {
    const sheetChunks = chunkText(sheet.content, maxTokens);
    
    for (let i = 0; i < sheetChunks.length; i++) {
      const chunk = sheetChunks[i];
      chunks.push({
        id: `${filename}_sheet${sheet.sheetName}_chunk${i}`,
        content: chunk.content,
        filename,
        pageRange: `Sheet: ${sheet.sheetName}`,
        chunkIndex: globalChunkIndex++
      });
    }
  }
  
  return chunks;
}

export function chunkDocument(
  parsedContent: { text: string; pages?: any[]; sheets?: any[] },
  filename: string,
  maxTokens: number = 1000
): DocumentChunk[] {
  if (parsedContent.pages && parsedContent.pages.length > 0) {
    return chunkDocumentByPages(parsedContent.text, parsedContent.pages, filename, maxTokens);
  } else if (parsedContent.sheets && parsedContent.sheets.length > 0) {
    return chunkDocumentBySheets(parsedContent.sheets, filename, maxTokens);
  } else {
    // Fallback: chunk the full text
    const textChunks = chunkText(parsedContent.text, maxTokens);
    return textChunks.map((chunk, index) => ({
      id: `${filename}_chunk${index}`,
      content: chunk.content,
      filename,
      pageRange: `Chunk ${index + 1}`,
      chunkIndex: index
    }));
  }
}

export function estimateTokenCount(text: string): number {
  // Simple approximation: ~0.75 words per token
  return Math.ceil(text.split(/\s+/).length / 0.75);
}