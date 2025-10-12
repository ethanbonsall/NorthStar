'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, DollarSign, Receipt, Loader2 } from 'lucide-react';
import { Transaction } from '@/types';
import { useCategoryTransactions } from '@/hooks/useBudgeting';

interface TransactionListModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  period?: string;
}

export function TransactionListModal({
  isOpen,
  onClose,
  categoryId,
  categoryName,
  categoryColor,
  period,
}: TransactionListModalProps) {
  const { data, isLoading, error } = useCategoryTransactions(
    isOpen ? categoryId : '',
    period
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[80vh] bg-[#0a0a0a] border-2 border-cyan-500/30 rounded-xl shadow-2xl overflow-hidden flex flex-col glow-cyan-strong"
        >
          {/* Header */}
          <div
            className="px-6 py-4 border-b border-cyan-500/30"
            style={{ backgroundColor: `${categoryColor}10` }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm border"
                  style={{ backgroundColor: `${categoryColor}20`, borderColor: `${categoryColor}40` }}
                >
                  <Receipt className="w-5 h-5" style={{ color: categoryColor }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{categoryName}</h2>
                  <p className="text-sm text-gray-400">Transaction Details</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </motion.button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-400 mb-3" />
                <p className="text-gray-400">Loading transactions...</p>
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 bg-red-500/20 border-2 border-red-500/30 rounded-full flex items-center justify-center mb-3">
                  <span className="text-2xl">⚠️</span>
                </div>
                <p className="text-white font-semibold mb-1">Failed to load transactions</p>
                <p className="text-sm text-gray-400">Please try again later</p>
              </div>
            )}

            {data && (
              <>
                {/* Summary */}
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-900/50 border border-cyan-500/20 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-400 mb-1">Total Spent</p>
                    <p className="text-lg font-bold text-white mono-numbers">
                      {formatCurrency(data.summary.totalAmount)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-400 mb-1">Transactions</p>
                    <p className="text-lg font-bold text-white mono-numbers">
                      {data.summary.transactionCount}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-400 mb-1">Average</p>
                    <p className="text-lg font-bold text-white mono-numbers">
                      {formatCurrency(data.summary.averageAmount)}
                    </p>
                  </div>
                </div>

                {/* Transaction List */}
                {data.transactions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-16 h-16 bg-gray-800/50 border border-gray-700 rounded-full flex items-center justify-center mb-3">
                      <Receipt className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-white font-semibold mb-1">No transactions yet</p>
                    <p className="text-sm text-gray-400">Start spending to see transactions here</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3">
                      All Transactions ({data.transactions.length})
                    </h3>
                    {data.transactions.map((transaction: Transaction, index: number) => (
                      <motion.div
                        key={transaction.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="flex items-center justify-between p-3 bg-gray-900/30 border border-gray-700 rounded-lg hover:border-cyan-500/30 hover:bg-gray-800/50 transition-all"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${categoryColor}15` }}
                          >
                            <DollarSign className="w-5 h-5" style={{ color: categoryColor }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-white truncate">
                              {transaction.merchant}
                            </p>
                            <p className="text-xs text-gray-400 truncate">
                              {transaction.description}
                            </p>
                            <div className="flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3 text-gray-500" />
                              <span className="text-xs text-gray-500">
                                {formatDate(transaction.date)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-bold text-white mono-numbers">
                            {formatCurrency(transaction.amount)}
                          </p>
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
                              transaction.status === 'completed'
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : transaction.status === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                                : 'bg-gray-700 text-gray-300 border border-gray-600'
                            }`}
                          >
                            {transaction.status}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-cyan-500/30 bg-gray-900/50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-400">
                Showing transactions for {period || 'current period'}
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black rounded-lg transition-colors font-medium glow-cyan"
              >
                Close
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

