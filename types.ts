
export type TransactionType = 'INCOME' | 'EXPENSE';
export type UserRole = 'USER' | 'ADM';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  type: TransactionType;
  user_id: string;
}

export interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export type Page = 'dashboard' | 'transactions' | 'admin';

export const CATEGORIES = [
  'Alimentação',
  'Moradia',
  'Transporte',
  'Saúde',
  'Educação',
  'Lazer',
  'Salário',
  'Investimentos',
  'Outros'
];
