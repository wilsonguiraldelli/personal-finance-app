import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { GlassCard } from '@/common/components/Glass';
import { IconTile } from '@/common/components/IconTile';
import { MonthPicker } from '@/common/components/MonthPicker';
import { DetailScreen, HeaderTitle } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { type Segment, SegmentedControl } from '@/common/components/SegmentedControl';
import { ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { TransactionRow } from '@/common/components/TransactionRow';
import { groupByDay } from '@/common/helpers/days';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { AccountStatement } from '@/common/types/api';
import { addMonths, dayHeader, isoMonth, monthLabel } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';
import { EditLookButton } from '@/modules/settings/components/EditLookButton';

import { notSpendingLabel } from '../helpers/spending';
import { subtypeLabel } from '../helpers/groupAccounts';
import { useAccountStatement } from '../hooks/useAccountStatement';

type Filter = 'all' | 'in' | 'out';
const FILTERS: readonly Segment<Filter>[] = [
  { id: 'all', label: 'Tudo' },
  { id: 'in', label: 'Entradas' },
  { id: 'out', label: 'Saídas' },
];
// A Pluggy guarda cerca de um ano de histórico.
const HISTORY_MONTHS = 12;

export default function AccountStatementScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const current = isoMonth(new Date());
  const [month, setMonth] = useState(current);
  const q = useAccountStatement(id, month);
  const { refreshing, onRefresh } = useRefresh();
  const d = q.data;
  const looks = useLooks();
  const oldest = addMonths(current, -(HISTORY_MONTHS - 1));

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: d
            ? () => (
                <HeaderTitle
                  title={looks.account(d.account).title}
                  subtitle={subtypeLabel(d.account.subtype)}
                />
              )
            : 'Extrato',
          headerRight: d
            ? () => <EditLookButton target={{ kind: 'account', account: d.account }} />
            : undefined,
        }}
      />
      <DetailScreen refreshing={refreshing} onRefresh={onRefresh}>
        {!d ? (
          q.isPending ? (
            <View style={{ paddingTop: space[16] }}>
              <Loading />
            </View>
          ) : (
            <ErrorState
              title="Não foi possível abrir o extrato"
              message={errorMessage(q.error)}
              onRetry={() => void q.refetch()}
            />
          )
        ) : (
          <Statement
            d={d}
            month={month}
            loadingMonth={q.isPlaceholderData}
            error={q.isError}
            onRetry={() => void q.refetch()}
            onPrev={month > oldest ? () => setMonth(addMonths(month, -1)) : undefined}
            onNext={month < current ? () => setMonth(addMonths(month, 1)) : undefined}
          />
        )}
      </DetailScreen>
    </>
  );
}

function Statement({
  d,
  month,
  loadingMonth,
  error,
  onRetry,
  onPrev,
  onNext,
}: {
  d: AccountStatement;
  month: string;
  loadingMonth: boolean;
  error: boolean;
  onRetry: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const { c } = useTheme();
  const router = useRouter();
  const { hidden } = useHideValues();
  const [filter, setFilter] = useState<Filter>('all');
  const txs = d.transactions.filter((t) => filter === 'all' || (filter === 'in' ? t.inflow : !t.inflow));
  const days = groupByDay(txs);
  const today = new Date();

  return (
    <View>
      {error ? <StaleBanner message="Não foi possível atualizar o extrato." onRetry={onRetry} /> : null}
      <View style={{ alignItems: 'center', paddingTop: space[12], paddingHorizontal: margin }}>
        <Text variant="subheadline" muted>
          Saldo atual
        </Text>
        <Text variant="largeTitle" num>
          {formatBRL(d.account.balance, hidden)}
        </Text>
      </View>

      <View style={{ alignItems: 'center', paddingVertical: space[16] }}>
        <MonthPicker label={monthLabel(month)} onPrev={onPrev} onNext={onNext} />
      </View>

      <View style={{ opacity: loadingMonth ? 0.5 : 1 }}>
        <View style={{ flexDirection: 'row', gap: space[12], paddingHorizontal: margin }}>
          <Tile Icon={ArrowDownLeft} color={c.green} label="Entradas" value={formatBRL(d.income, hidden)} />
          <Tile Icon={ArrowUpRight} color={c.red} label="Saídas" value={formatBRL(d.expenses, hidden)} />
        </View>

        <View style={{ paddingHorizontal: margin, paddingTop: space[16] }}>
          <SegmentedControl
            segments={FILTERS}
            selected={filter}
            onChange={setFilter}
            label="Filtrar extrato"
          />
        </View>

        {days.length === 0 ? (
          <Text
            variant="subheadline"
            muted
            style={{ textAlign: 'center', paddingVertical: space[48], paddingHorizontal: space[32] }}
          >
            Nenhuma movimentação neste mês ainda.
          </Text>
        ) : (
          days.map((g) => (
            <View key={g.day}>
              <SectionHeader title={dayHeader(g.day, today)} />
              <GlassCard style={{ marginHorizontal: margin }}>
                {g.items.map((t, i) => (
                  <TransactionRow
                    key={t.id}
                    round
                    Icon={t.inflow ? ArrowDownLeft : ArrowUpRight}
                    color={t.inflow ? c.green : c.red}
                    title={t.description}
                    subtitle={
                      notSpendingLabel(t.notSpending) ??
                      (t.category && t.category !== 'Sem categoria'
                        ? t.category
                        : t.inflow
                          ? 'Entrada'
                          : 'Saída')
                    }
                    amount={`${t.inflow ? '+' : '−'} ${formatBRL(Math.abs(t.amount), hidden)}`}
                    amountBold={t.inflow}
                    last={i === g.items.length - 1}
                    onPress={() =>
                      router.push({
                        pathname: '/operacao/[id]',
                        params: { id: t.id, account: d.account.id, month: d.month || month },
                      })
                    }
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

function Tile({
  Icon,
  color,
  label,
  value,
}: {
  Icon: LucideIcon;
  color: string;
  label: string;
  value: string;
}) {
  return (
    <GlassCard style={{ flex: 1, padding: space[16] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[8] }}>
        <IconTile Icon={Icon} color={color} size={22} round strokeWidth={3} />
        <Text variant="footnote" muted>
          {label}
        </Text>
      </View>
      <Text variant="headline" num style={{ marginTop: space[8] }} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
    </GlassCard>
  );
}
