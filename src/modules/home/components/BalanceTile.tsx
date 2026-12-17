import { ChevronRight, Landmark } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/common/components/Glass';
import { IconTile } from '@/common/components/IconTile';
import { Text } from '@/common/components/Text';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { formatBRL } from '@/common/utils/money';

// "Saldo em contas" no Resumo, na largura toda, com o que saiu das contas no mês
// (sem transferências entre suas contas). Toque abre a aba Contas.
export function BalanceTile({
  total,
  note,
  spent,
  monthName,
  hidden,
  onPress,
  onSpentPress,
}: {
  total: number | null;
  note: string;
  spent: number | null; // null enquanto carrega ou se falhar
  monthName: string; // "dezembro"
  hidden: boolean;
  onPress: () => void;
  onSpentPress: () => void; // abre a página do que saiu das contas
}) {
  const { c } = useTheme();
  const value = total == null ? '—' : formatBRL(total, hidden);
  const out = spent == null ? '—' : formatBRL(spent, hidden);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Saldo em contas, ${value}. Ver contas`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <GlassCard style={styles.tile}>
        <View style={styles.top}>
          <IconTile Icon={Landmark} color={c.green} size={32} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="subheadline" muted>
              Saldo em contas
            </Text>
            <Text variant="amountSm" num adjustsFontSizeToFit numberOfLines={1}>
              {value}
            </Text>
            <Text variant="footnote" muted numberOfLines={1}>
              {note}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={onSpentPress}
          accessibilityRole="button"
          accessibilityLabel={`Saiu em ${monthName}, ${out}. Ver o que entrou no total`}
          hitSlop={4}
          style={({ pressed }) => [styles.out, { borderTopColor: c.separator, opacity: pressed ? 0.6 : 1 }]}
        >
          <Text variant="subheadline" muted numberOfLines={1} style={{ flexShrink: 1 }}>
            Saiu em {monthName}
          </Text>
          <View style={styles.value}>
            <Text variant="headline" num numberOfLines={1}>
              {out}
            </Text>
            <ChevronRight size={18} color={c.label3} strokeWidth={2.4} />
          </View>
        </Pressable>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { padding: space[16], borderRadius: radius.md + 4 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space[12] },
  value: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  out: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[12],
    marginTop: space[12],
    paddingTop: space[12],
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
