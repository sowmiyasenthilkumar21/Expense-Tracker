import React, { useState } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Expense } from '../../types';
import { categoryColors, categoryIcons } from '../dashboard/RecentExpenses';
import { Card } from '../ui/Card';
import { ArrowUpDown, Edit, Trash2, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';

interface ExpenseTableProps {
  onEdit: (tx: Expense) => void;
}

export const ExpenseTable: React.FC<ExpenseTableProps> = ({ onEdit }) => {
  const { filteredExpenses, deleteExpense, sortField, sortOrder, setSort } = useExpenses();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSortToggle = (field: 'date' | 'amount' | 'category') => {
    if (sortField === field) {
      setSort(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSort(field, 'desc');
    }
    setCurrentPage(1);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="space-y-4">
      {filteredExpenses.length === 0 ? (
        <Card className="border border-border/80 shadow-sm bg-card py-12 text-center flex flex-col items-center justify-center">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-muted-foreground mb-4">
            <HelpCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">No transactions found</h3>
          <p className="text-sm text-muted-foreground max-w-sm mt-1 leading-relaxed">
            There are no transactions matching the current filters. Adjust your criteria or log a new transaction to begin.
          </p>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-secondary/60 text-muted-foreground text-xs font-semibold uppercase tracking-wider border-b border-border/50">
                  <th
                    className="p-4 cursor-pointer hover:bg-secondary transition-colors"
                    onClick={() => handleSortToggle('date')}
                  >
                    <div className="flex items-center gap-1.5 select-none">
                      Date
                      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/80" />
                    </div>
                  </th>
                  <th className="p-4">Description</th>
                  <th
                    className="p-4 cursor-pointer hover:bg-secondary transition-colors"
                    onClick={() => handleSortToggle('category')}
                  >
                    <div className="flex items-center gap-1.5 select-none">
                      Category
                      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/80" />
                    </div>
                  </th>
                  <th className="p-4">Payment</th>
                  <th
                    className="p-4 cursor-pointer hover:bg-secondary transition-colors text-right"
                    onClick={() => handleSortToggle('amount')}
                  >
                    <div className="flex items-center gap-1.5 justify-end select-none">
                      Amount
                      <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/80" />
                    </div>
                  </th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 text-sm font-medium">
                {paginatedExpenses.map((tx) => (
                  <tr key={tx.id} className="hover:bg-muted/40 transition-all">
                    <td className="p-4 text-muted-foreground whitespace-nowrap">
                      {formatDate(tx.date)}
                    </td>
                    <td className="p-4">
                      <div>
                        <span className="font-bold text-foreground">{tx.description}</span>
                        {tx.notes && (
                          <p className="text-xs text-muted-foreground mt-0.5 max-w-xs truncate" title={tx.notes}>
                            {tx.notes}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold leading-none ${
                          categoryColors[tx.category] || categoryColors.Other
                        }`}
                      >
                        {categoryIcons[tx.category] || categoryIcons.Other}
                        {tx.category}
                      </span>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="text-xs bg-secondary text-muted-foreground font-semibold px-2 py-1 rounded">
                        {tx.paymentMode}
                      </span>
                    </td>
                    <td
                      className={`p-4 text-right whitespace-nowrap font-bold ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => onEdit(tx)}
                          className="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-all cursor-pointer"
                          title="Edit transaction"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => deleteExpense(tx.id)}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-all cursor-pointer"
                          title="Delete transaction"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <div className="block md:hidden space-y-3.5">
            {paginatedExpenses.map((tx) => (
              <Card key={tx.id} className="border border-border/80 p-4 space-y-3 bg-card shadow-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-foreground">{tx.description}</h4>
                    <p className="text-xs text-muted-foreground font-semibold mt-0.5">{formatDate(tx.date)}</p>
                  </div>
                  <span
                    className={`text-sm font-extrabold ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2.5 border-t border-border/40 text-xs">
                  <div className="flex gap-2 items-center">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                        categoryColors[tx.category] || categoryColors.Other
                      }`}
                    >
                      {categoryIcons[tx.category] || categoryIcons.Other}
                      {tx.category}
                    </span>
                    <span className="bg-secondary text-muted-foreground font-semibold px-2 py-0.5 rounded uppercase tracking-wider">
                      {tx.paymentMode}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(tx)}
                      className="p-1 text-muted-foreground hover:text-primary bg-secondary/80 rounded"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteExpense(tx.id)}
                      className="p-1 text-muted-foreground hover:text-destructive bg-destructive/10 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {tx.notes && (
                  <div className="text-xs text-muted-foreground bg-secondary/30 rounded-lg p-2 border border-border/40 font-medium">
                    {tx.notes}
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Pagination bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border/40 pt-4 mt-2">
              <span className="text-xs text-muted-foreground font-semibold">
                Page {currentPage} of {totalPages} ({filteredExpenses.length} entries)
              </span>

              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="inline-flex items-center justify-center p-2 rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center justify-center p-2 rounded-lg border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
