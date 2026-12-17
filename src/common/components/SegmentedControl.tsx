import { Pressable, StyleSheet, View } from 'react-native';

import { radius } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

export type Segment<K extends string> = { id: K; label: string };

// Controle segmentado do iOS: o segmento escolhido fica numa "pílula" sólida.
export function SegmentedControl<K extends string>({
  segments,
  selected,
  onChange,
  label,
}: {
  segments: readonly Segment<K>[];
  selected: K;
  onChange: (id: K) => void;
  label: string;
}) {
  const { c, scheme } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[styles.track, { backgroundColor: c.fill3 }]}
    >
      {segments.map((s) => {
        const on = s.id === selected;
        return (
          <Pressable
            key={s.id}
            onPress={() => onChange(s.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[
              styles.segment,
              on && { backgroundColor: scheme === 'dark' ? '#636366' : '#FFFFFF' },
              on && styles.shadow,
            ]}
          >
            <Text variant={on ? 'subheadlineBold' : 'subheadline'} numberOfLines={1}>
              {s.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 2, borderRadius: 9 },
  segment: {
    flex: 1,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm - 1,
  },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
