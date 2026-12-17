import { View } from 'react-native';

import { GlassCard } from '@/common/components/Glass';
import { StatPair } from '@/common/components/StatPair';
import { Text } from '@/common/components/Text';
import { share } from '@/common/helpers/math';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { margin, radius, space } from '@/common/theme/tokens';
import { formatBRL } from '@/common/utils/money';

import type { MonthBill, MonthTotals } from '../helpers/bills';
import { dueNote } from '../helpers/labels';

// Destaque da aba Cartões: meus gastos no mês, divisão por cartão e limites somados.
export function CardsTotalCard({
  rows,
  totals,
  hidden,
}: {
  rows: readonly MonthBill[];
  totals: MonthTotals;
  hidden: boolean;
}) {
  const looks = useLooks();
  const withBill = rows.filter((r) => r.bill && r.mine > 0);
  const limit = rows.reduce((s, r) => s + (r.card.creditLimit ?? 0), 0);
  const free = rows.reduce((s, r) => s + (r.card.availableLimit ?? 0), 0);
  const hasLimits = rows.some((r) => r.card.creditLimit != null);
  const filtered = Math.abs(totals.total - totals.mine) >= 0.01;
  const parts = withBill.map((r) => ({
    id: r.card.id,
    name: looks.card(r.card).title,
    color: looks.card(r.card).color,
    amount: r.mine,
    pct: share(r.mine, totals.mine),
  }));

  return (
    <GlassCard
      highlight
      style={{
        marginHorizontal: margin,
        marginTop: space[8],
        paddingHorizontal: space[20],
        paddingVertical: space[20],
      }}
    >
      <View style={{ alignItems: 'center', paddingTop: space[4] }}>
        <Text variant="subheadlineBold" muted>
          {filtered ? 'Meus gastos' : 'Total das faturas'}
        </Text>
        <Text variant="hero" num adjustsFontSizeToFit numberOfLines={1} style={{ marginTop: space[4] }}>
          {formatBRL(totals.mine, hidden)}
        </Text>
        <Text variant="footnote" muted style={{ marginTop: space[4], textAlign: 'center' }}>
          {dueNote(totals)}
        </Text>
        {filtered ? (
          <Text variant="footnote" muted style={{ textAlign: 'center' }}>
            Faturas somam {formatBRL(totals.total, hidden)} com os adicionais
          </Text>
        ) : null}
      </View>

      {parts.length > 0 ? (
        <>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Divisão por cartão: ${parts.map((p) => `${p.name} ${Math.round(p.pct * 100)}%`).join(', ')}`}
            style={{
              flexDirection: 'row',
              gap: 2,
              height: 10,
              borderRadius: radius.capsule,
              overflow: 'hidden',
              marginTop: space[20],
            }}
          >
            {parts.map((p) => (
              <View key={p.id} style={{ flex: p.pct, backgroundColor: p.color }} />
            ))}
          </View>
          <View style={{ gap: space[8], marginTop: space[16] }}>
            {parts.map((p) => (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[8] }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.color }} />
                <Text variant="subheadline" style={{ flex: 1 }} numberOfLines={1}>
                  {p.name}
                </Text>
                <Text variant="footnote" muted num style={{ width: 40, textAlign: 'right' }}>
                  {Math.round(p.pct * 100)}%
                </Text>
                <Text variant="subheadlineBold" num style={{ minWidth: 104, textAlign: 'right' }}>
                  {formatBRL(p.amount, hidden)}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {hasLimits ? (
        <StatPair
          items={[
            ['Limite total', formatBRL(limit, hidden)],
            ['Disponível', formatBRL(free, hidden)],
          ]}
        />
      ) : null}
    </GlassCard>
  );
}
