import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';

import { useTheme } from '@/common/theme/useTheme';

// Cores do logo (opção 1, cartões empilhados): dourado no escuro, marrom-dourado no claro.
const LOGO = { dark: '#D9B25C', light: '#7D5D17' } as const;

// Desenho em uma caixa de 160 pt (mesmas proporções do ícone).
const BOX = 160;
const u = BOX / 100;

const timing = (
  value: Animated.Value,
  toValue: number,
  duration: number,
  easing = Easing.out(Easing.cubic),
) => Animated.timing(value, { toValue, duration, easing, useNativeDriver: true });

type Props = { onDone: () => void };

// Splash animada: o cartão de trás desce, o da frente sobe com um leve quique,
// o chip e a linha aparecem e tudo some com um zoom suave, revelando o app.
// Com "Reduzir movimento" ligado, mostra o logo parado e só esmaece.
export function AnimatedSplash({ onDone }: Props) {
  const { c, scheme } = useTheme();
  const color = LOGO[scheme];

  const back = useRef(new Animated.Value(0)).current;
  const front = useRef(new Animated.Value(0)).current;
  const chip = useRef(new Animated.Value(0)).current;
  const line = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    // A splash nativa tem o mesmo fundo: troca sem emenda e a animação começa.
    SplashScreen.hide();
    const finish = () => {
      if (!cancelled) onDone();
    };
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        [back, front, chip, line].forEach((v) => v.setValue(1));
        Animated.sequence([Animated.delay(600), timing(exit, 1, 250)]).start(finish);
        return;
      }
      Animated.sequence([
        Animated.parallel([
          timing(back, 1, 500),
          Animated.sequence([Animated.delay(250), timing(front, 1, 600, Easing.out(Easing.back(1.6)))]),
          Animated.sequence([Animated.delay(800), timing(chip, 1, 250)]),
          Animated.sequence([Animated.delay(950), timing(line, 1, 300)]),
        ]),
        Animated.delay(450),
        timing(exit, 1, 300, Easing.inOut(Easing.cubic)),
      ]).start(finish);
    });
    return () => {
      cancelled = true;
    };
  }, [back, front, chip, line, exit, onDone]);

  const offset = (v: Animated.Value, from: number) =>
    v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        styles.center,
        { backgroundColor: c.bg, opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) },
      ]}
      accessible
      accessibilityLabel="Abrindo o Financeiro"
    >
      <Animated.View
        style={[
          styles.box,
          { transform: [{ scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }] },
        ]}
      >
        <Animated.View
          style={[
            styles.card,
            rect(32, 22, 50, 34),
            {
              backgroundColor: color,
              opacity: back.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] }),
              transform: [{ translateX: offset(back, 14) }, { translateY: offset(back, -14) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.card,
            rect(18, 40, 58, 38),
            {
              backgroundColor: color,
              opacity: front.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
              transform: [{ translateY: offset(front, 40) }],
            },
          ]}
        />
        <Animated.View
          style={[
            rect(27, 50, 13, 10),
            {
              borderRadius: 2.5 * u,
              backgroundColor: c.bg,
              opacity: chip,
              transform: [{ scale: chip.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
            },
          ]}
        />
        <Animated.View
          style={[
            rect(27, 66, 30, 4),
            {
              borderRadius: 2 * u,
              backgroundColor: c.bg,
              transformOrigin: 'left',
              transform: [{ scaleX: line }],
            },
          ]}
        />
      </Animated.View>
    </Animated.View>
  );
}

// Posição em unidades do desenho (0 a 100) dentro da caixa.
const rect = (x: number, y: number, w: number, h: number) => ({
  position: 'absolute' as const,
  left: x * u,
  top: y * u,
  width: w * u,
  height: h * u,
});

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  box: { width: BOX, height: BOX },
  card: { borderRadius: 7 * u },
});
