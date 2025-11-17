"use client";

import { useNotification } from "@/lib/NotificationContext";
import { AnimatePresence, motion } from "framer-motion";

export const BellNotifications = () => {
  const { notifications } = useNotification();

  return (
    <div className="absolute top-14 right-6 z-50 w-72 space-y-2">
      <AnimatePresence>
        {notifications.map((notif) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className={`rounded-lg px-4 py-3 text-sm shadow-lg border bg-white ${
              notif.type === "success"
                ? "border-green-300 text-green-700"
                : notif.type === "error"
                ? "border-red-300 text-red-700"
                : "border-gray-300 text-gray-700"
            }`}
          >
            {notif.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
