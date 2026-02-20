'use client';

import React, { useState, useCallback } from 'react';
import { Star, Sparkles } from 'lucide-react';

interface AIRatingStarsProps {
    currentRating?: number | null;
    currentComment?: string | null;
    onRate: (rating: number, comment?: string) => Promise<void>;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

const RATING_LABELS: Record<number, { label: string; emoji: string; color: string }> = {
    1: { label: 'Médiocre', emoji: '😞', color: 'text-red-500 dark:text-red-400' },
    2: { label: 'Insuffisant', emoji: '😕', color: 'text-orange-500 dark:text-orange-400' },
    3: { label: 'Acceptable', emoji: '😐', color: 'text-yellow-500 dark:text-yellow-400' },
    4: { label: 'Bon', emoji: '😊', color: 'text-lime-500 dark:text-lime-400' },
    5: { label: 'Excellent', emoji: '🤩', color: 'text-emerald-500 dark:text-emerald-400' },
};

const SIZE_CLASSES = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
};

export default function AIRatingStars({
    currentRating,
    currentComment = '',
    onRate,
    disabled = false,
    size = 'md',
}: AIRatingStarsProps) {
    const [hoveredStar, setHoveredStar] = useState<number | null>(null);
    const [selectedRating, setSelectedRating] = useState<number | null>(currentRating || null);
    const [comment, setComment] = useState(currentComment || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [justRated, setJustRated] = useState(false);
    const [showCommentField, setShowCommentField] = useState(false);

    const displayRating = hoveredStar ?? selectedRating ?? 0;
    const ratingInfo = RATING_LABELS[displayRating];

    const handleSubmit = async () => {
        if (disabled || isSubmitting || !selectedRating) return;

        setIsSubmitting(true);
        try {
            await onRate(selectedRating, comment);
            setJustRated(true);
            setShowCommentField(false);
            setTimeout(() => setJustRated(false), 2000);
        } catch (error) {
            console.error('Failed to submit rating:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStarClick = (rating: number) => {
        if (disabled || isSubmitting) return;
        setSelectedRating(rating);
        setShowCommentField(true);
    };

    return (
        <div className="relative">
            {/* Glassmorphism container */}
            <div className={`
                relative overflow-hidden rounded-2xl p-6
                bg-white/70 dark:bg-gray-800/70
                backdrop-blur-xl
                border border-white/20 dark:border-gray-700/50
                shadow-xl dark:shadow-2xl dark:shadow-purple-500/10
                transition-all duration-500
                ${justRated ? 'ring-2 ring-emerald-400 dark:ring-emerald-500' : ''}
            `}>
                {/* Animated gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 via-transparent to-purple-50/50 dark:from-amber-900/20 dark:via-transparent dark:to-purple-900/20 pointer-events-none" />

                {/* Sparkle decorations */}
                <div className="absolute top-2 right-3 opacity-60 dark:opacity-40">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <div className="absolute bottom-3 left-4 opacity-40 dark:opacity-30">
                    <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" style={{ animationDelay: '0.5s' }} />
                </div>

                {/* Header */}
                <div className="relative text-center mb-4">
                    <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                        Évaluez cette analyse IA
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Votre avis aide à améliorer nos algorithmes
                    </p>
                </div>

                {/* Stars container */}
                <div className="relative flex justify-center items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = star <= displayRating;
                        const isHovered = star === hoveredStar;

                        return (
                            <button
                                key={star}
                                onClick={() => handleStarClick(star)}
                                onMouseEnter={() => setHoveredStar(star)}
                                onMouseLeave={() => setHoveredStar(null)}
                                disabled={disabled || isSubmitting}
                                className={`
                                    relative p-1.5 rounded-full
                                    transition-all duration-300 ease-out
                                    ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                                    ${isHovered ? 'scale-125 z-10' : 'hover:scale-110'}
                                    focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400
                                `}
                                aria-label={`Noter ${star} étoile${star > 1 ? 's' : ''}`}
                            >
                                {/* Glow effect behind star */}
                                {isFilled && (
                                    <div className={`
                                        absolute inset-0 rounded-full
                                        bg-amber-400/40 dark:bg-amber-500/30
                                        blur-md
                                        transition-opacity duration-300
                                        ${isHovered ? 'opacity-100' : 'opacity-60'}
                                    `} />
                                )}

                                {/* Star icon */}
                                <Star
                                    className={`
                                        ${SIZE_CLASSES[size]}
                                        relative z-10
                                        transition-all duration-300
                                        ${isFilled
                                            ? 'fill-amber-400 text-amber-500 dark:fill-amber-300 dark:text-amber-400 drop-shadow-lg'
                                            : 'fill-transparent text-gray-300 dark:text-gray-600 hover:text-amber-300 dark:hover:text-amber-500'
                                        }
                                        ${isHovered && isFilled ? 'animate-star-pulse' : ''}
                                    `}
                                />
                            </button>
                        );
                    })}
                </div>

                {/* Rating label with animation */}
                <div className="relative h-8 flex items-center justify-center">
                    {displayRating > 0 && ratingInfo && (
                        <div
                            className={`
                                flex items-center gap-2
                                transition-all duration-300
                                animate-fade-in
                            `}
                        >
                            <span className="text-2xl">{ratingInfo.emoji}</span>
                            <span className={`text-sm font-semibold ${ratingInfo.color}`}>
                                {ratingInfo.label}
                            </span>
                        </div>
                    )}
                    {displayRating === 0 && (
                        <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                            Cliquez sur une étoile pour noter
                        </span>
                    )}
                </div>

                {/* Commentary Field & Submit Button */}
                {showCommentField && (
                    <div className="mt-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Un commentaire ? Pourquoi cette note ? (Optionnel)"
                            rows={3}
                            className="w-full px-4 py-3 bg-white/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 outline-none transition-all resize-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                        />
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setShowCommentField(false)}
                                className="px-4 py-2 text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold rounded-lg shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Envoi...' : 'Valider mon avis'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Already rated indicator */}
                {currentRating && !hoveredStar && !showCommentField && (
                    <div className="mt-3 pt-3 border-t border-gray-200/50 dark:border-gray-700/50">
                        <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                            ✓ Vous avez noté {currentRating}/5 — Cliquez pour modifier
                        </p>
                    </div>
                )}

                {/* Success animation */}
                {justRated && (
                    <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/10 dark:bg-emerald-500/20 rounded-2xl animate-fade-in z-20">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                            <span className="text-xl">✨</span>
                            <span>Merci pour votre évaluation !</span>
                            <span className="text-xl">✨</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
