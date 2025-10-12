'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tooltip } from '@/components/ui/Tooltip';
import { PortfolioSummary } from '@/types/investing';
import { TrendingUp, TrendingDown, AlertCircle, MoreVertical, Edit, Info } from 'lucide-react';
import { formatCurrency, formatPercentage, getAssetClassColor } from '@/lib/investing';

interface InvestDashboardProps {
  summary: PortfolioSummary;
  onEdit: () => void;
  onRebalance: () => void;
  onChatOpen: () => void;
}

function KPICard({ 
  label, 
  value, 
  change, 
  changePct 
}: { 
  label: string; 
  value: string; 
  change?: number; 
  changePct?: number; 
}) {
  const isPositive = (change || 0) >= 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <Card className="p-6 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 border-cyan-500/20 glow-cyan">
        <div className="text-sm text-gray-400 mb-2">{label}</div>
        <div className="text-3xl font-bold text-white mb-2">{value}</div>
        {change !== undefined && changePct !== undefined && (
          <div className={`text-sm flex items-center gap-1 ${isPositive ? 'text-cyan-400' : 'text-red-400'}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {formatCurrency(Math.abs(change))} ({formatPercentage(changePct, 2)})
          </div>
        )}
      </Card>
    </motion.div>
  );
}

export function InvestDashboard({ 
  summary, 
  onEdit, 
  onRebalance, 
  onChatOpen 
}: InvestDashboardProps) {
  const { portfolio, holdings, performance, alerts, totalValue } = summary;

  // Calculate asset class totals for visual
  const assetClassTotals = holdings.reduce((acc, holding) => {
    const existing = acc.find(a => a.assetClass === holding.assetClass);
    if (existing) {
      existing.value += holding.currentValue;
      existing.weightPct += holding.currentWeightPct;
    } else {
      acc.push({
        assetClass: holding.assetClass,
        value: holding.currentValue,
        weightPct: holding.currentWeightPct
      });
    }
    return acc;
  }, [] as Array<{ assetClass: string; value: number; weightPct: number }>);

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative">
      {/* Animated Grid Background */}
      <div className="fixed inset-0 bg-grid opacity-20" />
      
      {/* Ambient Light Effects */}
      <div className="fixed top-20 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="fixed bottom-20 -right-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <motion.div 
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-5xl font-bold mb-2 text-white">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 text-transparent bg-clip-text">
                {portfolio.name}
              </span>
            </h1>
            <p className="text-lg text-gray-400">
              Created {new Date(portfolio.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={onEdit}>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <KPICard
            label="Total Value"
            value={formatCurrency(totalValue)}
            change={performance.dayChange}
            changePct={performance.dayChangePct}
          />
          <KPICard
            label="Day Change"
            value={formatPercentage(performance.dayChangePct, 2)}
            change={performance.dayChange}
            changePct={performance.dayChangePct}
          />
          <KPICard
            label="Month Change"
            value={formatPercentage(performance.monthChangePct, 2)}
            change={performance.monthChange}
            changePct={performance.monthChangePct}
          />
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <motion.div 
            className="mb-8 space-y-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {alerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                className={`p-4 rounded-lg border flex items-start gap-3 ${
                  alert.severity === 'high'
                    ? 'bg-red-950/30 border-red-500/50 text-red-400'
                    : alert.severity === 'medium'
                    ? 'bg-amber-950/30 border-amber-500/50 text-amber-400'
                    : 'bg-blue-950/30 border-blue-500/50 text-blue-400'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">{alert.message}</p>
                  {alert.details && (
                    <p className="text-sm mt-1 opacity-80">{alert.details}</p>
                  )}
                </div>
                {alert.actionable && (
                  <Button size="sm" variant="outline" onClick={onRebalance}>
                    {alert.action?.label || 'Take Action'}
                  </Button>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Allocation Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 border-cyan-500/20">
              <h2 className="text-2xl font-semibold mb-4 text-cyan-400">Current Allocation</h2>
              
              {/* Visual Allocation Bar */}
              <div className="mb-6">
                <div className="h-12 flex rounded-lg overflow-hidden shadow-lg">
                  {holdings.map((holding, index) => (
                    <motion.div
                      key={index}
                      style={{
                        width: `${holding.currentWeightPct}%`,
                        backgroundColor: getAssetClassColor(holding.assetClass)
                      }}
                      title={`${holding.symbol}: ${holding.currentWeightPct}%`}
                      className="relative group"
                      initial={{ width: 0 }}
                      animate={{ width: `${holding.currentWeightPct}%` }}
                      transition={{ delay: index * 0.05, duration: 0.5 }}
                      whileHover={{ scale: 1.05, zIndex: 10 }}
                    />
                  ))}
                </div>
              </div>

              {/* Asset Class Breakdown */}
              <div className="space-y-3">
                {assetClassTotals.map((asset, index) => (
                  <motion.div 
                    key={asset.assetClass} 
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    whileHover={{ x: 4 }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full shadow-lg"
                        style={{ backgroundColor: getAssetClassColor(asset.assetClass) }}
                      />
                      <span className="font-medium capitalize text-white">{asset.assetClass}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-cyan-300">{asset.weightPct.toFixed(1)}%</div>
                      <div className="text-sm text-gray-400">{formatCurrency(asset.value)}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Right Column: Holdings Table */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-br from-blue-500/5 via-transparent to-cyan-500/5 border-blue-500/20">
              <h2 className="text-2xl font-semibold mb-4 text-blue-400">Holdings</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="border-b border-gray-700">
                    <tr className="text-left text-base text-gray-400">
                      <th className="pb-3">Asset</th>
                      <th className="pb-3 text-right">Target</th>
                      <th className="pb-3 text-right">Current</th>
                      <th className="pb-3 text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {holdings.map((holding, index) => (
                      <motion.tr 
                        key={holding.symbol}
                        className="hover:bg-gray-800/30 transition-colors group"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                      >
                        <td className="py-4 relative z-10">
                          <div className="flex items-center gap-2 relative">
                            <div>
                              <div className="font-semibold text-white text-base">{holding.name}</div>
                              <div className="text-sm text-gray-500">{holding.symbol}</div>
                            </div>
                            <Tooltip
                              content={
                                <div className="text-left">
                                  <div className="font-semibold text-white mb-1">{holding.name}</div>
                                  <div className="text-sm text-gray-300 mb-2">{holding.rationale}</div>
                                  <div className="text-xs text-gray-400 capitalize">
                                    Type: {holding.assetClass}
                                  </div>
                                </div>
                              }
                            >
                              <div className="w-6 h-6 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center cursor-help">
                                <Info className="w-3.5 h-3.5 text-gray-400" />
                              </div>
                            </Tooltip>
                          </div>
                        </td>
                        <td className="py-4 text-right text-base text-gray-300">{holding.targetWeightPct}%</td>
                        <td className="py-4 text-right">
                          <div className={`font-semibold text-base ${
                            Math.abs(holding.drift) > 3 ? 'text-amber-400' : 'text-cyan-300'
                          }`}>
                            {holding.currentWeightPct}%
                          </div>
                          {Math.abs(holding.drift) > 1 && (
                            <div className={`text-sm ${
                              Math.abs(holding.drift) > 3 ? 'text-amber-400/80' : 'text-gray-400'
                            }`}>
                              {holding.drift > 0 ? '+' : ''}{holding.drift.toFixed(1)}%
                            </div>
                          )}
                        </td>
                        <td className="py-4 text-right font-semibold text-white text-base">
                          {formatCurrency(holding.currentValue)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-gray-700">
                    <tr className="font-bold text-white">
                      <td className="pt-3">Total</td>
                      <td className="pt-3 text-right">100%</td>
                      <td className="pt-3 text-right text-cyan-300">100%</td>
                      <td className="pt-3 text-right">{formatCurrency(totalValue)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Performance Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="mt-8 p-6 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 border-cyan-500/20">
            <h2 className="text-xl font-semibold mb-4 text-cyan-400">Performance Insights</h2>
            
            <div className="space-y-3">
              <motion.div 
                className="flex items-start gap-2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <span className="text-cyan-400 text-lg">✓</span>
                <p className="text-gray-300">
                  Your portfolio is tracking well with expected returns. Up {formatPercentage(performance.monthChangePct)} this month.
                </p>
              </motion.div>
              
              {summary.rebalanceNeeded && (
                <motion.div 
                  className="flex items-start gap-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <span className="text-amber-400 text-lg">•</span>
                  <p className="text-gray-300">
                    Some holdings have drifted from target allocations. Consider rebalancing to maintain your risk profile.
                  </p>
                </motion.div>
              )}
              
              <motion.div 
                className="flex items-start gap-2"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
              >
                <span className="text-blue-400 text-lg">•</span>
                <p className="text-gray-300">
                  Continue your monthly contribution of {formatCurrency(portfolio.monthlyContribution)} to stay on track.
                </p>
              </motion.div>
            </div>

            <div className="flex gap-3 mt-6">
              {summary.rebalanceNeeded && (
                <Button onClick={onRebalance} glow>Rebalance Now</Button>
              )}
              <Button variant="outline" onClick={onChatOpen}>
                Ask AI Copilot
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
