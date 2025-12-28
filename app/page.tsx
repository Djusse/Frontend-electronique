'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Activity, Radio, Smartphone, Heart, Users, Shield, ChevronRight } from 'lucide-react';
import { Navigation } from '@/components/Navigation';

const animatedBenefits = [
    "sans couverture internet",
    "grâce à LoRaWAN",
    "jusqu'à 15 km de portée",
    "avec suivi en temps réel",
    "par SMS automatique",
    "pour sauver des vies"
];

export default function HomePage() {
    const [currentBenefitIndex, setCurrentBenefitIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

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
            <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-400/20 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-400/20 rounded-full blur-3xl"></div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32 relative">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="animate-fade-in">
                            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
                                <Radio className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
                                    Technologie LoRaWAN
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-gray-900 dark:text-white">
                                Diagnostic des femmes enceintes
                            </h1>

                            {/* Animated tagline */}
                            <div className="h-16 md:h-20 mb-8 overflow-hidden">
                                <div className="flex items-center text-xl md:text-2xl lg:text-3xl">
                                    <span className="text-gray-600 dark:text-gray-300">même </span>
                                    <span
                                        className={`ml-2 font-bold bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent transition-all duration-500 ${isAnimating ? 'opacity-0 transform -translate-y-8' : 'opacity-100 transform translate-y-0'
                                            }`}
                                    >
                                        {animatedBenefits[currentBenefitIndex]}
                                    </span>
                                </div>
                            </div>

                            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed max-w-lg">
                                MaterniCare révolutionne le suivi prénatal dans les zones rurales grâce à un dispositif IoT
                                qui transmet les données vitales sans connexion internet.
                            </p>

                            <div className="flex flex-wrap gap-4">
                                <Link
                                    href="/login"
                                    className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                                >
                                    <span>Commencer</span>
                                    <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <Link
                                    href="#solution"
                                    className="inline-flex items-center px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-300"
                                >
                                    En savoir plus
                                </Link>
                            </div>
                        </div>

                        {/* Device illustration */}
                        <div className="relative animate-float hidden md:block">
                            <div className="relative z-10 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border border-gray-100 dark:border-gray-700">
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
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Notification</span>
                                        <span className="text-sm font-semibold text-pink-700 dark:text-pink-400">SMS</span>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute -bottom-4 -right-4 w-64 h-64 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full blur-3xl opacity-20"></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Problem & Solution */}
            <section id="solution" className="py-20 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Le Défi de la Santé Maternelle
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Dans les zones reculées, le suivi médical des femmes enceintes reste un défi majeur.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10 rounded-2xl p-8 border border-red-100 dark:border-red-800/30">
                            <h3 className="text-2xl font-bold text-red-700 dark:text-red-400 mb-6">Le Problème</h3>
                            <ul className="space-y-4">
                                {[
                                    "Zones rurales sans couverture internet",
                                    "Difficulté d'accès aux centres de santé",
                                    "Manque de suivi médical régulier",
                                    "Risques élevés pour la mère et l'enfant"
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start text-gray-700 dark:text-gray-300">
                                        <span className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">✗</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-2xl p-8 border border-green-100 dark:border-green-800/30">
                            <h3 className="text-2xl font-bold text-green-700 dark:text-green-400 mb-6">Notre Solution</h3>
                            <ul className="space-y-4">
                                {[
                                    "Transmission via LoRaWAN sans internet",
                                    "Collecte automatique des paramètres vitaux",
                                    "Diagnostic médical à distance",
                                    "Consultation envoyée par SMS"
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start text-gray-700 dark:text-gray-300">
                                        <span className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">✓</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-20 bg-gray-50 dark:bg-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Comment ça Fonctionne ?
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-400">
                            Un processus simple en 4 étapes
                        </p>
                    </div>

                    <div className="grid md:grid-cols-4 gap-6">
                        {[
                            { icon: Activity, color: "blue", title: "Collecte", desc: "Mesure des paramètres vitaux" },
                            { icon: Radio, color: "purple", title: "Transmission", desc: "Envoi via LoRaWAN" },
                            { icon: Heart, color: "green", title: "Analyse", desc: "Diagnostic par le médecin" },
                            { icon: Smartphone, color: "orange", title: "Notification", desc: "Consultation par SMS" }
                        ].map((step, i) => (
                            <div key={i} className="relative bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700 text-center group hover:shadow-xl transition-all hover:-translate-y-1">
                                <div className={`w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br from-${step.color}-500 to-${step.color}-600 flex items-center justify-center shadow-lg`}>
                                    <step.icon className="w-8 h-8 text-white" />
                                </div>
                                <div className="text-3xl font-bold text-gray-300 dark:text-gray-600 mb-2">{i + 1}</div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Avantages Clés
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Radio, color: "blue", title: "LoRaWAN", desc: "Communication longue portée sans internet" },
                            { icon: Users, color: "green", title: "Suivi Personnalisé", desc: "Diagnostic par des spécialistes qualifiés" },
                            { icon: Shield, color: "purple", title: "Sécurité", desc: "Données médicales protégées et confidentielles" }
                        ].map((feature, i) => (
                            <div key={i} className={`bg-gradient-to-br from-${feature.color}-50 to-${feature.color}-100/50 dark:from-${feature.color}-900/20 dark:to-${feature.color}-800/10 rounded-2xl p-8 border border-${feature.color}-100 dark:border-${feature.color}-800/30 hover:shadow-lg transition-all`}>
                                <feature.icon className={`w-12 h-12 text-${feature.color}-600 dark:text-${feature.color}-400 mb-4`} />
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{feature.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-gradient-to-r from-primary-600 to-accent-600">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                        Prêt à Améliorer la Santé Maternelle ?
                    </h2>
                    <p className="text-xl text-white/80 mb-8">
                        Connectez-vous pour accéder à votre espace dédié
                    </p>
                    <Link
                        href="/login"
                        className="inline-flex items-center px-10 py-4 bg-white text-primary-600 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                    >
                        <span>Accéder à la plateforme</span>
                        <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-20 bg-gray-50 dark:bg-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Nous Contacter
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-400">
                            Vous avez des questions ? N&apos;hésitez pas à nous contacter
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center">
                            <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Téléphone</h3>
                            <p className="text-gray-600 dark:text-gray-400">+237 699 123 456</p>
                            <p className="text-gray-600 dark:text-gray-400">+237 677 234 567</p>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center">
                            <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Email</h3>
                            <p className="text-gray-600 dark:text-gray-400">contact@maternicare.cm</p>
                            <p className="text-gray-600 dark:text-gray-400">support@maternicare.cm</p>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 text-center">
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
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div className="md:col-span-2">
                            <div className="flex items-center space-x-2 mb-4">
                                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center">
                                    <Activity className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-xl font-bold">MaterniCare</span>
                            </div>
                            <p className="text-gray-400 text-sm max-w-md">
                                Dispositif IoT LoRaWAN pour le diagnostic à distance des femmes enceintes
                                dans les zones sans couverture internet.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Liens Rapides</h4>
                            <ul className="space-y-2 text-sm text-gray-400">
                                <li><Link href="#solution" className="hover:text-white transition-colors">Notre Solution</Link></li>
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
                            © 2025 MaterniCare - École Polytechnique de Yaoundé. Tous droits réservés.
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
