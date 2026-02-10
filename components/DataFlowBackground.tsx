"use client";

import React, { useEffect, useRef } from 'react';

interface DataFlowBackgroundProps {
    particleCount?: number;
    connectionDistance?: number;
    speed?: number;
}

export const DataFlowBackground: React.FC<DataFlowBackgroundProps> = ({
    particleCount = 40,
    connectionDistance = 150,
    speed = 0.5
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let particles: { x: number; y: number; vx: number; vy: number; size: number }[] = [];
        let animationFrameId: number;
        let width = 0;
        let height = 0;

        const resize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            initParticles();
        };

        const initParticles = () => {
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * speed,
                    vy: (Math.random() - 0.5) * speed,
                    size: Math.random() * 2 + 1
                });
            }
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);

            // Detection of dark mode to adjust colors
            const isDark = document.documentElement.classList.contains('dark');
            const primaryColor = isDark ? '129, 140, 248' : '79, 70, 229'; // Indigo-400 for dark, Indigo-600 for light

            // Update and draw particles
            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy;

                // Bounce off walls
                if (p.x < 0 || p.x > width) p.vx *= -1;
                if (p.y < 0 || p.y > height) p.vy *= -1;

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${primaryColor}, ${isDark ? '0.3' : '0.1'})`;
                ctx.fill();

                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < connectionDistance) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${primaryColor}, ${isDark ? '0.15' : '0.05'} * ${1 - dist / connectionDistance})`;
                        ctx.lineWidth = isDark ? 1.2 : 0.6;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });

            animationFrameId = requestAnimationFrame(draw);
        };

        window.addEventListener('resize', resize);
        resize();
        draw();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationFrameId);
        };
    }, [particleCount, connectionDistance, speed]);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 z-1 pointer-events-none opacity-15 dark:opacity-60"
        />
    );
};
