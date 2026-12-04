"use client";

import { useRef, ReactNode } from 'react';
import { useGSAP } from '@/hooks/useGSAP';
import gsap from 'gsap';

interface AnimatedSectionProps {
  children: ReactNode;
  id?: string;
  className?: string;
  /**
   * Animation variant
   */
  variant?: 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right';
  /**
   * Animation delay in seconds
   */
  delay?: number;
  /**
   * Animation duration in seconds
   */
  duration?: number;
}

/**
 * Animated section with scroll reveal
 *
 * Usage:
 * ```tsx
 * <AnimatedSection variant="fade-up">
 *   <h1>Content here</h1>
 * </AnimatedSection>
 * ```
 */
export function AnimatedSection({
  children,
  id,
  className = '',
  variant = 'fade-up',
  delay = 0,
  duration = 0.45,
}: AnimatedSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      // Skip GSAP animations when user prefers reduced motion
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      const animations = {
        'fade-up': { y: 24, opacity: 0 },
        'fade-in': { opacity: 0 },
        'slide-left': { x: -24, opacity: 0 },
        'slide-right': { x: 24, opacity: 0 },
      };

      gsap.from(sectionRef.current, {
        ...animations[variant],
        duration,
        delay,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
        },
      });
    },
    { dependencies: [variant, delay, duration] }
  );

  return (
    <section ref={sectionRef} id={id} className={className}>
      {children}
    </section>
  );
}
