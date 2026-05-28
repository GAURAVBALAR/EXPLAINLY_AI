'use client';

import React, { useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  Sparkles, 
  AlignLeft, 
  Baby, 
  ListTodo, 
  Lightbulb, 
  Layers,
  Eye,
  Loader
} from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { ExplanationMode } from '../types';

export default function FloatingActionMenu() {
  const {
    activeSelection,
    setActiveSelection,
    setActiveExplanation,
    setIsGeneratingExplanation,
    isGeneratingExplanation,
    setFlashcards,
    setQuizQuestions,
  } = useAppStore();

  const menuRef = useRef<HTMLDivElement>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Position calculation
  if (!activeSelection) return null;
  const { rect, type } = activeSelection;

  // Let's compute style for the floating menu
  const menuStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${rect.x + rect.width / 2}px`,
    top: `${rect.y + rect.height + window.scrollY + 10}px`, // 10px spacing below selection
    transform: 'translateX(-50%)',
    zIndex: 100,
  };

  const handleAction = async (mode: ExplanationMode) => {
    setIsGeneratingExplanation(true);
    
    // Clear previous results
    setFlashcards([]);
    setQuizQuestions([]);
    
    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: activeSelection.text,
          imageUrl: activeSelection.imageUrl,
          mode: mode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to connect to API');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error('No readable response stream');

      let accumulatedText = '';
      const placeholderExplanation = {
        id: Math.random().toString(36).substring(7),
        title: activeSelection.text 
          ? `"${activeSelection.text.substring(0, 30)}..."` 
          : 'Scanned Area Section',
        selection: activeSelection,
        content: '',
        mode: mode,
        timestamp: Date.now(),
      };
      
      setActiveExplanation(placeholderExplanation);

      // Read chunks from the stream
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        accumulatedText += chunk;

        // Keep updating the explanation stream in the store
        setActiveExplanation({
          ...placeholderExplanation,
          content: accumulatedText,
        });
      }

      // If mode is study assets, parse the JSON payload at the end of streaming
      if (mode === 'flashcards') {
        try {
          // Clean possible markdown code blocks wrappers
          const jsonText = accumulatedText.replace(/```json/g, '').replace(/```/g, '').trim();
          const cards = JSON.parse(jsonText);
          setFlashcards(cards);
        } catch (e) {
          console.error('Failed to parse flashcards JSON', e);
        }
      } else if (mode === 'quiz') {
        try {
          const jsonText = accumulatedText.replace(/```json/g, '').replace(/```/g, '').trim();
          const questions = JSON.parse(jsonText);
          setQuizQuestions(questions);
        } catch (e) {
          console.error('Failed to parse quiz JSON', e);
        }
      }

    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'Please check your API key configuration and network connectivity.';
      setActiveExplanation({
        id: 'error',
        title: 'Error',
        selection: activeSelection,
        content: `❌ **Failed to load explanation.** \n\n${errMsg}`,
        mode: 'simple',
        timestamp: Date.now(),
      });
    } finally {
      setIsGeneratingExplanation(false);
      // Close the menu after action is triggered
      setActiveSelection(null);
    }
  };

  const handleOCR = async () => {
    if (type !== 'area' || !activeSelection.imageUrl) return;
    setOcrLoading(true);
    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(activeSelection.imageUrl);
      const text = ret.data.text;
      await worker.terminate();

      // Show OCR results in the explanation side panel
      setActiveExplanation({
        id: Math.random().toString(36).substring(7),
        title: 'OCR Text Extraction',
        selection: activeSelection,
        content: `### 🔍 Local OCR Text Extracted:\n\n\`\`\`text\n${text || 'No legible text found.'}\n\`\`\``,
        mode: 'ocr',
        timestamp: Date.now(),
      });
    } catch (e) {
      console.error(e);
      // Fallback to Gemini OCR
      handleAction('ocr');
    } finally {
      setOcrLoading(false);
      setActiveSelection(null);
    }
  };

  return (
    <div
      ref={menuRef}
      style={menuStyle}
      className="flex flex-col rounded-2xl border border-zinc-200 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 animate-in zoom-in-95 duration-150"
    >
      <div className="flex items-center space-x-1 border-b border-zinc-100 pb-1.5 mb-1.5 px-2 dark:border-zinc-800">
        <Sparkles className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider dark:text-zinc-400">
          Ask Explainly AI
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1 min-w-[280px]">
        <button
          onClick={() => handleAction('simple')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span>Explain Simply</span>
        </button>

        <button
          onClick={() => handleAction('summary')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <AlignLeft className="h-3.5 w-3.5 text-zinc-450" />
          <span>Summarize</span>
        </button>

        <button
          onClick={() => handleAction('eli10')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <Baby className="h-3.5 w-3.5 text-amber-500" />
          <span>Like I&apos;m 10</span>
        </button>

        <button
          onClick={() => handleAction('key_points')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <ListTodo className="h-3.5 w-3.5 text-emerald-500" />
          <span>Key Points</span>
        </button>

        <button
          onClick={() => handleAction('analogy')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <Lightbulb className="h-3.5 w-3.5 text-yellow-500" />
          <span>Real Analogy</span>
        </button>

        <button
          onClick={() => handleAction('flashcards')}
          disabled={isGeneratingExplanation || ocrLoading}
          className="flex items-center space-x-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          <Layers className="h-3.5 w-3.5 text-blue-500" />
          <span>Flashcards</span>
        </button>

        {type === 'area' ? (
          <button
            onClick={handleOCR}
            disabled={isGeneratingExplanation || ocrLoading}
            className="col-span-2 flex items-center justify-center space-x-2 rounded-lg bg-zinc-900 px-2.5 py-2 text-center text-xs font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 transition-colors disabled:opacity-50"
          >
            {ocrLoading ? (
              <>
                <Loader className="h-3.5 w-3.5 animate-spin" />
                <span>Running Local OCR...</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Extract Text (OCR)</span>
              </>
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}
