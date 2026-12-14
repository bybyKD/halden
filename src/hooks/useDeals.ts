import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {Deal, DealInput, DealStage, PageResponse} from '../types/api';

export interface DealFilters {
  q?: string;
  stage?: DealStage | '';
  ownerId?: number | null;
  page?: number;
  size?: number;
}

export function useDeals(filters: DealFilters = {}) {
  return useQuery({
    queryKey: ['deals', filters],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Deal>>('/deals', {
        params: {
          q: filters.q || undefined,
          stage: filters.stage || undefined,
          ownerId: filters.ownerId || undefined,
          page: filters.page ?? 0,
          size: filters.size ?? 500,
        },
      });
      return data;
    },
  });
}

export function useCreateDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: DealInput) => {
      const {data} = await api.post<Deal>('/deals', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['deals']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useUpdateDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, input}: {id: number; input: DealInput}) => {
      const {data} = await api.put<Deal>(`/deals/${id}`, input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['deals']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useMoveDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, stage}: {id: number; stage: DealStage}) => {
      const {data} = await api.patch<Deal>(`/deals/${id}/stage`, {stage});
      return data;
    },
    onMutate: async ({id, stage}) => {
      await qc.cancelQueries({queryKey: ['deals']});
      qc.setQueriesData<PageResponse<Deal>>({queryKey: ['deals']}, (old) => {
        if (!old) return old;
        return {...old, content: old.content.map((deal) => (deal.id === id ? {...deal, stage} : deal))};
      });
    },
    onSettled: () => {
      qc.invalidateQueries({queryKey: ['deals']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useDeleteDeal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/deals/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['deals']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}
