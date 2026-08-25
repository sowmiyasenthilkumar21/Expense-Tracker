import { User, Expense, Category, PaymentMode } from '../types';

const USERS_KEY = 'pet_users';
const EXPENSES_KEY = 'pet_expenses';
const CURRENT_USER_ID_KEY = 'pet_current_user_id';

// Helper to simulate API delay
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// Generate initial mock data
const seedData = (userId: string) => {
  return [];
};

// Retrieve users from LocalStorage
const getUsers = (): Record<string, User & { passwordHash: string }> => {
  const usersJson = localStorage.getItem(USERS_KEY);
  return usersJson ? JSON.parse(usersJson) : {};
};

// Save users to LocalStorage
const saveUsers = (users: Record<string, User & { passwordHash: string }>) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Retrieve all expenses
const getExpensesList = (): Expense[] => {
  const expensesJson = localStorage.getItem(EXPENSES_KEY);
  return expensesJson ? JSON.parse(expensesJson) : [];
};

// Save expenses
const saveExpensesList = (expenses: Expense[]) => {
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
};

export const mockAuthApi = {
  getCurrentUser: async (): Promise<User | null> => {
    await delay(200);
    const userId = localStorage.getItem(CURRENT_USER_ID_KEY);
    if (!userId) return null;

    const users = getUsers();
    const user = users[userId];
    if (!user) return null;

    const { passwordHash, ...userProfile } = user;
    return userProfile;
  },

  login: async (email: string, password: string): Promise<User> => {
    await delay(500);
    const users = getUsers();
    
    // Find user by email
    const userEntry = Object.values(users).find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!userEntry || userEntry.passwordHash !== password) {
      throw new Error('Invalid email or password');
    }

    localStorage.setItem(CURRENT_USER_ID_KEY, userEntry.id);
    const { passwordHash, ...userProfile } = userEntry;
    return userProfile;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    await delay(500);
    const users = getUsers();

    // Check if user already exists
    const exists = Object.values(users).some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('Email is already registered');
    }

    const userId = `user_${Date.now()}`;
    const newUser: User & { passwordHash: string } = {
      id: userId,
      name,
      email: email.toLowerCase(),
      monthlySalary: 5000,
      monthlyBudget: 2000,
      budgetAlertThreshold: 80,
      budgetAlertsEnabled: true,
      passwordHash: password
    };

    users[userId] = newUser;
    saveUsers(users);

    localStorage.setItem(CURRENT_USER_ID_KEY, userId);

    const { passwordHash, ...userProfile } = newUser;
    return userProfile;
  },

  logout: async (): Promise<void> => {
    await delay(100);
    localStorage.removeItem(CURRENT_USER_ID_KEY);
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
    await delay(400);
    const users = getUsers();
    const user = users[userId];
    if (!user) throw new Error('User not found');

    const updatedUser = { ...user, ...updates };
    users[userId] = updatedUser;
    saveUsers(users);

    const { passwordHash, ...userProfile } = updatedUser;
    return userProfile;
  }
};

export const mockExpenseApi = {
  getExpenses: async (userId: string): Promise<Expense[]> => {
    await delay(300);
    const allExpenses = getExpensesList();
    return allExpenses.filter(e => e.userId === userId);
  },

  createExpense: async (userId: string, expenseData: Omit<Expense, 'id' | 'userId'>): Promise<Expense> => {
    await delay(200);
    const allExpenses = getExpensesList();
    const newExpense: Expense = {
      ...expenseData,
      id: `exp_${Date.now()}`,
      userId
    };

    allExpenses.push(newExpense);
    saveExpensesList(allExpenses);
    return newExpense;
  },

  updateExpense: async (userId: string, expenseId: string, updates: Partial<Omit<Expense, 'id' | 'userId'>>): Promise<Expense> => {
    await delay(200);
    const allExpenses = getExpensesList();
    const idx = allExpenses.findIndex(e => e.id === expenseId && e.userId === userId);
    
    if (idx === -1) throw new Error('Expense not found');

    const updatedExpense = { ...allExpenses[idx], ...updates };
    allExpenses[idx] = updatedExpense;
    saveExpensesList(allExpenses);
    return updatedExpense;
  },

  deleteExpense: async (userId: string, expenseId: string): Promise<void> => {
    await delay(150);
    const allExpenses = getExpensesList();
    const filtered = allExpenses.filter(e => !(e.id === expenseId && e.userId === userId));
    saveExpensesList(filtered);
  }
};
