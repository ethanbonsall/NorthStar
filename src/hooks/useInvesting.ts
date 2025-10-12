// Investment hooks using React Query

'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { investApi } from '@/lib/api/invest';
import {
  RiskAnswer,
  CreatePortfolioRequest,
  SimulationInput
} from '@/types/investing';

export const investQueryKeys = {
  summary: ['invest', 'summary'] as const,
  aiSummary: ['invest', 'ai-summary'] as const,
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
    staleTime: 0, // Always refetch when invalidated
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      // Don't retry if portfolio doesn't exist (404)
      if (error?.message?.includes('404')) return false;
      return failureCount < 2;
    },
  });
}

/**
 * Get AI-generated investment insights
 */
export function useInvestmentSummary() {
  return useQuery({
    queryKey: investQueryKeys.aiSummary,
    queryFn: async () => {
      const sessionKey = typeof window !== 'undefined' 
        ? localStorage.getItem('ns:sessionKey') 
        : '';
      
      const res = await fetch('/api/invest/ai-insights', {
        headers: { 'x-ns-session': sessionKey || '' },
      });
      
      if (res.status === 404) {
        return null; // No portfolio exists yet
      }
      
      if (!res.ok) {
        throw new Error('Failed to fetch investment insights');
      }
      
      const json = await res.json();
      return json.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    retry: false, // Don't retry if portfolio doesn't exist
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
      // Invalidate both portfolio summary and AI insights
      queryClient.invalidateQueries({ queryKey: investQueryKeys.summary });
      queryClient.invalidateQueries({ queryKey: investQueryKeys.aiSummary });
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

/**
 * Update portfolio allocations
 */
export function useUpdatePortfolioAllocations() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (allocations: any[]) => investApi.updatePortfolioAllocations(allocations),
    onSuccess: () => {
      // Invalidate both portfolio summary and AI insights to refresh all data
      queryClient.invalidateQueries({ queryKey: investQueryKeys.summary });
      queryClient.invalidateQueries({ queryKey: investQueryKeys.aiSummary });
    },
  });
}

