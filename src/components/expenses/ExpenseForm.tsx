import React, { useState, useEffect } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Category, PaymentMode, TransactionType, Expense } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { X } from 'lucide-react';

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  editTransaction?: Expense | null;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ isOpen, onClose, editTransaction }) => {
  const { addExpense, updateExpense } = useExpenses();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [type, setType] = useState<TransactionType>('expense');
  const [notes, setNotes] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Sync edits
  useEffect(() => {
    if (editTransaction) {
      setDescription(editTransaction.description);
      setAmount(editTransaction.amount.toString());
      setDate(editTransaction.date);
      setCategory(editTransaction.category);
      setPaymentMode(editTransaction.paymentMode);
      setType(editTransaction.type);
      setNotes(editTransaction.notes || '');
    } else {
      // Set to defaults
      setDescription('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setCategory('Food');
      setPaymentMode('Cash');
      setType('expense');
      setNotes('');
    }
    setErrors({});
  }, [editTransaction, isOpen]);

  if (!isOpen) return null;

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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!amount || parseFloat(amount) <= 0) newErrors.amount = 'Amount must be greater than 0';
    if (!date) newErrors.date = 'Date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      const data = {
        description: description.trim(),
        amount: parseFloat(amount),
        date,
        category: type === 'income' ? 'Salary' : category,
        paymentMode,
        type,
        notes: notes.trim() || undefined,
      };

      if (editTransaction) {
        await updateExpense(editTransaction.id, data);
      } else {
        await addExpense(data);
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm transition-opacity animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card text-card-foreground border border-border shadow-2xl rounded-2xl overflow-hidden z-10 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border/60">
          <h3 className="text-lg font-bold">
            {editTransaction ? 'Modify Transaction' : 'Record Transaction'}
          </h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground rounded p-1 hover:bg-muted transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Toggle Type */}
          <div className="grid grid-cols-2 gap-2 bg-secondary p-1 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                if (category === 'Salary') setCategory('Food');
              }}
              className={`py-2 text-sm font-semibold rounded-md transition-all ${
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
              className={`py-2 text-sm font-semibold rounded-md transition-all ${
                type === 'income'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Income
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Transaction Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              error={errors.date}
              required
            />

            <Input
              label="Amount ($)"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={errors.amount}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {type === 'expense' ? (
              <Select
                label="Category"
                options={categoriesList.filter((c) => c.value !== 'Salary')}
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-foreground/90">Category</span>
                <div className="py-2.5 px-3 bg-secondary rounded-lg border border-border/80 text-sm text-muted-foreground font-semibold">
                  Income (Salary)
                </div>
              </div>
            )}

            <Select
              label="Payment Mode"
              options={paymentModesList}
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
            />
          </div>

          <Input
            label="Description"
            placeholder="e.g. Weekly organic vegetables purchase"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground/90">Notes (Optional)</label>
            <textarea
              placeholder="Add supplementary context here..."
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-border/80 bg-background py-2.5 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:border-primary placeholder:text-muted-foreground transition-all"
            />
          </div>

          {/* Footer controls */}
          <div className="flex gap-3 justify-end pt-3 border-t border-border/40 mt-6">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editTransaction ? 'Save Changes' : 'Record Transaction'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
