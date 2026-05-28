import { create } from 'zustand';
import { PdfFile, PdfSelection, Explanation, ChatMessage, Flashcard, QuizQuestion, SavedNote } from '../types';

interface AppState {
  // PDF State
  pdfFile: PdfFile | null;
  setPdfFile: (file: PdfFile | null) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  selectionMode: 'text' | 'scan';
  setSelectionMode: (mode: 'text' | 'scan') => void;
  activeSelection: PdfSelection | null;
  setActiveSelection: (selection: PdfSelection | null) => void;

  // AI & Explanations State
  activeExplanation: Explanation | null;
  setActiveExplanation: (explanation: Explanation | null) => void;
  isGeneratingExplanation: boolean;
  setIsGeneratingExplanation: (loading: boolean) => void;
  activeTab: 'explain' | 'chat' | 'study' | 'notes';
  setActiveTab: (tab: 'explain' | 'chat' | 'study' | 'notes') => void;

  // Chat State
  chatHistory: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;
  clearChatHistory: () => void;
  isGeneratingChat: boolean;
  setIsGeneratingChat: (loading: boolean) => void;

  // Study Mode State
  flashcards: Flashcard[];
  setFlashcards: (cards: Flashcard[]) => void;
  quizQuestions: QuizQuestion[];
  setQuizQuestions: (questions: QuizQuestion[]) => void;
  userQuizAnswers: Record<string, number>;
  setUserQuizAnswer: (questionId: string, index: number) => void;
  resetQuizAnswers: () => void;

  // Saved Notes State
  savedNotes: SavedNote[];
  addSavedNote: (note: SavedNote) => void;
  deleteSavedNote: (id: string) => void;
  loadSavedNotes: () => void;

  // Recent PDFs
  recentPdfs: Omit<PdfFile, 'dataUrl'>[];
  addRecentPdf: (pdf: Omit<PdfFile, 'dataUrl'>) => void;
  loadRecentPdfs: () => void;
  deleteRecentPdf: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // PDF State
  pdfFile: null,
  setPdfFile: (file) => {
    set({
      pdfFile: file,
      currentPage: 1,
      activeSelection: null,
      activeExplanation: null,
      chatHistory: [],
      flashcards: [],
      quizQuestions: [],
      userQuizAnswers: {},
    });
    if (file) {
      get().addRecentPdf({
        id: file.id,
        name: file.name,
        size: file.size,
        numPages: file.numPages,
      });
    }
  },
  currentPage: 1,
  setCurrentPage: (page) => set({ currentPage: page }),
  zoom: 1.0,
  setZoom: (zoom) => set({ zoom: Math.max(0.5, Math.min(3.0, zoom)) }),
  selectionMode: 'text',
  setSelectionMode: (mode) => set({ selectionMode: mode, activeSelection: null }),
  activeSelection: null,
  setActiveSelection: (selection) => set({ activeSelection: selection }),

  // AI & Explanations State
  activeExplanation: null,
  activeTab: 'explain',
  setActiveTab: (tab) => set({ activeTab: tab }),
  setActiveExplanation: (explanation) => {
    const nextTab = explanation
      ? (explanation.mode === 'flashcards' || explanation.mode === 'quiz' ? 'study' : 'explain')
      : get().activeTab;
    set({ activeExplanation: explanation, activeTab: nextTab });
  },
  isGeneratingExplanation: false,
  setIsGeneratingExplanation: (loading) => set({ isGeneratingExplanation: loading }),

  // Chat State
  chatHistory: [],
  addChatMessage: (msg) => set((state) => ({ chatHistory: [...state.chatHistory, msg] })),
  clearChatHistory: () => set({ chatHistory: [] }),
  isGeneratingChat: false,
  setIsGeneratingChat: (loading) => set({ isGeneratingChat: loading }),

  // Study Mode State
  flashcards: [],
  setFlashcards: (cards) => set({ flashcards: cards }),
  quizQuestions: [],
  setQuizQuestions: (questions) => set({ quizQuestions: questions, userQuizAnswers: {} }),
  userQuizAnswers: {},
  setUserQuizAnswer: (questionId, index) =>
    set((state) => ({
      userQuizAnswers: {
        ...state.userQuizAnswers,
        [questionId]: index,
      },
    })),
  resetQuizAnswers: () => set({ userQuizAnswers: {} }),

  // Saved Notes State
  savedNotes: [],
  addSavedNote: (note) => {
    const updated = [note, ...get().savedNotes];
    set({ savedNotes: updated });
    localStorage.setItem('explainly_saved_notes', JSON.stringify(updated));
  },
  deleteSavedNote: (id) => {
    const updated = get().savedNotes.filter((n) => n.id !== id);
    set({ savedNotes: updated });
    localStorage.setItem('explainly_saved_notes', JSON.stringify(updated));
  },
  loadSavedNotes: () => {
    try {
      const stored = localStorage.getItem('explainly_saved_notes');
      if (stored) {
        set({ savedNotes: JSON.parse(stored) });
      }
    } catch (e) {
      console.error('Error loading saved notes', e);
    }
  },

  // Recent PDFs
  recentPdfs: [],
  addRecentPdf: (pdf) => {
    const current = get().recentPdfs.filter((p) => p.id !== pdf.id);
    const updated = [pdf, ...current].slice(0, 5); // Keep last 5
    set({ recentPdfs: updated });
    localStorage.setItem('explainly_recent_pdfs', JSON.stringify(updated));
  },
  loadRecentPdfs: () => {
    try {
      const stored = localStorage.getItem('explainly_recent_pdfs');
      if (stored) {
        set({ recentPdfs: JSON.parse(stored) });
      }
    } catch (e) {
      console.error('Error loading recent PDFs', e);
    }
  },
  deleteRecentPdf: (id) => {
    const updated = get().recentPdfs.filter((p) => p.id !== id);
    set({ recentPdfs: updated });
    localStorage.setItem('explainly_recent_pdfs', JSON.stringify(updated));
  },
}));
