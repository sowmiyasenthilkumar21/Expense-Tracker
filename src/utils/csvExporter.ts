import { Expense } from '../types';

export const exportExpensesToCSV = (expenses: Expense[], fileName = 'expenses_report') => {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount ($)', 'Payment Mode', 'Notes'];

  const escapeCSVField = (val: any): string => {
    if (val === null || val === undefined) return '';
    let stringVal = String(val);
    // Escape double quotes by doubling them
    stringVal = stringVal.replace(/"/g, '""');
    // If the field contains commas, double quotes, or newlines, wrap it in double quotes
    if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
      return `"${stringVal}"`;
    }
    return stringVal;
  };

  const rows = expenses.map((tx) => [
    tx.date,
    escapeCSVField(tx.description),
    tx.category,
    tx.type,
    tx.amount.toFixed(2),
    tx.paymentMode,
    escapeCSVField(tx.notes || ''),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  // Create downloadable blob
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${timestamp}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
