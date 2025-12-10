import React, { createContext, useState, useContext, useEffect } from "react";
import { fetchNotifications } from "@/api";

const NotificationsContext = createContext<any>(null);

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const n = await fetchNotifications();
      setNotifications(n || []);
    }
    load();
  }, []);

  return (
    <NotificationsContext.Provider value={{ notifications, setNotifications }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}
