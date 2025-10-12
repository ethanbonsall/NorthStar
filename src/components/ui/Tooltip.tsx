'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';

interface TooltipProps {
  children: React.ReactNode;
  content: string | React.ReactNode;
  className?: string;
}

export function Tooltip({ children, content, className = '' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'top' | 'bottom'; arrowLeft: number }>({ top: 0, left: 0, placement: 'top', arrowLeft: 12 });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  const measureAndPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    // Determine placement by available viewport space
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    const preferTop = spaceAbove > spaceBelow && spaceAbove > 80; // needs at least ~80px above

    // Measure tooltip (fallback to estimates if not mounted yet)
    const tooltipEl = tooltipRef.current;
    const estWidth = 320;
    const estHeight = 120;
    const width = tooltipEl?.offsetWidth || estWidth;
    const height = tooltipEl?.offsetHeight || estHeight;

    // Compute top/left so the tooltip hugs the icon with an offset
    const verticalGap = 12;
    const top = preferTop ? (rect.top - verticalGap - height) : (rect.bottom + verticalGap);

    // Center horizontally over the trigger, clamped to viewport
    const desiredLeft = rect.left + rect.width / 2 - width / 2;
    const left = clamp(desiredLeft, 8, window.innerWidth - width - 8);

    // Arrow should point at the trigger center inside the tooltip box
    const triggerCenter = rect.left + rect.width / 2;
    const arrowLeft = clamp(triggerCenter - left, 10, width - 10);

    setCoords({ top, left, placement: preferTop ? 'top' : 'bottom', arrowLeft });
  };

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    // Show first so we can measure the tooltip, then position next frame
    setIsVisible(true);
    requestAnimationFrame(() => {
      measureAndPosition();
    });
    window.addEventListener('scroll', measureAndPosition, true);
    window.addEventListener('resize', measureAndPosition);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
      window.removeEventListener('scroll', measureAndPosition, true);
      window.removeEventListener('resize', measureAndPosition);
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      window.removeEventListener('scroll', measureAndPosition, true);
      window.removeEventListener('resize', measureAndPosition);
    };
  }, [measureAndPosition]);

  return (
    <div 
      ref={triggerRef}
      className={`relative inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}

      {createPortal(
        <AnimatePresence>
          {isVisible && (
            <motion.div
              key="tooltip"
              initial={{ opacity: 0, y: coords.placement === 'top' ? 6 : -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: coords.placement === 'top' ? 6 : -6, scale: 0.98 }}
              transition={{ duration: 0.12 }}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              ref={tooltipRef}
              className="fixed z-[9999] px-4 py-3 text-sm text-white bg-gray-900 border border-gray-700 rounded-lg shadow-2xl pointer-events-auto whitespace-normal min-w-[280px] max-w-[520px]"
              style={{
                top: coords.top,
                left: coords.left,
              }}
            >
              <div className="relative z-10">{content}</div>
              {/* Arrow */}
              <div 
                className={`absolute w-3 h-3 bg-gray-900 border-gray-700 transform rotate-45 ${coords.placement === 'top' ? 'border-b border-r' : 'border-t border-l'}`}
                style={{
                  left: `${coords.arrowLeft}px`,
                  [coords.placement === 'top' ? 'bottom' : 'top']: '-6px',
                } as React.CSSProperties}
              />
            </motion.div>
          )}
        </AnimatePresence>,
        typeof window !== 'undefined' ? document.body : (globalThis as typeof globalThis & { document?: { body?: HTMLElement } }).document?.body || document.createElement('div')
      )}
    </div>
  );
}

