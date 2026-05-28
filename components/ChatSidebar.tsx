'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send,
  Loader2,
  MessageSquare,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChatSidebar() {
  const {
    chatHistory,
    addChatMessage,
    clearChatHistory,
    isGeneratingChat,
    setIsGeneratingChat,
    pdfFile,
    currentPage,
    activeSelection,
  } = useAppStore();

  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isGeneratingChat) return;

    // Add user message
    const userMsg = {
      id: Math.random().toString(36).substring(7),
      role: 'user' as const,
      content: trimmed,
      timestamp: Date.now(),
      pageNumber: currentPage,
      selection: activeSelection || undefined,
    };
    addChatMessage(userMsg);
    setInput('');
    setIsGeneratingChat(true);

    // Prepare all messages for the API
    const messages = [...chatHistory, userMsg].map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
    }));

    // Create a placeholder for the AI response
    const aiMsgId = Math.random().toString(36).substring(7);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages,
          activePage: currentPage,
          selection: activeSelection
            ? {
                type: activeSelection.type,
                text: activeSelection.text,
                imageUrl: activeSelection.imageUrl,
                pageNumber: activeSelection.pageNumber,
              }
            : undefined,
          pdfName: pdfFile?.name,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get chat response');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error('No readable response stream');

      let accumulatedText = '';

      // Add the initial empty assistant message
      addChatMessage({
        id: aiMsgId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        accumulatedText += chunk;

        // Update the last message in chatHistory via store
        // We need to update existing messages — but our store only has addChatMessage.
        // So we'll use a workaround: update the store's chatHistory directly.
        useAppStore.setState((state) => {
          const updatedHistory = [...state.chatHistory];
          const lastIndex = updatedHistory.findIndex((m) => m.id === aiMsgId);
          if (lastIndex !== -1) {
            updatedHistory[lastIndex] = {
              ...updatedHistory[lastIndex],
              content: accumulatedText,
            };
          }
          return { chatHistory: updatedHistory };
        });
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      addChatMessage({
        id: aiMsgId,
        role: 'assistant',
        content: `❌ **Error:** ${errMsg}`,
        timestamp: Date.now(),
      });
    } finally {
      setIsGeneratingChat(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/30 dark:to-indigo-950/30">
              <MessageSquare className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Chat with your PDF
              </p>
              <p className="text-xs text-zinc-400 mt-1 max-w-[200px] mx-auto">
                Ask questions about the document. Try &ldquo;Summarize page {currentPage}&rdquo;
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 max-w-xs">
              {[
                `What is page ${currentPage} about?`,
                'Summarize key concepts',
                'Explain the main formula',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-medium text-zinc-600 shadow-sm hover:border-indigo-200 hover:text-indigo-600 transition-colors dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-indigo-800 dark:hover:text-indigo-400"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {chatHistory.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-md'
                      : 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200 rounded-bl-md'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content || '...'}
                      </ReactMarkdown>
                      {isGeneratingChat &&
                        msg.id === chatHistory[chatHistory.length - 1]?.id &&
                        msg.role === 'assistant' && (
                          <span className="inline-block h-4 w-1.5 bg-indigo-500 animate-pulse rounded-sm ml-0.5" />
                        )}
                    </div>
                  ) : (
                    <p>{msg.content}</p>
                  )}
                  {msg.pageNumber && msg.role === 'user' && (
                    <span className="mt-1 block text-[10px] opacity-60">
                      Page {msg.pageNumber}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
            <div ref={chatEndRef} />
          </>
        )}
      </div>

      {/* Chat history clear */}
      {chatHistory.length > 0 && (
        <div className="flex justify-center px-4 pb-1">
          <button
            onClick={clearChatHistory}
            className="flex items-center space-x-1 text-[10px] font-semibold text-zinc-400 hover:text-rose-500 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear chat</span>
          </button>
        </div>
      )}

      {/* Input Bar */}
      <div className="border-t border-zinc-100 bg-white/80 p-3 dark:border-zinc-800/60 dark:bg-zinc-950/80">
        <div className="flex items-end space-x-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1.5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about this PDF..."
            rows={1}
            className="flex-1 resize-none bg-transparent px-2.5 py-2 text-sm outline-none text-zinc-800 placeholder:text-zinc-400 dark:text-zinc-200 dark:placeholder:text-zinc-500"
            disabled={isGeneratingChat}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isGeneratingChat}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm transition-all hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600"
          >
            {isGeneratingChat ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        {activeSelection && (
          <div className="mt-2 flex items-center space-x-1.5 text-[10px] text-indigo-500 font-semibold">
            <Sparkles className="h-3 w-3" />
            <span>
              Active context:{' '}
              {activeSelection.type === 'text'
                ? `"${activeSelection.text?.substring(0, 40)}..."`
                : 'Area scan'}
              {' '}(p.{activeSelection.pageNumber})
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
