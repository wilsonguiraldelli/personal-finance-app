import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/common/theme/useTheme';

import { GlassCapsule } from './Glass';
import { Text } from './Text';

// Seletor « mês » em cápsula de vidro. Sem onPrev/onNext o botão fica apagado.
export function MonthPicker({
  label,
  onPrev,
  onNext,
  prevLabel = 'Mês anterior',
  nextLabel = 'Próximo mês',
  compact,
}: {
  label: string;
  onPrev?: () => void;
  onNext?: () => void;
  prevLabel?: string;
  nextLabel?: string;
  compact?: boolean;
}) {
  const size = compact ? 36 : 44;
  return (
    <GlassCapsule>
      <View style={[styles.row, { paddingHorizontal: compact ? 2 : 4 }]}>
        <StepButton Icon={ChevronLeft} onPress={onPrev} label={prevLabel} size={size} />
        <Text
          variant={compact ? 'subheadlineBold' : 'headline'}
          style={{ minWidth: compact ? 108 : 170, textAlign: 'center' }}
          accessibilityLiveRegion="polite"
        >
          {label}
        </Text>
        <StepButton Icon={ChevronRight} onPress={onNext} label={nextLabel} size={size} />
      </View>
    </GlassCapsule>
  );
}

function StepButton({
  Icon,
  onPress,
  label,
  size,
}: {
  Icon: LucideIcon;
  onPress?: () => void;
  label: string;
  size: number;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      hitSlop={4}
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: onPress ? 1 : 0.3,
      }}
    >
      <Icon size={size < 40 ? 16 : 20} color={c.label} strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
