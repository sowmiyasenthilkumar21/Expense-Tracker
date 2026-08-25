import React from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Category } from '../../types';
import {
  Utensils,
  Car,
  ShoppingBag,
  HeartPulse,
  BookOpen,
  Clapperboard,
  BadgeDollarSign,
  HelpCircle
} from 'lucide-react';

export const categoryIcons: Record<Category, React.ReactNode> = {
  Food: <Utensils className="h-4 w-4" />,
  Travel: <Car className="h-4 w-4" />,
  Shopping: <ShoppingBag className="h-4 w-4" />,
  Health: <HeartPulse className="h-4 w-4" />,
  Education: <BookOpen className="h-4 w-4" />,
  Entertainment: <Clapperboard className="h-4 w-4" />,
  Salary: <BadgeDollarSign className="h-4 w-4" />,
  Other: <HelpCircle className="h-4 w-4" />,
};

export const categoryColors: Record<Category, string> = {
  Food: 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400',
  Travel: 'text-sky-600 bg-sky-500/10 border-sky-500/20 dark:text-sky-400',
  Shopping: 'text-pink-600 bg-pink-500/10 border-pink-500/20 dark:text-pink-400',
  Health: 'text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400',
  Education: 'text-indigo-600 bg-indigo-500/10 border-indigo-500/20 dark:text-indigo-400',
  Entertainment: 'text-violet-600 bg-violet-500/10 border-violet-500/20 dark:text-violet-400',
  Salary: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400',
  Other: 'text-gray-600 bg-gray-500/10 border-gray-500/20 dark:text-gray-400',
};

interface RecentExpensesProps {
  onViewAll?: () => void;
}

export const RecentExpenses: React.FC<RecentExpensesProps> = ({ onViewAll }) => {
  const { expenses } = useExpenses();

  // Sort by date (newest first) and limit to 5
  const recent = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-bold">Recent Transactions</CardTitle>
        {onViewAll && expenses.length > 5 && (
          <button
            onClick={onViewAll}
            className="text-xs font-semibold text-primary hover:underline transition-all"
          >
            View All
          </button>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        {recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-3">
              ✕
            </div>
            <p className="text-sm font-semibold text-muted-foreground">No transactions logged yet</p>
            <p className="text-xs text-muted-foreground mt-0.5">Use the form to log your first transaction.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {recent.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  {/* Category icon */}
                  <div
                    className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      categoryColors[tx.category] || categoryColors.Other
                    }`}
                  >
                    {categoryIcons[tx.category] || categoryIcons.Other}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-foreground leading-snug">{tx.description}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground font-medium">{formatDate(tx.date)}</span>
                      <span className="text-[10px] bg-secondary text-muted-foreground font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider">
                        {tx.paymentMode}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`text-sm font-bold leading-none ${
                    tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
