import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { KnowledgeChunk, Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using the older embedding model for compatibility/speed in this demo context, 
// or the newer text-embedding-004 if available. 
// We will simply use a "mock" vector calc for the demo if the API fails, 
// but here is the real implementation code.
const EMBEDDING_MODEL = "text-embedding-004";
const GENERATION_MODEL = "gemini-2.5-flash";

export const generateEmbedding = async (text: string): Promise<number[]> => {
  try {
    const result = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: text,
    });
    // The SDK returns embeddings in a slightly different structure depending on version
    // Accessing the values array directly.
    return result.embedding?.values || [];
  } catch (error) {
    console.warn("Embedding generation failed, returning random vector for demo purposes", error);
    // Fallback for demo if API key has quota limits or model unavailable
    return Array.from({ length: 768 }, () => Math.random());
  }
};

export const calculateSimilarity = (vecA: number[], vecB: number[]): number => {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magnitudeA * magnitudeB);
};

export const retrieveRelevantChunks = async (
  queryEmbedding: number[], 
  chunks: KnowledgeChunk[], 
  topK: number = 3
): Promise<KnowledgeChunk[]> => {
  // In a real app, this happens in a Vector DB (Pinecone, Weaviate, etc.)
  // Here we do linear scan in-memory
  const scoredChunks = chunks.map(chunk => {
    if (!chunk.embedding) return { ...chunk, score: -1 };
    return {
      ...chunk,
      score: calculateSimilarity(queryEmbedding, chunk.embedding)
    };
  });

  return scoredChunks
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
};

export const generateAiAnswer = async (
  question: Question, 
  contextChunks: KnowledgeChunk[]
): Promise<{ text: string; references: string[] }> => {
  
  const contextText = contextChunks.map(c => `[Source: ${c.sourceType} - ${c.topic}]: ${c.content}`).join("\n\n");
  
  const prompt = `
    You are an expert teaching assistant for a university course.
    Answer the student's question based strictly on the provided context materials.
    
    Context Materials:
    ${contextText}
    
    Student Question:
    Title: ${question.title}
    Body: ${question.body}
    
    Instructions:
    1. Provide a clear, step-by-step explanation.
    2. If the answer is not in the context, say "I cannot find a direct answer in the course materials, but here is a general explanation based on standard knowledge" and provide a general answer.
    3. Be encouraging and academic in tone.
    4. Use Markdown for formatting (bold, code blocks, lists).
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: prompt,
    });
    
    return {
      text: response.text || "Sorry, I could not generate an answer at this time.",
      references: contextChunks.map(c => c.id)
    };
  } catch (e) {
    console.error(e);
    return {
      text: "Error generating AI answer. Please try again later.",
      references: []
    };
  }
};

export const suggestTagsAndTopics = async (questionText: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: `Generate 3-5 short, relevant academic tags for this question. Return them as a comma-separated list. Question: ${questionText}`,
    });
    const text = response.text || "";
    return text.split(',').map(s => s.trim());
  } catch (e) {
    return ["general", "homework"];
  }
};
