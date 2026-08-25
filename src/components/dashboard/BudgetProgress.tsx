import React from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { AlertCircle, CheckCircle } from 'lucide-react';

export const BudgetProgress: React.FC = () => {
  const { budgetStatus } = useExpenses();
  const { user } = useAuth();

  if (!user) return null;

  const { spent, percentage, isExceeded, isNearLimit } = budgetStatus;
  const budget = user.monthlyBudget;

  let progressColor = 'bg-primary';
  if (isExceeded) {
    progressColor = 'bg-rose-500 shadow-md shadow-rose-500/20';
  } else if (isNearLimit) {
    progressColor = 'bg-amber-500 shadow-md shadow-amber-500/20';
  } else if (percentage > 50) {
    progressColor = 'bg-indigo-500';
  } else {
    progressColor = 'bg-emerald-500';
  }

  return (
    <Card className="h-full flex flex-col justify-between">
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center justify-between">
          <span>Monthly Budget Status</span>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Goal limit
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar Container */}
        <div>
          <div className="flex justify-between items-baseline mb-2">
            <span className="text-2xl font-extrabold tracking-tight">
              {percentage}%
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              ${spent.toFixed(0)} of ${budget.toLocaleString()}
            </span>
          </div>

          <div className="w-full bg-secondary h-4 rounded-full overflow-hidden border border-border/30">
            <div
              className={`h-full ${progressColor} transition-all duration-500 ease-out`}
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
        </div>

        {/* Warning messages and stats */}
        <div className="pt-2">
          {isExceeded ? (
            <div className="flex items-start gap-2.5 bg-rose-500/10 dark:bg-rose-500/5 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-xl p-3.5 animate-pulse">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold leading-tight">Budget Limit Exceeded</p>
                <p className="text-xs mt-0.5 opacity-90 leading-relaxed font-medium">
                  You have exceeded your limit by ${(spent - budget).toFixed(2)}. Consider auditing recent purchases to cut back.
                </p>
              </div>
            </div>
          ) : isNearLimit ? (
            <div className="flex items-start gap-2.5 bg-amber-500/10 dark:bg-amber-500/5 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-xl p-3.5">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold leading-tight">Approaching Limit ({percentage}%)</p>
                <p className="text-xs mt-0.5 opacity-90 leading-relaxed font-medium">
                  Spending is above your {user.budgetAlertThreshold}% alert threshold. ${(budget - spent).toFixed(2)} remaining.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-xl p-3.5 font-medium">
              <CheckCircle className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold leading-tight">Budget is healthy</p>
                <p className="text-xs mt-0.5 opacity-90 leading-relaxed">
                  Your spending is well within the allocated bounds. ${(budget - spent).toFixed(2)} remaining this month.
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
