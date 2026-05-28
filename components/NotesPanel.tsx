'use client';

import React, { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  StickyNote,
  Trash2,
  Download,
  FileText,
  Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotesPanel() {
  const { savedNotes, deleteSavedNote, loadSavedNotes } = useAppStore();

  useEffect(() => {
    loadSavedNotes();
  }, [loadSavedNotes]);

  const handleExportMarkdown = () => {
    if (savedNotes.length === 0) return;

    const mdContent = savedNotes
      .map(
        (note) =>
          `## ${note.title}\n\n_Page ${note.pageNumber || '—'} · ${new Date(note.timestamp).toLocaleString()}_\n\n${note.content}\n\n---\n`
      )
      .join('\n');

    const blob = new Blob([`# Explainly Study Notes\n\n${mdContent}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `explainly-notes-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    if (savedNotes.length === 0) return;
    const blob = new Blob([JSON.stringify(savedNotes, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `explainly-notes-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (savedNotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30">
          <StickyNote className="h-7 w-7 text-amber-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            No saved notes yet
          </p>
          <p className="text-xs text-zinc-400 mt-1 max-w-[220px] mx-auto">
            Pin explanations from the Explain tab to save them as study notes
            here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header & Export */}
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800/60">
        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          {savedNotes.length} Note{savedNotes.length !== 1 ? 's' : ''}
        </span>
        <div className="flex items-center space-x-1.5">
          <button
            onClick={handleExportMarkdown}
            title="Export as Markdown"
            className="flex items-center space-x-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <Download className="h-3 w-3" />
            <span>.md</span>
          </button>
          <button
            onClick={handleExportJSON}
            title="Export as JSON"
            className="flex items-center space-x-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <FileText className="h-3 w-3" />
            <span>.json</span>
          </button>
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <AnimatePresence>
          {savedNotes.map((note) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="group rounded-2xl border border-zinc-200 bg-white p-4 space-y-2 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                    {note.title}
                  </p>
                  <div className="flex items-center space-x-2 mt-0.5">
                    {note.pageNumber && (
                      <span className="text-[10px] text-zinc-400">
                        Page {note.pageNumber}
                      </span>
                    )}
                    <span className="flex items-center space-x-0.5 text-[10px] text-zinc-400">
                      <Clock className="h-2.5 w-2.5" />
                      <span>
                        {new Date(note.timestamp).toLocaleDateString()}
                      </span>
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteSavedNote(note.id)}
                  className="shrink-0 flex h-6 w-6 items-center justify-center rounded-lg text-zinc-300 opacity-0 group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-500 transition-all dark:text-zinc-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>

              <div className="prose prose-xs prose-zinc dark:prose-invert max-w-none max-h-32 overflow-y-auto text-xs leading-relaxed prose-p:my-0.5 prose-headings:my-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {note.content.length > 500
                    ? note.content.substring(0, 500) + '...'
                    : note.content}
                </ReactMarkdown>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
