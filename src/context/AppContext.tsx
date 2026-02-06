import React, { createContext, ReactNode, useEffect, useState } from "react";
import { initializeDatabase } from "../database/sqlite";
import { logger } from "../debug/logger";

interface AppContextType {
  isLoading: boolean;
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  clearNotifications: () => void;
  location: Location | null;
  setLocation: (location: Location | null) => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "error" | "success";
  timestamp: Date;
}

interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [location, setLocation] = useState<Location | null>(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      logger.info("Initializing app...");

      // Initialize database
      await initializeDatabase();
      logger.info("Database initialized");

      // Other initialization tasks can be added here
      // - Request location permissions
      // - Load cached data
      // - Setup push notifications

      setIsLoading(false);
      logger.info("App initialization complete");
    } catch (error) {
      logger.error("App initialization failed", error);
      setIsLoading(false);
    }
  };

  const addNotification = (notification: Notification) => {
    setNotifications((prev) => [notification, ...prev]);
    logger.info("Notification added:", notification.title);
  };

  const clearNotifications = () => {
    setNotifications([]);
    logger.info("Notifications cleared");
  };

  const value: AppContextType = {
    isLoading,
    notifications,
    addNotification,
    clearNotifications,
    location,
    setLocation,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
