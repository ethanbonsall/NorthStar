'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { PortfolioAllocation } from '@/types';

interface InvestPieChartProps {
  allocations: PortfolioAllocation[] | null;
  suggestedAmount: number;
}

const COLORS = {
  equity: '#10b981',
  bond: '#3b82f6',
  cash: '#f59e0b',
  alternative: '#8b5cf6',
};

export function InvestPieChart({ allocations, suggestedAmount }: InvestPieChartProps) {
  const data = allocations
    ? allocations.map((alloc) => ({
        name: alloc.symbol,
        fullName: alloc.name,
        value: alloc.weightPct,
        assetClass: alloc.assetClass,
      }))
    : [];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white px-3 py-2 shadow-lg rounded-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-900">{payload[0].payload.fullName}</p>
          <p className="text-sm text-gray-600">{payload[0].value.toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Investment Allocation</CardTitle>
        <p className="text-sm text-gray-600 mt-1">
          {allocations ? 'Current portfolio' : 'Recommended monthly investment'}
        </p>
      </CardHeader>
      <CardContent>
        {allocations && data.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value.toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.assetClass]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {allocations.map((alloc) => (
                <div key={alloc.symbol} className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: COLORS[alloc.assetClass] }}
                    />
                    <span className="text-gray-700 font-medium">{alloc.symbol}</span>
                    <span className="text-gray-500 ml-2 text-xs">{alloc.assetClass}</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {alloc.weightPct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <p className="text-gray-900 font-semibold mb-1">Ready to invest?</p>
            <p className="text-gray-600 mb-4">
              Build your portfolio to start with ${suggestedAmount.toFixed(0)}/month
            </p>
            <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Create Portfolio
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

