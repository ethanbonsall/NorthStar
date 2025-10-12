'use client';

import React from 'react';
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
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Monthly Income</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatCurrency(monthlyIncome)}
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </Card>

      {/* Investment Target */}
      <Card className="border-green-200 bg-green-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-green-900">Investment Target</p>
            <div className="flex items-baseline space-x-2 mt-1">
              <p className="text-2xl font-bold text-green-900">
                {formatCurrency(investAmount)}
              </p>
              <span className="text-sm text-green-700">{formatPercent(investPct)}</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-green-200 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
        </div>
      </Card>

      {/* Budget Target */}
      <Card className="border-purple-200 bg-purple-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-purple-900">Budget Target</p>
            <div className="flex items-baseline space-x-2 mt-1">
              <p className="text-2xl font-bold text-purple-900">
                {formatCurrency(budgetAmount)}
              </p>
              <span className="text-sm text-purple-700">{formatPercent(budgetPct)}</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-purple-200 rounded-full flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
        </div>
      </Card>
    </div>
  );
}

