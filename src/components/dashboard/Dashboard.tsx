'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { BudgetSnapshot, Portfolio } from '@/types';
import { KPICards } from './KPICards';
import { SpendPieChart } from './SpendPieChart';
import { InvestPieChart } from './InvestPieChart';
import { BankConnectFlow } from './BankConnectFlow';
import { BudgetStatusAlert } from './BudgetStatusAlert';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { usePortfolioSummary } from '@/hooks/useInvesting';

export function Dashboard() {
  const { profile, suggestion, isBankConnected, connectBank, sessionKey } = useAuth();
  const [budgetSnapshot, setBudgetSnapshot] = useState<BudgetSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Fetch portfolio data
  const { data: portfolioSummary } = usePortfolioSummary();

  useEffect(() => {
    // Load real budget data from API
    const loadData = async () => {
      if (!sessionKey) {
        setLoading(false);
        return;
      }

      try {
        // Fetch budget data from API
        const response = await fetch('/api/budgeting/data', {
          headers: {
            'x-ns-session': sessionKey,
          },
        });

        if (response.ok) {
          const { data } = await response.json();
          
          interface BudgetCategoryData {
            name: string;
            actualSpend: number;
            trend?: string;
            transactionCount?: number;
          }

          // Calculate remaining budget from suggestion amount, not totalBudgeted
          // This ensures: Budget Allocation = Total Spent + Remaining
          const remainingFromBudgetAllocation = suggestion 
            ? suggestion.suggestedBudgetAmount - data.totalSpent 
            : data.remainingBudget;
          
          // Transform budget data to snapshot format for dashboard
          const snapshot: BudgetSnapshot = {
            period: data.period,
            totalSpend: data.totalSpent,
            byCategory: data.categories.map((cat: BudgetCategoryData) => ({
              name: cat.name,
              amount: cat.actualSpend,
              pctOfTotal: (cat.actualSpend / data.totalSpent) * 100,
              trend: cat.trend,
              transactions: cat.transactionCount,
            })),
            cashflow: {
              inflow: [{ date: data.period + '-01', amount: data.monthlyIncome }],
              outflow: [],
            },
            kpis: {
              fixedPct: 0,
              variablePct: 0,
              savingsDelta: remainingFromBudgetAllocation,
            },
          };

          setBudgetSnapshot(snapshot);
        }
      } catch (error) {
        console.error('Failed to load budget data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sessionKey, suggestion]);

  if (!profile || !suggestion) {
    return null;
  }

  // Show bank connection flow if not connected yet
  if (!isBankConnected) {
    return <BankConnectFlow onComplete={connectBank} />;
  }

  return (
    <div className="min-h-screen bg-black grid-background">
      {/* Ambient light effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Welcome Banner */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-4xl font-bold text-white mb-2">
            Welcome back! <span className="text-cyan-400">👋</span>
          </h2>
          <p className="text-gray-400">
            Here&apos;s your financial overview for this month
          </p>
        </motion.div>

        {/* Budget Status Alert */}
        {budgetSnapshot && (
          <BudgetStatusAlert 
            totalSpend={budgetSnapshot.totalSpend}
            budgetAmount={suggestion.suggestedBudgetAmount}
          />
        )}

        {/* KPI Cards */}
        <KPICards
          monthlyIncome={profile.monthlyIncome}
          investAmount={suggestion.suggestedInvestAmount}
          investPct={suggestion.suggestedInvestPct}
          budgetAmount={suggestion.suggestedBudgetAmount}
          budgetPct={suggestion.suggestedBudgetPct}
        />

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <SpendPieChart categories={budgetSnapshot?.byCategory || []} />
          <InvestPieChart
            allocations={portfolioSummary?.portfolio?.allocations || null}
            suggestedAmount={suggestion.suggestedInvestAmount}
            monthlyContribution={portfolioSummary?.portfolio?.monthlyContribution}
          />
        </div>

        {/* Narrative Summaries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Budget Summary */}
          <Card glow>
            <CardHeader>
              <CardTitle className="text-cyan-400">Budgeting Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-4">
                You&apos;re targeting <span className="font-semibold text-cyan-400 mono-numbers">${suggestion.suggestedBudgetAmount.toFixed(0)}</span> across{' '}
                {budgetSnapshot?.byCategory.length || 0} categories this month.
              </p>
              {budgetSnapshot && budgetSnapshot.byCategory.length > 0 && (
                <>
                  <p className="text-gray-300 mb-4">
                    Your biggest expense is{' '}
                    <span className="font-semibold text-white">{budgetSnapshot.byCategory[0].name}</span> at{' '}
                    <span className="mono-numbers text-cyan-400">${budgetSnapshot.byCategory[0].amount.toFixed(0)}</span>, followed by{' '}
                    <span className="font-semibold text-white">{budgetSnapshot.byCategory[1].name}</span> at{' '}
                    <span className="mono-numbers text-cyan-400">${budgetSnapshot.byCategory[1].amount.toFixed(0)}</span>.
                  </p>
                  {budgetSnapshot.byCategory.some((cat) => cat.trend > 10) && (
                    <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-lg p-3 mb-4">
                      <p className="text-sm text-amber-300">
                        ⚠️ Some categories are trending up significantly. Review your spending in the Budgeting section.
                      </p>
                    </div>
                  )}
                </>
              )}
              <Link href="/budgeting">
                <Button variant="outline" className="w-full">
                  Open Budgeting →
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Investment Summary */}
          <Card glow>
            <CardHeader>
              <CardTitle className="text-blue-400">Investment Status</CardTitle>
            </CardHeader>
            <CardContent>
              {portfolioSummary?.portfolio ? (
                <>
                  <p className="text-gray-300 mb-4">
                    Your <span className="font-semibold text-white">{portfolioSummary.portfolio.riskBand}</span> portfolio is set up with{' '}
                    {portfolioSummary.portfolio.allocations.length} holdings and a monthly contribution of{' '}
                    <span className="font-semibold text-blue-400 mono-numbers">${portfolioSummary.portfolio.monthlyContribution.toFixed(0)}</span>.
                  </p>
                  <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-lg p-3 mb-4">
                    <p className="text-sm text-blue-300">
                      ✓ You&apos;re on track with your investment goals. Keep it up!
                    </p>
                  </div>
                  <Link href="/investing">
                    <Button variant="outline" className="w-full">
                      View Portfolio →
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-gray-300 mb-4">
                    Based on your profile, we recommend investing{' '}
                    <span className="font-semibold text-blue-400 mono-numbers">${suggestion.suggestedInvestAmount.toFixed(0)}</span> per month.
                  </p>
                  <p className="text-gray-300 mb-4">
                    Build a diversified portfolio tailored to your risk tolerance and financial goals.
                  </p>
                  <Link href="/investing">
                    <Button className="w-full" glow>
                      Create Portfolio →
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        {budgetSnapshot && (
          <Card glow>
            <CardHeader>
              <CardTitle className="text-cyan-400">This Month&apos;s Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-4 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 rounded-lg border border-cyan-500/20"
                >
                  <p className="text-sm text-gray-400 mb-1">Total Spend</p>
                  <p className="text-2xl font-bold text-white mono-numbers">
                    ${budgetSnapshot.totalSpend.toFixed(0)}
                  </p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-4 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-lg border border-blue-500/20"
                >
                  <p className="text-sm text-gray-400 mb-1">Fixed</p>
                  <p className="text-2xl font-bold text-white mono-numbers">
                    {budgetSnapshot.kpis.fixedPct.toFixed(0)}%
                  </p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-4 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 rounded-lg border border-cyan-500/20"
                >
                  <p className="text-sm text-gray-400 mb-1">Variable</p>
                  <p className="text-2xl font-bold text-white mono-numbers">
                    {budgetSnapshot.kpis.variablePct.toFixed(0)}%
                  </p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="text-center p-4 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-lg border border-blue-500/20"
                >
                  <p className="text-sm text-gray-400 mb-1">Saved</p>
                  <p className="text-2xl font-bold text-cyan-400 mono-numbers">
                    +${budgetSnapshot.kpis.savingsDelta.toFixed(0)}
                  </p>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#0a0a0a] border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600">
            NorthStar is an educational tool. This is not financial advice. 
            Consult a licensed advisor for personalized recommendations.
          </p>
        </div>
      </footer>
    </div>
  );
}
