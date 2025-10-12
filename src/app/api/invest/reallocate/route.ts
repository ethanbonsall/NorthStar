/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { mockStore } from '@/lib/mockStore';
import { PortfolioAllocation } from '@/types/investing';

export async function POST(request: NextRequest) {
  try {
    const sessionKey = request.headers.get('x-ns-session');
    
    if (!sessionKey) {
      return NextResponse.json(
        { error: { code: 'INVALID_SESSION', message: 'Session key required' } },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { prompt, currentAllocations } = body;
    
    if (!prompt || !currentAllocations) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Prompt and current allocations required' } },
        { status: 400 }
      );
    }

    // Get user session data for context
    const storeInfo = mockStore.getStoreInfo();
    const session = mockStore.getSession(sessionKey);
    const profile = session?.profile;
    const portfolio = session?.portfolio;

    console.log('Reallocate - Store Info:', storeInfo);
    console.log('Reallocate - Session:', { 
      requestedSessionKey: sessionKey,
      hasSession: !!session, 
      hasPortfolio: !!portfolio,
      portfolioName: portfolio?.name,
      allocationsCount: portfolio?.allocations?.length 
    });

    if (!portfolio) {
      console.log('Reallocate - No portfolio found in session');
      return NextResponse.json(
        { error: { code: 'NO_PORTFOLIO', message: 'No portfolio found. Please create a portfolio first.' } },
        { status: 404 }
      );
    }

    // Check if Gemini API is available
    if (!process.env.GEMINI_API_KEY) {
      // Fallback to mock response if Gemini not configured
      const fallbackResponse = generateFallbackReallocation(prompt, currentAllocations);
      return NextResponse.json({ data: fallbackResponse });
    }

    // Build comprehensive portfolio reallocation prompt
    const systemPrompt = buildReallocationPrompt(profile, portfolio, currentAllocations, prompt);

    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: systemPrompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API Error:', errorData);
      
      // Fall back to mock response
      const fallbackResponse = generateFallbackReallocation(prompt, currentAllocations);
      return NextResponse.json({ data: fallbackResponse });
    }

    const data = await response.json();
    
    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No response from Gemini AI');
    }

    const aiResponse = data.candidates[0].content.parts[0].text;
    
    // Parse the AI response to extract the reallocation
    const reallocation = parseReallocationResponse(aiResponse, currentAllocations);

    return NextResponse.json({
      data: {
        ...reallocation,
        aiModel: 'gemini-2.0-flash-exp',
        generatedAt: new Date().toISOString(),
        usedAI: true,
      },
    });

  } catch (error) {
    console.error('Portfolio reallocation error:', error);
    return NextResponse.json(
      { 
        error: { 
          code: 'REALLOCATION_ERROR', 
          message: 'Failed to generate portfolio reallocation',
          details: error instanceof Error ? error.message : 'Unknown error'
        } 
      },
      { status: 500 }
    );
  }
}

function buildReallocationPrompt(profile: any, portfolio: any, currentAllocations: PortfolioAllocation[], userPrompt: string): string {
  return `You are an expert investment advisor and portfolio manager for NorthStar, a personal finance application. Your task is to reallocate a user's investment portfolio based on their request.

═══════════════════════════════════════════════════════════════
🎯 YOUR TASK
═══════════════════════════════════════════════════════════════

The user wants to change their portfolio allocation. Analyze their request and provide a new allocation that:
1. Matches their goals and preferences
2. Maintains proper diversification
3. Stays appropriate for their risk profile
4. Uses realistic ETFs, index funds, or stocks
5. Totals exactly 100%

═══════════════════════════════════════════════════════════════
📊 USER CONTEXT
═══════════════════════════════════════════════════════════════

**User Profile:**
${profile ? `
- Age: ${profile.age}
- Monthly Income: $${profile.monthlyIncome}
- Risk Tolerance: ${portfolio.riskBand}
` : 'Profile information not available'}

**Current Portfolio:**
- Name: ${portfolio.name}
- Risk Band: ${portfolio.riskBand}
- Monthly Contribution: $${portfolio.monthlyContribution}

**Current Allocations:**
${currentAllocations.map(a => `- ${a.name} (${a.symbol}): ${a.weightPct}% [${a.assetClass}]`).join('\n')}

**User's Request:**
"${userPrompt}"

═══════════════════════════════════════════════════════════════
📝 REQUIRED OUTPUT FORMAT
═══════════════════════════════════════════════════════════════

You MUST respond with ONLY valid JSON in this EXACT format (no markdown, no code blocks):

{
  "explanation": "A comprehensive 2-3 paragraph explanation of your reallocation strategy, why it matches the user's request, and how it maintains proper diversification and risk management.",
  "newAllocations": [
    {
      "symbol": "TICKER",
      "name": "Full Fund Name",
      "assetClass": "equity|bond|cash|alternative",
      "weightPct": 30,
      "rationale": "Why this allocation makes sense"
    }
  ],
  "changes": [
    {
      "symbol": "TICKER",
      "name": "Full Fund Name",
      "assetClass": "equity",
      "oldWeight": 40,
      "newWeight": 30,
      "difference": -10,
      "reason": "Brief explanation of why this changed"
    }
  ],
  "summary": {
    "totalChanges": 5,
    "rationale": "One sentence summary of the overall strategy"
  }
}

═══════════════════════════════════════════════════════════════
🔍 IMPORTANT GUIDELINES
═══════════════════════════════════════════════════════════════

1. **Asset Selection**: Use real, well-known ETFs and index funds (e.g., VTI, VOO, BND, VXUS, QQQ)
2. **Diversification**: Maintain diversification even when focusing on specific sectors
3. **Risk Alignment**: Keep overall risk profile appropriate for user's stated risk band
4. **Percentages**: All weights must be whole numbers, sum to exactly 100%
5. **Changes Array**: Include ALL assets (even those with 0% change) to show complete picture
6. **Asset Classes**: Use only: equity, bond, cash, or alternative
7. **Respect Request**: Honor the user's intent while maintaining financial prudence

Generate the reallocation now:`;
}

function parseReallocationResponse(aiResponse: string, currentAllocations: PortfolioAllocation[]): any {
  try {
    // Try to extract JSON from the response
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    // Validate the response has required fields
    if (!parsed.newAllocations || !parsed.explanation || !parsed.changes || !parsed.summary) {
      throw new Error('Invalid response format from AI');
    }

    // Validate allocations sum to 100%
    const total = parsed.newAllocations.reduce((sum: number, a: any) => sum + a.weightPct, 0);
    if (Math.abs(total - 100) > 0.1) {
      // Normalize to 100%
      const factor = 100 / total;
      parsed.newAllocations = parsed.newAllocations.map((a: any) => ({
        ...a,
        weightPct: Math.round(a.weightPct * factor),
      }));
      
      // Adjust last one to ensure exactly 100%
      const newTotal = parsed.newAllocations.reduce((sum: number, a: any) => sum + a.weightPct, 0);
      if (newTotal !== 100) {
        parsed.newAllocations[parsed.newAllocations.length - 1].weightPct += (100 - newTotal);
      }
    }

    return parsed;
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    // Return a fallback
    throw new Error('Failed to parse AI response');
  }
}

function generateFallbackReallocation(prompt: string, currentAllocations: PortfolioAllocation[]): any {
  // Simple fallback: adjust allocations slightly based on prompt keywords
  const promptLower = prompt.toLowerCase();
  
  let newAllocations: PortfolioAllocation[] = [...currentAllocations];
  let explanation = "Based on your request, I've adjusted your portfolio allocation.";
  
  // Simple keyword-based adjustments
  if (promptLower.includes('tech') || promptLower.includes('technology')) {
    // Increase equity allocation
    explanation = "I've increased your exposure to technology and growth equities as requested. This allocation maintains diversification while emphasizing sectors with strong growth potential. Remember that higher equity exposure means higher volatility, so be prepared for market fluctuations.";
    
    newAllocations = newAllocations.map(a => {
      if (a.assetClass === 'equity') {
        return { ...a, weightPct: Math.min(a.weightPct + 10, 60) };
      } else if (a.assetClass === 'bond') {
        return { ...a, weightPct: Math.max(a.weightPct - 5, 20) };
      }
      return a;
    });
  } else if (promptLower.includes('safe') || promptLower.includes('bond') || promptLower.includes('conservative')) {
    explanation = "I've shifted your portfolio toward more conservative holdings with increased bond allocation as requested. This reduces volatility and provides more stable, predictable returns. While expected returns may be lower, you'll experience less dramatic swings in portfolio value.";
    
    newAllocations = newAllocations.map(a => {
      if (a.assetClass === 'bond') {
        return { ...a, weightPct: Math.min(a.weightPct + 10, 50) };
      } else if (a.assetClass === 'equity') {
        return { ...a, weightPct: Math.max(a.weightPct - 5, 30) };
      }
      return a;
    });
  } else {
    // Balanced reallocation
    explanation = "I've rebalanced your portfolio to maintain optimal diversification while incorporating your preferences. This allocation balances growth potential with risk management, ensuring you're positioned for long-term success across various market conditions.";
    
    newAllocations = newAllocations.map(a => ({
      ...a,
      weightPct: a.weightPct + (Math.random() > 0.5 ? 2 : -2),
    }));
  }
  
  // Normalize to 100%
  const total = newAllocations.reduce((sum, a) => sum + a.weightPct, 0);
  newAllocations = newAllocations.map(a => ({
    ...a,
    weightPct: Math.round((a.weightPct / total) * 100),
  }));
  
  // Ensure exactly 100%
  const finalTotal = newAllocations.reduce((sum, a) => sum + a.weightPct, 0);
  if (finalTotal !== 100) {
    newAllocations[0].weightPct += (100 - finalTotal);
  }
  
  // Generate changes array
  const changes = currentAllocations.map((oldAlloc, i) => {
    const newAlloc = newAllocations[i];
    return {
      symbol: oldAlloc.symbol,
      name: oldAlloc.name,
      assetClass: oldAlloc.assetClass,
      oldWeight: oldAlloc.weightPct,
      newWeight: newAlloc.weightPct,
      difference: newAlloc.weightPct - oldAlloc.weightPct,
      reason: newAlloc.weightPct > oldAlloc.weightPct 
        ? 'Increased to align with your investment goals'
        : newAlloc.weightPct < oldAlloc.weightPct
        ? 'Reduced to rebalance portfolio'
        : 'Maintained at current level',
    };
  });
  
  return {
    explanation,
    newAllocations,
    changes,
    summary: {
      totalChanges: changes.filter(c => c.difference !== 0).length,
      rationale: 'Portfolio rebalanced to match your investment preferences',
    },
    usedAI: false,
  };
}

