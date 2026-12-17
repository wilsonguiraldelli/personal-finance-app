// Cor e tipo de cada categoria, pelo nome em português que a Pluggy devolve. Arquivo puro.
// Cores vivas e iguais nos dois temas (o ícone é branco sobre a cor).
export const CATEGORY_COLORS = {
  green: '#22C55E',
  orange: '#FF7A00',
  amber: '#F5A300',
  blue: '#2563EB',
  fuchsia: '#D946EF',
  sky: '#0EA5E9',
  rose: '#F43F5E',
  emerald: '#10B981',
  cyan: '#06B6D4',
  teal: '#14B8A6',
  indigo: '#6366F1',
  violet: '#8B5CF6',
  pink: '#EC4899',
  purple: '#A855F7',
  tangerine: '#FB6A2C',
  azure: '#3B82F6',
  red: '#EF2B2B',
  lime: '#65C11A',
} as const;

type Tone = keyof typeof CATEGORY_COLORS;
const K = CATEGORY_COLORS;

export type CategoryKind =
  | 'groceries'
  | 'fuel'
  | 'food'
  | 'transport'
  | 'digital'
  | 'phone'
  | 'health'
  | 'fitness'
  | 'travel'
  | 'home'
  | 'education'
  | 'leisure'
  | 'clothing'
  | 'electronics'
  | 'pets'
  | 'transfer'
  | 'fees'
  | 'shopping'
  | 'other';

const RULES: readonly [RegExp, CategoryKind, Tone][] = [
  [/supermercad|mercado|grocer|hortifr|a[cç]ougue/i, 'groceries', 'green'],
  [/combust|posto|gasolina/i, 'fuel', 'amber'],
  [/aliment|restaurant|comida|bebida|delivery|lanche|padaria|caf[eé]|\bbar/i, 'food', 'orange'],
  [/transport|t[aá]xi|aplicativo|estacion|ped[aá]gio|ve[ií]cul|autom[oó]v|oficina/i, 'transport', 'blue'],
  [/streaming|assinatura|digita|m[uú]sica|v[ií]deo/i, 'digital', 'fuchsia'],
  [/telecom|celular|telefon|internet/i, 'phone', 'sky'],
  [/farm[aá]c|drogaria|sa[uú]de|m[eé]dic|hospital|dent|[oó]tica/i, 'health', 'rose'],
  [/academia|fitness|bem-estar|esport/i, 'fitness', 'emerald'],
  [/viage|hotel|hosped|a[eé]re|turism/i, 'travel', 'cyan'],
  [/moradia|casa|aluguel|condom[ií]n|energia|[aá]gua|g[aá]s|habita|dom[eé]stic|decora/i, 'home', 'teal'],
  [/educa|livr|curso|escola|faculdade/i, 'education', 'indigo'],
  [/lazer|entreten|cultura|jogo|game|aposta|cinema|show/i, 'leisure', 'violet'],
  [/vestu|roupa|cal[cç]ad|acess[oó]ri|moda/i, 'clothing', 'pink'],
  [/eletr[oô]n|inform[aá]tic|computador/i, 'electronics', 'purple'],
  [/pet|animal|veterin/i, 'pets', 'tangerine'],
  [/transfer|pix|mesma titularidade|mesma pessoa/i, 'transfer', 'azure'],
  [/imposto|tarifa|taxa|juros|obriga|seguro|empr[eé]stimo|financ|multa/i, 'fees', 'red'],
  [/compra|shopping|loja|online|escrit[oó]rio|presente/i, 'shopping', 'lime'],
];

const FALLBACK: readonly Tone[] = [
  'indigo',
  'teal',
  'pink',
  'amber',
  'sky',
  'violet',
  'emerald',
  'tangerine',
];

// Categoria desconhecida também ganha uma cor viva, sempre a mesma para o mesmo nome.
export function categoryTone(name: string): { kind: CategoryKind; color: string } {
  for (const [re, kind, tone] of RULES) if (re.test(name)) return { kind, color: K[tone] };
  let h = 0;
  for (const ch of name) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return { kind: 'other', color: K[FALLBACK[h % FALLBACK.length] ?? 'indigo'] };
}

// Cores distintas para as fatias da rosca, respeitando a cor da categoria quando dá.
export function donutColors(names: readonly string[]): string[] {
  const all = Object.values(K);
  const used = new Set<string>();
  return names.map((n) => {
    let color: string = categoryTone(n).color;
    if (used.has(color)) color = all.find((x) => !used.has(x)) ?? color;
    used.add(color);
    return color;
  });
}
