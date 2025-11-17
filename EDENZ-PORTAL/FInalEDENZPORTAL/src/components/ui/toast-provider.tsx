"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Toast object structure
type Toast = {
  id: number;
  title: string;
  description?: string;
  type?: "success" | "error" | "info";
};

// Accept either string or object
type ShowToastArgs =
  | string
  | {
      title: string;
      description?: string;
      type?: "success" | "error" | "info";
    };

// Context type
type ToastContextType = {
  showToast: (toast: ShowToastArgs) => void;
};

// Create the context
const ToastContext = createContext<ToastContextType | null>(null);

// Provider component
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((input: ShowToastArgs) => {
    const id = Date.now();

    const toast: Toast =
      typeof input === "string"
        ? { id, title: input, type: "info" }
        : {
            id,
            title: input.title,
            description: input.description,
            type: input.type || "info",
          };

    setToasts((prev) => [...prev, toast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-5 right-5 z-50 space-y-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`px-4 py-2 rounded-md shadow-lg text-white text-sm ${
                toast.type === "success"
                  ? "bg-green-500"
                  : toast.type === "error"
                  ? "bg-red-500"
                  : "bg-gray-800"
              }`}
            >
              <div>
                <p className="font-semibold">{toast.title}</p>
                {toast.description && (
                  <p className="text-sm opacity-90">{toast.description}</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// Hook for using toast
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
};
