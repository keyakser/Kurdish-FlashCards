
import React from 'react';
import { Flashcard, Theme } from '../types';

interface Props {
  card: Flashcard;
  side: 'front' | 'back';
  theme: Theme;
}

// Optimized dimensions for efficient PDF/JPG export
// 525x750 is roughly 3.5" x 5" at ~150 DPI.
// This significantly reduces the pixel count to ~0.4MP per image.
export const EXPORT_DIMENSIONS = {
  width: 525,
  height: 750
};

const getThemeColors = (theme: Theme) => {
    switch (theme) {
        case Theme.MINT:
            return {
                bg: 'bg-emerald-50',
                text: 'text-emerald-900',
                accent: 'text-emerald-600',
                border: 'border-emerald-200',
                subText: 'text-emerald-700/70'
            };
        case Theme.ORANGE:
             return {
                bg: 'bg-orange-50',
                text: 'text-orange-900',
                accent: 'text-orange-600',
                border: 'border-orange-200',
                subText: 'text-orange-800/70'
            };
        case Theme.CHARCOAL:
             return {
                bg: 'bg-gray-100', 
                text: 'text-gray-900',
                accent: 'text-gray-700',
                border: 'border-gray-400',
                subText: 'text-gray-600'
            };
        case Theme.LIGHT:
        default:
            return {
                bg: 'bg-white',
                text: 'text-gray-900',
                accent: 'text-emerald-600',
                border: 'border-gray-200',
                subText: 'text-gray-500'
            };
    }
};

// This component renders a static, optimized version of the card for export.
// It uses fixed pixel dimensions to ensure predictable output size.
export const ExportTemplate = React.forwardRef<HTMLDivElement, Props>(({ card, side, theme }, ref) => {
  const colors = getThemeColors(theme);
  
  return (
    <div 
      ref={ref}
      className={`${colors.bg} flex flex-col items-center relative overflow-hidden`}
      style={{
        width: `${EXPORT_DIMENSIONS.width}px`,
        height: `${EXPORT_DIMENSIONS.height}px`,
        padding: '24px', // Scaled down padding
        border: '8px solid', // Scaled down border
        borderColor: theme === Theme.CHARCOAL ? '#9ca3af' : '#e5e7eb',
        backgroundColor: theme === Theme.CHARCOAL ? '#f3f4f6' : (theme === Theme.LIGHT ? '#ffffff' : undefined)
      }}
    >
      {/* Main Content Container */}
      <div className="flex-1 flex flex-col items-center justify-center w-full text-center z-10">
        
        {side === 'front' ? (
            <>
                <span className={`text-xl font-bold tracking-widest uppercase mb-4 ${colors.accent}`}>Kurmanji</span>
                <h1 className={`text-6xl leading-tight font-bold mb-6 break-words w-full px-2 ${colors.text}`}>
                    {card.kurdishWord}
                </h1>
            </>
        ) : (
            <>
                <span className={`text-lg font-bold tracking-widest uppercase mb-3 ${colors.accent}`}>Meaning</span>
                <h2 className={`text-4xl leading-tight font-bold mb-8 break-words w-full px-2 ${colors.text}`}>
                    {card.translation}
                </h2>
                
                <div className="w-16 h-1 bg-gray-300 mb-8 rounded-full"></div>

                <div className="w-full space-y-4 px-2">
                    <p className={`text-2xl font-medium leading-snug ${colors.text}`}>
                        "{card.kurdishSentence}"
                    </p>
                    <p className={`text-xl italic ${colors.subText}`}>
                        {card.sentenceTranslation}
                    </p>
                </div>
            </>
        )}

      </div>

      {/* Branding Footer */}
      <div className="mt-auto pt-6 pb-1 opacity-50">
          <p className={`text-sm font-bold tracking-widest uppercase ${colors.text} flex items-center gap-2`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              KurdishCards
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
          </p>
      </div>

      {/* Subtle Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none z-0">
         <div className="absolute -top-[20%] -left-[20%] w-[80%] h-[80%] bg-current rounded-full blur-[100px]"></div>
         <div className="absolute -bottom-[20%] -right-[20%] w-[80%] h-[80%] bg-current rounded-full blur-[100px]"></div>
      </div>

    </div>
  );
});
