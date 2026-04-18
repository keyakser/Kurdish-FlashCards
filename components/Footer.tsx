
import React from 'react';
import { ViewState, Language } from '../types';
import { getTranslation } from '../services/translations';
import { Mail, Instagram, Facebook, Twitter, Youtube } from 'lucide-react';

interface Props {
  setView: (view: ViewState) => void;
  lang: Language;
}

const Footer: React.FC<Props> = ({ setView, lang }) => {
  const t = (k: string) => getTranslation(lang, k);

  // Custom TikTok Icon SVG since it's not in standard Lucide React v0.294
  const TikTokIcon = ({ size = 20, className = "" }: { size?: number, className?: string }) => (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );

  return (
    <footer className="relative mt-auto w-full pt-20 pb-12 overflow-hidden">
         {/* Decorative Background Elements */}
         <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/50 dark:to-gray-900/50 pointer-events-none"></div>
         <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent"></div>

         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left rtl:text-right">
                <div className="col-span-1 md:col-span-2 flex flex-col items-center md:items-start">
                    <button onClick={() => setView(ViewState.HOME)} className="flex items-center gap-3 group mb-6">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                            K
                        </div>
                        <span className="font-black text-2xl tracking-tighter liquid-gradient-text">KurdiCards</span>
                    </button>
                    <p className="text-gray-600 dark:text-gray-400 max-w-sm leading-relaxed mb-8 font-medium">
                        {t('footer_desc')}
                    </p>
                    
                    {/* Social Media Icons */}
                    <div className="flex items-center gap-4">
                        {[Instagram, Facebook, Twitter, Youtube, TikTokIcon].map((Icon, i) => (
                            <a key={i} href="#" className="p-3 rounded-2xl bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:scale-110 transition-all shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700">
                                <Icon size={20} />
                            </a>
                        ))}
                    </div>
                </div>
                
                <div>
                    <h4 className="font-black text-lg mb-6 text-charcoal dark:text-white">{t('footer_prod')}</h4>
                    <ul className="space-y-4">
                        <li><button onClick={() => setView(ViewState.GENERATE)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">{t('nav_generate')}</button></li>
                        <li><button onClick={() => setView(ViewState.PRICING)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">{t('nav_pricing')}</button></li>
                        <li><button onClick={() => setView(ViewState.FAVORITES)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">{t('nav_favorites')}</button></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-black text-lg mb-6 text-charcoal dark:text-white">{t('footer_company')}</h4>
                    <ul className="space-y-4">
                        <li><button onClick={() => setView(ViewState.ABOUT)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">About</button></li>
                        <li><button onClick={() => setView(ViewState.TERMS)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">{t('footer_terms')}</button></li>
                        <li><button onClick={() => setView(ViewState.PRIVACY)} className="text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors hover:translate-x-1 inline-block">{t('footer_privacy')}</button></li>
                        <li className="flex items-center justify-center md:justify-start gap-2 pt-2 text-sm font-bold text-gray-500">
                            <Mail size={16} /> contact@kurdicards.com
                        </li>
                    </ul>
                </div>
            </div>
            
            <div className="mt-16 pt-8 border-t border-gray-200/50 dark:border-gray-700/50 text-center">
                <p className="text-gray-400 dark:text-gray-500 text-sm font-medium">
                    &copy; {new Date().getFullYear()} KurdiCards. All rights reserved. Crafted with <span className="text-red-500 animate-pulse">❤</span> for Kurdistan.
                </p>
            </div>
         </div>
      </footer>
  );
};

export default Footer;
