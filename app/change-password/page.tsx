'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { adminManagementApi } from '@/lib/adminApi';
import { useToast } from '@/lib/ToastContext';
import { Lock, Eye, EyeOff, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function ChangePasswordPage() {
    const { user, logout, isAuthenticated } = useAuth();
    const router = useRouter();
    const { showToast } = useToast();

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const errors: Record<string, string> = {};
        if (!oldPassword) errors.oldPassword = 'Le mot de passe temporaire est requis';
        if (!newPassword) errors.newPassword = 'Le nouveau mot de passe est requis';
        else if (newPassword.length < 6) errors.newPassword = 'Au moins 6 caractères requis';
        if (newPassword !== confirmPassword) errors.confirmPassword = 'Les mots de passe ne correspondent pas';

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setFieldErrors({});

        if (!user?.id) return;

        try {
            setLoading(true);
            await adminManagementApi.changePassword(user.id, oldPassword, newPassword);
            showToast('Mot de passe changé avec succès. Veuillez vous reconnecter.', 'success');

            // Wait a bit before logout
            setTimeout(() => {
                logout();
                router.push('/login');
            }, 2000);

        } catch (err) {
            showToast(err instanceof Error ? err.message : 'Erreur lors du changement de mot de passe', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Lock className="w-10 h-10 text-primary-600 dark:text-primary-400" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sécurisez votre compte</h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        C'est votre première connexion. Veuillez changer votre mot de passe temporaire par un mot de passe sécurisé.
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-100 dark:border-gray-700">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-amber-800 dark:text-amber-300">
                                Pour des raisons de sécurité, vous serez déconnecté automatiquement après avoir changé votre mot de passe.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Mot de passe temporaire
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    value={oldPassword}
                                    onChange={(e) => {
                                        setOldPassword(e.target.value);
                                        const newErrors = { ...fieldErrors };
                                        if (!e.target.value) newErrors.oldPassword = 'Le mot de passe temporaire est requis';
                                        else delete newErrors.oldPassword;
                                        setFieldErrors(newErrors);
                                    }}
                                    placeholder="Celui reçu par mail"
                                    className={`w-full pl-12 pr-4 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${fieldErrors.oldPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    required
                                />
                                {fieldErrors.oldPassword && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.oldPassword}</p>}
                            </div>
                        </div>

                        <hr className="border-gray-100 dark:border-gray-700" />

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Nouveau mot de passe
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => {
                                        setNewPassword(e.target.value);
                                        const newErrors = { ...fieldErrors };
                                        if (!e.target.value) newErrors.newPassword = 'Le nouveau mot de passe est requis';
                                        else if (e.target.value.length < 6) newErrors.newPassword = 'Au moins 6 caractères requis';
                                        else delete newErrors.newPassword;

                                        if (confirmPassword && e.target.value !== confirmPassword) {
                                            newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
                                        } else if (confirmPassword) {
                                            delete newErrors.confirmPassword;
                                        }
                                        setFieldErrors(newErrors);
                                    }}
                                    placeholder="Au moins 6 caractères"
                                    className={`w-full pl-12 pr-12 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${fieldErrors.newPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    required
                                    minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasswords(!showPasswords)}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                                {fieldErrors.newPassword && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.newPassword}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Confirmer le nouveau mot de passe
                            </label>
                            <div className="relative">
                                <ShieldCheck className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type={showPasswords ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        const newErrors = { ...fieldErrors };
                                        if (e.target.value !== newPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
                                        else delete newErrors.confirmPassword;
                                        setFieldErrors(newErrors);
                                    }}
                                    placeholder="Répétez le mot de passe"
                                    className={`w-full pl-12 pr-4 py-3 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all ${fieldErrors.confirmPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                                    required
                                />
                                {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-red-500 font-medium">{fieldErrors.confirmPassword}</p>}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-gradient-to-r from-primary-600 to-accent-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <span>Changer le mot de passe</span>
                            )}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center">
                    <button
                        onClick={() => { logout(); router.push('/login'); }}
                        className="text-gray-500 hover:text-red-500 text-sm transition-colors"
                    >
                        Annuler et se déconnecter
                    </button>
                </div>
            </div>
        </div>
    );
}
