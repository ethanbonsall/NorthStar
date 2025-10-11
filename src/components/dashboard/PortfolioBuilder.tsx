'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PortfolioItem } from '@/types';

export function PortfolioBuilder() {
  const { user, updateUser } = useAuth();
  const [customPortfolio, setCustomPortfolio] = useState<PortfolioItem[]>([]);
  const [exclusions, setExclusions] = useState<string[]>([]);
  const [overweights, setOverweights] = useState<string[]>([]);

  const availableAssets = [
    { id: '1', name: 'Total Stock Market', symbol: 'VTI', category: 'stocks' as const, riskLevel: 'medium' as const },
    { id: '2', name: 'Tech Megacaps', symbol: 'QQQ', category: 'stocks' as const, riskLevel: 'high' as const },
    { id: '3', name: 'Intermediate Treasuries', symbol: 'VGIT', category: 'bonds' as const, riskLevel: 'low' as const },
    { id: '4', name: 'Short-term Treasuries', symbol: 'VGSH', category: 'bonds' as const, riskLevel: 'low' as const },
    { id: '5', name: 'Real Estate', symbol: 'VNQ', category: 'real-estate' as const, riskLevel: 'medium' as const },
    { id: '6', name: 'International Stocks', symbol: 'VXUS', category: 'stocks' as const, riskLevel: 'medium' as const },
    { id: '7', name: 'Commodities', symbol: 'DJP', category: 'commodities' as const, riskLevel: 'high' as const },
    { id: '8', name: 'Energy Sector', symbol: 'VDE', category: 'stocks' as const, riskLevel: 'high' as const },
    { id: '9', name: 'Healthcare Sector', symbol: 'VHT', category: 'stocks' as const, riskLevel: 'medium' as const },
    { id: '10', name: 'Cash', symbol: 'CASH', category: 'cash' as const, riskLevel: 'low' as const },
  ];

  const generateCustomPortfolio = () => {
    const riskLevel = user?.riskLevel || 'moderate';
    let basePortfolio: PortfolioItem[] = [];

    // Start with base allocation
    switch (riskLevel) {
      case 'conservative':
        basePortfolio = [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 40, category: 'stocks', explanation: 'Broad market exposure for steady growth', riskLevel: 'medium' },
          { id: '3', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 35, category: 'bonds', explanation: 'Government bonds to stabilize drawdowns', riskLevel: 'low' },
          { id: '4', name: 'Short-term Treasuries', symbol: 'VGSH', weight: 15, category: 'bonds', explanation: 'Short-term government bonds for stability', riskLevel: 'low' },
          { id: '5', name: 'Real Estate', symbol: 'VNQ', weight: 10, category: 'real-estate', explanation: 'Real estate investment trust for diversification', riskLevel: 'medium' },
        ];
        break;
      case 'aggressive':
        basePortfolio = [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 50, category: 'stocks', explanation: 'Broad market exposure for growth', riskLevel: 'medium' },
          { id: '2', name: 'Tech Megacaps', symbol: 'QQQ', weight: 25, category: 'stocks', explanation: 'Technology companies for higher growth potential', riskLevel: 'high' },
          { id: '3', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 15, category: 'bonds', explanation: 'Some bonds for stability', riskLevel: 'low' },
          { id: '7', name: 'Commodities', symbol: 'DJP', weight: 10, category: 'commodities', explanation: 'Commodities for inflation protection', riskLevel: 'high' },
        ];
        break;
      default: // moderate
        basePortfolio = [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 45, category: 'stocks', explanation: 'Broad market exposure for balanced growth', riskLevel: 'medium' },
          { id: '3', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 25, category: 'bonds', explanation: 'Government bonds to stabilize drawdowns', riskLevel: 'low' },
          { id: '2', name: 'Tech Megacaps', symbol: 'QQQ', weight: 15, category: 'stocks', explanation: 'Technology companies for growth', riskLevel: 'high' },
          { id: '5', name: 'Real Estate', symbol: 'VNQ', weight: 10, category: 'real-estate', explanation: 'Real estate for diversification', riskLevel: 'medium' },
          { id: '6', name: 'International Stocks', symbol: 'VXUS', weight: 5, category: 'stocks', explanation: 'International diversification', riskLevel: 'medium' },
        ];
    }

    // Apply exclusions
    let filteredPortfolio = basePortfolio.filter(item => !exclusions.includes(item.symbol));
    
    // Apply overweights
    if (overweights.length > 0) {
      const overweightItems = availableAssets
        .filter(asset => overweights.includes(asset.symbol))
        .map(asset => ({
          id: asset.id,
          name: asset.name,
          symbol: asset.symbol,
          weight: 0,
          category: asset.category,
          explanation: `Overweight position in ${asset.name}`,
          riskLevel: asset.riskLevel,
        }));

      // Redistribute weights
      const totalExcludedWeight = basePortfolio
        .filter(item => exclusions.includes(item.symbol))
        .reduce((sum, item) => sum + item.weight, 0);

      const weightPerOverweight = totalExcludedWeight / overweights.length;
      
      overweightItems.forEach(item => {
        item.weight = weightPerOverweight;
      });

      filteredPortfolio = [...filteredPortfolio, ...overweightItems];
    }

    // Normalize weights to 100%
    const totalWeight = filteredPortfolio.reduce((sum, item) => sum + item.weight, 0);
    filteredPortfolio = filteredPortfolio.map(item => ({
      ...item,
      weight: Math.round((item.weight / totalWeight) * 100),
    }));

    setCustomPortfolio(filteredPortfolio);
  };

  const toggleExclusion = (symbol: string) => {
    setExclusions(prev => 
      prev.includes(symbol) 
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  const toggleOverweight = (symbol: string) => {
    setOverweights(prev => 
      prev.includes(symbol) 
        ? prev.filter(s => s !== symbol)
        : [...prev, symbol]
    );
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Customize Your Portfolio</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Exclusions */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Exclude Assets</h3>
            <p className="text-sm text-gray-600 mb-4">Select assets you want to exclude from your portfolio</p>
            <div className="space-y-2">
              {availableAssets.map(asset => (
                <label key={asset.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={exclusions.includes(asset.symbol)}
                    onChange={() => toggleExclusion(asset.symbol)}
                    className="rounded"
                  />
                  <div>
                    <span className="font-medium text-gray-900">{asset.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({asset.symbol})</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Overweights */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Overweight Assets</h3>
            <p className="text-sm text-gray-600 mb-4">Select assets you want to overweight in your portfolio</p>
            <div className="space-y-2">
              {availableAssets.map(asset => (
                <label key={asset.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={overweights.includes(asset.symbol)}
                    onChange={() => toggleOverweight(asset.symbol)}
                    className="rounded"
                  />
                  <div>
                    <span className="font-medium text-gray-900">{asset.name}</span>
                    <span className="text-sm text-gray-500 ml-2">({asset.symbol})</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <Button onClick={generateCustomPortfolio} className="w-full">
            Generate Custom Portfolio
          </Button>
        </div>
      </div>

      {/* Custom Portfolio Results */}
      {customPortfolio.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Custom Portfolio</h3>
          <div className="space-y-4">
            {customPortfolio.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
              >
                <div>
                  <h4 className="font-medium text-gray-900">{item.name}</h4>
                  <p className="text-sm text-gray-500">{item.symbol}</p>
                  <p className="text-sm text-gray-600 mt-1">{item.explanation}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-semibold text-gray-900">{item.weight}%</span>
                  <div className="mt-1">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                      item.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                      item.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {item.riskLevel} risk
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

