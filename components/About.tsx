
import React, { useState } from 'react';
import { Language, ViewState } from '../types';
import { getTranslation } from '../services/translations';
import { ArrowLeft, Sparkles, Globe, Zap, Heart } from 'lucide-react';

interface Props {
  setView: (view: ViewState) => void;
  lang: Language;
}

const About: React.FC<Props> = ({ setView, lang }) => {
  const t = (k: string) => getTranslation(lang, k);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 pt-32 pb-20 animate-fade-in">
      <button 
        onClick={() => setView(ViewState.HOME)}
        className="flex items-center gap-2 text-gray-400 hover:text-emerald-500 transition-all mb-12 hover:-translate-x-1 font-bold group"
      >
        <div className="p-2 rounded-full bg-white/50 dark:bg-gray-800/50 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
            <ArrowLeft size={20} />
        </div>
        {t('tour_back') || 'Back'}
      </button>

      <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-charcoal to-gray-600 dark:from-white dark:to-gray-400 mb-6 tracking-tight">
            {t('about_title')}
          </h1>
          <p className="text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400 font-bold max-w-3xl mx-auto leading-tight">
            {t('about_subtitle')}
          </p>
      </div>

      <div className="glass-card rounded-3xl p-8 md:p-12 mb-16">
        <p className="text-xl leading-relaxed text-gray-700 dark:text-gray-300 font-medium mb-8 first-letter:text-5xl first-letter:font-black first-letter:text-emerald-500 first-letter:mr-3 first-letter:float-left">
          {t('about_p1')}
        </p>
        <p className="text-xl leading-relaxed text-gray-700 dark:text-gray-300 font-medium">
          {t('about_p2')}
        </p>
      </div>
        
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 perspective-1000">
          <div className="group p-8 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-3xl border border-emerald-100 dark:border-emerald-800/50 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-emerald-500/30 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                  <Sparkles size={28} />
              </div>
              <h3 className="text-2xl font-black text-charcoal dark:text-white mb-3">{t('about_feat_ai')}</h3>
              <p className="text-gray-700 dark:text-gray-400 text-lg leading-relaxed">{t('about_feat_ai_desc')}</p>
          </div>

          <div className="group p-8 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-3xl border border-blue-100 dark:border-blue-800/50 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500">
                  <Globe size={28} />
              </div>
              <h3 className="text-2xl font-black text-charcoal dark:text-white mb-3">{t('about_feat_multi')}</h3>
              <p className="text-gray-700 dark:text-gray-400 text-lg leading-relaxed">{t('about_feat_multi_desc')}</p>
          </div>

           <div className="group p-8 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-3xl border border-amber-100 dark:border-amber-800/50 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-14 h-14 bg-amber-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-amber-500/30 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                  <Zap size={28} />
              </div>
              <h3 className="text-2xl font-black text-charcoal dark:text-white mb-3">Lightning Fast</h3>
              <p className="text-gray-700 dark:text-gray-400 text-lg leading-relaxed">Generate comprehensive flashcards in seconds, saving you hours of manual work.</p>
          </div>

          <div className="group p-8 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 rounded-3xl border border-rose-100 dark:border-rose-800/50 hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-500 hover:-translate-y-2">
              <div className="w-14 h-14 bg-rose-500 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-rose-500/30 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500">
                  <Heart size={28} />
              </div>
              <h3 className="text-2xl font-black text-charcoal dark:text-white mb-3">Made with Love</h3>
              <p className="text-gray-700 dark:text-gray-400 text-lg leading-relaxed">Crafted specifically for the Kurdish community to help preserve and share our beautiful language.</p>
          </div>
      </div>

      <div className="glass rounded-3xl p-10 text-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <p className="text-2xl font-bold text-charcoal dark:text-white mb-8 relative z-10">
            {t('about_p3')}
          </p>
          <button 
            onClick={() => setView(ViewState.GENERATE)}
            className="relative z-10 px-10 py-5 bg-emerald-600 text-white rounded-full font-black text-lg hover:bg-emerald-700 shadow-xl shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            {t('btn_get_started')}
          </button>
      </div>
    </div>
  );
};

export default About;
