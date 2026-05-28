'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

interface SelectionOverlayProps {
  pageNumber: number;
  pageContainerRef: React.RefObject<HTMLDivElement | null>;
}

export default function SelectionOverlay({ pageNumber, pageContainerRef }: SelectionOverlayProps) {
  const { selectionMode, setActiveSelection } = useAppStore();
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const overlayRef = useRef<HTMLDivElement>(null);

  // Disable browser drag-and-drop ghosting during selection
  const handleDragStart = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (selectionMode !== 'scan') return;
    e.preventDefault();
    
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setActiveSelection(null); // Clear previous selection
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || selectionMode !== 'scan') return;
    e.preventDefault();

    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentPos({ x, y });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDrawing || selectionMode !== 'scan') return;
    e.preventDefault();
    setIsDrawing(false);

    const overlay = overlayRef.current;
    const pageContainer = pageContainerRef.current;
    if (!overlay || !pageContainer) return;

    // Calculate selection bounding box
    const left = Math.min(startPos.x, currentPos.x);
    const top = Math.min(startPos.y, currentPos.y);
    const width = Math.abs(startPos.x - currentPos.x);
    const height = Math.abs(startPos.y - currentPos.y);

    // If it's a tiny click/drag, ignore it
    if (width < 6 || height < 6) return;

    // Find the canvas element inside the react-pdf Page container
    const mainCanvas = pageContainer.querySelector('canvas');
    if (!mainCanvas) {
      console.warn('PDF Page Canvas not found.');
      return;
    }

    // Capture base64 cropped image
    try {
      const visualWidth = overlay.clientWidth;
      const visualHeight = overlay.clientHeight;

      // Scale coordinates between screen size and internal canvas buffer size
      const scaleX = mainCanvas.width / visualWidth;
      const scaleY = mainCanvas.height / visualHeight;

      const sourceX = left * scaleX;
      const sourceY = top * scaleY;
      const sourceW = width * scaleX;
      const sourceH = height * scaleY;

      // Draw onto temporary canvas
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = sourceW;
      tempCanvas.height = sourceH;
      const tempCtx = tempCanvas.getContext('2d');
      
      if (tempCtx) {
        tempCtx.drawImage(
          mainCanvas,
          sourceX,
          sourceY,
          sourceW,
          sourceH,
          0,
          0,
          sourceW,
          sourceH
        );
        const imageUrl = tempCanvas.toDataURL('image/png');
        
        // Calculate screen bounding rect for FloatingActionMenu positioning
        const overlayRect = overlay.getBoundingClientRect();
        const screenRect = {
          x: overlayRect.left + left,
          y: overlayRect.top + top,
          width,
          height,
        };

        setActiveSelection({
          type: 'area',
          imageUrl,
          pageNumber,
          rect: screenRect,
        });
      }
    } catch (err) {
      console.error('Error cropping canvas:', err);
    }
  };

  // Cancel drawing if selectionMode changes
  useEffect(() => {
    if (selectionMode !== 'scan' && isDrawing) {
      const timer = setTimeout(() => {
        setIsDrawing(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectionMode, isDrawing]);

  if (selectionMode !== 'scan') return null;

  // Visual coordinates for the drawing box
  const boxStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${Math.min(startPos.x, currentPos.x)}px`,
    top: `${Math.min(startPos.y, currentPos.y)}px`,
    width: `${Math.abs(startPos.x - currentPos.x)}px`,
    height: `${Math.abs(startPos.y - currentPos.y)}px`,
    border: '2px dashed #4f46e5', // indigo-600
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
    borderRadius: '4px',
    pointerEvents: 'none',
  };

  return (
    <div
      ref={overlayRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onDragStart={handleDragStart}
      className="absolute inset-0 z-30 cursor-crosshair select-none bg-zinc-900/5 hover:bg-zinc-900/10 transition-colors"
      title="Drag select a region to analyze"
    >
      {isDrawing && (
        <div style={boxStyle} />
      )}
    </div>
  );
}
