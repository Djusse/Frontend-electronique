'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type UserRole = 'ADMIN' | 'SUPER_ADMIN' | 'medecin' | null;

interface User {
    id: number;
    role: UserRole;
    username: string;
    nom?: string;
    prenom?: string;
    email?: string;
    specialite?: string;
    telephone?: string;
    administrateurId?: number;
    doitChangerMotDePasse?: boolean;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>;
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setMounted(true);
        // 1. Check session storage (admin or current session)
        const sessionUser = sessionStorage.getItem('user');
        if (sessionUser) {
            setUser(JSON.parse(sessionUser));
            return;
        }

        // 2. Check local storage (persisted medecin)
        const localUser = localStorage.getItem('user');
        if (localUser) {
            setUser(JSON.parse(localUser));
        }
    }, []);

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    motDePasse: password
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || 'Email ou mot de passe incorrect';
                setIsLoading(false);
                return { success: false, error: errorMessage };
            }

            const data = await response.json();

            const loggedInUser: User = {
                id: data.id,
                role: data.role as UserRole, // Backend now returns ADMIN, SUPER_ADMIN, or medecin
                username: data.nom || data.email,
                nom: data.nom,
                prenom: data.prenom,
                email: data.email,
                specialite: data.specialite,
                telephone: data.telephone,
                administrateurId: data.administrateurId,
                doitChangerMotDePasse: data.doitChangerMotDePasse
            };

            setUser(loggedInUser);

            // Logic: Admins -> Session Storage (Cleared on close)
            //        Medecins -> Local Storage (Persisted)
            if (loggedInUser.role === 'ADMIN' || loggedInUser.role === 'SUPER_ADMIN') {
                sessionStorage.setItem('user', JSON.stringify(loggedInUser));
            } else {
                localStorage.setItem('user', JSON.stringify(loggedInUser));
            }

            setIsLoading(false);
            return { success: true, user: loggedInUser };

        } catch (error) {
            console.error('Erreur de connexion:', error);
            setIsLoading(false);
            return { success: false, error: 'Erreur de connexion au serveur' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        sessionStorage.removeItem('user');
    };

    if (!mounted) {
        return null;
    }

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isLoading }}>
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
