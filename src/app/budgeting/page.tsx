'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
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
  const { profile, resetDemo } = useAuth();

  const { data: budgetData, isLoading: isLoadingBudget, error: budgetError } = useBudgetData(selectedPeriod);
  const { data: upcomingEvents, isLoading: isLoadingEvents } = useUpcomingEvents();

  if (isLoadingBudget) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your budget...</p>
        </div>
      </div>
    );
  }

  if (budgetError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Budget</h2>
          <p className="text-gray-600 mb-6">There was an error loading your budget data. Please try again.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header with Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">NorthStar</h1>
              <nav className="hidden md:flex items-center space-x-1">
                <Link
                  href="/dashboard"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/budgeting"
                  className="px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg"
                >
                  Budgeting
                </Link>
                <Link
                  href="/investing"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Investing
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-3">
              {/* Month Selector */}
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                <Calendar className="w-4 h-4 text-gray-500" />
                <input
                  type="month"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="bg-transparent text-gray-900 text-sm font-medium focus:outline-none cursor-pointer"
                />
              </div>
              <button
                onClick={resetDemo}
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Reset Demo
              </button>
              {profile && (
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {profile.age.toString().charAt(0)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {budgetData && (
          <div className="space-y-6">
            {/* Income Section with Summary Cards */}
            <IncomeSection 
              income={budgetData.monthlyIncome}
              totalSpent={budgetData.totalSpent}
              totalBudgeted={budgetData.totalBudgeted}
              remainingBudget={budgetData.remainingBudget}
            />

            {/* AI Budget Summary */}
            <AIBudgetSummary />

            {/* Chart and Bar Chart Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="budget-overview">
              {/* Left Column - Pie Chart and Upcoming Events */}
              <div className="lg:col-span-1 space-y-6">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <SpendingPieChart categories={budgetData.categories} />
                </motion.div>

                {/* Upcoming Events Below Pie Chart */}
                {!isLoadingEvents && upcomingEvents && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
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
                  totalIncome={budgetData.monthlyIncome}
                />
              </motion.div>
            </div>

            {/* AI Budget Optimizer */}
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
  );
}
