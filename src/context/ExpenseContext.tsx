import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { Expense, ExpenseFilters, BudgetStatus, Category, PaymentMode, TransactionType } from '../types';
import { expenseApi } from '../services/api';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
}

interface ExpenseContextType {
  expenses: Expense[];
  filteredExpenses: Expense[];
  isLoading: boolean;
  filters: ExpenseFilters;
  setFilters: React.Dispatch<React.SetStateAction<ExpenseFilters>>;
  resetFilters: () => void;
  addExpense: (expense: Omit<Expense, 'id' | 'userId'>) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Omit<Expense, 'id' | 'userId'>>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
  budgetStatus: BudgetStatus;
  sortField: 'date' | 'amount' | 'category';
  sortOrder: 'asc' | 'desc';
  setSort: (field: 'date' | 'amount' | 'category', order: 'asc' | 'desc') => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

const initialFilters = (): ExpenseFilters => ({
  search: '',
  category: 'All',
  paymentMode: 'All',
  type: 'All',
  month: 'All',
  year: 'All',
  startDate: '',
  endDate: '',
});

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<ExpenseFilters>(initialFilters);
  const [sortField, setSortField] = useState<'date' | 'amount' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Toast Management
  const addToast = (type: ToastMessage['type'], title: string, message: string) => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    // Auto remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load user expenses when logged in
  useEffect(() => {
    const loadExpenses = async () => {
      if (!user) {
        setExpenses([]);
        return;
      }
      setIsLoading(true);
      try {
        const data = await expenseApi.getExpenses(user.id);
        setExpenses(data);
      } catch (err) {
        console.error('Failed to load expenses:', err);
        addToast('error', 'Error Loading Expenses', 'Could not sync your expenses from the server.');
      } finally {
        setIsLoading(false);
      }
    };
    loadExpenses();
  }, [user]);

  const resetFilters = () => setFilters(initialFilters());

  const setSort = (field: 'date' | 'amount' | 'category', order: 'asc' | 'desc') => {
    setSortField(field);
    setSortOrder(order);
  };

  // Calculate current month's budget status
  const budgetStatus = useMemo((): BudgetStatus => {
    if (!user) return { spent: 0, income: 0, percentage: 0, isExceeded: false, isNearLimit: false };

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11

    // Filter current month transactions
    const currentMonthTx = expenses.filter((e) => {
      const eDate = new Date(e.date);
      return eDate.getFullYear() === currentYear && eDate.getMonth() === currentMonth;
    });

    const spent = currentMonthTx
      .filter((e) => e.type === 'expense')
      .reduce((sum, e) => sum + e.amount, 0);

    const income = currentMonthTx
      .filter((e) => e.type === 'income')
      .reduce((sum, e) => sum + e.amount, 0);

    const monthlyBudget = user.monthlyBudget || 1;
    const percentage = Math.round((spent / monthlyBudget) * 100);
    const isExceeded = spent > monthlyBudget;
    const threshold = user.budgetAlertThreshold || 80;
    const isNearLimit = !isExceeded && percentage >= threshold;

    return {
      spent,
      income,
      percentage,
      isExceeded,
      isNearLimit,
    };
  }, [expenses, user]);

  // Check budget limits whenever budgetStatus changes (triggered by adds/edits)
  // We use ref or state to track if we already alerted, so we don't alert continuously.
  const [lastAlertState, setLastAlertState] = useState<{ exceeded: boolean; near: boolean }>({
    exceeded: false,
    near: false,
  });

  useEffect(() => {
    if (!user || !user.budgetAlertsEnabled) return;

    const { percentage, isExceeded, isNearLimit, spent } = budgetStatus;
    const budget = user.monthlyBudget;

    if (isExceeded && !lastAlertState.exceeded) {
      addToast(
        'error',
        '🚨 Budget Exceeded!',
        `You have spent $${spent.toFixed(2)} which exceeds your monthly budget of $${budget.toFixed(2)}!`
      );
      setLastAlertState({ exceeded: true, near: false });
    } else if (isNearLimit && !lastAlertState.near) {
      addToast(
        'warning',
        '⚠️ Budget Alert Threshold Met',
        `You have used ${percentage}% ($${spent.toFixed(2)}) of your $${budget.toFixed(2)} monthly budget.`
      );
      setLastAlertState({ exceeded: false, near: true });
    } else if (!isExceeded && !isNearLimit) {
      // Reset alerts when spent is below threshold (e.g., deletions or budget increase)
      setLastAlertState({ exceeded: false, near: false });
    }
  }, [budgetStatus, user, lastAlertState]);

  // CRUD Operations
  const addExpense = async (expenseData: Omit<Expense, 'id' | 'userId'>) => {
    if (!user) return;
    try {
      const created = await expenseApi.createExpense(user.id, expenseData);
      setExpenses((prev) => [...prev, created]);
      addToast('success', 'Transaction Added', `${expenseData.type === 'income' ? 'Income' : 'Expense'} of $${expenseData.amount} logged successfully.`);
    } catch (err) {
      console.error(err);
      addToast('error', 'Action Failed', 'Failed to add the transaction.');
      throw err;
    }
  };

  const updateExpense = async (id: string, updates: Partial<Omit<Expense, 'id' | 'userId'>>) => {
    if (!user) return;
    try {
      const updated = await expenseApi.updateExpense(user.id, id, updates);
      setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
      addToast('success', 'Transaction Updated', 'Changes saved successfully.');
    } catch (err) {
      console.error(err);
      addToast('error', 'Action Failed', 'Failed to update transaction details.');
      throw err;
    }
  };

  const deleteExpense = async (id: string) => {
    if (!user) return;
    try {
      await expenseApi.deleteExpense(user.id, id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      addToast('info', 'Transaction Removed', 'The entry has been deleted.');
    } catch (err) {
      console.error(err);
      addToast('error', 'Action Failed', 'Failed to delete the transaction.');
      throw err;
    }
  };

  // Filtered and Sorted Expenses
  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    // Search filter
    if (filters.search.trim()) {
      const term = filters.search.toLowerCase();
      result = result.filter(
        (e) =>
          e.description.toLowerCase().includes(term) ||
          (e.notes && e.notes.toLowerCase().includes(term))
      );
    }

    // Category filter
    if (filters.category !== 'All') {
      result = result.filter((e) => e.category === filters.category);
    }

    // Payment Mode filter
    if (filters.paymentMode !== 'All') {
      result = result.filter((e) => e.paymentMode === filters.paymentMode);
    }

    // Transaction Type filter
    if (filters.type !== 'All') {
      result = result.filter((e) => e.type === filters.type);
    }

    // Month filter (YYYY-MM)
    if (filters.month !== 'All') {
      result = result.filter((e) => e.date.startsWith(filters.month));
    }

    // Year filter (YYYY)
    if (filters.year !== 'All') {
      result = result.filter((e) => e.date.startsWith(filters.year));
    }

    // Date range filter
    if (filters.startDate) {
      result = result.filter((e) => e.date >= filters.startDate);
    }
    if (filters.endDate) {
      result = result.filter((e) => e.date <= filters.endDate);
    }

    // Apply Sorting
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sortField === 'amount') {
        comparison = a.amount - b.amount;
      } else if (sortField === 'category') {
        comparison = a.category.localeCompare(b.category);
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [expenses, filters, sortField, sortOrder]);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        filteredExpenses,
        isLoading,
        filters,
        setFilters,
        resetFilters,
        addExpense,
        updateExpense,
        deleteExpense,
        toasts,
        addToast,
        removeToast,
        budgetStatus,
        sortField,
        sortOrder,
        setSort,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};
