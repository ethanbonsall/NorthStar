'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PortfolioOption, PortfolioAllocation } from '@/types/investing';
import { ArrowLeft, AlertCircle, RefreshCw, Info, CheckCircle } from 'lucide-react';
import { validateAllocation, calculateExpectedReturn, calculateVolatility, formatCurrency } from '@/lib/investing';

interface PortfolioBuilderProps {
  selectedOption: PortfolioOption;
  initialContribution: number;
  onConfirm: (allocations: PortfolioAllocation[], contribution: number) => void;
  onBack: () => void;
}

export function PortfolioBuilder({ 
  selectedOption, 
  initialContribution,
  onConfirm, 
  onBack 
}: PortfolioBuilderProps) {
  const [allocations, setAllocations] = useState<PortfolioAllocation[]>(selectedOption.allocations);
  const [contribution, setContribution] = useState(initialContribution);
  const [hasModified, setHasModified] = useState(false);

  const validation = validateAllocation(allocations);
  const totalAllocation = allocations.reduce((sum, a) => sum + a.weightPct, 0);
  const expectedReturn = calculateExpectedReturn(allocations);
  const volatility = calculateVolatility(allocations);

  const handleAllocationChange = (index: number, value: number) => {
    const newAllocations = [...allocations];
    newAllocations[index] = {
      ...newAllocations[index],
      weightPct: Math.max(0, Math.min(100, value))
    };
    setAllocations(newAllocations);
    setHasModified(true);
  };

  const handleReset = () => {
    setAllocations(selectedOption.allocations);
    setHasModified(false);
  };

  const handleConfirm = () => {
    if (validation.valid && contribution >= 50) {
      onConfirm(allocations, contribution);
    }
  };

  const ASSET_COLORS: Record<string, string> = {
    equity: 'bg-cyan-500',
    bond: 'bg-blue-500',
    cash: 'bg-sky-500',
    alternative: 'bg-blue-400'
  };

  const getAssetColor = (assetClass: string) => {
    return ASSET_COLORS[assetClass] || 'bg-gray-500';
  };

  return (
    <div className="min-h-screen bg-black grid-background py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <motion.div 
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Build Your Portfolio</h1>
            <p className="text-gray-400">Customize your {selectedOption.name} portfolio</p>
          </div>
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Allocations */}
          <div>
            <Card className="p-6 mb-6" glow>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-white">Portfolio Allocations</h2>
                {hasModified && (
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                )}
              </div>

              {/* Warning/Info Banner */}
              <motion.div 
                className={`mb-6 p-4 rounded-lg border ${
                  hasModified 
                    ? 'bg-yellow-500/10 border-yellow-500/30' 
                    : 'bg-cyan-500/10 border-cyan-500/30'
                }`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-start gap-3">
                  {hasModified ? (
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    {hasModified ? (
                      <>
                        <p className="text-sm font-semibold text-yellow-300 mb-1">Custom Allocation Active</p>
                        <p className="text-sm text-yellow-200/80">
                          You&apos;ve modified the suggested allocations. Make sure your changes align with your risk tolerance and investment goals.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-cyan-300 mb-1">Expert-Optimized Portfolio</p>
                        <p className="text-sm text-cyan-200/80">
                          These allocations are carefully balanced for your risk profile. 
                          <strong className="text-cyan-300"> Only adjust if you know what you&apos;re doing.</strong> Otherwise, continue with our recommendations.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>

              <div className="space-y-6">
                {allocations.map((alloc, index) => (
                  <motion.div 
                    key={alloc.symbol}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${getAssetColor(alloc.assetClass)}`} />
                        <div>
                          <div className="font-semibold text-white">{alloc.symbol}</div>
                          <div className="text-xs text-gray-500">{alloc.name}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          value={alloc.weightPct}
                          onChange={(e) => handleAllocationChange(index, parseFloat(e.target.value) || 0)}
                          className="w-20 text-right"
                          min={0}
                          max={100}
                          step={1}
                        />
                        <span className="text-sm font-semibold text-gray-400">%</span>
                      </div>
                    </div>
                    
                    {/* Slider */}
                    <input
                      type="range"
                      value={alloc.weightPct}
                      onChange={(e) => handleAllocationChange(index, parseFloat(e.target.value))}
                      min={0}
                      max={100}
                      step={1}
                      className="w-full"
                      style={{
                        '--range-progress': `${alloc.weightPct}%`
                      } as React.CSSProperties}
                    />
                    
                    <p className="text-xs text-gray-600 mt-1">{alloc.rationale}</p>
                  </motion.div>
                ))}
              </div>

              {/* Total */}
              <div className="mt-6 pt-6 border-t border-gray-800">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-300">Total Allocation:</span>
                  <span className={`font-mono font-bold text-lg ${
                    Math.abs(totalAllocation - 100) < 0.01 ? 'text-cyan-400' : 'text-red-400'
                  }`}>
                    {totalAllocation.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Validation Error */}
              {!validation.valid && (
                <motion.div 
                  className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-2"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-300">Validation Error</p>
                    <p className="text-sm text-red-400">{validation.error}</p>
                  </div>
                </motion.div>
              )}
            </Card>

            {/* Monthly Contribution */}
            <Card className="p-6" glow>
              <h2 className="text-xl font-semibold text-white mb-4">Monthly Contribution</h2>
              <div className="mb-4">
                <Input
                  type="number"
                  value={contribution}
                  onChange={(e) => setContribution(parseFloat(e.target.value) || 0)}
                  min={50}
                  step={10}
                  className="text-2xl font-bold text-center"
                />
                <p className="text-xs text-gray-500 text-center mt-2">
                  Minimum $50/month
                </p>
              </div>
              
              <input
                type="range"
                value={contribution}
                onChange={(e) => setContribution(parseFloat(e.target.value))}
                min={50}
                max={5000}
                step={50}
                className="w-full"
                style={{
                  '--range-progress': `${((contribution - 50) / (5000 - 50)) * 100}%`
                } as React.CSSProperties}
              />
              
              <div className="flex justify-between text-xs text-gray-600 mt-1 mono-numbers">
                <span>$50</span>
                <span>$5,000</span>
              </div>
            </Card>
          </div>

          {/* Right Column: Summary */}
          <div>
            <Card className="p-6 sticky top-8" glow>
              <h2 className="text-xl font-semibold text-white mb-4">Portfolio Summary</h2>
              
              {/* Metrics */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/5 rounded-lg border border-blue-500/20">
                  <span className="text-gray-400">Expected Annual Return</span>
                  <span className="text-2xl font-bold text-blue-400 mono-numbers">{expectedReturn}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Volatility (Risk)</span>
                  <span className="text-2xl font-bold text-gray-300 mono-numbers">{volatility}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                  <span className="text-gray-400">Time Horizon</span>
                  <span className="text-lg font-semibold text-gray-300">{selectedOption.timeHorizon}</span>
                </div>
              </div>

              {/* Visual Allocation */}
              <div className="mb-6">
                <div className="h-8 flex rounded-lg overflow-hidden border border-gray-700">
                  {allocations.map((alloc, index) => (
                    <div
                      key={index}
                      className={getAssetColor(alloc.assetClass)}
                      style={{ width: `${alloc.weightPct}%` }}
                      title={`${alloc.symbol}: ${alloc.weightPct}%`}
                    />
                  ))}
                </div>
              </div>

              {/* Projection */}
              <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-cyan-300 mb-2">10-Year Projection</h3>
                <p className="text-sm text-gray-400 mb-3">
                  With {formatCurrency(contribution)}/month at {expectedReturn}% annual return:
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Contributions:</span>
                    <span className="font-semibold text-gray-300 mono-numbers">
                      {formatCurrency(contribution * 120)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Estimated Value:</span>
                    <span className="font-bold text-cyan-400 text-lg mono-numbers">
                      {formatCurrency(contribution * 120 * (1 + expectedReturn / 100))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="bg-gray-800/30 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-400">
                  ℹ️ This {selectedOption.name} portfolio is designed for {selectedOption.riskLevel.toLowerCase()} risk tolerance
                  and a {selectedOption.timeHorizon} time horizon.
                </p>
              </div>

              {/* Confirm Button */}
              <Button
                onClick={handleConfirm}
                disabled={!validation.valid || contribution < 50}
                className="w-full"
                size="lg"
                glow
              >
                {hasModified 
                  ? 'Confirm Custom Portfolio' 
                  : 'Continue with Our Recommendations'}
              </Button>
              {!hasModified && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  Using expert-optimized allocations
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
