import { Landmark, type LucideIcon, TriangleAlert } from 'lucide-react-native';
import { type DimensionValue, Pressable, type StyleProp, View, type ViewStyle } from 'react-native';

import { margin, radius, space } from '@/common/theme/tokens';
import { useTheme } from '@/common/theme/useTheme';

import { GlassCard } from './Glass';
import { Text } from './Text';

export function Bone({ w, h, style }: { w: DimensionValue; h: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={[{ width: w, height: h, borderRadius: radius.capsule, backgroundColor: c.fill3 }, style]} />
  );
}

// Linhas de lista em esqueleto (dentro de um GlassCard).
export function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <View style={{ paddingVertical: space[8], paddingHorizontal: space[16] }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: space[12], height: 52 }}>
          <Bone w={36} h={36} />
          <View style={{ flex: 1, gap: 8 }}>
            <Bone w="60%" h={12} />
            <Bone w="40%" h={10} />
          </View>
          <Bone w={72} h={12} />
        </View>
      ))}
    </View>
  );
}

// Esqueleto enquanto os dados chegam.
export function Loading({ label = 'Carregando seus dados…' }: { label?: string }) {
  return (
    <View
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={{ gap: space[12], paddingHorizontal: margin }}
    >
      <View style={{ alignItems: 'center', paddingVertical: space[8] }}>
        <Bone w={238} h={44} />
      </View>
      {[140, 120].map((w) => (
        <GlassCard key={w} style={{ padding: space[20] }}>
          <Bone w={w} h={14} />
          <Bone w={210} h={34} style={{ marginTop: space[16] }} />
          <Bone w={180} h={12} style={{ marginTop: space[12] }} />
        </GlassCard>
      ))}
      <GlassCard>
        <SkeletonRows />
      </GlassCard>
      <Text variant="footnote" muted style={{ textAlign: 'center', marginTop: space[4] }}>
        {label}
      </Text>
    </View>
  );
}

function Notice({
  Icon,
  tone,
  title,
  message,
  action,
  alert,
}: {
  Icon: LucideIcon;
  tone: string;
  title: string;
  message: string;
  action?: { label: string; onPress: () => void };
  alert?: boolean;
}) {
  const { c } = useTheme();
  return (
    <View
      accessibilityRole={alert ? 'alert' : undefined}
      style={{ alignItems: 'center', gap: space[12], paddingHorizontal: space[32], paddingTop: 120 }}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: c.fill3,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={36} color={tone} strokeWidth={1.8} />
      </View>
      <Text variant="title3" style={{ marginTop: space[8], textAlign: 'center' }}>
        {title}
      </Text>
      <Text variant="subheadline" muted style={{ textAlign: 'center' }}>
        {message}
      </Text>
      {action ? <CapsuleButton label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

export function ErrorState({
  title = 'Não foi possível atualizar',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  const { c } = useTheme();
  return (
    <Notice
      Icon={TriangleAlert}
      tone={c.red}
      title={title}
      message={message}
      action={{ label: 'Tentar de novo', onPress: onRetry }}
      alert
    />
  );
}

export function Empty({
  title,
  message,
  Icon = Landmark,
}: {
  title: string;
  message: string;
  Icon?: LucideIcon;
}) {
  const { c } = useTheme();
  return <Notice Icon={Icon} tone={c.label2} title={title} message={message} />;
}

// Botão em cápsula, cor sólida (sem degradê).
export function CapsuleButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        marginTop: space[12],
        minHeight: 50,
        paddingHorizontal: space[24],
        borderRadius: radius.capsule,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.accentSoft,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Text variant="headline" tone={c.accentText}>
        {label}
      </Text>
    </Pressable>
  );
}

// Aviso discreto quando a atualização falhou mas ainda há dados na tela.
export function StaleBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onRetry}
      accessibilityRole="button"
      style={{ marginHorizontal: margin, marginBottom: space[8] }}
    >
      <GlassCard style={{ flexDirection: 'row', alignItems: 'center', gap: space[8], padding: space[12] }}>
        <TriangleAlert size={18} color={c.orange} />
        <Text variant="footnote" style={{ flex: 1 }}>
          {message} Toque para tentar de novo.
        </Text>
      </GlassCard>
    </Pressable>
  );
}
