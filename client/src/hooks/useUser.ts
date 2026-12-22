import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../main';
import userService from '../services/UserService';
import type { UserData } from '../types/user.types';

export function useUser(id: string) {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => userService.getUser(id),
    enabled: !!id,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: (userData: UserData) => userService.updateUser(userData),

    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['user', updatedUser.id], updatedUser);
    },
  });
}
