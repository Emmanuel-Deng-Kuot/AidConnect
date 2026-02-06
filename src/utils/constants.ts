export const COLORS = {
  primary: "#007AFF",
  secondary: "#8E8E93",
  success: "#34C759",
  danger: "#FF3B30",
  warning: "#FF9500",
  info: "#5AC8FA",
  white: "#FFFFFF",
  black: "#000000",
  gray: "#8E8E93",
  lightGray: "#F5F5F5",
  darkGray: "#333333",
  background: "#F5F5F5",
  border: "#E0E0E0",
};

export const ALERT_SEVERITIES = {
  INFO: "info",
  WARNING: "warning",
  CRITICAL: "critical",
} as const;

export const REQUEST_PRIORITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
} as const;

export const INCIDENT_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in-progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
} as const;

export const REQUEST_TYPES = {
  FOOD_WATER: "Food & Water",
  MEDICAL: "Medical Assistance",
  SHELTER: "Shelter",
  TRANSPORTATION: "Transportation",
  RESCUE: "Emergency Rescue",
  OTHER: "Other",
};

export const APP_NAME = "AidConnect";
export const VERSION = "1.0.0";
