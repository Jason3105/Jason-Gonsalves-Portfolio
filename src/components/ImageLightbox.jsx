import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageLightbox({ data, onClose }) {
  // data is expected to be { images: string[], index: number }
  const [currentIndex, setCurrentIndex] = useState(data?.index || 0);
  const images = data?.images || [];

  // Sync state synchronously when data changes to avoid animation lag
  const [prevData, setPrevData] = useState(data);
  if (data !== prevData) {
    setPrevData(data);
    if (data?.index !== undefined) {
      setCurrentIndex(data.index);
    }
  }

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        handleNext();
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handleNext, handlePrev, images.length]);

  // Handle swipe gestures
  const handleDragEnd = (e, { offset, velocity }) => {
    const swipeThreshold = 50;
    if (offset.x < -swipeThreshold && images.length > 1) {
      handleNext();
    } else if (offset.x > swipeThreshold && images.length > 1) {
      handlePrev();
    }
  };

  if (!data || typeof window === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="lightbox-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-8 md:p-12"
        onClick={onClose}
      >
        <div className="relative flex items-center justify-center w-full h-full max-w-7xl">

          {/* ── ORIGINAL TIGHT IMAGE WRAPPER ── */}
          <div className="relative flex items-center justify-center">

            {/* Simple Prev/Next Navigation (Very Thin Rectangles) attached to top-left of image wrapper */}
            {images.length > 1 && (
              <div className="absolute -top-9 left-0 sm:-top-10 sm:left-0 flex items-center gap-2 z-[100]">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  className="w-10 h-6 sm:w-12 sm:h-7 flex items-center justify-center rounded-lg transition-all duration-200 active:scale-95 shadow-xl bg-neutral-800/90 backdrop-blur-md text-white border border-white/20 hover:bg-neutral-700/90"
                  aria-label="Previous image"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  className="w-10 h-6 sm:w-12 sm:h-7 flex items-center justify-center rounded-lg transition-all duration-200 active:scale-95 shadow-xl bg-neutral-800/90 backdrop-blur-md text-white border border-white/20 hover:bg-neutral-700/90"
                  aria-label="Next image"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
              </div>
            )}

            {/* Close Button attached to top-right of image wrapper */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="absolute -top-7 -right-7 sm:-top-9 sm:-right-9 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full transition-all duration-200 z-[100] active:scale-95 shadow-xl bg-white text-black border border-white hover:bg-gray-200 hover:scale-110"
              aria-label="Close fullscreen image"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.img
                key={currentIndex}
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: -20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                src={images[currentIndex]}
                alt={`Expanded view ${currentIndex + 1}`}
                className="max-w-[70vw] max-h-[70vh] rounded-xl object-contain shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 select-none cursor-grab active:cursor-grabbing"
                drag={images.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.8}
                onDragEnd={handleDragEnd}
                onClick={(e) => e.stopPropagation()}
              />
            </AnimatePresence>

            {/* Pagination Dots — stripped of background/padding, floating cleanly */}
            {images.length > 1 && (
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(i);
                    }}
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-300 shadow-sm ${
                      i === currentIndex ? 'bg-white scale-110' : 'bg-white/40 hover:bg-white/70'
                    }`}
                    aria-label={`Go to image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
