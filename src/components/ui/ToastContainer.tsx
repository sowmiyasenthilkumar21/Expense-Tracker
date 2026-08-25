import React from 'react';
import { useExpenses, ToastMessage } from '../../context/ExpenseContext';
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useExpenses();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-destructive shrink-0" />,
    info: <Info className="h-5 w-5 text-blue-500 shrink-0" />,
  };

  const borderColors = {
    success: 'border-l-4 border-l-emerald-500 border-border',
    warning: 'border-l-4 border-l-amber-500 border-border',
    error: 'border-l-4 border-l-destructive border-border',
    info: 'border-l-4 border-l-blue-500 border-border',
  };

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 bg-card border text-card-foreground rounded-lg p-4 shadow-lg ring-1 ring-black/5 animate-slide-up ${borderColors[toast.type]}`}
      role="alert"
    >
      {icons[toast.type]}
      <div className="flex-1 space-y-0.5">
        <h4 className="text-sm font-semibold">{toast.title}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{toast.message}</p>
      </div>
      <button
        onClick={() => onClose(toast.id)}
        className="text-muted-foreground hover:text-foreground shrink-0 rounded p-0.5 transition-colors focus:outline-none focus:ring-1 focus:ring-primary/20"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
