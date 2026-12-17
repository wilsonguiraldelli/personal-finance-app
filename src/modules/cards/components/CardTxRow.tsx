import { useRouter } from 'expo-router';
import { ArrowDownLeft } from 'lucide-react-native';

import { TransactionRow } from '@/common/components/TransactionRow';
import { categoryLook } from '@/common/theme/categories';
import { useTheme } from '@/common/theme/useTheme';
import type { CardTransaction } from '@/common/types/api';
import { shortDay } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';

import { additionalBadge, installmentLabel } from '../helpers/statement';

// Linha de compra da fatura; tocar abre a página da compra.
export function CardTxRow({
  t,
  cardId,
  billId,
  hidden,
  last,
  withDay,
  showBadge,
}: {
  t: CardTransaction;
  cardId: string;
  billId: string;
  hidden: boolean;
  last: boolean;
  withDay?: boolean;
  showBadge?: boolean;
}) {
  const { c } = useTheme();
  const router = useRouter();
  const look = t.inflow ? { Icon: ArrowDownLeft, color: c.green } : categoryLook(t.category);
  const what = t.inflow ? 'Pagamento ou estorno' : t.category;
  return (
    <TransactionRow
      Icon={look.Icon}
      color={look.color}
      title={t.description}
      subtitle={withDay ? `${shortDay(t.date, new Date())} · ${what}` : what}
      amount={`${t.inflow ? '− ' : ''}${formatBRL(Math.abs(t.amount), hidden)}`}
      amountTone={t.inflow ? c.green : undefined}
      caption={installmentLabel(t.installment)}
      badge={showBadge ? additionalBadge(t) : undefined}
      last={last}
      onPress={() =>
        router.push({ pathname: '/compra/[id]', params: { id: t.id, card: cardId, bill: billId } })
      }
    />
  );
}
