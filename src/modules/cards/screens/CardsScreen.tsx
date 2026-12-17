import { useRouter } from 'expo-router';
import { CreditCard } from 'lucide-react-native';
import { type ReactNode, useState } from 'react';
import { View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { useRefresh } from '@/common/api/useRefresh';
import { MonthPicker } from '@/common/components/MonthPicker';
import { TabScreen } from '@/common/components/Screen';
import { Empty, ErrorState, Loading, StaleBanner } from '@/common/components/StateViews';
import { margin, space } from '@/common/theme/tokens';
import { monthLabel } from '@/common/utils/dates';
import { useHideValues } from '@/modules/settings/hooks/useHideValues';

import { CardListItem } from '../components/CardListItem';
import { CardsTotalCard } from '../components/CardsTotalCard';
import { availableMonths, defaultMonth, monthBills, monthTotals } from '../helpers/bills';
import { useCards } from '../hooks/useCards';

export default function CardsScreen() {
  const q = useCards();
  const { refreshing, onRefresh } = useRefresh();
  const { hidden } = useHideValues();
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);
  const cards = q.data;

  let body: ReactNode;
  if (!cards) {
    body = q.isPending ? (
      <Loading />
    ) : (
      <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />
    );
  } else if (cards.length === 0) {
    body = (
      <Empty
        Icon={CreditCard}
        title="Nenhum cartão conectado"
        message="Conecte seus cartões na Pluggy e adicione o Item ID em Perfil > Conexão com a Pluggy para ver as faturas aqui."
      />
    );
  } else {
    const months = availableMonths(cards);
    const month = picked && months.includes(picked) ? picked : defaultMonth(months, new Date());
    const idx = months.indexOf(month);
    const prev = idx > 0 ? months[idx - 1] : undefined;
    const next = idx >= 0 && idx < months.length - 1 ? months[idx + 1] : undefined;
    const rows = monthBills(cards, month).sort(
      (a, b) => Number(!!b.bill) - Number(!!a.bill) || b.mine - a.mine,
    );
    const totals = monthTotals(rows);
    body = (
      <View>
        {q.isError ? (
          <StaleBanner message="Não foi possível atualizar agora." onRetry={() => void q.refetch()} />
        ) : null}
        <View style={{ alignItems: 'center', paddingVertical: space[8] }}>
          <MonthPicker
            label={monthLabel(month)}
            onPrev={prev ? () => setPicked(prev) : undefined}
            onNext={next ? () => setPicked(next) : undefined}
          />
        </View>
        <CardsTotalCard rows={rows} totals={totals} hidden={hidden} />
        <View style={{ gap: space[12], paddingHorizontal: margin, marginTop: space[24] }}>
          {rows.map((r) => (
            <CardListItem
              key={r.card.id}
              row={r}
              hidden={hidden}
              onPress={() =>
                router.push({ pathname: '/cartao/[id]', params: { id: r.card.id, bill: r.bill?.id ?? '' } })
              }
            />
          ))}
        </View>
      </View>
    );
  }

  return (
    <TabScreen title="Cartões" refreshing={refreshing} onRefresh={onRefresh}>
      {body}
    </TabScreen>
  );
}
