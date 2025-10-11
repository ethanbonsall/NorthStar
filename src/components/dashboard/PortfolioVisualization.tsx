'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useAuth } from '@/context/AuthContext';
import { PortfolioItem } from '@/types';

export function PortfolioVisualization() {
  const { user } = useAuth();
  const [hoveredItem, setHoveredItem] = useState<PortfolioItem | null>(null);

  // Generate portfolio based on user's risk level
  const generatePortfolio = (): PortfolioItem[] => {
    const riskLevel = user?.riskLevel || 'moderate';
    
    switch (riskLevel) {
      case 'conservative':
        return [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 40, category: 'stocks', explanation: 'Broad market exposure for steady growth', riskLevel: 'medium' },
          { id: '2', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 35, category: 'bonds', explanation: 'Government bonds to stabilize drawdowns', riskLevel: 'low' },
          { id: '3', name: 'Short-term Treasuries', symbol: 'VGSH', weight: 15, category: 'bonds', explanation: 'Short-term government bonds for stability', riskLevel: 'low' },
          { id: '4', name: 'Real Estate', symbol: 'VNQ', weight: 10, category: 'real-estate', explanation: 'Real estate investment trust for diversification', riskLevel: 'medium' },
        ];
      case 'aggressive':
        return [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 50, category: 'stocks', explanation: 'Broad market exposure for growth', riskLevel: 'medium' },
          { id: '2', name: 'Tech Megacaps', symbol: 'QQQ', weight: 25, category: 'stocks', explanation: 'Technology companies for higher growth potential', riskLevel: 'high' },
          { id: '3', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 15, category: 'bonds', explanation: 'Some bonds for stability', riskLevel: 'low' },
          { id: '4', name: 'Commodities', symbol: 'DJP', weight: 10, category: 'commodities', explanation: 'Commodities for inflation protection', riskLevel: 'high' },
        ];
      default: // moderate
        return [
          { id: '1', name: 'Total Stock Market', symbol: 'VTI', weight: 45, category: 'stocks', explanation: 'Broad market exposure for balanced growth', riskLevel: 'medium' },
          { id: '2', name: 'Intermediate Treasuries', symbol: 'VGIT', weight: 25, category: 'bonds', explanation: 'Government bonds to stabilize drawdowns', riskLevel: 'low' },
          { id: '3', name: 'Tech Megacaps', symbol: 'QQQ', weight: 15, category: 'stocks', explanation: 'Technology companies for growth', riskLevel: 'high' },
          { id: '4', name: 'Real Estate', symbol: 'VNQ', weight: 10, category: 'real-estate', explanation: 'Real estate for diversification', riskLevel: 'medium' },
          { id: '5', name: 'International Stocks', symbol: 'VXUS', weight: 5, category: 'stocks', explanation: 'International diversification', riskLevel: 'medium' },
        ];
    }
  };

  const portfolioItems = generatePortfolio();
  
  const colors = {
    stocks: '#3B82F6',
    bonds: '#10B981',
    commodities: '#F59E0B',
    'real-estate': '#8B5CF6',
    cash: '#6B7280',
  };

  const chartData = portfolioItems.map(item => ({
    name: item.name,
    value: item.weight,
    color: colors[item.category],
    explanation: item.explanation,
    symbol: item.symbol,
  }));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Portfolio Allocation</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={2}
                dataKey="value"
                onMouseEnter={(data) => {
                  const item = portfolioItems.find(p => p.name === data.name);
                  setHoveredItem(item || null);
                }}
                onMouseLeave={() => setHoveredItem(null)}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [`${value}%`, 'Weight']}
                labelStyle={{ color: '#374151' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Portfolio Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Portfolio Components</h3>
          
          {portfolioItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                hoveredItem?.id === item.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onMouseEnter={() => setHoveredItem(item)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: colors[item.category] }}
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-500">{item.symbol}</p>
                  </div>
                </div>
                <span className="font-semibold text-gray-900">{item.weight}%</span>
              </div>
              
              <p className="text-sm text-gray-600">{item.explanation}</p>
              
              <div className="mt-2">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  item.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                  item.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {item.riskLevel} risk
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Explanation Panel */}
      {hoveredItem && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
        >
          <h4 className="font-medium text-blue-900 mb-2">
            Why {hoveredItem.name}?
          </h4>
          <p className="text-blue-800 text-sm">
            {hoveredItem.explanation} Weight = {hoveredItem.weight}%.
          </p>
        </motion.div>
      )}
    </div>
  );
}

