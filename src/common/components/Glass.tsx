import { BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { radius } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

const canBlur = Platform.OS === 'ios';
const liquidGlass = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type Props = { children?: ReactNode; style?: StyleProp<ViewStyle>; highlight?: boolean };

// Card em vidro translúcido. highlight = card de totais, em vidro neutro mais claro (sem tom amarelo).
export function GlassCard({ children, style, highlight }: Props) {
  const { c, scheme } = useTheme();
  return (
    <View style={[styles.card, { borderColor: highlight ? c.highlightEdge : c.cardEdge }, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {canBlur ? (
          <BlurView intensity={40} tint={scheme} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: c.cardFallback }]} />
        )}
        {highlight ? (
          <LinearGradient
            colors={c.highlightTint}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: c.cardGlass }]} />
        )}
      </View>
      {children}
    </View>
  );
}

// Cápsula de vidro para controles (seletor de mês). Liquid Glass de verdade no iOS 26.
export function GlassCapsule({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c, scheme } = useTheme();
  if (liquidGlass) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme={scheme}
        isInteractive
        style={[styles.capsule, style]}
      >
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[styles.capsule, { borderWidth: StyleSheet.hairlineWidth, borderColor: c.cardEdge }, style]}>
      {canBlur ? (
        <BlurView intensity={50} tint={scheme} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.cardFallback }]} />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.cardGlass }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  capsule: { borderRadius: radius.capsule, overflow: 'hidden' },
});
