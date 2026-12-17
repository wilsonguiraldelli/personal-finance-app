// Tipos da API (backend Go, módulos accounts e cards). O JSON vem em snake_case;
// os decodificadores de common/api/decoders.ts convertem para estes tipos em camelCase.

export type Institution = {
  name: string;
  imageUrl: string | null;
  // Cor do conector na Pluggy, "#820ad1".
  color: string | null;
};

export type BillStatus = 'open' | 'closed' | 'past';

// Fatura. A aberta pode ter id "open". refMonth (AAAA-MM) é o mês anterior ao vencimento.
export type Bill = {
  id: string;
  refMonth: string;
  status: BillStatus;
  dueDate: string | null;
  closingDate: string | null;
  // Total da Pluggy (inclui adicionais).
  amount: number;
  // Só os cartões do Wilson. Igual a amount quando o filtro não se aplica.
  mine: number;
  minimumPayment: number | null;
};

export type Card = {
  id: string;
  name: string;
  number: string;
  brand: string;
  institution: Institution;
  creditLimit: number | null;
  availableLimit: number | null;
  // true quando alguma compra traz um dos finais dos seus cartões (configuração da Pluggy): há adicionais neste cartão.
  filterApplies: boolean;
  bills: Bill[];
};

export type Installment = { number: number; total: number };

export type CardTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  categoryGroup: string;
  categoryGroupName: string;
  inflow: boolean;
  installment: Installment | null;
  cardLast4: string;
  isMine: boolean;
  // Detalhes da compra (página da compra). null quando a Pluggy não manda.
  pending: boolean;
  purchaseDate: string | null;
  purchaseTotal: number | null;
  merchantName: string | null;
  merchantCnpj: string | null;
};

export type CategoryTotal = { id: string; name: string; amount: number; share: number };

export type CardStatement = {
  card: Card;
  bill: Bill;
  mine: number;
  total: number;
  purchasesCount: number;
  categories: CategoryTotal[];
  transactions: CardTransaction[];
};

export type BankAccount = {
  id: string;
  name: string;
  number: string;
  subtype: string;
  balance: number;
  institution: Institution;
};

export type Connection = {
  id: string;
  name: string;
  imageUrl: string | null;
  status: string;
  updatedAt: string | null;
};

export type AccountsOverview = {
  total: number;
  accounts: BankAccount[];
  connections: Connection[];
};

// Quem pagou (numa entrada) ou quem recebeu (numa saída).
export type Counterparty = {
  name: string;
  documentType: string | null;
  document: string | null;
  bank: string | null; // código COMPE
  branch: string | null;
  account: string | null;
};

export type Payment = {
  method: string | null; // PIX, TED, BOLETO...
  reference: string | null;
  reason: string | null;
  counterparty: Counterparty | null;
};

export type AccountTransaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  inflow: boolean;
  // Detalhes da operação (página da operação). null quando o banco não manda.
  pending: boolean;
  descriptionRaw: string | null;
  balance: number | null; // saldo depois da operação
  operationType: string | null;
  payment: Payment | null;
  // Por que a saída não entra nos gastos do mês; null = entra.
  notSpending: NotSpending | null;
};

export type NotSpending = 'own_transfer' | 'investment' | 'bill_payment' | 'additional';

// O que saiu de cada conta no mês, sem transferências entre suas contas, aplicações e fatura paga.
export type AccountsSpending = {
  month: string;
  total: number;
  accounts: { id: string; spent: number }[];
  transactions: SpendingTransaction[]; // saídas do mês, mais recente primeiro
};

export type SpendingTransaction = AccountTransaction & { accountId: string };

export type AccountStatement = {
  account: BankAccount;
  month: string;
  income: number;
  expenses: number;
  transactions: AccountTransaction[];
};
