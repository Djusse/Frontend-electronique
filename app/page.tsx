'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Activity, Radio, Smartphone, Heart, Users, Shield, ChevronRight, Brain, Sparkles, BarChart3, Eye, ArrowRight, AlertCircle, WifiOff, MapPin, TrendingUp } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { useAuth } from '@/lib/AuthContext';
import { StarfieldBackground } from '@/components/StarfieldBackground';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { ScrollAnimation } from '@/components/ScrollAnimation';
import { DataFlowBackground } from '@/components/DataFlowBackground';
import { CrystalBadge } from '@/components/CrystalBadge';
import { statistiquesApi } from '@/lib/adminApi';

const animatedBenefits = [
    "Sans internet",
    "Sans électricité",
    "Très grande portée",
    "Assistant IA",
    "Détection précoce",
    "Alertes SMS",
    "Simple à utiliser"
];

export default function HomePage() {
    const { user, isAuthenticated } = useAuth();
    const [currentBenefitIndex, setCurrentBenefitIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const [stats, setStats] = useState<{ diagnostics: number; parameters: number }>({ diagnostics: 5, parameters: 5 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await statistiquesApi.getAll();

                // Logic: Round down to nearest 5 and add "+"
                // If count is 6 -> 5+
                // If count is 13 -> 10+
                const round5 = (n: number) => n >= 5 ? Math.floor(n / 5) * 5 : n;

                setStats({
                    diagnostics: round5(data.totalDiagnostics),
                    parameters: round5(data.totalParametres)
                });
            } catch (err) {
                console.error("Erreur chargement stats:", err);
            }
        };
        fetchStats();
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setIsAnimating(true);
            setTimeout(() => {
                setCurrentBenefitIndex((prev) => (prev + 1) % animatedBenefits.length);
                setIsAnimating(false);
            }, 500);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-white dark:bg-gray-900">
            <Navigation />

            {/* Hero Section */}
            <section className="relative overflow-hidden min-h-screen flex items-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-950 transition-colors duration-500 pt-0">
                <DataFlowBackground />

                {/* Decorative Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
                    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 dark:bg-primary-500/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 dark:bg-accent-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>

                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">

                        {/* Left Side: Text Content */}
                        <div className="text-left animate-fade-in-left">
                            {/* ... badges ... */}
                            <div className="flex flex-wrap gap-3 mb-8">
                                <CrystalBadge
                                    icon={Radio}
                                    text="Technologie LoRaWAN"
                                    iconColorClass="text-primary-600 dark:text-primary-400"
                                />
                                <CrystalBadge
                                    icon={Brain}
                                    text="Assistant IA"
                                    iconColorClass="text-purple-600 dark:text-purple-400"
                                />
                                <CrystalBadge
                                    icon={Heart}
                                    text="Santé Maternelle"
                                    iconColorClass="text-pink-600 dark:text-pink-400"
                                />
                            </div>

                            {/* Main Title */}
                            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 leading-[1.05] tracking-tight">
                                <span className="block text-gray-900 dark:text-white transition-colors duration-300 drop-shadow-sm">
                                    La santé maternelle
                                </span>
                                <span className="block bg-gradient-to-r from-primary-600 via-pink-600 to-accent-600 dark:from-primary-400 dark:via-pink-400 dark:to-accent-400 bg-clip-text text-transparent animate-gradient-x pb-2 drop-shadow-sm" style={{ backgroundSize: '200% auto' }}>
                                    partout, pour toutes
                                </span>
                            </h1>

                            {/* Animated Tagline */}
                            <div className="h-10 md:h-12 mb-8 overflow-hidden">
                                <div className="flex items-center text-xl md:text-2xl lg:text-3xl">
                                    <span
                                        className={`font-semibold tracking-wide bg-gradient-to-r from-primary-600 via-pink-600 to-accent-600 dark:from-primary-300 dark:via-pink-300 dark:to-accent-300 bg-clip-text text-transparent transition-all duration-500 ${isAnimating ? 'opacity-0 transform -translate-y-4' : 'opacity-100 transform translate-y-0'
                                            }`}
                                    >
                                        {animatedBenefits[currentBenefitIndex]}
                                    </span>
                                </div>
                            </div>

                            {/* Description - Increased max-width to fill space */}
                            <p className="text-lg text-gray-600 dark:text-gray-400 mb-10 leading-relaxed max-w-2xl font-medium tracking-wide">
                                Là où la médecine ne va plus, MaterniCare crée un pont vital avec son <strong className="text-primary-600 dark:text-primary-400 font-bold">dispositif électronique intelligent</strong>.
                                Notre kit IoT autonome atteint les zones sans internet pour offrir à chaque grossesse la sécurité qu'elle mérite.
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-4 mb-12">
                                {isAuthenticated && user?.role === 'medecin' ? (
                                    <Link
                                        href="/medecin"
                                        className="group relative inline-flex items-center px-8 py-4 overflow-hidden rounded-xl font-bold text-md transition-all duration-300 hover:scale-105 shadow-xl shadow-primary-500/20"
                                    >
                                        <span className="absolute inset-0 bg-gradient-to-r from-primary-600 via-pink-600 to-accent-600 dark:from-primary-500 dark:via-pink-500 dark:to-accent-500 rounded-xl"></span>
                                        <span className="relative flex items-center text-white">
                                            <span>Mon espace</span>
                                            <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    </Link>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="group relative inline-flex items-center px-8 py-4 overflow-hidden rounded-xl font-bold text-md transition-all duration-300 hover:scale-105 shadow-xl shadow-primary-500/20"
                                    >
                                        <span className="absolute inset-0 bg-gradient-to-r from-primary-600 via-pink-600 to-accent-600 dark:from-primary-500 dark:via-pink-500 dark:to-accent-500 rounded-xl"></span>
                                        <span className="relative flex items-center text-white">
                                            <span>Commencer</span>
                                            <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    </Link>
                                )}
                                <Link
                                    href="#solution"
                                    className="group inline-flex items-center px-8 py-4 bg-white/80 dark:bg-white/10 backdrop-blur-md border border-gray-200 dark:border-white/30 text-gray-800 dark:text-white font-bold text-md rounded-xl hover:bg-white hover:dark:bg-white/20 transition-all duration-300 hover:scale-105"
                                >
                                    <span>Découvrir</span>
                                </Link>
                            </div>

                            {/* Stats Inline */}
                            <div className="grid grid-cols-3 gap-6 pt-10 border-t border-gray-200 dark:border-white/10">
                                <div>
                                    <div className="text-3xl font-black tracking-tight text-primary-600 dark:text-primary-400 font-display">
                                        <AnimatedCounter end={15} suffix="km" duration={1500} />
                                    </div>
                                    <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 font-bold mt-1">Portée LoRa</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-black tracking-tight text-purple-600 dark:text-purple-400 font-display">
                                        <AnimatedCounter end={stats.diagnostics} suffix={stats.diagnostics >= 5 ? "+" : ""} duration={1200} />
                                    </div>
                                    <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 font-bold mt-1">Diagnostics</div>
                                </div>
                                <div>
                                    <div className="text-3xl font-black tracking-tight text-pink-600 dark:text-pink-400 font-display">
                                        <AnimatedCounter end={10} duration={1000} />
                                    </div>
                                    <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 font-bold mt-1">Paramètres</div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Subject with Organic Integration */}
                        <div className="relative animate-fade-in-right hidden lg:block">
                            {/* 1. Brand Accents (Glows that match the badges' colors) */}
                            <div className="absolute top-1/4 -right-20 w-96 h-96 bg-primary-500/30 dark:bg-primary-500/20 rounded-full blur-[110px]"></div>
                            <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-pink-500/30 dark:bg-pink-500/20 rounded-full blur-[110px]"></div>

                            {/* 2. The "Stage" - A subtle glass element that anchors the image to the site's UI language */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[80%] bg-gradient-to-br from-white/10 to-transparent dark:from-white/[0.03] dark:to-transparent backdrop-blur-[2px] rounded-[3rem] border border-white/10 dark:border-white/[0.05] shadow-2xl -rotate-2"></div>

                            {/* 3. Subject Image Container */}
                            <div className="relative z-10 animate-float-slow transform lg:scale-110 xl:scale-125 origin-center">
                                <div className="relative">
                                    <img
                                        src="/erasebg-femme_enceinte_clair.png"
                                        alt="Femme enceinte bénéficiant de MaterniCare"
                                        className="relative z-10 w-full h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.15)] dark:hidden transition-all duration-500"
                                        style={{
                                            maskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
                                            WebkitMaskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)'
                                        }}
                                    />
                                    <img
                                        src="/erasebg-femme_enceinte_sombre.png"
                                        alt="Femme enceinte bénéficiant de MaterniCare"
                                        className="relative z-10 w-full h-auto drop-shadow-[0_20px_50px_rgba(0,0,0,0.4)] hidden dark:block transition-all duration-500"
                                        style={{
                                            maskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)',
                                            WebkitMaskImage: 'linear-gradient(to bottom, black 90%, transparent 100%)'
                                        }}
                                    />

                                    {/* 4. Contact Shadow (Grounds the person on the stage) */}
                                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1/2 h-6 bg-black/10 dark:bg-black/30 rounded-full blur-xl -z-10"></div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

            </section>

            {/* Problem & Solution */}
            <section id="solution" className="relative overflow-hidden py-24 bg-white dark:bg-gray-900">
                <StarfieldBackground starCount={60} fireflyCount={10} />

                {/* Background Decorations */}
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary-500/5 to-transparent pointer-events-none"></div>
                <div className="absolute top-0 left-0 w-1/3 h-full bg-gradient-to-r from-pink-500/5 to-transparent pointer-events-none"></div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-20">
                            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-bold uppercase tracking-widest mb-4">
                                <Activity className="w-3 h-3" />
                                <span>Vision & Impact</span>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 font-display tracking-tight">
                                Le Défi de la Santé Maternelle
                            </h2>
                            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
                                Dans les zones reculées du globe, le silence technologique peut être fatal.
                                Nous transformons ce défi en opportunité.
                            </p>
                        </div>
                    </ScrollAnimation>

                    <div className="grid lg:grid-cols-2 gap-12 items-stretch relative">
                        {/* Decorative Connector (Desktop) */}
                        <div className="hidden lg:flex absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 items-center justify-center z-20">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-800 border-4 border-gray-50 dark:border-gray-950 shadow-xl flex items-center justify-center">
                                <ArrowRight className="w-6 h-6 text-primary-600" />
                            </div>
                        </div>

                        {/* Problem Card */}
                        <ScrollAnimation direction="left" delay={200}>
                            <div className="group relative bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-900/10 dark:to-orange-900/5 rounded-3xl p-10 border border-red-100 dark:border-red-900/20 shadow-xl h-full transition-all duration-500 hover:shadow-red-500/10">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                                    <AlertCircle className="w-24 h-24 text-red-600" />
                                </div>
                                <h3 className="text-3xl font-black text-red-700 dark:text-red-400 mb-8 font-display">Le Problème</h3>
                                <div className="space-y-6">
                                    {[
                                        { text: "Zones rurales sans couverture internet", icon: WifiOff },
                                        { text: "Difficulté d'accès aux centres de santé", icon: MapPin },
                                        { text: "Manque de suivi médical régulier", icon: Activity },
                                        { text: "Risques élevés pour la mère et l'enfant", icon: AlertCircle }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center p-4 rounded-2xl bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-white/50 dark:border-white/5 transition-all hover:translate-x-2">
                                            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center mr-4 flex-shrink-0 shadow-sm">
                                                <item.icon className="w-5 h-5" />
                                            </div>
                                            <span className="text-gray-800 dark:text-gray-200 font-medium">{item.text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </ScrollAnimation>

                        {/* Solution Card */}
                        <ScrollAnimation direction="right" delay={400}>
                            <div className="group relative bg-gradient-to-br from-primary-50/50 to-emerald-50/50 dark:from-primary-900/10 dark:to-emerald-900/5 rounded-3xl p-10 border border-primary-100 dark:border-primary-900/20 shadow-xl h-full transition-all duration-500 hover:shadow-primary-500/10">
                                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                                    <Sparkles className="w-24 h-24 text-primary-600" />
                                </div>
                                <h3 className="text-3xl font-black text-primary-700 dark:text-primary-400 mb-8 font-display">Notre Solution</h3>
                                <div className="space-y-6">
                                    {[
                                        { text: "Transmission via LoRaWAN sans internet", icon: Radio },
                                        { text: "Collecte automatique des paramètres vitaux", icon: Activity },
                                        { text: "Diagnostic médical à distance par IA", icon: Brain },
                                        { text: "Envoi du diagnostic par le médecin via SMS", icon: Smartphone }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center p-4 rounded-2xl bg-white/50 dark:bg-black/20 backdrop-blur-sm border border-white/50 dark:border-white/5 transition-all hover:translate-x-2">
                                            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mr-4 flex-shrink-0 shadow-sm">
                                                <item.icon className="w-5 h-5" />
                                            </div>
                                            <span className="text-gray-800 dark:text-gray-200 font-medium">{item.text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="relative overflow-hidden py-20 bg-gray-50 dark:bg-gray-800">
                <StarfieldBackground starCount={80} fireflyCount={12} />
                {/* Ambient Background Glows */}
                <div className="absolute top-1/4 -left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-1/4 -right-10 w-72 h-72 bg-purple-400/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                Comment ça Fonctionne ?
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400">
                                Un processus intelligent en 5 étapes
                            </p>
                        </div>
                    </ScrollAnimation>

                    <div className="grid md:grid-cols-5 gap-4">
                        {/* Étape 1 - Collecte - Blue */}
                        <ScrollAnimation direction="up" delay={0}>
                            <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1 h-full">
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                                    <Activity className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-2xl font-bold text-gray-300 dark:text-gray-600 mb-2">1</div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white mb-2">Collecte</h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Mesure des paramètres vitaux</p>
                            </div>
                        </ScrollAnimation>

                        {/* Étape 2 - Transmission - Purple */}
                        <ScrollAnimation direction="up" delay={100}>
                            <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1 h-full">
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                                    <Radio className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-2xl font-bold text-gray-300 dark:text-gray-600 mb-2">2</div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white mb-2">Transmission</h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Envoi via LoRaWAN</p>
                            </div>
                        </ScrollAnimation>

                        {/* Étape 3 - IA Diagnostic - Pink */}
                        <ScrollAnimation direction="up" delay={200}>
                            <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1 h-full">
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center shadow-lg">
                                    <Brain className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-2xl font-bold text-gray-300 dark:text-gray-600 mb-2">3</div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white mb-2">Diagnostics du médecin assisté par IA</h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Aide à la décision clinique et analyse des risques</p>
                            </div>
                        </ScrollAnimation>

                        {/* Étape 4 - Explication - Green */}
                        <ScrollAnimation direction="up" delay={300}>
                            <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1 h-full">
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                                    <Eye className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-2xl font-bold text-gray-300 dark:text-gray-600 mb-2">4</div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white mb-2">Explication</h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Visualisation des décisions IA</p>
                            </div>
                        </ScrollAnimation>

                        {/* Étape 5 - Notification - Orange */}
                        <ScrollAnimation direction="up" delay={400}>
                            <div className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1 h-full">
                                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
                                    <Smartphone className="w-7 h-7 text-white" />
                                </div>
                                <div className="text-2xl font-bold text-gray-300 dark:text-gray-600 mb-2">5</div>
                                <h3 className="text-md font-bold text-gray-900 dark:text-white mb-2">Envoi du Diagnostic</h3>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Le médecin transmet le diagnostic final par SMS</p>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="relative overflow-hidden py-20 bg-white dark:bg-gray-900">
                <StarfieldBackground starCount={50} fireflyCount={8} />
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                Avantages Clés
                            </h2>
                        </div>
                    </ScrollAnimation>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* LoRaWAN - Blue */}
                        <ScrollAnimation direction="up" delay={0}>
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 rounded-2xl p-6 border border-blue-100 dark:border-blue-800/30 hover:shadow-lg transition-all h-full">
                                <Radio className="w-10 h-10 text-blue-600 dark:text-blue-400 mb-4" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">LoRaWAN</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Communication longue portée sans internet jusqu&apos;à 15 km</p>
                            </div>
                        </ScrollAnimation>

                        {/* IA Explicable - Purple */}
                        <ScrollAnimation direction="up" delay={100}>
                            <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/10 rounded-2xl p-6 border border-purple-100 dark:border-purple-800/30 hover:shadow-lg transition-all h-full">
                                <Brain className="w-10 h-10 text-purple-600 dark:text-purple-400 mb-4" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Assistant IA</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Diagnostic assisté par intelligence artificielle avec explications claires</p>
                            </div>
                        </ScrollAnimation>

                        {/* Analyse SHAP - Pink */}
                        <ScrollAnimation direction="up" delay={200}>
                            <div className="bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-900/20 dark:to-pink-800/10 rounded-2xl p-6 border border-pink-100 dark:border-pink-800/30 hover:shadow-lg transition-all h-full">
                                <BarChart3 className="w-10 h-10 text-pink-600 dark:text-pink-400 mb-4" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Analyse SHAP</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Visualisation des paramètres influençant le diagnostic</p>
                            </div>
                        </ScrollAnimation>

                        {/* Sécurité - Green */}
                        <ScrollAnimation direction="up" delay={300}>
                            <div className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10 rounded-2xl p-6 border border-green-100 dark:border-green-800/30 hover:shadow-lg transition-all h-full">
                                <Shield className="w-10 h-10 text-green-600 dark:text-green-400 mb-4" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Sécurité</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Données médicales protégées et validation par le médecin</p>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* Technology / Device Section - NEW */}
            <section id="technologie" className="relative overflow-hidden py-20 bg-gray-50 dark:bg-gray-800">
                <StarfieldBackground starCount={70} fireflyCount={10} />
                {/* Ambient Background Glows */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                Notre Technologie
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400">
                                Un dispositif IoT innovant pour le suivi prénatal
                            </p>
                        </div>
                    </ScrollAnimation>

                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Device Card */}
                        <ScrollAnimation direction="left" delay={200}>
                            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center shadow-lg">
                                        <Activity className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">MaterniCare</h3>
                                        <p className="text-gray-500 dark:text-gray-400">Dispositif IoT v1.0</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Statut</span>
                                        <span className="px-3 py-1 bg-green-100 dark:bg-green-800/30 text-green-700 dark:text-green-400 text-sm font-semibold rounded-full">
                                            ● Actif
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Connexion</span>
                                        <span className="flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400">
                                            <Radio className="w-4 h-4 mr-2" />
                                            LoRaWAN
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Portée</span>
                                        <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">15 km+</span>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-pink-100 dark:bg-pink-900/20 rounded-xl border border-pink-200 dark:border-pink-800/20">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Diagnostic</span>
                                        <span className="text-sm font-semibold text-pink-700 dark:text-pink-400">SMS</span>
                                    </div>
                                </div>
                            </div>
                        </ScrollAnimation>

                        {/* Specifications */}
                        <ScrollAnimation direction="right" delay={400}>
                            <div className="space-y-6">
                                <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Données Collectées pour le Diagnostic IA</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">10 paramètres analysés par notre modèle</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                            <Users className="w-4 h-4 text-purple-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Âge maternel</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">15-50 ans</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                            <Activity className="w-4 h-4 text-green-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Poids</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">40-150 kg</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                                            <Sparkles className="w-4 h-4 text-orange-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Température</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">35-41 °C</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                            <Activity className="w-4 h-4 text-blue-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">PA Systolique</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">70-200 mmHg</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                            <Activity className="w-4 h-4 text-indigo-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">PA Diastolique</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">40-130 mmHg</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
                                            <Heart className="w-4 h-4 text-pink-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Fréq. Fœtale</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">80-200 bpm</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                            <Activity className="w-4 h-4 text-yellow-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Glycémie</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">2.0-15.0 mmol/L</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-cyan-50 dark:bg-cyan-900/20 rounded-lg">
                                            <TrendingUp className="w-4 h-4 text-cyan-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Taille</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">120-210 cm</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                                            <Heart className="w-4 h-4 text-rose-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Fréq. Mère</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">40-200 bpm</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 p-2 bg-teal-50 dark:bg-teal-900/20 rounded-lg">
                                            <Activity className="w-4 h-4 text-teal-500" />
                                            <div>
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">SpO₂</span>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">70-100 %</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Caractéristiques Techniques</h4>
                                    <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                                        <li className="flex items-center gap-2">
                                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                            Communication LoRaWAN longue portée (15+ km)
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                            Autonomie de batterie : 6 mois
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                            transmission automatique des paramètres après leurs prise
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                                            diagnostics SMS
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* AI Section - NEW */}
            <section id="ia" className="py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 dark:from-purple-900/10 dark:via-pink-900/10 dark:to-blue-900/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-16">
                            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-6">
                                <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                                    Assistant Diagnostic IA
                                </span>
                            </div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                Diagnostic Assisté par IA
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                                Notre système utilise un modèle de réseau de neurones (CNN 1D) couplé à la technologie SHAP
                                pour fournir des diagnostics précis <strong>avec des explications claires</strong> pour chaque décision.
                            </p>
                        </div>
                    </ScrollAnimation>

                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left: AI Features */}
                        <div className="space-y-6">
                            {/* Classification Intelligente - Purple */}
                            <ScrollAnimation direction="left" delay={0}>
                                <div className="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                                        <Brain className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Classification Intelligente</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Détection de 6 états : normal, pré-éclampsie, diabète gestationnel, infection, souffrance fœtale, travail prématuré</p>
                                    </div>
                                </div>
                            </ScrollAnimation>

                            <ScrollAnimation direction="left" delay={100}>
                                <div className="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                                        <BarChart3 className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Explications SHAP</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Visualisez quels paramètres (température, pression, fréquence cardiaque) ont influencé le diagnostic</p>
                                    </div>
                                </div>
                            </ScrollAnimation>

                            {/* Score de Confiance - Blue */}
                            <ScrollAnimation direction="left" delay={200}>
                                <div className="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                                        <Sparkles className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Score de Confiance</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Indicateur de fiabilité du diagnostic avec pourcentage de confiance pour chaque classe</p>
                                    </div>
                                </div>
                            </ScrollAnimation>

                            {/* Recommandations Cliniques - Green */}
                            <ScrollAnimation direction="left" delay={300}>
                                <div className="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-all">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center flex-shrink-0 shadow-lg">
                                        <Heart className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Recommandations Cliniques</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Suggestions personnalisées basées sur les guidelines médicales et l&apos;état détecté</p>
                                    </div>
                                </div>
                            </ScrollAnimation>
                        </div>

                        {/* Right: Demo Card */}
                        <ScrollAnimation direction="right" delay={400}>
                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Exemple de Diagnostic IA</h3>
                                    <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-semibold rounded-full">
                                        Normal
                                    </span>
                                </div>

                                {/* Confidence */}
                                <div className="text-center mb-6">
                                    <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/30 dark:to-green-800/20 mb-2">
                                        <span className="text-3xl font-bold text-green-600 dark:text-green-400">92%</span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">Score de confiance</p>
                                </div>

                                {/* SHAP Visualization */}
                                <div className="space-y-3 mb-6">
                                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Paramètres influents</h4>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Fréquence fœtale</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">145</span>
                                            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-bold">+</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">PA Systolique</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">118</span>
                                            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-bold">+</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Température</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">37.1</span>
                                            <span className="w-6 h-6 flex items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-bold">+</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Recommendation */}
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800/30">
                                    <div className="flex items-start gap-3">
                                        <Heart className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                                        <div>
                                            <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300">Recommandation</h4>
                                            <p className="text-sm text-blue-700 dark:text-blue-400">Continuer le suivi prénatal régulier. Prochaine visite dans 2 semaines.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Validation badge */}
                                <div className="mt-6 text-center">
                                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium rounded-full">
                                        <Shield className="w-4 h-4" />
                                        Validé par le médecin
                                    </span>
                                </div>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-gradient-to-r from-primary-600 to-accent-600">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <ScrollAnimation direction="up">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                            Prêt à Améliorer la Santé Maternelle ?
                        </h2>
                        <p className="text-xl text-white/80 mb-8">
                            Connectez-vous pour accéder à votre espace dédié
                        </p>
                        {isAuthenticated && user?.role === 'medecin' ? (
                            <Link
                                href="/medecin"
                                className="inline-flex items-center px-10 py-4 bg-white text-primary-600 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                            >
                                <span>Accéder à mon espace</span>
                                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        ) : (
                            <Link
                                href="/login"
                                className="inline-flex items-center px-10 py-4 bg-white text-primary-600 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                            >
                                <span>Accéder à la plateforme</span>
                                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        )}
                    </ScrollAnimation>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="relative overflow-hidden py-20 bg-gray-50 dark:bg-gray-800">
                <StarfieldBackground starCount={60} fireflyCount={8} />
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <ScrollAnimation direction="up">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                Nous Contacter
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400">
                                Vous avez des questions ? N&apos;hésitez pas à nous contacter
                            </p>
                        </div>
                    </ScrollAnimation>

                    <div className="grid md:grid-cols-3 gap-8">
                        <ScrollAnimation direction="up" delay={0}>
                            <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center h-full">
                                <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Téléphone</h3>
                                <p className="text-gray-600 dark:text-gray-400">+237 699 123 456</p>
                                <p className="text-gray-600 dark:text-gray-400">+237 677 234 567</p>
                            </div>
                        </ScrollAnimation>

                        <ScrollAnimation direction="up" delay={100}>
                            <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center h-full">
                                <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Email</h3>
                                <p className="text-gray-600 dark:text-gray-400">contact@maternicare.cm</p>
                                <p className="text-gray-600 dark:text-gray-400">support@maternicare.cm</p>
                            </div>
                        </ScrollAnimation>

                        <ScrollAnimation direction="up" delay={200}>
                            <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center h-full">
                                <div className="w-16 h-16 mx-auto bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-purple-600 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Adresse</h3>
                                <p className="text-gray-600 dark:text-gray-400">École Polytechnique</p>
                                <p className="text-gray-600 dark:text-gray-400">Yaoundé, Cameroun</p>
                            </div>
                        </ScrollAnimation>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div className="md:col-span-2">
                            <div className="mb-4">
                                <img
                                    src="/logo.png"
                                    alt="MaterniCare"
                                    className="h-16 w-auto"
                                />
                            </div>
                            <p className="text-gray-400 text-sm max-w-md">
                                Dispositif IoT LoRaWAN avec Assistant IA pour le diagnostic à distance des femmes enceintes
                                dans les zones sans couverture internet.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Liens Rapides</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><Link href="#solution" className="hover:text-white transition-colors">Notre Solution</Link></li>
                                <li><Link href="#technologie" className="hover:text-white transition-colors">Technologie</Link></li>
                                <li><Link href="#ia" className="hover:text-white transition-colors">Assistant IA</Link></li>
                                <li><Link href="#contact" className="hover:text-white transition-colors">Contact</Link></li>
                                <li><Link href="/login" className="hover:text-white transition-colors">Connexion</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Contact</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li>+237 699 123 456</li>
                                <li>contact@maternicare.cm</li>
                                <li>Yaoundé, Cameroun</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
                        <p className="text-gray-400 text-sm">
                            © 2026 MaterniCare - École Polytechnique de Yaoundé. Tous droits réservés.
                        </p>
                        <div className="flex space-x-4 mt-4 md:mt-0">
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                Politique de confidentialité
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                Conditions d&apos;utilisation
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
