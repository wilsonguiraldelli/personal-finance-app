import { View } from 'react-native';

import { BILL_STATUS_LABEL } from '@/common/helpers/billStatus';
import type { BillStatus } from '@/common/types/api';
import { radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';
import type { Palette } from '@/common/theme/tokens';

import { Text } from './Text';

// Etiqueta em cápsula com uma bolinha colorida (status).
export function Pill({ label, dot }: { label: string; dot?: string }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 24,
        paddingHorizontal: space[8],
        borderRadius: radius.capsule,
        backgroundColor: c.fill3,
        alignSelf: 'flex-start',
      }}
    >
      {dot ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} /> : null}
      <Text variant="captionBold">{label}</Text>
    </View>
  );
}

export function billStatusColor(status: BillStatus, c: Palette): string {
  return status === 'open' ? c.blue : status === 'closed' ? c.orange : c.gray;
}

export function StatusPill({ status }: { status: BillStatus }) {
  const { c } = useTheme();
  return <Pill label={BILL_STATUS_LABEL[status]} dot={billStatusColor(status, c)} />;
}
