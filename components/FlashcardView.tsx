'use client';

import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Check,
  X,
  Trophy,
} from 'lucide-react';

export default function FlashcardView() {
  const { flashcards, quizQuestions, userQuizAnswers, setUserQuizAnswer, resetQuizAnswers } =
    useAppStore();

  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<'flashcards' | 'quiz'>(
    flashcards.length > 0 ? 'flashcards' : 'quiz'
  );

  // ────────── Flashcards ──────────
  const handleFlip = () => setIsFlipped(!isFlipped);
  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) => Math.max(0, prev - 1));
  };
  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) => Math.min(flashcards.length - 1, prev + 1));
  };

  // ────────── Quiz ──────────
  const answeredCount = Object.keys(userQuizAnswers).length;
  const totalQuiz = quizQuestions.length;
  const correctCount = quizQuestions.filter(
    (q) => userQuizAnswers[q.id] === q.correctAnswerIndex
  ).length;
  const quizComplete = answeredCount === totalQuiz && totalQuiz > 0;

  const hasContent = flashcards.length > 0 || quizQuestions.length > 0;

  if (!hasContent) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
          <BookOpen className="h-7 w-7 text-blue-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Study Mode
          </p>
          <p className="text-xs text-zinc-400 mt-1 max-w-[220px] mx-auto">
            Select text and choose &ldquo;Flashcards&rdquo; from the floating
            menu to generate interactive study cards.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Mode Tabs */}
      {flashcards.length > 0 && quizQuestions.length > 0 && (
        <div className="flex items-center border-b border-zinc-100 dark:border-zinc-800/60 px-4 py-2 space-x-2">
          <button
            onClick={() => setViewMode('flashcards')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'flashcards'
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
          >
            Flashcards ({flashcards.length})
          </button>
          <button
            onClick={() => setViewMode('quiz')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              viewMode === 'quiz'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
            }`}
          >
            Quiz ({quizQuestions.length})
          </button>
        </div>
      )}

      {/* ──── Flashcard Deck View ──── */}
      {(viewMode === 'flashcards' || quizQuestions.length === 0) &&
        flashcards.length > 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-5">
            {/* Progress */}
            <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-400">
              <span>
                {currentCardIndex + 1} / {flashcards.length}
              </span>
            </div>

            {/* Card */}
            <div
              onClick={handleFlip}
              className="relative w-full max-w-sm cursor-pointer select-none"
              style={{ perspective: '1000px' }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentCardIndex}-${isFlipped}`}
                  initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className={`flex min-h-[200px] w-full flex-col items-center justify-center rounded-2xl border-2 p-8 text-center shadow-lg transition-shadow hover:shadow-xl ${
                    isFlipped
                      ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 dark:border-emerald-900/40 dark:from-emerald-950/20 dark:to-teal-950/20'
                      : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                  }`}
                >
                  <span className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    {isFlipped ? 'Answer' : 'Question'}
                  </span>
                  <p
                    className={`text-base font-semibold leading-relaxed ${
                      isFlipped
                        ? 'text-emerald-800 dark:text-emerald-200'
                        : 'text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {isFlipped
                      ? flashcards[currentCardIndex]?.back
                      : flashcards[currentCardIndex]?.front}
                  </p>
                  <p className="mt-4 text-[10px] text-zinc-400">
                    Click to {isFlipped ? 'see question' : 'reveal answer'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePrev}
                disabled={currentCardIndex === 0}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setCurrentCardIndex(0);
                  setIsFlipped(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                title="Restart"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={handleNext}
                disabled={currentCardIndex >= flashcards.length - 1}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

      {/* ──── Quiz View ──── */}
      {(viewMode === 'quiz' || flashcards.length === 0) &&
        quizQuestions.length > 0 && (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {quizComplete && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-center space-x-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 p-4 dark:border-amber-900/40 dark:from-amber-950/20 dark:to-yellow-950/20"
              >
                <Trophy className="h-8 w-8 text-amber-500" />
                <div>
                  <p className="text-sm font-bold text-amber-800 dark:text-amber-200">
                    Quiz Complete!
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    You scored {correctCount}/{totalQuiz} (
                    {Math.round((correctCount / totalQuiz) * 100)}%)
                  </p>
                </div>
                <button
                  onClick={resetQuizAnswers}
                  className="ml-auto rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/60 transition-colors"
                >
                  Retry
                </button>
              </motion.div>
            )}

            {quizQuestions.map((q, qIdx) => {
              const userAnswer = userQuizAnswers[q.id];
              const answered = userAnswer !== undefined;
              const isCorrect = userAnswer === q.correctAnswerIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <div className="flex items-start space-x-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[10px] font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      {qIdx + 1}
                    </span>
                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  <div className="space-y-2 pl-8">
                    {q.options.map((option, oIdx) => {
                      const isSelected = userAnswer === oIdx;
                      const isCorrectOption = oIdx === q.correctAnswerIndex;
                      let optionStyle =
                        'border-zinc-200 bg-zinc-50/50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-300 dark:hover:border-zinc-700';

                      if (answered) {
                        if (isCorrectOption) {
                          optionStyle =
                            'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200';
                        } else if (isSelected && !isCorrect) {
                          optionStyle =
                            'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200';
                        } else {
                          optionStyle =
                            'border-zinc-100 bg-zinc-50/30 text-zinc-400 dark:border-zinc-800/50 dark:bg-zinc-900/20 dark:text-zinc-500';
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => {
                            if (!answered) setUserQuizAnswer(q.id, oIdx);
                          }}
                          disabled={answered}
                          className={`flex w-full items-center space-x-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all ${optionStyle}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold">
                            {answered && isCorrectOption ? (
                              <Check className="h-3 w-3 text-emerald-500" />
                            ) : answered && isSelected && !isCorrect ? (
                              <X className="h-3 w-3 text-rose-500" />
                            ) : (
                              String.fromCharCode(65 + oIdx)
                            )}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="pl-8"
                    >
                      <div
                        className={`rounded-xl p-3 text-xs leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-300'
                        }`}
                      >
                        <span className="font-bold">
                          {isCorrect ? '✅ Correct!' : '❌ Incorrect.'}
                        </span>{' '}
                        {q.explanation}
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
