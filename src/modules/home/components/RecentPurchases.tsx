import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';

import { GlassCard } from '@/common/components/Glass';
import { type Segment, SegmentedControl } from '@/common/components/SegmentedControl';
import { SkeletonRows } from '@/common/components/StateViews';
import { Text } from '@/common/components/Text';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { categoryLook } from '@/common/theme/categories';
import { margin, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import { shortDay } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import type { PurchaseMode } from '@/modules/cards/helpers/statement';

import type { RecentItem } from '../helpers/recent';

const SEGMENTS: readonly Segment<PurchaseMode>[] = [
  { id: 'recent', label: 'Mais recentes' },
  { id: 'top', label: 'Mais caras' },
];

// "Gastos do mês": Mais recentes / Mais caras, com 5 compras minhas nos cartões e saídas das contas.
export function RecentPurchases({
  items,
  mode,
  onModeChange,
  loading,
  hidden,
  onPressItem,
}: {
  items: readonly RecentItem[];
  mode: PurchaseMode;
  onModeChange: (m: PurchaseMode) => void;
  loading: boolean;
  hidden: boolean;
  onPressItem: (item: RecentItem) => void;
}) {
  const today = new Date();
  return (
    <View>
      <View style={{ paddingHorizontal: margin, paddingBottom: space[12] }}>
        <SegmentedControl
          segments={SEGMENTS}
          selected={mode}
          onChange={onModeChange}
          label="Ordenar gastos"
        />
      </View>
      <GlassCard style={{ marginHorizontal: margin }}>
        {loading && items.length === 0 ? (
          <SkeletonRows count={5} />
        ) : items.length === 0 ? (
          <Text variant="subheadline" muted style={{ textAlign: 'center', padding: space[24] }}>
            Nenhum gasto neste mês ainda.
          </Text>
        ) : (
          items.map((p, i) => (
            <PurchaseRow
              key={p.key}
              item={p}
              today={today}
              hidden={hidden}
              last={i === items.length - 1}
              onPress={() => onPressItem(p)}
            />
          ))
        )}
      </GlassCard>
    </View>
  );
}

function PurchaseRow({
  item,
  today,
  hidden,
  last,
  onPress,
}: {
  item: RecentItem;
  today: Date;
  hidden: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const looks = useLooks();
  const p = item.kind === 'card' ? item.p : item.t;
  const look = categoryLook(p.category);
  // Selo no canto: o cartão (degradê do banco) ou a conta (cor da conta).
  const source = item.kind === 'card' ? looks.card(item.p.card) : looks.account(item.account);
  const badge: readonly [string, string, ...string[]] =
    item.kind === 'card' ? looks.card(item.p.card).style.gradient : [source.color, source.color];
  const category =
    p.category && p.category !== 'Sem categoria' ? p.category : item.kind === 'card' ? 'Compra' : 'Saída';
  const sub = `${category} · ${source.title} · ${shortDay(p.date, today)}`;
  const amount = formatBRL(item.amount, hidden);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${p.description}, ${sub}, ${amount}`}
      style={({ pressed }) => [
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.separator },
        pressed && { backgroundColor: c.pressed },
      ]}
    >
      <View style={styles.iconWrap}>
        <View style={[styles.icon, { backgroundColor: look.color }]}>
          <look.Icon size={20} color="#ffffff" strokeWidth={2} />
        </View>
        <LinearGradient
          colors={badge}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.cardBadge, item.kind === 'account' && styles.accountBadge, { borderColor: c.bg }]}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1}>{p.description}</Text>
        <Text variant="footnote" muted numberOfLines={1}>
          {sub}
        </Text>
      </View>
      <Text variant="bodyBold" num>
        {amount}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[12],
    minHeight: 64,
    paddingVertical: space[12],
    paddingHorizontal: space[16],
  },
  iconWrap: { width: 40, height: 40 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cardBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 20,
    height: 13,
    borderRadius: 3,
    borderWidth: 1.5,
  },
  accountBadge: { width: 15, height: 15, borderRadius: 8 },
});
