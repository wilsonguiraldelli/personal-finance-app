import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/common/api/keys';

import { deleteSetting, getSetting, setSetting, type SettingKey } from './settings';

// Valor de uma configuração salva no SQLite (null = não definida).
export function useSetting(key: SettingKey) {
  return useQuery({
    queryKey: queryKeys.settings(key),
    queryFn: () => getSetting(key),
    staleTime: Infinity,
  });
}

// Salva (ou apaga, com null) e atualiza quem lê a configuração.
export function useSaveSetting(key: SettingKey) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (value: string | null) => (value == null ? deleteSetting(key) : setSetting(key, value)),
    onMutate: (value) => {
      client.setQueryData(queryKeys.settings(key), value);
    },
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.settings(key) }),
  });
}
