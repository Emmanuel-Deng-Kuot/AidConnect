# 📡 API Requirements for AidConnect

## Overview

Your AidConnect app needs **21 core API endpoints** to be fully functional. This document lists all required APIs, their priority, and usage details.

---

## 📊 API Summary

| Category           | Endpoints | Priority    |
| ------------------ | --------- | ----------- |
| Authentication     | 3         | 🔴 Critical |
| Incidents/Requests | 6         | 🔴 Critical |
| Alerts             | 3         | 🔴 Critical |
| Chat/Messages      | 4         | 🟡 High     |
| User Profile       | 3         | 🟡 High     |
| Reports            | 2         | 🟢 Medium   |

**Total: 21 API endpoints**

---

## 🔴 CRITICAL APIS (Must Have First)

### 1. Authentication APIs (3 endpoints)

#### 1.1 POST `/auth/register`

**Purpose:** Create new user account  
**Used in:** RegisterScreen.tsx

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "+1234567890" // optional
}
```

**Response (Success - 201):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "phone": "+1234567890",
      "isVolunteer": false,
      "createdAt": "2026-01-27T10:00:00Z"
    },
    "token": "jwt_token_here"
  }
}
```

**Error Response (400):**

```json
{
  "success": false,
  "error": "Email already exists"
}
```

---

#### 1.2 POST `/auth/login`

**Purpose:** User login  
**Used in:** LoginScreen.tsx

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (Success - 200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "email": "user@example.com",
      "name": "John Doe",
      "isVolunteer": true,
      "stats": {
        "requestsHelped": 24,
        "hoursVolunteered": 48,
        "rating": 4.7
      }
    },
    "token": "jwt_token_here"
  }
}
```

**Error Response (401):**

```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

---

#### 1.3 POST `/auth/logout`

**Purpose:** User logout  
**Used in:** ProfileScreen.tsx, SettingsScreen.tsx

**Headers:**

```
Authorization: Bearer {token}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 2. Incidents/Requests APIs (6 endpoints)

#### 2.1 GET `/requests`

**Purpose:** Get all help requests  
**Used in:** HomeScreen.tsx, RequestAssistanceScreen.tsx

**Headers:**

```
Authorization: Bearer {token}
```

**Query Parameters:**

```
?status=open           // open, in-progress, resolved, closed
?priority=high         // low, medium, high, urgent
?category=medical      // medical, food-water, shelter, transport, rescue
?latitude=40.7128      // for nearby filtering
?longitude=-74.0060
?radius=5              // in kilometers
?limit=20
?offset=0
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "req_123",
        "userId": "user_456",
        "userName": "Jane Smith",
        "title": "Need Food & Water",
        "description": "Family of 4 urgently needs supplies",
        "category": "food-water",
        "priority": "high",
        "status": "open",
        "location": {
          "latitude": 40.7128,
          "longitude": -74.006,
          "address": "123 Main St, City"
        },
        "distance": "1.2 mi",
        "imageUrl": "https://...",
        "createdAt": "2026-01-27T09:00:00Z",
        "respondersCount": 2
      }
    ],
    "total": 45,
    "hasMore": true
  }
}
```

---

#### 2.2 GET `/requests/:id`

**Purpose:** Get single request details  
**Used in:** VolunteerResponseScreen.tsx

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "req_123",
    "userId": "user_456",
    "userName": "Jane Smith",
    "userPhone": "+1234567890",
    "title": "Need Food & Water",
    "description": "Family of 4 urgently needs supplies",
    "category": "food-water",
    "priority": "high",
    "status": "open",
    "location": {
      "latitude": 40.7128,
      "longitude": -74.006,
      "address": "123 Main St, City"
    },
    "imageUrl": "https://...",
    "createdAt": "2026-01-27T09:00:00Z",
    "responders": [
      {
        "id": "user_789",
        "name": "John Volunteer",
        "status": "on-the-way"
      }
    ]
  }
}
```

---

#### 2.3 POST `/requests`

**Purpose:** Create new help request  
**Used in:** HomeScreen.tsx (Request Help button - screen to be added)

**Request:**

```json
{
  "title": "Need Medical Help",
  "description": "Elderly person with injured leg",
  "category": "medical",
  "priority": "urgent",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.006,
    "address": "123 Main St, City"
  },
  "imageUrl": "https://..." // optional
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "req_123",
    "message": "Request created successfully"
  }
}
```

---

#### 2.4 POST `/requests/:id/respond`

**Purpose:** Volunteer responds to a request  
**Used in:** VolunteerResponseScreen.tsx

**Request:**

```json
{
  "message": "I'm on my way to help. ETA 10 minutes.",
  "estimatedArrival": "2026-01-27T10:30:00Z" // optional
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "responseId": "resp_123",
    "chatRoomId": "chat_789",
    "message": "Response sent successfully"
  }
}
```

---

#### 2.5 PATCH `/requests/:id`

**Purpose:** Update request status  
**Used in:** Various screens

**Request:**

```json
{
  "status": "in-progress" // or "resolved", "closed"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Request updated successfully"
}
```

---

#### 2.6 GET `/requests/nearby`

**Purpose:** Get requests near user's location  
**Used in:** HomeScreen.tsx

**Query Parameters:**

```
?latitude=40.7128
?longitude=-74.0060
?radius=5              // km
?limit=10
```

**Response:** Same as 2.1 GET `/requests`

---

### 3. Alerts APIs (3 endpoints)

#### 3.1 GET `/alerts`

**Purpose:** Get all emergency alerts  
**Used in:** HomeScreen.tsx, AlertsMapScreen.tsx

**Query Parameters:**

```
?severity=critical     // info, warning, critical
?active=true           // only active alerts
?limit=20
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "id": "alert_123",
        "title": "Severe Storm Alert",
        "description": "Stay indoors. Strong winds expected.",
        "severity": "critical",
        "category": "weather",
        "location": {
          "area": "Citywide",
          "latitude": 40.7128,
          "longitude": -74.006
        },
        "isActive": true,
        "createdAt": "2026-01-27T08:00:00Z",
        "expiresAt": "2026-01-27T20:00:00Z"
      }
    ]
  }
}
```

---

#### 3.2 GET `/alerts/emergency`

**Purpose:** Get critical emergency alerts  
**Used in:** AlertsMapScreen.tsx

**Response:** Same format as 3.1, filtered to critical only

---

#### 3.3 GET `/alerts/:id`

**Purpose:** Get single alert details  
**Used in:** AlertsMapScreen.tsx

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "alert_123",
    "title": "Severe Storm Alert",
    "description": "Detailed description here...",
    "severity": "critical",
    "category": "weather",
    "location": {
      "area": "Citywide",
      "coordinates": [...]
    },
    "affectedAreas": ["Zone A", "Zone B"],
    "instructions": [
      "Stay indoors",
      "Secure loose objects",
      "Have emergency kit ready"
    ],
    "isActive": true,
    "createdAt": "2026-01-27T08:00:00Z",
    "updatedAt": "2026-01-27T09:00:00Z",
    "expiresAt": "2026-01-27T20:00:00Z"
  }
}
```

---

## 🟡 HIGH PRIORITY APIS

### 4. Chat/Messages APIs (4 endpoints)

#### 4.1 GET `/chats`

**Purpose:** Get user's chat rooms  
**Used in:** ChatScreen.tsx (tab - list view to be added)

**Response (200):**

```json
{
  "success": true,
  "data": {
    "chats": [
      {
        "id": "chat_123",
        "requestId": "req_456",
        "otherUser": {
          "id": "user_789",
          "name": "John Doe",
          "role": "volunteer"
        },
        "lastMessage": {
          "text": "I'm on my way",
          "timestamp": "2026-01-27T10:00:00Z",
          "senderId": "user_789"
        },
        "unreadCount": 2
      }
    ]
  }
}
```

---

#### 4.2 GET `/chats/:chatId/messages`

**Purpose:** Get messages in a chat  
**Used in:** ChatScreen.tsx

**Query Parameters:**

```
?limit=50
?before=message_id     // for pagination
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "msg_123",
        "chatId": "chat_456",
        "senderId": "user_789",
        "text": "Hi, I need help with...",
        "timestamp": "2026-01-27T09:00:00Z",
        "status": "read",
        "attachments": [] // optional
      }
    ],
    "hasMore": false
  }
}
```

---

#### 4.3 POST `/chats/:chatId/messages`

**Purpose:** Send a message  
**Used in:** ChatScreen.tsx

**Request:**

```json
{
  "text": "I'm on my way to help",
  "attachments": [] // optional
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "msg_123",
    "timestamp": "2026-01-27T10:00:00Z",
    "status": "sent"
  }
}
```

---

#### 4.4 PATCH `/messages/:messageId/status`

**Purpose:** Update message status (delivered, read)  
**Used in:** ChatScreen.tsx

**Request:**

```json
{
  "status": "read"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Status updated"
}
```

---

### 5. User Profile APIs (3 endpoints)

#### 5.1 GET `/user/profile`

**Purpose:** Get current user profile  
**Used in:** ProfileScreen.tsx

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "isVolunteer": true,
    "avatarUrl": "https://...",
    "stats": {
      "requestsHelped": 24,
      "hoursVolunteered": 48,
      "rating": 4.7,
      "requestsCreated": 2
    },
    "settings": {
      "pushNotifications": true,
      "weatherAlerts": true,
      "requestAlerts": true
    },
    "createdAt": "2025-12-01T00:00:00Z"
  }
}
```

---

#### 5.2 PATCH `/user/profile`

**Purpose:** Update user profile  
**Used in:** ProfileScreen.tsx

**Request:**

```json
{
  "name": "John Doe Updated",
  "phone": "+1234567890",
  "isVolunteer": true,
  "avatarUrl": "https://..."
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

---

#### 5.3 GET `/user/activities`

**Purpose:** Get user's past activities  
**Used in:** ProfileScreen.tsx

**Query Parameters:**

```
?type=requests         // requests, responses, all
?limit=20
?offset=0
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "id": "activity_123",
        "type": "responded",
        "requestId": "req_456",
        "requestTitle": "Medical Help Needed",
        "date": "2026-01-20T10:00:00Z",
        "status": "completed"
      }
    ],
    "total": 72
  }
}
```

---

## 🟢 MEDIUM PRIORITY APIS

### 6. Reports APIs (2 endpoints)

#### 6.1 POST `/reports`

**Purpose:** Create incident report  
**Used in:** Future report screen

**Request:**

```json
{
  "incidentId": "inc_123", // optional
  "description": "Power outage in Area B",
  "category": "infrastructure",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.006
  },
  "evidence": "https://..." // image URL, optional
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": "report_123",
    "status": "pending"
  }
}
```

---

#### 6.2 GET `/reports`

**Purpose:** Get user's reports  
**Used in:** ProfileScreen.tsx

**Response (200):**

```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "id": "report_123",
        "description": "Power outage reported",
        "status": "verified",
        "createdAt": "2026-01-25T10:00:00Z"
      }
    ]
  }
}
```

---

## 🔧 ADDITIONAL APIS (Nice to Have)

### 7. Settings APIs

#### 7.1 PATCH `/user/settings`

**Purpose:** Update app settings  
**Used in:** SettingsScreen.tsx

**Request:**

```json
{
  "pushNotifications": true,
  "weatherAlerts": true,
  "requestAlerts": false,
  "sosMode": false,
  "syncToCloud": true,
  "language": "en"
}
```

---

### 8. Location APIs

#### 8.1 POST `/user/location`

**Purpose:** Update user's current location  
**Used in:** Background location tracking

**Request:**

```json
{
  "latitude": 40.7128,
  "longitude": -74.006,
  "accuracy": 10
}
```

---

### 9. Statistics APIs

#### 9.1 GET `/statistics/incidents`

**Purpose:** Get incident statistics  
**Used in:** Dashboard/Analytics screen

---

### 10. Emergency Contacts APIs

#### 10.1 GET/POST/DELETE `/user/emergency-contacts`

**Purpose:** Manage emergency contacts  
**Used in:** SettingsScreen.tsx

---

## 📱 Real-time Features (WebSocket/Push)

### WebSocket Connections (Optional but Recommended)

**For real-time chat:**

```
ws://your-api.com/ws/chat/{chatId}?token={jwt}
```

**For real-time alerts:**

```
ws://your-api.com/ws/alerts?token={jwt}
```

**For location updates:**

```
ws://your-api.com/ws/location?token={jwt}
```

---

## 🔑 Authentication

All APIs (except login/register) require authentication:

**Header:**

```
Authorization: Bearer {jwt_token}
```

**Token should include:**

- User ID
- Email
- Expiration (recommend 7 days)

---

## 📊 Implementation Priority

### Phase 1 (Must Have - Week 1)

✅ Authentication (3 APIs)
✅ Requests - List, Detail, Respond (3 APIs)
✅ Alerts - List (1 API)

**Total: 7 APIs → Minimum Viable Product**

### Phase 2 (Core Features - Week 2)

✅ Requests - Create, Update (2 APIs)
✅ Chat - Messages List, Send (2 APIs)
✅ User Profile - Get, Update (2 APIs)

**Total: 6 APIs → Core App Functional**

### Phase 3 (Full Features - Week 3)

✅ Chat - List, Status (2 APIs)
✅ Alerts - Emergency, Detail (2 APIs)
✅ Reports (2 APIs)
✅ Activities (1 API)

**Total: 7 APIs → Full Featured App**

### Phase 4 (Enhancement)

- Real-time WebSocket
- Push notifications
- Location tracking
- Statistics

---

## 🗂️ Where APIs Are Used

| Screen                  | APIs Needed                                                  |
| ----------------------- | ------------------------------------------------------------ |
| LoginScreen             | POST /auth/login                                             |
| RegisterScreen          | POST /auth/register                                          |
| HomeScreen              | GET /requests, GET /alerts, GET /requests/nearby             |
| RequestAssistanceScreen | GET /requests                                                |
| VolunteerResponseScreen | GET /requests/:id, POST /requests/:id/respond                |
| ChatScreen              | GET /chats/:id/messages, POST /chats/:id/messages            |
| ProfileScreen           | GET /user/profile, PATCH /user/profile, GET /user/activities |
| SettingsScreen          | PATCH /user/settings                                         |
| AlertsMapScreen         | GET /alerts, GET /alerts/emergency                           |

---

## 💾 Database Schema (Backend Needs)

Your backend should have these tables:

### Users

- id, email, password (hashed), name, phone
- isVolunteer, avatarUrl
- createdAt, updatedAt

### Requests

- id, userId, title, description, category, priority, status
- latitude, longitude, address, imageUrl
- createdAt, updatedAt

### Alerts

- id, title, description, severity, category
- location, isActive, expiresAt
- createdAt, updatedAt

### Messages

- id, chatId, senderId, text, attachments
- status, timestamp

### Chats

- id, requestId, userId1, userId2
- createdAt

### Reports

- id, userId, incidentId, description, category
- latitude, longitude, evidence, status
- createdAt, updatedAt

### Activities

- id, userId, type, requestId, status
- createdAt

---

## 🚀 Quick Start Backend Setup

### Recommended Tech Stack:

- **Node.js + Express** (Fast, easy)
- **Python + FastAPI** (Modern, fast)
- **Ruby on Rails** (Full featured)
- **Firebase Functions** (Serverless)

### Database:

- **PostgreSQL** (Recommended)
- **MongoDB** (Good for flexibility)
- **Firebase Firestore** (Easiest)

### Example Express.js Structure:

```
backend/
├── routes/
│   ├── auth.js
│   ├── requests.js
│   ├── alerts.js
│   ├── chats.js
│   └── users.js
├── models/
├── middleware/
└── server.js
```

---

## ✅ Testing Your APIs

Use the mock data structures shown above to test:

1. Create a simple Express/FastAPI backend
2. Return mock data first
3. Connect to database later
4. Test with Postman/Insomnia
5. Integrate with app

---

## 📞 Next Steps

1. **Choose your backend framework**
2. **Set up database** (PostgreSQL recommended)
3. **Implement Phase 1 APIs** (7 APIs)
4. **Test with Postman**
5. **Update API_BASE_URL** in app
6. **Replace mock data** with API calls
7. **Test end-to-end**

---

## 💡 API Development Tips

1. **Start with auth** - Get JWT working first
2. **Use mock data initially** - Fake responses to test app
3. **Add pagination** - All list endpoints should paginate
4. **Include error handling** - Always return proper error codes
5. **Version your APIs** - Use `/v1/` prefix
6. **Document as you go** - Use Swagger/OpenAPI
7. **Test thoroughly** - Write tests for each endpoint

---

**Total Time Estimate:**

- Phase 1 (MVP): 1-2 weeks
- Phase 2 (Core): 1 week
- Phase 3 (Full): 1 week
- **Total: 3-4 weeks for complete backend**

---

Need help with backend setup? I can provide:

- Complete Express.js starter template
- API implementation examples
- Database schema SQL
- Testing scripts

🎯 **Start with Phase 1 (7 APIs) and you'll have a working app!**
