import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

// Ícone branco num quadrado (ou círculo) colorido.
export function IconTile({
  Icon,
  color,
  size = 30,
  round,
  iconColor = '#ffffff',
  strokeWidth = 2,
}: {
  Icon: LucideIcon;
  color: string;
  size?: number;
  round?: boolean;
  iconColor?: string;
  strokeWidth?: number;
}) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : Math.round(size * 0.28),
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon size={Math.round(size * 0.55)} color={iconColor} strokeWidth={strokeWidth} />
    </View>
  );
}
