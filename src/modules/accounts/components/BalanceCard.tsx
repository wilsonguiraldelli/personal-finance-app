import { GlassCard } from '@/common/components/Glass';
import { Text } from '@/common/components/Text';
import { margin, space } from '@/common/theme/tokens';
import { formatBRL } from '@/common/utils/money';

// Card de destaque com o saldo somado das contas.
export function BalanceCard({ total, note, hidden }: { total: number; note: string; hidden: boolean }) {
  return (
    <GlassCard highlight style={{ marginHorizontal: margin, marginTop: space[8], padding: space[20] }}>
      <Text variant="subheadline" muted>
        Saldo total
      </Text>
      <Text variant="largeTitle" num adjustsFontSizeToFit numberOfLines={1} style={{ marginTop: space[4] }}>
        {formatBRL(total, hidden)}
      </Text>
      <Text variant="footnote" muted style={{ marginTop: space[4] }}>
        {note}
      </Text>
    </GlassCard>
  );
}
