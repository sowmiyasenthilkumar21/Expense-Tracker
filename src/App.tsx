import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { useExpenses } from './context/ExpenseContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { StatsCards } from './components/dashboard/StatsCards';
import { BudgetProgress } from './components/dashboard/BudgetProgress';
import { QuickAddForm } from './components/dashboard/QuickAddForm';
import { RecentExpenses } from './components/dashboard/RecentExpenses';
import { ExpenseFilters } from './components/expenses/ExpenseFilters';
import { ExpenseTable } from './components/expenses/ExpenseTable';
import { ExpenseForm } from './components/expenses/ExpenseForm';
import { AnalyticsCharts } from './components/analytics/AnalyticsCharts';
import { ProfileSettings } from './components/profile/ProfileSettings';
import { ToastContainer } from './components/ui/ToastContainer';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { generateExpensePDF } from './utils/pdfGenerator';
import { exportExpensesToCSV } from './utils/csvExporter';
import { Expense } from './types';
import { Plus, Download, FileSpreadsheet, FileText, Landmark, CalendarRange, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTransaction, setEditTransaction] = useState<Expense | null>(null);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-300 flex flex-col">
        {/* Navigation Bar */}
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Toast Notifications */}
        <ToastContainer />

        {/* Core Layout Frame */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'dashboard' && (
            <DashboardTab
              onViewAllExpenses={() => setActiveTab('expenses')}
              onLogTransaction={() => {
                setEditTransaction(null);
                setIsFormOpen(true);
              }}
            />
          )}
          
          {activeTab === 'expenses' && (
            <ExpensesTab
              onAdd={() => {
                setEditTransaction(null);
                setIsFormOpen(true);
              }}
              onEdit={(tx) => {
                setEditTransaction(tx);
                setIsFormOpen(true);
              }}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsTab />}

          {activeTab === 'reports' && <ReportsTab />}

          {activeTab === 'profile' && <ProfileSettings />}
        </main>

        {/* Global Record Form Modal */}
        <ExpenseForm
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setEditTransaction(null);
          }}
          editTransaction={editTransaction}
        />

        {/* Footer */}
        <footer className="border-t border-border/40 py-6 mt-12 bg-card/30">
          <div className="max-w-7xl mx-auto px-4 text-center text-xs text-muted-foreground font-semibold">
            SpendWise Personal Finance Tracker © 2026. Made with ❤️.
          </div>
        </footer>
      </div>
    </ProtectedRoute>
  );
};

/* --- Dashboard Tab Layout --- */
interface DashboardTabProps {
  onViewAllExpenses: () => void;
  onLogTransaction: () => void;
}

const DashboardTab: React.FC<DashboardTabProps> = ({ onViewAllExpenses, onLogTransaction }) => {
  const { user } = useAuth();
  
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting and header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            <h2 className="text-2xl font-extrabold tracking-tight">
              {getGreeting()}, {user?.name}
            </h2>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5 font-medium">
            An overview of your budget progress and cash flow.
          </p>
        </div>
        <Button onClick={onLogTransaction} variant="primary" size="sm" className="font-semibold shrink-0">
          <Plus className="h-4 w-4 mr-1.5" /> Log Transaction
        </Button>
      </div>

      {/* Metric Cards Row */}
      <StatsCards />

      {/* Main Grid: Clean two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <BudgetProgress />
        <RecentExpenses onViewAll={onViewAllExpenses} />
      </div>
    </div>
  );
};

/* --- Expenses Tab Layout --- */
interface ExpensesTabProps {
  onAdd: () => void;
  onEdit: (tx: Expense) => void;
}

const ExpensesTab: React.FC<ExpensesTabProps> = ({ onAdd, onEdit }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-foreground">Transactions</h2>
          <p className="text-xs text-muted-foreground mt-0.5 font-medium">
            Manage, filter, and track your income and expenses.
          </p>
        </div>
        
        <Button onClick={onAdd} variant="primary" size="sm" className="font-semibold">
          <Plus className="h-4 w-4 mr-1.5" /> Log Transaction
        </Button>
      </div>

      <ExpenseFilters />
      <ExpenseTable onEdit={onEdit} />
    </div>
  );
};

/* --- Analytics Tab Layout --- */
const AnalyticsTab: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <AnalyticsCharts />
    </div>
  );
};

/* --- Reports Tab Layout --- */
const ReportsTab: React.FC = () => {
  const { user } = useAuth();
  const { filteredExpenses, filters } = useExpenses();

  const totalIncome = filteredExpenses.filter((e) => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = filteredExpenses.filter((e) => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIncome - totalExpense;

  const handleDownloadPDF = () => {
    if (!user) return;
    generateExpensePDF(filteredExpenses, user, {
      month: filters.month,
      year: filters.year,
      startDate: filters.startDate,
      endDate: filters.endDate,
      category: filters.category,
    });
  };

  const handleDownloadCSV = () => {
    exportExpensesToCSV(filteredExpenses, 'spendwise_expense_report');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div>
        <h2 className="text-xl font-bold text-foreground">Export Statements</h2>
        <p className="text-xs text-muted-foreground mt-0.5 font-medium">
          Download your financial reports as formatted PDF or CSV files.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Filters Desk Summary info */}
        <Card className="md:col-span-1 border-border/80 shadow-sm bg-card p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-sm font-bold border-b border-border/40 pb-2 flex items-center gap-1.5">
              <CalendarRange className="h-4.5 w-4.5 text-primary" />
              Active Subset Scope
            </h3>

            <div className="space-y-2.5">
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Filtered Count</p>
                <p className="text-lg font-extrabold text-foreground">{filteredExpenses.length} entries</p>
              </div>

              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Credit Inflow</p>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">+${totalIncome.toFixed(2)}</p>
              </div>

              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Debit Outflow</p>
                <p className="text-sm font-bold text-rose-600 dark:text-rose-400">-${totalExpense.toFixed(2)}</p>
              </div>

              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Net Balance</p>
                <p className={`text-sm font-bold ${balance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {balance >= 0 ? '+' : '-'}${Math.abs(balance).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-border/40 text-xs text-muted-foreground leading-relaxed font-semibold">
            💡 Tip: Adjust parameters in the <span className="font-bold text-foreground">Expenses</span> tab to filter rows here.
          </div>
        </Card>

        {/* Generate / Downloader Panel */}
        <Card className="md:col-span-2 border-border/80 shadow-sm bg-card p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold border-b border-border/40 pb-2 flex items-center gap-1.5">
              <Landmark className="h-4.5 w-4.5 text-primary" />
              Download Formats
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Export high-fidelity summary templates. PDFs feature structured column metrics, user profiles, and totals mapping. CSV formats are ready for import into spreadsheet systems like Microsoft Excel or Google Sheets.
            </p>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="bg-muted border border-border/60 rounded-xl p-4 text-center text-xs text-muted-foreground font-semibold">
              ⚠️ No records matching active scopes. Please adjust filters before generating.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={handleDownloadPDF}
                className="flex flex-col items-center justify-center p-6 border border-border/80 hover:border-primary/40 hover:bg-primary/5 rounded-2xl cursor-pointer group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-foreground mt-4">Download PDF Report</h4>
                <p className="text-[10px] text-muted-foreground mt-1 text-center font-medium">Includes summaries & ledger table</p>
              </button>

              <button
                onClick={handleDownloadCSV}
                className="flex flex-col items-center justify-center p-6 border border-border/80 hover:border-primary/40 hover:bg-primary/5 rounded-2xl cursor-pointer group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileSpreadsheet className="h-6 w-6" />
                </div>
                <h4 className="text-sm font-bold text-foreground mt-4">Export CSV sheet</h4>
                <p className="text-[10px] text-muted-foreground mt-1 text-center font-medium">Ideal for Excel or spreadsheet import</p>
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default App;
