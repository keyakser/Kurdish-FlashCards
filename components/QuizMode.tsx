
import React, { useState, useEffect, useMemo } from 'react';
import { Flashcard, Language } from '../types';
import { getTranslation } from '../services/translations';
import { CheckCircle2, XCircle, Trophy, ArrowRight, RotateCcw, X } from 'lucide-react';

interface Props {
  cards: Flashcard[];
  onClose: () => void;
  lang: Language;
}

const QuizMode: React.FC<Props> = ({ cards, onClose, lang }) => {
  const [shuffledCards, setShuffledCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const t = (k: string) => getTranslation(lang, k);

  // Initialize Quiz
  useEffect(() => {
    if (cards.length > 0) {
      const shuffled = [...cards].sort(() => Math.random() - 0.5);
      setShuffledCards(shuffled);
    }
  }, [cards]);

  // Generate options for the current card
  const options = useMemo(() => {
    if (shuffledCards.length === 0 || currentIndex >= shuffledCards.length) return [];
    
    const correct = shuffledCards[currentIndex].translation;
    const others = cards
      .filter(c => c.translation !== correct)
      .map(c => c.translation)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    return [correct, ...others].sort(() => Math.random() - 0.5);
  }, [shuffledCards, currentIndex, cards]);

  const handleOptionSelect = (option: string) => {
    if (selectedOption !== null) return; // Prevent multiple clicks

    const correct = shuffledCards[currentIndex].translation;
    setSelectedOption(option);
    
    if (option === correct) {
      setScore(s => s + 1);
      setIsCorrect(true);
    } else {
      setWrongCount(w => w + 1);
      setIsCorrect(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < shuffledCards.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setWrongCount(0);
    setFinished(false);
    setSelectedOption(null);
    setIsCorrect(null);
    setShuffledCards([...cards].sort(() => Math.random() - 0.5));
  };

  if (cards.length < 4) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
          <X size={32} />
        </div>
        <p className="text-xl font-bold text-charcoal dark:text-white">{t('quiz_empty')}</p>
        <button onClick={onClose} className="mt-8 px-6 py-2 bg-charcoal text-white rounded-full font-bold">{t('tour_back') || 'Back'}</button>
      </div>
    );
  }

  if (finished) {
    const total = shuffledCards.length;
    const percentage = Math.round((score / total) * 100);

    return (
      <div className="max-w-2xl mx-auto px-4 py-12 animate-fade-in text-center">
        <div className="mb-8 relative inline-block">
            <div className="w-32 h-32 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto">
                <Trophy size={64} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="absolute -top-2 -right-2 bg-yellow-400 text-charcoal text-xs font-black px-2 py-1 rounded-lg shadow-lg">
                {percentage}%
            </div>
        </div>

        <h2 className="text-3xl font-black mb-2 text-charcoal dark:text-white">
          {percentage >= 70 ? t('quiz_congrats') : t('quiz_keep_trying')}
        </h2>
        <p className="text-gray-500 mb-8">{t('quiz_score')}: {score} / {total}</p>

        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mb-12">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-emerald-100 dark:border-emerald-900/50">
                <p className="text-emerald-600 font-bold text-2xl mb-1">{score}</p>
                <p className="text-xs uppercase font-bold text-gray-400 tracking-widest">{t('quiz_correct')}</p>
            </div>
            <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/50">
                <p className="text-red-500 font-bold text-2xl mb-1">{wrongCount}</p>
                <p className="text-xs uppercase font-bold text-gray-400 tracking-widest">{t('quiz_wrong')}</p>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
                onClick={handleRestart}
                className="px-8 py-4 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
            >
                <RotateCcw size={20} /> {t('quiz_restart')}
            </button>
            <button 
                onClick={onClose}
                className="px-8 py-4 border-2 border-gray-200 dark:border-gray-700 text-charcoal dark:text-white rounded-full font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
            >
                {t('quiz_finish')}
            </button>
        </div>
      </div>
    );
  }

  const currentCard = shuffledCards[currentIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in">
        {/* Header / Progress */}
        <div className="flex justify-between items-center mb-8">
            <button onClick={onClose} className="text-gray-400 hover:text-charcoal dark:hover:text-white transition-colors">
                <X size={24} />
            </button>
            <div className="flex flex-col items-center">
                <span className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">{t('quiz_title')}</span>
                <div className="flex gap-2">
                    <span className="text-emerald-600 font-bold flex items-center gap-1 text-sm"><CheckCircle2 size={14}/> {score}</span>
                    <span className="text-red-500 font-bold flex items-center gap-1 text-sm"><XCircle size={14}/> {wrongCount}</span>
                </div>
            </div>
            <div className="text-xs font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-gray-500">
                {currentIndex + 1} / {shuffledCards.length}
            </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded-full mb-12 overflow-hidden">
            <div 
                className="h-full bg-emerald-500 transition-all duration-500 ease-out"
                style={{ width: `${((currentIndex + 1) / shuffledCards.length) * 100}%` }}
            />
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-xl border border-gray-100 dark:border-gray-700 text-center mb-8 transform transition-all duration-300">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2 block">Kurmanji</span>
            <h2 className="text-4xl md:text-5xl font-black text-charcoal dark:text-white mb-6">
                {currentCard?.kurdishWord}
            </h2>
            {selectedOption !== null && (
                <div className="animate-fade-in p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 mb-4 italic text-sm text-gray-500">
                    "{currentCard?.kurdishSentence}"
                </div>
            )}
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {options.map((option, idx) => {
                const isSelected = selectedOption === option;
                const isCorrectOption = option === currentCard.translation;
                
                let buttonStyle = "bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 hover:border-emerald-500";
                
                if (selectedOption !== null) {
                    if (isCorrectOption) buttonStyle = "bg-emerald-500 border-emerald-500 text-white";
                    else if (isSelected) buttonStyle = "bg-red-500 border-red-500 text-white";
                    else buttonStyle = "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 opacity-50";
                }

                return (
                    <button
                        key={idx}
                        disabled={selectedOption !== null}
                        onClick={() => handleOptionSelect(option)}
                        className={`p-6 rounded-2xl text-lg font-bold text-charcoal dark:text-white transition-all transform active:scale-95 ${buttonStyle}`}
                    >
                        {option}
                    </button>
                );
            })}
        </div>

        {/* Footer Actions */}
        {selectedOption !== null && (
            <div className="mt-12 flex justify-center animate-bounce-in">
                <button 
                    onClick={handleNext}
                    className="px-10 py-4 bg-charcoal dark:bg-white text-white dark:text-charcoal rounded-full font-black text-lg hover:scale-105 transition-all flex items-center gap-3 shadow-xl"
                >
                    {currentIndex === shuffledCards.length - 1 ? t('quiz_finish') : t('quiz_next')} 
                    <ArrowRight size={20} />
                </button>
            </div>
        )}
    </div>
  );
};

export default QuizMode;
