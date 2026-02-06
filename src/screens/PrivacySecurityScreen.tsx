import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import React, { useContext, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Card } from "../components/Card";
import { ToggleSwitch } from "../components/ToggleSwitch";
import { AppContext } from "../context/AppContext";
import { globalStyles } from "../styles/globalStyles";

const PrivacySecurityScreen = ({ navigation }: any) => {
  const appCtx = useContext(AppContext);

  // Always reflect context state for toggles
  const locationEnabled = !!appCtx?.location;
  const notificationsEnabled = (appCtx?.notifications?.length ?? 0) > 0;
  const [dataSharingEnabled, setDataSharingEnabled] = useState(true);

  const handleLocationToggle = async (value: boolean) => {
    if (!appCtx) return;
    if (value) {
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location Required",
          "Please enable location permissions in your device settings to use this feature.",
        );
        return;
      }
      // Get current location
      try {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Lowest,
        });
        appCtx.setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      } catch {
        Alert.alert("Location Error", "Could not get your current location.");
      }
    } else {
      appCtx.setLocation(null);
    }
  };

  const handleNotificationsToggle = (value: boolean) => {
    if (appCtx) {
      if (value) {
        // Add a notification to indicate enabled
        appCtx.addNotification({
          id: Date.now().toString(),
          title: "Notifications Enabled",
          message: "You will receive alerts and updates.",
          type: "info",
          timestamp: new Date(),
        });
      } else {
        appCtx.clearNotifications();
      }
    }
  };

  const handleDataSharingToggle = (value: boolean) => {
    setDataSharingEnabled(value);
    Alert.alert(
      "Data Sharing",
      value
        ? "You have enabled anonymous data sharing to improve app services."
        : "You have disabled data sharing.",
    );
  };

  return (
    <LinearGradient
      colors={["#0a0f1a", "#0a0f1a", "#0a0f1a"]}
      style={styles.gradient}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation?.goBack && navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Privacy & Security</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={[
              globalStyles.bodyText,
              styles.sectionDesc,
              { color: "#e0e0e0" },
            ]}
          >
            Manage your privacy and security preferences. Your choices help keep
            your account and data safe.
          </Text>

          <Card style={[styles.section, styles.darkCard]}>
            <View style={styles.settingItem}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingTitle}>Location Access</Text>
                <Text style={styles.settingDesc}>
                  Allow app to access your location for better assistance.
                </Text>
              </View>
              <ToggleSwitch
                value={locationEnabled}
                onValueChange={handleLocationToggle}
              />
            </View>
          </Card>

          <Card style={[styles.section, styles.darkCard]}>
            <View style={styles.settingItem}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingTitle}>Notifications</Text>
                <Text style={styles.settingDesc}>
                  Receive important alerts and updates.
                </Text>
              </View>
              <ToggleSwitch
                value={notificationsEnabled}
                onValueChange={handleNotificationsToggle}
              />
            </View>
          </Card>

          <Card style={[styles.section, styles.darkCard]}>
            <View style={styles.settingItem}>
              <View style={styles.settingTextWrap}>
                <Text style={styles.settingTitle}>Data Sharing</Text>
                <Text style={styles.settingDesc}>
                  Share anonymous usage data to improve the app.
                </Text>
              </View>
              <ToggleSwitch
                value={dataSharingEnabled}
                onValueChange={handleDataSharingToggle}
              />
            </View>
          </Card>

          <Card style={[styles.policyBox, styles.darkCard]}>
            <Text style={styles.settingTitle}>Privacy Policy</Text>
            <Text style={styles.settingDesc}>
              Your data is encrypted and never shared without your consent. You
              can review our full privacy policy in the app settings.
            </Text>
          </Card>
        </ScrollView>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: "#0a0f1a",
    borderBottomWidth: 1,
    borderBottomColor: "#0a0f1a",
  },
  backButton: {
    padding: 6,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  placeholder: {
    width: 32,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionDesc: {
    marginBottom: 18,
    color: "#e0e0e0",
    fontSize: 15,
  },
  section: {
    marginBottom: 18,
  },
  darkCard: {
    backgroundColor: "#0a0f1a",
    borderColor: "#0a0f1a",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingTextWrap: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 2,
  },
  settingDesc: {
    fontSize: 13,
    color: "#b0b0b0",
  },
  policyBox: {
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
});

export default PrivacySecurityScreen;
