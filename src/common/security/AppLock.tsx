import { Lock } from 'lucide-react-native';
import { type ReactNode, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/common/components/Text';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { useAppLock } from './useAppLock';

// Cobre o app com a tela de bloqueio até o Face ID (ou o código do celular) liberar.
export function AppLock({ children }: { children: ReactNode }) {
  const { state, unlock, failed } = useAppLock();
  const { c } = useTheme();

  // Ao bloquear, já pede o Face ID.
  useEffect(() => {
    if (state === 'locked') void unlock();
  }, [state, unlock]);

  return (
    <View style={styles.fill}>
      {children}
      {state === 'open' ? null : (
        <View
          style={[StyleSheet.absoluteFill, styles.cover, { backgroundColor: c.bg }]}
          accessibilityViewIsModal
        >
          {state === 'locked' ? (
            <>
              <View style={[styles.badge, { backgroundColor: c.accent }]}>
                <Lock size={30} color={c.onAccent} strokeWidth={2.2} />
              </View>
              <Text variant="title2" accessibilityRole="header" style={{ marginTop: space[16] }}>
                Financeiro bloqueado
              </Text>
              <Text variant="subheadline" muted style={styles.center}>
                {failed
                  ? 'Não foi possível confirmar que é você. Tente de novo.'
                  : 'Use o Face ID para ver seus dados.'}
              </Text>
              <Pressable
                onPress={() => void unlock()}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Text variant="headline" tone={c.onAccent}>
                  Desbloquear
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  cover: { alignItems: 'center', justifyContent: 'center', padding: space[32], zIndex: 10 },
  badge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center', marginTop: space[8] },
  button: {
    marginTop: space[24],
    height: 50,
    paddingHorizontal: space[32],
    borderRadius: radius.capsule,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
