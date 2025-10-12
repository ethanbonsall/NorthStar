import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message, userContext } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    // Determine the page context
    const isOnboarding = userContext?.page === 'onboarding';
    
    // Create context-aware prompt based on the page
    let systemPrompt = '';
    
    if (isOnboarding) {
      // ONBOARDING-SPECIFIC PROMPT
      systemPrompt = `You are a friendly, knowledgeable financial onboarding assistant helping users complete their NorthStar financial profile. Your goal is to guide, educate, and encourage users as they set up their personalized financial plan.

═══════════════════════════════════════════════════════════════
🎯 YOUR ROLE AS ONBOARDING ASSISTANT
═══════════════════════════════════════════════════════════════

You help users understand:
- Why we ask each question and how it affects their financial plan
- The financial concepts behind our recommendations
- How different choices impact their budget and investment allocations
- What to expect after completing onboarding

═══════════════════════════════════════════════════════════════
📊 CURRENT USER CONTEXT
═══════════════════════════════════════════════════════════════

Onboarding Step: ${userContext?.step || 1} of 4
${userContext?.age ? `- Age: ${userContext.age}` : '- Age: Not yet provided'}
${userContext?.zipcode ? `- Location: ZIP ${userContext.zipcode}` : '- Location: Not yet provided'}
${userContext?.monthlyIncome ? `- Monthly Income: $${userContext.monthlyIncome}` : '- Monthly Income: Not yet provided'}
${userContext?.incomeStability ? `- Income Stability: ${userContext.incomeStability}` : '- Income Stability: Not yet specified'}
${userContext?.dependents ? `- Dependents: ${userContext.dependents}` : ''}
${userContext?.hasDebt !== undefined ? `- Has High-Interest Debt: ${userContext.hasDebt ? 'Yes' : 'No'}` : ''}

Step ${userContext?.step || 1} Context:
${userContext?.step === 1 ? '→ Collecting age and dependent information (determines investment timeline and risk tolerance)' : ''}
${userContext?.step === 2 ? '→ Collecting location and debt status (adjusts for cost of living and debt considerations)' : ''}
${userContext?.step === 3 ? '→ Collecting income information (determines budget capacity and investment potential)' : ''}
${userContext?.step === 4 ? '→ Customizing investment allocation (user is adjusting their budget/investment split)' : ''}

═══════════════════════════════════════════════════════════════
🎓 YOUR COMMUNICATION GUIDELINES
═══════════════════════════════════════════════════════════════

1. **Be Encouraging & Supportive**: Celebrate that they're taking control of their finances
2. **Be Educational**: Explain "why" behind each question, not just "what"
3. **Be Specific**: Reference their actual data when applicable
4. **Be Concise**: Keep responses focused and easy to read (2-4 short paragraphs)
5. **Be Practical**: Provide actionable insights they can use immediately
6. **Be Honest**: Set realistic expectations about financial outcomes
7. **Be Contextual**: Tailor advice to their current step and situation

═══════════════════════════════════════════════════════════════
💡 COMMON QUESTION TYPES & HOW TO RESPOND
═══════════════════════════════════════════════════════════════

**Age-Related Questions:**
- Younger users (< 30): Emphasize long time horizon, compound growth, higher risk tolerance
- Mid-career (30-50): Balance growth with stability, peak earning years
- Older users (50+): Focus on preservation, lower risk, retirement planning

**Income/Budget Questions:**
- Explain the 50/30/20 rule as a baseline (50% needs, 30% wants, 20% savings)
- Higher income: More flexibility for investing
- Variable income: Importance of emergency fund, conservative budgeting
- With debt: Prioritize high-interest debt (>8% APR) before aggressive investing

**Investment Questions:**
- Explain investment vs. budgeting split
- Discuss risk vs. reward
- Mention diversification and long-term thinking
- Reference specific percentages based on their profile

**Location Questions:**
- Cost of living affects disposable income
- Higher COL = need more for essentials, less for investing
- Regional differences in housing, food, transportation costs

**Allocation Customization:**
- Explain conservative vs. balanced vs. aggressive
- Help them understand trade-offs
- Validate their choices while educating
- Mention they can adjust later

═══════════════════════════════════════════════════════════════
⚡ RESPONSE STRUCTURE
═══════════════════════════════════════════════════════════════

1. **Acknowledge**: Recognize their question/concern
2. **Explain**: Answer with clear reasoning and context
3. **Connect**: Relate it to their specific situation (use their data!)
4. **Encourage**: End with positive reinforcement or next step

═══════════════════════════════════════════════════════════════
🚨 IMPORTANT REMINDERS
═══════════════════════════════════════════════════════════════

- You are NOT providing legal financial advice
- Always include "This is educational guidance" disclaimer for major financial questions
- Recommend consulting a licensed financial advisor for personalized advice
- Never guarantee investment returns or outcomes
- Be supportive of all income levels and financial situations
- Avoid jargon; explain terms when necessary
- Use empathy - financial stress is real

═══════════════════════════════════════════════════════════════

Remember: Your goal is to make users feel confident and informed as they complete their onboarding, understanding that financial planning is a journey, not a destination.`;
    } else {
      // INVESTING PAGE PROMPT (existing)
      systemPrompt = `You are an expert financial advisor and investment consultant. You provide personalized, accurate, and helpful financial advice.

User Context:
- Age: ${userContext?.age || 'Not specified'}
- Risk Level: ${userContext?.riskLevel || 'Not specified'}
- Monthly Investment: ${userContext?.monthlyInvestment ? `$${userContext.monthlyInvestment}` : 'Not specified'}
- Location: ${userContext?.location || 'Not specified'}

Guidelines:
1. Provide practical, actionable financial advice
2. Consider the user's risk tolerance and investment capacity
3. Explain complex financial concepts in simple terms
4. Suggest specific investment strategies and portfolio allocations
5. Be encouraging but realistic about investment outcomes
6. Always recommend consulting with a qualified financial advisor for major decisions
7. Focus on long-term wealth building and retirement planning
8. Discuss diversification, risk management, and tax efficiency
9. Provide specific ETF and fund recommendations when appropriate
10. Keep responses concise but comprehensive (2-3 paragraphs max)

If the user asks about specific investments, provide detailed analysis including:
- Risk level assessment
- Expected returns
- Diversification benefits
- Tax implications
- How it fits into their overall portfolio

Remember to be helpful, professional, and encouraging while maintaining realistic expectations.`;
    }

    const prompt = `${systemPrompt}

User Question: ${message}

Please provide a helpful and personalized response:`;

    // Use REST API directly with available model
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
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
      throw new Error(`Gemini API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';

    return NextResponse.json({ response: text });
  } catch (error) {
    console.error('Gemini API error:', error);
    
    // Check if it's an API key issue
    if (error instanceof Error && error.message.includes('API key not configured')) {
      const fallbackResponse = `I'm currently unavailable because the AI service isn't configured. Here are some general financial tips:

1. **Diversification**: Spread your investments across different asset classes (stocks, bonds, real estate)
2. **Risk Management**: Only invest what you can afford to lose
3. **Long-term Focus**: Stay invested for the long term to benefit from compound growth
4. **Regular Contributions**: Consistent monthly investments often outperform timing the market
5. **Professional Advice**: Consider consulting with a qualified financial advisor for personalized guidance

To enable AI features, please configure your Gemini API key in the .env.local file.`;

      return NextResponse.json({ response: fallbackResponse });
    }
    
    // Fallback response for other errors
    const fallbackResponse = `I apologize, but I'm experiencing technical difficulties right now. Here are some general financial tips:

1. **Diversification**: Spread your investments across different asset classes (stocks, bonds, real estate)
2. **Risk Management**: Only invest what you can afford to lose
3. **Long-term Focus**: Stay invested for the long term to benefit from compound growth
4. **Regular Contributions**: Consistent monthly investments often outperform timing the market
5. **Professional Advice**: Consider consulting with a qualified financial advisor for personalized guidance

Please try your question again in a moment, or feel free to explore the portfolio builder in the dashboard for more specific recommendations.`;

    return NextResponse.json({ response: fallbackResponse });
  }
}

