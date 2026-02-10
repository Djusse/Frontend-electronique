"use client";

import React, { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';

interface CrystalBadgeProps {
    icon: React.ElementType;
    text: string;
    className?: string;
    iconColorClass?: string;
}

export const CrystalBadge: React.FC<CrystalBadgeProps> = ({ icon: Icon, text, className = "", iconColorClass = "text-primary-600 dark:text-primary-400" }) => {
    const ref = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const { left, top } = ref.current.getBoundingClientRect();
        mouseX.set(e.clientX - left);
        mouseY.set(e.clientY - top);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`relative inline-flex items-center space-x-2 px-4 py-2 overflow-hidden rounded-full border border-white/20 bg-white/10 backdrop-blur-md shadow-lg transition-transform duration-300 hover:scale-105 cursor-default ${className}`}
            style={{
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03), inset 0 0 20px 0 rgba(255, 255, 255, 0.05)"
            }}
        >
            {/* Shine Effect */}
            <motion.div
                className="pointer-events-none absolute -inset-px rounded-full opacity-0 transition-opacity duration-300"
                style={{
                    opacity: isHovered ? 1 : 0,
                    background: useMotionTemplate`
            radial-gradient(
              400px circle at ${mouseX}px ${mouseY}px,
              rgba(255, 255, 255, 0.3),
              transparent 80%
            )
          `,
                }}
            />

            {/* Border Highlight */}
            <motion.div
                className="absolute inset-0 rounded-full border border-white/30 pointer-events-none"
                style={{
                    background: useMotionTemplate`
            radial-gradient(
              100px circle at ${mouseX}px ${mouseY}px,
              rgba(255, 255, 255, 0.5),
              transparent 80%
            ) border-box
          `,
                    mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                }}
            />

            <Icon className={`w-4 h-4 z-10 ${iconColorClass}`} />
            <span className="text-xs font-semibold text-gray-800 dark:text-white z-10 filter drop-shadow-sm">
                {text}
            </span>
        </motion.div>
    );
};
