'use client';

import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  BookOpen, 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight, 
  MousePointerClick, 
  Crop,
  ArrowLeft,
  GraduationCap
} from 'lucide-react';

export default function TopNavbar() {
  const {
    pdfFile,
    setPdfFile,
    currentPage,
    setCurrentPage,
    zoom,
    setZoom,
    selectionMode,
    setSelectionMode,
  } = useAppStore();

  const handleZoomIn = () => setZoom(zoom + 0.15);
  const handleZoomOut = () => setZoom(zoom - 0.15);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pdfFile && currentPage < pdfFile.numPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/70 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/70">
      <div className="flex h-16 items-center justify-between px-6">
        
        {/* Left Section: Logo or Back Button */}
        <div className="flex items-center space-x-4">
          {pdfFile ? (
            <button
              onClick={() => setPdfFile(null)}
              className="flex items-center space-x-2 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-600 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-850 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="bg-gradient-to-r from-zinc-900 via-indigo-950 to-violet-950 bg-clip-text text-xl font-bold tracking-tight text-transparent dark:from-white dark:to-zinc-300">
                Explainly
              </span>
            </div>
          )}

          {pdfFile && (
            <div className="hidden max-w-[200px] items-center space-x-2 md:flex border-l border-zinc-200 pl-4 dark:border-zinc-800">
              <BookOpen className="h-4 w-4 text-zinc-400 shrink-0" />
              <span className="truncate text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {pdfFile.name}
              </span>
            </div>
          )}
        </div>

        {/* Center Section: PDF Toolbar (Visible only when PDF is loaded) */}
        {pdfFile && (
          <div className="flex items-center space-x-4">
            
            {/* Selection Mode Selector */}
            <div className="flex items-center rounded-xl border border-zinc-200/80 bg-zinc-50 p-1 dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <button
                onClick={() => setSelectionMode('text')}
                className={`flex items-center space-x-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  selectionMode === 'text'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-400'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
                title="Highlight text to explain"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Text Select</span>
              </button>
              <button
                onClick={() => setSelectionMode('scan')}
                className={`flex items-center space-x-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  selectionMode === 'scan'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-zinc-800 dark:text-indigo-400'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
                title="Drag select a region (diagrams/formulas) to scan"
              >
                <Crop className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Area Scan</span>
              </button>
            </div>

            {/* Page Navigation */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={handlePrevPage}
                disabled={currentPage <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 min-w-[70px] text-center">
                Page {currentPage} of {pdfFile.numPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage >= pdfFile.numPages}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="hidden items-center space-x-1.5 sm:flex">
              <button
                onClick={handleZoomOut}
                disabled={zoom <= 0.6}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 min-w-[40px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                disabled={zoom >= 2.5}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500 shadow-sm transition-all hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-45 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* Right Section: Header CTA or status */}
        <div className="flex items-center space-x-4">
          <div className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="hidden text-xs font-semibold text-zinc-500 dark:text-zinc-400 sm:inline-block">
            Gemini 1.5 Flash Connected
          </span>
        </div>

      </div>
    </header>
  );
}
