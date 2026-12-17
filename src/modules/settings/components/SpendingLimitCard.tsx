import { CreditCard, Landmark, type LucideIcon, Pencil } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/common/components/Glass';
import { IconTile } from '@/common/components/IconTile';
import { ProgressBar } from '@/common/components/ProgressBar';
import { Text } from '@/common/components/Text';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { formatBRL, formatBRLShort } from '@/common/utils/money';

import { LIMIT_COPY, type LimitKind, limitStatus } from '../helpers/limit';

export type LimitLine = { limit: number | null; spent: number | null };

// "Limites do mês" no Resumo, na largura toda: um bloco para os cartões e outro para as contas,
// cada um com a barra, o restante e o valor por dia. O lápis de cada bloco abre o formulário dele.
export function SpendingLimitCard({
  cards,
  accounts,
  daysLeft,
  hidden,
  onEdit,
}: {
  cards: LimitLine;
  accounts: LimitLine; // spent null enquanto carrega ou se falhar
  daysLeft: number;
  hidden: boolean;
  onEdit: (kind: LimitKind) => void;
}) {
  const { c } = useTheme();
  return (
    <GlassCard style={styles.tile}>
      <Text variant="headline" accessibilityRole="header">
        Limites do mês
      </Text>
      <LimitBlock
        kind="cards"
        Icon={CreditCard}
        line={cards}
        daysLeft={daysLeft}
        hidden={hidden}
        onEdit={onEdit}
      />
      <View style={[styles.sep, { backgroundColor: c.separator }]} />
      <LimitBlock
        kind="accounts"
        Icon={Landmark}
        line={accounts}
        daysLeft={daysLeft}
        hidden={hidden}
        onEdit={onEdit}
      />
    </GlassCard>
  );
}

function LimitBlock({
  kind,
  Icon,
  line,
  daysLeft,
  hidden,
  onEdit,
}: {
  kind: LimitKind;
  Icon: LucideIcon;
  line: LimitLine;
  daysLeft: number;
  hidden: boolean;
  onEdit: (kind: LimitKind) => void;
}) {
  const { c } = useTheme();
  const copy = LIMIT_COPY[kind];
  const spent = line.spent ?? 0;
  const s = limitStatus(line.limit, spent, daysLeft);

  const head = (title: string) => (
    <View style={styles.header}>
      <IconTile Icon={Icon} color={c.accent} iconColor={c.onAccent} size={28} />
      <Text variant="subheadline" muted style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </Text>
      <Pressable
        onPress={() => onEdit(kind)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${line.limit == null ? 'Definir' : 'Editar'} ${copy.title.toLowerCase()}`}
        style={[styles.pencil, { backgroundColor: c.fill3 }]}
      >
        <Pencil size={15} color={c.label2} strokeWidth={2.2} />
      </Pressable>
    </View>
  );

  if (s.kind === 'unset' || line.limit == null) {
    return (
      <Pressable onPress={() => onEdit(kind)} accessibilityRole="button" style={styles.block}>
        {head(copy.label)}
        <Text variant="bodyBold" tone={c.accentText} style={{ marginTop: space[8] }}>
          Definir limite
        </Text>
        <Text variant="footnote" muted>
          {line.spent == null ? 'Gastos ainda carregando.' : `Gasto no mês: ${formatBRL(spent, hidden)}`}
        </Text>
      </Pressable>
    );
  }

  const daily =
    s.kind === 'over'
      ? 'Sem saldo para gastar'
      : s.perDay == null
        ? 'Mês encerrado'
        : `${formatBRL(s.perDay, hidden)} por dia`;
  return (
    <View style={styles.block}>
      {head(`${copy.label} · ${s.kind === 'over' ? 'acima do limite' : 'restante'}`)}
      <View style={styles.amountRow}>
        <Text
          variant="amountSm"
          num
          tone={s.kind === 'over' ? c.red : undefined}
          adjustsFontSizeToFit
          numberOfLines={1}
          style={{ flexShrink: 1 }}
        >
          {line.spent == null ? '—' : formatBRL(Math.abs(s.remaining), hidden)}
        </Text>
        <Text variant="caption" muted numberOfLines={1}>
          {formatBRLShort(spent, hidden)} de {formatBRLShort(line.limit, hidden)}
        </Text>
      </View>
      <View style={{ marginTop: space[8] }}>
        <ProgressBar
          value={s.kind === 'over' ? 1.01 : s.pct}
          label={`${Math.round(s.pct * 100)}% do limite ${kind === 'cards' ? 'dos cartões' : 'das contas'} usado`}
        />
      </View>
      <Text variant="footnoteBold" num style={{ marginTop: space[8] }} numberOfLines={1}>
        {daily}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { padding: space[16], borderRadius: radius.md + 4 },
  block: { paddingTop: space[12] },
  sep: { height: StyleSheet.hairlineWidth, marginTop: space[16] },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space[8],
    marginTop: space[8],
  },
  pencil: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
