'use client';

import React from 'react';

interface ConfidenceGaugeProps {
    score: number; // 0 to 1
    size?: 'sm' | 'md' | 'lg';
}

export default function ConfidenceGauge({ score, size = 'md' }: ConfidenceGaugeProps) {
    const percentage = score * 100;

    const sizes = {
        sm: { width: 120, height: 120, stroke: 8 },
        md: { width: 160, height: 160, stroke: 12 },
        lg: { width: 200, height: 200, stroke: 16 },
    };

    const { width, height, stroke } = sizes[size];
    const radius = (width - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    const getColor = (score: number) => {
        if (score >= 0.8) return '#10b981'; // green
        if (score >= 0.6) return '#f59e0b'; // yellow
        return '#ef4444'; // red
    };

    const color = getColor(score);

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width, height }}>
                <svg width={width} height={height} className="transform -rotate-90">
                    {/* Background circle */}
                    <circle
                        cx={width / 2}
                        cy={height / 2}
                        r={radius}
                        stroke="#e5e7eb"
                        strokeWidth={stroke}
                        fill="none"
                    />
                    {/* Progress circle */}
                    <circle
                        cx={width / 2}
                        cy={height / 2}
                        r={radius}
                        stroke={color}
                        strokeWidth={stroke}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>

                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-4xl font-bold" style={{ color }}>
                        {percentage.toFixed(0)}%
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Confiance</div>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-4 text-center">
                <div className="text-xs text-gray-500">
                    {score >= 0.8 && 'Confiance élevée'}
                    {score >= 0.6 && score < 0.8 && 'Confiance modérée'}
                    {score < 0.6 && 'Confiance faible'}
                </div>
            </div>
        </div>
    );
}
