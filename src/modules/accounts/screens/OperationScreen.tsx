import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { DetailRows } from '@/common/components/DetailRows';
import { GlassCard } from '@/common/components/Glass';
import { IconTile } from '@/common/components/IconTile';
import { Pill } from '@/common/components/Pill';
import { DetailScreen } from '@/common/components/Screen';
import { Empty, ErrorState, Loading } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { formatBRL } from '@/common/utils/money';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { operationDetails, operationKind } from '../helpers/operation';
import { useAccountStatement } from '../hooks/useAccountStatement';

// Página da operação de conta: valor, quem pagou ou recebeu e tudo o que o banco manda.
// Os dados vêm do extrato do mês já carregado (mesma consulta da tela da conta).
export default function OperationScreen() {
  const params = useLocalSearchParams<{ id: string; account: string; month: string }>();
  const q = useAccountStatement(params.account ?? '', params.month ?? '');
  const { c } = useTheme();
  const { hidden } = useHideValues();
  const looks = useLooks();
  const d = q.data;
  const t = d?.transactions.find((x) => x.id === params.id);

  let body;
  if (!d) {
    body = q.isPending ? (
      <Loading />
    ) : (
      <ErrorState
        title="Não foi possível abrir a operação"
        message={errorMessage(q.error)}
        onRetry={() => void q.refetch()}
      />
    );
  } else if (!t) {
    body = <Empty title="Operação não encontrada" message="Volte ao extrato e atualize." />;
  } else {
    const kind = operationKind(t);
    const rows = operationDetails(t, looks.account(d.account).title, hidden);
    body = (
      <View style={{ gap: space[16] }}>
        <GlassCard highlight style={styles.top}>
          <IconTile
            Icon={t.inflow ? ArrowDownLeft : ArrowUpRight}
            color={t.inflow ? c.green : c.red}
            size={52}
            round
            strokeWidth={2.2}
          />
          <Text variant="headline" style={{ textAlign: 'center', marginTop: space[12] }} selectable>
            {t.payment?.counterparty?.name || t.description}
          </Text>
          <Text
            variant="amount"
            num
            tone={t.inflow ? c.green : undefined}
            style={{ marginTop: space[8] }}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {`${t.inflow ? '+' : '−'} ${formatBRL(Math.abs(t.amount), hidden)}`}
          </Text>
          <View style={{ flexDirection: 'row', gap: space[8], marginTop: space[8] }}>
            <Pill label={t.inflow ? 'Entrada' : 'Saída'} />
            {kind ? <Pill label={kind} /> : null}
          </View>
          {t.payment?.counterparty?.name ? (
            <Text variant="footnote" muted style={{ textAlign: 'center', marginTop: space[8] }} selectable>
              {t.description}
            </Text>
          ) : null}
        </GlassCard>
        <DetailRows rows={rows} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Operação' }} />
      <DetailScreen refreshing={q.isRefetching} onRefresh={() => void q.refetch()}>
        <View style={{ paddingTop: space[12] }}>{body}</View>
      </DetailScreen>
    </>
  );
}

const styles = StyleSheet.create({
  top: {
    marginHorizontal: margin,
    alignItems: 'center',
    paddingHorizontal: space[20],
    paddingTop: space[24],
    paddingBottom: space[20],
  },
});
