import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { rowMin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

// Linha de lista: ícone ou avatar, título com subtítulo, valor e seta (quando tocável).
export function ListRow({
  leading,
  title,
  subtitle,
  value,
  onPress,
  last,
  chevron = true,
  minHeight = rowMin,
  muted,
  accessibilityLabel,
}: {
  leading?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  value?: ReactNode;
  onPress?: () => void;
  last?: boolean;
  chevron?: boolean;
  minHeight?: number;
  muted?: boolean;
  accessibilityLabel?: string;
}) {
  const { c } = useTheme();
  const body = (
    <View
      style={[
        styles.row,
        { minHeight },
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator },
      ]}
    >
      {leading}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} muted={muted}>
          {title}
        </Text>
        {typeof subtitle === 'string' ? (
          <Text variant="footnote" muted numberOfLines={1}>
            {subtitle}
          </Text>
        ) : (
          subtitle
        )}
      </View>
      {typeof value === 'string' ? (
        <Text num muted={muted}>
          {value}
        </Text>
      ) : (
        value
      )}
      {onPress && chevron ? <ChevronRight size={16} color={c.label3} strokeWidth={2.4} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => pressed && { backgroundColor: c.pressed }}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    paddingVertical: space[12],
    paddingHorizontal: space[16],
  },
});
