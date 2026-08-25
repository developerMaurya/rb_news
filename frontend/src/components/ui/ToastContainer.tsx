import React from 'react';
import { useToastStore } from '../../stores/toastStore';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { clsx } from 'clsx';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-green-600" />,
    error: <AlertCircle className="w-5 h-5 text-red-600" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600" />,
    info: <Info className="w-5 h-5 text-blue-600" />,
  };

  const borderColors = {
    success: 'border-l-4 border-l-green-600',
    error: 'border-l-4 border-l-red-600',
    warning: 'border-l-4 border-l-amber-600',
    info: 'border-l-4 border-l-blue-600',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={clsx(
            'flex items-start justify-between gap-3 bg-white p-4 rounded-lg shadow-lg border border-gray-100 transition-all duration-200 animate-in fade-in slide-in-from-bottom-5',
            borderColors[toast.type],
          )}
        >
          <div className="flex items-start gap-3">
            <span className="shrink-0 mt-0.5">{icons[toast.type]}</span>
            <div>
              {toast.title && (
                <h4 className="text-sm font-bold text-gray-900 mb-0.5">{toast.title}</h4>
              )}
              <p className="text-xs text-gray-600 font-medium">{toast.message}</p>
            </div>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-gray-600 transition p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
