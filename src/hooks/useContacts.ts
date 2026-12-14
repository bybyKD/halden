import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {Contact, ContactInput, ContactStatus, PageResponse} from '../types/api';

export interface ContactFilters {
  q?: string;
  status?: ContactStatus | '';
  companyId?: number | null;
  page?: number;
  size?: number;
}

export function useContacts(filters: ContactFilters = {}) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Contact>>('/contacts', {
        params: {
          q: filters.q || undefined,
          status: filters.status || undefined,
          companyId: filters.companyId || undefined,
          page: filters.page ?? 0,
          size: filters.size ?? 20,
        },
      });
      return data;
    },
  });
}

export function useContactOptions() {
  return useQuery({
    queryKey: ['contacts', 'options'],
    queryFn: async () => {
      const {data} = await api.get<PageResponse<Contact>>('/contacts', {params: {size: 500}});
      return data.content;
    },
  });
}

export function useCreateContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ContactInput) => {
      const {data} = await api.post<Contact>('/contacts', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['contacts']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}

export function useUpdateContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, input}: {id: number; input: ContactInput}) => {
      const {data} = await api.put<Contact>(`/contacts/${id}`, input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['contacts']}),
  });
}

export function useDeleteContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/contacts/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({queryKey: ['contacts']});
      qc.invalidateQueries({queryKey: ['dashboard']});
    },
  });
}
