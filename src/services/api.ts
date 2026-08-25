import { User, Expense } from '../types';
import { mockAuthApi, mockExpenseApi } from './mockApi';

// Determine if we should use backend API instead of LocalStorage mock.
// Default to mock (true) unless explicitly configured to 'false'
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const API_BASE = '/api';

const getHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('pet_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Express backend calls helper
const request = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Request failed with status ${response.status}`);
  }

  return response.json();
};

export const authApi = {
  getCurrentUser: async (): Promise<User | null> => {
    if (USE_MOCK) return mockAuthApi.getCurrentUser();
    
    const token = localStorage.getItem('pet_token');
    if (!token) return null;
    
    try {
      return await request<User>('/auth/me');
    } catch (err) {
      // If token expired, clear it
      localStorage.removeItem('pet_token');
      return null;
    }
  },

  login: async (email: string, password: string): Promise<User> => {
    if (USE_MOCK) return mockAuthApi.login(email, password);

    const data = await request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem('pet_token', data.token);
    return data.user;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    if (USE_MOCK) return mockAuthApi.register(name, email, password);

    const data = await request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    localStorage.setItem('pet_token', data.token);
    return data.user;
  },

  logout: async (): Promise<void> => {
    if (USE_MOCK) return mockAuthApi.logout();
    localStorage.removeItem('pet_token');
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
    if (USE_MOCK) return mockAuthApi.updateProfile(userId, updates);
    return request<User>('/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }
};

export const expenseApi = {
  getExpenses: async (userId: string): Promise<Expense[]> => {
    if (USE_MOCK) return mockExpenseApi.getExpenses(userId);
    return request<Expense[]>('/expenses');
  },

  createExpense: async (userId: string, expenseData: Omit<Expense, 'id' | 'userId'>): Promise<Expense> => {
    if (USE_MOCK) return mockExpenseApi.createExpense(userId, expenseData);
    return request<Expense>('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  },

  updateExpense: async (userId: string, expenseId: string, updates: Partial<Omit<Expense, 'id' | 'userId'>>): Promise<Expense> => {
    if (USE_MOCK) return mockExpenseApi.updateExpense(userId, expenseId, updates);
    return request<Expense>(`/expenses/${expenseId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  deleteExpense: async (userId: string, expenseId: string): Promise<void> => {
    if (USE_MOCK) return mockExpenseApi.deleteExpense(userId, expenseId);
    return request<void>(`/expenses/${expenseId}`, {
      method: 'DELETE',
    });
  }
};
