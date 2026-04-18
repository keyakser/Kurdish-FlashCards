
import React, { useState, useEffect } from 'react';
import { Flashcard, Theme, Language } from '../types';
import { Heart, ImageDown, Copy, CheckCircle2, Pencil, Save, X, BookOpen } from 'lucide-react';
import { toggleFavorite, isCardFavorite } from '../services/storageService';
import { getTranslation } from '../services/translations';

interface Props {
  card: Flashcard;
  theme?: Theme;
  lang: Language;
  onToggleFav: () => void;
  onDownload?: (card: Flashcard) => void;
  onUpdate: (updatedCard: Flashcard) => void;
  idPrefix?: string; 
  selectable?: boolean;
  isSelected?: boolean;
  onSelect?: (checked: boolean) => void;
}

const getThemeStyles = (theme: Theme) => {
    switch (theme) {
        case Theme.MINT:
            return {
                frontBg: 'bg-emerald-50',
                frontText: 'text-emerald-900',
                backBg: 'bg-emerald-100',
                backText: 'text-black', 
                accent: 'text-emerald-600',
                border: 'border-emerald-200',
                inputBg: 'bg-white',
                inputText: 'text-emerald-900',
                separator: 'border-emerald-200'
            };
        case Theme.ORANGE:
             return {
                frontBg: 'bg-orange-50',
                frontText: 'text-orange-900',
                backBg: 'bg-orange-100',
                backText: 'text-black',
                accent: 'text-orange-600',
                border: 'border-orange-200',
                inputBg: 'bg-white',
                inputText: 'text-orange-900',
                separator: 'border-orange-200'
            };
        case Theme.CHARCOAL:
             return {
                frontBg: 'bg-gray-100', 
                frontText: 'text-gray-900',
                backBg: 'bg-gray-200', 
                backText: 'text-black', 
                accent: 'text-gray-700',
                border: 'border-gray-400',
                inputBg: 'bg-white',
                inputText: 'text-gray-900',
                separator: 'border-gray-300'
            };
        case Theme.LIGHT:
        default:
            return {
                frontBg: 'bg-white dark:bg-gray-800',
                frontText: 'text-charcoal dark:text-white',
                backBg: 'bg-gray-50 dark:bg-gray-700', 
                backText: 'text-black dark:text-gray-100', 
                accent: 'text-emerald-600 dark:text-emerald-400',
                border: 'border-gray-100 dark:border-gray-700',
                inputBg: 'bg-gray-50 dark:bg-gray-900',
                inputText: 'text-charcoal dark:text-white',
                separator: 'border-gray-200 dark:border-gray-600'
            };
    }
};

const FlashcardItem: React.FC<Props> = ({ 
    card, 
    theme = Theme.LIGHT, 
    lang, 
    onToggleFav, 
    onDownload, 
    onUpdate, 
    idPrefix = "card",
    selectable = false,
    isSelected = false,
    onSelect 
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFav, setIsFav] = useState(card.isFavorite || isCardFavorite(card.id));
  const [copied, setCopied] = useState(false);
  
  // Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({
    kurdishWord: card.kurdishWord,
    translation: card.translation,
    kurdishSentence: card.kurdishSentence,
    sentenceTranslation: card.sentenceTranslation
  });

  const t = (k: string) => getTranslation(lang, k);

  // Sync state if prop changes
  useEffect(() => {
    setEditValues({
        kurdishWord: card.kurdishWord,
        translation: card.translation,
        kurdishSentence: card.kurdishSentence,
        sentenceTranslation: card.sentenceTranslation
    });
  }, [card]);

  const styles = getThemeStyles(theme);

  const handleFlip = () => {
    if (!isEditing) {
      setIsFlipped(!isFlipped);
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(card);
    setIsFav(!isFav);
    onToggleFav();
  };
  
  const handleDownloadClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onDownload) onDownload(card);
  }

  const handleCopy = (e: React.MouseEvent) => {
      e.stopPropagation();
      const text = `${card.kurdishWord}\n${card.translation}\n${card.kurdishSentence}\n${card.sentenceTranslation}`;
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };
  
  const handleEditClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsFlipped(false); 
      setIsEditing(true);
  };

  const handleSave = (e: React.MouseEvent) => {
      e.stopPropagation();
      const updatedCard = {
          ...card,
          ...editValues
      };
      onUpdate(updatedCard);
      setIsEditing(false);
  };

  const handleCancel = (e: React.MouseEvent) => {
      e.stopPropagation();
      setEditValues({
        kurdishWord: card.kurdishWord,
        translation: card.translation,
        kurdishSentence: card.kurdishSentence,
        sentenceTranslation: card.sentenceTranslation
      });
      setIsEditing(false);
  };

  const stopProp = (e: React.MouseEvent | React.ChangeEvent) => {
      e.stopPropagation();
  };

  const dialectLabel = card.dialect === 'sorani' ? 'Sorani' : (card.dialect === 'zazaki' ? 'Zazaki' : 'Kurmanji');

  return (
    <div 
      className="group w-full h-80 cursor-pointer perspective-1000 relative"
      onClick={handleFlip}
    >
      {selectable && (
          <div 
            className="absolute top-4 left-4 z-30" 
            onClick={stopProp}
          >
              <input 
                type="checkbox" 
                checked={isSelected}
                onChange={(e) => onSelect && onSelect(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
          </div>
      )}

      <div 
        className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped && !isEditing ? 'rotate-y-180' : ''}`}
      >
        
        {/* --- EDIT MODE OVERLAY --- */}
        {isEditing ? (
             <div className={`absolute w-full h-full z-20 ${styles.frontBg} rounded-2xl shadow-md border-2 border-emerald-500 p-4 flex flex-col`}>
                 <div className="flex justify-between items-center mb-2">
                     <span className={`text-xs font-bold uppercase ${styles.accent}`}>{t('tour_edit_title')}</span>
                     <div className="flex gap-2">
                         <button onClick={handleCancel} className="p-1 text-red-500 hover:bg-red-50 rounded-full" title="Cancel"><X size={18} /></button>
                         <button onClick={handleSave} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-full" title="Save"><Save size={18} /></button>
                     </div>
                 </div>
                 
                 <div className="space-y-2 flex-1 overflow-y-auto pr-1" onClick={stopProp}>
                     <div>
                         <label className="text-[10px] uppercase font-bold text-gray-400">Word</label>
                         <input 
                            type="text" 
                            value={editValues.kurdishWord}
                            onChange={(e) => setEditValues({...editValues, kurdishWord: e.target.value})}
                            className={`w-full p-2 text-sm rounded-lg border ${styles.border} ${styles.inputBg} ${styles.inputText} font-bold outline-none focus:ring-2 focus:ring-emerald-500`}
                         />
                     </div>
                     <div>
                         <label className="text-[10px] uppercase font-bold text-gray-400">{t('card_meaning')}</label>
                         <input 
                            type="text" 
                            value={editValues.translation}
                            onChange={(e) => setEditValues({...editValues, translation: e.target.value})}
                            className={`w-full p-2 text-sm rounded-lg border ${styles.border} ${styles.inputBg} ${styles.inputText} font-bold outline-none focus:ring-2 focus:ring-emerald-500`}
                         />
                     </div>
                      <div>
                         <label className="text-[10px] uppercase font-bold text-gray-400">Sentence</label>
                         <textarea 
                            rows={2}
                            value={editValues.kurdishSentence}
                            onChange={(e) => setEditValues({...editValues, kurdishSentence: e.target.value})}
                            className={`w-full p-2 text-xs rounded-lg border ${styles.border} ${styles.inputBg} ${styles.inputText} outline-none focus:ring-2 focus:ring-emerald-500`}
                         />
                     </div>
                     <div>
                         <label className="text-[10px] uppercase font-bold text-gray-400">Translation</label>
                         <textarea 
                            rows={2}
                            value={editValues.sentenceTranslation}
                            onChange={(e) => setEditValues({...editValues, sentenceTranslation: e.target.value})}
                            className={`w-full p-2 text-xs rounded-lg border ${styles.border} ${styles.inputBg} ${styles.inputText} outline-none focus:ring-2 focus:ring-emerald-500`}
                         />
                     </div>
                 </div>
             </div>
        ) : (
            /* --- DISPLAY MODE --- */
            <>
                {/* Front Side */}
                <div className={`absolute w-full h-full backface-hidden ${styles.frontBg} rounded-2xl shadow-md border ${styles.border} p-6 flex flex-col items-center justify-center text-center hover:shadow-lg transition-all ${isSelected ? 'ring-2 ring-emerald-500' : ''}`}>
                <div className="absolute top-4 right-4 z-10 flex gap-2">
                    <button 
                        id={idPrefix === 'demo' ? 'tour-edit' : undefined}
                        onClick={handleEditClick}
                        className="p-2 rounded-full bg-black/5 dark:bg-white/10 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-gray-700 transition-colors"
                        title="Edit"
                    >
                        <Pencil size={18} />
                    </button>
                    <button 
                    onClick={handleFavorite}
                    className={`p-2 rounded-full transition-colors ${isFav ? 'bg-red-50 dark:bg-red-900/30 text-red-500' : 'bg-black/5 dark:bg-white/10 text-gray-400 hover:bg-black/10 dark:hover:bg-gray-700'}`}
                    >
                    <Heart size={18} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    {onDownload && (
                        <button
                            onClick={handleDownloadClick}
                            className="p-2 rounded-full bg-black/5 dark:bg-white/10 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-gray-700 transition-colors"
                            title="Download JPG"
                        >
                            <ImageDown size={18} />
                        </button>
                    )}
                </div>
                
                <span className={`text-xs font-semibold tracking-widest ${styles.accent} uppercase mb-2`}>{dialectLabel}</span>
                <h2 className={`text-3xl md:text-4xl font-bold ${styles.frontText} mb-1 break-words w-full`}>{card.kurdishWord}</h2>
                {card.kurdishWordTransliteration && (
                    <p className={`text-sm italic font-medium opacity-60 ${styles.frontText} mb-4`}>{card.kurdishWordTransliteration}</p>
                )}
                <p className="text-xs text-gray-400 absolute bottom-4">{t('card_flip')}</p>
                </div>

                {/* Back Side */}
                <div className={`absolute w-full h-full backface-hidden rotate-y-180 ${styles.backBg} rounded-2xl shadow-md border ${styles.border} p-6 flex flex-col items-center justify-center text-center ${isSelected ? 'ring-2 ring-emerald-500' : ''}`}>
                <div className="flex-1 flex flex-col items-center justify-center w-full">
                    <span className={`text-xs font-semibold tracking-widest ${styles.accent} uppercase mb-1`}>{t('card_meaning')}</span>
                    <h3 className={`text-2xl font-bold mb-4 ${styles.backText} break-words w-full`}>{card.translation}</h3>
                    
                    <div className={`w-full border-t ${styles.separator} my-3`}></div>
                    
                    <div className="w-full">
                        <div className="flex items-center justify-center gap-1 mb-2 opacity-60">
                            <BookOpen size={12} className={styles.backText} />
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${styles.backText}`}>Example</span>
                        </div>
                        <p className={`text-lg font-medium ${styles.backText} mb-0 break-words leading-tight`}>"{card.kurdishSentence}"</p>
                        {card.kurdishSentenceTransliteration && (
                             <p className={`text-xs italic opacity-60 ${styles.backText} mb-1`}>{card.kurdishSentenceTransliteration}</p>
                        )}
                        <p className={`text-sm italic mt-1 ${theme === Theme.LIGHT ? 'text-black/60 dark:text-gray-300' : 'text-black/60'}`}>{card.sentenceTranslation}</p>
                    </div>
                </div>
                <div className="absolute top-4 right-4 z-10 flex gap-2">
                    <button 
                    onClick={handleFavorite}
                    className={`p-2 rounded-full transition-colors ${isFav ? 'bg-white/50 dark:bg-gray-800/50 text-red-500' : 'bg-white/50 dark:bg-gray-800/50 text-gray-400 hover:bg-white/80'}`}
                    >
                    <Heart size={18} fill={isFav ? "currentColor" : "none"} />
                    </button>
                    <button
                        onClick={handleCopy}
                        className="p-2 rounded-full bg-white/50 dark:bg-gray-800/50 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                    >
                        {copied ? <CheckCircle2 size={18} className="text-green-600"/> : <Copy size={18} />}
                    </button>
                </div>
                </div>
            </>
        )}
      </div>
    </div>
  );
};

export default FlashcardItem;
