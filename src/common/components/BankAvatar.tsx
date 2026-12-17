import { View } from 'react-native';

import { bankColor, initial } from '@/common/theme/banks';
import type { Institution } from '@/common/types/api';

import { RemoteLogo } from './RemoteLogo';
import { Text } from './Text';

// Logo do banco (imageUrl do conector da Pluggy) ou a inicial na cor do banco.
export function BankAvatar({ institution, size = 36 }: { institution: Institution; size?: number }) {
  const name = institution.name || '?';
  const letter = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: institution.color ?? bankColor(name),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text variant={size >= 56 ? 'title2' : 'subheadlineBold'} tone="#ffffff">
        {initial(name)}
      </Text>
    </View>
  );
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}
    >
      {institution.imageUrl ? (
        <RemoteLogo uri={institution.imageUrl} size={size} fallback={letter} />
      ) : (
        letter
      )}
    </View>
  );
}
