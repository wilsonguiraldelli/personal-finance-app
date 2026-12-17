import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowDownLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { DetailRows } from '@/common/components/DetailRows';
import { GlassCard } from '@/common/components/Glass';
import { IconTile } from '@/common/components/IconTile';
import { Pill } from '@/common/components/Pill';
import { DetailScreen } from '@/common/components/Screen';
import { Empty, ErrorState, Loading } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { categoryLook } from '@/common/theme/categories';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { formatBRL } from '@/common/utils/money';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { purchaseDetails } from '../helpers/purchase';
import { additionalBadge } from '../helpers/statement';
import { useCardStatement } from '../hooks/useCardStatement';

// Página da compra: nome completo, valor e tudo o que a Pluggy manda sobre ela.
// Os dados vêm da fatura já carregada (mesma consulta da tela do cartão).
export default function PurchaseScreen() {
  const params = useLocalSearchParams<{ id: string; card: string; bill?: string }>();
  const q = useCardStatement(params.card ?? '', params.bill ?? '');
  const { c } = useTheme();
  const { hidden } = useHideValues();
  const st = q.data;
  const t = st?.transactions.find((x) => x.id === params.id);

  let body;
  if (!st) {
    body = q.isPending ? (
      <Loading />
    ) : (
      <ErrorState
        title="Não foi possível abrir a compra"
        message={errorMessage(q.error)}
        onRetry={() => void q.refetch()}
      />
    );
  } else if (!t) {
    body = <Empty title="Compra não encontrada" message="Ela pode ter mudado de fatura. Volte e atualize." />;
  } else {
    const look = t.inflow ? { Icon: ArrowDownLeft, color: c.green } : categoryLook(t.category);
    const badge = additionalBadge(t);
    const rows = purchaseDetails(t, st.card, hidden);
    body = (
      <View style={{ gap: space[16] }}>
        <GlassCard highlight style={styles.top}>
          <IconTile Icon={look.Icon} color={look.color} size={52} round strokeWidth={2.2} />
          <Text variant="headline" style={{ textAlign: 'center', marginTop: space[12] }} selectable>
            {t.description}
          </Text>
          <Text
            variant="amount"
            num
            tone={t.inflow ? c.green : undefined}
            style={{ marginTop: space[8] }}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {`${t.inflow ? '− ' : ''}${formatBRL(Math.abs(t.amount), hidden)}`}
          </Text>
          {badge ? (
            <View style={{ marginTop: space[8] }}>
              <Pill label={badge} />
            </View>
          ) : null}
          {!t.isMine ? (
            <Text variant="footnote" muted style={{ textAlign: 'center', marginTop: space[8] }}>
              Compra de cartão adicional: não entra nos seus gastos.
            </Text>
          ) : null}
        </GlassCard>

        <DetailRows rows={rows} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Compra' }} />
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
