import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

// Cabeçalho de seção: título à esquerda e, à direita, um link ou um valor.
export function SectionHeader({
  title,
  action,
  onAction,
  right,
  big,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  right?: ReactNode;
  big?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: space[8],
        paddingTop: space[24],
        paddingBottom: space[8],
        paddingHorizontal: margin + space[4],
      }}
    >
      <Text
        variant={big ? 'title3' : 'subheadlineBold'}
        muted={!big}
        accessibilityRole="header"
        style={{ flexShrink: 1 }}
      >
        {title}
      </Text>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="link">
          <Text variant="subheadline" tone={c.accentText}>
            {action}
          </Text>
        </Pressable>
      ) : (
        right
      )}
    </View>
  );
}
