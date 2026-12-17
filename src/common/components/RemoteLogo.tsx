import { type ReactNode, useState } from 'react';
import { Image } from 'react-native';
import { SvgUri } from 'react-native-svg';

// Logo remoto do banco (imageUrl do conector da Pluggy). A Pluggy costuma servir SVG,
// que o Image não desenha: nesse caso usamos o SvgUri. Se falhar, mostra `fallback`.
export function RemoteLogo({ uri, size, fallback }: { uri: string; size: number; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  if (/\.svg(\?|$)/i.test(uri)) {
    return <SvgUri uri={uri} width={size} height={size} onError={() => setFailed(true)} />;
  }
  return (
    <Image
      source={{ uri }}
      style={{ width: size, height: size }}
      resizeMode="contain"
      onError={() => setFailed(true)}
    />
  );
}
