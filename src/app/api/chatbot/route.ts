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

    // Create context-aware prompt
    const systemPrompt = `You are an expert financial advisor and investment consultant. You provide personalized, accurate, and helpful financial advice.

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

