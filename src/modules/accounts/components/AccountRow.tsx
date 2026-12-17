import { View } from 'react-native';

import { BankAvatar } from '@/common/components/BankAvatar';
import { ListRow } from '@/common/components/ListRow';
import { Text } from '@/common/components/Text';
import { useLooks } from '@/common/db/useDisplayPrefs';
import type { BankAccount } from '@/common/types/api';
import { formatBRL } from '@/common/utils/money';
import { EditLookButton } from '@/modules/settings/components/EditLookButton';

import { subtypeLabel } from '../helpers/groupAccounts';

export function AccountRow({
  account,
  hidden,
  last,
  onPress,
}: {
  account: BankAccount;
  hidden: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const look = useLooks().account(account);
  const bankName = account.institution.name || account.name;
  const bank = look.title;
  const sub = [account.name !== bankName ? account.name : subtypeLabel(account.subtype), account.number]
    .concat(look.onHome ? [] : ['Fora do Resumo'])
    .filter(Boolean)
    .join(' · ');
  return (
    <ListRow
      minHeight={64}
      leading={
        <BankAvatar
          institution={{
            name: bank,
            imageUrl: look.custom ? null : account.institution.imageUrl,
            color: look.color,
          }}
          size={40}
        />
      }
      title={bank}
      subtitle={sub}
      value={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text num>{formatBRL(account.balance, hidden)}</Text>
          <EditLookButton target={{ kind: 'account', account }} size={18} />
        </View>
      }
      chevron={false}
      onPress={onPress}
      last={last}
      accessibilityLabel={`${bank}, ${sub}, saldo ${formatBRL(account.balance, hidden)}. Ver extrato`}
    />
  );
}
