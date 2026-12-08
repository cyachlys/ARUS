import React from 'react';
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div 
      className="fixed top-16 sm:top-20 right-3 sm:right-6 left-3 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map(toast => {
        const isDanger = toast.type === 'danger' || toast.severity >= 3;
        const isWarning = toast.type === 'warning' || toast.severity === 2;
        const isSuccess = toast.type === 'success';

        let bgClasses = 'surface-solid text-forest-950 dark:text-ivory-50';
        let Icon = Info;
        let iconColor = 'text-forest-600 dark:text-forest-300';

        if (isDanger) {
          bgClasses = 'bg-coral-700 text-white border-coral-500 shadow-glow-coral';
          Icon = AlertTriangle;
          iconColor = 'text-white';
        } else if (isWarning) {
          bgClasses = 'bg-amber-400 text-forest-950 border-amber-300 shadow-md';
          Icon = AlertTriangle;
          iconColor = 'text-forest-950';
        } else if (isSuccess) {
          bgClasses = 'bg-forest-700 text-white border-forest-600 shadow-md';
          Icon = CheckCircle;
          iconColor = 'text-white';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-2xl border flex items-start gap-3 animate-in ${bgClasses}`}
            role="status"
          >
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
            
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-xs sm:text-sm">
                {toast.title}
              </div>
              {toast.message && (
                <p className="text-xs opacity-90 mt-0.5 leading-snug">
                  {toast.message}
                </p>
              )}
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded-lg hover:bg-black/10 transition-colors opacity-80 hover:opacity-100 flex-shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
