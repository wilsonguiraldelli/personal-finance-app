import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/common/components/Text';
import { useLooks, useSaveLook } from '@/common/db/useDisplayPrefs';
import { accountLook, cardLook, type DisplayPref, PALETTE } from '@/common/helpers/display';
import { initial, last4 } from '@/common/theme/banks';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { BankAccount, Card } from '@/common/types/api';

export type LookTarget = { kind: 'card'; card: Card } | { kind: 'account'; account: BankAccount };

// Formulário de nome de exibição e cor de um cartão ou conta, numa folha que sobe de baixo.
export function LookSheet({ target, onClose }: { target: LookTarget | null; onClose: () => void }) {
  return (
    <Modal visible={!!target} transparent animationType="slide" onRequestClose={onClose}>
      {target ? <Sheet target={target} onClose={onClose} /> : null}
    </Modal>
  );
}

function targetId(t: LookTarget): string {
  return t.kind === 'card' ? t.card.id : t.account.id;
}

function Sheet({ target, onClose }: { target: LookTarget; onClose: () => void }) {
  const { c, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const looks = useLooks();
  const save = useSaveLook();
  const id = targetId(target);
  const current = looks.pref(id);
  const [name, setName] = useState(current?.name ?? '');
  const [color, setColor] = useState<string | null>(current?.color ?? null);
  const [onHome, setOnHome] = useState(!current?.hidden);
  const [failed, setFailed] = useState(false);

  const draft: DisplayPref = { id, kind: target.kind, name: name.trim() || null, color, hidden: !onHome };
  const preview = target.kind === 'card' ? cardLook(target.card, draft) : accountLook(target.account, draft);
  const fallback = target.kind === 'card' ? cardLook(target.card) : accountLook(target.account);
  const sub =
    target.kind === 'card'
      ? `•••• ${last4(target.card.number)}`
      : target.account.number || target.account.name;

  const submit = (input: { name: string | null; color: string | null; hidden: boolean }) => {
    setFailed(false);
    save.mutate({ id, kind: target.kind, ...input }, { onSuccess: onClose, onError: () => setFailed(true) });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
      <Pressable
        style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
      />
      <View
        accessibilityViewIsModal
        style={[
          styles.panel,
          { marginBottom: Math.max(insets.bottom, space[8]), borderColor: c.cardEdge },
          Platform.OS !== 'ios' && { backgroundColor: c.bg2 },
        ]}
      >
        {Platform.OS === 'ios' ? (
          <>
            <BlurView intensity={60} tint={scheme} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: c.cardGlass }]} />
          </>
        ) : null}
        <Text variant="title3" accessibilityRole="header" style={{ textAlign: 'center', marginBottom: 18 }}>
          {target.kind === 'card' ? 'Personalizar cartão' : 'Personalizar conta'}
        </Text>

        {target.kind === 'card' ? (
          <View style={styles.cardPreview} accessibilityElementsHidden>
            <LinearGradient
              colors={preview.style.gradient}
              locations={[0, 0.5, 1]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: preview.style.wmSize,
                fontWeight: preview.style.wmWeight,
                letterSpacing: preview.style.wmLetterSpacing,
                textTransform: preview.style.wmUppercase ? 'uppercase' : 'none',
                color: preview.style.wmColor,
              }}
            >
              {preview.style.wordmark || preview.title}
            </Text>
            <Text variant="footnote" tone="#ffffff" style={{ opacity: 0.85 }}>
              {sub}
            </Text>
          </View>
        ) : (
          <View style={styles.accountPreview} accessibilityElementsHidden>
            <View style={[styles.avatar, { backgroundColor: preview.color }]}>
              <Text variant="title2" tone="#ffffff">
                {initial(preview.title)}
              </Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="headline" numberOfLines={1}>
                {preview.title}
              </Text>
              <Text variant="footnote" muted numberOfLines={1}>
                {sub}
              </Text>
            </View>
          </View>
        )}

        <Text variant="footnoteBold" muted style={styles.label}>
          NOME DE EXIBIÇÃO
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={fallback.title}
          placeholderTextColor={c.label3}
          accessibilityLabel="Nome de exibição"
          maxLength={28}
          returnKeyType="done"
          selectionColor={c.accent}
          style={[styles.input, { backgroundColor: c.fill3, color: c.label }]}
        />

        <Text variant="footnoteBold" muted style={styles.label}>
          COR
        </Text>
        <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel="Cor">
          <Swatch
            hex={fallback.color}
            label="Padrão do banco"
            on={color == null}
            onPress={() => setColor(null)}
          />
          {PALETTE.map((p) => (
            <Swatch
              key={p.hex}
              hex={p.hex}
              label={p.label}
              on={color === p.hex}
              onPress={() => setColor(p.hex)}
            />
          ))}
        </View>

        <View style={[styles.toggle, { backgroundColor: c.fill3 }]}>
          <View style={{ flex: 1 }}>
            <Text variant="body">Exibir no Resumo</Text>
            <Text variant="footnote" muted>
              Desligado, não entra nos totais nem nos cartões da tela inicial.
            </Text>
          </View>
          <Switch
            value={onHome}
            onValueChange={setOnHome}
            trackColor={{ true: c.accent, false: c.fill3 }}
            thumbColor="#ffffff"
            ios_backgroundColor={c.fill3}
            accessibilityLabel="Exibir no Resumo"
          />
        </View>

        {failed ? (
          <Text variant="footnote" tone={c.red} style={{ textAlign: 'center', marginTop: space[12] }}>
            Não foi possível salvar. Tente de novo.
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: space[20] }}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: c.fill3, opacity: pressed ? 0.7 : 1 }]}
          >
            <Text variant="headline">Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={() => submit({ name: draft.name, color, hidden: !onHome })}
            disabled={save.isPending}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: c.accent, opacity: save.isPending ? 0.4 : pressed ? 0.8 : 1 },
            ]}
          >
            <Text variant="headline" tone={c.onAccent}>
              Salvar
            </Text>
          </Pressable>
        </View>
        {current ? (
          <Pressable
            onPress={() => submit({ name: null, color: null, hidden: false })}
            accessibilityRole="button"
            style={({ pressed }) => ({ alignSelf: 'center', padding: space[12], opacity: pressed ? 0.6 : 1 })}
          >
            <Text variant="subheadline" tone={c.red}>
              Restaurar padrão
            </Text>
          </Pressable>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function Swatch({
  hex,
  label,
  on,
  onPress,
}: {
  hex: string;
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hitSlop={4}
      style={[styles.swatchRing, { borderColor: on ? c.label : 'transparent' }]}
    >
      <View style={[styles.swatch, { backgroundColor: hex }]}>
        {on ? <Check size={16} color="#ffffff" strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    marginHorizontal: space[8],
    paddingTop: space[24],
    paddingHorizontal: space[20],
    paddingBottom: space[12],
    borderRadius: 40,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardPreview: {
    alignSelf: 'center',
    width: 220,
    height: 128,
    borderRadius: 14,
    overflow: 'hidden',
    padding: 14,
    justifyContent: 'space-between',
  },
  accountPreview: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingHorizontal: space[4] },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  label: { marginTop: space[20], marginBottom: space[8], marginLeft: space[4] },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    marginTop: space[20],
    padding: 14,
    borderRadius: 14,
  },
  input: { height: 48, borderRadius: 14, paddingHorizontal: 16, fontSize: 17 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  swatchRing: { padding: 2, borderRadius: radius.capsule, borderWidth: 2 },
  swatch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  button: {
    flex: 1,
    height: 50,
    borderRadius: radius.capsule,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
