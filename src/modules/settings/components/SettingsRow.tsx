import type { LucideIcon } from 'lucide-react-native';
import { Switch } from 'react-native';

import { IconTile } from '@/common/components/IconTile';
import { ListRow } from '@/common/components/ListRow';
import { Text } from '@/common/components/Text';
import { useTheme } from '@/common/theme/useTheme';

type Props = {
  Icon: LucideIcon;
  color: string;
  title: string;
  last?: boolean;
} & (
  | { kind: 'link'; detail?: string; onPress: () => void }
  | { kind: 'toggle'; value: boolean; onChange: (v: boolean) => void }
);

// Linha de configuração: ícone colorido, título e um valor com seta ou um interruptor.
export function SettingsRow(props: Props) {
  const { c } = useTheme();
  const leading = <IconTile Icon={props.Icon} color={props.color} size={30} />;
  if (props.kind === 'toggle') {
    return (
      <ListRow
        leading={leading}
        title={props.title}
        last={props.last}
        value={
          <Switch
            value={props.value}
            onValueChange={props.onChange}
            trackColor={{ true: c.accent, false: c.fill3 }}
            thumbColor="#ffffff"
            ios_backgroundColor={c.fill3}
            accessibilityLabel={props.title}
          />
        }
      />
    );
  }
  return (
    <ListRow
      leading={leading}
      title={props.title}
      last={props.last}
      onPress={props.onPress}
      value={
        props.detail ? (
          <Text muted num>
            {props.detail}
          </Text>
        ) : undefined
      }
    />
  );
}
