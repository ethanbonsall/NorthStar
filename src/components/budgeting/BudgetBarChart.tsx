'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Check, X, Home, Car, Utensils, Tv, PiggyBank, TrendingUp, TrendingDown, Receipt } from 'lucide-react';
import { BudgetCategory } from '@/types';
import { useUpdateCategoryBudget } from '@/hooks/useBudgeting';
import { TransactionListModal } from './TransactionListModal';

interface BudgetBarChartProps {
  categories: BudgetCategory[];
  totalIncome: number;
}

const iconMap: Record<string, any> = {
  'home': Home,
  'car': Car,
  'utensils': Utensils,
  'tv': Tv,
  'piggy-bank': PiggyBank,
};

export function BudgetBarChart({ categories, totalIncome }: BudgetBarChartProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory | null>(null);
  
  const updateCategoryBudget = useUpdateCategoryBudget();

  const handleEdit = (category: BudgetCategory) => {
    setEditingId(category.id);
    setEditValue(category.budgetedAmount.toString());
  };

  const handleSave = async (categoryId: string) => {
    const amount = parseFloat(editValue);
    
    if (isNaN(amount) || amount < 0) {
      return;
    }
    
    try {
      await updateCategoryBudget.mutateAsync({ categoryId, amount });
      setEditingId(null);
    } catch (err) {
      console.error('Failed to update category:', err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValue('');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getProgressColor = (percentUsed: number, isOverBudget: boolean) => {
    if (isOverBudget || percentUsed >= 100) {
      return 'bg-red-500';
    } else if (percentUsed >= 90) {
      return 'bg-red-500';
    } else if (percentUsed >= 75) {
      return 'bg-orange-500';
    } else if (percentUsed >= 50) {
      return 'bg-yellow-500';
    } else {
      return 'bg-green-500';
    }
  };

  const getBackgroundColor = (percentUsed: number, isOverBudget: boolean) => {
    if (isOverBudget || percentUsed >= 100) {
      return 'bg-red-500/5 border-red-500/30';
    } else if (percentUsed >= 90) {
      return 'bg-red-500/5 border-red-500/30';
    } else if (percentUsed >= 75) {
      return 'bg-orange-500/5 border-orange-500/30';
    } else if (percentUsed >= 50) {
      return 'bg-yellow-500/5 border-yellow-500/30';
    } else {
      return 'bg-gray-800/20 border-gray-700';
    }
  };

  const getButtonBorderColor = (percentUsed: number, isOverBudget: boolean) => {
    if (isOverBudget || percentUsed >= 100) {
      return 'border-red-500 text-red-400 hover:bg-red-500/10';
    } else if (percentUsed >= 90) {
      return 'border-red-500 text-red-400 hover:bg-red-500/10';
    } else if (percentUsed >= 75) {
      return 'border-orange-500 text-orange-400 hover:bg-orange-500/10';
    } else if (percentUsed >= 50) {
      return 'border-yellow-500 text-yellow-400 hover:bg-yellow-500/10';
    } else {
      return 'border-green-500 text-green-400 hover:bg-green-500/10';
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-cyan-500/20 rounded-lg p-4 glow-cyan h-full flex flex-col">
      <motion.h3 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-lg font-semibold text-cyan-400 mb-4"
      >
        Budget Allocation Progress
      </motion.h3>

      {/* Category Progress Bars */}
      <div className="flex flex-col gap-3 flex-1">
        <AnimatePresence>
          {categories.map((category, index) => {
            const Icon = iconMap[category.icon] || Home;
            const difference = category.budgetedAmount - category.actualSpend;
            const isOverBudget = difference < 0;
            const percentUsed = (category.actualSpend / category.budgetedAmount) * 100;
            const isEditing = editingId === category.id;

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-lg border-2 transition-all flex-1 ${getBackgroundColor(percentUsed, isOverBudget)}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-14 h-14 rounded-lg flex items-center justify-center shadow-sm"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      <Icon className="w-7 h-7" style={{ color: category.color }} />
                    </motion.div>
                    <div>
                      <h4 className="font-bold text-white text-xl">{category.name}</h4>
                      <p className="text-sm text-gray-400">{category.transactionCount} transactions</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {category.trend !== 0 && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`flex items-center gap-1 text-sm ${
                          category.trend > 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                      >
                        {category.trend > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        <span className="font-semibold">{Math.abs(category.trend)}%</span>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Progress Bar - More Prominent */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-2">
                    <div>
                      <span className="text-gray-400">Spent: </span>
                      <span className="font-bold text-white mono-numbers text-base">{formatCurrency(category.actualSpend)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">of </span>
                      <span className="font-bold text-white mono-numbers text-base">{formatCurrency(category.budgetedAmount)}</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-6 overflow-hidden shadow-inner border border-gray-700">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(percentUsed, 100)}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full flex items-center justify-end pr-3 ${getProgressColor(percentUsed, isOverBudget)}`}
                    >
                      <span className="text-white text-sm font-bold drop-shadow">
                        {Math.round(percentUsed)}%
                      </span>
                    </motion.div>
                  </div>
                  {isOverBudget && percentUsed > 100 && (
                    <div className="mt-2">
                      <div className="flex justify-end text-sm text-red-400 font-semibold">
                        {Math.round(percentUsed - 100)}% over budget
                      </div>
                    </div>
                  )}
                </div>

                {/* Budget Amount and Actions */}
                <div className="flex items-center justify-between">
                  {isEditing ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                        <input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="pl-8 pr-3 py-2 bg-[#1a1a1a] border border-cyan-500/30 text-white rounded-md w-36 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSave(category.id);
                            if (e.key === 'Escape') handleCancel();
                          }}
                        />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSave(category.id)}
                        disabled={updateCategoryBudget.isPending}
                        className="p-2 bg-green-500 text-black rounded-md hover:bg-green-600 disabled:opacity-50"
                      >
                        <Check className="w-5 h-5" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCancel}
                        disabled={updateCategoryBudget.isPending}
                        className="p-2 bg-gray-700 text-gray-200 rounded-md hover:bg-gray-600 disabled:opacity-50"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    </motion.div>
                  ) : (
                    <>
                      <div>
                        <p className="text-sm text-gray-400">Budget</p>
                        <p className="text-lg font-bold text-white mono-numbers">
                          {formatCurrency(category.budgetedAmount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-4 py-2.5 bg-[#0a0a0a] border-2 rounded-lg transition-colors shadow-sm flex items-center gap-2 ${getButtonBorderColor(percentUsed, isOverBudget)}`}
                          title="View transactions"
                        >
                          <Receipt className="w-5 h-5" />
                          <span className="text-sm font-medium">View Details</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleEdit(category)}
                          className="p-2.5 text-cyan-400 hover:bg-cyan-500/10 rounded-lg transition-colors"
                          title="Edit budget"
                        >
                          <Edit2 className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </>
                  )}
                </div>

                {/* Difference Indicator */}
                {!isEditing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-3 pt-3 border-t border-gray-800"
                  >
                    <p className={`text-sm font-semibold mono-numbers ${
                      isOverBudget ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {isOverBudget ? '⚠️ Over' : '✓ Under'} by {formatCurrency(Math.abs(difference))}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Transaction List Modal */}
      {selectedCategory && (
        <TransactionListModal
          isOpen={!!selectedCategory}
          onClose={() => setSelectedCategory(null)}
          categoryId={selectedCategory.id}
          categoryName={selectedCategory.name}
          categoryColor={selectedCategory.color}
        />
      )}
    </div>
  );
}

