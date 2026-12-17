import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/common/theme/useTheme';

// Abas nativas: no iOS 26 a barra já vem em Liquid Glass. Ícones em SF Symbols (iOS) e Material (Android).
export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <NativeTabs
      tintColor={c.accentText}
      backgroundColor={c.bg}
      iconColor={{ default: c.label2, selected: c.accentText }}
      labelStyle={{ default: { color: c.label2 }, selected: { color: c.accentText } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        <NativeTabs.Trigger.Label>Resumo</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cartoes">
        <NativeTabs.Trigger.Icon sf="creditcard.fill" md="credit_card" />
        <NativeTabs.Trigger.Label>Cartões</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="contas">
        <NativeTabs.Trigger.Icon sf="building.columns.fill" md="account_balance" />
        <NativeTabs.Trigger.Label>Contas</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="perfil">
        <NativeTabs.Trigger.Icon sf="person.crop.circle.fill" md="person" />
        <NativeTabs.Trigger.Label>Perfil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
