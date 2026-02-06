import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import React, { createContext, ReactNode, useEffect, useState } from "react";
import { logger } from "../debug/logger";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  isVolunteer?: boolean;
  isVerified?: boolean;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const auth = getAuth();

  useEffect(() => {
    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log(
        "[AUTH] onAuthStateChanged fired. user:",
        firebaseUser ? firebaseUser.uid : null,
      );
      if (firebaseUser) {
        // Optionally load profile data from AsyncStorage
        let profile: Partial<User> = {};
        try {
          const raw = await AsyncStorage.getItem(
            "@AidConnect:profile:" + firebaseUser.uid,
          );
          if (raw) profile = JSON.parse(raw);
        } catch (err) {
          console.log("[AUTH] Error loading profile from AsyncStorage:", err);
        }
        setUserState({
          id: firebaseUser.uid,
          email: firebaseUser.email || "",
          name: profile.name || "",
          avatar: profile.avatar,
          isVolunteer: profile.isVolunteer,
          isVerified: profile.isVerified,
          phone: profile.phone,
        });
        setIsLoggedIn(true);
        console.log("[AUTH] User logged in:", firebaseUser.uid);
      } else {
        setUserState(null);
        setIsLoggedIn(false);
        console.log("[AUTH] User logged out");
      }
      console.log("[AUTH] Auth ready:", true);
    });
    return () => unsubscribe();
  }, [auth]);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      logger.info(`Login attempt for ${email}`);
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle user state
      logger.info("Login successful");
    } catch (error: any) {
      logger.error("Login failed", error);
      console.log("[AUTH] Login error:", error?.code, error?.message);
      throw new Error(error.message || "Invalid email or password");
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
  ): Promise<void> => {
    try {
      logger.info(`Registration attempt for ${email}`);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Save profile data to AsyncStorage (optional)
      const profile: Partial<User> = {
        name,
        isVolunteer: false,
        isVerified: false,
      };
      await AsyncStorage.setItem(
        "@AidConnect:profile:" + cred.user.uid,
        JSON.stringify(profile),
      );
      logger.info("Registration successful");
    } catch (error: any) {
      logger.error("Registration failed", error);
      console.log("[AUTH] Registration error:", error?.code, error?.message);
      throw new Error(
        error.message || "Registration failed. Please try again.",
      );
    }
  };

  const logout = async (): Promise<void> => {
    try {
      logger.info("Logging out");
      await signOut(auth);
      setUserState(null);
      setIsLoggedIn(false);
      logger.info("Logout successful");
    } catch (error: any) {
      logger.error("Logout failed", error);
      console.log("[AUTH] Logout error:", error?.code, error?.message);
      throw error;
    }
  };

  // Only for updating optional profile data (name, avatar, etc.)
  const setUser = (u: User | null) => {
    (async () => {
      try {
        if (u && u.id) {
          const { name, avatar, isVolunteer, isVerified, phone } = u;
          const profile: Partial<User> = {
            name,
            avatar,
            isVolunteer,
            isVerified,
            phone,
          };
          await AsyncStorage.setItem(
            "@AidConnect:profile:" + u.id,
            JSON.stringify(profile),
          );
        }
        setUserState(u);
      } catch (err) {
        logger.error("Error persisting profile data", err);
      }
    })();
  };

  const value: AuthContextType = {
    user,
    isLoggedIn,
    login,
    register,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
