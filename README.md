# AidConnect - Disaster Response & Relief Network 🚨

A comprehensive mobile application for disaster response and relief coordination, connecting people in need with volunteers and emergency services.

## 📱 Features

### Core Features

- **User Authentication**: Secure login and registration with Firebase
- **Home Dashboard**: Real-time alerts, nearby requests, and quick actions
- **Request Assistance**: Browse and respond to help requests with location filtering
- **Alerts & Map**: View emergency alerts and incidents on map
- **Real-time Chat**: Communicate with volunteers and request handlers
- **Volunteer System**: Register as a volunteer and respond to requests
- **Profile Management**: Account management, activity history, and ratings
- **Settings**: Customize notifications, emergency contacts, preferences

### Technical Features

- SQLite Database for local storage
- Offline support
- Real-time location tracking
- Push notifications
- Multi-language support (coming soon)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Studio

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure Firebase**
   - Update `src/firebase/firebaseConfig.ts` with your credentials
   - Enable Authentication, Firestore, and Storage

3. **Start the development server**
   ```bash
   npm start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
