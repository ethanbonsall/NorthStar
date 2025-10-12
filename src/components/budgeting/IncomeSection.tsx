'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, X, Check } from 'lucide-react';
import { useUpdateIncome } from '@/hooks/useBudgeting';

interface IncomeSectionProps {
  income: number;
  totalSpent: number;
  totalBudgeted: number;
  remainingBudget: number;
}

export function IncomeSection({ income, totalSpent, totalBudgeted, remainingBudget }: IncomeSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(income.toString());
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
    setInputValue(income.toString());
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
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Monthly Income */}
        <div className="md:col-span-1">
          <motion.h3 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-sm font-medium text-gray-500 mb-1"
          >
            Monthly Income
          </motion.h3>
          <AnimatePresence mode="wait">
            {!isEditing ? (
              <motion.div 
                key="display"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-3"
              >
                <motion.p 
                  className="text-2xl font-bold text-gray-900"
                  whileHover={{ scale: 1.02 }}
                >
                  {formatCurrency(income)}
                </motion.p>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(true)}
                  className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                  aria-label="Edit income"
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
                className="flex items-center gap-2 mt-2"
              >
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-32"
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
                  className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
                  aria-label="Save"
                >
                  <Check className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCancel}
                  disabled={updateIncome.isPending}
                  className="p-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors"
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
                className="text-sm text-red-600 mt-2"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Total Spent */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-1"
        >
          <h3 className="text-sm font-medium text-gray-500 mb-1">Total Spent</h3>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(totalSpent)}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {Math.round((totalSpent / income) * 100)}% of income
          </p>
        </motion.div>

        {/* Total Budgeted */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="md:col-span-1"
        >
          <h3 className="text-sm font-medium text-gray-500 mb-1">Total Budgeted</h3>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(totalBudgeted)}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {Math.round((totalBudgeted / income) * 100)}% of income
          </p>
        </motion.div>

        {/* Remaining to Spend */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="md:col-span-1"
        >
          <h3 className="text-sm font-medium text-gray-500 mb-1">Remaining to Spend</h3>
          <p className={`text-2xl font-bold ${
            remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {formatCurrency(remainingBudget)}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {remainingBudget >= 0 ? 'Available from budget' : 'Over budget'}
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

