import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Users } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { GlassCard } from '@/common/components/Glass';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { IconTile } from '@/common/components/IconTile';
import { ListRow } from '@/common/components/ListRow';
import { MonthPicker } from '@/common/components/MonthPicker';
import { DetailScreen, HeaderTitle } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { last4 } from '@/common/theme/banks';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { CardStatement } from '@/common/types/api';
import { dayHeader, plural } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import { EditLookButton } from '@/modules/settings/components/EditLookButton';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { BillHeader } from '../components/BillHeader';
import { CardTxRow } from '../components/CardTxRow';
import { CategoryBreakdown } from '../components/CategoryBreakdown';
import { additionalTotals } from '../helpers/additionals';
import { billLabel } from '../helpers/labels';
import { groupByDay } from '../helpers/statement';
import { useCardStatement } from '../hooks/useCardStatement';

export default function CardDetailScreen() {
  const params = useLocalSearchParams<{ id: string; bill?: string }>();
  const id = params.id ?? '';
  const [bill, setBill] = useState(params.bill ?? '');
  const q = useCardStatement(id, bill);
  const { refreshing, onRefresh } = useRefresh();
  const st = q.data;
  const looks = useLooks();

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: st
            ? () => (
                <HeaderTitle
                  title={looks.card(st.card).fullTitle}
                  subtitle={`Final ${last4(st.card.number)}`}
                />
              )
            : 'Fatura',
          headerRight: st ? () => <EditLookButton target={{ kind: 'card', card: st.card }} /> : undefined,
        }}
      />
      <DetailScreen refreshing={refreshing} onRefresh={onRefresh}>
        {!st ? (
          q.isPending ? (
            <View style={{ paddingTop: space[16] }}>
              <Loading />
            </View>
          ) : (
            <ErrorState
              title="Não foi possível abrir a fatura"
              message={errorMessage(q.error)}
              onRetry={() => void q.refetch()}
            />
          )
        ) : (
          <Bill
            st={st}
            loadingBill={q.isPlaceholderData}
            error={q.isError}
            onRetry={() => void q.refetch()}
            onPick={setBill}
          />
        )}
      </DetailScreen>
    </>
  );
}

function Bill({
  st,
  loadingBill,
  error,
  onRetry,
  onPick,
}: {
  st: CardStatement;
  loadingBill: boolean;
  error: boolean;
  onRetry: () => void;
  onPick: (billId: string) => void;
}) {
  const { c } = useTheme();
  const router = useRouter();
  const { hidden } = useHideValues();
  const today = new Date();
  const bills = [...st.card.bills].sort((a, b) => (a.refMonth < b.refMonth ? -1 : 1));
  const idx = bills.findIndex((b) => b.id === st.bill.id);
  const older = idx > 0 ? bills[idx - 1] : undefined;
  const newer = idx >= 0 ? bills[idx + 1] : undefined;
  const filtered = st.card.filterApplies;
  // Com adicionais, esta tela mostra só as suas compras; as deles ficam em "Ver adicionais".
  const visible = filtered ? st.transactions.filter((t) => t.isMine) : st.transactions;
  const extras = filtered ? additionalTotals(st.transactions) : [];
  const extrasTotal = extras.reduce((sum, a) => sum + a.total, 0);

  return (
    <View>
      {error ? <StaleBanner message="Não foi possível atualizar a fatura." onRetry={onRetry} /> : null}
      <View style={{ alignItems: 'center', paddingTop: space[12], paddingBottom: space[16] }}>
        <MonthPicker
          label={billLabel(st.bill, today)}
          prevLabel="Fatura anterior"
          nextLabel="Próxima fatura"
          onPrev={older ? () => onPick(older.id) : undefined}
          onNext={newer ? () => onPick(newer.id) : undefined}
        />
      </View>

      <View style={{ opacity: loadingBill ? 0.5 : 1 }}>
        <BillHeader st={st} hidden={hidden} />

        {extras.length > 0 ? (
          <GlassCard style={{ marginHorizontal: margin, marginTop: space[12] }}>
            <ListRow
              leading={<IconTile Icon={Users} color={c.indigo} size={30} />}
              title="Ver adicionais"
              subtitle={
                <Text variant="footnote" muted>
                  {plural(extras.length, 'cartão', 'cartões')}
                </Text>
              }
              value={
                <Text variant="subheadline" muted num>
                  {formatBRL(extrasTotal, hidden)}
                </Text>
              }
              last
              onPress={() =>
                router.push({ pathname: '/adicionais/[id]', params: { id: st.card.id, bill: st.bill.id } })
              }
            />
          </GlassCard>
        ) : null}

        {st.categories.length > 0 ? (
          <>
            <SectionHeader title={filtered ? 'Meus gastos por categoria' : 'Por categoria'} />
            <CategoryBreakdown
              categories={st.categories}
              caption={filtered ? 'dos meus gastos' : 'da fatura'}
              hidden={hidden}
            />
          </>
        ) : null}

        {visible.length === 0 ? (
          <Text variant="subheadline" muted style={{ textAlign: 'center', padding: space[32] }}>
            Nenhuma compra nesta fatura ainda.
          </Text>
        ) : (
          groupByDay(visible).map((g) => (
            <View key={g.day}>
              <SectionHeader title={dayHeader(g.day, today)} />
              <GlassCard style={{ marginHorizontal: margin }}>
                {g.items.map((t, i) => (
                  <CardTxRow
                    key={t.id}
                    t={t}
                    cardId={st.card.id}
                    billId={st.bill.id}
                    hidden={hidden}
                    last={i === g.items.length - 1}
                    showBadge
                  />
                ))}
              </GlassCard>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
