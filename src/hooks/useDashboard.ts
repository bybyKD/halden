import {useQuery} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {DashboardInsights, DashboardSummary} from '../types/api';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: async () => {
      const {data} = await api.get<DashboardSummary>('/dashboard/summary');
      return data;
    },
  });
}

export function useInsights() {
  return useQuery({
    queryKey: ['dashboard', 'insights'],
    queryFn: async () => {
      const {data} = await api.get<DashboardInsights>('/dashboard/insights');
      return data;
    },
  });
}
