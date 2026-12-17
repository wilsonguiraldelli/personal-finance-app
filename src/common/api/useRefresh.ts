import { useState } from 'react';

import { useSyncStatus } from '@/common/sync/SyncProvider';

// "Puxar para atualizar": busca no servidor (sync) e mostra o indicador até terminar.
// As telas leem do SQLite e se atualizam sozinhas quando a sync grava.
export function useRefresh() {
  const { syncNow } = useSyncStatus();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = () => {
    setRefreshing(true);
    void syncNow()
      .catch(() => undefined)
      .finally(() => setRefreshing(false));
  };
  return { refreshing, onRefresh };
}
