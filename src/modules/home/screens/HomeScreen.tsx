import { useRouter } from 'expo-router';
import { Eye, EyeOff, RefreshCw } from 'lucide-react-native';
import { type ReactNode, useState, useMemo } from 'react';
import { ActivityIndicator, LayoutAnimation, Linking, Pressable, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { USER_NAME } from '@/common/api/config';
import { useRefresh } from '@/common/api/useRefresh';
import { MonthPicker } from '@/common/components/MonthPicker';
import { TabScreen } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { Empty, ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { initial } from '@/common/theme/banks';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { Card } from '@/common/types/api';
import { isoMonth, monthLabel, monthName, plural } from '@/common/utils/dates';
import { useAccounts } from '@/modules/accounts/hooks/useAccounts';
import { availableMonths, defaultMonth, monthBills, monthTotals } from '@/modules/cards/helpers/bills';
import type { PurchaseMode } from '@/modules/cards/helpers/statement';
import { useCards } from '@/modules/cards/hooks/useCards';
import { SpendingLimitCard } from '@/modules/settings/components/SpendingLimitCard';
import { SpendingLimitSheet } from '@/modules/settings/components/SpendingLimitSheet';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { homeAccounts, visibleOnHome } from '@/common/helpers/display';
import { oldestSync, syncLabel, syncStatusLabel } from '@/common/helpers/sync';
import { useSyncStatus } from '@/common/sync/SyncProvider';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';
import { useLimitSpent } from '@/modules/settings/hooks/useLimitSpent';
import type { LimitKind } from '@/modules/settings/helpers/limit';
import { useSpendingLimit } from '@/modules/settings/hooks/useSpendingLimit';

import { BalanceTile } from '../components/BalanceTile';
import { HeroCard } from '../components/HeroCard';
import { MiniCardsRow } from '../components/MiniCardsRow';
import { RecentPurchases } from '../components/RecentPurchases';
import { useMonthSpending } from '../hooks/useMonthSpending';
import { greeting, heroFor, limitDaysLeft, purchasesTitle, type Selection } from '../helpers/hero';

const NO_CARDS: readonly Card[] = [];
// Os bancos vêm pelo MeuPluggy, que sincroniza sozinho uma vez por dia.
const MEU_PLUGGY_URL = 'https://meu.pluggy.ai';

export default function HomeScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const cardsQ = useCards();
  const accountsQ = useAccounts();
  const { hidden, toggle: toggleHidden } = useHideValues();
  const looks = useLooks();
  const sync = useSyncStatus();
  const syncing = sync.status === 'syncing';
  const syncFailed = sync.status === 'error';
  const cardsLimit = useSpendingLimit('cards');
  const accountsLimit = useSpendingLimit('accounts');
  const [picked, setPicked] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection>('all');
  const [mode, setMode] = useState<PurchaseMode>('recent');
  const [editing, setEditing] = useState<LimitKind | null>(null);

  // O Resumo mostra só os cartões e contas marcados para aparecer nele.
  const allCards = cardsQ.data ?? NO_CARDS;
  const cards = useMemo(() => visibleOnHome(allCards, looks.card), [allCards, looks.card]);
  const today = new Date();
  const months = availableMonths(cards);
  const month = picked && months.includes(picked) ? picked : defaultMonth(months, today);
  const homeAccts = useMemo(
    () => (accountsQ.data ? homeAccounts(accountsQ.data, looks.account) : undefined),
    [accountsQ.data, looks.account],
  );
  // Um cartão escolhido no topo filtra a lista; com "todos", entram também as saídas das contas.
  const sel: Selection =
    selection !== 'all' && monthBills(cards, month).some((r) => r.card.id === selection) ? selection : 'all';
  const purchases = useMonthSpending(
    month,
    mode,
    sel === 'all' ? cards : cards.filter((card) => card.id === sel),
    sel === 'all' ? (homeAccts?.accounts ?? []) : [],
  );
  // O limite do mês soma meus gastos nos cartões com o que saiu das contas.
  const spent = useLimitSpent(month);
  const currentSpent = useLimitSpent(isoMonth(today));
  const { refreshing, onRefresh } = useRefresh();

  const syncedAt = accountsQ.data ? oldestSync(accountsQ.data.connections) : null;
  const header = (
    <View>
      <View style={styles.greeting}>
        {USER_NAME ? (
          <View style={[styles.avatar, { backgroundColor: c.accent }]} accessibilityElementsHidden>
            <Text variant="headline" tone={c.onAccent}>
              {initial(USER_NAME)}
            </Text>
          </View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>
          {USER_NAME ? (
            <>
              <Text variant="subheadline" muted>
                {greeting(today)},
              </Text>
              <Text variant="title2" numberOfLines={1} accessibilityRole="header">
                {USER_NAME}
              </Text>
            </>
          ) : (
            <Text variant="title2" accessibilityRole="header">
              {greeting(today)}
            </Text>
          )}
        </View>
        <Pressable
          onPress={() => void sync.syncNow().catch(() => undefined)}
          disabled={syncing}
          accessibilityRole="button"
          accessibilityLabel="Atualizar agora"
          accessibilityState={{ busy: syncing }}
          hitSlop={8}
          style={({ pressed }) => [styles.eye, { backgroundColor: c.fill3, opacity: pressed ? 0.6 : 1 }]}
        >
          {syncing ? (
            <ActivityIndicator color={c.label} />
          ) : (
            <RefreshCw size={20} color={c.label} strokeWidth={2.2} />
          )}
        </Pressable>
        <Pressable
          onPress={toggleHidden}
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Mostrar valores' : 'Ocultar valores'}
          hitSlop={8}
          style={({ pressed }) => [styles.eye, { backgroundColor: c.fill3, opacity: pressed ? 0.6 : 1 }]}
        >
          {hidden ? (
            <EyeOff size={20} color={c.label} strokeWidth={2.2} />
          ) : (
            <Eye size={20} color={c.label} strokeWidth={2.2} />
          )}
        </Pressable>
      </View>
      {accountsQ.data ? (
        <View style={styles.sync}>
          <Text
            variant="footnote"
            tone={syncFailed ? c.red : undefined}
            muted={!syncFailed}
            numberOfLines={1}
            style={{ flexShrink: 1 }}
            accessibilityHint={syncLabel(syncedAt, today)}
          >
            {syncStatusLabel(sync.status, sync.lastSyncedAt, today)}
          </Text>
          {syncFailed ? (
            <Pressable
              onPress={() => void sync.syncNow().catch(() => undefined)}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text variant="footnoteBold" tone={c.accentText}>
                Tentar de novo
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => void Linking.openURL(MEU_PLUGGY_URL)}
            accessibilityRole="link"
            accessibilityHint="Os bancos sincronizam pelo Meu Pluggy, uma vez por dia"
            hitSlop={8}
          >
            <Text variant="footnoteBold" tone={c.accentText}>
              Abrir Meu Pluggy
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  let body: ReactNode;
  if (!sync.hasData && sync.status !== 'error') {
    // Primeira sync: o servidor gratuito pode estar dormindo.
    body = <Loading label="Buscando seus dados… pode levar até 1 minuto." />;
  } else if (!sync.hasData) {
    body = (
      <ErrorState
        message={sync.error ?? 'Verifique sua conexão e se o servidor está no ar.'}
        onRetry={() => void sync.syncNow().catch(() => undefined)}
      />
    );
  } else if (!cardsQ.data) {
    body = cardsQ.isPending ? (
      <Loading />
    ) : (
      <ErrorState message={errorMessage(cardsQ.error)} onRetry={() => void cardsQ.refetch()} />
    );
  } else if (allCards.length === 0 && accountsQ.data?.accounts.length === 0) {
    body = (
      <Empty
        title="Nenhum banco conectado"
        message="Conecte suas contas e cartões na Pluggy e adicione o Item ID em Perfil > Conexão com a Pluggy para ver faturas e saldos aqui."
      />
    );
  } else {
    const idx = months.indexOf(month);
    const prev = idx > 0 ? months[idx - 1] : undefined;
    const next = idx >= 0 && idx < months.length - 1 ? months[idx + 1] : undefined;
    const rows = monthBills(cards, month);
    const hero = heroFor(sel, rows, month, looks.card);
    const totals = monthTotals(rows);
    const accounts = homeAccts;
    const top = purchases.data ?? [];
    const accountsNote = accounts
      ? plural(accounts.accounts.length, 'conta vinculada', 'contas vinculadas')
      : accountsQ.isError
        ? 'Não foi possível carregar'
        : 'Carregando…';

    const openHero = () => {
      if (hero.cardId) {
        router.push({ pathname: '/cartao/[id]', params: { id: hero.cardId, bill: hero.billId ?? '' } });
      } else {
        router.navigate('/cartoes');
      }
    };

    body = (
      <View>
        {cardsQ.isError ? (
          <StaleBanner message="Não foi possível ler os dados." onRetry={() => void cardsQ.refetch()} />
        ) : null}

        <View style={styles.monthRow}>
          <Text variant="title3" accessibilityRole="header">
            Faturas
          </Text>
          {months.length > 0 ? (
            <MonthPicker
              compact
              label={monthLabel(month)}
              onPrev={prev ? () => setPicked(prev) : undefined}
              onNext={next ? () => setPicked(next) : undefined}
            />
          ) : null}
        </View>

        {rows.length > 0 ? (
          <>
            <View style={{ paddingHorizontal: margin }}>
              <HeroCard hero={hero} hidden={hidden} onPress={openHero} />
            </View>
            {rows.length > 1 ? (
              <MiniCardsRow
                rows={rows}
                selection={sel}
                onSelect={(next) => {
                  // Os minicartões trocam de lugar com uma transição curta.
                  LayoutAnimation.configureNext(LayoutAnimation.create(240, 'easeInEaseOut', 'opacity'));
                  setSelection(next);
                }}
                hidden={hidden}
              />
            ) : null}
          </>
        ) : (
          <Text variant="subheadline" muted style={{ paddingHorizontal: margin + space[4] }}>
            Nenhum cartão conectado.
          </Text>
        )}

        <View style={styles.tiles}>
          <BalanceTile
            total={accounts?.total ?? null}
            note={accountsNote}
            spent={spent.accounts}
            monthName={monthName(month)}
            hidden={hidden}
            onPress={() => router.navigate('/contas')}
            onSpentPress={() => router.push({ pathname: '/gastos', params: { month } })}
          />
          <SpendingLimitCard
            cards={{ limit: cardsLimit.limit, spent: totals.mine }}
            accounts={{ limit: accountsLimit.limit, spent: spent.accounts }}
            daysLeft={limitDaysLeft(month, today)}
            hidden={hidden}
            onEdit={setEditing}
          />
        </View>

        {rows.length > 0 ? (
          <>
            <SectionHeader
              big
              title={purchasesTitle(sel, rows, looks.card)}
              action="Ver todas"
              onAction={openHero}
            />
            <RecentPurchases
              items={top}
              mode={mode}
              onModeChange={setMode}
              loading={purchases.isLoading}
              hidden={hidden}
              onPressItem={(item) =>
                item.kind === 'card'
                  ? router.push({
                      pathname: '/compra/[id]',
                      params: { id: item.p.id, card: item.p.card.id, bill: item.p.billId },
                    })
                  : router.push({
                      pathname: '/operacao/[id]',
                      params: { id: item.t.id, account: item.t.accountId, month },
                    })
              }
            />
          </>
        ) : null}
      </View>
    );
  }

  return (
    <TabScreen header={header} refreshing={refreshing} onRefresh={onRefresh}>
      {body}
      <SpendingLimitSheet
        kind={editing ?? 'cards'}
        visible={editing != null}
        limit={editing === 'accounts' ? accountsLimit.limit : cardsLimit.limit}
        spent={editing === 'accounts' ? currentSpent.accounts : currentSpent.cards}
        onClose={() => setEditing(null)}
        onSave={editing === 'accounts' ? accountsLimit.save : cardsLimit.save}
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  greeting: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingHorizontal: margin },
  sync: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    paddingHorizontal: margin + space[4],
    paddingTop: space[8],
  },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  eye: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: margin,
    paddingTop: space[20],
    paddingBottom: space[12],
  },
  tiles: { gap: space[12], paddingHorizontal: margin, paddingTop: space[24] },
});
