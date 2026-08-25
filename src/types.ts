export type Category = 'Food' | 'Travel' | 'Shopping' | 'Health' | 'Education' | 'Entertainment' | 'Salary' | 'Other';
export type PaymentMode = 'Cash' | 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Other';
export type TransactionType = 'expense' | 'income';

export interface User {
  id: string;
  name: string;
  email: string;
  monthlySalary: number;
  monthlyBudget: number;
  profilePic?: string; // Base64 encoded string or URL
  budgetAlertThreshold: number; // e.g. 80 for 80%
  budgetAlertsEnabled: boolean;
}

export interface Expense {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  category: Category;
  type: TransactionType;
  amount: number;
  paymentMode: PaymentMode;
  description: string;
  notes?: string;
}

export interface BudgetStatus {
  spent: number;
  income: number;
  percentage: number;
  isExceeded: boolean;
  isNearLimit: boolean; // Spent >= threshold% of budget
}

export interface ExpenseFilters {
  search: string;
  category: Category | 'All';
  paymentMode: PaymentMode | 'All';
  type: TransactionType | 'All';
  month: string; // YYYY-MM (or 'All')
  year: string;  // YYYY (or 'All')
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface MonthlyStats {
  month: string; // YYYY-MM
  expense: number;
  income: number;
}
