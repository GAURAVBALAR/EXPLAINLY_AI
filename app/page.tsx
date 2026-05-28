'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAppStore } from '../store/useAppStore';
import TopNavbar from '../components/TopNavbar';
import UploadZone from '../components/UploadZone';
import FloatingActionMenu from '../components/FloatingActionMenu';
import AIResponsePanel from '../components/AIResponsePanel';

// Dynamically import PDFViewer with SSR disabled (react-pdf requires browser APIs)
const PDFViewer = dynamic(() => import('../components/PDFViewer'), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    </div>
  ),
});

export default function Home() {
  const { pdfFile, loadSavedNotes, loadRecentPdfs, activeSelection } = useAppStore();

  // Hydrate persisted state from localStorage on mount
  useEffect(() => {
    loadSavedNotes();
    loadRecentPdfs();
  }, [loadSavedNotes, loadRecentPdfs]);

  return (
    <main className="flex h-screen flex-col overflow-hidden">
      {/* Top Navbar */}
      <TopNavbar />

      {/* Main Content Area */}
      {pdfFile ? (
        <div className="flex flex-1 overflow-hidden relative">
          {/* Center — PDF Viewer */}
          <div className="flex-1 relative overflow-hidden">
            <PDFViewer />
            {/* Floating AI Action Menu (positioned absolutely over selections) */}
            {activeSelection && <FloatingActionMenu />}
          </div>

          {/* Right — AI Response Panel */}
          <div className="hidden md:flex w-[380px] lg:w-[420px] xl:w-[460px] shrink-0">
            <AIResponsePanel />
          </div>
        </div>
      ) : (
        /* Upload / Landing Screen */
        <UploadZone />
      )}
    </main>
  );
}
