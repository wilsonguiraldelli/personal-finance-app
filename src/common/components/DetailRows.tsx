import { StyleSheet, View } from 'react-native';

import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { GlassCard } from './Glass';
import { Text } from './Text';

// Lista "rótulo · valor" das páginas de detalhe (compra, operação de conta).
export function DetailRows({ rows }: { rows: readonly { label: string; value: string }[] }) {
  const { c } = useTheme();
  return (
    <GlassCard style={{ marginHorizontal: margin }}>
      {rows.map((r, i) => (
        <View
          key={r.label}
          style={[
            styles.row,
            i < rows.length - 1 && {
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: c.separator,
            },
          ]}
          accessible
          accessibilityLabel={`${r.label}: ${r.value}`}
        >
          <Text variant="subheadline" muted>
            {r.label}
          </Text>
          <Text variant="subheadline" num style={styles.value} selectable>
            {r.value}
          </Text>
        </View>
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: space[16],
    paddingVertical: space[12],
    paddingHorizontal: space[16],
  },
  value: { flexShrink: 1, textAlign: 'right' },
});
