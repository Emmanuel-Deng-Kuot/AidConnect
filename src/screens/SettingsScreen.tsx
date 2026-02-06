import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Card } from "../components/Card";
import { ToggleSwitch } from "../components/ToggleSwitch";
import { logger } from "../debug/logger";
import { useAuth } from "../hooks/useAuth";

export const SettingsScreen = ({ navigation }: any) => {
  const { logout } = useAuth();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [requestAlerts, setRequestAlerts] = useState(true);
  const [sosMode, setSosMode] = useState(false);
  const [syncToCloud, setSyncToCloud] = useState(true);

  const handleLogout = async () => {
    try {
      logger.info("Logging out from settings");
      await logout();
    } catch (error) {
      logger.error("Logout error", error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {/* Notifications */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <ToggleSwitch
              value={pushNotifications}
              onValueChange={setPushNotifications}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Weather Alerts</Text>
            <ToggleSwitch
              value={weatherAlerts}
              onValueChange={setWeatherAlerts}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Request Alerts</Text>
            <ToggleSwitch
              value={requestAlerts}
              onValueChange={setRequestAlerts}
            />
          </View>
        </Card>

        {/* Emergency */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLabelContainer}>
              <Text style={styles.settingLabel}>SOS Mode</Text>
              <Text style={styles.settingDescription}>
                Enables emergency features and alerts
              </Text>
            </View>
            <ToggleSwitch value={sosMode} onValueChange={setSosMode} />
          </View>
        </Card>

        {/* Data & Storage */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Storage</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLabelContainer}>
              <Text style={styles.settingLabel}>Sync Data to Cloud</Text>
              <Text style={styles.settingDescription}>
                Automatically backup your data
              </Text>
            </View>
            <ToggleSwitch value={syncToCloud} onValueChange={setSyncToCloud} />
          </View>
        </Card>

        {/* Language */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Language</Text>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemText}>English</Text>
            <Ionicons name="chevron-forward-circle" size={22} color="#007AFF" />
          </TouchableOpacity>
        </Card>

        {/* Emergency Contacts */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="people-circle" size={22} color="#007AFF" />
              <Text style={styles.menuItemText}>Manage Emergency Contacts</Text>
            </View>
            <Ionicons name="chevron-forward-circle" size={22} color="#007AFF" />
          </TouchableOpacity>
        </Card>

        {/* Help & Support */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Help & Support</Text>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="help-buoy" size={22} color="#007AFF" />
              <Text style={styles.menuItemText}>Help Center</Text>
            </View>
            <Ionicons name="chevron-forward-circle" size={22} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="document-text-outline"
                size={22}
                color="#007AFF"
              />
              <Text style={styles.menuItemText}>Terms & Conditions</Text>
            </View>
            <Ionicons name="chevron-forward-circle" size={22} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color="#007AFF"
              />
              <Text style={styles.menuItemText}>Privacy Policy</Text>
            </View>
            <Ionicons name="chevron-forward-circle" size={22} color="#007AFF" />
          </TouchableOpacity>
        </Card>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>AidConnect v1.0.0</Text>
          <Text style={styles.footerText}>© 2026 All rights reserved</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  section: {
    margin: 16,
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  settingLabelContainer: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 15,
    color: "#333",
  },
  settingDescription: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuItemText: {
    fontSize: 15,
    color: "#333",
    marginLeft: 12,
  },
  logoutButton: {
    backgroundColor: "#FFF",
    padding: 16,
    margin: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FF3B30",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FF3B30",
  },
  footer: {
    alignItems: "center",
    padding: 24,
  },
  footerText: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
});
