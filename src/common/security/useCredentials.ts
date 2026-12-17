import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { setApiCredentials } from '@/common/api/client';
import { DB_KEY, queryKeys } from '@/common/api/keys';
import { getDatabase } from '@/common/db/db';
import { clearFinanceData } from '@/common/db/syncState';
import type { PluggyCredentials } from '@/common/helpers/credentials';

import { clearCredentials, loadCredentials, saveCredentials } from './credentialsStore';

// Credenciais salvas no Keychain (null = app ainda não configurado).
export function useCredentials() {
  return useQuery({
    queryKey: queryKeys.credentials,
    queryFn: async () => {
      const c = await loadCredentials();
      setApiCredentials(c);
      return c;
    },
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

// Troca as credenciais e recarrega as telas. Salvar só acontece depois da sync completa
// com as credenciais novas ("Testar e salvar"), que já trocou os dados do SQLite.
function useApply() {
  const client = useQueryClient();
  return (c: PluggyCredentials | null) => {
    setApiCredentials(c);
    client.setQueryData(queryKeys.credentials, c);
    void client.invalidateQueries({ queryKey: DB_KEY });
  };
}

export function useSaveCredentials() {
  const apply = useApply();
  return useMutation({
    mutationFn: async (c: PluggyCredentials) => {
      await saveCredentials(c);
      return c;
    },
    onSuccess: apply,
  });
}

export function useClearCredentials() {
  const apply = useApply();
  return useMutation({
    // Sem credenciais, os dados da pessoa anterior saem do aparelho.
    mutationFn: async () => {
      await clearCredentials();
      await clearFinanceData(await getDatabase());
    },
    onSuccess: () => apply(null),
  });
}
