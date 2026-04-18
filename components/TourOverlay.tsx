import React, { useState, useEffect } from 'react';
import { TourStep, Language } from '../types';
import { getTranslation } from '../services/translations';
import { X } from 'lucide-react';

interface Props {
  steps: TourStep[];
  isOpen: boolean;
  onClose: () => void;
  onFinish: () => void;
  onStepChange?: (index: number) => void;
  lang: Language;
}

const TourOverlay: React.FC<Props> = ({ steps, isOpen, onClose, onFinish, onStepChange, lang }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  // 1. Scroll to target ONLY when the step index changes or tour opens
  useEffect(() => {
    if (!isOpen) return;
    
    const step = steps[currentIndex];
    if (!step) return;
    
    const el = document.getElementById(step.targetId);
    if (el) {
      // Smooth scroll to the element
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentIndex, isOpen, steps]);

  // 2. Update rectangle position with retry mechanism for dynamic content
  useEffect(() => {
    if (!isOpen) return;

    let attempts = 0;
    const maxAttempts = 10; // Try for ~500ms

    const updateRect = () => {
      const step = steps[currentIndex];
      // If specific empty ID (welcome modal), stop trying
      if (step?.targetId === '') {
          setTargetRect(null);
          return;
      }

      const el = document.getElementById(step?.targetId || '');
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      } else {
        // If not found, try again briefly in case of render delay
        if (attempts < maxAttempts) {
            attempts++;
            setTimeout(updateRect, 50);
        } else {
            setTargetRect(null); // Fallback to centered modal
        }
      }
    };

    // Reset attempts when index changes
    attempts = 0;
    updateRect();

    const handleResizeOrScroll = () => {
        const step = steps[currentIndex];
        const el = document.getElementById(step?.targetId || '');
        if (el) {
             setTargetRect(el.getBoundingClientRect());
        }
    }

    // Use passive listeners to avoid blocking the main thread/scrolling
    window.addEventListener('scroll', handleResizeOrScroll, { passive: true });
    window.addEventListener('resize', handleResizeOrScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleResizeOrScroll);
      window.removeEventListener('resize', handleResizeOrScroll);
    };
  }, [currentIndex, isOpen, steps]);

  if (!isOpen) return null;

  const step = steps[currentIndex];
  const t = (k: string) => getTranslation(lang, k);

  const handleNext = () => {
      if (currentIndex < steps.length - 1) {
          const nextIndex = currentIndex + 1;
          setCurrentIndex(nextIndex);
          if (onStepChange) onStepChange(nextIndex);
      } else {
          onFinish();
          setCurrentIndex(0); // Reset for next time
      }
  };

  const handleBack = () => {
      if (currentIndex > 0) {
          const prevIndex = currentIndex - 1;
          setCurrentIndex(prevIndex);
          if (onStepChange) onStepChange(prevIndex);
      }
  };
  
  const handleSkip = () => {
      onClose();
      setCurrentIndex(0);
  }

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none flex flex-col">
        {targetRect ? (
            <>
                {/* 4-Div Overlay Approach to mask the screen around the target */}
                {/* Top */}
                <div className="absolute bg-black/60 transition-all duration-200 ease-out pointer-events-auto" style={{ top: 0, left: 0, right: 0, height: targetRect.top }} />
                {/* Left */}
                <div className="absolute bg-black/60 transition-all duration-200 ease-out pointer-events-auto" style={{ top: targetRect.top, left: 0, width: targetRect.left, height: targetRect.height }} />
                {/* Right */}
                <div className="absolute bg-black/60 transition-all duration-200 ease-out pointer-events-auto" style={{ top: targetRect.top, right: 0, left: targetRect.right, height: targetRect.height }} />
                {/* Bottom */}
                <div className="absolute bg-black/60 transition-all duration-200 ease-out pointer-events-auto" style={{ top: targetRect.bottom, left: 0, right: 0, bottom: 0 }} />
                
                {/* Spotlight Border */}
                <div 
                    className="absolute border-4 border-emerald-500 rounded-lg transition-all duration-200 ease-out pointer-events-none shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                    style={{
                        top: targetRect.top - 4,
                        left: targetRect.left - 4,
                        width: targetRect.width + 8,
                        height: targetRect.height + 8
                    }}
                />

                {/* Tooltip */}
                <div 
                    className="absolute bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-xs pointer-events-auto transition-all duration-300 border border-gray-100 dark:border-gray-700 z-50"
                    style={{
                        // Attempt to position below, otherwise above if near bottom
                        top: targetRect.bottom + 20 > window.innerHeight - 200 ? targetRect.top - 240 : targetRect.bottom + 20,
                        left: Math.max(16, Math.min(window.innerWidth - 336, targetRect.left + targetRect.width / 2 - 160)),
                    }}
                >
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-charcoal dark:text-white">{t(step.titleKey)}</h3>
                        <button onClick={handleSkip} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X size={16} /></button>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 leading-relaxed">
                        {t(step.contentKey)}
                    </p>
                    
                    <div className="flex justify-between items-center mt-2">
                         <div className="flex gap-1">
                            {steps.map((_, i) => (
                                <div key={i} className={`w-2 h-2 rounded-full ${i === currentIndex ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
                            ))}
                        </div>
                        <div className="flex gap-2">
                            {currentIndex > 0 && (
                                <button onClick={handleBack} className="text-sm text-gray-500 hover:text-charcoal dark:hover:text-white px-3 py-1">
                                    Back
                                </button>
                            )}
                            <button onClick={handleNext} className="bg-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200 dark:shadow-none">
                                {currentIndex === steps.length - 1 ? t('tour_finish') : t('tour_next')}
                            </button>
                        </div>
                    </div>
                </div>
            </>
        ) : (
            /* Fallback Modal / Welcome Screen */
             <div className="absolute inset-0 bg-black/70 flex items-center justify-center pointer-events-auto z-[10000] backdrop-blur-sm animate-fade-in">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl max-w-md text-center shadow-2xl mx-4 border border-gray-100 dark:border-gray-700">
                     <h3 className="text-2xl font-bold mb-4 text-charcoal dark:text-white">{t(step.titleKey)}</h3>
                     <p className="text-gray-500 dark:text-gray-300 mb-8 leading-relaxed">{t(step.contentKey)}</p>
                     <div className="flex justify-center gap-4">
                         <button onClick={handleSkip} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-200 font-medium px-4">{t('tour_skip')}</button>
                         <button onClick={handleNext} className="bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 dark:shadow-none">
                             {currentIndex === 0 ? t('tour_start') : t('tour_next')}
                         </button>
                     </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default TourOverlay;