import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { queryClient } from '@/common/api/queryClient';
import { getDatabase } from '@/common/db/db';
import { AppLock } from '@/common/security/AppLock';
import { useCredentials } from '@/common/security/useCredentials';
import { AnimatedSplash } from '@/common/splash/AnimatedSplash';
import { SyncProvider } from '@/common/sync/SyncProvider';
import { ThemeProvider } from '@/common/theme/ThemeProvider';
import { useTheme } from '@/common/theme/useTheme';
import PluggySetupScreen from '@/modules/settings/screens/PluggySetupScreen';

// Segura a splash nativa (só o fundo do tema) até a animada assumir, sem piscar.
void SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { c, scheme } = useTheme();
  const creds = useCredentials();
  // Lendo o Keychain: um instante de tela vazia, sem chamar a API sem credenciais.
  if (creds.isPending) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  // Primeiro acesso (ou credenciais removidas): só a configuração da Pluggy.
  if (!creds.data) {
    return (
      <>
        <StatusBar style="auto" />
        <PluggySetupScreen firstRun />
      </>
    );
  }
  return (
    <SyncProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: c.bg },
          // iOS 26: cabeçalho nativo em Liquid Glass por cima do conteúdo.
          headerTransparent: Platform.OS === 'ios',
          headerStyle: Platform.OS === 'ios' ? undefined : { backgroundColor: c.bg },
          headerTintColor: c.accentText,
          headerTitleStyle: { color: c.label },
          headerBackButtonDisplayMode: 'minimal',
          headerUserInterfaceStyle: scheme,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="cartao/[id]" options={{ title: 'Fatura' }} />
        <Stack.Screen name="conta/[id]" options={{ title: 'Extrato' }} />
        <Stack.Screen name="compra/[id]" options={{ title: 'Compra' }} />
        <Stack.Screen name="adicionais/[id]" options={{ title: 'Adicionais' }} />
        <Stack.Screen name="operacao/[id]" options={{ title: 'Operação' }} />
        <Stack.Screen name="gastos" options={{ title: 'Saiu das contas' }} />
        <Stack.Screen name="pluggy" options={{ title: 'Conexão com a Pluggy' }} />
      </Stack>
    </SyncProvider>
  );
}

export default function RootLayout() {
  // Splash animada por cima de tudo na abertura; o app carrega por baixo enquanto ela roda.
  const [splashDone, setSplashDone] = useState(false);
  const hideSplash = useCallback(() => setSplashDone(true), []);

  // Abre o SQLite e aplica as migrações logo no início (as telas leem as configurações dele).
  useEffect(() => {
    getDatabase().catch((e: unknown) => console.warn('Não foi possível abrir o banco local', e));
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <View style={{ flex: 1 }}>
          <AppLock>
            <RootStack />
          </AppLock>
          {splashDone ? null : <AnimatedSplash onDone={hideSplash} />}
        </View>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
