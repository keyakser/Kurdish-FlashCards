
import React, { useState } from 'react';
import { ViewState, Language, User } from '../types';
import { CheckCircle2, Crown, Building, Users, ShieldCheck, Zap } from 'lucide-react';
import { getTranslation } from '../services/translations';
import { createInstitutionDemo } from '../services/storageService';

interface Props {
  setView: (view: ViewState) => void;
  lang: Language;
  onUserUpdate?: (user: User) => void;
}

const Pricing: React.FC<Props> = ({ setView, lang, onUserUpdate }) => {
  const t = (k: string) => getTranslation(lang, k);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  const handleDemoStart = (type: 'SMALL' | 'LARGE') => {
      const { adminUser } = createInstitutionDemo(type);
      
      if (onUserUpdate) {
          onUserUpdate(adminUser);
          setView(ViewState.ADMIN);
      } else {
          // Fallback if callback is missing (should not happen in main app)
          window.location.reload();
      }
  };

  const isYearly = billing === 'yearly';

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 animate-fade-in">
        <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-charcoal to-gray-600 dark:from-white dark:to-gray-400 mb-6 tracking-tight">{t('pricing_title')}</h2>
            <p className="text-xl text-emerald-600 dark:text-emerald-400 font-medium max-w-2xl mx-auto">{t('pricing_subtitle')}</p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-16">
            <div className="bg-gray-100/80 dark:bg-gray-800/50 backdrop-blur-md p-1.5 rounded-2xl inline-flex relative shadow-lg border border-gray-200 dark:border-gray-700">
                <div className={`w-1/2 h-full absolute top-0 left-0 bg-white dark:bg-gray-600 rounded-xl shadow-md transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${isYearly ? 'translate-x-full' : ''}`}></div>
                <button 
                onClick={() => setBilling('monthly')}
                className={`relative z-10 px-8 py-3 text-sm font-bold rounded-xl transition-colors duration-300 ${!isYearly ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                >
                {t('billing_monthly')}
                </button>
                <button 
                onClick={() => setBilling('yearly')}
                className={`relative z-10 px-8 py-3 text-sm font-bold rounded-xl transition-colors duration-300 flex items-center gap-2 ${isYearly ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                >
                {t('billing_yearly')}
                {isYearly && <span className="absolute -top-3 -right-3 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-black shadow-lg animate-bounce">{t('save_badge')}</span>}
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto mb-32 perspective-1000">
            {/* Free Plan */}
            <div className="bg-white dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-700/50 shadow-xl rounded-3xl p-8 flex flex-col hover:-translate-y-2 transition-transform duration-500 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1 bg-gray-200 dark:bg-gray-700"></div>
               <h3 className="text-2xl font-black text-charcoal dark:text-white mb-2">{t('plan_free')}</h3>
               <div className="text-5xl font-black mb-8 text-charcoal dark:text-white tracking-tight">$0</div>
               <ul className="space-y-5 mb-10 text-gray-700 dark:text-gray-300 flex-1 font-medium">
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_free_1')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_free_2')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_free_3')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_dark')}</li>
                 <li className="flex gap-3 items-center text-gray-400"><div className="p-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-300"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_free_4')}</li>
               </ul>
               <button onClick={() => setView(ViewState.GENERATE)} className="w-full py-4 rounded-2xl font-bold bg-gray-100 dark:bg-gray-800 text-charcoal dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover:scale-[1.02] active:scale-[0.98]">
                 {t('btn_get_started')}
               </button>
            </div>

            {/* Pro Plan */}
            <div className="bg-white dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-700/50 shadow-2xl rounded-3xl p-8 flex flex-col transform md:-translate-y-4 relative overflow-hidden ring-4 ring-emerald-500/20 z-10 hover:-translate-y-6 transition-transform duration-500">
               <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
               <div className="absolute top-4 right-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-emerald-500/30">{t('plan_most_popular')}</div>
               
               <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-2">{t('plan_pro')} <Zap size={20} className="fill-current" /></h3>
               <div className="text-5xl font-black mb-8 text-charcoal dark:text-white tracking-tight">
                   {isYearly ? '$49' : '$7'}
                   <span className="text-lg text-gray-500 dark:text-gray-400 font-bold ml-1">{isYearly ? t('per_year') : t('per_month')}</span>
               </div>
               <ul className="space-y-5 mb-10 text-gray-700 dark:text-gray-300 flex-1 font-medium">
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_pro_1')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_pro_2')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_pro_3')}</li>
                 <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_pro_4')}</li>
               </ul>
               <button onClick={() => setView(ViewState.LOGIN)} className="w-full py-4 rounded-2xl font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                 {t('plan_upgrade')}
               </button>
            </div>

            {/* Premium Plan */}
             <div className="glass-card rounded-3xl p-8 flex flex-col hover:-translate-y-2 transition-transform duration-500 relative overflow-hidden bg-charcoal dark:bg-black text-white border-0">
               <div className="absolute -right-20 -top-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-blob"></div>
               <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
               
               <div className="relative z-10 flex flex-col h-full">
                   <h3 className="text-2xl font-black text-emerald-400 mb-2 flex items-center gap-2">{t('plan_premium')} <Crown size={20} className="fill-current" /></h3>
                   <div className="text-5xl font-black mb-8 text-white tracking-tight">
                        {isYearly ? '$99' : '$12'}
                        <span className="text-lg text-gray-400 font-bold ml-1">{isYearly ? t('per_year') : t('per_month')}</span>
                   </div>
                   <ul className="space-y-5 mb-10 text-gray-300 flex-1 font-medium">
                     <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-white/10 text-emerald-400"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_prem_1')}</li>
                     <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-white/10 text-emerald-400"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_prem_2')}</li>
                     <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-white/10 text-emerald-400"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_prem_3')}</li>
                     <li className="flex gap-3 items-center"><div className="p-1 rounded-full bg-white/10 text-emerald-400"><CheckCircle2 size={16} strokeWidth={3}/></div> {t('price_feat_prem_4')}</li>
                   </ul>
                   <button onClick={() => setView(ViewState.LOGIN)} className="w-full py-4 rounded-2xl font-bold bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-all hover:scale-[1.02] active:scale-[0.98] backdrop-blur-sm">
                     {t('plan_upgrade')}
                   </button>
               </div>
            </div>
        </div>

        {/* --- Institutional Plans --- */}
        <div className="max-w-5xl mx-auto border-t border-gray-200 dark:border-gray-700 pt-20">
            <div className="text-center mb-16">
                 <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-6 shadow-lg shadow-blue-500/20">
                     <Building size={32} />
                 </div>
                 <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">{t('inst_title')}</h2>
                 <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-medium">{t('inst_subtitle')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Small Institution */}
                <div className="bg-white dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-700/50 shadow-xl p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8 hover:border-blue-300/50 transition-all hover:-translate-y-1 group">
                    <div className="flex-1">
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t('inst_plan_small')}</h3>
                        <div className="text-4xl font-black text-blue-600 dark:text-blue-400 mb-6 tracking-tight">$1,000<span className="text-sm text-gray-400 font-bold ml-1">/yr</span></div>
                        <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-400 font-medium">
                             <li className="flex gap-3 items-center"><Users size={18} className="text-blue-500"/> {t('inst_feat_users_25')}</li>
                             <li className="flex gap-3 items-center"><ShieldCheck size={18} className="text-blue-500"/> {t('inst_feat_admin')}</li>
                             <li className="flex gap-3 items-center"><CheckCircle2 size={18} className="text-blue-500"/> {t('inst_feat_support')}</li>
                        </ul>
                    </div>
                    <button 
                        onClick={() => handleDemoStart('SMALL')}
                        className="px-8 py-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold rounded-2xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all whitespace-nowrap group-hover:scale-105"
                    >
                        {t('inst_btn_demo')}
                    </button>
                </div>

                {/* Large Institution */}
                <div className="bg-white dark:bg-gray-800/40 backdrop-blur-md border border-gray-100 dark:border-gray-700/50 shadow-xl p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8 hover:border-blue-300/50 transition-all hover:-translate-y-1 group">
                     <div className="flex-1">
                        <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t('inst_plan_large')}</h3>
                        <div className="text-4xl font-black text-blue-600 dark:text-blue-400 mb-6 tracking-tight">$2,500<span className="text-sm text-gray-400 font-bold ml-1">/yr</span></div>
                        <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-400 font-medium">
                             <li className="flex gap-3 items-center"><Users size={18} className="text-blue-500"/> {t('inst_feat_users_250')}</li>
                             <li className="flex gap-3 items-center"><ShieldCheck size={18} className="text-blue-500"/> {t('inst_feat_admin')}</li>
                             <li className="flex gap-3 items-center"><CheckCircle2 size={18} className="text-blue-500"/> {t('inst_feat_analytics')}</li>
                        </ul>
                    </div>
                     <button 
                        onClick={() => handleDemoStart('LARGE')}
                        className="px-8 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all whitespace-nowrap shadow-lg shadow-blue-500/30 group-hover:scale-105"
                    >
                        {t('inst_btn_demo')}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Pricing;
