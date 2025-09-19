import { createContext, useCallback, useContext, useMemo, useState } from 'react';

type ToastType = 'success' | 'error' | 'info';

export interface ToastOptions {
 type?: ToastType;
 title?: string;
 duration?: number; // ms
}

export interface ToastItem {
 id: string;
 type: ToastType;
 title?: string;
 message: string;
 duration: number;
}

interface ToastContextValue {
 showToast: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
 const [toasts, setToasts] = useState<ToastItem[]>([]);

 const dismiss = useCallback((id: string) => {
  setToasts(prev => prev.filter(t => t.id !== id));
 }, []);

 const showToast = useCallback((message: string, options?: ToastOptions) => {
  const id = Math.random().toString(36).slice(2);
  const toast: ToastItem = {
   id,
   message,
   type: options?.type ?? 'info',
   title: options?.title,
   duration: options?.duration ?? 3000,
  };
  setToasts(prev => [...prev, toast]);
  window.setTimeout(() => dismiss(id), toast.duration);
 }, [dismiss]);

 const value = useMemo(() => ({ showToast }), [showToast]);

 return (
  <ToastContext.Provider value={value}>
   {children}
   <ToastContainer toasts={toasts} onDismiss={dismiss} />
  </ToastContext.Provider>
 );
};

export const useToast = (): ToastContextValue => {
 const ctx = useContext(ToastContext);
 if (!ctx) throw new Error('useToast deve ser usado dentro de ToastProvider');
 return ctx;
};

export const ToastContainer = ({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void; }) => {
 return (
  <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
   {toasts.map((t) => (
    <div
     key={t.id}
     className={`min-w-[260px] max-w-sm rounded-md border p-3 shadow-lg bg-background ${t.type === 'success' ? 'border-green-300' : t.type === 'error' ? 'border-red-300' : 'border-blue-300'
      }`}
    >
     <div className="flex items-start gap-3">
      <div className={`mt-0.5 h-2.5 w-2.5 rounded-full ${t.type === 'success' ? 'bg-green-500' : t.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
       }`} />
      <div className="flex-1">
       {t.title && <div className="font-medium mb-0.5">{t.title}</div>}
       <div className="text-sm text-muted-foreground">{t.message}</div>
      </div>
      <button
       className="text-sm text-muted-foreground hover:text-foreground"
       onClick={() => onDismiss(t.id)}
      >
       ✕
      </button>
     </div>
    </div>
   ))}
  </div>
 );
};


