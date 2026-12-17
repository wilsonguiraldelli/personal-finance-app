import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { GlassCard } from '@/common/components/Glass';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { DetailScreen, HeaderTitle } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { SegmentedControl } from '@/common/components/SegmentedControl';
import { Empty, ErrorState, Loading } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { margin, space } from '@/common/theme/tokens';
import { dayHeader, plural } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { CardTxRow } from '../components/CardTxRow';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { categoryTotals, splitByHolder } from '../helpers/additionals';
import { billLabel } from '../helpers/labels';
import { groupByDay } from '../helpers/statement';
import { useCardStatement } from '../hooks/useCardStatement';

// Página "Ver adicionais": uma aba por cartão adicional, com total, categorias e compras.
export default function AdditionalsScreen() {
  const params = useLocalSearchParams<{ id: string; bill?: string }>();
  const q = useCardStatement(params.id ?? '', params.bill ?? '');
  const { refreshing, onRefresh } = useRefresh();
  const { hidden } = useHideValues();
  const [picked, setPicked] = useState('');
  const st = q.data;
  const looks = useLooks();
  const today = new Date();

  let body;
  if (!st) {
    body = q.isPending ? (
      <Loading />
    ) : (
      <ErrorState
        title="Não foi possível abrir os adicionais"
        message={errorMessage(q.error)}
        onRetry={() => void q.refetch()}
      />
    );
  } else {
    const groups = splitByHolder(st.transactions).filter((g) => g.key !== 'mine');
    const g = groups.find((x) => x.key === picked) ?? groups[0];
    if (!g) {
      body = <Empty title="Nenhum adicional nesta fatura" message="Só há compras dos seus cartões." />;
    } else {
      const purchases = g.items.filter((t) => !t.inflow).length;
      const cats = categoryTotals(g.items);
      body = (
        <View>
          {groups.length > 1 ? (
            <View style={{ marginHorizontal: margin, marginBottom: space[16] }}>
              <SegmentedControl
                label="Cartões adicionais"
                segments={groups.map((x) => ({
                  id: x.key,
                  label: x.key === 'other' ? 'Sem final' : `•• ${x.key}`,
                }))}
                selected={g.key}
                onChange={setPicked}
              />
            </View>
          ) : null}

          <GlassCard highlight style={{ marginHorizontal: margin, padding: space[20], alignItems: 'center' }}>
            <Text variant="subheadlineBold" muted>
              {g.title}
            </Text>
            <Text variant="hero" num adjustsFontSizeToFit numberOfLines={1} style={{ marginTop: space[4] }}>
              {formatBRL(g.total, hidden)}
            </Text>
            <Text variant="footnote" muted>
              {plural(purchases, 'compra', 'compras')} · {billLabel(st.bill, today)}
            </Text>
          </GlassCard>

          {cats.length > 0 ? (
            <>
              <SectionHeader title="Por categoria" />
              <CategoryBreakdown categories={cats} caption="deste adicional" hidden={hidden} />
            </>
          ) : null}

          {groupByDay(g.items).map((d) => (
            <View key={d.day}>
              <SectionHeader title={dayHeader(d.day, today)} />
              <GlassCard style={{ marginHorizontal: margin }}>
                {d.items.map((t, i) => (
                  <CardTxRow
                    key={t.id}
                    t={t}
                    cardId={st.card.id}
                    billId={st.bill.id}
                    hidden={hidden}
                    last={i === d.items.length - 1}
                  />
                ))}
              </GlassCard>
            </View>
          ))}
        </View>
      );
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: st
            ? () => <HeaderTitle title="Adicionais" subtitle={looks.card(st.card).title} />
            : 'Adicionais',
        }}
      />
      <DetailScreen refreshing={refreshing} onRefresh={onRefresh}>
        <View style={{ paddingTop: space[12] }}>{body}</View>
      </DetailScreen>
    </>
  );
}
