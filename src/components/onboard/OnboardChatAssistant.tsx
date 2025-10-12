'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Bot, User, Send, X, MessageCircle } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
}

interface OnboardChatAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  userContext?: {
    age?: string;
    zipcode?: string;
    monthlyIncome?: string;
    incomeStability?: string;
    dependents?: string;
    hasDebt?: boolean;
    currentStep?: number;
  };
}

// Dynamic suggestions based on the onboarding step
const STEP_SUGGESTIONS = {
  1: [
    'How does my age affect my investment strategy?',
    'What if I have dependents?',
    'How important is my age in financial planning?',
  ],
  2: [
    'Why does location matter for my finances?',
    'How does cost of living affect my budget?',
    'Should I worry about high-interest debt?',
  ],
  3: [
    'What percentage of income should I invest?',
    'How does income stability affect my plan?',
    'What if my income varies month to month?',
  ],
  4: [
    'Should I invest more or save more?',
    'What\'s the difference between conservative and aggressive?',
    'How do I know if my allocation is right?',
  ],
};

export function OnboardChatAssistant({ isOpen, onClose, userContext }: OnboardChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '👋 Hi! I\'m your financial onboarding assistant. I\'m here to help you understand the questions and guide you through setting up your personalized financial plan. What would you like to know?',
      timestamp: new Date().toISOString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      // Call the chatbot API with onboarding context
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: currentInput,
          userContext: {
            ...userContext,
            page: 'onboarding',
            step: userContext?.currentStep || 1,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      
      // Generate dynamic suggestions based on context
      const suggestions = generateContextualSuggestions(userContext);
      
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        timestamp: new Date().toISOString(),
        suggestions: suggestions.length > 0 ? suggestions : undefined,
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again or continue with the onboarding process.',
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (question: string) => {
    setInput(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const generateContextualSuggestions = (context?: OnboardChatAssistantProps['userContext']): string[] => {
    if (!context || !context.currentStep) return [];
    
    const stepSuggestions = STEP_SUGGESTIONS[context.currentStep as keyof typeof STEP_SUGGESTIONS] || [];
    
    // Add dynamic suggestions based on user's specific situation
    const dynamicSuggestions: string[] = [];
    
    if (context.currentStep === 1 && context.age) {
      const age = parseInt(context.age);
      if (age < 25) {
        dynamicSuggestions.push('I\'m young - should I be more aggressive?');
      } else if (age > 50) {
        dynamicSuggestions.push('Should I be more conservative at my age?');
      }
    }
    
    if (context.currentStep === 2 && context.hasDebt) {
      dynamicSuggestions.push('Should I pay off debt before investing?');
    }
    
    if (context.currentStep === 3 && context.incomeStability === 'low') {
      dynamicSuggestions.push('I have variable income - what should I do?');
    }
    
    // Combine and limit to 3 suggestions
    return [...dynamicSuggestions, ...stepSuggestions].slice(0, 3);
  };

  const currentSuggestions = userContext?.currentStep 
    ? STEP_SUGGESTIONS[userContext.currentStep as keyof typeof STEP_SUGGESTIONS] || []
    : [];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className="bg-[#0a0a0a] border border-cyan-500/30 rounded-xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col relative overflow-hidden glow-cyan"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 pointer-events-none" />
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-cyan-500/30 relative z-10">
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/50 flex items-center justify-center glow-cyan"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Bot className="w-6 h-6 text-cyan-400" />
              </motion.div>
              <div>
                <h2 className="font-semibold text-white">Onboarding Assistant</h2>
                <p className="text-xs text-cyan-400">AI-powered by Gemini</p>
              </div>
            </div>
            <motion.button
              onClick={onClose}
              className="text-gray-500 hover:text-cyan-400 transition-colors"
              aria-label="Close chat"
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-6 h-6" />
            </motion.button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10">
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === 'user' 
                    ? 'bg-gradient-to-br from-cyan-500 to-blue-600' 
                    : 'bg-gray-800 border border-cyan-500/50'
                }`}>
                  {message.role === 'user' ? (
                    <User className="w-5 h-5 text-black" />
                  ) : (
                    <Bot className="w-5 h-5 text-cyan-400" />
                  )}
                </div>

                {/* Message */}
                <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                  <motion.div
                    className={`inline-block p-3 rounded-lg max-w-[80%] ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-black'
                        : 'bg-gray-800 border border-cyan-500/30 text-gray-200'
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </motion.div>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-2 space-y-2">
                      <p className="text-xs text-gray-500 mb-1">Related questions:</p>
                      {message.suggestions.map((suggestion, idx) => (
                        <motion.button
                          key={idx}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="block text-xs text-cyan-400 hover:text-cyan-300 hover:underline"
                          whileHover={{ x: 3 }}
                        >
                          → {suggestion}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            
            {isLoading && (
              <motion.div 
                className="flex gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="w-8 h-8 rounded-full bg-gray-800 border border-cyan-500/50 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="bg-gray-800 border border-cyan-500/30 rounded-lg p-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions */}
          {messages.length <= 1 && currentSuggestions.length > 0 && (
            <motion.div 
              className="px-4 pb-2 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-xs text-cyan-400 mb-2">Ask me about:</p>
              <div className="flex flex-wrap gap-2">
                {currentSuggestions.map((question, index) => (
                  <motion.button
                    key={index}
                    onClick={() => handleSuggestionClick(question)}
                    className="text-xs px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/50 hover:border-cyan-400 rounded-full transition-all text-cyan-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {question}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-cyan-500/30 relative z-10">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about the onboarding process..."
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0"
                glow
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Floating Chat Button Component
export function OnboardChatButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full shadow-lg flex items-center justify-center z-40 glow-cyan"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 20 }}
    >
      <MessageCircle className="w-6 h-6 text-black" />
      <motion.div
        className="absolute inset-0 rounded-full bg-cyan-400/50"
        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.button>
  );
}

