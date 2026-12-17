import { Pencil } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { useTheme } from '@/common/theme/useTheme';

import { LookSheet, type LookTarget } from './LookSheet';

// Botão de lápis (topo do detalhe e listas de Cartões e Contas): abre o formulário de nome, cor e Resumo.
export function EditLookButton({ target, size = 20 }: { target: LookTarget; size?: number }) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={target.kind === 'card' ? 'Personalizar cartão' : 'Personalizar conta'}
        hitSlop={10}
        style={({ pressed }) => ({ padding: 4, opacity: pressed ? 0.5 : 1 })}
      >
        <Pencil size={size} color={c.accentText} strokeWidth={2} />
      </Pressable>
      <LookSheet target={open ? target : null} onClose={() => setOpen(false)} />
    </>
  );
}
