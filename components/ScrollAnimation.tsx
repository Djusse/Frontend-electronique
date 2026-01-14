'use client';

import { useEffect, useRef, useState, ReactNode } from 'react';

interface ScrollAnimationProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
    duration?: number;
    once?: boolean;
}

export function ScrollAnimation({
    children,
    className = '',
    delay = 0,
    direction = 'up',
    duration = 600,
    once = true
}: ScrollAnimationProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    if (once && ref.current) {
                        observer.unobserve(ref.current);
                    }
                } else if (!once) {
                    setIsVisible(false);
                }
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) {
                observer.unobserve(ref.current);
            }
        };
    }, [once]);

    const getInitialTransform = () => {
        switch (direction) {
            case 'up': return 'translateY(40px)';
            case 'down': return 'translateY(-40px)';
            case 'left': return 'translateX(40px)';
            case 'right': return 'translateX(-40px)';
            case 'fade': return 'translateY(0)';
            default: return 'translateY(40px)';
        }
    };

    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translate(0)' : getInitialTransform(),
                transition: `opacity ${duration}ms ease-out, transform ${duration}ms ease-out`,
                transitionDelay: `${delay}ms`
            }}
        >
            {children}
        </div>
    );
}

// Composant pour animer plusieurs enfants avec délai progressif
interface StaggerAnimationProps {
    children: ReactNode[];
    className?: string;
    staggerDelay?: number;
    direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
    duration?: number;
}

export function StaggerAnimation({
    children,
    className = '',
    staggerDelay = 100,
    direction = 'up',
    duration = 600
}: StaggerAnimationProps) {
    return (
        <div className={className}>
            {children.map((child, index) => (
                <ScrollAnimation
                    key={index}
                    delay={index * staggerDelay}
                    direction={direction}
                    duration={duration}
                >
                    {child}
                </ScrollAnimation>
            ))}
        </div>
    );
}
