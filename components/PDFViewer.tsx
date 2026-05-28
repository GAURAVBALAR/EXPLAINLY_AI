'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { useAppStore } from '../store/useAppStore';
import SelectionOverlay from './SelectionOverlay';
import { Loader2, AlertCircle } from 'lucide-react';

// Configure the pdfjs worker using a fast public CDN (unpkg is highly reliable for ESM packages)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// CSS imports for PDF.js text selection and annotations
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

export default function PDFViewer() {
  const {
    pdfFile,
    setPdfFile,
    currentPage,
    setCurrentPage,
    zoom,
    selectionMode,
    setActiveSelection,
  } = useAppStore();

  const [numPages, setNumPages] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const isScrollingRef = useRef(false);

  // Success handler once the PDF loads
  const onDocumentLoadSuccess = ({ numPages: nextNumPages }: { numPages: number }) => {
    setNumPages(nextNumPages);
    setLoadError(null);
    if (pdfFile) {
      // Sync total pages back to the store
      useAppStore.setState({
        pdfFile: {
          ...pdfFile,
          numPages: nextNumPages,
        },
      });
    }
  };

  const onDocumentLoadError = (err: Error) => {
    console.error('PDF Load Error:', err);
    setLoadError('Failed to load the PDF. It might be corrupted or inaccessible.');
  };

  // Scroll a specific page into view when selected from the navbar
  useEffect(() => {
    if (isScrollingRef.current) return; // Prevent loop during manual scroll
    const targetPage = pageRefs.current[currentPage];
    if (targetPage && containerRef.current) {
      isScrollingRef.current = true;
      targetPage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 800);
    }
  }, [currentPage]);

  // Track scroll position to update active page indicator in navbar
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !numPages) return;

    const handleScroll = () => {
      if (isScrollingRef.current) return;

      const children = container.childNodes;
      let activePage = 1;
      let minDistance = Infinity;

      children.forEach((childNode) => {
        const child = childNode as HTMLDivElement;
        if (child.hasAttribute('data-page-number')) {
          const rect = child.getBoundingClientRect();
          // Distance from top of viewer container
          const distance = Math.abs(rect.top - 64); // 64px is top navbar height
          if (distance < minDistance) {
            minDistance = distance;
            activePage = Number(child.getAttribute('data-page-number'));
          }
        }
      });

      if (activePage !== currentPage) {
        setCurrentPage(activePage);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [numPages, currentPage, setCurrentPage]);

  // Handle standard text selection in "text" mode
  useEffect(() => {
    const handleMouseUp = () => {
      if (selectionMode !== 'text') return;

      // Small delay to allow selection coordinates to settle
      setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || !selection.toString().trim()) {
          // If no selection is active, clear active selection
          return;
        }

        const text = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        // Trace selection back to its parent page node
        let parent = range.startContainer.parentElement;
        let pageNumber = currentPage;
        while (parent) {
          if (parent.hasAttribute('data-page-number')) {
            pageNumber = Number(parent.getAttribute('data-page-number'));
            break;
          }
          parent = parent.parentElement;
        }

        setActiveSelection({
          type: 'text',
          text,
          pageNumber,
          rect: {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height,
          },
        });
      }, 50);
    };

    // Listen globally for mouse up events
    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, [selectionMode, currentPage, setActiveSelection]);

  // Clear selections on clicking empty space in Text mode
  const handleContainerClick = () => {
    if (selectionMode !== 'text') return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      setActiveSelection(null);
    }
  };

  if (!pdfFile) return null;

  return (
    <div 
      ref={containerRef}
      onClick={handleContainerClick}
      className="flex-1 overflow-y-auto bg-zinc-100 p-6 dark:bg-zinc-950 flex flex-col items-center space-y-6 scroll-smooth select-text"
      style={{ height: 'calc(100vh - 4rem)' }}
    >
      {loadError ? (
        <div className="flex flex-col items-center justify-center p-8 border border-rose-200 bg-rose-50 rounded-2xl max-w-md text-center mt-12 dark:border-rose-950/40 dark:bg-rose-950/20">
          <AlertCircle className="h-10 w-10 text-rose-500 mb-3" />
          <h3 className="font-bold text-zinc-900 dark:text-white">Failed to load document</h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{loadError}</p>
          <button
            onClick={() => setPdfFile(null)}
            className="mt-4 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 transition-colors"
          >
            Go Back
          </button>
        </div>
      ) : (
        <Document
          file={pdfFile.dataUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
              <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-450">Rendering page view...</p>
            </div>
          }
        >
          {numPages &&
            Array.from(new Array(numPages), (el, index) => {
              const pageNum = index + 1;
              const pageContainerRef = React.createRef<HTMLDivElement>();
              
              return (
                <div
                  key={pageNum}
                  ref={(el) => {
                    pageRefs.current[pageNum] = el;
                    // Copy to container ref for SelectionOverlay hook
                    (pageContainerRef as { current: HTMLDivElement | null }).current = el;
                  }}
                  data-page-number={pageNum}
                  className="relative rounded-2xl bg-white shadow-md border border-zinc-200/50 dark:bg-zinc-900 dark:border-zinc-850 transition-all p-2 mb-6 last:mb-0 select-text"
                  style={{
                    width: 'fit-content',
                    minWidth: '320px',
                  }}
                >
                  {/* Selection Crop Overlay (Only active in 'scan' mode) */}
                  <SelectionOverlay 
                    pageNumber={pageNum} 
                    pageContainerRef={pageContainerRef} 
                  />
                  
                  {/* The actual PDF Page Canvas */}
                  <Page
                    pageNumber={pageNum}
                    scale={zoom}
                    renderTextLayer={true}
                    renderAnnotationLayer={false}
                    loading={
                      <div 
                        className="flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 rounded-xl"
                        style={{
                          width: `${595 * zoom}px`, // Standard A4 ratio approximation
                          height: `${842 * zoom}px`,
                        }}
                      >
                        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
                      </div>
                    }
                  />
                </div>
              );
            })}
        </Document>
      )}
    </div>
  );
}
