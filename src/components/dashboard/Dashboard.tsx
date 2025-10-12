'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { BudgetSnapshot, Portfolio } from '@/types';
import { KPICards } from './KPICards';
import { SpendPieChart } from './SpendPieChart';
import { InvestPieChart } from './InvestPieChart';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function Dashboard() {
  const { profile, suggestion, resetDemo } = useAuth();
  const [budgetSnapshot, setBudgetSnapshot] = useState<BudgetSnapshot | null>(null);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading mock data
    const loadData = async () => {
      // For MVP, use mock data from fixture
      const mockBudget: BudgetSnapshot = {
        period: '2025-10',
        totalSpend: 3845.50,
        byCategory: [
          { name: 'Housing', amount: 1800, pctOfTotal: 46.8, trend: 0, transactions: 1 },
          { name: 'Food & Dining', amount: 650, pctOfTotal: 16.9, trend: 8.2, transactions: 42 },
          { name: 'Transportation', amount: 320, pctOfTotal: 8.3, trend: -5.1, transactions: 18 },
          { name: 'Subscriptions', amount: 245.50, pctOfTotal: 6.4, trend: 18.3, transactions: 12 },
          { name: 'Shopping', amount: 480, pctOfTotal: 12.5, trend: 12.0, transactions: 25 },
          { name: 'Utilities', amount: 150, pctOfTotal: 3.9, trend: 2.1, transactions: 3 },
          { name: 'Healthcare', amount: 200, pctOfTotal: 5.2, trend: 0, transactions: 2 },
        ],
        cashflow: {
          inflow: [{ date: '2025-10-01', amount: 5500 }],
          outflow: [
            { date: '2025-10-01', amount: 1800 },
            { date: '2025-10-05', amount: 125.50 },
          ],
        },
        kpis: {
          fixedPct: 52.3,
          variablePct: 47.7,
          savingsDelta: 1654.50,
        },
      };

      setBudgetSnapshot(mockBudget);
      setLoading(false);
    };

    loadData();
  }, []);

  if (!profile || !suggestion) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">NorthStar</h1>
              <nav className="hidden md:flex items-center space-x-1">
                <Link
                  href="/dashboard"
                  className="px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg"
                >
                  Dashboard
                </Link>
                <Link
                  href="/budgeting"
                  className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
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
              <button
                onClick={resetDemo}
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Reset Demo
              </button>
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">
                  {profile.age.toString().charAt(0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back! 👋
          </h2>
          <p className="text-gray-600">
            Here's your financial overview for this month
          </p>
        </div>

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
            allocations={portfolio?.allocations || null}
            suggestedAmount={suggestion.suggestedInvestAmount}
          />
        </div>

        {/* Narrative Summaries */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Budget Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Budgeting Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">
                You're targeting <span className="font-semibold">${suggestion.suggestedBudgetAmount.toFixed(0)}</span> across{' '}
                {budgetSnapshot?.byCategory.length || 0} categories this month.
              </p>
              {budgetSnapshot && budgetSnapshot.byCategory.length > 0 && (
                <>
                  <p className="text-gray-700 mb-4">
                    Your biggest expense is{' '}
                    <span className="font-semibold">{budgetSnapshot.byCategory[0].name}</span> at{' '}
                    ${budgetSnapshot.byCategory[0].amount.toFixed(0)}, followed by{' '}
                    <span className="font-semibold">{budgetSnapshot.byCategory[1].name}</span> at{' '}
                    ${budgetSnapshot.byCategory[1].amount.toFixed(0)}.
                  </p>
                  {budgetSnapshot.byCategory.some((cat) => cat.trend > 10) && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-amber-900">
                        ⚠️ Some categories are trending up significantly. Review your spending in the Budgeting section.
                      </p>
                    </div>
                  )}
                </>
              )}
              <Link href="/budgeting">
                <Button variant="outline" className="w-full">
                  Open Budgeting
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Investment Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Investment Status</CardTitle>
            </CardHeader>
            <CardContent>
              {portfolio ? (
                <>
                  <p className="text-gray-700 mb-4">
                    Your <span className="font-semibold">{portfolio.riskBand}</span> portfolio is set up with{' '}
                    {portfolio.allocations.length} holdings and a monthly contribution of{' '}
                    <span className="font-semibold">${portfolio.monthlyContribution.toFixed(0)}</span>.
                  </p>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                    <p className="text-sm text-green-900">
                      ✓ You're on track with your investment goals. Keep it up!
                    </p>
                  </div>
                  <Link href="/investing">
                    <Button variant="outline" className="w-full">
                      View Portfolio
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-gray-700 mb-4">
                    Based on your profile, we recommend investing{' '}
                    <span className="font-semibold">${suggestion.suggestedInvestAmount.toFixed(0)}</span> per month.
                  </p>
                  <p className="text-gray-700 mb-4">
                    Build a diversified portfolio tailored to your risk tolerance and financial goals.
                  </p>
                  <Link href="/investing">
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      Create Portfolio
                    </Button>
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats */}
        {budgetSnapshot && (
          <Card>
            <CardHeader>
              <CardTitle>This Month's Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Spend</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${budgetSnapshot.totalSpend.toFixed(0)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Fixed Expenses</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {budgetSnapshot.kpis.fixedPct.toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Variable Expenses</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {budgetSnapshot.kpis.variablePct.toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Savings Delta</p>
                  <p className="text-2xl font-bold text-green-600">
                    +${budgetSnapshot.kpis.savingsDelta.toFixed(0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            NorthStar is an educational tool. This is not financial advice. 
            Consult a licensed advisor for personalized recommendations.
          </p>
        </div>
      </footer>
    </div>
  );
}
