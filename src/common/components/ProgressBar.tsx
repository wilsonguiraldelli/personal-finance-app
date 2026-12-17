import { View } from 'react-native';

import { clamp01, usageTone } from '@/common/helpers/math';
import { useTheme } from '@/common/theme/useTheme';

// Barra fina de progresso (uso do limite). value vai de 0 a 1 (ou mais, se passou do limite).
// Sem color, a cor segue o uso: verde até 75%, laranja até 95%, vermelho acima.
export function ProgressBar({
  value,
  color,
  label,
  height = 6,
}: {
  value: number;
  color?: string;
  label: string;
  height?: number;
}) {
  const { c } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamp01(value) * 100) }}
      style={{ height, borderRadius: height / 2, backgroundColor: c.fill3, overflow: 'hidden' }}
    >
      <View
        style={{
          height,
          width: `${clamp01(value) * 100}%`,
          borderRadius: height / 2,
          backgroundColor: color ?? c[usageTone(value)],
        }}
      />
    </View>
  );
}
