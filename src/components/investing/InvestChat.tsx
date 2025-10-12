'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ChatMessage } from '@/types/investing';
import { Send, X, Bot, User, Sparkles } from 'lucide-react';
import { useSendChatMessage, usePortfolioSummary } from '@/hooks/useInvesting';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

interface InvestChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InvestChat({ isOpen, onClose }: InvestChatProps) {
  const { data: portfolioSummary } = usePortfolioSummary();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [threadId, setThreadId] = useState<string | undefined>();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sendMessage = useSendChatMessage(threadId);

  // Initialize welcome message based on portfolio context
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: portfolioSummary 
          ? `👋 Hi! I'm your investment copilot powered by Gemini AI. I can see you have a ${portfolioSummary.portfolio.name} portfolio with ${portfolioSummary.holdings.length} holdings. I'm here to help you understand your investments and explore different strategies. What would you like to know?`
          : '👋 Hi! I\'m your investment copilot powered by Gemini AI. I\'m here to help you explore portfolio options and understand investment strategies. What would you like to know?',
        timestamp: new Date().toISOString(),
        suggestions: generateInitialSuggestions(portfolioSummary),
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, portfolioSummary, messages.length]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sendMessage.isPending) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const response = await sendMessage.mutateAsync(input);
      
      if (!threadId) {
        // First message, save thread ID (would come from API response)
        setThreadId('thread-' + Date.now());
      }
      
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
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

  // Generate dynamic suggestions based on portfolio
  function generateInitialSuggestions(portfolioSummary: any): string[] {
    if (portfolioSummary?.portfolio) {
      return [
        `Why did you recommend ${portfolioSummary.portfolio.name}?`,
        'How should I rebalance my portfolio?',
        'What if I want to change my risk level?',
        'Explain my expected returns',
      ];
    }
    return [
      'What risk level is right for me?',
      'What\'s the difference between Conservative and Aggressive?',
      'How much should I invest monthly?',
      'Why do you recommend bonds?',
    ];
  }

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
          className="bg-[#0a0a0a] border border-gray-800 rounded-xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col relative overflow-hidden"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 pointer-events-none" />
          
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-800 relative z-10">
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center glow-cyan"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <Bot className="w-6 h-6 text-cyan-400" />
              </motion.div>
              <div>
                <h2 className="font-semibold text-white flex items-center gap-2">
                  Investment Copilot
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </h2>
                <p className="text-xs text-cyan-400">Powered by Gemini AI</p>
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
                    : 'bg-gray-800 border border-gray-700'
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
                        : 'bg-gray-800 border border-gray-700 text-gray-200'
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="text-sm markdown-content">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        components={{
                          p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                          ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                          li: ({ children }) => <li className="ml-2">{children}</li>,
                          strong: ({ children }) => <strong className="font-bold text-cyan-300">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                          code: ({ className, children, ...props }) => {
                            const match = /language-(\w+)/.exec(className || '');
                            return match ? (
                              <code className={className} {...props}>{children}</code>
                            ) : (
                              <code className="bg-gray-900 px-1.5 py-0.5 rounded text-cyan-300 text-xs font-mono" {...props}>{children}</code>
                            );
                          },
                          pre: ({ children }) => <pre className="bg-gray-900 p-2 rounded mb-2 overflow-x-auto text-xs">{children}</pre>,
                          h1: ({ children }) => <h1 className="text-lg font-bold mb-2 text-cyan-300">{children}</h1>,
                          h2: ({ children }) => <h2 className="text-base font-bold mb-2 text-cyan-300">{children}</h2>,
                          h3: ({ children }) => <h3 className="text-sm font-bold mb-1 text-cyan-300">{children}</h3>,
                          blockquote: ({ children }) => <blockquote className="border-l-2 border-cyan-500 pl-3 italic mb-2">{children}</blockquote>,
                          table: ({ children }) => <table className="border-collapse border border-gray-700 mb-2 text-xs">{children}</table>,
                          thead: ({ children }) => <thead className="bg-gray-900">{children}</thead>,
                          tbody: ({ children }) => <tbody>{children}</tbody>,
                          tr: ({ children }) => <tr className="border-b border-gray-700">{children}</tr>,
                          th: ({ children }) => <th className="border border-gray-700 px-2 py-1 text-left font-semibold">{children}</th>,
                          td: ({ children }) => <td className="border border-gray-700 px-2 py-1">{children}</td>,
                          a: ({ children, href }) => <a href={href} className="text-cyan-400 hover:underline" target="_blank" rel="noopener noreferrer">{children}</a>,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  </motion.div>
                  
                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-3 space-y-1">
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
            
            {sendMessage.isPending && (
              <motion.div 
                className="flex gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="w-8 h-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-3">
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
          {messages.length <= 1 && messages[0]?.suggestions && (
            <motion.div 
              className="px-4 pb-2 relative z-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <p className="text-xs text-cyan-400 mb-2">Ask me about:</p>
              <div className="flex flex-wrap gap-2">
                {messages[0].suggestions.map((question, index) => (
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
          <div className="p-4 border-t border-gray-800 relative z-10">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question..."
                className="flex-1"
                disabled={sendMessage.isPending}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || sendMessage.isPending}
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
