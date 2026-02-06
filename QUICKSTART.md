# 🚀 Quick Start Guide - AidConnect

## Get Your App Running in 5 Minutes!

### Step 1: Install Dependencies

```bash
cd AidConnect
npm install
```

### Step 2: Start the App

```bash
npm start
```

This will open the Expo Developer Tools in your browser.

### Step 3: Run on Your Device

**Option A: Use Your Phone**

1. Install "Expo Go" app from App Store or Play Store
2. Scan the QR code shown in the terminal or browser
3. The app will load on your phone

**Option B: Use Simulator/Emulator**

- Press `i` to open iOS Simulator (Mac only)
- Press `a` to open Android Emulator
- Press `w` to open in web browser

## 🎮 Test the App

### Login Screen

- Email: `test@example.com` (or any valid email format)
- Password: `123456` (or any 6+ characters)
- Click **Login** → You'll see the home dashboard

### Explore Features

1. **Home Screen** - View alerts and nearby requests
2. **Chat Tab** - See messaging interface
3. **Profile Tab** - View user profile and settings

### Test Navigation

- Tap on "See All" to navigate to Request Assistance
- Tap on "Respond" button to see Volunteer Response screen
- Tap on alerts to test alert navigation

## 📱 What Works Right Now

✅ **Authentication Flow**

- Login/Register screens
- Form validation
- Navigation after login

✅ **Home Dashboard**

- Emergency alerts display
- Nearby requests feed
- Quick action buttons
- Pull-to-refresh

✅ **Navigation**

- Bottom tabs (Home, Chat, Profile)
- Stack navigation between screens
- Back button navigation

✅ **All UI Components**

- Cards, Buttons, Inputs
- Alert cards, Request cards
- Chat interface
- Profile management
- Settings page

✅ **Mock Data**

- Sample alerts
- Sample requests
- Sample chat messages
- User profile data

## 🔌 Next: Connect Your APIs

### 1. Update API Base URL

Edit `src/api/useApi.ts`:

```typescript
const API_BASE_URL = "https://your-api-url.com";
```

### 2. Implement Authentication

Edit `src/context/AuthContext.tsx`:

```typescript
const login = async (email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  // Handle response...
};
```

### 3. Replace Mock Data

In each screen (HomeScreen.tsx, ChatScreen.tsx, etc.):

```typescript
// Remove mock data
// const [alerts] = useState([...mock data...]);

// Add API call
useEffect(() => {
  const fetchAlerts = async () => {
    const data = await api.get("/alerts");
    setAlerts(data);
  };
  fetchAlerts();
}, []);
```

## 📖 Detailed Guides

- **API Integration**: See `API_INTEGRATION.md`
- **Full Documentation**: See `README.md`
- **Implementation Details**: See `IMPLEMENTATION_SUMMARY.md`

## 🎯 Common Commands

```bash
# Start development server
npm start

# Start with cache clearing
npm start -- --clear

# Run on specific platform
npm run ios
npm run android
npm run web

# Build for production
eas build --platform ios
eas build --platform android
```

## 🐛 Troubleshooting

**"Metro bundler error"**

```bash
npm start -- --clear
```

**"Module not found"**

```bash
rm -rf node_modules
npm install
```

**"Expo app won't load"**

- Make sure your phone and computer are on the same WiFi
- Try restarting the Expo Dev Tools
- Check if port 19000 is not blocked

**"iOS Simulator not opening"**

- Install Xcode from App Store (Mac only)
- Open Xcode once to accept license
- Try `npx expo run:ios`

**"Android Emulator not opening"**

- Install Android Studio
- Create a virtual device (AVD)
- Start the emulator before running the app

## ✅ Verification Checklist

Before integrating APIs, verify:

- [ ] App starts without errors
- [ ] Can navigate to login screen
- [ ] Can "login" (even with mock auth)
- [ ] Home screen shows alerts and requests
- [ ] Can navigate between tabs
- [ ] Chat screen displays messages
- [ ] Profile screen shows user info
- [ ] Settings page opens
- [ ] No TypeScript errors
- [ ] All screens render correctly

## 🎨 Customization

### Change Primary Color

Edit `src/utils/constants.ts`:

```typescript
export const COLORS = {
  primary: "#YOUR_COLOR", // Change this
  // ...
};
```

### Modify App Name

Edit `app.json`:

```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-name"
  }
}
```

## 📞 Need Help?

1. Check the error message in the terminal
2. Look at the console logs (logger.info, logger.error)
3. Review the documentation files
4. Check Expo documentation: https://docs.expo.dev

## 🎉 You're Ready!

Your app is fully set up and running with:

- ✅ Complete UI matching wireframe
- ✅ Navigation configured
- ✅ Components styled
- ✅ Mock data for testing
- ✅ Ready for API integration

**Just add your APIs and you're production-ready!** 🚀

---

**Quick Links:**

- [Full README](README.md)
- [API Integration Guide](API_INTEGRATION.md)
- [Implementation Summary](IMPLEMENTATION_SUMMARY.md)
