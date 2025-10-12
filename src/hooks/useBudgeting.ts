'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BudgetState, UpcomingEvent, AIOptimizationRequest, BudgetChange } from '@/types';

// Helper to get session key
function getSessionKey(): string {
  if (typeof window === 'undefined') return '';
  let sessionKey = localStorage.getItem('ns:sessionKey');
  if (!sessionKey) {
    sessionKey = `ns:session:${crypto.randomUUID()}`;
    localStorage.setItem('ns:sessionKey', sessionKey);
  }
  return sessionKey;
}

// Fetch budget data
export function useBudgetData(period?: string) {
  return useQuery({
    queryKey: ['budgeting', 'data', period],
    queryFn: async () => {
      const sessionKey = getSessionKey();
      const url = period ? `/api/budgeting/data?period=${period}` : '/api/budgeting/data';
      const res = await fetch(url, {
        headers: { 'x-ns-session': sessionKey },
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch budget data');
      }
      
      const json = await res.json();
      return json.data as BudgetState;
    },
    staleTime: 0, // Always consider data stale so it refetches on invalidation
    refetchOnWindowFocus: false,
  });
}

// Update income
export function useUpdateIncome() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (income: number) => {
      const sessionKey = getSessionKey();
      const res = await fetch('/api/budgeting/income', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey,
        },
        body: JSON.stringify({ monthlyIncome: income }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to update income');
      }
      
      return res.json();
    },
    onSuccess: () => {
      // Invalidate and refetch budget data immediately
      queryClient.invalidateQueries({ 
        queryKey: ['budgeting', 'data'],
        refetchType: 'active'
      });
    },
  });
}

// Update category budget
export function useUpdateCategoryBudget() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ categoryId, amount }: { categoryId: string; amount: number }) => {
      const sessionKey = getSessionKey();
      const res = await fetch(`/api/budgeting/category/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey,
        },
        body: JSON.stringify({ budgetedAmount: amount }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to update category');
      }
      
      return res.json();
    },
    onSuccess: () => {
      // Invalidate and refetch budget data immediately
      queryClient.invalidateQueries({ 
        queryKey: ['budgeting', 'data'],
        refetchType: 'active'
      });
    },
  });
}

// Fetch upcoming events
export function useUpcomingEvents() {
  return useQuery({
    queryKey: ['budgeting', 'upcoming-events'],
    queryFn: async () => {
      const sessionKey = getSessionKey();
      const res = await fetch('/api/budgeting/upcoming-events', {
        headers: { 'x-ns-session': sessionKey },
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch upcoming events');
      }
      
      const json = await res.json();
      return json.data.events as UpcomingEvent[];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Optimize budget with AI
export function useOptimizeBudget() {
  return useMutation({
    mutationFn: async (request: Omit<AIOptimizationRequest, 'currentBudget'>) => {
      const sessionKey = getSessionKey();
      
      // Add timestamp to ensure fresh request (no caching)
      const requestWithTimestamp = {
        ...request,
        timestamp: Date.now(),
      };
      
      const res = await fetch('/api/budgeting/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey,
          'Cache-Control': 'no-cache',
        },
        body: JSON.stringify(requestWithTimestamp),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error?.message || 'Failed to optimize budget');
      }
      
      return res.json();
    },
  });
}

// Apply optimized budget
export function useApplyOptimization() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (changes: BudgetChange[]) => {
      const sessionKey = getSessionKey();
      const res = await fetch('/api/budgeting/optimize', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-ns-session': sessionKey,
        },
        body: JSON.stringify({ changes }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to apply optimization');
      }
      
      return res.json();
    },
    onSuccess: () => {
      // Invalidate and refetch budget data immediately
      queryClient.invalidateQueries({ 
        queryKey: ['budgeting', 'data'],
        refetchType: 'active'
      });
    },
  });
}

// Fetch transactions for a specific category
export function useCategoryTransactions(categoryId: string, period?: string) {
  return useQuery({
    queryKey: ['budgeting', 'transactions', categoryId, period],
    queryFn: async () => {
      const sessionKey = getSessionKey();
      const url = period 
        ? `/api/budgeting/transactions/${categoryId}?period=${period}`
        : `/api/budgeting/transactions/${categoryId}`;
      
      const res = await fetch(url, {
        headers: { 'x-ns-session': sessionKey },
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch transactions');
      }
      
      const json = await res.json();
      return json.data;
    },
    enabled: !!categoryId, // Only run if categoryId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Fetch AI-generated budget summary
export function useBudgetSummary() {
  return useQuery({
    queryKey: ['budgeting', 'summary'],
    queryFn: async () => {
      const sessionKey = getSessionKey();
      const res = await fetch('/api/budgeting/summary', {
        headers: { 'x-ns-session': sessionKey },
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch budget summary');
      }
      
      const json = await res.json();
      return json.data;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
  });
}

