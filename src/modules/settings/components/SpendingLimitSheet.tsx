import { BlurView } from 'expo-blur';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/common/components/Text';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { daysLeftInMonth, endOfMonthLabel } from '@/common/utils/dates';
import { moneyInput, parseMoney } from '@/common/utils/money';

import { LIMIT_COPY, type LimitKind, limitHint } from '../helpers/limit';

// Formulário do limite de gastos, numa folha que sobe de baixo.
// kind = limite dos cartões ou das contas; spent = gastos desse tipo no mês atual (para a dica).
export function SpendingLimitSheet({
  kind,
  visible,
  limit,
  spent,
  onClose,
  onSave,
}: {
  kind: LimitKind;
  visible: boolean;
  limit: number | null;
  spent: number | null;
  onClose: () => void;
  onSave: (v: number) => Promise<void>;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      {visible ? <Sheet kind={kind} limit={limit} spent={spent} onClose={onClose} onSave={onSave} /> : null}
    </Modal>
  );
}

function Sheet({
  kind,
  limit,
  spent,
  onClose,
  onSave,
}: {
  kind: LimitKind;
  limit: number | null;
  spent: number | null;
  onClose: () => void;
  onSave: (v: number) => Promise<void>;
}) {
  const { c, scheme, type } = useTheme();
  const copy = LIMIT_COPY[kind];
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState(limit != null ? moneyInput(limit) : '');
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const value = parseMoney(draft);
  const invalid = draft.trim() !== '' && value == null;
  const today = new Date();

  const save = async () => {
    if (value == null) return;
    setSaving(true);
    setFailed(false);
    try {
      await onSave(value);
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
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
        <Text
          variant="title3"
          accessibilityRole="header"
          style={{ textAlign: 'center', marginBottom: space[4] }}
        >
          {copy.title}
        </Text>
        <Text variant="subheadline" muted style={{ textAlign: 'center', marginBottom: 18 }}>
          {copy.question}
        </Text>

        <View style={[styles.field, { backgroundColor: c.fill3 }]}>
          <Text variant="title3" muted>
            R$
          </Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={c.label3}
            accessibilityLabel="Valor do limite"
            autoFocus
            selectionColor={c.accent}
            style={[type.amount, styles.input, { color: c.label }]}
          />
        </View>

        <View style={styles.presets}>
          {copy.presets.map((p) => (
            <Pressable
              key={p}
              onPress={() => setDraft(moneyInput(p))}
              accessibilityRole="button"
              accessibilityLabel={`${p / 1000} mil reais`}
              style={({ pressed }) => [
                styles.preset,
                { backgroundColor: c.fill3, opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text variant="subheadlineBold">{p / 1000} mil</Text>
            </Pressable>
          ))}
        </View>

        <Text
          variant="footnote"
          tone={invalid || failed ? c.red : c.label2}
          accessibilityLiveRegion="polite"
          style={{ textAlign: 'center', marginTop: 14, marginBottom: 18, marginHorizontal: space[4] }}
        >
          {failed
            ? 'Não foi possível salvar. Tente de novo.'
            : invalid
              ? 'Digite um valor maior que zero, por exemplo 8.000.'
              : limitHint(value, spent, daysLeftInMonth(today), endOfMonthLabel(today))}
        </Text>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: c.fill3, opacity: pressed ? 0.7 : 1 }]}
          >
            <Text variant="headline">Cancelar</Text>
          </Pressable>
          <Pressable
            onPress={() => void save()}
            disabled={value == null || saving}
            accessibilityRole="button"
            accessibilityState={{ disabled: value == null || saving }}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: c.accent, opacity: value == null || saving ? 0.4 : pressed ? 0.8 : 1 },
            ]}
          >
            <Text variant="headline" tone={c.onAccent}>
              Salvar
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  panel: {
    marginHorizontal: space[8],
    paddingTop: space[24],
    paddingHorizontal: space[20],
    paddingBottom: space[20],
    borderRadius: 40,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[8],
    height: 60,
    paddingHorizontal: 18,
    borderRadius: 18,
  },
  input: { flex: 1, minWidth: 0, fontSize: 30, lineHeight: 36, paddingVertical: 0 },
  presets: { flexDirection: 'row', gap: space[8], marginTop: space[12] },
  preset: {
    flex: 1,
    height: 36,
    borderRadius: radius.capsule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: radius.capsule,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
