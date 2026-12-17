import { CreditCard, KeyRound, Landmark, ScanFace } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/common/api/client';
import { USER_NAME } from '@/common/api/config';
import { useRefresh } from '@/common/api/useRefresh';
import { BankAvatar } from '@/common/components/BankAvatar';
import { GlassCard } from '@/common/components/Glass';
import { ListRow } from '@/common/components/ListRow';
import { TabScreen } from '@/common/components/Screen';
import { SectionHeader } from '@/common/components/SectionHeader';
import { SegmentedControl } from '@/common/components/SegmentedControl';
import { ErrorState, Loading } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { initial } from '@/common/theme/banks';
import { margin, space } from '@/common/theme/tokens';
import { useAppLockSetting } from '@/common/security/useAppLock';
import { THEME_MODES } from '@/common/theme/themeMode';
import { useTheme } from '@/common/theme/useTheme';
import { useThemeMode } from '@/common/theme/useThemeMode';
import type { Palette } from '@/common/theme/tokens';
import type { Connection } from '@/common/types/api';
import { isoMonth, plural, timeAgo } from '@/common/utils/dates';
import { formatBRLShort } from '@/common/utils/money';
import { useAccounts } from '@/modules/accounts/hooks/useAccounts';

import { SettingsRow } from '../components/SettingsRow';
import { SpendingLimitSheet } from '../components/SpendingLimitSheet';
import { useHideValues } from '../hooks/useHideValues';
import { useLimitSpent } from '../hooks/useLimitSpent';
import { useSpendingLimit } from '../hooks/useSpendingLimit';
import type { LimitKind } from '../helpers/limit';

// Status do item na Pluggy, em português.
function connectionStatus(status: string, c: Palette): { label: string; color: string } {
  switch (status) {
    case 'UPDATED':
      return { label: 'Atualizado', color: c.green };
    case 'UPDATING':
      return { label: 'Atualizando', color: c.blue };
    case 'OUTDATED':
      return { label: 'Desatualizado', color: c.orange };
    case 'LOGIN_ERROR':
      return { label: 'Precisa reconectar', color: c.red };
    case 'WAITING_USER_INPUT':
      return { label: 'Aguardando você', color: c.orange };
    default:
      return { label: status || 'Sem status', color: c.gray };
  }
}

export default function ProfileScreen() {
  const { c } = useTheme();
  const router = useRouter();
  const accounts = useAccounts();
  const { refreshing, onRefresh } = useRefresh();
  const { hidden } = useHideValues();
  const { mode, setMode } = useThemeMode();
  const lock = useAppLockSetting();
  const cardsLimit = useSpendingLimit('cards');
  const accountsLimit = useSpendingLimit('accounts');
  const spent = useLimitSpent(isoMonth(new Date()));
  const [editing, setEditing] = useState<LimitKind | null>(null);
  const name = USER_NAME || 'Minhas finanças';
  const connections = accounts.data?.connections ?? [];

  let banks: ReactNode;
  if (!accounts.data) {
    banks = accounts.isPending ? (
      <Loading label="Carregando bancos…" />
    ) : (
      <ErrorState message={errorMessage(accounts.error)} onRetry={() => void accounts.refetch()} />
    );
  } else if (connections.length === 0) {
    banks = (
      <GlassCard style={styles.card}>
        <ListRow title="Nenhum banco conectado" />
      </GlassCard>
    );
  } else {
    banks = (
      <GlassCard style={styles.card}>
        {connections.map((conn, i) => (
          <ConnectionRow key={conn.id} conn={conn} last={i === connections.length - 1} />
        ))}
      </GlassCard>
    );
  }

  return (
    <TabScreen title="Perfil" refreshing={refreshing} onRefresh={onRefresh}>
      <GlassCard style={[styles.card, styles.me]}>
        <View style={[styles.avatar, { backgroundColor: c.accent }]} accessibilityElementsHidden>
          <Text variant="title2" tone={c.onAccent}>
            {initial(name)}
          </Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="title3" numberOfLines={1}>
            {name}
          </Text>
          <Text variant="subheadline" muted>
            {accounts.data ? plural(connections.length, 'banco conectado', 'bancos conectados') : ' '}
          </Text>
        </View>
      </GlassCard>

      <SectionHeader title="Bancos" />
      {banks}
      <Text variant="footnote" muted style={styles.footer}>
        Para conectar outro banco, conecte na Pluggy e adicione o Item ID em Conexão com a Pluggy.
      </Text>
      <GlassCard style={[styles.card, { marginTop: space[12] }]}>
        <SettingsRow
          kind="link"
          Icon={KeyRound}
          color={c.indigo}
          title="Conexão com a Pluggy"
          detail="Credenciais e Item IDs"
          onPress={() => router.push('/pluggy')}
          last
        />
      </GlassCard>

      <SectionHeader title="Limite de gastos" />
      <GlassCard style={styles.card}>
        <SettingsRow
          kind="link"
          Icon={CreditCard}
          color={c.accent}
          title="Cartões"
          detail={cardsLimit.limit == null ? 'Definir' : formatBRLShort(cardsLimit.limit, hidden)}
          onPress={() => setEditing('cards')}
        />
        <SettingsRow
          kind="link"
          Icon={Landmark}
          color={c.accent}
          title="Contas"
          detail={accountsLimit.limit == null ? 'Definir' : formatBRLShort(accountsLimit.limit, hidden)}
          onPress={() => setEditing('accounts')}
          last
        />
      </GlassCard>
      <Text variant="footnote" muted style={styles.footer}>
        Cartões soma só as suas compras, sem adicionais. Contas soma o que sai delas, sem transferências entre
        suas contas, aplicações e fatura paga. O Resumo avisa quando você passar de 75% de cada limite.
      </Text>

      <SectionHeader title="Segurança" />
      <GlassCard style={styles.card}>
        <SettingsRow
          kind="toggle"
          Icon={ScanFace}
          color={c.green}
          title="Bloquear com Face ID"
          value={lock.enabled}
          onChange={lock.setEnabled}
          last
        />
      </GlassCard>
      <Text variant="footnote" muted style={styles.footer}>
        Pede o Face ID (ou o código do celular) ao abrir o app e ao voltar depois de 1 minuto fora.
      </Text>

      <SectionHeader title="Aparência" />
      <View style={{ paddingHorizontal: margin }}>
        <SegmentedControl segments={THEME_MODES} selected={mode} onChange={setMode} label="Tema do app" />
      </View>
      <Text variant="footnote" muted style={styles.footer}>
        No automático, o app segue o tema do celular.
      </Text>

      <SpendingLimitSheet
        kind={editing ?? 'cards'}
        visible={editing != null}
        limit={editing === 'accounts' ? accountsLimit.limit : cardsLimit.limit}
        spent={editing === 'accounts' ? spent.accounts : spent.cards}
        onClose={() => setEditing(null)}
        onSave={editing === 'accounts' ? accountsLimit.save : cardsLimit.save}
      />
    </TabScreen>
  );
}

function ConnectionRow({ conn, last }: { conn: Connection; last: boolean }) {
  const { c } = useTheme();
  const st = connectionStatus(conn.status, c);
  return (
    <ListRow
      leading={<BankAvatar institution={{ name: conn.name, imageUrl: conn.imageUrl, color: null }} />}
      title={conn.name}
      subtitle={`Atualizado ${timeAgo(conn.updatedAt, new Date())}`}
      value={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: st.color }} />
          <Text variant="footnote" muted>
            {st.label}
          </Text>
        </View>
      }
      last={last}
    />
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: margin },
  me: { flexDirection: 'row', alignItems: 'center', gap: space[16], padding: space[16], marginTop: space[8] },
  avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: margin + space[4], paddingTop: space[8] },
});
