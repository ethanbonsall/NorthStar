'use client';

import { motion } from 'framer-motion';

interface InvestmentInfoSectionProps {
  monthlyIncome: number;
  investmentAllocation: number; // From suggestion
  monthlyContribution: number;  // Actual portfolio contribution
  budgetAllocation: number;     // Remaining for budget
}

export function InvestmentInfoSection({ 
  monthlyIncome, 
  investmentAllocation, 
  monthlyContribution,
  budgetAllocation 
}: InvestmentInfoSectionProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const investmentPct = (monthlyContribution / monthlyIncome) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0a0a0a] border border-blue-500/20 rounded-lg px-32 py-6 glow-blue mb-8"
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

        {/* Investment Allocation */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Investment Allocation</div>
          <div className="flex items-baseline gap-2">
            <div className="text-2xl font-bold text-blue-400 mono-numbers">
              {formatCurrency(investmentAllocation)}
            </div>
            <div className="text-sm text-blue-500 mono-numbers">
              ({((investmentAllocation / monthlyIncome) * 100).toFixed(0)}%)
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-12 bg-gray-800"></div>

        {/* Monthly Contribution */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Monthly Contribution</div>
          <div className="flex items-baseline gap-2">
            <div className="text-2xl font-bold text-cyan-400 mono-numbers">
              {formatCurrency(monthlyContribution)}
            </div>
            <div className="text-sm text-cyan-500 mono-numbers">
              ({investmentPct.toFixed(0)}%)
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-12 bg-gray-800"></div>

        {/* Budget Allocation */}
        <div className="flex-shrink-0">
          <div className="text-xs font-medium text-gray-400 mb-1.5">Budget Allocation</div>
          <div className="text-2xl font-bold text-white mono-numbers">
            {formatCurrency(budgetAllocation)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

