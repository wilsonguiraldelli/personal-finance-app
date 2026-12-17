import { View } from 'react-native';

import { GlassCard } from '@/common/components/Glass';
import { StatusPill } from '@/common/components/Pill';
import { StatPair } from '@/common/components/StatPair';
import { Text } from '@/common/components/Text';
import { margin, space } from '@/common/theme/tokens';
import type { CardStatement } from '@/common/types/api';
import { fullDate, plural } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';

// Destaque da fatura: "Meus gastos" em destaque e, se há adicionais, a fatura total logo abaixo.
export function BillHeader({ st, hidden }: { st: CardStatement; hidden: boolean }) {
  const filtered = st.card.filterApplies;
  return (
    <GlassCard
      highlight
      style={{
        marginHorizontal: margin,
        paddingHorizontal: space[20],
        paddingTop: space[24],
        paddingBottom: space[20],
      }}
    >
      <View style={{ alignItems: 'center' }}>
        <Text variant="subheadlineBold" muted>
          {filtered ? 'Meus gastos' : 'Total da fatura'}
        </Text>
        <Text variant="hero" num adjustsFontSizeToFit numberOfLines={1} style={{ marginTop: space[4] }}>
          {formatBRL(filtered ? st.mine : st.total, hidden)}
        </Text>
        {filtered ? (
          <Text variant="subheadline" muted num>
            Fatura total {formatBRL(st.total, hidden)}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[8], marginTop: space[8] }}>
          <StatusPill status={st.bill.status} />
          <Text variant="footnote" muted>
            {plural(st.purchasesCount, 'compra', 'compras')}
          </Text>
        </View>
      </View>
      <StatPair
        items={[
          ['Vencimento', st.bill.dueDate ? fullDate(st.bill.dueDate) : '—'],
          [
            'Limite disponível',
            st.card.availableLimit == null ? '—' : formatBRL(st.card.availableLimit, hidden),
          ],
        ]}
      />
    </GlassCard>
  );
}
