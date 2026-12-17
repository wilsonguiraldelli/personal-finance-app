import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { IconTile } from './IconTile';
import { ListRow } from './ListRow';
import { Pill } from './Pill';
import { Text } from './Text';

// Lançamento: ícone da categoria, descrição, subtítulo, valor e, opcionalmente,
// uma etiqueta (ex.: "Adicional •• 1234") e uma legenda sob o valor (ex.: "Parcela 2/10").
// muted = compra que não entra nos meus gastos (texto em label2).
export function TransactionRow({
  title,
  subtitle,
  amount,
  color,
  Icon,
  badge,
  caption,
  muted,
  round,
  amountBold,
  amountTone,
  last,
  onPress,
}: {
  title: string;
  subtitle: string;
  amount: string;
  color: string;
  Icon: LucideIcon;
  badge?: string;
  caption?: string;
  muted?: boolean;
  round?: boolean;
  amountBold?: boolean;
  amountTone?: string;
  last?: boolean;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  return (
    <ListRow
      onPress={onPress}
      chevron={false}
      last={last}
      muted={muted}
      leading={
        <View style={{ opacity: muted ? 0.55 : 1 }}>
          <IconTile Icon={Icon} color={color} round={round} size={30} strokeWidth={round ? 2.6 : 2} />
        </View>
      }
      title={title}
      subtitle={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[8], flexWrap: 'wrap' }}>
          <Text variant="footnote" muted numberOfLines={1} style={{ flexShrink: 1 }}>
            {subtitle}
          </Text>
          {badge ? <Pill label={badge} /> : null}
        </View>
      }
      value={
        <View style={{ alignItems: 'flex-end', marginLeft: space[4], flexShrink: 0 }}>
          <Text
            variant={amountBold ? 'bodyBold' : 'body'}
            num
            numberOfLines={1}
            tone={amountTone ?? (muted ? c.label2 : undefined)}
          >
            {amount}
          </Text>
          {caption ? (
            <Text variant="caption" muted>
              {caption}
            </Text>
          ) : null}
        </View>
      }
    />
  );
}
