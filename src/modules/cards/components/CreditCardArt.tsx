import { LinearGradient } from 'expo-linear-gradient';
import { Nfc } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Rect, Stop } from 'react-native-svg';

import { RemoteLogo } from '@/common/components/RemoteLogo';
import { Text } from '@/common/components/Text';
import type { BankStyle } from '@/common/theme/banks';
import { mono } from '@/common/theme/typography';

const WHITE = '#ffffff';

function Chip() {
  return (
    <Svg width={38} height={28} viewBox="0 0 38 28">
      <Defs>
        <SvgGradient id="chip" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#f3dc9c" />
          <Stop offset="0.5" stopColor="#c9a24a" />
          <Stop offset="1" stopColor="#9c7a2e" />
        </SvgGradient>
      </Defs>
      <Rect x={0.5} y={0.5} width={37} height={27} rx={6} fill="url(#chip)" />
      <Path
        d="M0 9.5h12M0 18.5h12M26 9.5h12M26 18.5h12M12 0v28M26 0v28M12 14h14"
        stroke="#7a5d1f"
        strokeOpacity={0.55}
        fill="none"
      />
    </Svg>
  );
}

export function Wordmark({ style, size }: { style: BankStyle; size?: number }) {
  return (
    <Text
      numberOfLines={1}
      style={{
        fontSize: size ?? style.wmSize,
        lineHeight: Math.round((size ?? style.wmSize) * 1.15),
        fontWeight: style.wmWeight,
        letterSpacing: size ? Math.min(style.wmLetterSpacing, 1) : style.wmLetterSpacing,
        textTransform: style.wmUppercase ? 'uppercase' : 'none',
        color: style.wmColor,
      }}
    >
      {style.wordmark}
    </Text>
  );
}

// Fundo do cartão: degradê do banco e um brilho diagonal. glow = brilho dourado do "Todas".
export function CardFace({ style, glow, radius }: { style: BankStyle; glow?: boolean; radius: number }) {
  return (
    <View
      style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
      pointerEvents="none"
    >
      <LinearGradient
        colors={style.gradient}
        locations={[0, 0.5, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {glow ? (
        <LinearGradient
          colors={['rgba(217,178,92,0.30)', 'rgba(217,178,92,0)']}
          start={{ x: 1, y: 0 }}
          end={{ x: 0.35, y: 0.7 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <LinearGradient
        colors={[
          'rgba(255,255,255,0.20)',
          'rgba(255,255,255,0)',
          'rgba(255,255,255,0)',
          'rgba(255,255,255,0.06)',
        ]}
        locations={[0, 0.38, 0.7, 1]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

// Cartão grande do Resumo, desenhado como um cartão de crédito.
export function CreditCardArt({
  style,
  kicker,
  amount,
  left,
  right,
  pill,
  dots,
  imageUrl,
  glow,
  onPress,
  accessibilityLabel,
}: {
  style: BankStyle;
  kicker: string;
  amount: string;
  left: string;
  right: string;
  pill?: string;
  dots?: readonly string[];
  imageUrl?: string | null;
  glow?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <CardFace style={style} glow={glow} radius={22} />
      <View style={styles.top}>
        <View style={styles.brand}>
          {imageUrl ? (
            <View style={styles.logo}>
              <RemoteLogo uri={imageUrl} size={22} fallback={null} />
            </View>
          ) : null}
          <Wordmark style={style} size={imageUrl ? 17 : undefined} />
        </View>
        <Nfc size={22} color={WHITE} strokeWidth={1.8} style={{ opacity: 0.8 }} />
      </View>
      <View style={styles.chipRow}>
        <Chip />
        <Text variant="caption" tone={WHITE} style={{ opacity: 0.85 }} numberOfLines={1}>
          {kicker}
        </Text>
      </View>
      <View style={{ marginTop: 'auto' }}>
        <Text variant="amount" tone={WHITE} num adjustsFontSizeToFit numberOfLines={1}>
          {amount}
        </Text>
        <View style={styles.bottom}>
          <Text
            variant="footnote"
            tone={WHITE}
            num
            style={{ fontFamily: mono, letterSpacing: 1, opacity: 0.85 }}
            numberOfLines={1}
          >
            {left}
          </Text>
          <View style={styles.right}>
            <Text variant="footnote" tone={WHITE} style={{ opacity: 0.85 }} numberOfLines={1}>
              {right}
            </Text>
            {pill ? (
              <View style={styles.pill}>
                <Text variant="captionBold" tone={WHITE}>
                  {pill}
                </Text>
              </View>
            ) : null}
            {dots && dots.length > 0 ? (
              <View style={styles.dots}>
                {dots.map((d, i) => (
                  <View key={i} style={[styles.dot, { backgroundColor: d }]} />
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 222,
    borderRadius: 22,
    paddingVertical: 20,
    paddingHorizontal: 22,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 24 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  logo: { width: 22, height: 22, borderRadius: 6, overflow: 'hidden', backgroundColor: WHITE },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  pill: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dots: { flexDirection: 'row', paddingLeft: 9 },
  dot: { width: 16, height: 16, borderRadius: 8, marginLeft: -5, borderWidth: 1.5, borderColor: '#151517' },
});
