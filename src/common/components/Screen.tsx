import type { ReactNode } from 'react';
import { Platform, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { Text } from './Text';

type ScrollProps = { children: ReactNode; refreshing?: boolean; onRefresh?: () => void };

function useRefreshControl(refreshing: boolean, onRefresh?: () => void) {
  const { c } = useTheme();
  return onRefresh ? (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.accent} colors={[c.accent]} />
  ) : undefined;
}

// Tela de aba: título grande (ou um cabeçalho próprio) e rolagem com "puxar para atualizar".
export function TabScreen({
  title,
  subtitle,
  header,
  children,
  refreshing = false,
  onRefresh,
}: ScrollProps & { title?: string; subtitle?: string; header?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { c } = useTheme();
  const refreshControl = useRefreshControl(refreshing, onRefresh);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          paddingTop: insets.top + space[8],
          paddingBottom: insets.bottom + (Platform.OS === 'ios' ? 96 : space[24]),
        }}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        {header ??
          (title ? (
            <View
              style={{ paddingHorizontal: margin + space[4], paddingTop: space[8], paddingBottom: space[4] }}
            >
              <Text variant="largeTitle" accessibilityRole="header">
                {title}
              </Text>
              {subtitle ? (
                <Text variant="subheadline" muted>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null)}
        {children}
      </ScrollView>
    </View>
  );
}

// Tela empilhada (detalhes): o cabeçalho nativo fica por cima e o conteúdo rola por baixo dele.
export function DetailScreen({ children, refreshing = false, onRefresh }: ScrollProps) {
  const insets = useSafeAreaInsets();
  const { c } = useTheme();
  const refreshControl = useRefreshControl(refreshing, onRefresh);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: insets.bottom + space[32] }}
        refreshControl={refreshControl}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

// Título de duas linhas para o cabeçalho nativo (nome e subtítulo).
export function HeaderTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text variant="headline" numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="caption" muted numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
