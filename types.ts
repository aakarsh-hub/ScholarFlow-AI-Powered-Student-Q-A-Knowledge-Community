export enum Role {
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
  TA = 'TA'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  description: string;
  instructorName: string;
}

export interface KnowledgeChunk {
  id: string;
  courseId: string;
  content: string;
  sourceType: 'textbook' | 'lecture_transcript' | 'syllabus' | 'assignment';
  topic: string;
  embedding?: number[]; // Mocking vector storage
}

export interface Question {
  id: string;
  courseId: string;
  authorId: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
  status: 'open' | 'resolved';
  upvotes: number;
  views: number;
  embedding?: number[]; // For similarity search
}

export interface Answer {
  id: string;
  questionId: string;
  authorId: string; // If 'AI', it's the system
  authorName: string;
  body: string;
  isAiGenerated: boolean;
  isVerified: boolean; // By instructor/TA
  upvotes: number;
  createdAt: string;
  references?: string[]; // IDs of KnowledgeChunks
}

export interface AnalyticsMetric {
  topic: string;
  questionCount: number;
  avgConfusionScore: number; // 1-10 scale
}