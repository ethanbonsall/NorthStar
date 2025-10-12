/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PortfolioAllocation } from '@/types/investing';

const apiKey = process.env.GOOGLE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey || '');

export async function GET(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const session = mockStore.getSession(sessionKey);
    const portfolio = session?.portfolio;
    
    console.log('AI Insights - Session:', { 
      hasSession: !!session, 
      hasPortfolio: !!portfolio,
      portfolioName: portfolio?.name,
      allocationsCount: portfolio?.allocations?.length 
    });
    
    if (!portfolio) {
      console.log('AI Insights - No portfolio found in session');
      return NextResponse.json(
        { error: { code: 'NO_PORTFOLIO', message: 'No portfolio found' } },
        { status: 404 }
      );
    }
    
    // Build portfolio summary data for AI insights
    const portfolioSummary = buildPortfolioSummary(portfolio);
    
    // If no API key, return a fallback summary
    if (!apiKey) {
      return NextResponse.json({
        data: {
          summary: generateFallbackSummary(portfolioSummary),
          generatedAt: new Date().toISOString(),
        },
      });
    }
    
    try {
      // Generate AI summary using Gemini
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      const prompt = buildSummaryPrompt(portfolioSummary);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const summary = response.text();
      
      return NextResponse.json({
        data: {
          summary,
          generatedAt: new Date().toISOString(),
        },
      });
    } catch (aiError) {
      console.error('AI generation error:', aiError);
      // Fallback to rule-based summary if AI fails
      return NextResponse.json({
        data: {
          summary: generateFallbackSummary(portfolioSummary),
          generatedAt: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('Error generating investment insights:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to generate insights' } },
      { status: 500 }
    );
  }
}

function buildPortfolioSummary(portfolio: any) {
  // Calculate holdings from allocations with mock current values
  const holdings = portfolio.allocations.map((alloc: PortfolioAllocation) => {
    // Mock calculation: assume some initial investment and growth
    const monthsActive = Math.max(1, Math.floor(
      (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30)
    ));
    
    // Simulate market performance (small random variation)
    const marketVariation = 1 + (Math.random() * 0.04 - 0.02); // -2% to +2%
    const baseValue = portfolio.monthlyContribution * monthsActive * (alloc.weightPct / 100);
    const currentValue = baseValue * marketVariation;
    
    // Current weight might drift slightly from target
    const drift = (Math.random() - 0.5) * 4; // -2% to +2% drift
    
    return {
      symbol: alloc.symbol,
      name: alloc.name,
      assetClass: alloc.assetClass,
      shares: 0, // Not relevant for demo
      costBasis: baseValue,
      currentValue,
      currentPrice: 0, // Not relevant for demo
      targetWeightPct: alloc.weightPct,
      currentWeightPct: Math.max(0, alloc.weightPct + drift),
      drift,
      rationale: alloc.rationale,
    };
  });
  
  const totalValue = holdings.reduce((sum: number, h: any) => sum + h.currentValue, 0);
  const totalCostBasis = holdings.reduce((sum: number, h: any) => sum + h.costBasis, 0);
  
  // Calculate performance metrics
  const monthsActive = Math.max(1, Math.floor(
    (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30)
  ));
  
  // Mock performance - varies slightly
  const dayChange = totalValue * (Math.random() * 0.02 - 0.01); // -1% to +1%
  const monthChange = totalValue * (Math.random() * 0.06 - 0.03); // -3% to +3%
  
  const rebalanceNeeded = holdings.some((h: any) => Math.abs(h.drift) > 5);
  
  return {
    portfolio,
    holdings,
    totalValue,
    totalCostBasis,
    performance: {
      dayChange,
      dayChangePct: (dayChange / totalValue) * 100,
      monthChange,
      monthChangePct: (monthChange / totalValue) * 100,
    },
    rebalanceNeeded,
  };
}

function buildSummaryPrompt(portfolioData: any): string {
  const { portfolio, holdings, performance, totalValue, rebalanceNeeded } = portfolioData;
  
  // Group holdings by asset class
  const assetClassTotals = holdings.reduce((acc: any, holding: any) => {
    if (!acc[holding.assetClass]) {
      acc[holding.assetClass] = { value: 0, weightPct: 0, count: 0 };
    }
    acc[holding.assetClass].value += holding.currentValue;
    acc[holding.assetClass].weightPct += holding.currentWeightPct;
    acc[holding.assetClass].count += 1;
    return acc;
  }, {});
  
  // Calculate days since creation
  const daysSinceCreation = Math.floor(
    (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  // Find holdings with significant drift
  const driftedHoldings = holdings
    .filter((h: any) => Math.abs(h.drift) > 3)
    .map((h: any) => `${h.name} (${h.drift > 0 ? '+' : ''}${h.drift.toFixed(1)}%)`);
  
  return `You are a friendly investment advisor. Provide a concise, conversational summary of this user's investment portfolio in 3-4 sentences.

PORTFOLIO DATA:
- Portfolio Name: ${portfolio.name}
- Risk Band: ${portfolio.riskBand}
- Total Value: $${totalValue.toFixed(2)}
- Monthly Contribution: $${portfolio.monthlyContribution}
- Days Since Creation: ${daysSinceCreation}
- Rebalance Needed: ${rebalanceNeeded ? 'Yes' : 'No'}

PERFORMANCE:
- Day Change: ${performance.dayChangePct >= 0 ? '+' : ''}${performance.dayChangePct.toFixed(2)}% ($${performance.dayChange.toFixed(2)})
- Month Change: ${performance.monthChangePct >= 0 ? '+' : ''}${performance.monthChangePct.toFixed(2)}% ($${performance.monthChange.toFixed(2)})
${daysSinceCreation < 7 ? '- Portfolio recently created (new)' : ''}

ASSET ALLOCATION:
${Object.entries(assetClassTotals).map(([assetClass, data]: [string, any]) => 
  `- ${assetClass}: ${data.weightPct.toFixed(1)}% ($${data.value.toFixed(2)}) - ${data.count} holdings`
).join('\n')}

${driftedHoldings.length > 0 ? `ALLOCATION DRIFT:\n${driftedHoldings.join(', ')}` : 'All holdings are within target allocation ranges.'}

INSTRUCTIONS:
1. Start with a greeting and overall portfolio health assessment
2. Mention the risk profile (${portfolio.riskBand}) and whether it's appropriate
3. Comment on performance (if portfolio is new, focus on the allocation strategy)
4. Note the dominant asset class and diversification level
5. If rebalancing is needed, mention it as a gentle reminder
6. Keep it friendly, positive, and under 100 words
7. Use dollar amounts where relevant
8. Don't use bullet points - write in natural paragraphs

Example tone: "Great to see your ${portfolio.riskBand} risk portfolio performing well! Your investments are..."`;
}

function generateFallbackSummary(portfolioData: any): string {
  const { portfolio, holdings, performance, totalValue, rebalanceNeeded } = portfolioData;
  
  // Group by asset class
  const assetClassTotals = holdings.reduce((acc: any, holding: any) => {
    if (!acc[holding.assetClass]) {
      acc[holding.assetClass] = { value: 0, weightPct: 0 };
    }
    acc[holding.assetClass].value += holding.currentValue;
    acc[holding.assetClass].weightPct += holding.currentWeightPct;
    return acc;
  }, {});
  
  const dominantClass = Object.entries(assetClassTotals)
    .sort(([, a]: any, [, b]: any) => b.weightPct - a.weightPct)[0];
  
  const [dominantName, dominantData]: [string, any] = dominantClass;
  
  // Calculate days since creation
  const daysSinceCreation = Math.floor(
    (Date.now() - new Date(portfolio.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  
  const isNew = daysSinceCreation < 7;
  
  let performanceLine = '';
  if (isNew) {
    performanceLine = `Welcome to your investment journey! Your portfolio is strategically allocated with ${dominantData.weightPct.toFixed(1)}% in ${dominantName} assets.`;
  } else if (Math.abs(performance.monthChangePct) < 0.01) {
    performanceLine = `Your portfolio maintains a stable value of $${totalValue.toFixed(2)}.`;
  } else {
    performanceLine = `Your portfolio is ${performance.monthChangePct >= 0 ? 'up' : 'down'} ${Math.abs(performance.monthChangePct).toFixed(2)}% this month, performing well within your ${portfolio.riskBand} risk tolerance.`;
  }
  
  const rebalanceLine = rebalanceNeeded 
    ? ' Consider rebalancing to maintain your target allocations and risk profile.'
    : ' Your allocations are well-balanced and aligned with your goals.';
  
  return `Great to see your ${portfolio.riskBand} risk portfolio! ${performanceLine} You're diversified across ${Object.keys(assetClassTotals).length} asset classes, with your ${dominantName} holdings leading at ${dominantData.weightPct.toFixed(1)}% of your portfolio.${rebalanceLine} Keep contributing $${portfolio.monthlyContribution.toFixed(2)}/month to grow your wealth steadily.`;
}

