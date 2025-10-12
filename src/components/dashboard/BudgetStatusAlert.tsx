'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface BudgetStatusAlertProps {
  totalSpend: number;
  budgetAmount: number;
}

export function BudgetStatusAlert({ totalSpend, budgetAmount }: BudgetStatusAlertProps) {
  const difference = budgetAmount - totalSpend;
  const percentageUsed = (totalSpend / budgetAmount) * 100;
  const isOverBudget = difference < 0;
  const isNearLimit = !isOverBudget && percentageUsed >= 85;

  if (isOverBudget) {
    const overAmount = Math.abs(difference);
    const overPercentage = ((totalSpend - budgetAmount) / budgetAmount * 100).toFixed(1);
    
    return (
      <motion.div 
        className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-2 border-red-500/30 rounded-lg p-6 mb-6 glow-cyan relative overflow-hidden"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl" />
        <div className="flex items-start relative z-10">
          <div className="flex-shrink-0">
            <span className="text-4xl">⚠️</span>
          </div>
          <div className="ml-4 flex-1">
            <h3 className="text-xl font-bold text-red-400 mb-2">
              Over Budget This Month
            </h3>
            <p className="text-gray-300 mb-3">
              You&apos;ve spent <span className="font-bold text-red-400 mono-numbers">${totalSpend.toFixed(0)}</span> out of your{' '}
              <span className="font-bold text-white mono-numbers">${budgetAmount.toFixed(0)}</span> budget.
            </p>
            <div className="bg-gray-900 rounded-full h-4 mb-3 overflow-hidden border border-red-500/30">
              <motion.div 
                className="bg-gradient-to-r from-red-500 to-orange-500 h-full relative"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(percentageUsed, 100)}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-pulse" />
              </motion.div>
            </div>
            <p className="text-sm text-red-300 mono-numbers">
              <span className="font-semibold">${overAmount.toFixed(0)} over budget</span> ({overPercentage}% above target)
            </p>
            <div className="mt-4 flex items-center text-sm text-gray-400 bg-red-500/10 rounded-lg p-3 border border-red-500/20">
              <span>💡</span>
              <span className="ml-2">Review your spending categories to identify areas to cut back.</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (isNearLimit) {
    const remaining = difference;
    
    return (
      <motion.div 
        className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-2 border-amber-500/30 rounded-lg p-6 mb-6 glow-cyan relative overflow-hidden"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="flex items-start relative z-10">
          <div className="flex-shrink-0">
            <span className="text-4xl">⚡</span>
          </div>
          <div className="ml-4 flex-1">
            <h3 className="text-xl font-bold text-amber-400 mb-2">
              Approaching Budget Limit
            </h3>
            <p className="text-gray-300 mb-3">
              You&apos;ve used <span className="font-bold text-amber-400 mono-numbers">{percentageUsed.toFixed(0)}%</span> of your monthly budget.
            </p>
            <div className="bg-gray-900 rounded-full h-4 mb-3 overflow-hidden border border-amber-500/30">
              <motion.div 
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-full relative"
                initial={{ width: 0 }}
                animate={{ width: `${percentageUsed}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-pulse" />
              </motion.div>
            </div>
            <p className="text-sm text-amber-300 mono-numbers">
              <span className="font-semibold">${remaining.toFixed(0)} remaining</span> for the rest of the month
            </p>
            <div className="mt-4 flex items-center text-sm text-gray-400 bg-amber-500/10 rounded-lg p-3 border border-amber-500/20">
              <span>💡</span>
              <span className="ml-2">Consider limiting discretionary spending to stay on track.</span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Under budget - all good!
  const remaining = difference;
  
  return (
    <motion.div 
      className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-2 border-green-500/30 rounded-lg p-6 mb-6 glow-green relative overflow-hidden"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl" />
      <div className="flex items-start relative z-10">
        <div className="flex-shrink-0">
          <span className="text-4xl">✅</span>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-xl font-bold text-green-400 mb-2">
            On Track This Month
          </h3>
          <p className="text-gray-300 mb-3">
            You&apos;ve spent <span className="font-bold text-white mono-numbers">${totalSpend.toFixed(0)}</span> of your{' '}
            <span className="font-bold text-green-400 mono-numbers">${budgetAmount.toFixed(0)}</span> budget.
          </p>
          <div className="bg-gray-900 rounded-full h-4 mb-3 overflow-hidden border border-green-500/30">
            <motion.div 
              className="bg-gradient-to-r from-green-500 to-emerald-500 h-full relative"
              initial={{ width: 0 }}
              animate={{ width: `${percentageUsed}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 animate-pulse" />
            </motion.div>
          </div>
          <p className="text-sm text-green-300 mono-numbers">
            <span className="font-semibold">${remaining.toFixed(0)} remaining</span> ({(100 - percentageUsed).toFixed(0)}% of budget left)
          </p>
          <div className="mt-4 flex items-center text-sm text-gray-400 bg-green-500/10 rounded-lg p-3 border border-green-500/20">
            <span>🎉</span>
            <span className="ml-2">Great job managing your spending!</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
