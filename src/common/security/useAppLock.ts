import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useSaveSetting, useSetting } from '@/common/db/useSetting';

import { lockEnabled, shouldLockOnReturn } from './lock';

// Liga e desliga o bloqueio (Perfil > Segurança), salvo no SQLite.
export function useAppLockSetting(): {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  isLoading: boolean;
} {
  const q = useSetting('app_lock');
  const save = useSaveSetting('app_lock');
  return {
    enabled: lockEnabled(q.data),
    setEnabled: (v) => save.mutate(v ? '1' : '0'),
    isLoading: q.isPending,
  };
}

// O celular tem Face ID, Touch ID ou pelo menos um código configurado?
export async function canLock(): Promise<boolean> {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level !== LocalAuthentication.SecurityLevel.NONE;
}

export type LockState = 'checking' | 'locked' | 'covered' | 'open';

// Estado do bloqueio: começa bloqueado ao abrir; ao sair, cobre a tela (o seletor de apps não
// mostra valores); ao voltar depois de 1 minuto, bloqueia de novo.
export function useAppLock(): { state: LockState; unlock: () => Promise<void>; failed: boolean } {
  const setting = useAppLockSetting();
  const [state, setState] = useState<LockState>('checking');
  const [failed, setFailed] = useState(false);
  const leftAt = useRef<number | null>(null);
  const available = useRef(false);
  const busy = useRef(false);
  // Ligar o bloqueio no Perfil não bloqueia na hora; só na próxima saída.
  const startedOff = useRef<boolean | null>(null);

  useEffect(() => {
    if (setting.isLoading) return;
    if (startedOff.current == null) startedOff.current = !setting.enabled;
    if (!setting.enabled) return;
    let alive = true;
    canLock()
      .then((ok) => {
        available.current = ok;
        const lockNow = ok && !startedOff.current;
        if (alive) setState((s) => (s === 'checking' ? (lockNow ? 'locked' : 'open') : s));
      })
      .catch(() => alive && setState('open'));
    return () => {
      alive = false;
    };
  }, [setting.enabled, setting.isLoading]);

  useEffect(() => {
    if (!setting.enabled) return;
    const sub = AppState.addEventListener('change', (next) => {
      // O próprio pedido de Face ID deixa o app "inactive": não conta como saída.
      if (busy.current || !available.current) return;
      if (next === 'background' || next === 'inactive') {
        if (leftAt.current == null) leftAt.current = Date.now();
        setState((s) => (s === 'open' ? 'covered' : s));
        return;
      }
      if (next === 'active') {
        const lock = shouldLockOnReturn(leftAt.current, Date.now());
        leftAt.current = null;
        setState((s) => (s === 'covered' ? (lock ? 'locked' : 'open') : s));
      }
    });
    return () => sub.remove();
  }, [setting.enabled]);

  const unlock = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setFailed(false);
    try {
      const r = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Desbloquear o Financeiro',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar código',
      });
      if (r.success) setState('open');
      else setFailed(r.error !== 'user_cancel' && r.error !== 'system_cancel' && r.error !== 'app_cancel');
    } catch {
      setFailed(true);
    } finally {
      busy.current = false;
    }
  }, []);

  // Desligado no Perfil: o app fica sempre aberto.
  const off = !setting.isLoading && !setting.enabled;
  return { state: off ? 'open' : state, unlock, failed };
}
