'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type UserRole = 'admin' | 'medecin' | null;

interface User {
    role: UserRole;
    username: string;
    nom?: string;
    prenom?: string;
}

interface AuthContextType {
    user: User | null;
    login: (username: string, password: string) => boolean;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        // Vérifier si un utilisateur est déjà connecté
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const login = (username: string, password: string): boolean => {
        // Login Admin
        if (username === 'admin' && password === 'admin') {
            const adminUser: User = {
                role: 'admin',
                username: 'admin',
                nom: 'Administrateur',
                prenom: 'Système'
            };
            setUser(adminUser);
            localStorage.setItem('user', JSON.stringify(adminUser));
            return true;
        }

        // Login Médecin
        if (username === 'medecin' && password === 'medecin') {
            const medecinUser: User = {
                role: 'medecin',
                username: 'medecin',
                nom: 'Mbarga',
                prenom: 'Jean-Pierre'
            };
            setUser(medecinUser);
            localStorage.setItem('user', JSON.stringify(medecinUser));
            return true;
        }

        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    if (!mounted) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
