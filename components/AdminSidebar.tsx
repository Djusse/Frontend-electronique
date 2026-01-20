'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import {
    LayoutDashboard,
    Users,
    Activity,
    BarChart3,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Shield,
    Stethoscope
} from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';

interface SidebarLink {
    href: string;
    label: string;
    icon: React.ElementType;
    role?: 'SUPER_ADMIN' | 'ADMIN'; // Updated type
}

const adminLinks: SidebarLink[] = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/administrateurs', label: 'Administrateurs', icon: Shield, role: 'SUPER_ADMIN' },
    { href: '/admin/medecins', label: 'Médecins', icon: Users, role: 'ADMIN' },
    { href: '/admin/infirmiers', label: 'Infirmiers', icon: Stethoscope, role: 'ADMIN' },
    { href: '/admin/dispositifs', label: 'Dispositifs', icon: Activity, role: 'ADMIN' },
    { href: '/admin/statistiques', label: 'Statistiques', icon: BarChart3, role: 'ADMIN' },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-40 ${collapsed ? 'w-20' : 'w-64'
            }`}>
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        {!collapsed && (
                            <Link href="/" className="flex items-center justify-center w-full">
                                <img
                                    src="/logo.png"
                                    alt="MaterniCare"
                                    className="h-18 w-auto object-contain"
                                />
                            </Link>
                        )}
                        {collapsed && (
                            <div className="mx-auto">
                                <img
                                    src="/favicon.png"
                                    alt="MaterniCare"
                                    className="w-10 h-10 object-contain"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* User info */}
                {!collapsed && (
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                {user?.nom?.charAt(0) || 'A'}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white text-sm">
                                    {user?.prenom} {user?.nom}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Administrateur'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {adminLinks
                        .filter(link => !link.role || link.role === user?.role)
                        .map((link) => {
                            const isActive = pathname === link.href;
                            const Icon = link.icon;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    title={collapsed ? link.label : undefined}
                                >
                                    <Icon className="w-5 h-5 flex-shrink-0" />
                                    {!collapsed && <span className="font-medium">{link.label}</span>}
                                </Link>
                            );
                        })}
                </nav>

                {/* Bottom section */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
                    {/* Theme toggle */}
                    <div className={`flex ${collapsed ? 'justify-center' : 'items-center space-x-3'} px-4 py-2`}>
                        <ThemeToggle />
                        {!collapsed && <span className="text-sm text-gray-600 dark:text-gray-400">Thème</span>}
                    </div>

                    {/* Collapse button */}
                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} w-full px-4 py-3 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-xl transition-all`}
                    >
                        {collapsed ? (
                            <ChevronRight className="w-5 h-5" />
                        ) : (
                            <>
                                <ChevronLeft className="w-5 h-5" />
                                <span className="font-medium">Réduire</span>
                            </>
                        )}
                    </button>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className={`flex items-center ${collapsed ? 'justify-center' : 'space-x-3'} w-full px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all`}
                    >
                        <LogOut className="w-5 h-5" />
                        {!collapsed && <span className="font-medium">Déconnexion</span>}
                    </button>
                </div>
            </div>
        </aside>
    );
}

// Layout wrapper pour les pages admin
export function AdminLayout({ children }: { children: React.ReactNode }) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <AdminSidebar />
            <main className={`transition-all duration-300 ${sidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
                {children}
            </main>
        </div>
    );
}
