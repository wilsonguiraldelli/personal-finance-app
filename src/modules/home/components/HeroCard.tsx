import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

import { formatBRL } from '@/common/utils/money';
import { CreditCardArt } from '@/modules/cards/components/CreditCardArt';

import type { HeroModel } from '../helpers/hero';

const ENTER_MS = 320;

// Cartão principal do Resumo: total das faturas ou a fatura do cartão escolhido.
// Ao trocar de cartão ele entra subindo e crescendo um pouco (sem animação com "Reduzir movimento").
export function HeroCard({
  hero,
  hidden,
  onPress,
}: {
  hero: HeroModel;
  hidden: boolean;
  onPress: () => void;
}) {
  const amount = formatBRL(hero.amount, hidden);
  const [progress] = useState(() => new Animated.Value(1));
  const key = hero.cardId ?? 'all';
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: ENTER_MS,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: true,
      }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [key, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
        transform: [
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
          { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
        ],
      }}
    >
      <CreditCardArt
        style={hero.style}
        glow={hero.glow}
        imageUrl={hero.imageUrl}
        kicker={hero.kicker}
        amount={amount}
        left={hero.left}
        right={hero.right}
        pill={hero.pill ?? undefined}
        dots={hero.dots}
        onPress={onPress}
        accessibilityLabel={`${hero.name}, ${hero.kicker}, ${amount}. ${hero.cardId ? 'Ver fatura' : 'Ver cartões'}`}
      />
    </Animated.View>
  );
}
