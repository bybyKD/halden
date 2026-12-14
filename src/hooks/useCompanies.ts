import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {Company, CompanyInput, PageResponse} from '../types/api';

export interface CompanyFilters {
  q?: string;
  page?: number;
  size?: number;
}

export function useCompanies(filters: CompanyFilters = {}) {
  return useQuery({
    queryKey: ['companies', filters],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Company>>('/companies', {
        params: {q: filters.q || undefined, page: filters.page ?? 0, size: filters.size ?? 20},
      });
      return data;
    },
  });
}

export function useCompanyOptions() {
  return useQuery({
    queryKey: ['companies', 'options'],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Company>>('/companies', {params: {size: 500}});
      return data.content;
    },
  });
}

export function useCreateCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CompanyInput) => {
      const {data} = await api.post<Company>('/companies', input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['companies']}),
  });
}

export function useUpdateCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, input}: {id: number; input: CompanyInput}) => {
      const {data} = await api.put<Company>(`/companies/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['companies']}),
  });
}

export function useDeleteCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/companies/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['companies']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}
