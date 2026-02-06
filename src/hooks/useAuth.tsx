import { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { logger } from "../debug/logger";

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    logger.error("useAuth must be used within an AuthProvider");
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { user, isLoggedIn, login, logout, register, setUser } = context;

  // Track user login status changes
  useEffect(() => {
    if (isLoggedIn && user) {
      logger.info(`User logged in: ${user.email || user.id}`);
    } else {
      logger.info("User logged out");
    }
  }, [isLoggedIn, user]);

  const trackLogin = async (email: string, password: string) => {
    try {
      logger.info(`Login attempt for: ${email}`);
      const result = await login(email, password);
      logger.info(`Login successful for: ${email}`);
      return result;
    } catch (error) {
      logger.error(`Login failed for: ${email}`, error);
      throw error;
    }
  };

  const trackLogout = async () => {
    try {
      logger.info("Logout initiated");
      await logout();
      logger.info("Logout successful");
    } catch (error) {
      logger.error("Logout failed", error);
      throw error;
    }
  };

  const trackRegister = async (
    email: string,
    password: string,
    name: string,
  ) => {
    try {
      logger.info(`Registration attempt for: ${email}`);
      const result = await register(email, password, name);
      logger.info(`Registration successful for: ${email}`);
      return result;
    } catch (error) {
      logger.error(`Registration failed for: ${email}`, error);
      throw error;
    }
  };

  return {
    user,
    isLoggedIn,
    login: trackLogin,
    logout: trackLogout,
    register: trackRegister,
    setUser,
  };
};
