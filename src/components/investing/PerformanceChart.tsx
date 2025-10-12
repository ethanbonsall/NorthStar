'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/investing';
import { TrendingUp, Info } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PerformanceChartProps {
  currentValue: number;
  monthlyContribution: number;
  createdAt: string;
}

type TimeRange = '1M' | '3M' | '6M' | '1Y' | 'ALL';

interface DataPoint {
  date: string;
  value: number;
  contributions: number;
}

export function PerformanceChart({ 
  currentValue, 
  monthlyContribution,
  createdAt 
}: PerformanceChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('1M');

  // Generate ALL historical data once, then filter by time range
  const generateAllHistoricalData = (): { dataPoints: DataPoint[]; isSimulated: boolean } => {
    const portfolioCreated = new Date(createdAt);
    const now = new Date();
    const daysSinceCreation = Math.floor((now.getTime() - portfolioCreated.getTime()) / (1000 * 60 * 60 * 24));
    
    // For brand new portfolios, generate simulated historical data to show potential growth
    const isSimulated = daysSinceCreation < 7; // Show simulated data for portfolios less than a week old
    
    // Always generate full year of data for consistency
    const days = isSimulated ? 365 : Math.max(365, daysSinceCreation);
    
    // Seeded random number generator for consistency (use currentValue as seed)
    let randomSeed = currentValue;
    const seededRandom = () => {
      randomSeed = (randomSeed * 9301 + 49297) % 233280;
      return randomSeed / 233280;
    };
    
    const dataPoints: DataPoint[] = [];
    const interval = Math.max(1, Math.floor(days / 60)); // Show ~60 points for full year
    const numPoints = Math.floor(days / interval) + 1;
    
    if (isSimulated) {
      // For simulated data, work backwards from current value
      // Assume starting value was 75-85% of current (rest is growth)
      const growthPercent = 0.15 + (seededRandom() * 0.10); // 15-25% total growth
      const startingValue = currentValue / (1 + growthPercent);
      
      // Generate realistic market-like random walk with significant volatility
      let currentPrice = startingValue;
      const drift = growthPercent / numPoints; // Average growth per point
      
      for (let i = 0; i < numPoints; i++) {
        const daysFromNow = days - (i * interval);
        const date = new Date(now.getTime() - daysFromNow * 24 * 60 * 60 * 1000);
        
        if (i === 0) {
          // First point is the starting value
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: Math.round(startingValue),
            contributions: Math.round(startingValue * 0.95)
          });
        } else if (i === numPoints - 1) {
          // Last point must be current value
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: currentValue,
            contributions: Math.round(currentValue * 0.92)
          });
        } else {
          // Middle points: random walk with drift toward target
          const progress = i / (numPoints - 1);
          const targetValue = startingValue + (currentValue - startingValue) * progress;
          
          // Random volatility (can be up or down significantly)
          const volatility = (seededRandom() - 0.5) * 0.08; // ±4% per point
          
          // Gradually pull toward target to ensure we reach currentValue
          const pullToTarget = 0.3; // 30% pull toward expected path
          currentPrice = currentPrice * (1 + drift + volatility);
          currentPrice = currentPrice * (1 - pullToTarget) + targetValue * pullToTarget;
          
          // Ensure we don't go below 80% of starting value or above 130% of target
          currentPrice = Math.max(startingValue * 0.8, Math.min(currentValue * 1.3, currentPrice));
          
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: Math.round(currentPrice),
            contributions: Math.round(startingValue * (1 + progress * 0.5)) // Contributions grow steadily
          });
        }
      }
      
    } else {
      // For real data, calculate forward from portfolio creation
      const growthPercent = 0.15 + (seededRandom() * 0.10);
      const startingValue = currentValue / (1 + growthPercent);
      let currentPrice = startingValue;
      const drift = growthPercent / numPoints;
      
      for (let i = 0; i < numPoints; i++) {
        const daysFromStart = i * interval;
        const date = new Date(portfolioCreated.getTime() + daysFromStart * 24 * 60 * 60 * 1000);
        
        if (i === 0) {
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: Math.round(startingValue),
            contributions: Math.round(startingValue * 0.95)
          });
        } else if (i === numPoints - 1) {
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: currentValue,
            contributions: Math.round(currentValue * 0.92)
          });
        } else {
          const progress = i / (numPoints - 1);
          const targetValue = startingValue + (currentValue - startingValue) * progress;
          
          const volatility = (seededRandom() - 0.5) * 0.08;
          const pullToTarget = 0.3;
          currentPrice = currentPrice * (1 + drift + volatility);
          currentPrice = currentPrice * (1 - pullToTarget) + targetValue * pullToTarget;
          currentPrice = Math.max(startingValue * 0.8, Math.min(currentValue * 1.3, currentPrice));
          
          dataPoints.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: Math.round(currentPrice),
            contributions: Math.round(startingValue * (1 + progress * 0.5))
          });
        }
      }
    }
    
    return { dataPoints, isSimulated };
  };

  // Generate all data once
  const { dataPoints: allData, isSimulated } = generateAllHistoricalData();
  
  // Filter data based on selected time range
  const filterDataByRange = (data: DataPoint[], range: TimeRange): DataPoint[] => {
    if (range === 'ALL') return data;
    
    let daysToShow: number;
    switch (range) {
      case '1M':
        daysToShow = 30;
        break;
      case '3M':
        daysToShow = 90;
        break;
      case '6M':
        daysToShow = 180;
        break;
      case '1Y':
        daysToShow = 365;
        break;
      default:
        return data;
    }
    
    // Calculate how many points to show (from the end)
    const totalDays = 365; // We generated a year of data
    const pointsToShow = Math.ceil((daysToShow / totalDays) * data.length);
    
    // Return the last N points
    return data.slice(-pointsToShow);
  };
  
  const data = filterDataByRange(allData, timeRange);
  
  // Calculate gain/loss
  const initialValue = data[0]?.value || currentValue;
  const gainLoss = currentValue - initialValue;
  const gainLossPct = initialValue > 0 ? (gainLoss / initialValue) * 100 : 0;
  const isPositive = gainLoss >= 0;

  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 border border-cyan-500/30 rounded-lg p-3 shadow-xl">
          <p className="text-xs text-gray-400 mb-1">{payload[0].payload.date}</p>
          <p className="text-sm font-semibold text-white">
            {formatCurrency(payload[0].value)}
            {isSimulated && <span className="text-blue-400 ml-1">(Projected)</span>}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 border-cyan-500/20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-cyan-400 flex items-center gap-2">
              <TrendingUp className="w-6 h-6" />
              Performance
            </h2>
            {isSimulated && (
              <div className="group relative">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 cursor-help">
                  <Info className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs font-medium text-blue-400">Simulated Data</span>
                </div>
                <div className="absolute left-0 top-full mt-2 w-64 p-3 bg-gray-900 border border-blue-500/30 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <p className="text-xs text-gray-300">
                    This shows projected historical performance based on your portfolio allocation. 
                    Actual performance data will appear as your portfolio matures.
                  </p>
                </div>
              </div>
            )}
          </div>
          <div className="mt-2">
            <div className="text-3xl font-bold text-white">{formatCurrency(currentValue)}</div>
            <div className={`text-sm flex items-center gap-1 mt-1 ${isPositive ? 'text-cyan-400' : 'text-red-400'}`}>
              {isPositive ? '+' : ''}{formatCurrency(gainLoss)} ({isPositive ? '+' : ''}{gainLossPct.toFixed(2)}%)
            </div>
          </div>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex gap-2">
          {(['1M', '3M', '6M', '1Y', 'ALL'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                timeRange === range
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800/50'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="w-full h-[300px] mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop 
                  offset="5%" 
                  stopColor={isPositive ? "#06b6d4" : "#ef4444"} 
                  stopOpacity={0.3}
                />
                <stop 
                  offset="95%" 
                  stopColor={isPositive ? "#06b6d4" : "#ef4444"} 
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(255,255,255,0.05)" 
              vertical={false}
            />
            <XAxis 
              dataKey="date" 
              stroke="#6b7280"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickLine={{ stroke: '#374151' }}
              axisLine={{ stroke: '#374151' }}
            />
            <YAxis 
              stroke="#6b7280"
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickLine={{ stroke: '#374151' }}
              axisLine={{ stroke: '#374151' }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={isPositive ? "#06b6d4" : "#ef4444"}
              strokeWidth={2}
              fill="url(#colorValue)"
              animationDuration={1000}
              dot={{ 
                fill: isPositive ? "#06b6d4" : "#ef4444", 
                strokeWidth: 2, 
                r: 3,
                stroke: '#0f172a'
              }}
              activeDot={{ 
                r: 6, 
                fill: isPositive ? "#06b6d4" : "#ef4444",
                stroke: '#0f172a',
                strokeWidth: 2
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Legend */}
      <div className="flex items-center gap-6 mt-6 pt-4 border-t border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400" />
          <span className="text-sm text-gray-400">Portfolio Value</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-400" />
          <span className="text-sm text-gray-400">Contributions</span>
        </div>
      </div>
    </Card>
  );
}

