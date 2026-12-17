// Credenciais da Pluggy de quem usa o app: validação, leitura do que está salvo e cabeçalhos.
// Ficam no Keychain/Keystore (expo-secure-store) e vão ao backend em cabeçalhos, por HTTPS.
// Arquivo puro.

export type PluggyCredentials = {
  clientId: string;
  clientSecret: string;
  itemIds: string[];
  // Finais (4 dígitos) dos seus cartões: num cartão com adicionais, "meus gastos" conta só esses.
  ownCards: string[];
};

export type CredentialsDraft = { clientId: string; clientSecret: string; itemIds: string; ownCards: string };

export type Validation = { ok: true; value: PluggyCredentials } | { ok: false; error: string };

// Separa por vírgula, espaço ou linha; tira vazios e repetidos.
export function parseList(raw: string): string[] {
  return [...new Set(raw.split(/[\s,;]+/).filter(Boolean))];
}

export function validateCredentials(d: CredentialsDraft): Validation {
  const clientId = d.clientId.trim();
  const clientSecret = d.clientSecret.trim();
  const itemIds = parseList(d.itemIds);
  const ownCards = parseList(d.ownCards);
  if (!clientId) return { ok: false, error: 'Informe o client ID.' };
  if (!clientSecret) return { ok: false, error: 'Informe o client secret.' };
  if (itemIds.length === 0) return { ok: false, error: 'Informe pelo menos um Item ID.' };
  if (ownCards.some((n) => !/^\d{4}$/.test(n))) {
    return { ok: false, error: 'Os finais dos cartões têm 4 dígitos (ex.: 5623, 6071).' };
  }
  return { ok: true, value: { clientId, clientSecret, itemIds, ownCards } };
}

function strings(v: unknown): string[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v) || !v.every((x): x is string => typeof x === 'string')) return null;
  return v;
}

// Lê o JSON salvo no Keychain. Incompleto ou inválido: null (o app pede a configuração de novo).
export function decodeStored(raw: string | null): PluggyCredentials | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object') return null;
  const o = parsed as Record<string, unknown>;
  const itemIds = strings(o.itemIds);
  const ownCards = strings(o.ownCards);
  if (typeof o.clientId !== 'string' || typeof o.clientSecret !== 'string' || !itemIds || !ownCards)
    return null;
  const v = validateCredentials({
    clientId: o.clientId,
    clientSecret: o.clientSecret,
    itemIds: itemIds.join(','),
    ownCards: ownCards.join(','),
  });
  return v.ok ? v.value : null;
}

export function credentialHeaders(c: PluggyCredentials): Record<string, string> {
  return {
    'X-Pluggy-Client-Id': c.clientId,
    'X-Pluggy-Client-Secret': c.clientSecret,
    'X-Pluggy-Item-Ids': c.itemIds.join(','),
    ...(c.ownCards.length > 0 ? { 'X-Own-Card-Numbers': c.ownCards.join(',') } : {}),
  };
}
