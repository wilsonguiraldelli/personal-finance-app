import { ScrollView, useWindowDimensions, View } from 'react-native';

import { useLooks } from '@/common/db/useDisplayPrefs';
import { ALL_CARDS_STYLE, last4 } from '@/common/theme/banks';
import { margin, space } from '@/common/theme/tokens';
import { plural } from '@/common/utils/dates';
import { formatBRL, formatBRLShort } from '@/common/utils/money';
import type { MonthBill } from '@/modules/cards/helpers/bills';
import { monthTotals } from '@/modules/cards/helpers/bills';
import { MiniCard } from '@/modules/cards/components/MiniCard';

import { miniOrder, type Selection } from '../helpers/hero';

const GAP = 9;
const COLUMNS = 4;

// Fileira de minicartões (4 colunas; rola de lado quando há mais). Toque troca o cartão principal.
export function MiniCardsRow({
  rows,
  selection,
  onSelect,
  hidden,
}: {
  rows: readonly MonthBill[];
  selection: Selection;
  onSelect: (s: Selection) => void;
  hidden: boolean;
}) {
  const { width } = useWindowDimensions();
  const looks = useLooks();
  const itemWidth = (width - margin * 2 - GAP * (COLUMNS - 1)) / COLUMNS;
  const ids = miniOrder(selection, rows);
  const items = ids.map((id) => {
    if (id === 'all') {
      const t = monthTotals(rows);
      return {
        id,
        style: ALL_CARDS_STYLE,
        glow: true,
        last: plural(rows.length, 'cartão', 'cartões'),
        mine: t.mine,
        label: 'Mostrar todas as faturas',
      };
    }
    const r = rows.find((x) => x.card.id === id);
    const look = r ? looks.card(r.card) : null;
    const name = look?.title ?? '';
    return {
      id,
      style: look?.style ?? ALL_CARDS_STYLE,
      glow: false,
      last: r ? `•• ${last4(r.card.number)}` : '',
      mine: r?.mine ?? 0,
      label: `Mostrar fatura ${name}`,
    };
  });

  return (
    <ScrollView
      horizontal
      scrollEnabled={items.length > COLUMNS}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: margin,
        gap: GAP,
        paddingTop: space[16],
        paddingBottom: space[4],
      }}
      accessibilityLabel="Escolher cartão"
    >
      {items.map((it) => (
        <View key={it.id} style={{ width: itemWidth }}>
          <MiniCard
            style={it.style}
            glow={it.glow}
            last={it.last}
            amount={formatBRLShort(it.mine, hidden)}
            onPress={() => onSelect(it.id)}
            accessibilityLabel={`${it.label}, ${formatBRL(it.mine, hidden)}`}
          />
        </View>
      ))}
    </ScrollView>
  );
}
