import { createContext, type ReactNode, useContext } from 'react';

import { type SyncHandle, useSync } from './useSync';

const SyncContext = createContext<SyncHandle | null>(null);

// Liga a sincronização uma vez para o app todo (ao abrir, ao voltar e quando pedido).
export function SyncProvider({ children }: { children: ReactNode }) {
  const sync = useSync();
  return <SyncContext.Provider value={sync}>{children}</SyncContext.Provider>;
}

export function useSyncStatus(): SyncHandle {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error('useSyncStatus fora do SyncProvider');
  return ctx;
}
