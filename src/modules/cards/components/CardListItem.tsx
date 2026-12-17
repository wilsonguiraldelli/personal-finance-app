import { Pressable, View } from 'react-native';

import { BankAvatar } from '@/common/components/BankAvatar';
import { GlassCard } from '@/common/components/Glass';
import { StatusPill } from '@/common/components/Pill';
import { ProgressBar } from '@/common/components/ProgressBar';
import { useLooks } from '@/common/db/useDisplayPrefs';
import { Text } from '@/common/components/Text';
import { share } from '@/common/helpers/math';
import { last4 } from '@/common/theme/banks';
import { space } from '@/common/theme/tokens';
import { shortDate } from '@/common/utils/dates';
import { formatBRL } from '@/common/utils/money';
import { EditLookButton } from '@/modules/settings/components/EditLookButton';

import type { MonthBill } from '../helpers/bills';

// Cartão na lista da aba Cartões: banco, final, status, meus gastos e uso do limite.
export function CardListItem({
  row,
  hidden,
  onPress,
}: {
  row: MonthBill;
  hidden: boolean;
  onPress: () => void;
}) {
  const { card, bill } = row;
  const limit = card.creditLimit;
  const free = card.availableLimit;
  const used = limit != null && free != null ? limit - free : null;
  const look = useLooks().card(card);
  const name = look.fullTitle;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, final ${last4(card.number)}, ${formatBRL(row.mine, hidden)}. Ver fatura`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <GlassCard style={{ paddingTop: space[16], paddingHorizontal: space[20], paddingBottom: space[20] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[12] }}>
          <BankAvatar
            institution={
              look.custom ? { name: look.title, imageUrl: null, color: look.color } : card.institution
            }
          />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="headline" numberOfLines={1}>
              {name}
            </Text>
            <Text variant="footnote" muted>
              Final {last4(card.number)}
              {look.onHome ? '' : ' · Fora do Resumo'}
            </Text>
          </View>
          {bill ? <StatusPill status={bill.status} /> : null}
          <EditLookButton target={{ kind: 'card', card }} size={18} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginTop: space[16],
          }}
        >
          <View>
            <Text variant="title2" num>
              {formatBRL(row.mine, hidden)}
            </Text>
            {card.filterApplies && bill ? (
              <Text variant="caption" muted num>
                Fatura total {formatBRL(row.total, hidden)}
              </Text>
            ) : null}
          </View>
          <Text variant="footnote" muted>
            {bill?.dueDate ? `Vence ${shortDate(bill.dueDate)}` : bill ? '' : 'Sem fatura neste mês'}
          </Text>
        </View>
        {limit != null && used != null ? (
          <>
            <View style={{ marginTop: space[12] }}>
              <ProgressBar
                value={share(used, limit)}
                label={`Limite usado: ${Math.round(share(used, limit) * 100)}% de ${formatBRL(limit, hidden)}`}
              />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space[8] }}>
              <Text variant="caption" muted num>
                Usado {formatBRL(used, hidden)}
              </Text>
              <Text variant="caption" muted num>
                Disponível {formatBRL(free ?? 0, hidden)}
              </Text>
            </View>
          </>
        ) : null}
      </GlassCard>
    </Pressable>
  );
}
