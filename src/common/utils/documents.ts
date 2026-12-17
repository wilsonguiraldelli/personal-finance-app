// CPF, CNPJ e nomes de banco para as telas de detalhe. Arquivo puro.

// "12345678000199" → "12.345.678/0001-99". Outros formatos voltam como vieram.
export function formatCnpj(cnpj: string): string {
  const d = cnpj.replace(/\D/g, '');
  if (d.length !== 14) return cnpj;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

// CPF mascarado como nos comprovantes de Pix: "***.456.789-**".
export function maskCpf(cpf: string): string {
  const d = cpf.replace(/\D/g, '');
  if (d.length === 11) return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
  return cpf;
}

export function formatDocument(type: string | null, value: string): string {
  const digits = value.replace(/\D/g, '').length;
  const t = type?.toUpperCase() ?? (digits === 14 ? 'CNPJ' : digits === 11 ? 'CPF' : '');
  if (t === 'CNPJ') return `CNPJ ${formatCnpj(value)}`;
  if (t === 'CPF') return `CPF ${maskCpf(value)}`;
  return value;
}

// Código COMPE → nome. Os mais comuns; os outros aparecem como "Banco 123".
const BANKS: Record<string, string> = {
  '1': 'Banco do Brasil',
  '33': 'Santander',
  '77': 'Inter',
  '104': 'Caixa',
  '208': 'BTG Pactual',
  '212': 'Banco Original',
  '237': 'Bradesco',
  '260': 'Nubank',
  '290': 'PagBank',
  '323': 'Mercado Pago',
  '336': 'C6 Bank',
  '341': 'Itaú',
  '380': 'PicPay',
  '403': 'Cora',
  '422': 'Safra',
  '748': 'Sicredi',
  '756': 'Sicoob',
};

export function bankName(code: string): string {
  const key = String(Number(code.replace(/\D/g, '')) || code);
  return BANKS[key] ?? `Banco ${code}`;
}
