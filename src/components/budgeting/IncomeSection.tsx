'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, X, Check } from 'lucide-react';
import { useUpdateIncome } from '@/hooks/useBudgeting';

interface IncomeSectionProps {
  monthlyIncome: number;      // Total monthly income from profile
  budgetAmount: number;        // Budget allocation from suggestion
  totalSpent: number;
  remainingBudget: number;
}

export function IncomeSection({ monthlyIncome, budgetAmount, totalSpent, remainingBudget }: IncomeSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(budgetAmount.toString());
  const [error, setError] = useState('');
  
  const updateIncome = useUpdateIncome();

  const handleSave = async () => {
    const newIncome = parseFloat(inputValue);
    
    if (isNaN(newIncome) || newIncome <= 0 || newIncome > 1000000) {
      setError('Please enter a valid amount between $0.01 and $1,000,000');
      return;
    }
    
    try {
      await updateIncome.mutateAsync(newIncome);
      setIsEditing(false);
      setError('');
    } catch (err) {
      setError('Failed to update income');
    }
  };

  const handleCancel = () => {
    setInputValue(budgetAmount.toString());
    setIsEditing(false);
    setError('');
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
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0a0a0a] border border-cyan-500/20 rounded-lg px-32 py-6 glow-cyan"
    >
      <div className="flex flex-wrap items-center gap-8 justify-between">
        {/* Total Monthly Income (Read-only) */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Total Monthly Income</div>
          <div className="text-2xl font-bold text-white mono-numbers">
            {formatCurrency(monthlyIncome)}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-12 bg-gray-800"></div>

        {/* Budget Allocation (Editable) */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Budget Allocation</div>
          <AnimatePresence mode="wait">
            {!isEditing ? (
              <motion.div 
                key="display"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-2"
              >
                <div className="text-2xl font-bold text-cyan-400 mono-numbers">
                  {formatCurrency(budgetAmount)}
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(true)}
                  className="text-cyan-400 hover:text-cyan-300 p-1.5 hover:bg-cyan-500/10 rounded-lg transition-colors"
                  aria-label="Edit budget allocation"
                >
                  <Edit2 className="w-4 h-4" />
                </motion.button>
              </motion.div>
            ) : (
              <motion.div 
                key="edit"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="pl-7 pr-3 py-1.5 bg-[#1a1a1a] border border-cyan-500/30 text-white rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 w-28 text-lg"
                    placeholder="5,500"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                      if (e.key === 'Escape') handleCancel();
                    }}
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSave}
                  disabled={updateIncome.isPending}
                  className="p-1.5 bg-green-500 text-black rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
                  aria-label="Save"
                >
                  <Check className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCancel}
                  disabled={updateIncome.isPending}
                  className="p-1.5 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors"
                  aria-label="Cancel"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-xs text-red-400 mt-1"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-12 bg-gray-800"></div>

        {/* Total Spent */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Total Spent</div>
          <div className="text-2xl font-bold text-white mono-numbers">
            {formatCurrency(totalSpent)}
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-12 bg-gray-800"></div>

        {/* Remaining to Spend */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Remaining</div>
          <div className={`text-2xl font-bold mono-numbers ${
            remainingBudget >= 0 ? 'text-green-400' : 'text-red-400'
          }`}>
            {formatCurrency(remainingBudget)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

