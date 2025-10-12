// AI Chat API (simple mock for now)

import { NextRequest, NextResponse } from 'next/server';
import { ChatMessage } from '@/types/investing';

// Mock chat responses for common questions
const MOCK_RESPONSES: Record<string, string> = {
  'aggressive': `Switching to Aggressive would increase your equity allocation significantly.

Impact:
• Expected return: Higher (~9.8% annually)
• Volatility: Increased (16.2% vs current)
• Risk: Larger potential drawdowns

This is suitable if you have a 10+ year timeline and can handle market volatility.`,

  'bonds': `Bonds serve as a stabilizer in your portfolio. They typically move inversely to stocks, reducing overall volatility. The bond allocation helps cushion losses during stock market downturns while still allowing equity exposure for growth.`,

  'rebalance': `Looking at your current positions, rebalancing may be beneficial if any holdings have drifted more than 5% from their target allocation. This maintains your desired risk profile and can capture gains from outperforming assets.

Best practice: Rebalance during your regular contributions to minimize transaction costs.`,

  'international': `International diversification reduces concentration risk in any single market. Global stocks can provide growth opportunities when US markets underperform, and they hedge against US-specific economic or political risks.`,

  'default': `I'm here to help you understand your portfolio and investment strategy. Feel free to ask about:

• Different risk profiles and allocations
• Why certain assets are recommended
• Rebalancing strategies
• Market concepts and terminology

What would you like to know?`
};

function generateResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('aggressive') || lowerMessage.includes('switch')) {
    return MOCK_RESPONSES.aggressive;
  }
  if (lowerMessage.includes('bond')) {
    return MOCK_RESPONSES.bonds;
  }
  if (lowerMessage.includes('rebalance')) {
    return MOCK_RESPONSES.rebalance;
  }
  if (lowerMessage.includes('international') || lowerMessage.includes('diversif')) {
    return MOCK_RESPONSES.international;
  }
  
  return MOCK_RESPONSES.default;
}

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
    
    // Generate response
    const responseContent = generateResponse(message);
    
    const responseMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content: responseContent,
      timestamp: new Date().toISOString(),
      suggestions: [
        'What if I switch to Aggressive?',
        'Should I rebalance now?',
        'Tell me more about bonds',
        'How does international diversification help?'
      ]
    };
    
    const activeThreadId = threadId || `thread_${crypto.randomUUID()}`;
    
    return NextResponse.json({
      data: {
        threadId: activeThreadId,
        message: responseMessage,
        suggestedFollowUps: responseMessage.suggestions
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to process chat message' } },
      { status: 500 }
    );
  }
}

