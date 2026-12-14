import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../lib/api';
import type {Role, User} from '../types/api';

export function useTeam() {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const {data} = await api.get<User[]>('/users');
      return data;
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {fullName: string; email: string; password: string; role: Role}) => {
      const {data} = await api.post<User>('/users', input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['users']}),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({id, role}: {id: number; role: Role}) => {
      const {data} = await api.patch<User>(`/users/${id}/role`, {role});
      return data;
    },
    onSuccess: () => qc.invalidateQueries({queryKey: ['users']}),
  });
}
