import { Course, KnowledgeChunk, Question, Role, User, Answer } from "./types";

export const MOCK_USER: User = {
  id: "u1",
  name: "Alex Rivera",
  role: Role.STUDENT,
  avatar: "https://picsum.photos/seed/user1/200/200"
};

export const MOCK_INSTRUCTOR: User = {
  id: "u2",
  name: "Dr. Emily Chen",
  role: Role.INSTRUCTOR,
  avatar: "https://picsum.photos/seed/user2/200/200"
};

export const COURSES: Course[] = [
  {
    id: "c1",
    code: "CS101",
    name: "Intro to Computer Science",
    description: "Fundamental concepts of programming and algorithms using Python.",
    instructorName: "Dr. Emily Chen"
  },
  {
    id: "c2",
    code: "ML202",
    name: "Machine Learning Basics",
    description: "Introduction to neural networks, regression, and classification.",
    instructorName: "Prof. Alan Turing"
  }
];

export const INITIAL_CHUNKS: KnowledgeChunk[] = [
  {
    id: "k1",
    courseId: "c1",
    content: "Recursion is a method where the solution to a problem depends on solutions to smaller instances of the same problem.",
    sourceType: "textbook",
    topic: "Recursion",
    embedding: [] // Populated at runtime or mocked
  },
  {
    id: "k2",
    courseId: "c1",
    content: "Big O notation describes the limiting behavior of a function when the argument tends towards a particular value or infinity.",
    sourceType: "lecture_transcript",
    topic: "Complexity",
    embedding: []
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: "q1",
    courseId: "c1",
    authorId: "u3",
    title: "How do I calculate Big O for nested loops?",
    body: "I'm confused about the time complexity when there is an inner loop dependent on the outer loop variable.",
    tags: ["complexity", "loops"],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    status: "resolved",
    upvotes: 12,
    views: 45
  }
];

export const INITIAL_ANSWERS: Answer[] = [
  {
    id: "a1",
    questionId: "q1",
    authorId: "ai_bot",
    authorName: "ScholarFlow AI",
    body: "For nested loops, you multiply the complexity of the outer loop by the inner loop. If the inner loop runs 'n' times for each 'n' of the outer loop, it is O(n*n) or O(n^2).",
    isAiGenerated: true,
    isVerified: true,
    upvotes: 5,
    createdAt: new Date(Date.now() - 86000000).toISOString()
  }
];
