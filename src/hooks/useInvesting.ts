// Investment hooks using React Query

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { investApi } from '@/lib/api/invest';
import {
  RiskAnswer,
  CreatePortfolioRequest,
  SimulationInput
} from '@/types/investing';

export const investQueryKeys = {
  summary: ['invest', 'summary'] as const,
  options: (riskBand: string) => ['invest', 'options', riskBand] as const,
  chat: (threadId: string) => ['invest', 'chat', threadId] as const,
};

/**
 * Get portfolio summary
 */
export function usePortfolioSummary() {
  return useQuery({
    queryKey: investQueryKeys.summary,
    queryFn: () => investApi.getSummary(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 2,
  });
}

/**
 * Submit risk questionnaire
 */
export function useSubmitRiskAnswers() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (answers: RiskAnswer[]) => investApi.submitRiskAnswers(answers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invest'] });
    },
  });
}

/**
 * Get portfolio options
 */
export function usePortfolioOptions(riskBand: string, contribution: number) {
  return useQuery({
    queryKey: investQueryKeys.options(riskBand),
    queryFn: () => investApi.getOptions(riskBand, contribution),
    enabled: !!riskBand && contribution > 0,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Create portfolio
 */
export function useCreatePortfolio() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePortfolioRequest) => investApi.createPortfolio(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: investQueryKeys.summary });
    },
  });
}

/**
 * Send chat message
 */
export function useSendChatMessage(threadId?: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (message: string) => investApi.sendChatMessage(message, threadId),
    onMutate: async (message: string) => {
      // Optimistic update
      const queryKey = threadId ? investQueryKeys.chat(threadId) : undefined;
      if (queryKey) {
        await queryClient.cancelQueries({ queryKey });
        
        const previous = queryClient.getQueryData(queryKey);
        
        queryClient.setQueryData(queryKey, (old: unknown) => [
          ...(Array.isArray(old) ? old : []),
          {
            id: 'temp-' + Date.now(),
            role: 'user',
            content: message,
            timestamp: new Date().toISOString(),
          },
        ]);
        
        return { previous };
      }
    },
    onError: (_err: Error, _message: string, context: unknown) => {
      const ctx = context as { previous?: unknown } | undefined;
      if (ctx?.previous) {
        const queryKey = threadId ? investQueryKeys.chat(threadId) : undefined;
        if (queryKey) {
          queryClient.setQueryData(queryKey, ctx.previous);
        }
      }
    },
  });
}

/**
 * Simulate portfolio changes
 */
export function useSimulatePortfolio() {
  return useMutation({
    mutationFn: (input: SimulationInput) => investApi.simulate(input),
  });
}

