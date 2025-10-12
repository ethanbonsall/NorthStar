'use client';

import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BudgetCategory } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface SpendingPieChartProps {
  categories: BudgetCategory[];
}

const COLORS = [
  '#00d9ff', // cyan
  '#10b981', // green
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ec4899', // pink
  '#6366f1', // indigo
  '#f97316', // orange
];

export function SpendingPieChart({ categories }: SpendingPieChartProps) {
  // Filter out categories with no spending and sort by actualSpend
  const sortedCategories = categories
    .filter(cat => cat.actualSpend > 0)
    .sort((a, b) => b.actualSpend - a.actualSpend);

  const total = sortedCategories.reduce((sum, cat) => sum + cat.actualSpend, 0);

  const chartData = sortedCategories.map((cat) => ({
    name: cat.name,
    value: cat.actualSpend,
    pct: (cat.actualSpend / total) * 100,
    trend: cat.trend || 0,
  }));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  interface TooltipProps {
    active?: boolean;
    payload?: Array<{
      name: string;
      value: number;
      payload: { pct: number };
    }>;
  }

  const CustomTooltip = ({ active, payload }: TooltipProps) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0a0a0a] border border-cyan-500/30 px-4 py-2 shadow-lg rounded-lg backdrop-blur-sm">
          <p className="text-sm font-semibold text-white">{payload[0].name}</p>
          <p className="text-sm text-cyan-400 mono-numbers">
            {formatCurrency(payload[0].value)} ({payload[0].payload.pct.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card glow className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-cyan-400">Monthly Spending</CardTitle>
        <p className="text-sm text-gray-400 mt-1">Breakdown by category</p>
      </CardHeader>
      <CardContent className="flex-1">
        {chartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-6 space-y-3">
              {sortedCategories.slice(0, 5).map((cat, index) => (
                <motion.div 
                  key={cat.id} 
                  className="flex items-center justify-between text-sm p-3 bg-gradient-to-r from-gray-800/30 to-transparent rounded-lg border border-gray-800 hover:border-cyan-500/30 transition-all"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                >
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-3 border border-white/20"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-gray-300">{cat.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-semibold text-white mono-numbers">
                      {formatCurrency(cat.actualSpend)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <motion.div 
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-800/50 flex items-center justify-center border border-gray-700"
              animate={{ 
                scale: [1, 1.1, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </motion.div>
            <p className="text-gray-400">No spending data yet</p>
            <p className="text-sm text-gray-600 mt-1">Start tracking expenses to see your breakdown</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

