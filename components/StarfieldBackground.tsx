'use client';

import { useEffect, useRef, useState } from 'react';

interface StarfieldBackgroundProps {
    className?: string;
    starCount?: number;
    fireflyCount?: number;
}

interface Star {
    x: number;
    y: number;
    size: number;
    baseAlpha: number;
    twinkleSpeed: number;
    alpha: number;
    direction: number;
    vx: number;
    vy: number;
}

interface Firefly {
    x: number;
    y: number;
    size: number;
    angle: number;
    speed: number;
    pulseSpeed: number;
    opacity: number;
    fadingIn: boolean;
}

export function StarfieldBackground({
    className = '',
    starCount = 80,
    fireflyCount = 15
}: StarfieldBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDark, setIsDark] = useState(false);
    const animationRef = useRef<number>();
    const starsRef = useRef<Star[]>([]);
    const firefliesRef = useRef<Firefly[]>([]);

    // Detect dark mode
    useEffect(() => {
        const checkDarkMode = () => {
            setIsDark(document.documentElement.classList.contains('dark'));
        };

        checkDarkMode();

        const observer = new MutationObserver(checkDarkMode);
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    // Theme colors
    const themes = {
        dark: {
            starColor: 'rgba(255, 255, 255,',
            fireflyColor: '147, 197, 253', // Blue-300
        },
        light: {
            starColor: 'rgba(148, 163, 184,',
            fireflyColor: '219, 39, 119', // Pink-600
        }
    };

    // Initialize particles
    const createStar = (width: number, height: number): Star => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.5,
        baseAlpha: Math.random() * 0.4 + 0.1,
        twinkleSpeed: Math.random() * 0.015 + 0.005,
        alpha: Math.random() * 0.4 + 0.1,
        direction: 1,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
    });

    const createFirefly = (width: number, height: number): Firefly => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 1,
        angle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.3 + 0.1,
        pulseSpeed: Math.random() * 0.02 + 0.008,
        opacity: Math.random(),
        fadingIn: true,
    });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };

        resize();
        window.addEventListener('resize', resize);

        // Initialize particles
        const width = canvas.width;
        const height = canvas.height;

        starsRef.current = Array.from({ length: starCount }, () => createStar(width, height));
        firefliesRef.current = Array.from({ length: fireflyCount }, () => createFirefly(width, height));

        const animate = () => {
            if (!canvas || !ctx) return;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const theme = isDark ? themes.dark : themes.light;

            // Update and draw stars
            starsRef.current.forEach(star => {
                // Twinkle
                star.alpha += star.twinkleSpeed * star.direction;
                if (star.alpha >= star.baseAlpha + 0.25 || star.alpha <= star.baseAlpha - 0.1) {
                    star.direction *= -1;
                }

                // Move
                star.x += star.vx;
                star.y += star.vy;

                // Wrap
                if (star.x < 0) star.x = canvas.width;
                if (star.x > canvas.width) star.x = 0;
                if (star.y < 0) star.y = canvas.height;
                if (star.y > canvas.height) star.y = 0;

                // Draw
                ctx.fillStyle = `${theme.starColor} ${Math.max(0, star.alpha)})`;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
            });

            // Update and draw fireflies
            firefliesRef.current.forEach(firefly => {
                // Organic movement
                firefly.angle += (Math.random() - 0.5) * 0.15;
                firefly.x += Math.cos(firefly.angle) * firefly.speed;
                firefly.y += Math.sin(firefly.angle) * firefly.speed;

                // Wrap
                if (firefly.x < -30) firefly.x = canvas.width + 30;
                if (firefly.x > canvas.width + 30) firefly.x = -30;
                if (firefly.y < -30) firefly.y = canvas.height + 30;
                if (firefly.y > canvas.height + 30) firefly.y = -30;

                // Pulse
                if (firefly.fadingIn) {
                    firefly.opacity += firefly.pulseSpeed;
                    if (firefly.opacity >= 0.8) firefly.fadingIn = false;
                } else {
                    firefly.opacity -= firefly.pulseSpeed;
                    if (firefly.opacity <= 0.15) firefly.fadingIn = true;
                }

                // Draw glow
                const gradient = ctx.createRadialGradient(
                    firefly.x, firefly.y, 0,
                    firefly.x, firefly.y, firefly.size * 5
                );
                gradient.addColorStop(0, `rgba(${theme.fireflyColor}, ${firefly.opacity * 0.6})`);
                gradient.addColorStop(1, `rgba(${theme.fireflyColor}, 0)`);

                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(firefly.x, firefly.y, firefly.size * 5, 0, Math.PI * 2);
                ctx.fill();

                // Draw center
                ctx.fillStyle = `rgba(${theme.fireflyColor}, ${Math.min(1, firefly.opacity + 0.2)})`;
                ctx.beginPath();
                ctx.arc(firefly.x, firefly.y, firefly.size, 0, Math.PI * 2);
                ctx.fill();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [isDark, starCount, fireflyCount]);

    return (
        <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
            style={{ zIndex: 0 }}
        />
    );
}
