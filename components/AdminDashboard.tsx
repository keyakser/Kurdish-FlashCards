
import React, { useState, useEffect } from 'react';
import { User, Institution, Language, ViewState } from '../types';
import { getCurrentInstitution, getInstitutionUsers, addUserToInstitution } from '../services/storageService';
import { getTranslation } from '../services/translations';
import { Building2, Users, Plus, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';

interface Props {
    user: User;
    setView: (view: ViewState) => void;
    lang: Language;
}

const AdminDashboard: React.FC<Props> = ({ user, setView, lang }) => {
    const [institution, setInstitution] = useState<Institution | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserName, setNewUserName] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const t = (k: string) => getTranslation(lang, k);

    useEffect(() => {
        const inst = getCurrentInstitution();
        if (inst && user.institutionId === inst.id) {
            setInstitution(inst);
            setUsers(getInstitutionUsers(inst.id));
        } else {
            // Redirect if not admin
            setView(ViewState.HOME);
        }
    }, [user, setView]);

    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!newUserEmail || !newUserName || !institution) return;

        try {
            addUserToInstitution(institution.id, newUserEmail, newUserName);
            setUsers(getInstitutionUsers(institution.id));
            setNewUserEmail('');
            setNewUserName('');
            setSuccess(t('admin_added'));
        } catch (err) {
            setError(t('admin_limit'));
        }
    };

    if (!institution) return null;

    const usagePercentage = (users.length / institution.maxUsers) * 100;

    return (
        <div className="max-w-6xl mx-auto px-4 pt-24 pb-12 min-h-screen animate-fade-in">
            <button 
                onClick={() => setView(ViewState.HOME)}
                className="flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition-colors mb-8 font-bold"
            >
                <ArrowLeft size={20} /> Back to App
            </button>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-charcoal dark:text-white flex items-center gap-3">
                        <ShieldCheck className="text-emerald-600" /> {t('admin_title')}
                    </h1>
                    <p className="text-gray-600 mt-2 font-medium">{institution.name} • {institution.planName}</p>
                </div>
                <div className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-full font-bold text-sm">
                    {t('inst_feat_support')}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-bold uppercase">{t('admin_plan')}</p>
                            <p className="text-xl font-bold text-charcoal dark:text-white">{institution.planName}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 font-bold uppercase">{t('admin_users')}</p>
                            <p className="text-xl font-bold text-charcoal dark:text-white">{users.length} / {institution.maxUsers}</p>
                        </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-2">
                        <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: `${usagePercentage}%` }}></div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-charcoal to-gray-800 text-white p-6 rounded-2xl shadow-sm">
                   <p className="font-bold text-lg mb-2">Need more licenses?</p>
                   <p className="text-gray-400 text-sm mb-4 font-medium">Contact our sales team to upgrade your institutional plan.</p>
                   <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors">Contact Sales</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add User Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-24">
                        <h3 className="text-xl font-bold text-charcoal dark:text-white mb-6">{t('admin_add_user')}</h3>
                        
                        {error && (
                            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm flex items-center gap-2">
                                <AlertCircle size={16} /> {error}
                            </div>
                        )}
                        {success && (
                            <div className="mb-4 p-3 bg-emerald-100 text-emerald-700 rounded-lg text-sm flex items-center gap-2">
                                <ShieldCheck size={16} /> {success}
                            </div>
                        )}

                        <form onSubmit={handleAddUser} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('admin_name')}</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newUserName}
                                    onChange={(e) => setNewUserName(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-charcoal dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('admin_email')}</label>
                                <input 
                                    type="email" 
                                    required
                                    value={newUserEmail}
                                    onChange={(e) => setNewUserEmail(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-charcoal dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                                />
                            </div>
                            <button 
                                type="submit"
                                disabled={users.length >= institution.maxUsers}
                                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
                            >
                                <Plus size={18} /> {t('admin_invite')}
                            </button>
                        </form>
                    </div>
                </div>

                {/* User List */}
                <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-xl font-bold text-charcoal dark:text-white">{t('admin_list_title')}</h3>
                        </div>
                        
                        {users.length === 0 ? (
                            <div className="p-12 text-center text-gray-600 font-medium">
                                {t('admin_no_users')}
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100 dark:divide-gray-700">
                                {users.map((u, idx) => (
                                    <div key={u.id || idx} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg">
                                                {u.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-charcoal dark:text-white">{u.name}</p>
                                                <p className="text-sm text-gray-600 font-medium">{u.email}</p>
                                            </div>
                                        </div>
                                        <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-bold uppercase">
                                            Premium
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
