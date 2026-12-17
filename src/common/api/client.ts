import { credentialHeaders, type PluggyCredentials } from '@/common/helpers/credentials';

import { API_TOKEN, API_URL } from './config';

// Credenciais da Pluggy em uso (carregadas do Keychain na abertura do app).
let current: PluggyCredentials | null = null;

export function setApiCredentials(c: PluggyCredentials | null): void {
  current = c;
}

function headers(creds: PluggyCredentials | null = current): Record<string, string> {
  return {
    Accept: 'application/json',
    ...(API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {}),
    ...(creds ? credentialHeaders(creds) : {}),
  };
}

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function messageOf(body: unknown): string | null {
  if (body !== null && typeof body === 'object' && 'message' in body) {
    const m = (body as { message: unknown }).message;
    return typeof m === 'string' && m ? m : null;
  }
  return null;
}

// GET tipado. O backend responde { data, code } ou { message, error, code };
// `decode` converte `data` no tipo do app na hora. `creds` testa outras credenciais (tela de configuração).
export async function apiGet<T>(
  path: string,
  decode: (raw: unknown) => T,
  signal?: AbortSignal,
  creds?: PluggyCredentials,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, { headers: headers(creds), signal });
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw e;
    throw new ApiError(`Sem conexão com o servidor (${API_URL}).`, 0);
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(messageOf(body) ?? `Erro ${res.status} no servidor.`, res.status);
  }
  const data = body !== null && typeof body === 'object' && 'data' in body ? body.data : undefined;
  return decode(data);
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  return 'Verifique sua conexão e se o servidor está no ar.';
}
