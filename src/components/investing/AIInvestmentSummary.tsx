'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2 } from 'lucide-react';
import { useInvestmentSummary } from '@/hooks/useInvesting';

export function AIInvestmentSummary() {
  const { data, isLoading, error } = useInvestmentSummary();
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Typing animation effect
  useEffect(() => {
    if (data?.summary) {
      setIsTyping(true);
      setDisplayedText('');
      
      const text = data.summary;
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayedText(text.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 20); // Typing speed: 20ms per character

      return () => clearInterval(typingInterval);
    }
  }, [data?.summary]);

  // Debug logging
  useEffect(() => {
    console.log('AIInvestmentSummary state:', { 
      isLoading, 
      hasError: !!error,
      errorMessage: error?.message,
      hasData: !!data,
      hasSummary: !!data?.summary
    });
  }, [isLoading, error, data]);

  if (error || !data) {
    console.log('AIInvestmentSummary: Not rendering (error or no data)');
    return null; // Silently fail - summary is optional
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="rounded-lg border-2 border-cyan-500/30 p-6 relative overflow-hidden glow-cyan"
      style={{
        background: 'linear-gradient(135deg, #1a0b2e 0%, #0a1929 25%, #0d1b2a 50%, #0f172a 75%, #1a0b3e 100%)',
      }}
    >
      {/* Animated background gradient overlay */}
      <motion.div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(59, 130, 246, 0.12) 25%, rgba(6, 182, 212, 0.15) 50%, rgba(139, 92, 246, 0.12) 75%, rgba(168, 85, 247, 0.15) 100%)',
          backgroundSize: '200% 200%',
        }}
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      
      {/* Floating orbs for AI effect */}
      <div className="absolute top-0 left-1/4 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-blue-500/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg glow-cyan-strong"
          >
            <Sparkles className="w-5 h-5 text-black" />
          </motion.div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              AI Investment Insights
              {isTyping && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="inline-block w-2 h-4 bg-cyan-400 rounded-sm"
                />
              )}
            </h3>
            <p className="text-xs text-gray-400">Powered by Gemini AI</p>
          </div>
        </div>

        {/* Summary Text */}
        <div className="bg-black/40 backdrop-blur-sm rounded-lg p-4 min-h-[100px] border border-purple-500/30 shadow-lg">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-6">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mb-2" />
              <p className="text-sm text-gray-400">Analyzing your portfolio...</p>
            </div>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-200 leading-relaxed"
            >
              {displayedText}
              {isTyping && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-0.5 h-5 bg-cyan-400 ml-1 align-middle"
                />
              )}
            </motion.p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

