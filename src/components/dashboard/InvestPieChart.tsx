'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { PortfolioAllocation } from '@/types';

interface InvestPieChartProps {
  allocations: PortfolioAllocation[] | null;
  suggestedAmount: number;
  monthlyContribution?: number;
}

const COLORS = {
  equity: '#10b981',    // Green - for growth/stocks
  bond: '#3b82f6',      // Blue - for stable/bonds
  cash: '#eab308',      // Yellow/Gold - for cash/liquidity
  alternative: '#a855f7', // Purple - for alternative investments
};

export function InvestPieChart({ allocations, suggestedAmount, monthlyContribution }: InvestPieChartProps) {
  const data = allocations
    ? allocations.map((alloc) => ({
        name: alloc.symbol,
        fullName: alloc.name,
        value: alloc.weightPct,
        assetClass: alloc.assetClass,
      }))
    : [];

  interface TooltipProps {
    active?: boolean;
    payload?: Array<{
      value: number;
      payload: { fullName: string };
    }>;
  }

  const CustomTooltip = ({ active, payload }: TooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0a0a0a] border border-blue-500/30 px-4 py-2 shadow-lg rounded-lg backdrop-blur-sm">
          <p className="text-sm font-semibold text-white">{payload[0].payload.fullName}</p>
          <p className="text-sm text-blue-400 mono-numbers">{payload[0].value.toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  const displayAmount = monthlyContribution || suggestedAmount;

  return (
    <Card glow>
      <CardHeader>
        <CardTitle className="text-blue-400">Investment Allocation</CardTitle>
        <p className="text-sm text-gray-400 mt-1">
          {allocations ? `Monthly contribution: $${displayAmount.toFixed(0)}` : 'Recommended monthly investment'}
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
                  label={({ name, value }: any) => `${name}: ${value.toFixed(0)}%`}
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
            <div className="mt-6 space-y-3">
              {allocations.map((alloc, index) => (
                <motion.div 
                  key={alloc.symbol} 
                  className="flex items-center justify-between text-sm p-3 bg-gradient-to-r from-gray-800/30 to-transparent rounded-lg border border-gray-800 hover:border-green-500/30 transition-all"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                >
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-3 border border-white/20"
                      style={{ backgroundColor: COLORS[alloc.assetClass] }}
                    />
                    <span className="text-white font-medium">{alloc.symbol}</span>
                    <span className="text-gray-500 ml-2 text-xs uppercase">{alloc.assetClass}</span>
                  </div>
                  <span className="font-semibold text-blue-400 mono-numbers">
                    {alloc.weightPct.toFixed(1)}%
                  </span>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <motion.div 
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-2 border-blue-500/30 flex items-center justify-center"
              animate={{ 
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <svg className="w-8 h-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </motion.div>
            <p className="text-white font-semibold mb-2">Ready to invest?</p>
            <p className="text-gray-400 mb-6">
              Build your portfolio to start with <span className="text-blue-400 mono-numbers font-semibold">${suggestedAmount.toFixed(0)}/month</span>
            </p>
            <motion.button 
              onClick={() => window.location.href = '/investing'}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-semibold rounded-lg hover:from-cyan-400 hover:to-blue-500 transition-all glow-cyan"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Create Portfolio →
            </motion.button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
