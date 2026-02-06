import { logger } from "../debug/logger";

interface UseApiReturn {
  get: <T = any>(endpoint: string) => Promise<T>;
  post: <T = any>(endpoint: string, body: any) => Promise<T>;
  put: <T = any>(endpoint: string, body: any) => Promise<T>;
  delete: <T = any>(endpoint: string) => Promise<T>;
}

// This will be replaced with actual API base URL
const API_BASE_URL = "https://api.aidconnect.com";

export const useApi = (): UseApiReturn => {
  const makeRequest = async <T = any>(
    endpoint: string,
    method: string,
    body?: any,
  ): Promise<T> => {
    try {
      const url = `${API_BASE_URL}${endpoint}`;
      logger.info(`API ${method} ${url}`);

      const options: RequestInit = {
        method,
        headers: {
          "Content-Type": "application/json",
          // Add auth token here
          // Authorization: `Bearer ${token}`,
        },
      };

      if (body) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      logger.info(`API ${method} ${url} - Success`);
      return data as T;
    } catch (error: any) {
      logger.error(`API ${method} ${endpoint} - Error:`, error);
      throw error;
    }
  };

  const get = <T = any>(endpoint: string): Promise<T> => {
    return makeRequest<T>(endpoint, "GET");
  };

  const post = <T = any>(endpoint: string, body: any): Promise<T> => {
    return makeRequest<T>(endpoint, "POST", body);
  };

  const put = <T = any>(endpoint: string, body: any): Promise<T> => {
    return makeRequest<T>(endpoint, "PUT", body);
  };

  const deleteRequest = <T = any>(endpoint: string): Promise<T> => {
    return makeRequest<T>(endpoint, "DELETE");
  };

  return {
    get,
    post,
    put,
    delete: deleteRequest,
  };
};

// Example API endpoints that will be used:
export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  LOGOUT: "/auth/logout",

  // Incidents
  INCIDENTS: "/incidents",
  INCIDENT_BY_ID: (id: string) => `/incidents/${id}`,
  NEARBY_INCIDENTS: "/incidents/nearby",

  // Reports
  REPORTS: "/reports",
  REPORT_BY_ID: (id: string) => `/reports/${id}`,

  // Requests
  REQUESTS: "/requests",
  REQUEST_BY_ID: (id: string) => `/requests/${id}`,
  RESPOND_TO_REQUEST: (id: string) => `/requests/${id}/respond`,

  // Alerts
  ALERTS: "/alerts",
  EMERGENCY_ALERTS: "/alerts/emergency",

  // User
  USER_PROFILE: "/user/profile",
  USER_ACTIVITIES: "/user/activities",
};
