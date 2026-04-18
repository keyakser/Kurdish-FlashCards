import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  History as HistoryIcon, 
  Heart, 
  User as UserIcon, 
  Settings, 
  Download, 
  Sparkles, 
  Menu, 
  X,
  Loader2,
  LogOut,
  CheckCircle2,
  FileImage,
  FileText,
  Trash2,
  Palette,
  Lock,
  Mail,
  Facebook,
  Chrome, 
  Globe,
  Moon,
  Sun,
  Play,
  Crown,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Shield,
  Gamepad2,
  Flame,
  Languages,
  Apple,
  Copy,
  Share2
} from 'lucide-react';
import * as htmlToImage from 'html-to-image';
import JSZip from 'jszip';
import { jsPDF } from "jspdf";

import { generateFlashcards, generateIllustration } from './services/geminiService';
import { 
    getCurrentUser, 
    loginUser, 
    loginWithGoogle,
    loginWithFacebook,
    loginWithApple,
    logoutUser, 
    addToHistory,
    getHistory,
    clearHistory,
    deleteHistoryItem,
    getFavorites,
    toggleFavorite,
    upgradeUser,
    incrementUsage
} from './services/storageService';
import { LANGUAGES, getTranslation } from './services/translations';
import { Flashcard, User, ViewState, HistoryItem, Theme, Language, Plan, TourStep, Dialect } from './types';
import FlashcardItem from './components/FlashcardItem';
import LandingPage from './components/LandingPage';
import TourOverlay from './components/TourOverlay';
import Pricing from './components/Pricing';
import About from './components/About';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import QuizMode from './components/QuizMode';
import { ExportTemplate, EXPORT_DIMENSIONS } from './components/ExportTemplate';

type ExportJob = {
  type: 'PDF' | 'ZIP' | 'SINGLE_ZIP';
  cards: Flashcard[];
} | null;

function App() {
  // --- State Management ---
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [topic, setTopic] = useState('');
  const [dialect, setDialect] = useState<Dialect>('kurmanji');
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [quizCards, setQuizCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [favorites, setFavorites] = useState<Flashcard[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState<Language>('en');
  const [error, setError] = useState<string | null>(null);
  
  // Empty State Images
  const [historyImg, setHistoryImg] = useState<string | null>(localStorage.getItem('kurdicards_img_history'));
  const [favImg, setFavImg] = useState<string | null>(localStorage.getItem('kurdicards_img_fav'));
  const [generatingHistoryImg, setGeneratingHistoryImg] = useState(false);
  const [generatingFavImg, setGeneratingFavImg] = useState(false);

  // UI States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cardTheme, setCardTheme] = useState<Theme>(Theme.LIGHT);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  // Lang Selector State
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Favorites Page State
  const [favSearch, setFavSearch] = useState('');
  const [favSort, setFavSort] = useState<'newest' | 'oldest' | 'az' | 'za'>('newest');
  const [favSelected, setFavSelected] = useState<Set<string>>(new Set());
  const [favPage, setFavPage] = useState(0);
  const FAV_ITEMS_PER_PAGE = 9;
  
  // Export State
  const [exportJob, setExportJob] = useState<ExportJob>(null);
  const [isProcessingExport, setIsProcessingExport] = useState(false);
  const exportContainerRef = useRef<HTMLDivElement>(null);

  // Tour
  const [tourOpen, setTourOpen] = useState(false);

  // Refs
  const cardsRef = useRef<HTMLDivElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setHistory(getHistory());
    setFavorites(getFavorites());
    
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }

    // Check if Tour has been completed
    const tourDone = localStorage.getItem('kurdicards_tour_completed');
    if (!tourDone) {
        setTimeout(() => {
            setTourOpen(true);
            setView(ViewState.HOME); // Ensure we start at home
        }, 1500); // Small delay for smooth entry
    }
  }, []);

  // --- Effects ---
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
      const dir = LANGUAGES.find(l => l.code === lang)?.dir || 'ltr';
      document.documentElement.dir = dir;
  }, [lang]);

  // Navbar Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close lang menu on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
            setIsLangMenuOpen(false);
        }
    };
    
    if (isLangMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLangMenuOpen]);

  // Reset fav selection and page when view changes
  useEffect(() => {
      if (view !== ViewState.FAVORITES) {
          setFavSelected(new Set());
          setFavPage(0);
          setFavSearch('');
      }
  }, [view]);

  // Generate Empty State Illustrations
  useEffect(() => {
    if (view === ViewState.HISTORY && history.length === 0 && !historyImg && !generatingHistoryImg) {
        setGeneratingHistoryImg(true);
        generateIllustration("A stylized 3D illustration of a vintage history book and an hourglass, representing time and learning. Soft, warm lighting, pastel colors, minimalist style, centered composition.")
            .then(img => {
                setHistoryImg(img);
                localStorage.setItem('kurdicards_img_history', img);
            })
            .catch(e => console.error(e))
            .finally(() => setGeneratingHistoryImg(false));
    }
  }, [view, history.length, historyImg, generatingHistoryImg]);

  useEffect(() => {
    if (view === ViewState.FAVORITES && favorites.length === 0 && !favImg && !generatingFavImg) {
        setGeneratingFavImg(true);
        generateIllustration("A stylized 3D illustration of a golden treasure chest filled with glowing gems, representing favorite discoveries. Soft, magical lighting, pastel colors, minimalist style, centered composition.")
            .then(img => {
                setFavImg(img);
                localStorage.setItem('kurdicards_img_fav', img);
            })
            .catch(e => console.error(e))
            .finally(() => setGeneratingFavImg(false));
    }
  }, [view, favorites.length, favImg, generatingFavImg]);

  // --- Export Processor Effect ---
  useEffect(() => {
      if (!exportJob || !exportContainerRef.current || isProcessingExport) return;

      const process = async () => {
          setIsProcessingExport(true);
          try {
              // Allow DOM to render the export templates
              await new Promise(resolve => setTimeout(resolve, 500)); 

              const container = exportContainerRef.current;
              if (!container) throw new Error("Export container lost");

              const cardElements = Array.from(container.children) as HTMLElement[];
              
              if (exportJob.type === 'PDF') {
                  const doc = new jsPDF({
                      orientation: 'portrait',
                      unit: 'px',
                      format: [EXPORT_DIMENSIONS.width, EXPORT_DIMENSIONS.height],
                      compress: true 
                  });

                  for (let i = 0; i < cardElements.length; i++) {
                      const dataUrl = await htmlToImage.toJpeg(cardElements[i], { 
                          quality: 0.6,
                          pixelRatio: 1, 
                          width: EXPORT_DIMENSIONS.width,
                          height: EXPORT_DIMENSIONS.height,
                          backgroundColor: '#ffffff'
                      });
                      
                      if (i > 0) doc.addPage();
                      doc.addImage(dataUrl, 'JPEG', 0, 0, EXPORT_DIMENSIONS.width, EXPORT_DIMENSIONS.height, undefined, 'FAST');
                  }
                  
                  const title = view === ViewState.FAVORITES ? 'favorites' : 'deck';
                  doc.save(`kurdicards_${title}.pdf`);

              } else if (exportJob.type === 'ZIP' || exportJob.type === 'SINGLE_ZIP') {
                  const zip = new JSZip();
                  const folder = zip.folder("kurdicards_export");

                  for (let i = 0; i < cardElements.length; i += 2) {
                      const frontEl = cardElements[i];
                      const backEl = cardElements[i+1];
                      const cardIndex = Math.floor(i / 2);
                      const card = exportJob.cards[cardIndex];
                      
                      if (frontEl && folder) {
                          const frontData = await htmlToImage.toJpeg(frontEl, { 
                              quality: 0.6, 
                              pixelRatio: 1,
                              width: EXPORT_DIMENSIONS.width, 
                              height: EXPORT_DIMENSIONS.height,
                              backgroundColor: '#ffffff'
                          });
                          folder.file(`${card.kurdishWord}_front.jpg`, frontData.split(',')[1], {base64: true});
                      }
                      if (backEl && folder) {
                          const base64BackData = await htmlToImage.toJpeg(backEl, { 
                              quality: 0.6, 
                              pixelRatio: 1,
                              width: EXPORT_DIMENSIONS.width, 
                              height: EXPORT_DIMENSIONS.height,
                              backgroundColor: '#ffffff'
                          });
                          folder.file(`${card.kurdishWord}_back.jpg`, base64BackData.split(',')[1], {base64: true});
                      }
                  }

                  if (folder) {
                    const content = await zip.generateAsync({type:"blob"});
                    const url = window.URL.createObjectURL(content);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = exportJob.type === 'SINGLE_ZIP' ? `kurdicards_${exportJob.cards[0].kurdishWord}.zip` : "kurdicards_batch.zip";
                    a.click();
                  }
              }
              
              incrementUsage('download');
              setUser(getCurrentUser());

          } catch (e) {
              console.error("Export failed", e);
              setError("Export failed. Please try again.");
          } finally {
              setIsProcessingExport(false);
              setExportJob(null);
          }
      };

      process();
  }, [exportJob, view]);

  // --- Helpers ---
  const t = (key: string) => getTranslation(lang, key);

  // --- Handlers ---

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    if (user && user.plan === 'FREE' && user.generationsToday >= 3) {
        setError(t('gen_daily_limit'));
        setView(ViewState.PRICING);
        return;
    }

    setLoading(true);
    setError(null);
    try {
      const generated = await generateFlashcards(topic, dialect);
      const newCards: Flashcard[] = generated.map((g, i) => ({
        ...g,
        id: Date.now().toString() + i,
        topic: topic,
        dialect: dialect,
        isFavorite: false,
        createdAt: Date.now()
      }));
      
      setCards(newCards);
      addToHistory(topic, newCards.length);
      setHistory(getHistory());
      incrementUsage('generation');
      setUser(getCurrentUser()); 
      
    } catch (err) {
      console.error(err);
      setError(t('gen_error'));
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (sourceCards: Flashcard[]) => {
      if (sourceCards.length < 4) {
          setError(t('quiz_empty'));
          return;
      }
      setQuizCards(sourceCards);
      setView(ViewState.QUIZ);
      incrementUsage('quiz');
      setUser(getCurrentUser());
  };

  const handleLogin = async (provider: 'email' | 'google' | 'facebook' | 'apple') => {
      setLoading(true);
      let u: User | null = null;
      if (provider === 'email') u = loginUser('user@example.com');
      if (provider === 'google') u = await loginWithGoogle();
      if (provider === 'facebook') u = await loginWithFacebook();
      if (provider === 'apple') u = await loginWithApple();
      
      setUser(u);
      setLoading(false);
      setShowLoginModal(false);
  };

  const handleLogout = () => {
      logoutUser();
      setUser(null);
      setView(ViewState.HOME);
  };

  const getExportData = (explicitSelection?: Flashcard[]) => {
      if (explicitSelection && explicitSelection.length > 0) return explicitSelection;
      if (view === ViewState.FAVORITES && favSelected.size > 0) {
          return favorites.filter(f => favSelected.has(f.id));
      }
      return view === ViewState.FAVORITES ? favorites : cards;
  };

  const handleExportPDF = (explicitSelection?: Flashcard[]) => {
      const data = getExportData(explicitSelection);
      if (data.length === 0) return;
      setExportJob({ type: 'PDF', cards: data });
  };

  const handleExportCSV = (explicitSelection?: Flashcard[]) => {
      const data = getExportData(explicitSelection);
      if (data.length === 0) return;

      const headers = ["Word", "Transliteration", "Translation", "Sentence", "Sentence Transliteration", "Sentence Translation"];
      const rows = data.map(c => [
          c.kurdishWord, 
          c.kurdishWordTransliteration || '', 
          c.translation, 
          c.kurdishSentence, 
          c.kurdishSentenceTransliteration || '',
          c.sentenceTranslation
      ]);
      const csvContent = "data:text/csv;charset=utf-8," 
          + headers.join(",") + "\n" 
          + rows.map(e => e.join(",")).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `kurdicards_${view === ViewState.FAVORITES ? 'favorites' : 'deck'}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      incrementUsage('download');
      setUser(getCurrentUser());
  };

  const handleExportImages = (explicitSelection?: Flashcard[]) => {
      const data = getExportData(explicitSelection);
      if (data.length === 0) return;
      setExportJob({ type: 'ZIP', cards: data });
  };

  const handleSingleExport = (card: Flashcard) => {
      setExportJob({ type: 'SINGLE_ZIP', cards: [card] });
  }

  const handleCardUpdate = (updated: Flashcard) => {
      if (view === ViewState.FAVORITES) {
          const newFavs = favorites.map(f => f.id === updated.id ? updated : f);
          setFavorites(newFavs);
          localStorage.setItem('kurdicards_favorites', JSON.stringify(newFavs));
      } else {
          const newCards = cards.map(c => c.id === updated.id ? updated : c);
          setCards(newCards);
      }
  };

  const handleFavSelect = (id: string, selected: boolean) => {
      const newSet = new Set(favSelected);
      if (selected) newSet.add(id);
      else newSet.delete(id);
      setFavSelected(newSet);
  };

  const handleBatchRemove = () => {
      const remaining = favorites.filter(f => !favSelected.has(f.id));
      setFavorites(remaining);
      localStorage.setItem('kurdicards_favorites', JSON.stringify(remaining));
      setFavSelected(new Set());
  };

  const handleRestartTour = () => {
      setTourOpen(true);
      setView(ViewState.HOME);
  };

  const tourSteps: TourStep[] = [
    { targetId: '', titleKey: 'tour_welcome_title', contentKey: 'tour_welcome_desc' },
    { targetId: 'lang-selector', titleKey: 'tour_lang_title', contentKey: 'tour_lang_desc' },
    { targetId: 'tour-demo-card', titleKey: 'tour_demo_title', contentKey: 'tour_demo_desc' },
    { targetId: 'nav-generate', titleKey: 'tour_nav_gen_title', contentKey: 'tour_nav_gen_desc' },
    { targetId: 'gen-input', titleKey: 'tour_gen_title', contentKey: 'tour_gen_desc' },
    { targetId: 'export-tools', titleKey: 'tour_export_title', contentKey: 'tour_export_intro_desc' },
  ];

  const handleTourStepChange = (index: number) => {
      if (index >= 4) {
          setView(ViewState.GENERATE);
      } else {
          setView(ViewState.HOME);
      }
  };

  // --- Views Render ---

  const renderHome = () => (
      <LandingPage 
        setView={setView} 
        darkMode={darkMode} 
        lang={lang} 
        onUserUpdate={(u) => setUser(u)} 
        onStartQuiz={startQuiz}
      />
  );

  const renderGenerate = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 w-full min-h-[60vh]">
      <div className="max-w-3xl mx-auto mb-16" id="gen-input">
        <div className="relative flex items-center glass rounded-full p-2 shadow-lg shadow-emerald-500/10 focus-within:ring-4 focus-within:ring-emerald-500/20 transition-all duration-500">
          <div className="pl-6 pr-2 border-r border-gray-200/50 dark:border-gray-700/50 h-10 flex items-center">
             <select 
                value={dialect}
                onChange={(e) => setDialect(e.target.value as Dialect)}
                className="bg-transparent text-sm font-bold text-gray-700 dark:text-gray-200 outline-none cursor-pointer appearance-none pr-4 tracking-wide"
                style={{ backgroundImage: 'none' }}
             >
                 <option value="kurmanji">Kurmanji</option>
                 <option value="sorani">Sorani</option>
                 <option value="zazaki">Zazaki</option>
             </select>
             <ChevronRight size={14} className="text-gray-400 rotate-90 ml-[-12px] pointer-events-none" />
          </div>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t('input_placeholder')}
            className="flex-1 px-6 py-4 text-lg bg-transparent border-none outline-none text-charcoal dark:text-white placeholder-gray-400 font-medium"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="m-1 p-4 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-full hover:shadow-lg hover:shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          </button>
        </div>
        {error && <p className="text-red-500 mt-4 text-center font-medium animate-fade-in">{error}</p>}
      </div>

      {cards.length > 0 && (
          <div className="animate-fade-in-up space-y-12">
              <div className="flex flex-wrap justify-between items-center gap-6 glass p-6 rounded-3xl" id="export-tools">
                  <div className="flex items-center gap-3">
                      <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">{t('tour_export_title')}</span>
                      <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 mx-2"></div>
                      <button onClick={() => handleExportPDF()} className="p-3 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-xl text-gray-600 dark:text-gray-300 transition-all hover:scale-110" title="PDF"><FileText size={20}/></button>
                      <button onClick={() => handleExportCSV()} className="p-3 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-xl text-gray-600 dark:text-gray-300 transition-all hover:scale-110" title="CSV"><FileImage size={20}/></button>
                      <button onClick={() => handleExportImages()} className="p-3 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-xl text-gray-600 dark:text-gray-300 transition-all hover:scale-110" title="Images (ZIP)"><Download size={20}/></button>
                  </div>
                  <div className="flex items-center gap-6">
                      {cards.length >= 4 && (
                          <button 
                            onClick={() => startQuiz(cards)}
                            className="flex items-center gap-2 px-6 py-3 bg-emerald-100/50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-2xl font-bold text-sm hover:bg-emerald-200/50 transition-all hover:-translate-y-1"
                          >
                            <Gamepad2 size={18} /> {t('nav_quiz')}
                          </button>
                      )}
                      <div className="flex items-center gap-3">
                          <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">Theme</span>
                          <div className="flex gap-2 bg-gray-100/50 dark:bg-gray-800/50 p-1.5 rounded-full">
                              <button onClick={() => setCardTheme(Theme.LIGHT)} className={`w-6 h-6 rounded-full border border-gray-200 transition-all duration-300 ${cardTheme===Theme.LIGHT ? 'ring-2 ring-emerald-500 scale-110 bg-white' : 'bg-white hover:scale-110'}`} />
                              <button onClick={() => setCardTheme(Theme.MINT)} className={`w-6 h-6 rounded-full border border-emerald-200 transition-all duration-300 ${cardTheme===Theme.MINT ? 'ring-2 ring-emerald-500 scale-110 bg-emerald-100' : 'bg-emerald-100 hover:scale-110'}`} />
                              <button onClick={() => setCardTheme(Theme.ORANGE)} className={`w-6 h-6 rounded-full border border-orange-200 transition-all duration-300 ${cardTheme===Theme.ORANGE ? 'ring-2 ring-emerald-500 scale-110 bg-orange-100' : 'bg-orange-100 hover:scale-110'}`} />
                              <button onClick={() => setCardTheme(Theme.CHARCOAL)} className={`w-6 h-6 rounded-full border border-gray-600 transition-all duration-300 ${cardTheme===Theme.CHARCOAL ? 'ring-2 ring-emerald-500 scale-110 bg-gray-800' : 'bg-gray-800 hover:scale-110'}`} />
                          </div>
                      </div>
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000" ref={cardsRef}>
                  {cards.map((card, index) => (
                      <div key={card.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 100}ms` }}>
                        <FlashcardItem 
                            card={card} 
                            theme={cardTheme}
                            lang={lang}
                            onToggleFav={() => setFavorites(getFavorites())}
                            onDownload={handleSingleExport}
                            onUpdate={handleCardUpdate}
                        />
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );

  const renderHistory = () => (
      <div className="max-w-5xl mx-auto px-4 pt-32 pb-12 min-h-[60vh]">
          <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-charcoal to-gray-600 dark:from-white dark:to-gray-400 mb-2">{t('history_title')}</h2>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Your learning journey timeline</p>
              </div>
              {history.length > 0 && (
                  <button onClick={() => {clearHistory(); setHistory([]);}} className="text-red-500 text-sm font-bold hover:bg-red-50 px-4 py-2 rounded-xl transition-colors">{t('history_clear')}</button>
              )}
          </div>
          {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 glass rounded-3xl">
                {historyImg ? (
                    <img src={historyImg} alt="History Empty" className="w-72 h-72 object-contain mb-8 animate-float" />
                ) : (
                    <div className="w-64 h-64 mb-8 flex items-center justify-center bg-gray-50/50 dark:bg-gray-800/50 rounded-full backdrop-blur-sm">
                       {generatingHistoryImg ? <Loader2 className="animate-spin text-emerald-500" size={48}/> : <HistoryIcon size={64} className="text-gray-300 dark:text-gray-600" />}
                    </div>
                )}
                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">{generatingHistoryImg ? "Creating a unique illustration..." : t('history_empty')}</p>
              </div>
          ) : (
              <div className="grid grid-cols-1 gap-4">
                  {history.map((item, index) => (
                      <div key={item.id} className="group flex items-center justify-between p-6 glass-card hover:border-emerald-500/30 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                          <div className="flex items-center gap-6">
                              <div className="w-14 h-14 rounded-2xl bg-emerald-100/50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                                  <HistoryIcon size={24} />
                              </div>
                              <div>
                                  <h3 className="text-xl font-bold text-charcoal dark:text-white mb-1 group-hover:text-emerald-600 transition-colors">{item.topic}</h3>
                                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{new Date(item.date).toLocaleDateString()} • {item.wordCount} Cards</p>
                              </div>
                          </div>
                          <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-4 group-hover:translate-x-0">
                             <button 
                                onClick={() => {
                                    setTopic(item.topic); 
                                    setView(ViewState.GENERATE);
                                    handleGenerate(); 
                                }} 
                                className="p-3 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors"
                                title="Regenerate"
                             >
                                 <Play size={20} />
                             </button>
                             <button 
                                onClick={() => {
                                    setHistory(deleteHistoryItem(item.id));
                                }}
                                className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                title="Delete"
                             >
                                 <Trash2 size={20} />
                             </button>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </div>
  );

  const renderFavorites = () => {
      const filteredFavs = favorites.filter(f => {
          const query = favSearch.toLowerCase();
          return f.kurdishWord.toLowerCase().includes(query) || 
                 f.translation.toLowerCase().includes(query) ||
                 f.topic.toLowerCase().includes(query);
      });

      const sortedFavs = [...filteredFavs].sort((a, b) => {
          switch(favSort) {
              case 'az': return a.kurdishWord.localeCompare(b.kurdishWord);
              case 'za': return b.kurdishWord.localeCompare(a.kurdishWord);
              case 'oldest': return a.createdAt - b.createdAt;
              case 'newest': 
              default: return b.createdAt - a.createdAt;
          }
      });

      const totalPages = Math.ceil(sortedFavs.length / FAV_ITEMS_PER_PAGE);
      const displayFavs = sortedFavs.slice(favPage * FAV_ITEMS_PER_PAGE, (favPage + 1) * FAV_ITEMS_PER_PAGE);

      return (
        <div className="max-w-7xl mx-auto px-4 pt-32 pb-12 min-h-[60vh]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
                <div>
                    <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-charcoal to-gray-600 dark:from-white dark:to-gray-400 mb-2">{t('fav_title')}</h2>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Your personal collection of gems</p>
                </div>
                
                {favorites.length > 0 && (
                    <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
                            <input 
                                type="text" 
                                placeholder={t('search_fav_placeholder')} 
                                value={favSearch}
                                onChange={(e) => { setFavSearch(e.target.value); setFavPage(0); }}
                                className="pl-12 pr-10 py-3 rounded-2xl bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none w-full sm:w-64 transition-all shadow-sm backdrop-blur-sm"
                            />
                            {favSearch && (
                                <button 
                                    onClick={() => { setFavSearch(''); setFavPage(0); }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    aria-label="Clear search"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <select 
                                value={favSort}
                                onChange={(e) => setFavSort(e.target.value as any)}
                                className="pl-12 pr-10 py-3 rounded-2xl bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 text-sm focus:ring-4 focus:ring-emerald-500/10 outline-none appearance-none cursor-pointer w-full sm:w-auto backdrop-blur-sm font-medium"
                            >
                                <option value="newest">{t('sort_newest')}</option>
                                <option value="oldest">{t('sort_oldest')}</option>
                                <option value="az">{t('sort_az')}</option>
                                <option value="za">{t('sort_za')}</option>
                            </select>
                            <ArrowUpDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                        </div>
                        {favorites.length >= 4 && (
                            <button 
                                onClick={() => startQuiz(favorites)}
                                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/30 hover:-translate-y-1"
                            >
                                <Gamepad2 size={20} /> {t('nav_quiz')}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {favorites.length === 0 ? (
                 <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in glass rounded-3xl">
                    {favImg ? (
                        <img src={favImg} alt="Favorites Empty" className="w-72 h-72 object-contain mb-8 animate-float" />
                    ) : (
                        <div className="w-64 h-64 bg-gray-50/50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-8 backdrop-blur-sm">
                             {generatingFavImg ? <Loader2 className="animate-spin text-emerald-500" size={48} /> : <Heart size={64} className="text-gray-300 dark:text-gray-600" fill="currentColor" />}
                        </div>
                    )}
                    <h3 className="text-2xl font-bold text-charcoal dark:text-white mb-3">{t('fav_empty')}</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8 text-lg">{generatingFavImg ? "Creating a custom illustration..." : t('fav_empty_desc')}</p>
                    <button 
                        onClick={() => setView(ViewState.GENERATE)}
                        className="px-8 py-4 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95"
                    >
                        {t('fav_btn_generate')}
                    </button>
                 </div>
            ) : (
                <>
                    <div className={`sticky top-24 z-30 mb-8 transform transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${favSelected.size > 0 ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0 pointer-events-none absolute'}`}>
                        <div className="bg-charcoal/90 dark:bg-white/90 backdrop-blur-xl text-white dark:text-charcoal px-6 py-4 rounded-2xl flex items-center justify-between shadow-2xl mx-auto max-w-2xl border border-white/10">
                             <div className="flex items-center gap-4">
                                 <div className="w-8 h-8 flex items-center justify-center bg-emerald-500 rounded-full text-sm font-bold shadow-lg shadow-emerald-500/30">
                                     {favSelected.size}
                                 </div>
                                 <span className="text-sm font-bold tracking-wide">{t('batch_selected')}</span>
                             </div>
                             <div className="flex items-center gap-3">
                                 <button 
                                    onClick={handleBatchRemove}
                                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-red-500/20 hover:text-red-400 rounded-xl transition-colors text-sm font-bold"
                                 >
                                     <Trash2 size={18} /> {t('batch_delete')}
                                 </button>
                                 <button 
                                    onClick={() => handleExportPDF()} 
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors text-sm font-bold shadow-lg shadow-emerald-500/20"
                                 >
                                     <FileText size={18} /> PDF
                                 </button>
                                  <button 
                                    onClick={() => handleExportImages()} 
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors text-sm font-bold shadow-lg shadow-emerald-500/20"
                                 >
                                     <Download size={18} /> JPG
                                 </button>
                                 <button onClick={() => setFavSelected(new Set())} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                     <X size={20} />
                                 </button>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12 perspective-1000" ref={cardsRef}>
                        {displayFavs.map((card, index) => (
                            <div key={card.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                                <FlashcardItem 
                                    card={card}
                                    theme={cardTheme}
                                    lang={lang}
                                    onToggleFav={() => setFavorites(getFavorites())}
                                    onDownload={handleSingleExport} 
                                    onUpdate={handleCardUpdate}
                                    selectable={true}
                                    isSelected={favSelected.has(card.id)}
                                    onSelect={(checked) => handleFavSelect(card.id, checked)}
                                />
                            </div>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-6 mt-8 mb-16">
                            <button 
                                onClick={() => setFavPage(p => Math.max(0, p - 1))}
                                disabled={favPage === 0}
                                className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-30 hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-110 shadow-sm"
                            >
                                <ChevronLeft size={24} />
                            </button>
                            <span className="text-sm font-bold text-gray-500 tracking-widest">
                                {favPage + 1} / {totalPages}
                            </span>
                            <button 
                                onClick={() => setFavPage(p => Math.min(totalPages - 1, p + 1))}
                                disabled={favPage === totalPages - 1}
                                className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 disabled:opacity-30 hover:bg-white dark:hover:bg-gray-800 transition-all hover:scale-110 shadow-sm"
                            >
                                <ChevronRight size={24} />
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
      );
  };

  const renderPricing = () => (
      <Pricing setView={setView} lang={lang} onUserUpdate={(u) => setUser(u)} />
  );

  const renderAbout = () => (
      <About setView={setView} lang={lang} />
  );

  const renderQuiz = () => (
      <QuizMode 
        cards={quizCards} 
        onClose={() => {
            setView(cards.length > 0 ? ViewState.GENERATE : ViewState.FAVORITES);
            setQuizCards([]);
        }} 
        lang={lang} 
      />
  );

  const renderProfile = () => {
      if (!user) return (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center pt-20">
             <div className="w-28 h-28 bg-gray-100/50 dark:bg-gray-800/50 rounded-full mb-8 flex items-center justify-center backdrop-blur-sm animate-float">
                 <UserIcon size={56} className="text-gray-400" />
             </div>
             <h2 className="text-3xl font-black mb-3">{t('login_title')}</h2>
             <p className="text-gray-500 mb-10 max-w-md text-lg">{t('login_subtitle')}</p>
             <div className="flex flex-col gap-4 w-full max-w-xs">
                 <button onClick={() => handleLogin('google')} className="flex items-center justify-center gap-3 py-4 px-6 border border-gray-200 rounded-2xl hover:bg-gray-50 font-bold bg-white text-charcoal transition-all hover:scale-105 shadow-sm">
                     <Chrome size={22} /> {t('login_google')}
                 </button>
                 <button onClick={() => handleLogin('facebook')} className="flex items-center justify-center gap-3 py-4 px-6 bg-[#1877F2] text-white rounded-2xl hover:bg-[#1864d6] font-bold transition-all hover:scale-105 shadow-lg shadow-blue-500/30">
                     <Facebook size={22} /> {t('login_facebook')}
                 </button>
                 <button onClick={() => handleLogin('apple')} className="flex items-center justify-center gap-3 py-4 px-6 bg-black text-white rounded-2xl hover:bg-gray-900 font-bold transition-all hover:scale-105 shadow-lg shadow-black/20">
                     <Apple size={22} /> {t('login_apple')}
                 </button>
                 <button onClick={() => handleLogin('email')} className="flex items-center justify-center gap-3 py-4 px-6 bg-charcoal text-white rounded-2xl hover:bg-black font-bold transition-all hover:scale-105 shadow-lg shadow-black/20">
                     <Mail size={22} /> {t('login_email')}
                 </button>
             </div>
          </div>
      );

      return (
        <div className="max-w-3xl mx-auto px-4 pt-32 pb-12 min-h-[60vh]">
            <div className="glass-card rounded-3xl overflow-hidden animate-fade-in-up">
                <div className="h-40 bg-gradient-to-r from-emerald-500 to-teal-500 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    <div className="absolute -bottom-12 left-8">
                        <img src={user.avatarUrl} alt={user.name} className="w-28 h-28 rounded-full border-4 border-white dark:border-gray-800 bg-white shadow-xl" />
                    </div>
                </div>
                <div className="pt-16 px-8 pb-8">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h2 className="text-3xl font-black text-charcoal dark:text-white mb-1">{user.name}</h2>
                            <p className="text-gray-500 font-medium">{user.email}</p>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <div className="px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest">
                                {user.plan} Plan
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500 font-bold">
                                <span className={`w-2.5 h-2.5 rounded-full ${user.streakCount > 0 ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-gray-300'}`}></span>
                                {user.streakCount} Day Streak
                            </div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                        <div className="p-6 bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center backdrop-blur-sm hover:bg-white/50 transition-colors">
                            <span className="text-4xl font-black text-charcoal dark:text-white mb-2">{user.generationsToday}</span>
                            <span className="text-xs uppercase font-bold text-gray-400 tracking-widest">{t('profile_generated')}</span>
                        </div>
                         <div className="p-6 bg-gray-50/50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center backdrop-blur-sm hover:bg-white/50 transition-colors">
                            <span className="text-4xl font-black text-charcoal dark:text-white mb-2">{user.downloadsToday}</span>
                            <span className="text-xs uppercase font-bold text-gray-400 tracking-widest">{t('profile_downloads')}</span>
                        </div>
                    </div>

                    {/* Referral Link Section */}
                    <div className="mb-10 p-6 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-3xl border border-emerald-100 dark:border-emerald-800/50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-lg">
                                <Share2 size={18} />
                            </div>
                            <h4 className="font-bold text-charcoal dark:text-white">Referral Program</h4>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Invite your friends to KurdiCards and earn extra generations!
                        </p>
                        <div className="flex gap-2">
                            <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-sm text-gray-500 truncate flex items-center">
                                {window.location.origin}/?ref={user.id}
                            </div>
                            <button 
                                onClick={() => {
                                    navigator.clipboard.writeText(`${window.location.origin}/?ref=${user.id}`);
                                    // Could add a toast here
                                }}
                                className="p-2 bg-charcoal dark:bg-white text-white dark:text-charcoal rounded-xl hover:scale-105 transition-transform"
                                title="Copy Link"
                            >
                                <Copy size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        {user.plan === 'FREE' && (
                            <button 
                                onClick={() => setView(ViewState.PRICING)}
                                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-2xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Crown size={20} /> {t('plan_upgrade')}
                            </button>
                        )}
                         {user.institutionId && (
                             <button 
                                onClick={() => setView(ViewState.ADMIN)}
                                className="w-full py-4 bg-charcoal dark:bg-white text-white dark:text-charcoal font-bold rounded-2xl hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Shield size={20} /> {t('inst_feat_admin')}
                            </button>
                        )}
                        <button 
                            onClick={handleLogout}
                            className="w-full py-4 border-2 border-gray-100 dark:border-gray-700 text-red-500 font-bold rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-100 transition-all flex items-center justify-center gap-2"
                        >
                            <LogOut size={20} /> {t('profile_logout')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      );
  };

  const renderContent = () => {
      switch(view) {
          case ViewState.GENERATE: return renderGenerate();
          case ViewState.HISTORY: return renderHistory();
          case ViewState.FAVORITES: return renderFavorites();
          case ViewState.PRICING: return renderPricing();
          case ViewState.PROFILE: return renderProfile();
          case ViewState.ADMIN: return user ? <AdminDashboard user={user} setView={setView} lang={lang} /> : renderHome();
          case ViewState.QUIZ: return renderQuiz();
          case ViewState.ABOUT: return renderAbout();
          case ViewState.HOME:
          default: return renderHome();
      }
  };

  return (
    <div className={`min-h-screen bg-cream dark:bg-gray-900 transition-colors duration-700 font-sans selection:bg-emerald-200 dark:selection:bg-emerald-900 text-charcoal dark:text-gray-100 ${darkMode ? 'dark' : ''}`}>
      
      {/* --- Navbar --- */}
      <nav className={`fixed top-0 w-full z-40 transition-all duration-500 ${isScrolled ? 'bg-white/95 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 py-2 shadow-sm' : 'bg-transparent py-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <button onClick={() => setView(ViewState.HOME)} className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                K
              </div>
              <span className="font-black text-2xl tracking-tighter liquid-gradient-text">KurdiCards</span>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-2 bg-white dark:bg-gray-800/50 backdrop-blur-md p-1.5 rounded-full border border-gray-200 dark:border-gray-700/30 shadow-sm">
              <button 
                id="nav-generate"
                onClick={() => setView(ViewState.GENERATE)} 
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${view === ViewState.GENERATE ? 'bg-gray-100 dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm transform scale-105' : 'text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
              >
                {t('nav_generate')}
              </button>
              <button 
                onClick={() => setView(ViewState.HISTORY)} 
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${view === ViewState.HISTORY ? 'bg-gray-100 dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm transform scale-105' : 'text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
              >
                {t('nav_history')}
              </button>
               <button 
                onClick={() => setView(ViewState.FAVORITES)} 
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${view === ViewState.FAVORITES ? 'bg-gray-100 dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm transform scale-105' : 'text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
              >
                {t('nav_favorites')}
              </button>
              <button 
                onClick={() => setView(ViewState.PRICING)} 
                className={`px-5 py-2 rounded-full font-bold text-sm transition-all duration-300 ${view === ViewState.PRICING ? 'bg-gray-100 dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm transform scale-105' : 'text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
              >
                {t('nav_pricing')}
              </button>
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-4">
                 {/* Language Selector */}
                 <div className="relative" ref={langMenuRef}>
                    <button 
                        id="lang-selector"
                        onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                        className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors text-gray-700 dark:text-gray-300 flex items-center gap-2 font-bold text-xs uppercase tracking-wider border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                    >
                        <Globe size={18} />
                        <span>{lang}</span>
                    </button>
                    {isLangMenuOpen && (
                        <div className="absolute top-full right-0 mt-4 w-56 glass rounded-2xl shadow-xl border border-white/20 overflow-hidden py-2 animate-fade-in z-50">
                            {LANGUAGES.map(l => (
                                <button
                                    key={l.code}
                                    onClick={() => { setLang(l.code); setIsLangMenuOpen(false); }}
                                    className={`w-full text-left px-5 py-3 text-sm font-bold flex items-center gap-3 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-colors ${lang === l.code ? 'text-emerald-600' : 'text-charcoal dark:text-white'}`}
                                >
                                    <span className="text-xl">{l.flag}</span> {l.name}
                                </button>
                            ))}
                        </div>
                    )}
                 </div>

                 {/* Theme Toggle */}
                 <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className="p-2.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors text-gray-700 dark:text-gray-300 border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                 >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                 </button>

                 {/* User Profile */}
                 {user ? (
                     <button 
                        onClick={() => setView(ViewState.PROFILE)}
                        className="pl-1.5 pr-4 py-1.5 bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-full flex items-center gap-3 transition-all border border-gray-200 dark:border-gray-700/50 backdrop-blur-sm hover:shadow-md"
                     >
                         <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full bg-white shadow-sm" />
                         <span className="text-sm font-bold text-gray-900 dark:text-white max-w-[100px] truncate">{user.name}</span>
                     </button>
                 ) : (
                     <button 
                        onClick={() => setView(ViewState.PROFILE)}
                        className="px-6 py-2.5 bg-charcoal dark:bg-white text-white dark:text-charcoal rounded-full font-bold text-sm hover:scale-105 transition-all shadow-lg shadow-charcoal/20 dark:shadow-white/10"
                     >
                         {t('nav_login')}
                     </button>
                 )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-4">
                 <button 
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-2 text-charcoal dark:text-white"
                 >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                 </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
            <div className="md:hidden absolute top-20 left-0 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-xl p-6 flex flex-col gap-3 animate-fade-in h-[calc(100vh-80px)] overflow-y-auto z-50">
                <button onClick={() => { setView(ViewState.GENERATE); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-left font-bold text-charcoal dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 text-lg">{t('nav_generate')}</button>
                <button onClick={() => { setView(ViewState.HISTORY); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-left font-bold text-charcoal dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 text-lg">{t('nav_history')}</button>
                <button onClick={() => { setView(ViewState.FAVORITES); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-left font-bold text-charcoal dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 text-lg">{t('nav_favorites')}</button>
                <button onClick={() => { setView(ViewState.PRICING); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-left font-bold text-charcoal dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 text-lg">{t('nav_pricing')}</button>
                <div className="h-px bg-gray-100 dark:bg-gray-800 my-4"></div>
                <div className="flex justify-between items-center p-4">
                    <span className="font-bold text-charcoal dark:text-white text-lg">Dark Mode</span>
                    <button onClick={() => setDarkMode(!darkMode)} className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full">{darkMode ? <Sun size={24}/> : <Moon size={24}/>}</button>
                </div>
                <div className="flex justify-between items-center p-4">
                     <span className="font-bold text-charcoal dark:text-white text-lg">Language</span>
                     <select 
                        value={lang} 
                        onChange={(e) => setLang(e.target.value as Language)}
                        className="bg-gray-100 dark:bg-gray-800 p-3 rounded-xl text-base outline-none font-bold"
                    >
                        {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                     </select>
                </div>
                 <div className="h-px bg-gray-100 dark:bg-gray-800 my-4"></div>
                 {user ? (
                     <button onClick={() => { setView(ViewState.PROFILE); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-left font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 flex items-center gap-4 text-lg">
                         <img src={user.avatarUrl} alt="" className="w-10 h-10 rounded-full"/>
                         {user.name}
                     </button>
                 ) : (
                     <button onClick={() => { setView(ViewState.PROFILE); setMobileMenuOpen(false); }} className="p-4 rounded-2xl text-center font-bold text-white bg-charcoal dark:bg-white dark:text-charcoal text-lg shadow-lg">
                         {t('nav_login')}
                     </button>
                 )}
            </div>
        )}
      </nav>

      {/* --- Main Content --- */}
      <main className="pt-0 min-h-screen flex flex-col">
          {renderContent()}
      </main>
      
      {/* --- Footer --- */}
      {view !== ViewState.QUIZ && <Footer setView={setView} lang={lang} />}

      {/* --- Tour --- */}
      <TourOverlay 
        steps={tourSteps}
        isOpen={tourOpen}
        onClose={() => setTourOpen(false)}
        onFinish={() => {
            setTourOpen(false);
            localStorage.setItem('kurdicards_tour_completed', 'true');
        }}
        onStepChange={handleTourStepChange}
        lang={lang}
      />

      {/* --- Export Hidden Container --- */}
      {isProcessingExport && exportJob && (
          <div className="fixed top-0 left-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none z-0">
             <div ref={exportContainerRef} className="flex flex-col">
                 {exportJob.cards.map((card, i) => (
                     <React.Fragment key={i}>
                         <ExportTemplate card={card} side="front" theme={cardTheme} />
                         <ExportTemplate card={card} side="back" theme={cardTheme} />
                     </React.Fragment>
                 ))}
             </div>
          </div>
      )}
      
      {/* --- Loading Overlay --- */}
      {isProcessingExport && (
          <div className="fixed inset-0 bg-black/60 z-[10000] flex items-center justify-center backdrop-blur-md animate-fade-in">
              <div className="bg-white dark:bg-gray-800 p-10 rounded-3xl flex flex-col items-center shadow-2xl animate-blob">
                  <Loader2 className="animate-spin text-emerald-500 mb-6" size={56} />
                  <p className="font-black text-xl text-charcoal dark:text-white mb-2">Exporting your deck...</p>
                  <p className="text-sm text-gray-500 font-medium">This might take a few seconds.</p>
              </div>
          </div>
      )}

    </div>
  );
}

export default App;
