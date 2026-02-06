# API Integration Guide

This guide will help you integrate your backend APIs with the AidConnect app.

## 📋 Overview

The app is built with placeholder data and mock API calls. All API integration points are clearly marked and ready for your backend implementation.

## 🔗 API Structure

### Base Configuration

File: `src/api/useApi.ts`

```typescript
// Update this with your actual API URL
const API_BASE_URL = "https://api.aidconnect.com";
```

### Authentication Headers

Add your authentication token to API requests:

```typescript
const options: RequestInit = {
  method,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${yourAuthToken}`, // Add this
  },
};
```

## 🔐 Authentication APIs

### File: `src/context/AuthContext.tsx`

#### 1. Login

```typescript
const login = async (email: string, password: string): Promise<void> => {
  // Replace mock implementation with:
  const response = await api.post(API_ENDPOINTS.LOGIN, { email, password });
  const { user, token } = response;

  // Store token securely
  await SecureStore.setItemAsync("authToken", token);

  setUser(user);
  setIsLoggedIn(true);
};
```

#### 2. Register

```typescript
const register = async (
  email: string,
  password: string,
  name: string,
): Promise<void> => {
  // Replace mock implementation with:
  const response = await api.post(API_ENDPOINTS.REGISTER, {
    email,
    password,
    name,
  });
  const { user, token } = response;

  await SecureStore.setItemAsync("authToken", token);

  setUser(user);
  setIsLoggedIn(true);
};
```

#### 3. Logout

```typescript
const logout = async (): Promise<void> => {
  await api.post(API_ENDPOINTS.LOGOUT);
  await SecureStore.deleteItemAsync("authToken");

  setUser(null);
  setIsLoggedIn(false);
};
```

## 📍 Incidents & Reports APIs

### File: `src/screens/HomeScreen.tsx`

#### Get Nearby Requests

```typescript
const fetchNearbyRequests = async () => {
  try {
    const requests = await api.get(API_ENDPOINTS.NEARBY_INCIDENTS, {
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      radius: 5, // km
    });
    setNearbyRequests(requests);
  } catch (error) {
    logger.error("Failed to fetch requests", error);
  }
};
```

#### Get Emergency Alerts

```typescript
const fetchAlerts = async () => {
  try {
    const alertsData = await api.get(API_ENDPOINTS.EMERGENCY_ALERTS);
    setAlerts(alertsData);
  } catch (error) {
    logger.error("Failed to fetch alerts", error);
  }
};
```

### File: `src/screens/RequestAssistanceScreen.tsx`

#### Get All Requests

```typescript
const fetchRequests = async (filter?: string) => {
  try {
    const endpoint = filter
      ? `${API_ENDPOINTS.REQUESTS}?filter=${filter}`
      : API_ENDPOINTS.REQUESTS;

    const data = await api.get(endpoint);
    setRequests(data);
  } catch (error) {
    logger.error("Failed to fetch requests", error);
  }
};
```

### File: `src/screens/VolunteerResponseScreen.tsx`

#### Respond to Request

```typescript
const handleRespond = async () => {
  try {
    await api.post(API_ENDPOINTS.RESPOND_TO_REQUEST(requestId), {
      message: response,
      volunteerId: user.id,
    });

    // Navigate to chat
    navigation.navigate("Chat", { requestId });
  } catch (error) {
    logger.error("Failed to respond to request", error);
  }
};
```

## 💬 Chat APIs

### File: `src/screens/ChatScreen.tsx`

#### Fetch Messages

```typescript
const fetchMessages = async (chatId: string) => {
  try {
    const messages = await api.get(`/chats/${chatId}/messages`);
    setMessages(messages);
  } catch (error) {
    logger.error("Failed to fetch messages", error);
  }
};
```

#### Send Message

```typescript
const sendMessage = async (text: string) => {
  try {
    const newMessage = await api.post(`/chats/${chatId}/messages`, {
      text,
      senderId: user.id,
    });

    setMessages([...messages, newMessage]);
  } catch (error) {
    logger.error("Failed to send message", error);
  }
};
```

## 👤 Profile APIs

### File: `src/screens/ProfileScreen.tsx`

#### Get User Profile

```typescript
const fetchProfile = async () => {
  try {
    const profile = await api.get(API_ENDPOINTS.USER_PROFILE);
    setUserProfile(profile);
  } catch (error) {
    logger.error("Failed to fetch profile", error);
  }
};
```

#### Update Profile

```typescript
const updateProfile = async (data: Partial<User>) => {
  try {
    const updated = await api.put(API_ENDPOINTS.USER_PROFILE, data);
    setUser(updated);
  } catch (error) {
    logger.error("Failed to update profile", error);
  }
};
```

## 🗄️ SQLite Database

The app uses SQLite for local storage. This works alongside your API:

1. **Fetch data from API** → Store in SQLite
2. **Read from SQLite** for offline access
3. **Sync changes** when online

### Example: Sync Incidents

```typescript
import { getIncidents, createIncident } from "../database/sqlite";

const syncIncidents = async () => {
  try {
    // Fetch from API
    const apiIncidents = await api.get(API_ENDPOINTS.INCIDENTS);

    // Store in SQLite
    for (const incident of apiIncidents) {
      await createIncident(incident);
    }

    logger.info("Incidents synced");
  } catch (error) {
    logger.error("Sync failed", error);
  }
};
```

## 📱 Real-time Updates

For real-time features, consider using:

### WebSockets

```typescript
import { io } from "socket.io-client";

const socket = io(API_BASE_URL);

socket.on("newAlert", (alert) => {
  // Handle new alert
  addNotification({
    id: alert.id,
    title: alert.title,
    message: alert.message,
    type: "warning",
    timestamp: new Date(),
  });
});
```

### Firebase Realtime Database (Alternative)

```typescript
import { getDatabase, ref, onValue } from "firebase/database";

const db = getDatabase();
const alertsRef = ref(db, "alerts");

onValue(alertsRef, (snapshot) => {
  const data = snapshot.val();
  setAlerts(Object.values(data));
});
```

## 🔔 Push Notifications

### Setup Expo Notifications

```bash
expo install expo-notifications
```

### Register for Push Notifications

```typescript
import * as Notifications from "expo-notifications";

const registerForPushNotifications = async () => {
  const { status } = await Notifications.requestPermissionsAsync();

  if (status === "granted") {
    const token = await Notifications.getExpoPushTokenAsync();

    // Send token to your backend
    await api.post("/user/push-token", { token: token.data });
  }
};
```

## 🗺️ Map Integration

### Setup React Native Maps

Already installed! Just implement in `AlertsMapScreen.tsx`:

```typescript
import MapView, { Marker } from 'react-native-maps';

<MapView
  style={styles.map}
  initialRegion={{
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  }}
>
  {incidents.map((incident) => (
    <Marker
      key={incident.id}
      coordinate={{
        latitude: incident.latitude,
        longitude: incident.longitude,
      }}
      title={incident.title}
    />
  ))}
</MapView>
```

## 📊 API Response Format

Expected response format for consistency:

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## 🔒 Secure Token Storage

Install Expo SecureStore:

```bash
expo install expo-secure-store
```

### Store Token

```typescript
import * as SecureStore from "expo-secure-store";

await SecureStore.setItemAsync("authToken", token);
```

### Retrieve Token

```typescript
const token = await SecureStore.getItemAsync("authToken");
```

## 📝 API Endpoints Reference

All endpoints are defined in `src/api/useApi.ts`:

```typescript
export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  LOGOUT: "/auth/logout",

  // Incidents
  INCIDENTS: "/incidents",
  INCIDENT_BY_ID: (id) => `/incidents/${id}`,
  NEARBY_INCIDENTS: "/incidents/nearby",

  // Reports
  REPORTS: "/reports",
  REPORT_BY_ID: (id) => `/reports/${id}`,

  // Requests
  REQUESTS: "/requests",
  REQUEST_BY_ID: (id) => `/requests/${id}`,
  RESPOND_TO_REQUEST: (id) => `/requests/${id}/respond`,

  // Alerts
  ALERTS: "/alerts",
  EMERGENCY_ALERTS: "/alerts/emergency",

  // User
  USER_PROFILE: "/user/profile",
  USER_ACTIVITIES: "/user/activities",
};
```

## 🧪 Testing APIs

Use this pattern to test your API integration:

```typescript
// In any screen or component
useEffect(() => {
  const testAPI = async () => {
    try {
      const result = await api.get("/test-endpoint");
      logger.info("API Test Result:", result);
    } catch (error) {
      logger.error("API Test Failed:", error);
    }
  };

  testAPI();
}, []);
```

## 🚀 Next Steps

1. Update `API_BASE_URL` in `useApi.ts`
2. Implement authentication flow in `AuthContext.tsx`
3. Replace mock data in screens with API calls
4. Test each endpoint
5. Handle error cases
6. Add loading states
7. Implement offline sync

## 📞 Need Help?

If you encounter issues:

1. Check the console logs (logger.info, logger.error)
2. Verify API endpoints are correct
3. Check authentication headers
4. Ensure CORS is configured on your backend
5. Test API endpoints with Postman first

---

**Ready to connect! Just bring your APIs! 🚀**
