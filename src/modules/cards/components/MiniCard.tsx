import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/common/components/Text';
import type { BankStyle } from '@/common/theme/banks';
import { mono } from '@/common/theme/typography';

import { CardFace } from './CreditCardArt';

// Minicartão da fileira do Resumo: toque troca o cartão principal.
export function MiniCard({
  style,
  last,
  amount,
  glow,
  onPress,
  accessibilityLabel,
}: {
  style: BankStyle;
  last: string;
  amount: string;
  glow?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.wrap, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}
    >
      <View style={styles.card}>
        <CardFace style={style} glow={glow} radius={9} />
        <Text
          numberOfLines={1}
          style={{
            fontSize: 9.5,
            lineHeight: 11,
            fontWeight: style.wmWeight,
            letterSpacing: Math.min(style.wmLetterSpacing, 1) / 2,
            textTransform: style.wmUppercase ? 'uppercase' : 'none',
            color: style.wmColor,
          }}
        >
          {style.wordmark}
        </Text>
        <Text
          numberOfLines={1}
          tone="#ffffff"
          style={{ fontFamily: mono, fontSize: 8.5, lineHeight: 10, opacity: 0.85 }}
        >
          {last}
        </Text>
      </View>
      <Text
        variant="captionBold"
        num
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ textAlign: 'center', marginTop: 6 }}
      >
        {amount}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 0 },
  card: {
    height: 52,
    borderRadius: 9,
    paddingVertical: 7,
    paddingHorizontal: 8,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
});
