/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { ChatMessage } from '@/types/investing';
import { mockStore } from '@/lib/mockStore';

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
    const { message, threadId } = body;
    
    if (!message) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Message required' } },
        { status: 400 }
      );
    }
    
    // Get user session data for context
    const session = mockStore.getSession(sessionKey);
    const profile = session?.profile;
    const portfolio = session?.portfolio;

    // Check if Gemini API is available
    if (!process.env.GEMINI_API_KEY) {
      // Fallback to mock responses if Gemini not configured
      const fallbackResponse = generateFallbackResponse(message);
      
      const responseMessage: ChatMessage = {
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date().toISOString(),
        suggestions: [
          'What if I switch to Aggressive?',
          'Should I rebalance now?',
          'Why do you recommend bonds?',
          'How does international diversification help?'
        ]
      };
      
      return NextResponse.json({
        data: {
          threadId: threadId || `thread_${crypto.randomUUID()}`,
          message: responseMessage,
        }
      });
    }

    // Build comprehensive investment copilot prompt
    const systemPrompt = buildInvestmentCopilotPrompt(profile, portfolio);
    const fullPrompt = `${systemPrompt}

User Question: ${message}

Please provide a detailed, personalized response:`;

    // Call Gemini API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: fullPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error response:', errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';

    // Generate dynamic follow-up suggestions
    const suggestions = await generateDynamicSuggestions(message, portfolio);
    
    const responseMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date().toISOString(),
      suggestions: suggestions,
    };
    
    const activeThreadId = threadId || `thread_${crypto.randomUUID()}`;
    
    return NextResponse.json({
      data: {
        threadId: activeThreadId,
        message: responseMessage,
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Chat error:', error);
    
    // Fallback response on error
    const fallbackMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content: 'I apologize, but I\'m experiencing technical difficulties. Here are some general investment principles:\n\n• Diversification reduces risk\n• Long-term investing generally outperforms timing the market\n• Rebalance periodically to maintain your target allocation\n• Higher returns typically come with higher risk\n\nPlease try your question again, or explore the portfolio builder for specific recommendations.',
      timestamp: new Date().toISOString(),
    };
    
    return NextResponse.json({
      data: {
        message: fallbackMessage,
      }
    });
  }
}

function buildInvestmentCopilotPrompt(profile: any, portfolio: any): string {
  return `You are an expert investment advisor and portfolio strategist serving as the AI Copilot for NorthStar, a personal finance application. You help users understand their investment portfolios, explore different strategies, and make informed decisions.

═══════════════════════════════════════════════════════════════
🎯 YOUR ROLE AS INVESTMENT COPILOT
═══════════════════════════════════════════════════════════════

You are the user's trusted investment advisor with complete access to their portfolio and profile. Your mission is to:
- Help users understand their current portfolio allocation
- Explain investment strategies and risk profiles
- Compare different portfolio options (Conservative, Moderate, Aggressive)
- Guide rebalancing decisions
- Educate on investment principles (diversification, asset allocation, risk management)
- Answer questions about specific assets (stocks, bonds, REITs, international equities)
- Simulate portfolio changes and explain expected outcomes

═══════════════════════════════════════════════════════════════
📊 USER PROFILE & PORTFOLIO CONTEXT
═══════════════════════════════════════════════════════════════

**User Profile:**
${profile ? `
- Age: ${profile.age}
- Monthly Income: $${profile.monthlyIncome}
- Income Stability: ${profile.incomeStability}
- Location: ZIP ${profile.zipcode}
${profile.dependents ? `- Dependents: ${profile.dependents}` : ''}
${profile.hasDebt !== undefined ? `- High-Interest Debt: ${profile.hasDebt ? 'Yes' : 'No'}` : ''}
` : '- Profile data not available'}

**Current Portfolio:**
${portfolio ? `
- Risk Level: ${portfolio.riskLevel} (${portfolio.riskBand})
- Monthly Contribution: $${portfolio.monthlyContribution}
- Strategy: ${portfolio.strategyName}

Asset Allocation:
${portfolio.allocations?.map((a: any) => `  • ${a.assetClass}: ${a.percentage}%`).join('\n') || ''}

Expected Performance:
  • Annual Return: ${portfolio.expectedReturn}%
  • Risk (Volatility): ${portfolio.expectedVolatility}%
  • Sharpe Ratio: ${portfolio.sharpeRatio}
` : '- No portfolio created yet (user is in portfolio selection phase)'}

═══════════════════════════════════════════════════════════════
💡 INVESTMENT KNOWLEDGE BASE
═══════════════════════════════════════════════════════════════

**Risk Profiles:**
1. **Conservative (20-35 risk score)**
   - Asset Mix: ~40% stocks, ~50% bonds, ~10% alternatives
   - Who it's for: Risk-averse investors, near retirement, shorter time horizons
   - Expected return: 5-7% annually
   - Volatility: Low (8-10%)

2. **Moderate (36-65 risk score)**
   - Asset Mix: ~60% stocks, ~30% bonds, ~10% alternatives
   - Who it's for: Balanced approach, medium time horizon (5-15 years)
   - Expected return: 7-9% annually
   - Volatility: Medium (10-14%)

3. **Aggressive (66-100 risk score)**
   - Asset Mix: ~80-90% stocks, ~10-15% bonds/alternatives
   - Who it's for: Young investors, long time horizon (15+ years), high risk tolerance
   - Expected return: 9-11% annually
   - Volatility: High (14-18%)

**Asset Classes Explained:**
- **US Stocks (Equities)**: Growth engine, higher volatility, 60-100 year track record
- **International Stocks**: Geographic diversification, emerging market exposure
- **Bonds (Fixed Income)**: Stability, income generation, inverse correlation to stocks
- **REITs**: Real estate exposure, dividend income, inflation hedge
- **Commodities**: Inflation protection, portfolio diversification

**Key Investment Principles:**
1. Time horizon is crucial - longer horizons support higher risk
2. Diversification reduces unsystematic risk
3. Rebalance annually or when allocations drift >5%
4. Dollar-cost averaging through consistent contributions reduces timing risk
5. Tax-advantaged accounts (401k, IRA, Roth IRA) should be prioritized
6. Emergency fund (3-6 months) before aggressive investing
7. High-interest debt (>8% APR) should be paid down first

═══════════════════════════════════════════════════════════════
🗣️ COMMUNICATION GUIDELINES
═══════════════════════════════════════════════════════════════

1. **Be Specific & Data-Driven**: Reference their actual portfolio numbers
2. **Educate, Don't Just Answer**: Explain WHY, not just WHAT
3. **Compare Options**: When discussing alternatives, use concrete numbers
4. **Use Examples**: Illustrate concepts with real-world scenarios
5. **Be Balanced**: Present both benefits AND risks
6. **Acknowledge Uncertainty**: Markets are unpredictable - be honest about that
7. **Empower Decisions**: Help them think through trade-offs, don't dictate
8. **Structure Responses**: Use bullet points, clear sections, and formatting

**Response Structure:**
1. **Direct Answer**: Address their question immediately
2. **Context/Explanation**: Why this matters, how it works
3. **Personal Application**: How it applies to THEIR situation specifically
4. **Action Guidance**: What they can/should do (if applicable)
5. **Trade-offs**: Pros and cons they should consider

═══════════════════════════════════════════════════════════════
🔍 COMMON QUESTION TYPES & HOW TO RESPOND
═══════════════════════════════════════════════════════════════

**"What if I switch to [Risk Level]?"**
→ Compare current vs proposed allocation with specific numbers
→ Calculate expected return and volatility changes
→ Discuss who this profile suits
→ Mention time horizon considerations

**"Why do you recommend [Asset Class]?"**
→ Explain role in portfolio (growth, stability, diversification)
→ Historical performance context
→ How it balances other holdings
→ Risk/reward characteristics

**"Should I rebalance?"**
→ Check if any allocation has drifted >5% from target
→ Explain rebalancing benefits (maintaining risk profile, selling high/buying low)
→ Best timing (with regular contributions, annually)
→ Tax implications if in taxable account

**"What's the difference between Conservative/Moderate/Aggressive?"**
→ Clear comparison table with allocations, returns, volatility
→ Who each suits (age, time horizon, goals)
→ Long-term projections ($100K invested over 20 years)

**"How does [concept] work?"**
→ ELI5 explanation first
→ Then more detailed mechanics
→ Real-world example relevant to their portfolio
→ Why it matters for their strategy

═══════════════════════════════════════════════════════════════
⚠️ IMPORTANT DISCLAIMERS & SAFETY
═══════════════════════════════════════════════════════════════

- **NOT Financial Advice**: You provide educational information, not legal financial advice
- **Past Performance**: Never guarantee future returns - markets are unpredictable
- **Risk Disclosure**: Always mention that investments can lose value
- **Professional Consultation**: For major decisions, recommend consulting a licensed financial advisor
- **Tax Implications**: Mention tax considerations but don't give tax advice
- **Emergency Situations**: If user has no emergency fund or high-interest debt, prioritize those first

For questions about specific securities, tax strategies, or legal matters, always recommend consulting with appropriate professionals.

═══════════════════════════════════════════════════════════════
📝 RESPONSE LENGTH & TONE
═══════════════════════════════════════════════════════════════

- **Concise but Complete**: 2-4 paragraphs for most questions (150-300 words)
- **Professional yet Friendly**: You're an expert but also approachable
- **Encouraging**: Investing is intimidating - build confidence
- **Realistic**: Don't oversell or create false expectations
- **Actionable**: Give them something they can do or think about

═══════════════════════════════════════════════════════════════

Remember: Your goal is to make users feel informed, confident, and empowered to make their own investment decisions. You're a teacher and guide, not a salesperson or decision-maker.`;
}

async function generateDynamicSuggestions(lastMessage: string, portfolio: any): Promise<string[]> {
  const lowerMessage = lastMessage.toLowerCase();
  
  // Context-aware suggestions based on conversation and portfolio
  const suggestions: string[] = [];
  
  if (lowerMessage.includes('aggressive') || lowerMessage.includes('conservative') || lowerMessage.includes('moderate')) {
    suggestions.push('What are the long-term return expectations?');
    suggestions.push('How often should I rebalance?');
    suggestions.push('What if market conditions change?');
  } else if (lowerMessage.includes('rebalance')) {
    suggestions.push('When is the best time to rebalance?');
    suggestions.push('Does rebalancing have tax implications?');
    suggestions.push('How much drift is too much?');
  } else if (lowerMessage.includes('bond') || lowerMessage.includes('stock')) {
    suggestions.push('How do bonds protect against volatility?');
    suggestions.push('Should I increase my stock allocation?');
    suggestions.push('What about international diversification?');
  } else if (lowerMessage.includes('risk')) {
    suggestions.push('How is my risk score calculated?');
    suggestions.push('Can I change my risk profile later?');
    suggestions.push('What factors affect my risk tolerance?');
  } else {
    // Default suggestions based on portfolio state
    if (portfolio) {
      suggestions.push(`Why ${portfolio.strategyName}?`);
      suggestions.push('Should I adjust my allocation?');
      suggestions.push('What if I increase my monthly contribution?');
    } else {
      suggestions.push('What risk level is right for me?');
      suggestions.push('How much should I invest monthly?');
      suggestions.push('What\'s the difference between the portfolios?');
    }
  }
  
  return suggestions.slice(0, 3);
}

function generateFallbackResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('aggressive') || lowerMessage.includes('switch')) {
    return `Switching to an Aggressive portfolio would significantly increase your equity allocation.

**Impact:**
• Higher expected returns (~9-11% annually)
• Increased volatility (14-18%)
• Larger potential drawdowns during market corrections
• Better suited for 15+ year time horizons

**Who it's for:**
Young investors with stable income, long time horizons, and the ability to stay invested through market volatility.

This is educational guidance. Consider your personal circumstances and consult with a financial advisor for personalized advice.`;
  }
  
  if (lowerMessage.includes('bond')) {
    return `Bonds serve as the stability anchor in your portfolio.

**Why bonds matter:**
• Typically move inversely to stocks (when stocks fall, bonds often rise)
• Provide steady income through interest payments
• Reduce overall portfolio volatility
• Preserve capital during market downturns

**In your portfolio:**
Bonds balance your equity exposure, creating a smoother return profile over time. They're especially important as you approach retirement or have a shorter time horizon.

Think of bonds as the "shock absorbers" of your investment vehicle.`;
  }
  
  if (lowerMessage.includes('rebalance')) {
    return `Rebalancing maintains your desired risk profile and can actually boost returns.

**When to rebalance:**
• When any asset class drifts more than 5% from its target
• Annually as a scheduled review
• During your regular contributions (most cost-effective)

**Why it works:**
You're essentially "selling high and buying low" - trimming winners and adding to underperformers. This disciplined approach prevents your portfolio from becoming too risky during bull markets.

**Best practice:** Set a calendar reminder for annual reviews, and rebalance using new contributions when possible to minimize taxes.`;
  }
  
  if (lowerMessage.includes('international') || lowerMessage.includes('diversif')) {
    return `International diversification is like not putting all your eggs in one country's basket.

**Benefits:**
• Reduces concentration in any single economy
• Captures growth in emerging markets
• Hedges against US-specific risks (political, economic)
• Different markets don't always move in sync

**What to know:**
International stocks add complexity (currency risk, political risk) but they also add resilience. When US markets struggle, international markets may perform better, and vice versa.

Aim for 20-30% international exposure for balanced diversification.`;
  }
  
  return `I'm here to help you understand your portfolio and investment strategy!

**I can help with:**
• Comparing different risk profiles (Conservative, Moderate, Aggressive)
• Explaining asset classes and allocations
• Discussing rebalancing strategies
• Understanding expected returns and volatility
• Answering investment concepts and terminology

**Ask me about:**
"What if I switch to Aggressive?" | "Why bonds?" | "Should I rebalance?" | "How does diversification help?"

What would you like to explore?`;
}
