import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

type Slice = { value: number; color: string };

// Gráfico de rosca com um pequeno espaço entre as fatias. O centro mostra a maior categoria.
export function Donut({
  slices,
  size = 184,
  thickness = 28,
  center,
  label,
}: {
  slices: Slice[];
  size?: number;
  thickness?: number;
  center: { title: string; value: string; caption: string };
  label: string;
}) {
  const { c } = useTheme();
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0);
  const gap = slices.length > 1 ? 3 : 0;
  let offset = 0;
  const arcs = slices.map((s) => {
    const len = total > 0 ? (s.value / total) * circ : 0;
    const arc = { color: s.color, dash: Math.max(0.5, len - gap), offset };
    offset += len;
    return arc;
  });
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ width: size, height: size, alignSelf: 'center' }}
    >
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.fill3} strokeWidth={thickness} fill="none" />
          {total > 0 &&
            arcs.map((a, i) => (
              <Circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={a.color}
                strokeWidth={thickness}
                fill="none"
                strokeDasharray={`${a.dash} ${circ - a.dash}`}
                strokeDashoffset={-a.offset}
              />
            ))}
        </G>
      </Svg>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: thickness + 6,
        }}
      >
        <Text variant="footnote" muted numberOfLines={1}>
          {center.title}
        </Text>
        <Text variant="title2" num>
          {center.value}
        </Text>
        <Text variant="caption" muted>
          {center.caption}
        </Text>
      </View>
    </View>
  );
}
