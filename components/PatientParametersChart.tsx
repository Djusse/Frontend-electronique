'use client';

import React, { useState } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, Area, AreaChart, ReferenceLine
} from 'recharts';
import { Activity, Heart, Thermometer, TrendingUp, TrendingDown, Scale, BarChart3, Droplet } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Parametres } from '@/lib/mockData';

interface PatientParametersChartProps {
    parametres: Parametres[];
    patientAge?: number;
}

type ParameterKey = 'temperature' | 'poidsPatient' | 'taillePatient' | 'pressionArterielleSystolique' | 'pressionArterielleDiastolique' | 'frequenceFoetale' | 'glycemie';

interface ParameterConfig {
    key: ParameterKey;
    label: string;
    shortLabel: string;
    unit: string;
    color: string;
    colorDark: string;
    icon: React.ReactNode;
    normalMin?: number;
    normalMax?: number;
}

const PARAMETERS: ParameterConfig[] = [
    {
        key: 'temperature',
        label: 'Température',
        shortLabel: 'Temp',
        unit: '°C',
        color: '#f97316',
        colorDark: '#fb923c',
        icon: <Thermometer className="w-4 h-4" />,
        normalMin: 36.5,
        normalMax: 37.5,
    },
    {
        key: 'poidsPatient',
        label: 'Poids',
        shortLabel: 'Poids',
        unit: 'kg',
        color: '#22c55e',
        colorDark: '#4ade80',
        icon: <Scale className="w-4 h-4" />,
    },
    {
        key: 'taillePatient',
        label: 'Taille',
        shortLabel: 'Taille',
        unit: 'cm',
        color: '#10b981',
        colorDark: '#34d399',
        icon: <TrendingUp className="w-4 h-4" />,
    },
    {
        key: 'glycemie',
        label: 'Glycémie',
        shortLabel: 'Glyc',
        unit: 'mmol/L',
        color: '#06b6d4',
        colorDark: '#22d3ee',
        icon: <Droplet className="w-4 h-4" />,
        normalMin: 4.0,
        normalMax: 7.0,
    },
    {
        key: 'pressionArterielleSystolique',
        label: 'PA Systolique',
        shortLabel: 'PA Sys',
        unit: 'mmHg',
        color: '#3b82f6',
        colorDark: '#60a5fa',
        icon: <TrendingUp className="w-4 h-4" />,
        normalMin: 90,
        normalMax: 140,
    },
    {
        key: 'pressionArterielleDiastolique',
        label: 'PA Diastolique',
        shortLabel: 'PA Dia',
        unit: 'mmHg',
        color: '#8b5cf6',
        colorDark: '#a78bfa',
        icon: <TrendingDown className="w-4 h-4" />,
        normalMin: 60,
        normalMax: 90,
    },
    {
        key: 'frequenceFoetale',
        label: 'Fréquence Fœtale',
        shortLabel: 'FCF',
        unit: 'bpm',
        color: '#ec4899',
        colorDark: '#f472b6',
        icon: <Heart className="w-4 h-4" />,
        normalMin: 110,
        normalMax: 160,
    },
];

export default function PatientParametersChart({ parametres, patientAge }: PatientParametersChartProps) {
    const [selectedParams, setSelectedParams] = useState<ParameterKey[]>(['temperature', 'pressionArterielleSystolique', 'frequenceFoetale']);
    const [chartType, setChartType] = useState<'line' | 'area'>('area');

    // Préparer les données pour le graphique (inverser pour avoir l'ordre chronologique)
    const chartData = [...parametres].reverse().map((p) => ({
        date: format(new Date(p.dateMesure), 'dd/MM', { locale: fr }),
        fullDate: format(new Date(p.dateMesure), 'dd MMM yyyy', { locale: fr }),
        semaine: `SA ${p.semaineGrossesse}`,
        temperature: p.temperature,
        poidsPatient: p.poidsPatient,
        taillePatient: p.taillePatient,
        pressionArterielleSystolique: p.pressionArterielleSystolique,
        pressionArterielleDiastolique: p.pressionArterielleDiastolique,
        frequenceFoetale: p.frequenceFoetale,
        glycemie: p.glycemie,
    }));

    const toggleParam = (key: ParameterKey) => {
        setSelectedParams(prev =>
            prev.includes(key)
                ? prev.filter(k => k !== key)
                : [...prev, key]
        );
    };

    // Custom tooltip
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (!active || !payload || !payload.length) return null;

        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-xl border border-gray-200 dark:border-gray-700">
                <p className="font-semibold text-gray-900 dark:text-white mb-2">{payload[0]?.payload?.fullDate}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{payload[0]?.payload?.semaine}</p>
                <div className="space-y-1">
                    {payload.map((entry: any, index: number) => {
                        const config = PARAMETERS.find(p => p.key === entry.dataKey);
                        return (
                            <div key={index} className="flex items-center justify-between gap-4">
                                <span className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
                                    <span style={{ color: entry.color }}>{config?.icon}</span>
                                    {config?.label}:
                                </span>
                                <span className="font-semibold" style={{ color: entry.color }}>
                                    {entry.value.toFixed(1)} {config?.unit}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // Statistiques rapides
    const getStats = (key: ParameterKey) => {
        const values = parametres.map(p => p[key]);
        return {
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            latest: values[0],
            trend: values[0] > values[1] ? 'up' : values[0] < values[1] ? 'down' : 'stable',
        };
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Évolution des Paramètres
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {parametres.length} mesures sur les dernières semaines
                        </p>
                    </div>
                </div>

                {/* Chart type toggle */}
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                    <button
                        onClick={() => setChartType('area')}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${chartType === 'area'
                            ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                            }`}
                    >
                        Aire
                    </button>
                    <button
                        onClick={() => setChartType('line')}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${chartType === 'line'
                            ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                            }`}
                    >
                        Ligne
                    </button>
                </div>
            </div>

            {/* Parameter selector pills */}
            <div className="flex flex-wrap gap-2 mb-6">
                {PARAMETERS.map((param) => {
                    const isSelected = selectedParams.includes(param.key);
                    return (
                        <button
                            key={param.key}
                            onClick={() => toggleParam(param.key)}
                            className={`
                                flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium
                                transition-all duration-200 border-2
                                ${isSelected
                                    ? 'border-transparent shadow-md'
                                    : 'border-gray-200 dark:border-gray-600 bg-transparent text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                                }
                            `}
                            style={isSelected ? {
                                backgroundColor: `${param.color}20`,
                                color: param.color,
                                borderColor: param.color,
                            } : {}}
                        >
                            {param.icon}
                            <span className="hidden sm:inline">{param.label}</span>
                            <span className="sm:hidden">{param.shortLabel}</span>
                        </button>
                    );
                })}
            </div>

            {/* Chart */}
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'area' ? (
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                {PARAMETERS.map((param) => (
                                    <linearGradient key={param.key} id={`gradient-${param.key}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={param.color} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={param.color} stopOpacity={0} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                            <XAxis
                                dataKey="date"
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <YAxis
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            {PARAMETERS.filter(p => selectedParams.includes(p.key)).map((param) => (
                                <Area
                                    key={param.key}
                                    type="monotone"
                                    dataKey={param.key}
                                    name={param.shortLabel}
                                    stroke={param.color}
                                    fill={`url(#gradient-${param.key})`}
                                    strokeWidth={2}
                                    dot={{ r: 4, fill: param.color }}
                                    activeDot={{ r: 6, fill: param.color }}
                                />
                            ))}
                        </AreaChart>
                    ) : (
                        <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                            <XAxis
                                dataKey="date"
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <YAxis
                                tick={{ fill: '#9ca3af', fontSize: 12 }}
                                axisLine={{ stroke: '#e5e7eb' }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            {PARAMETERS.filter(p => selectedParams.includes(p.key)).map((param) => (
                                <Line
                                    key={param.key}
                                    type="monotone"
                                    dataKey={param.key}
                                    name={param.shortLabel}
                                    stroke={param.color}
                                    strokeWidth={2}
                                    dot={{ r: 4, fill: param.color, strokeWidth: 0 }}
                                    activeDot={{ r: 6, fill: param.color }}
                                />
                            ))}
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </div>

            {/* Quick Stats */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {PARAMETERS.filter(p => selectedParams.includes(p.key)).map((param) => {
                    const stats = getStats(param.key);
                    const config = PARAMETERS.find(p => p.key === param.key)!;

                    return (
                        <div
                            key={param.key}
                            className="p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <span style={{ color: param.color }}>{param.icon}</span>
                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    {param.shortLabel}
                                </span>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-lg font-bold text-gray-900 dark:text-white">
                                    {stats.latest.toFixed(1)}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{param.unit}</span>
                            </div>
                            <div className="flex items-center gap-1 mt-1">
                                {stats.trend === 'up' && (
                                    <TrendingUp className="w-3 h-3 text-red-500" />
                                )}
                                {stats.trend === 'down' && (
                                    <TrendingDown className="w-3 h-3 text-green-500" />
                                )}
                                {stats.trend === 'stable' && (
                                    <Activity className="w-3 h-3 text-gray-400" />
                                )}
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {stats.min.toFixed(1)} - {stats.max.toFixed(1)}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
