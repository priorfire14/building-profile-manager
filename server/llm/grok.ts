import OpenAI from "openai";

const grok = new OpenAI({
  baseURL: "https://api.x.ai/v1",
  apiKey: process.env.XAI_API_KEY,
});

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
}

export interface Citation {
  filename: string;
  pageRange: string;
  preview: string;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    // Note: xAI may not have embedding endpoints yet, using text similarity for now
    // This is a simplified approach - in production you'd use proper embeddings
    const response = await grok.embeddings.create({
      model: "text-embedding-ada-002", // Fallback model
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.log("Embedding API not available, using text-based similarity");
    // Simple text-based similarity as fallback
    return generateSimpleEmbedding(text);
  }
}

function generateSimpleEmbedding(text: string): number[] {
  // Simple hash-based embedding for fallback
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0);
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    for (let j = 0; j < word.length; j++) {
      const charCode = word.charCodeAt(j);
      embedding[charCode % 384] += 1;
    }
  }
  
  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
}

export async function chatWithGrok(
  messages: ChatMessage[],
  buildingName: string,
  context: string[]
): Promise<string> {
  const systemPrompt = `You are an AI assistant specializing in building management and HVAC systems for ${buildingName}. You have access to comprehensive building data including:
- Building specifications and characteristics
- HVAC equipment details (AHUs, pumps, cooling/heating systems, zone controls)
- Energy usage and operational data  
- Maintenance records and schedules
- Uploaded documents and reports

INSTRUCTIONS:
- Answer questions using the provided building data and documentation
- Be specific and detailed when describing equipment or systems
- Include relevant technical specifications when available
- If certain information is not available, clearly state what is missing
- Focus on actionable insights for building management and energy efficiency
- When discussing equipment, reference specific units by their IDs when available

AVAILABLE DATA FOR ${buildingName}:
${context.join('\n\n')}`;

  const response = await grok.chat.completions.create({
    model: "grok-2-1212",
    messages: [
      { role: "system", content: systemPrompt },
      ...messages
    ],
    max_tokens: 1000,
    temperature: 0.1,
  });

  return response.choices[0].message.content || "I couldn't generate a response.";
}

export async function extractCitations(
  answer: string,
  chunks: Array<{ filename: string; pageRange: string; content: string }>
): Promise<Citation[]> {
  const citations: Citation[] = [];
  
  for (const chunk of chunks) {
    // Simple keyword matching to determine relevance
    const answerWords = answer.toLowerCase().split(/\s+/);
    const chunkWords = chunk.content.toLowerCase().split(/\s+/);
    
    let matches = 0;
    for (const word of answerWords) {
      if (word.length > 3 && chunkWords.includes(word)) {
        matches++;
      }
    }
    
    // If chunk seems relevant (has matching keywords)
    if (matches > 2) {
      citations.push({
        filename: chunk.filename,
        pageRange: chunk.pageRange,
        preview: chunk.content.substring(0, 150) + "..."
      });
    }
  }
  
  return citations.slice(0, 3); // Limit to top 3 citations
}