'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { RiskAnswers, PortfolioOption, PortfolioAllocation } from '@/types/investing';

type InvestingStep = 'questionnaire' | 'options' | 'builder' | 'dashboard';

interface InvestingState {
  currentStep: InvestingStep;
  riskAnswers: RiskAnswers | null;
  selectedOption: PortfolioOption | null;
  customAllocations: PortfolioAllocation[] | null;
  monthlyContribution: number;
  chatOpen: boolean;
  chatThreadId: string | null;
}

interface InvestingContextValue extends InvestingState {
  setRiskAnswers: (answers: RiskAnswers) => void;
  selectOption: (option: PortfolioOption) => void;
  updateAllocations: (allocations: PortfolioAllocation[]) => void;
  setMonthlyContribution: (amount: number) => void;
  toggleChat: () => void;
  resetFlow: () => void;
  goToStep: (step: InvestingStep) => void;
}

const InvestingContext = createContext<InvestingContextValue | undefined>(undefined);

const DEFAULT_STATE: InvestingState = {
  currentStep: 'questionnaire',
  riskAnswers: null,
  selectedOption: null,
  customAllocations: null,
  monthlyContribution: 1000,
  chatOpen: false,
  chatThreadId: null,
};

export function InvestingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InvestingState>(DEFAULT_STATE);
  
  const setRiskAnswers = (answers: RiskAnswers) => {
    setState(prev => ({
      ...prev,
      riskAnswers: answers,
      currentStep: 'options',
    }));
  };
  
  const selectOption = (option: PortfolioOption) => {
    setState(prev => ({
      ...prev,
      selectedOption: option,
      customAllocations: option.allocations,
      currentStep: 'builder',
    }));
  };
  
  const updateAllocations = (allocations: PortfolioAllocation[]) => {
    setState(prev => ({
      ...prev,
      customAllocations: allocations,
    }));
  };
  
  const setMonthlyContribution = (amount: number) => {
    setState(prev => ({
      ...prev,
      monthlyContribution: amount,
    }));
  };
  
  const toggleChat = () => {
    setState(prev => ({
      ...prev,
      chatOpen: !prev.chatOpen,
    }));
  };
  
  const resetFlow = () => {
    setState(DEFAULT_STATE);
  };
  
  const goToStep = React.useCallback((step: InvestingStep) => {
    setState(prev => ({
      ...prev,
      currentStep: step,
    }));
  }, []);
  
  return (
    <InvestingContext.Provider
      value={{
        ...state,
        setRiskAnswers,
        selectOption,
        updateAllocations,
        setMonthlyContribution,
        toggleChat,
        resetFlow,
        goToStep,
      }}
    >
      {children}
    </InvestingContext.Provider>
  );
}

export function useInvestingContext() {
  const context = useContext(InvestingContext);
  if (context === undefined) {
    throw new Error('useInvestingContext must be used within InvestingProvider');
  }
  return context;
}

