import React from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Category, PaymentMode, TransactionType } from '../../types';
import { Search, RotateCcw, Filter } from 'lucide-react';

export const ExpenseFilters: React.FC = () => {
  const { filters, setFilters, resetFilters } = useExpenses();

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const categoriesOptions = [
    { value: 'All', label: 'All Categories' },
    { value: 'Food', label: 'Food' },
    { value: 'Travel', label: 'Travel' },
    { value: 'Shopping', label: 'Shopping' },
    { value: 'Health', label: 'Health' },
    { value: 'Education', label: 'Education' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Salary', label: 'Salary (Income)' },
    { value: 'Other', label: 'Other' },
  ];

  const paymentModeOptions = [
    { value: 'All', label: 'All Payments' },
    { value: 'Cash', label: 'Cash' },
    { value: 'UPI', label: 'UPI' },
    { value: 'Credit Card', label: 'Credit Card' },
    { value: 'Debit Card', label: 'Debit Card' },
    { value: 'Net Banking', label: 'Net Banking' },
    { value: 'Other', label: 'Other' },
  ];

  const typeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'expense', label: 'Expense Only' },
    { value: 'income', label: 'Income Only' },
  ];

  // Helper lists for months and years
  const currentYear = new Date().getFullYear();
  const yearOptions = [
    { value: 'All', label: 'All Years' },
    ...Array.from({ length: 5 }, (_, i) => {
      const yr = (currentYear - i).toString();
      return { value: yr, label: yr };
    }),
  ];

  const monthOptions = [
    { value: 'All', label: 'All Months' },
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Month selector YYYY-MM
  const handleMonthYearChange = (monthVal: string) => {
    if (monthVal === 'All') {
      handleFilterChange('month', 'All');
      return;
    }
    const yearVal = filters.year === 'All' ? currentYear.toString() : filters.year;
    handleFilterChange('month', `${yearVal}-${monthVal}`);
  };

  const selectedMonthOnly = filters.month !== 'All' ? filters.month.split('-')[1] : 'All';

  return (
    <Card className="border border-border/80 shadow-sm bg-card p-4">
      <div className="flex flex-col gap-4">
        {/* Core title */}
        <div className="flex items-center justify-between border-b border-border/40 pb-2">
          <div className="flex items-center gap-2">
            <Filter className="h-4.5 w-4.5 text-primary" />
            <h3 className="text-sm font-bold">Search & Filtering Filters</h3>
          </div>
          <button
            onClick={resetFilters}
            type="button"
            className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            placeholder="Search description, notes..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            icon={<Search className="h-4.5 w-4.5" />}
          />

          <Select
            options={typeOptions}
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          />

          <Select
            options={categoriesOptions}
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          />

          <Select
            options={paymentModeOptions}
            value={filters.paymentMode}
            onChange={(e) => handleFilterChange('paymentMode', e.target.value)}
          />
        </div>

        {/* Date Filter details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-border/30 pt-3">
          <Select
            options={yearOptions}
            value={filters.year === 'All' ? 'All' : filters.year}
            onChange={(e) => {
              const yr = e.target.value;
              handleFilterChange('year', yr);
              // reset month if it was set, or update its year prefix
              if (filters.month !== 'All') {
                const mon = filters.month.split('-')[1];
                if (yr === 'All') {
                  handleFilterChange('month', 'All');
                } else {
                  handleFilterChange('month', `${yr}-${mon}`);
                }
              }
            }}
          />

          <Select
            options={monthOptions}
            value={selectedMonthOnly}
            onChange={(e) => handleMonthYearChange(e.target.value)}
          />

          <div className="flex gap-2 items-center col-span-1 sm:col-span-2">
            <div className="w-full">
              <Input
                type="date"
                label="Start Date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="text-xs"
              />
            </div>
            <span className="text-muted-foreground self-end mb-2.5">to</span>
            <div className="w-full">
              <Input
                type="date"
                label="End Date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
