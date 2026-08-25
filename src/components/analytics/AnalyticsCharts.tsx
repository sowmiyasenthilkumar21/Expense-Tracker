import React, { useMemo, useState } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { useAuth } from '../../context/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Select } from '../ui/Select';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  ReferenceLine
} from 'recharts';

export const AnalyticsCharts: React.FC = () => {
  const { expenses } = useExpenses();
  const { user } = useAuth();
  
  // Year/Month Selector States for filtering analytics
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear.toString());
  // Default to current month or 'All'
  const [selectedMonth, setSelectedMonth] = useState('All');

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

  // Filtered dataset for charts
  const analyticsData = useMemo(() => {
    return expenses.filter((tx) => {
      const txDate = new Date(tx.date);
      const yr = txDate.getFullYear().toString();
      const mo = (txDate.getMonth() + 1).toString().padStart(2, '0');
      
      const matchYear = selectedYear === 'All' || yr === selectedYear;
      const matchMonth = selectedMonth === 'All' || mo === selectedMonth;
      
      return matchYear && matchMonth;
    });
  }, [expenses, selectedYear, selectedMonth]);

  // 1. Pie Chart: Expenses by Category
  const categoryChartData = useMemo(() => {
    const categories: Record<string, number> = {};
    analyticsData
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
      });

    return Object.entries(categories).map(([name, value]) => ({
      name,
      value,
    }));
  }, [analyticsData]);

  // Color Mapping
  const CHART_COLORS: Record<string, string> = {
    Food: '#f59e0b',       // Amber
    Travel: '#0ea5e9',     // Sky
    Shopping: '#ec4899',   // Pink
    Health: '#f43f5e',     // Rose
    Education: '#6366f1',  // Indigo
    Entertainment: '#8b5cf6', // Violet
    Salary: '#10b981',     // Emerald
    Other: '#6b7280',      // Gray
  };

  const getCategoryColor = (cat: string) => CHART_COLORS[cat] || '#888888';

  // 2. Bar Chart: Monthly Income vs Expenses (Last 6 Months)
  const monthlyBarData = useMemo(() => {
    const monthsMap: Record<string, { month: string; expense: number; income: number }> = {};
    const now = new Date();
    
    // Initialize last 6 months including current
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      const label = d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
      monthsMap[key] = { month: label, expense: 0, income: 0 };
    }

    expenses.forEach((tx) => {
      const txDate = new Date(tx.date);
      const key = `${txDate.getFullYear()}-${(txDate.getMonth() + 1).toString().padStart(2, '0')}`;
      if (monthsMap[key]) {
        if (tx.type === 'expense') {
          monthsMap[key].expense += tx.amount;
        } else {
          monthsMap[key].income += tx.amount;
        }
      }
    });

    return Object.values(monthsMap);
  }, [expenses]);

  // 3. Payment Mode breakdown Donut Chart
  const paymentChartData = useMemo(() => {
    const modes: Record<string, number> = {};
    analyticsData
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        modes[tx.paymentMode] = (modes[tx.paymentMode] || 0) + tx.amount;
      });

    return Object.entries(modes).map(([name, value]) => ({
      name,
      value,
    }));
  }, [analyticsData]);

  const PAYMENT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#6b7280'];

  // 4. Daily Spending Trend Cumulative (Current Month)
  const dailyTrendData = useMemo(() => {
    const now = new Date();
    const currentYearVal = now.getFullYear();
    const currentMonthVal = now.getMonth(); // 0-11
    
    // Days in current month
    const daysInMonth = new Date(currentYearVal, currentMonthVal + 1, 0).getDate();
    const dataList = [];
    
    // Filter this month's expenses
    const thisMonthExpenses = expenses.filter((tx) => {
      const d = new Date(tx.date);
      return (
        d.getFullYear() === currentYearVal &&
        d.getMonth() === currentMonthVal &&
        tx.type === 'expense'
      );
    });

    let cumulativeSum = 0;
    
    for (let day = 1; day <= daysInMonth; day++) {
      // Allow plotting only up to today's date if it's the current month, otherwise show full
      const isFuture =
        currentYearVal === new Date().getFullYear() &&
        currentMonthVal === new Date().getMonth() &&
        day > new Date().getDate();

      const dayExpensesSum = thisMonthExpenses
        .filter((tx) => new Date(tx.date).getDate() === day)
        .reduce((sum, tx) => sum + tx.amount, 0);

      cumulativeSum += dayExpensesSum;

      dataList.push({
        day: `Day ${day}`,
        daily: dayExpensesSum,
        cumulative: isFuture ? null : cumulativeSum,
      });
    }

    return dataList;
  }, [expenses]);

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 border border-border/80 shadow-sm bg-card p-4">
        <div>
          <h3 className="text-sm font-bold text-foreground">Interactive Visual Analytics</h3>
          <p className="text-xs text-muted-foreground mt-0.5 font-medium">
            Review detailed spending breakdowns and patterns over time.
          </p>
        </div>
        
        <div className="flex gap-3 w-full sm:w-auto shrink-0">
          <div className="w-1/2 sm:w-36">
            <Select
              options={yearOptions}
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            />
          </div>
          <div className="w-1/2 sm:w-36">
            <Select
              options={monthOptions}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Expenses Pie */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Expenses by Category</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px] flex items-center justify-center">
            {categoryChartData.length === 0 ? (
              <p className="text-sm text-muted-foreground font-semibold">No expense records found for this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Payment Mode Share Donut */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-bold">Payment Methods Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 min-h-[300px] flex items-center justify-center">
            {paymentChartData.length === 0 ? (
              <p className="text-sm text-muted-foreground font-semibold">No payment records found for this period</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={paymentChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {paymentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 6 Months Income vs Expenses Bar */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-bold">Income vs Expenses (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent className="min-h-[320px]">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyBarData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" vertical={false} />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Cumulative Daily Spending Trend vs Budget */}
        {user && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base font-bold">Cumulative Month Spending Trend vs Budget Limit</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[320px]">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" vertical={false} />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                  <Area
                    type="monotone"
                    dataKey="cumulative"
                    name="Total Spent"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorCumulative)"
                  />
                  <ReferenceLine
                    y={user.monthlyBudget}
                    label={{ value: 'Budget Limit', fill: '#f43f5e', position: 'top', fontSize: 12, fontWeight: 'bold' }}
                    stroke="#f43f5e"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
