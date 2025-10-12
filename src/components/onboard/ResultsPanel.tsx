'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FinanceSuggestion } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency, formatPercent } from '@/lib/finance';

interface ResultsPanelProps {
  suggestion: FinanceSuggestion | null;
  loading?: boolean;
  isAdjusted?: boolean;
  profile?: {
    age?: string;
    zipcode?: string;
    monthlyIncome?: string;
    incomeStability?: string;
    dependents?: string;
    hasDebt?: boolean;
  };
}

export function ResultsPanel({ suggestion, loading, isAdjusted, profile }: ResultsPanelProps) {
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Fetch AI-powered suggestions when we have a suggestion and profile
  useEffect(() => {
    if (suggestion && profile && profile.age && profile.monthlyIncome) {
      setLoadingSuggestions(true);
      
      fetch('/api/onboard/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile: {
            ...profile,
            suggestedInvestAmount: suggestion.suggestedInvestAmount,
            suggestedInvestPct: suggestion.suggestedInvestPct,
            suggestedBudgetAmount: suggestion.suggestedBudgetAmount,
            suggestedBudgetPct: suggestion.suggestedBudgetPct,
          }
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.suggestions && Array.isArray(data.suggestions)) {
            setAiSuggestions(data.suggestions);
          }
        })
        .catch(error => {
          console.error('Failed to fetch AI suggestions:', error);
          // Use the original rationale as fallback
          setAiSuggestions(suggestion.rationale || []);
        })
        .finally(() => {
          setLoadingSuggestions(false);
        });
    }
  }, [suggestion, profile]);

  if (loading) {
    return (
      <Card className="sticky top-4" glow>
        <CardHeader>
          <CardTitle className="text-cyan-400">Your Recommendation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-gray-800 rounded-lg"></div>
            <div className="h-20 bg-gray-800 rounded-lg"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded"></div>
              <div className="h-4 bg-gray-800 rounded"></div>
              <div className="h-4 bg-gray-800 rounded"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!suggestion) {
    return (
      <Card className="sticky top-4" glow>
        <CardHeader>
          <CardTitle className="text-cyan-400">Your Recommendation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <motion.div 
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-500/10 border-2 border-cyan-500/30 flex items-center justify-center glow-cyan"
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </motion.div>
            <p className="text-gray-400 text-sm">
              Complete the form to see your personalized recommendation
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="sticky top-4" glow>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-cyan-400">Your Recommendation</CardTitle>
          {isAdjusted && (
            <motion.span 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-xs font-medium px-3 py-1 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 rounded-full border border-blue-500/30"
            >
              Customized
            </motion.span>
          )}
        </div>
        <p className="text-sm text-gray-400 mt-1">
          {isAdjusted ? 'Your personalized allocation' : 'Based on your profile, here\'s what we suggest'}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Investment Recommendation */}
        <motion.div 
          className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-2 border-blue-500/30 rounded-lg p-4 relative overflow-hidden"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl" />
          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-sm font-medium text-blue-300">Monthly Investment</span>
            <span className="text-xs text-blue-400 font-mono">{formatPercent(suggestion.suggestedInvestPct)}</span>
          </div>
          <div className="text-4xl font-bold text-blue-400 mono-numbers relative z-10">
            {formatCurrency(suggestion.suggestedInvestAmount)}
          </div>
        </motion.div>

        {/* Budget Recommendation */}
        <motion.div 
          className="bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border-2 border-cyan-500/30 rounded-lg p-4 glow-cyan relative overflow-hidden"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/10 rounded-full blur-2xl" />
          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-sm font-medium text-cyan-300">Monthly Budget</span>
            <span className="text-xs text-cyan-400 font-mono">{formatPercent(suggestion.suggestedBudgetPct)}</span>
          </div>
          <div className="text-4xl font-bold text-cyan-400 mono-numbers relative z-10 text-glow-cyan">
            {formatCurrency(suggestion.suggestedBudgetAmount)}
          </div>
        </motion.div>

        {/* AI-Powered Insights */}
        <div className="pt-4 border-t border-gray-800">
          <h4 className="text-sm font-semibold mb-3 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            Personalized Insights • Gemini AI Powered
          </h4>
          
          {loadingSuggestions ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex items-start">
                  <div className="w-4 h-4 bg-cyan-500/20 rounded-full mr-2 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 h-4 bg-gray-800 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-2">
              {(aiSuggestions.length > 0 ? aiSuggestions : suggestion.rationale).map((reason, index) => (
                <motion.li 
                  key={index} 
                  className="text-sm text-gray-300 flex items-start"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <svg className="w-4 h-4 text-cyan-400 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>{reason}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* Disclaimer */}
        <div className="pt-4 border-t border-gray-800">
          <p className="text-xs text-gray-500">
            This recommendation is a starting point. You can adjust it anytime based on your goals and comfort level.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

