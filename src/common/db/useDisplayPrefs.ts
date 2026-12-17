import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { queryKeys } from '@/common/api/keys';
import {
  accountLook,
  cardLook,
  cleanPref,
  type DisplayKind,
  type DisplayPref,
  type Look,
} from '@/common/helpers/display';
import type { BankAccount, Card } from '@/common/types/api';

import { deleteDisplayPref, listDisplayPrefs, saveDisplayPref } from './displayPrefs';

const EMPTY: readonly DisplayPref[] = [];

// Nome e cor personalizados de cartões e contas. card()/account() já devolvem o visual final.
export function useLooks(): {
  card: (c: Card) => Look;
  account: (a: BankAccount) => Look;
  pref: (id: string) => DisplayPref | undefined;
} {
  const { data } = useQuery({
    queryKey: queryKeys.displayPrefs,
    queryFn: listDisplayPrefs,
    staleTime: Infinity,
  });
  const byId = useMemo(() => new Map((data ?? EMPTY).map((p) => [p.id, p])), [data]);
  const card = useCallback((c: Card) => cardLook(c, byId.get(c.id)), [byId]);
  const account = useCallback((a: BankAccount) => accountLook(a, byId.get(a.id)), [byId]);
  const pref = useCallback((id: string) => byId.get(id), [byId]);
  return { card, account, pref };
}

// Salva a personalização inteira (sem nome, cor nem ocultar, volta ao padrão do banco).
export function useSaveLook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: DisplayPref) => {
      const p = cleanPref(input);
      if (p) await saveDisplayPref(p);
      else await deleteDisplayPref(input.id);
    },
    onMutate: (input) => {
      // Atualiza na hora (a chave do Resumo responde sem esperar o SQLite).
      const prev = client.getQueryData<DisplayPref[]>(queryKeys.displayPrefs) ?? [];
      const p = cleanPref(input);
      client.setQueryData(queryKeys.displayPrefs, [
        ...prev.filter((x) => x.id !== input.id),
        ...(p ? [p] : []),
      ]);
    },
    onSettled: () => client.invalidateQueries({ queryKey: queryKeys.displayPrefs }),
  });
}

// Liga ou desliga "Exibir no Resumo", mantendo o nome e a cor.
export function useSetOnHome(): (id: string, kind: DisplayKind, onHome: boolean) => void {
  const { pref } = useLooks();
  const save = useSaveLook();
  return (id, kind, onHome) => {
    const cur = pref(id);
    save.mutate({ id, kind, name: cur?.name ?? null, color: cur?.color ?? null, hidden: !onHome });
  };
}
