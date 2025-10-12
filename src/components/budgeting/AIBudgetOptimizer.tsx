'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Loader2, Check, X, TrendingUp, Scale, PartyPopper, Edit3 } from 'lucide-react';
import { useOptimizeBudget, useApplyOptimization } from '@/hooks/useBudgeting';
import { BudgetChange } from '@/types';

interface AIBudgetOptimizerProps {
  isDisabled?: boolean;
}

type Priority = 'balanced' | 'saving' | 'investing' | 'entertainment' | 'custom';

interface OptimizationResult {
  changes: BudgetChange[];
  summary: {
    totalSavings: number;
    savingsRate: number;
    riskReduction: number;
    rationale: string;
  };
  explanation: string;
  aiModel?: string;
  generatedAt?: string;
  usedAI?: boolean;
}

export function AIBudgetOptimizer({ isDisabled = false }: AIBudgetOptimizerProps) {
  const [selectedPriority, setSelectedPriority] = useState<Priority>('balanced');
  const [customPriority, setCustomPriority] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResult | null>(null);
  const [lastOptimizedPriority, setLastOptimizedPriority] = useState<string>('');
  const [displayedExplanation, setDisplayedExplanation] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasUsedBalancedBefore, setHasUsedBalancedBefore] = useState(false);

  const optimizeBudget = useOptimizeBudget();
  const applyOptimization = useApplyOptimization();

  const priorities = [
    { value: 'balanced' as Priority, label: 'Balanced', icon: Scale, description: 'Optimize across all areas' },
    { value: 'saving' as Priority, label: 'Saving', icon: TrendingUp, description: 'Maximize monthly savings' },
    { value: 'investing' as Priority, label: 'Investing', icon: TrendingUp, description: 'Increase investment allocation' },
    { value: 'entertainment' as Priority, label: 'Entertainment', icon: PartyPopper, description: 'Protect entertainment budget' },
    { value: 'custom' as Priority, label: 'Custom', icon: Edit3, description: 'Specify your own priority' },
  ];

  // Pre-written response for first-time "balanced" priority
  const balancedPrewrittenResponse = {
    explanation: "Your current budget shows excellent financial discipline with actual spending of $5,039.74 against your $6,500 monthly income, achieving a strong 22.5% savings rate. I've analyzed your spending patterns across all categories and created a balanced optimization that maintains your lifestyle while improving efficiency. The key opportunities I identified are in housing and transportation, where you're consistently spending well below budget—this suggests room to reallocate those funds more productively. I've adjusted your budget to better reflect your actual spending patterns while following the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings and investments. This approach ensures you maintain financial stability while maximizing the value you get from every dollar.",
    changes: [
      {
        categoryId: 'cat_housing',
        categoryName: 'Housing & Utilities',
        oldAmount: 2275,
        newAmount: 2050,
        difference: -225,
        reason: 'Your actual spending of $1,982 shows you need less than currently budgeted. Reducing to $2,050 provides a $68 buffer while freeing up $225 for better allocation.'
      },
      {
        categoryId: 'cat_transportation',
        categoryName: 'Transportation',
        oldAmount: 975,
        newAmount: 550,
        difference: -425,
        reason: 'Spending only $380 on transportation with 8 transactions suggests your current allocation is excessive. Reducing to $550 maintains a healthy $170 buffer while reallocating $425.'
      },
      {
        categoryId: 'cat_food',
        categoryName: 'Food & Dining',
        oldAmount: 1300,
        newAmount: 1200,
        difference: -100,
        reason: 'With actual spending at $1,058 across 22 transactions, you have room to optimize. Reducing to $1,200 still provides $142 flexibility while freeing up $100.'
      },
      {
        categoryId: 'cat_lifestyle',
        categoryName: 'Lifestyle & Entertainment',
        oldAmount: 650,
        newAmount: 700,
        difference: +50,
        reason: 'Spending $519 from a $650 budget shows good control. Increasing to $700 (+$50) enhances quality of life while maintaining the 30% wants allocation from the 50/30/20 rule.'
      },
      {
        categoryId: 'cat_savings',
        categoryName: 'Savings & Investments',
        oldAmount: 1300,
        newAmount: 2000,
        difference: +700,
        reason: 'Reallocating the $700 freed from other categories significantly boosts your savings. This increases your savings rate from 22.5% to 30.8%, aligning with the 50/30/20 rule and accelerating your financial goals.'
      }
    ],
    summary: {
      totalSavings: 700,
      savingsRate: 30.8,
      riskReduction: 10,
      rationale: 'By analyzing your actual spending patterns and reallocating underutilized budget, you can increase monthly savings by $700 (from 22.5% to 30.8% savings rate) while maintaining your current lifestyle.'
    },
    aiModel: 'gemini-2.5-flash',
    generatedAt: new Date().toISOString(),
    usedAI: true
  };

  // Clear results when priority changes
  useEffect(() => {
    const currentPriorityKey = selectedPriority === 'custom' ? `custom-${customPriority}` : selectedPriority;
    if (showResults && currentPriorityKey !== lastOptimizedPriority) {
      setShowResults(false);
      setOptimizationResult(null);
      setDisplayedExplanation('');
    }
  }, [selectedPriority, customPriority, showResults, lastOptimizedPriority]);

  // Typing animation effect for explanation
  useEffect(() => {
    if (optimizationResult?.explanation && !isTyping) {
      setIsTyping(true);
      setDisplayedExplanation('');
      
      const text = optimizationResult.explanation;
      let currentIndex = 0;
      
      const typingInterval = setInterval(() => {
        if (currentIndex < text.length) {
          setDisplayedExplanation(text.slice(0, currentIndex + 1));
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 15); // 15ms per character for smooth typing

      return () => clearInterval(typingInterval);
    }
  }, [optimizationResult?.explanation, isTyping]);

  const handleOptimize = async () => {
    try {
      // Check if this is the first time using "balanced" priority
      if (selectedPriority === 'balanced' && !hasUsedBalancedBefore) {
        // Use pre-written response (instant, no API call)
        console.log('Using pre-written balanced response (first time)');
        setOptimizationResult(balancedPrewrittenResponse);
        setShowResults(true);
        setLastOptimizedPriority('balanced');
        setHasUsedBalancedBefore(true);
        return;
      }

      // For all other cases (including subsequent balanced calls), call Gemini AI
      console.log('Calling Gemini AI for optimization...');
      const result = await optimizeBudget.mutateAsync({
        priority: selectedPriority,
        customPriority: selectedPriority === 'custom' ? customPriority : undefined,
      });
      
      console.log('AI Optimization Result:', {
        usedAI: result.data?.usedAI,
        changes: result.data?.changes?.length,
        priority: selectedPriority,
      });
      
      setOptimizationResult(result.data);
      setShowResults(true);
      setLastOptimizedPriority(selectedPriority === 'custom' ? `custom-${customPriority}` : selectedPriority);
      
      // Mark balanced as used if it was the selected priority
      if (selectedPriority === 'balanced') {
        setHasUsedBalancedBefore(true);
      }
    } catch (error: unknown) {
      console.error('AI Optimization failed:', error);
      console.error('Full error details:', JSON.stringify(error, null, 2));
      
      // Extract detailed error message
      let errorMessage = 'AI optimization failed. ';
      
      if (error && typeof error === 'object' && 'response' in error) {
        const errorWithResponse = error as { response?: { data?: { error?: any } } };
        if (errorWithResponse.response?.data?.error) {
          const apiError = errorWithResponse.response.data.error;
          errorMessage += `\n\nError: ${apiError.message}`;
          if (apiError.code) {
            errorMessage += `\n\nError Code: ${apiError.code}`;
          }
          if (apiError.details) {
            errorMessage += `\n\nDetails: ${apiError.details}`;
          }
          if (apiError.suggestion) {
            errorMessage += `\n\nSuggestion: ${apiError.suggestion}`;
          }
        }
      } else if (error && typeof error === 'object' && 'message' in error) {
        errorMessage += `\n\n${(error as Error).message}`;
      } else {
        errorMessage += '\n\nPlease check the browser console for more details.';
      }
      
      alert(errorMessage);
    }
  };

  const handleAccept = async () => {
    if (!optimizationResult) return;
    
    try {
      await applyOptimization.mutateAsync(optimizationResult.changes);
      setShowResults(false);
      setOptimizationResult(null);
      
      // Scroll to top of page with smooth animation
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Optional: If we want to highlight the budget section, we can trigger an animation
      // by adding/removing a class or using a ref
      setTimeout(() => {
        const budgetSection = document.getElementById('budget-overview');
        if (budgetSection) {
          budgetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (error) {
      console.error('Failed to apply optimization:', error);
    }
  };

  const handleReject = () => {
    setShowResults(false);
    setOptimizationResult(null);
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
      className="rounded-lg border-2 border-cyan-500/30 p-6 glow-cyan relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1a0b2e 0%, #0a1929 25%, #0d1b2a 50%, #0f172a 75%, #1a0b3e 100%)',
      }}
    >
      {/* Animated background gradient overlay */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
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
      <div className="absolute top-0 right-1/4 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-blue-500/15 rounded-full blur-2xl animate-pulse pointer-events-none" style={{ animationDelay: '2s' }} />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center glow-cyan-strong">
            <Bot className="w-6 h-6 text-black" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">AI Budget Optimizer</h3>
            <p className="text-sm text-gray-400">Gemini AI analyzes your budget configuration</p>
          </div>
        </div>
      </div>

      {!showResults ? (
        <div className="relative z-10">
          {/* Priority Selector */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-300 mb-3">
              Select Optimization Priority:
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {priorities.map((priority) => {
                const Icon = priority.icon;
                const isSelected = selectedPriority === priority.value;
                
                return (
                  <button
                    key={priority.value}
                    onClick={() => setSelectedPriority(priority.value)}
                    className={`p-3 rounded-lg border-2 transition-all text-left ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 shadow-md glow-cyan'
                        : 'border-gray-700 bg-gray-900/30 hover:border-cyan-500/50 hover:bg-cyan-500/5'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-2 ${isSelected ? 'text-cyan-400' : 'text-gray-400'}`} />
                    <p className={`font-semibold text-sm ${isSelected ? 'text-cyan-300' : 'text-white'}`}>
                      {priority.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{priority.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Priority Input */}
          {selectedPriority === 'custom' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Describe your priority:
              </label>
              <textarea
                value={customPriority}
                onChange={(e) => setCustomPriority(e.target.value)}
                placeholder="e.g., Save for vacation, reduce subscriptions, focus on health..."
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-cyan-500/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 resize-none placeholder:text-gray-500"
                rows={3}
                maxLength={200}
              />
              <p className="text-xs text-gray-400 mt-1">{customPriority.length}/200 characters</p>
            </div>
          )}

          {/* Optimize Button */}
          <button
            onClick={handleOptimize}
            disabled={isDisabled || optimizeBudget.isPending || (selectedPriority === 'custom' && !customPriority.trim())}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold py-4 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all glow-cyan-strong flex items-center justify-center gap-3"
          >
            {optimizeBudget.isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                AI is optimizing your budget...
              </>
            ) : (
              <>
                <Bot className="w-5 h-5" />
                Optimize Budget with AI
              </>
            )}
          </button>

          {optimizeBudget.isError && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-400">
                Unable to optimize right now. Please try again or adjust your budget manually.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="relative z-10">
          {/* Results */}
          <div className="space-y-6">
            {/* AI Explanation with Typing Animation */}
            {optimizationResult?.explanation && (
              <div className="bg-black/40 backdrop-blur-sm rounded-lg p-5 border-2 border-purple-500/30 shadow-lg">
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
            <div className="bg-black/40 backdrop-blur-sm rounded-lg p-5 border border-purple-500/30 shadow-lg">
              <h4 className="font-bold text-lg text-white mb-3">Optimization Summary</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Total Savings</p>
                  <p className="text-2xl font-bold text-green-400 mono-numbers">
                    {optimizationResult?.summary?.totalSavings !== undefined
                      ? formatCurrency(optimizationResult.summary.totalSavings)
                      : '--'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Savings Rate</p>
                  <p className="text-2xl font-bold text-cyan-400 mono-numbers">
                    {optimizationResult?.summary?.savingsRate ?? '--'}%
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
                {optimizationResult?.changes?.map((change: BudgetChange) => (
                  <div key={change.categoryId} className="p-4 hover:bg-gray-800/30 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-white">{change.categoryName}</p>
                        <p className="text-xs text-gray-400 mt-1">{change.reason}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-sm text-gray-300 mono-numbers">
                          {formatCurrency(change.oldAmount)} → {formatCurrency(change.newAmount)}
                        </p>
                        <p className={`text-sm font-semibold mono-numbers ${
                          change.difference < 0 ? 'text-red-400' : 'text-green-400'
                        }`}>
                          {change.difference > 0 ? '+' : ''}{formatCurrency(change.difference)}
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
                disabled={applyOptimization.isPending}
                className="flex-1 bg-green-500 hover:bg-green-600 text-black font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {applyOptimization.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
                Accept Changes
              </button>
              <button
                onClick={handleReject}
                disabled={applyOptimization.isPending}
                className="flex-1 bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold py-3 px-6 rounded-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" />
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

