'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { formatCurrency, formatPercent } from '@/lib/finance';

interface KPICardsProps {
  monthlyIncome: number;
  investAmount: number;
  investPct: number;
  budgetAmount: number;
  budgetPct: number;
}

export function KPICards({
  monthlyIncome,
  investAmount,
  investPct,
  budgetAmount,
  budgetPct,
}: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Monthly Income */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card glow className="relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-400">Monthly Income</p>
              <p className="text-3xl font-bold text-white mt-2 mono-numbers">
                {formatCurrency(monthlyIncome)}
              </p>
            </div>
            <motion.div 
              className="w-14 h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full flex items-center justify-center border border-cyan-500/30"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <svg className="w-7 h-7 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </motion.div>
          </div>
        </Card>
      </motion.div>

      {/* Investment Target */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 border-2 border-blue-500/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-blue-300">Investment Target</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-3xl font-bold text-blue-400 mono-numbers">
                  {formatCurrency(investAmount)}
                </p>
                <span className="text-sm text-blue-500 mono-numbers">{formatPercent(investPct)}</span>
              </div>
            </div>
            <motion.div 
              className="w-14 h-14 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full flex items-center justify-center border border-blue-500/30"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <svg className="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </motion.div>
          </div>
        </Card>
      </motion.div>

      {/* Budget Target */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border-2 border-cyan-500/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="flex items-center justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-cyan-300">Budget Target</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-3xl font-bold text-cyan-400 mono-numbers">
                  {formatCurrency(budgetAmount)}
                </p>
                <span className="text-sm text-cyan-500 mono-numbers">{formatPercent(budgetPct)}</span>
              </div>
            </div>
            <motion.div 
              className="w-14 h-14 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full flex items-center justify-center border border-cyan-500/30"
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <svg className="w-7 h-7 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </motion.div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
