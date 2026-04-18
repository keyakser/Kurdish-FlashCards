
import React from 'react';
import { ViewState, Theme, Language, User, Flashcard } from '../types';
import { 
  Sparkles, 
  Globe, 
  Zap, 
  Moon, 
  Download, 
  History, 
  ArrowRight,
  Gamepad2,
  CheckCircle2,
  Trophy,
  Flame,
  Languages,
  Play
} from 'lucide-react';
import FlashcardItem from './FlashcardItem';
import Pricing from './Pricing';
import { getTranslation } from '../services/translations';
import { getCurrentUser } from '../services/storageService';

interface Props {
  setView: (view: ViewState) => void;
  darkMode: boolean;
  lang: Language;
  onUserUpdate?: (user: User) => void;
  onStartQuiz: (cards: Flashcard[]) => void;
}

const LandingPage: React.FC<Props> = ({ setView, darkMode, lang, onUserUpdate, onStartQuiz }) => {
  
  const t = (k: string) => getTranslation(lang, k);
  const user = getCurrentUser();

  // Dummy cards for preview and demo quiz
  const demoCards: Flashcard[] = [
    {
        id: 'demo-1',
        topic: 'Greetings',
        kurdishWord: 'Rojbaş',
        translation: 'Good Morning',
        kurdishSentence: 'Rojbaş heval, tu çawa yî?',
        sentenceTranslation: 'Good morning friend, how are you?',
        isFavorite: false,
        createdAt: Date.now()
    },
    {
        id: 'demo-2',
        topic: 'Greetings',
        kurdishWord: 'Spas',
        translation: 'Thank You',
        kurdishSentence: 'Gelek spas ji bo alîkariya te.',
        sentenceTranslation: 'Thank you very much for your help.',
        isFavorite: false,
        createdAt: Date.now()
    },
    {
        id: 'demo-3',
        topic: 'Greetings',
        kurdishWord: 'Çawa yî?',
        translation: 'How are you?',
        kurdishSentence: 'Merheba, tu çawa yî îro?',
        sentenceTranslation: 'Hello, how are you today?',
        isFavorite: false,
        createdAt: Date.now()
    },
    {
        id: 'demo-4',
        topic: 'Greetings',
        kurdishWord: 'Şevbaş',
        translation: 'Good Night',
        kurdishSentence: 'Şevbaş, xewnên xweş bibîne.',
        sentenceTranslation: 'Good night, have sweet dreams.',
        isFavorite: false,
        createdAt: Date.now()
    }
  ];

  const handleStartDemoQuiz = () => {
    onStartQuiz(demoCards);
  };

  return (
    <div className="w-full animate-fade-in">
      
      {/* --- Hero Section --- */}
      <section className="relative min-h-screen flex items-center pt-20 pb-32 overflow-hidden bg-cream dark:bg-gray-950 transition-colors duration-700">
        {/* Liquid Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-emerald-400/20 dark:bg-emerald-600/10 rounded-full mix-blend-multiply filter blur-[100px] animate-blob"></div>
            <div className="absolute top-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-teal-400/20 dark:bg-teal-600/10 rounded-full mix-blend-multiply filter blur-[100px] animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] bg-cyan-400/20 dark:bg-cyan-600/10 rounded-full mix-blend-multiply filter blur-[100px] animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="flex-1 text-center lg:text-left rtl:text-right">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-8 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                <div className="glass px-4 py-1.5 rounded-full flex items-center gap-2 border border-emerald-200/50 dark:border-emerald-800/50">
                  <Sparkles size={14} className="text-emerald-500 animate-pulse" /> 
                  <span className="text-xs font-bold tracking-wider uppercase text-emerald-700 dark:text-emerald-300">AI-Powered Learning V2.0</span>
                </div>
                {user && (
                    <div className={`glass px-4 py-1.5 rounded-full flex items-center gap-2 border transition-all ${user.streakCount > 0 ? 'border-orange-200/50 dark:border-orange-800/50 text-orange-600 dark:text-orange-400' : 'border-gray-200/50 dark:border-gray-700/50 text-gray-400'}`}>
                        <Flame size={14} className={user.streakCount > 0 ? 'animate-pulse text-orange-500' : ''} />
                        <span className="text-xs font-bold tracking-wider uppercase">{user.streakCount > 0 ? `${user.streakCount} ${t('streak_active')}` : t('streak_start')}</span>
                    </div>
                )}
              </div>
              
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-charcoal dark:text-white tracking-tighter mb-8 leading-[0.9] animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                <span className="liquid-gradient-text">Kurdish</span>
                <br/>
                <span className="relative inline-block">
                  {t('hero_title')}
                  <svg className="absolute w-full h-3 -bottom-1 left-0 text-emerald-400/30 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                  </svg>
                </span>
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                {t('hero_subtitle')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start rtl:justify-start animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                <button 
                  onClick={() => setView(ViewState.GENERATE)}
                  className="liquid-button group relative px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg overflow-hidden"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-500 to-teal-500 opacity-100 group-hover:opacity-90 transition-opacity"></div>
                  <div className="relative flex items-center justify-center gap-3">
                    {t('btn_get_started')} <ArrowRight size={20} className="rtl:rotate-180 group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
                
                <button 
                  onClick={() => setView(ViewState.ABOUT)}
                  className="liquid-button group px-8 py-4 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm text-charcoal dark:text-white border border-gray-200 dark:border-gray-700 rounded-2xl font-bold text-lg hover:bg-white dark:hover:bg-gray-800"
                >
                  <span className="group-hover:scale-105 inline-block transition-transform">{t('btn_learn_more')}</span>
                </button>
              </div>
            </div>

            {/* Hero Visual / Card Preview */}
            <div className="flex-1 w-full max-w-md lg:max-w-full flex justify-center lg:justify-end animate-float" style={{animationDelay: '0.5s'}}>
              <div className="relative w-full max-w-sm perspective-1000">
                {/* Decorative Elements */}
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-yellow-300/30 rounded-full mix-blend-multiply filter blur-2xl animate-blob"></div>
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-pink-300/30 rounded-full mix-blend-multiply filter blur-2xl animate-blob animation-delay-2000"></div>
                
                <div id="tour-demo-card" className="transform rotate-6 hover:rotate-0 transition-all duration-700 ease-out hover:scale-105">
                  <div className="glass rounded-3xl p-2 shadow-2xl shadow-emerald-500/20 border border-white/40 dark:border-gray-700/40">
                    <FlashcardItem 
                      idPrefix="demo"
                      card={demoCards[0]} 
                      theme={Theme.LIGHT}
                      lang={lang} 
                      onToggleFav={() => {}} 
                      onUpdate={() => {}} 
                    />
                  </div>
                </div>
                
                {/* Floating Badge */}
                <div className="absolute -bottom-6 -right-6 glass px-6 py-4 rounded-2xl flex items-center gap-4 animate-bounce-in shadow-lg">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <Zap size={20} fill="currentColor" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Generated in</p>
                        <p className="text-lg font-black text-charcoal dark:text-white">0.8s</p>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Features Section --- */}
      <section className="py-32 bg-white/50 dark:bg-gray-900/50 backdrop-blur-3xl transition-colors duration-700 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <span className="text-emerald-500 font-bold tracking-widest uppercase text-sm mb-2 block">Why KurdiCards?</span>
            <h2 className="text-4xl md:text-5xl font-bold text-charcoal dark:text-white mb-6 tracking-tight">{t('features_title')}</h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-medium">
              {t('features_desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Flame className="text-orange-500" size={28} />}
              title={t('streak_label')}
              desc={t('streak_desc')}
              delay={0}
            />
            <FeatureCard 
              icon={<Languages className="text-blue-500" size={28} />}
              title={t('about_feat_multi')}
              desc={t('about_feat_multi_desc')}
              delay={100}
            />
            <FeatureCard 
              icon={<Zap className="text-yellow-500" size={28} />}
              title={t('feat_gen_title')}
              desc={t('feat_gen_desc')}
              delay={200}
            />
            <FeatureCard 
              icon={<Gamepad2 className="text-red-500" size={28} />}
              title={t('quiz_title')}
              desc="Challenge your memory with interactive quizzes."
              delay={300}
            />
            <FeatureCard 
              icon={<Download className="text-emerald-500" size={28} />}
              title={t('feat_export_title')}
              desc={t('feat_export_desc')}
              delay={400}
            />
            <FeatureCard 
              icon={<History className="text-gray-500" size={28} />}
              title={t('feat_history_title')}
              desc={t('feat_history_desc')}
              delay={500}
            />
             <FeatureCard 
              icon={<Moon className="text-purple-500" size={28} />}
              title={t('feat_dark_title')}
              desc={t('feat_dark_desc')}
              delay={600}
            />
            <FeatureCard 
              icon={<Sparkles className="text-pink-500" size={28} />}
              title={t('feat_context_title')}
              desc={t('feat_context_desc')}
              delay={700}
            />
          </div>
        </div>
      </section>

      {/* --- Knowledge Test Highlight --- */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-emerald-900/5 dark:bg-emerald-900/20"></div>
        <div className="absolute -right-20 top-20 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -left-20 bottom-20 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white dark:bg-gray-800/50 backdrop-blur-xl rounded-[3rem] p-8 md:p-16 border border-gray-100 dark:border-gray-700/50 shadow-2xl">
            <div className="flex flex-col md:flex-row items-center gap-16">
                <div className="flex-1 order-2 md:order-1 relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl transform rotate-3 opacity-20 blur-lg"></div>
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-emerald-100 dark:border-emerald-800 relative z-10">
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex gap-3 items-center">
                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                            </div>
                            <div className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-wider">Quiz Mode</div>
                        </div>
                        <h4 className="text-2xl font-bold text-charcoal dark:text-white mb-6 text-center">What does "<span className="text-emerald-500">Rojbaş</span>" mean?</h4>
                        <div className="space-y-4">
                            <button className="w-full text-left p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all text-sm font-bold text-gray-700 dark:text-gray-300">Goodbye</button>
                            <button className="w-full text-left p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-sm font-bold text-charcoal dark:text-white flex justify-between items-center shadow-sm transform scale-[1.02]">
                                Good Morning <CheckCircle2 size={18} className="text-emerald-600" />
                            </button>
                            <button className="w-full text-left p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all text-sm font-bold text-gray-700 dark:text-gray-300">Thank you</button>
                        </div>
                    </div>
                </div>
                
                <div className="flex-1 order-1 md:order-2 text-center md:text-left rtl:text-right">
                    <h2 className="text-4xl md:text-5xl font-bold text-charcoal dark:text-white mb-8 leading-tight">
                        {t('quiz_promo_title_1')}<br/>
                        <span className="liquid-gradient-text">{t('quiz_promo_title_2')}</span>
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed font-light">
                        {t('quiz_promo_desc')}
                    </p>
                    <button 
                    onClick={handleStartDemoQuiz}
                    className="liquid-button px-10 py-5 bg-charcoal dark:bg-white text-white dark:text-charcoal rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-2xl shadow-charcoal/20 dark:shadow-none flex items-center justify-center gap-3 mx-auto md:mx-0"
                    >
                    <Play size={24} fill="currentColor" /> {t('inst_btn_demo')} Quiz
                    </button>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Pricing Section --- */}
      <section className="py-20 bg-white dark:bg-gray-950 transition-colors duration-700">
        <Pricing setView={setView} lang={lang} onUserUpdate={onUserUpdate} />
      </section>
    </div>
  );
};

const FeatureCard: React.FC<{icon: React.ReactNode, title: string, desc: string, delay: number}> = ({icon, title, desc, delay}) => (
  <div 
    className="bg-white dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-500 p-8 rounded-3xl flex flex-col items-start hover:-translate-y-2 group"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="w-14 h-14 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform duration-300 border border-gray-200 dark:border-gray-700">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-emerald-600 transition-colors">{title}</h3>
    <p className="text-gray-700 dark:text-gray-400 leading-relaxed text-sm font-medium">{desc}</p>
  </div>
);

export default LandingPage;
