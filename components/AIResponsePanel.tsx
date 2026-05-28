'use client';

import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import FlashcardView from './FlashcardView';
import ChatSidebar from './ChatSidebar';
import NotesPanel from './NotesPanel';
import {
  Sparkles,
  MessageSquare,
  BookOpen,
  StickyNote,
  Loader2,
  Pin,
  Copy,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type PanelTab = 'explain' | 'chat' | 'study' | 'notes';

export default function AIResponsePanel() {
  const {
    activeExplanation,
    isGeneratingExplanation,
    addSavedNote,
    activeTab,
    setActiveTab,
  } = useAppStore();

  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (activeExplanation?.content) {
      navigator.clipboard.writeText(activeExplanation.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveNote = () => {
    if (!activeExplanation) return;
    addSavedNote({
      id: Math.random().toString(36).substring(7),
      title: activeExplanation.title,
      content: activeExplanation.content,
      pageNumber: activeExplanation.selection.pageNumber,
      timestamp: Date.now(),
    });
  };

  const tabs: { id: PanelTab; label: string; icon: React.ReactNode }[] = [
    { id: 'explain', label: 'Explain', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'chat', label: 'Chat', icon: <MessageSquare className="h-3.5 w-3.5" /> },
    { id: 'study', label: 'Study', icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: 'notes', label: 'Notes', icon: <StickyNote className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex h-full w-full flex-col border-l border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
      {/* Tab Bar */}
      <div className="flex items-center border-b border-zinc-100 px-2 pt-2 dark:border-zinc-800/60">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center space-x-1.5 rounded-t-lg px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-zinc-50 text-indigo-600 dark:bg-zinc-900 dark:text-indigo-400'
                : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTabIndicator"
                className="absolute -bottom-px left-0 right-0 h-0.5 bg-indigo-500"
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'explain' && (
            <motion.div
              key="explain"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {isGeneratingExplanation && !activeExplanation?.content ? (
                <div className="flex flex-col items-center justify-center py-24 space-y-4">
                  <div className="relative">
                    <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center">
                      <Loader2 className="h-6 w-6 text-indigo-500 animate-spin" />
                    </div>
                    <div className="absolute -inset-2 rounded-full border-2 border-indigo-100/50 dark:border-indigo-900/30 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                      Thinking...
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Gemini is analyzing your selection
                    </p>
                  </div>
                </div>
              ) : activeExplanation ? (
                <div className="p-5 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
                          {activeExplanation.mode.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          Page {activeExplanation.selection.pageNumber}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
                        {activeExplanation.title}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 shrink-0 ml-2">
                      <button
                        onClick={handleSaveNote}
                        title="Save to Notes"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={handleCopy}
                        title="Copy to clipboard"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Area scan preview */}
                  {activeExplanation.selection.type === 'area' &&
                    activeExplanation.selection.imageUrl && (
                      <div className="rounded-xl border border-zinc-200 overflow-hidden dark:border-zinc-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeExplanation.selection.imageUrl}
                          alt="Scanned region"
                          className="max-w-full max-h-48 object-contain mx-auto bg-zinc-50 dark:bg-zinc-900"
                        />
                      </div>
                    )}

                  {/* Markdown rendered explanation */}
                  <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-indigo-600 prose-code:rounded prose-code:bg-zinc-100 prose-code:px-1 prose-code:py-0.5 prose-code:text-xs prose-pre:bg-zinc-900 prose-pre:text-zinc-100 dark:prose-code:bg-zinc-800">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {activeExplanation.content}
                    </ReactMarkdown>
                    {isGeneratingExplanation && (
                      <span className="inline-block h-4 w-1.5 bg-indigo-500 animate-pulse rounded-sm ml-0.5" />
                    )}
                  </div>
                </div>
              ) : (
                /* Empty state */
                <div className="flex flex-col items-center justify-center py-24 px-6 text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30">
                    <Sparkles className="h-7 w-7 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                      Select text or scan an area
                    </p>
                    <p className="text-xs text-zinc-400 mt-1 max-w-[200px] mx-auto">
                      Highlight any text or drag-select a region to get an instant AI explanation.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <ChatSidebar />
            </motion.div>
          )}

          {activeTab === 'study' && (
            <motion.div
              key="study"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <FlashcardView />
            </motion.div>
          )}

          {activeTab === 'notes' && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <NotesPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
