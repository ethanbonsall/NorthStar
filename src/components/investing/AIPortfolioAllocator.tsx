'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Loader2, Check, X, TrendingUp, Edit3, Target } from 'lucide-react';
import { PortfolioAllocation } from '@/types/investing';

interface AIPortfolioAllocatorProps {
  currentAllocations: PortfolioAllocation[];
  onApply: (newAllocations: PortfolioAllocation[]) => Promise<void>;
}

interface AllocationChange {
  symbol: string;
  name: string;
  assetClass: string;
  oldWeight: number;
  newWeight: number;
  difference: number;
  reason: string;
}

interface ReallocationResult {
  changes: AllocationChange[];
  newAllocations: PortfolioAllocation[];
  summary: {
    totalChanges: number;
    rationale: string;
  };
  explanation: string;
  aiModel?: string;
  generatedAt?: string;
  usedAI?: boolean;
}

export function AIPortfolioAllocator({ currentAllocations, onApply }: AIPortfolioAllocatorProps) {
  const [prompt, setPrompt] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [reallocationResult, setReallocationResult] = useState<ReallocationResult | null>(null);
  const [displayedExplanation, setDisplayedExplanation] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Example prompts for inspiration
  const examplePrompts = [
    { label: 'Tech Focus', description: 'Increase tech stocks to 40%', icon: TrendingUp },
    { label: 'Safe Haven', description: 'Shift to more bonds and treasury', icon: Target },
    { label: 'Custom', description: 'Describe your own allocation', icon: Edit3 },
  ];

  // Typing animation effect for explanation
  useEffect(() => {
    if (reallocationResult?.explanation) {
      setIsTyping(true);
      setDisplayedExplanation('');
      
      const text = reallocationResult.explanation;
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayedExplanation(text.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 15);

      return () => clearInterval(typingInterval);
    }
  }, [reallocationResult?.explanation]);

  const handleOptimize = async () => {
    if (!prompt.trim()) return;
    
    setIsOptimizing(true);
    setError(null);

    try {
      const sessionKey = localStorage.getItem('ns:sessionKey');
      const response = await fetch('/api/invest/reallocate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey || '',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          currentAllocations,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to generate allocation');
      }

      const { data } = await response.json();
      setReallocationResult(data);
      setShowResults(true);
    } catch (err: any) {
      console.error('AI Portfolio Reallocation failed:', err);
      setError(err.message || 'Unable to generate allocation. Please try again.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleAccept = async () => {
    if (!reallocationResult) return;
    
    setIsApplying(true);
    try {
      await onApply(reallocationResult.newAllocations);
      setShowResults(false);
      setReallocationResult(null);
      setPrompt('');
      
      // Scroll to top to see updated portfolio
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      console.error('Failed to apply allocation:', error);
      setError('Failed to apply changes. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleReject = () => {
    setShowResults(false);
    setReallocationResult(null);
  };

  const handleExampleClick = (description: string) => {
    setPrompt(description);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div 
      className="rounded-lg border-2 border-blue-500/30 p-6 glow-cyan relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #0a1929 0%, #1a0b2e 25%, #0d1b2a 50%, #0f172a 75%, #1a0b3e 100%)',
      }}
    >
      {/* Animated background gradient overlay */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.12) 25%, rgba(6, 182, 212, 0.15) 50%, rgba(139, 92, 246, 0.12) 75%, rgba(59, 130, 246, 0.15) 100%)',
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
      <div className="absolute top-0 right-1/4 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-purple-500/15 rounded-full blur-2xl animate-pulse pointer-events-none" style={{ animationDelay: '2s' }} />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center glow-cyan-strong">
            <Bot className="w-6 h-6 text-black" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">AI Portfolio Allocator</h3>
            <p className="text-sm text-gray-400">Gemini AI reallocates your portfolio</p>
          </div>
        </div>
      </div>

      {!showResults ? (
        <div className="relative z-10">
          {/* Prompt Input */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-300 mb-3">
              What would you like to invest in?
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I want to invest more in tech stocks like Apple and Google, or I want 60% in index funds and 40% in bonds..."
              className="w-full px-4 py-3 bg-[#1a1a1a] border border-blue-500/30 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none placeholder:text-gray-500"
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-gray-400 mt-1">{prompt.length}/500 characters</p>
          </div>

          {/* Example Prompts */}
          <div className="mb-6">
            <p className="text-sm text-gray-400 mb-3">Try these examples:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {examplePrompts.map((example) => {
                const Icon = example.icon;
                return (
                  <button
                    key={example.label}
                    onClick={() => handleExampleClick(example.description)}
                    className="p-3 rounded-lg border-2 border-gray-700 bg-gray-900/30 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-left"
                  >
                    <Icon className="w-5 h-5 mb-2 text-gray-400" />
                    <p className="font-semibold text-sm text-white">{example.label}</p>
                    <p className="text-xs text-gray-400 mt-1">{example.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleOptimize}
            disabled={isOptimizing || !prompt.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-400 hover:to-cyan-500 text-black font-semibold py-4 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all glow-cyan-strong flex items-center justify-center gap-3"
          >
            {isOptimizing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                AI is analyzing your request...
              </>
            ) : (
              <>
                <Bot className="w-5 h-5" />
                Generate New Allocation
              </>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}
        </div>
      ) : reallocationResult ? (
        <div className="relative z-10">
          {/* Results */}
          <div className="space-y-6">
            {/* AI Explanation with Typing Animation */}
            {reallocationResult.explanation && (
              <div className="bg-black/40 backdrop-blur-sm rounded-lg p-5 border-2 border-blue-500/30 shadow-lg">
                <div className="flex items-start gap-3 mb-3">
                  <Bot className="w-6 h-6 text-cyan-400 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h4 className="font-bold text-lg text-white mb-2 flex items-center gap-2">
                      AI Analysis
                      {isTyping && (
                        <span className="inline-block w-2 h-4 bg-cyan-400 rounded-sm animate-pulse" />
                      )}
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                      {displayedExplanation}
                      {isTyping && (
                        <span className="inline-block w-0.5 h-5 bg-cyan-400 ml-1 animate-pulse align-middle" />
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Summary */}
            <div className="bg-black/40 backdrop-blur-sm rounded-lg p-5 border border-blue-500/30 shadow-lg">
              <h4 className="font-bold text-lg text-white mb-3">Reallocation Summary</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Assets Modified</p>
                  <p className="text-2xl font-bold text-cyan-400 mono-numbers">
                    {reallocationResult.changes.length}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Allocation</p>
                  <p className="text-2xl font-bold text-blue-400 mono-numbers">
                    100%
                  </p>
                </div>
              </div>
            </div>

            {/* Changes Table */}
            <div className="bg-gray-900/30 rounded-lg border border-gray-700 overflow-hidden">
              <div className="p-4 bg-gray-800/50 border-b border-gray-700">
                <h4 className="font-semibold text-white">Proposed Changes</h4>
              </div>
              <div className="divide-y divide-gray-800">
                {reallocationResult.changes.map((change: AllocationChange) => (
                  <div key={change.symbol} className="p-4 hover:bg-gray-800/30 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{change.name}</p>
                        <p className="text-xs text-gray-500">{change.symbol}</p>
                        <p className="text-xs text-gray-400 mt-1">{change.reason}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm text-gray-300 mono-numbers">
                          {change.oldWeight}% → {change.newWeight}%
                        </p>
                        <p className={`text-sm font-semibold mono-numbers ${
                          change.difference < 0 ? 'text-red-400' : 'text-green-400'
                        }`}>
                          {change.difference > 0 ? '+' : ''}{change.difference}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAccept}
                disabled={isApplying}
                className="flex-1 bg-green-500 hover:bg-green-600 text-black font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isApplying ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
                Accept & Apply
              </button>
              <button
                onClick={handleReject}
                disabled={isApplying}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" />
                Reject
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

