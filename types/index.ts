export interface PdfFile {
  id: string;
  name: string;
  size: number;
  dataUrl: string; // base64 or object URL
  numPages: number;
}

export interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfSelection {
  type: 'text' | 'area';
  text?: string;
  imageUrl?: string; // base64 image data URL for area scans
  pageNumber: number;
  rect: SelectionRect;
}

export interface Explanation {
  id: string;
  title: string;
  selection: PdfSelection;
  content: string; // Markdown formatted explanation from Gemini
  mode: ExplanationMode;
  timestamp: number;
}

export type ExplanationMode =
  | 'simple'
  | 'detailed'
  | 'summary'
  | 'eli10'
  | 'key_points'
  | 'analogy'
  | 'flashcards'
  | 'quiz'
  | 'ocr';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  pageNumber?: number;
  selection?: PdfSelection;
}

export interface Flashcard {
  id: string;
  front: string; // Term / Question
  back: string;  // Simple Explanation / Answer
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  userAnswerIndex?: number;
}

export interface SavedNote {
  id: string;
  title: string;
  content: string; // markdown
  pageNumber?: number;
  timestamp: number;
}
