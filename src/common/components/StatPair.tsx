import { StyleSheet, View } from 'react-native';

import { space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

// Dois valores lado a lado com rótulo e uma linha fina acima (ex.: Limite total · Disponível).
export function StatPair({ items }: { items: readonly (readonly [string, string])[] }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: space[12],
        marginTop: space[16],
        paddingTop: space[16],
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: c.separator,
      }}
    >
      {items.map(([label, value]) => (
        <View key={label} style={{ flex: 1 }}>
          <Text variant="footnote" muted>
            {label}
          </Text>
          <Text variant="headline" num adjustsFontSizeToFit numberOfLines={1}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}
