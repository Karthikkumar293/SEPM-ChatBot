export interface SyllabusDiagram {
  title: string;
  mermaid: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  textbook: string;
  authors: string;
  chapter: string;
  section: string;
  topic: string;
  pdfPage: number | null;
  content: string;
  keywords: string[];
  diagram?: SyllabusDiagram;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  shortTitle: string;
  authors: string;
  edition?: string;
  sourceType: 'core-textbook' | 'uploaded-pdf' | 'uploaded-text';
  filename?: string;
  totalPages: number | null;
  chunkCount: number;
  chapterCount: number;
  uploadedAt: string;
  enabled: boolean;
  coverVariant: 'spm' | 'se' | 'custom';
}

export interface RetrievedSource {
  id: string;
  documentId: string;
  textbook: string;
  authors: string;
  chapter: string;
  section: string;
  topic: string;
  pdfPage: number | null;
  excerpt: string;
  score: number;
  sourceType: 'core-textbook' | 'uploaded-pdf' | 'uploaded-text';
  diagram?: SyllabusDiagram;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: RetrievedSource[];
  isStreaming?: boolean;
  statusNotice?: string;
  error?: string;
  retryQuestion?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  textbook: string;
  chapter: string;
  section: string;
}

export interface QuizMistakeInput {
  questionId: string;
  question: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  textbook: string;
  chapter: string;
  section: string;
}

export interface QuizMistakeExplanation {
  questionId: string;
  topicTitle: string;
  whyYourAnswerWasWrong: string;
  deepConceptExplanation: string;
  keyTakeaways: string[];
  memoryTip: string;
  textbook: string;
  chapter: string;
  section: string;
  diagram?: SyllabusDiagram & { origin: 'notes' | 'analyzed' };
}

export interface ImportantQuestionItem {
  id: string;
  documentId: string;
  textbook: string;
  chapter: string;
  section: string;
  topic: string;
  category: 'Concept' | 'Comparison' | 'Formula & Analysis' | 'Short Note';
  question: string;
}

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

export type ActiveView =
  | 'dashboard'
  | 'assistant'
  | 'modules'
  | 'quiz'
  | 'important'
  | 'materials'
  | 'library';
