import React from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../ui/Card';
import { DollarSign, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

export const StatsCards: React.FC = () => {
  const { budgetStatus } = useExpenses();
  const { user } = useAuth();

  if (!user) return null;

  const { spent, income, percentage, isExceeded } = budgetStatus;
  const remaining = user.monthlyBudget - spent;

  const cardItems = [
    {
      title: 'Monthly Income',
      value: `$${income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: <ArrowUpRight className="h-5 w-5 text-emerald-500" />,
      subtext: `Salary target: $${user.monthlySalary.toLocaleString()}`,
      bgColor: 'bg-emerald-500/10 dark:bg-emerald-500/5',
      borderColor: 'border-emerald-500/20 dark:border-emerald-500/10',
    },
    {
      title: 'Monthly Expenses',
      value: `$${spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: <ArrowDownRight className="h-5 w-5 text-rose-500" />,
      subtext: `${percentage}% of monthly budget used`,
      bgColor: 'bg-rose-500/10 dark:bg-rose-500/5',
      borderColor: 'border-rose-500/20 dark:border-rose-500/10',
    },
    {
      title: 'Remaining Budget',
      value: `$${remaining.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: <DollarSign className={`h-5 w-5 ${isExceeded ? 'text-rose-500' : 'text-primary'}`} />,
      subtext: isExceeded ? 'Overdraft Warning active' : 'Safe to spend limit',
      bgColor: isExceeded ? 'bg-rose-500/10 dark:bg-rose-500/5' : 'bg-primary/10 dark:bg-primary/5',
      borderColor: isExceeded ? 'border-rose-500/20 dark:border-rose-500/10' : 'border-primary/20 dark:border-primary/10',
      valueColor: isExceeded ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-foreground font-bold',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {cardItems.map((card, i) => (
        <Card
          key={i}
          className={`border ${card.borderColor} ${card.bgColor} relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px]`}
        >
          <div className="flex justify-between items-start">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {card.title}
              </p>
              <h3 className={`text-2xl font-bold tracking-tight ${card.valueColor || 'text-foreground'}`}>
                {card.value}
              </h3>
              <p className="text-xs text-muted-foreground font-medium">{card.subtext}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-card border border-border/50 shadow-sm flex items-center justify-center shrink-0">
              {card.icon}
            </div>
          </div>
          {/* Subtle gradient pattern */}
          <div className="absolute right-0 bottom-0 translate-x-[20%] translate-y-[20%] w-24 h-24 rounded-full bg-foreground/[0.02] pointer-events-none" />
        </Card>
      ))}
    </div>
  );
};
