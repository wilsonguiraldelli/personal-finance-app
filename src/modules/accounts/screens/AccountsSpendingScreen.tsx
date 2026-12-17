import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowUpRight, ArrowLeftRight } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { BankAvatar } from '@/common/components/BankAvatar';
import { GlassCard } from '@/common/components/Glass';
import { ListRow } from '@/common/components/ListRow';
import { MonthPicker } from '@/common/components/MonthPicker';
import { DetailScreen } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { type Segment, SegmentedControl } from '@/common/components/SegmentedControl';
import { ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { TransactionRow } from '@/common/components/TransactionRow';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { homeAccounts } from '@/common/helpers/display';
import { groupByDay } from '@/common/helpers/days';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { BankAccount, SpendingTransaction } from '@/common/types/api';
import { addMonths, dayHeader, isoMonth, monthLabel, plural } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { notSpendingLabel, spendingView } from '../helpers/spending';
import { useAccounts } from '../hooks/useAccounts';
import { useAccountsSpending } from '../hooks/useAccountsSpending';

type Tab = 'counted' | 'excluded';
// A Pluggy guarda cerca de um ano de histórico.
const HISTORY_MONTHS = 12;

// "Saiu das contas": o que entrou no total do mês e o que ficou de fora (transferências entre
// suas contas, aplicações e fatura de cartão conectado). Só as contas que aparecem no Resumo.
export default function AccountsSpendingScreen() {
  const params = useLocalSearchParams<{ month?: string }>();
  const current = isoMonth(new Date());
  const [month, setMonth] = useState(params.month && params.month <= current ? params.month : current);
  const [tab, setTab] = useState<Tab>('counted');
  const { c } = useTheme();
  const router = useRouter();
  const { hidden } = useHideValues();
  const looks = useLooks();
  const accountsQ = useAccounts();
  const q = useAccountsSpending(month);
  const { refreshing, onRefresh } = useRefresh();
  const oldest = addMonths(current, -(HISTORY_MONTHS - 1));
  const today = new Date();

  const accounts = useMemo(() => {
    const map = new Map<string, BankAccount>();
    if (accountsQ.data) {
      for (const a of homeAccounts(accountsQ.data, looks.account).accounts) map.set(a.id, a);
    }
    return map;
  }, [accountsQ.data, looks.account]);
  const view = q.data ? spendingView(q.data, [...accounts.keys()]) : null;

  if (!view || !accountsQ.data) {
    const error = q.error ?? accountsQ.error;
    return (
      <DetailScreen refreshing={refreshing} onRefresh={onRefresh}>
        {error && !q.isPending ? (
          <ErrorState
            title="Não foi possível carregar os gastos"
            message={errorMessage(error)}
            onRetry={() => void onRefresh()}
          />
        ) : (
          <View style={{ paddingTop: space[16] }}>
            <Loading />
          </View>
        )}
      </DetailScreen>
    );
  }

  const list = tab === 'counted' ? view.counted : view.excluded;
  const days = groupByDay(list);
  const tabs: readonly Segment<Tab>[] = [
    { id: 'counted', label: `Entraram (${view.counted.length})` },
    { id: 'excluded', label: `Ficaram de fora (${view.excluded.length})` },
  ];
  const accountTitle = (id: string) => {
    const a = accounts.get(id);
    return a ? looks.account(a).title : 'Conta';
  };
  const open = (t: SpendingTransaction) =>
    router.push({ pathname: '/operacao/[id]', params: { id: t.id, account: t.accountId, month } });

  return (
    <DetailScreen refreshing={refreshing} onRefresh={onRefresh}>
      {q.isError ? (
        <StaleBanner message="Não foi possível atualizar agora." onRetry={() => void q.refetch()} />
      ) : null}
      <View style={{ alignItems: 'center', paddingTop: space[12], paddingHorizontal: margin }}>
        <Text variant="subheadline" muted>
          Saiu das contas
        </Text>
        <Text variant="largeTitle" num adjustsFontSizeToFit numberOfLines={1}>
          {formatBRL(view.total, hidden)}
        </Text>
        <Text variant="footnote" muted style={{ textAlign: 'center' }}>
          Sem transferências entre suas contas, aplicações e fatura de cartão
        </Text>
      </View>

      <View style={{ alignItems: 'center', paddingVertical: space[16] }}>
        <MonthPicker
          label={monthLabel(month)}
          onPrev={month > oldest ? () => setMonth(addMonths(month, -1)) : undefined}
          onNext={month < current ? () => setMonth(addMonths(month, 1)) : undefined}
        />
      </View>

      <View style={{ opacity: q.isPlaceholderData ? 0.5 : 1 }}>
        {view.byAccount.length > 1 ? (
          <>
            <SectionHeader title="Por conta" />
            <GlassCard style={{ marginHorizontal: margin }}>
              {view.byAccount.map((s, i) => {
                const a = accounts.get(s.id);
                if (!a) return null;
                const look = looks.account(a);
                return (
                  <ListRow
                    key={s.id}
                    leading={
                      <BankAvatar
                        institution={{
                          name: look.title,
                          imageUrl: look.custom ? null : a.institution.imageUrl,
                          color: look.color,
                        }}
                        size={32}
                      />
                    }
                    title={look.title}
                    value={<Text num>{formatBRL(s.spent, hidden)}</Text>}
                    chevron={false}
                    last={i === view.byAccount.length - 1}
                    accessibilityLabel={`${look.title}, saiu ${formatBRL(s.spent, hidden)}`}
                  />
                );
              })}
            </GlassCard>
          </>
        ) : null}

        <View style={{ paddingHorizontal: margin, paddingTop: space[24] }}>
          <SegmentedControl segments={tabs} selected={tab} onChange={setTab} label="Mostrar" />
        </View>

        {days.length === 0 ? (
          <Text
            variant="subheadline"
            muted
            style={{ textAlign: 'center', paddingVertical: space[48], paddingHorizontal: space[32] }}
          >
            {tab === 'counted' ? 'Nenhuma saída neste mês ainda.' : 'Nada ficou de fora neste mês.'}
          </Text>
        ) : (
          days.map((g) => (
            <View key={g.day}>
              <SectionHeader title={dayHeader(g.day, today)} />
              <GlassCard style={{ marginHorizontal: margin }}>
                {g.items.map((t, i) => {
                  const why = notSpendingLabel(t.notSpending);
                  const category = t.category && t.category !== 'Sem categoria' ? t.category : null;
                  return (
                    <TransactionRow
                      key={t.id}
                      round
                      Icon={why ? ArrowLeftRight : ArrowUpRight}
                      color={why ? c.gray : c.red}
                      title={t.description}
                      subtitle={[why ?? category, accountTitle(t.accountId)].filter(Boolean).join(' · ')}
                      amount={`− ${formatBRL(Math.abs(t.amount), hidden)}`}
                      last={i === g.items.length - 1}
                      onPress={() => open(t)}
                    />
                  );
                })}
              </GlassCard>
            </View>
          ))
        )}
        {tab === 'excluded' && view.excluded.length > 0 ? (
          <Text
            variant="footnote"
            muted
            style={{ paddingHorizontal: margin + space[4], paddingTop: space[12] }}
          >
            {plural(view.excluded.length, 'saída ficou', 'saídas ficaram')} de fora do total. Entram aqui a
            transferência marcada pelo banco como sua, a saída com entrada do mesmo valor em outra conta sua
            em até 2 dias, aplicações e resgates, e a fatura de um cartão conectado.
          </Text>
        ) : null}
      </View>
    </DetailScreen>
  );
}
