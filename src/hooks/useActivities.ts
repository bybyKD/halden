import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {Activity, ActivityInput, PageResponse} from '../types/api';

export interface ActivityFilters {
  completed?: boolean | null;
  due?: 'today' | 'overdue' | '';
  page?: number;
  size?: number;
}

export function useActivities(filters: ActivityFilters = {}) {
  return useQuery({
    queryKey: ['activities', filters],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Activity>>('/activities', {
        params: {
          completed: filters.completed ?? undefined,
          due: filters.due || undefined,
          page: filters.page ?? 0,
          size: filters.size ?? 100,
        },
      });
      return data;
    },
  });
}

export function useCreateActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ActivityInput) => {
      const {data} = await api.post<Activity>('/activities', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['activities']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useUpdateActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, input}: {id: number; input: ActivityInput}) => {
      const {data} = await api.put<Activity>(`/activities/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['activities']}),
  });
}

export function useToggleActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, completed}: {id: number; completed: boolean}) => {
      const {data} = await api.patch<Activity>(`/activities/${id}/complete`, {completed});
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['activities']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useDeleteActivity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/activities/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['activities']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}
