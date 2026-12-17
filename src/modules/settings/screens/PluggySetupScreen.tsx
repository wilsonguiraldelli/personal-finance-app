import { Stack, useRouter } from 'expo-router';
import { Eye, EyeOff, KeyRound } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { errorMessage } from '@/common/api/client';
import { GlassCard } from '@/common/components/Glass';
import { DetailScreen, TabScreen } from '@/common/components/Screen';
import { Text } from '@/common/components/Text';
import { type PluggyCredentials, validateCredentials } from '@/common/helpers/credentials';
import { listConnections } from '@/common/db/connections';
import { getDatabase } from '@/common/db/db';
import { useClearCredentials, useCredentials, useSaveCredentials } from '@/common/security/useCredentials';
import { runSync } from '@/common/sync/syncStore';
import { margin, radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

const DASHBOARD_URL = 'https://dashboard.pluggy.ai';

// Configuração da Pluggy: client ID, secret, Item IDs e finais dos seus cartões.
// firstRun: primeira abertura do app, sem nada configurado (não há para onde voltar).
export default function PluggySetupScreen({ firstRun = false }: { firstRun?: boolean }) {
  const { data: saved } = useCredentials();
  const body = <SetupForm saved={saved ?? null} firstRun={firstRun} />;
  if (firstRun) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <TabScreen title="Bem-vindo" subtitle="Conecte sua conta da Pluggy para começar">
          {body}
        </TabScreen>
      </KeyboardAvoidingView>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: 'Conexão com a Pluggy' }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <DetailScreen>{body}</DetailScreen>
      </KeyboardAvoidingView>
    </>
  );
}

function SetupForm({ saved, firstRun }: { saved: PluggyCredentials | null; firstRun: boolean }) {
  const { c } = useTheme();
  const router = useRouter();
  const save = useSaveCredentials();
  const clear = useClearCredentials();
  const [clientId, setClientId] = useState(saved?.clientId ?? '');
  const [clientSecret, setClientSecret] = useState(saved?.clientSecret ?? '');
  const [itemIds, setItemIds] = useState(saved?.itemIds.join('\n') ?? '');
  const [ownCards, setOwnCards] = useState(saved?.ownCards.join(', ') ?? '');
  const [showSecret, setShowSecret] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banks, setBanks] = useState<string[] | null>(null);

  const submit = async () => {
    setError(null);
    setBanks(null);
    const v = validateCredentials({ clientId, clientSecret, itemIds, ownCards });
    if (!v.ok) {
      setError(v.error);
      return;
    }
    setTesting(true);
    try {
      // Testa com uma sync completa antes de salvar: a Pluggy precisa aceitar as credenciais e
      // todos os Item IDs. Se falhar, os dados e as credenciais de antes ficam como estavam.
      await runSync({ force: 'full', creds: v.value });
      const conns = await listConnections(await getDatabase());
      setBanks(conns.map((x) => x.name));
      await save.mutateAsync(v.value);
      if (!firstRun) router.back();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setTesting(false);
    }
  };

  const remove = () =>
    Alert.alert('Remover credenciais?', 'O app fica sem dados até você configurar a Pluggy de novo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => clear.mutate() },
    ]);

  return (
    <View style={{ paddingTop: space[8] }}>
      <GlassCard style={[styles.card, styles.intro]}>
        <View style={[styles.icon, { backgroundColor: c.accent }]}>
          <KeyRound size={20} color={c.onAccent} strokeWidth={2.2} />
        </View>
        <Text variant="footnote" muted style={{ flex: 1 }}>
          Use as credenciais da sua aplicação no Dashboard da Pluggy. Elas ficam guardadas criptografadas no
          Keychain deste celular e vão ao servidor só por HTTPS.
        </Text>
      </GlassCard>

      <Field label="CLIENT ID">
        <TextInput
          value={clientId}
          onChangeText={setClientId}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="00000000-0000-0000-0000-000000000000"
          placeholderTextColor={c.label3}
          accessibilityLabel="Client ID"
          style={[styles.input, { backgroundColor: c.fill3, color: c.label }]}
        />
      </Field>

      <Field label="CLIENT SECRET">
        <View style={[styles.row, { backgroundColor: c.fill3 }]}>
          <TextInput
            value={clientSecret}
            onChangeText={setClientSecret}
            secureTextEntry={!showSecret}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            placeholder="Secret da aplicação"
            placeholderTextColor={c.label3}
            accessibilityLabel="Client secret"
            style={[styles.input, { flex: 1, color: c.label }]}
          />
          <Pressable
            onPress={() => setShowSecret(!showSecret)}
            accessibilityRole="button"
            accessibilityLabel={showSecret ? 'Esconder secret' : 'Mostrar secret'}
            hitSlop={8}
            style={{ paddingHorizontal: 14 }}
          >
            {showSecret ? <EyeOff size={20} color={c.label2} /> : <Eye size={20} color={c.label2} />}
          </Pressable>
        </View>
      </Field>

      <Field
        label="ITEM IDS"
        hint="Um por linha. No Dashboard: sua aplicação > Ir para Demo > menu ⋮ > Copiar Item ID."
      >
        <TextInput
          value={itemIds}
          onChangeText={setItemIds}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={'Item ID do banco 1\nItem ID do banco 2'}
          placeholderTextColor={c.label3}
          accessibilityLabel="Item IDs"
          style={[styles.input, styles.multi, { backgroundColor: c.fill3, color: c.label }]}
        />
      </Field>

      <Field
        label="FINAIS DOS SEUS CARTÕES (OPCIONAL)"
        hint="Num cartão com adicionais, “Meus gastos” conta só as compras destes finais."
      >
        <TextInput
          value={ownCards}
          onChangeText={setOwnCards}
          keyboardType="numbers-and-punctuation"
          autoCorrect={false}
          placeholder="5623, 6071"
          placeholderTextColor={c.label3}
          accessibilityLabel="Finais dos seus cartões"
          style={[styles.input, { backgroundColor: c.fill3, color: c.label }]}
        />
      </Field>

      {error ? (
        <Text variant="footnote" tone={c.red} accessibilityLiveRegion="polite" style={styles.message}>
          {error}
        </Text>
      ) : banks ? (
        <Text variant="footnote" tone={c.green} accessibilityLiveRegion="polite" style={styles.message}>
          Conectado: {banks.join(', ') || 'nenhum banco'}
        </Text>
      ) : testing ? (
        <Text variant="footnote" muted accessibilityLiveRegion="polite" style={styles.message}>
          Buscando seus dados dos últimos 6 meses. Pode levar até 1 minuto se o servidor estiver dormindo.
        </Text>
      ) : null}

      <Pressable
        onPress={() => void submit()}
        disabled={testing}
        accessibilityRole="button"
        accessibilityState={{ busy: testing }}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: c.accent, opacity: testing ? 0.6 : pressed ? 0.8 : 1 },
        ]}
      >
        {testing ? (
          <ActivityIndicator color={c.onAccent} />
        ) : (
          <Text variant="headline" tone={c.onAccent}>
            Testar e salvar
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => void Linking.openURL(DASHBOARD_URL)}
        accessibilityRole="link"
        style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="subheadline" tone={c.accentText}>
          Abrir o Dashboard da Pluggy
        </Text>
      </Pressable>

      {saved && !firstRun ? (
        <Pressable
          onPress={remove}
          accessibilityRole="button"
          style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text variant="subheadline" tone={c.red}>
            Remover credenciais deste celular
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ marginHorizontal: margin, marginTop: space[20] }}>
      <Text variant="footnoteBold" muted style={{ marginBottom: space[8], marginLeft: space[4] }}>
        {label}
      </Text>
      {children}
      {hint ? (
        <Text variant="footnote" muted style={{ marginTop: space[8], marginHorizontal: space[4] }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: margin },
  intro: { flexDirection: 'row', alignItems: 'center', gap: space[12], padding: space[16] },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 48, borderRadius: 14, paddingHorizontal: 16, fontSize: 16 },
  multi: { minHeight: 96, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 14 },
  message: { marginHorizontal: margin + space[4], marginTop: space[16] },
  button: {
    marginHorizontal: margin,
    marginTop: space[20],
    height: 50,
    borderRadius: radius.capsule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  link: { alignSelf: 'center', padding: space[12], marginTop: space[4] },
});
