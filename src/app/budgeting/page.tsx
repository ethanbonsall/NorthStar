'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Header } from '@/components/layout/Header';
import { useBudgetData, useUpcomingEvents } from '@/hooks/useBudgeting';
import { IncomeSection } from '@/components/budgeting/IncomeSection';
import { AIBudgetSummary } from '@/components/budgeting/AIBudgetSummary';
import { SpendingPieChart } from '@/components/budgeting/SpendingPieChart';
import { BudgetBarChart } from '@/components/budgeting/BudgetBarChart';
import { UpcomingEventsCarousel } from '@/components/budgeting/UpcomingEventsCarousel';
import { AIBudgetOptimizer } from '@/components/budgeting/AIBudgetOptimizer';

export default function BudgetingPage() {
  const currentPeriod = new Date().toISOString().slice(0, 7); // YYYY-MM
  const [selectedPeriod, setSelectedPeriod] = useState(currentPeriod);
  const { profile, suggestion } = useAuth();

  const { data: budgetData, isLoading: isLoadingBudget, error: budgetError } = useBudgetData(selectedPeriod);
  const { data: upcomingEvents, isLoading: isLoadingEvents } = useUpcomingEvents();

  if (isLoadingBudget) {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-cyan-400 mx-auto mb-4" />
          <p className="text-gray-400">Loading your budget...</p>
        </div>
      </div>
    );
  }

  if (budgetError) {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-500/20 border-2 border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Unable to Load Budget</h2>
          <p className="text-gray-400 mb-6">There was an error loading your budget data. Please try again.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold px-6 py-3 rounded-lg transition-colors glow-cyan"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header 
        currentPage="budgeting"
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
      />
      <div className="min-h-screen bg-black grid-background">
        {/* Ambient light effects */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-0 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          {budgetData && profile && suggestion && (
            <div className="space-y-6">
              {/* Income Section with Summary Cards */}
              <IncomeSection 
                monthlyIncome={profile.monthlyIncome}
                budgetAmount={suggestion.suggestedBudgetAmount}
                totalSpent={budgetData.totalSpent}
                remainingBudget={suggestion.suggestedBudgetAmount - budgetData.totalSpent}
              />

              {/* AI Budget Summary */}
              <AIBudgetSummary />

              {/* Chart and Bar Chart Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="budget-overview">
                {/* Left Column - Pie Chart and Upcoming Events */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex-1"
                  >
                    <SpendingPieChart categories={budgetData.categories} />
                  </motion.div>

                  {/* Upcoming Events Below Pie Chart */}
                  {!isLoadingEvents && upcomingEvents && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="flex-1"
                    >
                      <UpcomingEventsCarousel events={upcomingEvents} />
                    </motion.div>
                  )}
                </div>

                {/* Right Column - Budget Progress Bars */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 }}
                  className="lg:col-span-2"
                >
                  <BudgetBarChart 
                    categories={budgetData.categories} 
                    totalIncome={suggestion.suggestedBudgetAmount}
                  />
                </motion.div>
              </div>

              {/* AI Budget Optimizer - Moved to bottom */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <AIBudgetOptimizer />
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
