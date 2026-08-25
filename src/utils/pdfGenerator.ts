import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Expense, User } from '../types';

export const generateExpensePDF = (
  expenses: Expense[],
  user: User,
  filters: { month: string; year: string; startDate: string; endDate: string; category: string }
) => {
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();

  // Primary Theme Color: Indigo
  const themeColor = [99, 102, 241]; // rgb for primary
  
  // Page configurations
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;
  const margin = 14;

  // Title & Header Layout
  doc.setFillColor(themeColor[0], themeColor[1], themeColor[2]);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SpendWise', margin, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Personal Wealth & Expense Ledger', margin, 24);

  // User Details (Right aligned)
  doc.setFontSize(10);
  doc.text(`Account Profile: ${user.name}`, pageWidth - margin - 60, 16);
  doc.text(`Email: ${user.email}`, pageWidth - margin - 60, 22);
  doc.text(`Run Date: ${timestamp.split(',')[0]}`, pageWidth - margin - 60, 28);

  // Sub Title (Report Criteria)
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Expense Summary & Audit Report', margin, 52);

  // Print Filter constraints
  let filterText = 'Active constraints: ';
  const constraints: string[] = [];
  if (filters.category !== 'All') constraints.push(`Category: ${filters.category}`);
  if (filters.month !== 'All') constraints.push(`Month: ${filters.month}`);
  if (filters.year !== 'All') constraints.push(`Year: ${filters.year}`);
  if (filters.startDate) constraints.push(`From: ${filters.startDate}`);
  if (filters.endDate) constraints.push(`To: ${filters.endDate}`);
  
  filterText += constraints.length > 0 ? constraints.join(' | ') : 'All records';

  doc.setFontSize(9);
  doc.setFont('helvetica', 'oblique');
  doc.text(filterText, margin, 58);

  // 1. Core Summary Metrics Cards
  const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpense = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0.0';

  // Draw simple cards grid
  const cardWidth = (pageWidth - (margin * 2) - 10) / 3;
  const cardY = 66;
  const cardHeight = 22;

  const drawCard = (x: number, title: string, value: string, subtext: string, isPositive: boolean | null) => {
    // Card background
    doc.setFillColor(248, 250, 252); // light slate
    doc.setDrawColor(226, 232, 240); // gray border
    doc.rect(x, cardY, cardWidth, cardHeight, 'FD');

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(title.toUpperCase(), x + 4, cardY + 5);

    // Value
    doc.setFontSize(12);
    if (isPositive === true) doc.setTextColor(16, 185, 129); // green
    else if (isPositive === false) doc.setTextColor(244, 63, 94); // red
    else doc.setTextColor(30, 41, 59); // neutral dark
    
    doc.text(value, x + 4, cardY + 12);

    // Subtext
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(subtext, x + 4, cardY + 18);
  };

  drawCard(margin, 'Total Income', `$${totalIncome.toFixed(2)}`, `Monthly limit: $${user.monthlySalary}`, true);
  drawCard(margin + cardWidth + 5, 'Total Expenses', `$${totalExpense.toFixed(2)}`, `Budget limit: $${user.monthlyBudget}`, false);
  drawCard(margin + (cardWidth * 2) + 10, 'Net Savings', `$${netSavings.toFixed(2)}`, `Savings Rate: ${savingRate}%`, netSavings >= 0);

  // 2. Category Share Table
  const categorySummary: Record<string, { spent: number; percent: number }> = {};
  const allExpensesOnly = expenses.filter(e => e.type === 'expense');
  allExpensesOnly.forEach(e => {
    categorySummary[e.category] = {
      spent: (categorySummary[e.category]?.spent || 0) + e.amount,
      percent: 0
    };
  });

  Object.keys(categorySummary).forEach(cat => {
    categorySummary[cat].percent = totalExpense > 0 ? (categorySummary[cat].spent / totalExpense) * 100 : 0;
  });

  const categoryRows = Object.entries(categorySummary)
    .sort((a, b) => b[1].spent - a[1].spent)
    .map(([cat, info]) => [
      cat,
      `$${info.spent.toFixed(2)}`,
      `${info.percent.toFixed(1)}%`
    ]);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Category Share Distribution', margin, 99);

  // Render Category Table
  (doc as any).autoTable({
    startY: 104,
    head: [['Expense Category', 'Total Spent', 'Percentage Share']],
    body: categoryRows,
    theme: 'grid',
    headStyles: { fillColor: themeColor, fontStyle: 'bold' },
    styles: { fontSize: 8.5 },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' }
    },
    margin: { left: margin, right: margin }
  });

  // 3. Transactions Detail Table
  const startYDetail = (doc as any).lastAutoTable.finalY + 12;
  
  if (startYDetail < pageHeight - 40) {
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Detailed Transaction Log', margin, startYDetail);

    const transactionRows = expenses.map(e => [
      e.date,
      e.description,
      e.category,
      e.paymentMode,
      e.type.toUpperCase(),
      `$${e.amount.toFixed(2)}`
    ]);

    (doc as any).autoTable({
      startY: startYDetail + 5,
      head: [['Date', 'Description', 'Category', 'Payment Mode', 'Type', 'Amount']],
      body: transactionRows,
      theme: 'striped',
      headStyles: { fillColor: themeColor, fontStyle: 'bold' },
      styles: { fontSize: 8 },
      columnStyles: {
        5: { halign: 'right', fontStyle: 'bold' }
      },
      margin: { left: margin, right: margin }
    });
  } else {
    // Add page if details won't fit
    doc.addPage();
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Detailed Transaction Log', margin, 20);

    const transactionRows = expenses.map(e => [
      e.date,
      e.description,
      e.category,
      e.paymentMode,
      e.type.toUpperCase(),
      `$${e.amount.toFixed(2)}`
    ]);

    (doc as any).autoTable({
      startY: 25,
      head: [['Date', 'Description', 'Category', 'Payment Mode', 'Type', 'Amount']],
      body: transactionRows,
      theme: 'striped',
      headStyles: { fillColor: themeColor, fontStyle: 'bold' },
      styles: { fontSize: 8 },
      columnStyles: {
        5: { halign: 'right', fontStyle: 'bold' }
      },
      margin: { left: margin, right: margin }
    });
  }

  // Add Page Numbers / Footer to all pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    
    // Page count text
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 15, pageHeight - 8);
    
    // Footer notice
    doc.text('SpendWise System. Confidential report generated by user request.', margin, pageHeight - 8);
  }

  // Save the PDF
  const docTitle = `SpendWise_Report_${filters.month !== 'All' ? filters.month : new Date().toISOString().split('T')[0]}`;
  doc.save(`${docTitle}.pdf`);
};
