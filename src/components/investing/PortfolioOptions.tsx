'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Tooltip } from '@/components/ui/Tooltip';
import { PortfolioOption, RiskBand } from '@/types/investing';
import { TrendingUp, TrendingDown, Activity, Star, Info } from 'lucide-react';
import { getRiskLevelColor, formatPercentage } from '@/lib/investing';

interface PortfolioOptionsProps {
  riskBand: RiskBand;
  options: {
    recommended: PortfolioOption;
    alternatives: PortfolioOption[];
  };
  explanation?: string; // Gemini-powered personalized explanation
  monthlyContribution: number;
  onSelect: (option: PortfolioOption) => void;
  onRetakeQuiz?: () => void;
}

function PortfolioOptionCard({ 
  option, 
  isRecommended,
  onSelect,
  index
}: { 
  option: PortfolioOption; 
  isRecommended: boolean;
  onSelect: () => void;
  index: number;
}) {
  const ASSET_COLORS: Record<string, string> = {
    equity: '#00d9ff',
    bond: '#3b82f6',
    cash: '#0ea5e9',
    alternative: '#06b6d4'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Card className={`${isRecommended ? 'pt-10 px-6 pb-6' : 'p-6'} relative h-full ${isRecommended ? 'border-2 border-cyan-500 glow-cyan' : ''}`} glow={isRecommended}>
        {isRecommended && (
          <motion.div 
            className="absolute -top-3 left-1/2 transform -translate-x-1/2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
          >
            <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-black px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
              <Star className="w-4 h-4 fill-current" />
              Recommended
            </div>
          </motion.div>
        )}

        <div className="mb-4">
          <h3 className="text-3xl font-bold text-white mb-2">{option.name}</h3>
          <p className="text-base text-gray-400">{option.description}</p>
        </div>

        {/* Risk Badge */}
        <div className="mb-4">
          <span 
            className="inline-block px-3 py-1 rounded-full text-sm font-medium border"
            style={{ 
              backgroundColor: `${getRiskLevelColor(option.riskLevel)}20`, 
              borderColor: `${getRiskLevelColor(option.riskLevel)}40`,
              color: getRiskLevelColor(option.riskLevel)
            }}
          >
            {option.riskLevel} Risk
          </span>
        </div>

         {/* Simplified Metrics */}
         <div className="space-y-3 mb-6">
           <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/5 rounded-lg border border-blue-500/20">
             <div>
               <div className="text-base text-gray-400">Average Growth Per Year</div>
               <div className="text-sm text-gray-500">What your money could grow</div>
             </div>
             <span className="text-3xl font-bold text-blue-400 mono-numbers">
               {option.expectedReturn}%
             </span>
           </div>
           
           <div className="flex justify-between items-center p-4 bg-gray-800/30 rounded-lg border border-gray-700">
             <div>
               <div className="text-base text-gray-400">Risk Level</div>
               <div className="text-sm text-gray-500">How much it goes up and down</div>
             </div>
             <span className={`text-lg font-semibold px-3 py-1 rounded-full border ${
               option.riskLevel === 'Low' ? 'text-green-400 border-green-500/30 bg-green-500/10' :
               option.riskLevel === 'Medium' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' :
               'text-red-400 border-red-500/30 bg-red-500/10'
             }`}>
               {option.riskLevel}
             </span>
           </div>
         </div>

        {/* Allocation Breakdown */}
        <div className="mb-6">
          <h4 className="text-base font-semibold text-gray-300 mb-3">Where Your Money Goes</h4>
          <div className="space-y-2">
            {option.allocations.map((alloc) => (
              <div key={alloc.symbol} className="flex items-center gap-3 p-3 bg-gray-800/30 rounded hover:bg-gray-800/50 transition-colors border border-transparent hover:border-cyan-500/30">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: ASSET_COLORS[alloc.assetClass] || '#fff' }}
                />
                <div className="flex-1">
                  <span className="text-base text-white font-medium">{alloc.name}</span>
                </div>
                <Tooltip
                  content={
                    <div className="text-left">
                      <div className="font-semibold text-white mb-1">{alloc.name}</div>
                      <div className="text-sm text-gray-300 mb-2">{alloc.rationale}</div>
                      <div className="text-xs text-gray-400">Symbol: {alloc.symbol}</div>
                    </div>
                  }
                >
                  <div className="w-6 h-6 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center cursor-help">
                    <Info className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </Tooltip>
                <span className="text-base font-bold text-cyan-400 mono-numbers min-w-[3rem] text-right">{alloc.weightPct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Best For */}
        <div className="mb-6">
          <h4 className="text-base font-semibold text-gray-300 mb-2">Best For</h4>
          <ul className="space-y-1.5">
            {option.bestFor.map((item, idx) => (
              <li key={idx} className="text-base text-gray-400 flex items-start">
                <span className="text-cyan-400 mr-2">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Select Button */}
        <Button
          onClick={onSelect}
          variant={isRecommended ? 'primary' : 'outline'}
          className="w-full"
          glow={isRecommended}
        >
          Select {option.name}
        </Button>
      </Card>
    </motion.div>
  );
}

export function PortfolioOptions({
  riskBand,
  options,
  explanation,
  monthlyContribution,
  onSelect,
  onRetakeQuiz
}: PortfolioOptionsProps) {
  const allOptions = [options.recommended, ...options.alternatives];

  return (
    <div className="min-h-screen bg-black grid-background py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-5xl font-bold text-white mb-4">Your Investment Plan</h1>
          <p className="text-xl text-gray-400">
            Investing <strong className="text-cyan-400">${monthlyContribution}/month</strong>
          </p>
        </motion.div>

        {/* Personalized Explanation */}
        {explanation && (
          <motion.div
            className="max-w-3xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30" glow>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-3">Why This Works For You</h2>
                  <p className="text-lg text-gray-300 leading-relaxed">{explanation}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {allOptions.map((option, index) => (
            <PortfolioOptionCard
              key={option.name}
              option={option}
              isRecommended={option.name === riskBand}
              onSelect={() => onSelect(option)}
              index={index}
            />
          ))}
        </div>

        {/* Help Section */}
        <motion.div 
          className="max-w-3xl mx-auto space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {/* What's Next */}
          <Card className="p-6 bg-gray-900/50 border-gray-800">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <span className="text-cyan-400">→</span> What Happens Next?
            </h3>
            <p className="text-base text-gray-400 mb-2">
              Choose the plan that feels right. You can adjust the details before finalizing.
            </p>
          </Card>

          {/* Quick Explainer */}
          <Card className="p-6 bg-gray-900/50 border-gray-800">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <span className="text-cyan-400">?</span> New to Investing?
            </h3>
            <div className="space-y-2.5 text-base text-gray-400">
              <p><strong className="text-white">Stocks</strong> = Owning pieces of companies (can grow a lot, but goes up and down)</p>
              <p><strong className="text-white">Bonds</strong> = Lending money for interest (very stable, slower growth)</p>
              <p><strong className="text-white">Diversified</strong> = Spreading money across many investments to reduce risk</p>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
