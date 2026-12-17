import { StyleSheet, View } from 'react-native';

import { Donut } from '@/common/components/Donut';
import { GlassCard } from '@/common/components/Glass';
import { Text } from '@/common/components/Text';
import { donutColors } from '@/common/theme/categories';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { CategoryTotal } from '@/common/types/api';
import { formatBRL } from '@/common/utils/money';

// Rosca e lista de gastos por categoria (sobre os meus gastos).
export function CategoryBreakdown({
  categories,
  caption,
  hidden,
}: {
  categories: readonly CategoryTotal[];
  caption: string;
  hidden: boolean;
}) {
  const { c } = useTheme();
  const colors = donutColors(categories.map((x) => x.name));
  const top = categories[0];
  if (!top) return null;
  const pct = (x: CategoryTotal) => `${Math.round(x.share * 100)}%`;
  return (
    <GlassCard style={{ marginHorizontal: margin, padding: space[16] }}>
      <View style={{ paddingTop: space[8], paddingBottom: space[4] }}>
        <Donut
          slices={categories.map((x, i) => ({ value: x.amount, color: colors[i] ?? c.gray }))}
          center={{ title: top.name, value: pct(top), caption }}
          label={`Gráfico de rosca dos gastos por categoria: ${categories.map((x) => `${x.name} ${pct(x)}`).join(', ')}`}
        />
      </View>
      <View style={{ marginTop: space[16] }} accessibilityLabel="Gastos por categoria, do maior para o menor">
        {categories.map((x, i) => (
          <View
            key={x.id || x.name}
            style={[
              styles.row,
              i < categories.length - 1 && {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: c.separator,
              },
            ]}
          >
            <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors[i] ?? c.gray }} />
            <Text variant="subheadline" style={{ flex: 1 }} numberOfLines={1}>
              {x.name}
            </Text>
            <Text variant="footnote" muted num>
              {pct(x)}
            </Text>
            <Text variant="subheadlineBold" num style={{ minWidth: 92, textAlign: 'right' }}>
              {formatBRL(x.amount, hidden)}
            </Text>
          </View>
        ))}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[12], minHeight: 44 },
});
