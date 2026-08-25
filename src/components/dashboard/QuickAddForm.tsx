import React, { useState } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Category, PaymentMode, TransactionType } from '../../types';
import { PlusCircle } from 'lucide-react';

export const QuickAddForm: React.FC = () => {
  const { addExpense } = useExpenses();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [type, setType] = useState<TransactionType>('expense');
  const [isLoading, setIsLoading] = useState(false);

  // Auto categories selection based on type
  const categoriesList: { value: Category; label: string }[] = [
    { value: 'Food', label: 'Food' },
    { value: 'Travel', label: 'Travel' },
    { value: 'Shopping', label: 'Shopping' },
    { value: 'Health', label: 'Health' },
    { value: 'Education', label: 'Education' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Salary', label: 'Salary (Income)' },
    { value: 'Other', label: 'Other' },
  ];

  const paymentModesList: { value: PaymentMode; label: string }[] = [
    { value: 'Cash', label: 'Cash' },
    { value: 'UPI', label: 'UPI' },
    { value: 'Credit Card', label: 'Credit Card' },
    { value: 'Debit Card', label: 'Debit Card' },
    { value: 'Net Banking', label: 'Net Banking' },
    { value: 'Other', label: 'Other' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;

    setIsLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      await addExpense({
        date: today,
        description,
        amount: parseFloat(amount),
        category: type === 'income' ? 'Salary' : category,
        paymentMode,
        type,
      });
      // Reset
      setDescription('');
      setAmount('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center gap-1.5">
          <PlusCircle className="h-4.5 w-4.5 text-primary" />
          <span>Quick Log Transaction</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle Type */}
          <div className="grid grid-cols-2 gap-2 bg-secondary p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                if (category === 'Salary') setCategory('Food');
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                type === 'expense'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('Salary');
              }}
              className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                type === 'income'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Income
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              placeholder="What did you buy?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full"
            />

            <Input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Amount ($)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {type === 'expense' ? (
              <Select
                options={categoriesList.filter((c) => c.value !== 'Salary')}
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              />
            ) : (
              <div className="py-2.5 px-3 bg-secondary rounded-lg border border-border/80 text-sm text-muted-foreground font-semibold flex items-center">
                Income Category: Salary
              </div>
            )}

            <Select
              options={paymentModesList}
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full text-xs font-semibold" isLoading={isLoading}>
            Add Transaction
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
