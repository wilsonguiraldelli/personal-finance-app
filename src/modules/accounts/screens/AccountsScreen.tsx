import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { GlassCard } from '@/common/components/Glass';
import { TabScreen } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { Empty, ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { margin } from '@/common/theme/tokens';
import type { AccountsOverview } from '@/common/types/api';
import { plural, timeAgo } from '@/common/utils/dates';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { AccountRow } from '../components/AccountRow';
import { BalanceCard } from '../components/BalanceCard';
import { groupAccounts } from '../helpers/groupAccounts';
import { useAccounts } from '../hooks/useAccounts';

function lastUpdate(o: AccountsOverview): string | null {
  const dates = o.connections.map((c) => c.updatedAt).filter((d): d is string => !!d);
  return dates.sort().at(-1) ?? null;
}

export default function AccountsScreen() {
  const q = useAccounts();
  const { refreshing, onRefresh } = useRefresh();
  const { hidden } = useHideValues();
  const router = useRouter();
  const data = q.data;

  let body: ReactNode;
  if (!data) {
    body = q.isPending ? (
      <Loading />
    ) : (
      <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />
    );
  } else if (data.accounts.length === 0) {
    body = (
      <Empty
        title="Nenhuma conta conectada"
        message="Conecte suas contas na Pluggy e adicione o Item ID em Perfil > Conexão com a Pluggy para ver os saldos aqui."
      />
    );
  } else {
    const banks = new Set(data.accounts.map((a) => a.institution.name)).size;
    const updated = lastUpdate(data);
    const note = `${plural(data.accounts.length, 'conta', 'contas')} em ${plural(banks, 'banco', 'bancos')}${
      updated ? ` · atualizado ${timeAgo(updated, new Date())}` : ''
    }`;
    body = (
      <View>
        {q.isError ? (
          <StaleBanner message="Não foi possível atualizar agora." onRetry={() => void q.refetch()} />
        ) : null}
        <BalanceCard total={data.total} note={note} hidden={hidden} />
        {groupAccounts(data.accounts).map((g) => (
          <View key={g.title}>
            <SectionHeader title={g.title} />
            <GlassCard style={{ marginHorizontal: margin }}>
              {g.items.map((a, i) => (
                <AccountRow
                  key={a.id}
                  account={a}
                  hidden={hidden}
                  last={i === g.items.length - 1}
                  onPress={() => router.push({ pathname: '/conta/[id]', params: { id: a.id } })}
                />
              ))}
            </GlassCard>
          </View>
        ))}
      </View>
    );
  }

  return (
    <TabScreen title="Contas" refreshing={refreshing} onRefresh={onRefresh}>
      {body}
    </TabScreen>
  );
}
