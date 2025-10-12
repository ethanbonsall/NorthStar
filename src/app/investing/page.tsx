'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { InvestingProvider, useInvestingContext } from '@/context/InvestingContext';
import { PortfolioBuilder } from '@/components/investing/PortfolioBuilder';
import { InvestDashboard } from '@/components/investing/InvestDashboard';
import { InvestChat } from '@/components/investing/InvestChat';
import { Loading } from '@/components/ui/Loading';
import { Header } from '@/components/layout/Header';
import {
  usePortfolioSummary,
  useCreatePortfolio,
} from '@/hooks/useInvesting';
import { TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PortfolioAllocation } from '@/types/investing';
import { PortfolioOption } from '@/types/investing';
import { PortfolioOptions } from '@/components/investing/PortfolioOptions';

function InvestingPageContent() {
  const {
    currentStep,
    riskAnswers,
    selectedOption,
    customAllocations,
    monthlyContribution,
    chatOpen,
    setRiskAnswers,
    selectOption,
    updateAllocations,
    setMonthlyContribution,
    toggleChat,
    goToStep,
    resetFlow,
  } = useInvestingContext();

  // Check if portfolio exists
  const { data: portfolioSummary, isLoading: portfolioLoading } = usePortfolioSummary();
  
  interface Recommendation {
    riskBand: string;
    monthlyContribution: number;
    recommended: PortfolioOption;
    alternatives: PortfolioOption[];
    explanation: string;
  }
  
  // Get personalized recommendation (includes explanation)
  const [recommendation, setRecommendation] = React.useState<Recommendation | null>(null);
  const [loadingRecommendation, setLoadingRecommendation] = React.useState(false);
  const [recommendationError, setRecommendationError] = React.useState(false);
  const [hasAttemptedLoad, setHasAttemptedLoad] = React.useState(false);
  
  // Mutations
  const createPortfolio = useCreatePortfolio();

  // Load recommendation on mount or from localStorage
  useEffect(() => {
    let isMounted = true;
    
    const loadRecommendation = async () => {
      // Only load once - check if we already have data, are loading, or had an error
      if (portfolioSummary || loadingRecommendation || recommendation || recommendationError || hasAttemptedLoad) return;
      
      // Try to load from localStorage first
      const cachedRecommendation = localStorage.getItem('ns:investRecommendation');
      if (cachedRecommendation) {
        try {
          const data = JSON.parse(cachedRecommendation);
          if (isMounted) {
            setRecommendation(data);
            setMonthlyContribution(data.monthlyContribution);
            setRiskAnswers({
              answers: [],
              riskScore: 0,
              riskBand: data.riskBand,
              computedAt: new Date().toISOString()
            });
            setHasAttemptedLoad(true);
            goToStep('options');
          }
          return;
        } catch (e) {
          console.error('Failed to parse cached recommendation:', e);
        }
      }
      
      if (isMounted) {
        setLoadingRecommendation(true);
      }
      
      try {
        const sessionKey = localStorage.getItem('ns:sessionKey');
        const response = await fetch('/api/invest/recommend', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-ns-session': sessionKey || '',
          },
        });
        
        if (response.ok) {
          const { data } = await response.json();
          
          if (isMounted) {
            setRecommendation(data);
            setMonthlyContribution(data.monthlyContribution);
            
            // Cache the recommendation
            localStorage.setItem('ns:investRecommendation', JSON.stringify(data));
            
            // Set up the options data
            setRiskAnswers({
              answers: [],
              riskScore: 0,
              riskBand: data.riskBand,
              computedAt: new Date().toISOString()
            });
            
            setHasAttemptedLoad(true);
            goToStep('options');
          }
        } else {
          // API returned an error
          console.error('Failed to load recommendation:', response.status);
          if (isMounted) {
            setRecommendationError(true);
            setHasAttemptedLoad(true);
          }
        }
      } catch (error) {
        console.error('Failed to load recommendation:', error);
        if (isMounted) {
          setRecommendationError(true);
          setHasAttemptedLoad(true);
        }
      } finally {
        if (isMounted) {
          setLoadingRecommendation(false);
        }
      }
    };
    
    loadRecommendation();
    
    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redirect to dashboard if portfolio exists
  useEffect(() => {
    if (portfolioSummary && !portfolioLoading && currentStep !== 'dashboard') {
      goToStep('dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portfolioSummary, portfolioLoading]);

  // Handle portfolio option selection
  const handleOptionSelect = (option: import('@/types/investing').PortfolioOption) => {
    selectOption(option);
  };

  // Handle portfolio creation
  const handlePortfolioConfirm = async (allocations: PortfolioAllocation[], contribution: number) => {
    if (!riskAnswers || !selectedOption) return;

    try {
      await createPortfolio.mutateAsync({
        name: selectedOption.name,
        riskBand: riskAnswers.riskBand,
        allocations,
        monthlyContribution: contribution,
      });
      
      // Portfolio summary will auto-refresh and redirect to dashboard
    } catch (error) {
      console.error('Failed to create portfolio:', error);
    }
  };

  // Loading state
  if (portfolioLoading || loadingRecommendation) {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center">
        <div className="text-center">
          <Loading />
          <p className="text-gray-400 mt-4">Analyzing your profile...</p>
        </div>
      </div>
    );
  }

  // Redirect to onboarding if no profile or error loading recommendation
  // Only show error if we've attempted to load and failed, or finished loading with no data
  if (hasAttemptedLoad && (recommendationError || (!recommendation && !portfolioSummary))) {
    return (
      <div className="min-h-screen bg-black grid-background flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <motion.div 
            className="w-20 h-20 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/30 rounded-full flex items-center justify-center mx-auto mb-6 glow-cyan"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <TrendingUp className="w-10 h-10 text-cyan-400" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-4 text-white">Complete Your Profile First</h1>
          <p className="text-xl text-gray-400 mb-8">
            We need to know a bit about you before we can create your investment plan.
          </p>
          <Button size="lg" onClick={() => window.location.href = '/onboard'} glow>
            Go to Onboarding
          </Button>
        </div>
      </div>
    );
  }

  // Render current step
  return (
    <>
      <Header />
      <div className="min-h-screen bg-black grid-background">
        {currentStep === 'options' && recommendation && riskAnswers && (
          <PortfolioOptions
            riskBand={riskAnswers.riskBand}
            options={{
              recommended: recommendation.recommended,
              alternatives: recommendation.alternatives
            }}
            explanation={recommendation.explanation}
            monthlyContribution={recommendation.monthlyContribution}
            onSelect={handleOptionSelect}
          />
        )}

        {currentStep === 'builder' && selectedOption && customAllocations && (
          <PortfolioBuilder
            selectedOption={selectedOption}
            initialContribution={monthlyContribution}
            onConfirm={handlePortfolioConfirm}
            onBack={() => goToStep('options')}
          />
        )}

        {currentStep === 'dashboard' && portfolioSummary && (
          <InvestDashboard
            summary={portfolioSummary}
            onEdit={() => goToStep('builder')}
            onRebalance={() => {
              // TODO: Implement rebalance logic
              console.log('Rebalance clicked');
            }}
            onChatOpen={toggleChat}
          />
        )}
      </div>

      {/* AI Chat - Always available when portfolio exists */}
      {portfolioSummary && (
        <InvestChat isOpen={chatOpen} onClose={toggleChat} />
      )}

      {/* Floating Chat Button */}
      {portfolioSummary && !chatOpen && currentStep === 'dashboard' && (
        <motion.button
          onClick={toggleChat}
          className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black rounded-full shadow-lg flex items-center justify-center transition-colors z-40 glow-cyan"
          aria-label="Open AI Copilot"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <TrendingUp className="w-6 h-6" />
        </motion.button>
      )}
    </>
  );
}

export default function InvestingPage() {
  return (
    <InvestingProvider>
      <InvestingPageContent />
    </InvestingProvider>
  );
}
