// Consistent, accessible icon color system
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
// Remove direct Firestore imports for stats
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AvatarPicker } from "../components/AvatarPicker";
import { Loader } from "../components/Loader";
import { useAuth } from "../hooks/useAuth";
import { listenToMyRequests } from "../services/requests.service";
import { listenToMyVolunteerOffers } from "../services/volunteers.service";
import { eventBus } from "../utils/eventBus";

// Icon color mapping for consistent icon colors
const ICON_COLORS: { [key: string]: string } = {
  person: "#9ca3af",
  camera: "#fff",
  star: "#fbbf24",
  heart: "#ef4444",
  "document-text": "#60a5fa",
  "shield-checkmark": "#34d399",
  call: "#10b981",
  mail: "#60a5fa",
  pencil: "#f59e42",
  time: "#a78bfa",
  notifications: "#f59e42",
  "lock-closed": "#6366f1",
  "help-circle": "#38bdf8",
  people: "#10b981",
  "log-out": "#ef4444",
};

type MenuItemProps = {
  icon: keyof typeof ICON_COLORS;
  text: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
};

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  text,
  onPress,
  rightComponent,
}) => (
  <TouchableOpacity
    style={styles.menuItem}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
    disabled={!onPress}
  >
    <View style={styles.menuItemLeft}>
      <View style={styles.menuIconContainer}>
        <Ionicons
          name={icon as any}
          size={18}
          color={ICON_COLORS[icon] || "#9ca3af"}
        />
      </View>
      <Text style={styles.menuItemText}>{text}</Text>
    </View>
    {rightComponent ? rightComponent : null}
  </TouchableOpacity>
);

export const ProfileScreen = ({ navigation }: any) => {
  const { user, logout, setUser } = useAuth();
  const [isVolunteer, setIsVolunteer] = useState(true);

  // Handler for volunteer toggle
  const handleVolunteerToggle = (value: boolean) => {
    setIsVolunteer(value);
    if (value) {
      // TODO: Replace this with your custom logic (API call, UI feedback, etc.)
      console.log("User is now available as a volunteer!");
    }
  };
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAvatar, setEditAvatar] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Handle logout
  const handleLogout = () => {
    logout && logout();
  };

  // Dynamic profile stats
  const [rating] = useState<string | number>("—"); // Placeholder/static
  const [volunteered, setVolunteered] = useState<number>(0);
  const [requests, setRequests] = useState<number>(0);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setVolunteered(0);
      setRequests(0);
      setLoadingStats(false);
      return;
    }
    setLoadingStats(true);

    // Real-time requests count
    const unsubRequests = listenToMyRequests(
      user.id,
      (snapshot) => {
        setRequests((prev) => Math.max(prev, snapshot.size));
        setLoadingStats(false);
      },
      () => setLoadingStats(false),
    );

    // Real-time volunteered count
    const unsubVolunteered = listenToMyVolunteerOffers(
      user.id,
      (snapshot) => {
        setVolunteered((prev) => Math.max(prev, snapshot.size));
        setLoadingStats(false);
      },
      () => setLoadingStats(false),
    );

    // optimistic local updates: listen for immediate activity events
    const off = eventBus.on("activity:created", (payload) => {
      if (!payload || !payload.type) return;
      if (payload.type === "request") setRequests((r) => r + 1);
      if (payload.type === "volunteer") setVolunteered((v) => v + 1);
    });

    return () => {
      unsubRequests();
      unsubVolunteered();
      off();
    };
  }, [user?.id]);

  const profileStats = [
    {
      icon: "star",
      value: rating,
      label: "Rating",
    },
    {
      icon: "heart",
      value: loadingStats ? (
        <Loader size="small" color="#ef4444" />
      ) : volunteered > 0 ? (
        volunteered
      ) : (
        "—"
      ),
      label: "Volunteered",
    },
    {
      icon: "document-text",
      value: loadingStats ? (
        <Loader size="small" color="#60a5fa" />
      ) : requests > 0 ? (
        requests
      ) : (
        "—"
      ),
      label: "Requests",
    },
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // Menu items for Activity and Settings
  const activityMenu = [
    {
      icon: "time",
      text: "View Past Activities",
      screen: "ViewPastActivities",
    },
    {
      icon: "document-text",
      text: "My Requests",
      screen: "MyRequests",
    },
    {
      icon: "heart",
      text: "Volunteer History",
      screen: "VolunteerHistory",
    },
  ];

  const settingsMenu = [
    {
      icon: "notifications",
      text: "Notifications",
      screen: "Notifications",
    },
    {
      icon: "lock-closed",
      text: "Privacy & Security",
      screen: "PrivacySecurity",
    },
    {
      icon: "help-circle",
      text: "Help & Support",
      screen: "HelpSupport",
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Fixed Profile Header */}
      <LinearGradient
        colors={["#1a237e", "#0d1b3e", "#0a1628"]}
        style={styles.header}
      >
        <Animated.View
          style={[
            styles.headerContent,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.headerRowFixed}>
            {/* Avatar on the left */}
            <View style={styles.avatarColumnFixed}>
              <LinearGradient
                colors={
                  user?.isVerified
                    ? ["#34d399", "#60a5fa"]
                    : ["#ec4899", "#8b5cf6"]
                }
                style={styles.avatarGradient}
              >
                <View style={styles.avatar}>
                  {editModalVisible && editAvatar ? (
                    <View style={styles.avatarImageWrapper}>
                      <Image
                        source={{ uri: editAvatar }}
                        style={{
                          width: "100%",
                          height: "100%",
                          resizeMode: "cover",
                        }}
                      />
                    </View>
                  ) : user?.avatar ? (
                    <View style={styles.avatarImageWrapper}>
                      <Image
                        source={{ uri: user.avatar }}
                        style={{
                          width: "100%",
                          height: "100%",
                          resizeMode: "cover",
                        }}
                      />
                    </View>
                  ) : null}
                  {/* Camera button overlayed on avatar */}
                  <TouchableOpacity
                    style={styles.editAvatarButton}
                    onPress={() => {
                      setEditName(user?.name || "");
                      setEditAvatar(user?.avatar || null);
                      setEditModalVisible(true);
                    }}
                  >
                    <Ionicons
                      name="camera"
                      size={14}
                      color="#ec4899" // app accent pink
                    />
                  </TouchableOpacity>
                </View>
              </LinearGradient>
              {/* Verified badge under avatar (real) */}
              {user?.isVerified && (
                <View style={styles.verifiedBadgeUnderAvatar}>
                  <Ionicons
                    name="shield-checkmark"
                    size={18}
                    color={ICON_COLORS["shield-checkmark"]}
                  />
                  <Text
                    style={{
                      color: ICON_COLORS["shield-checkmark"],
                      fontSize: 12,
                      fontWeight: "600",
                      marginTop: 2,
                    }}
                  >
                    Verified
                  </Text>
                </View>
              )}
            </View>
            {/* Stats and name on the right, all stat cards in one row */}
            <View
              style={{
                flex: 1,
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "flex-start",
                minHeight: 100,
              }}
            >
              <Text
                style={[
                  styles.nameSmallUnderAvatar,
                  {
                    fontSize:
                      (user?.name && user.name.trim().length > 0
                        ? user.name
                        : "Sarah Davis"
                      ).length > 22
                        ? 13
                        : (user?.name && user.name.trim().length > 0
                              ? user.name
                              : "Sarah Davis"
                            ).length > 16
                          ? 15
                          : 18,
                  },
                ]}
              >
                {user?.name && user.name.trim().length > 0
                  ? user.name
                  : "Sarah Davis"}
              </Text>
              {/* All stat cards in a single compact row */}
              <View style={{ flexDirection: "row", gap: 6 }}>
                {profileStats.map((stat, i) => (
                  <View
                    key={i}
                    style={[
                      styles.statChipSmall,
                      {
                        minWidth: 54,
                        paddingVertical: 2,
                        paddingHorizontal: 4,
                      },
                    ]}
                  >
                    <View style={[styles.statChipIcon, { marginRight: 2 }]}>
                      <Ionicons
                        name={stat.icon as any}
                        size={10}
                        color={ICON_COLORS[stat.icon] || "#9ca3af"}
                      />
                    </View>
                    <View style={styles.statChipText}>
                      <Text style={[styles.statChipValue, { fontSize: 12 }]}>
                        {stat.value}
                      </Text>
                      <Text style={[styles.statChipLabel, { fontSize: 10 }]}>
                        {stat.label}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Main Content Scrollable Area */}
      <View style={{ flex: 1, backgroundColor: "#0a0f1a" }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={{ backgroundColor: "#0a0f1a" }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 40,
            backgroundColor: "#0a0f1a",
          }}
        >
          <Animated.View
            style={[
              styles.section,
              {
                flex: 1,
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={["rgba(30,41,59,0.85)", "rgba(17,24,39,0.85)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.glassCard,
                { flex: 1, minHeight: 420, justifyContent: "flex-start" },
              ]}
            >
              <View style={styles.blurOverlay} />
              {/* Account Section */}
              <Text style={styles.sectionTitleSmall}>Account</Text>
              <MenuItem icon="call" text={user?.phone || "(123) 456-7890"} />
              <MenuItem
                icon="mail"
                text={user?.email || "john.doe@email.com"}
              />
              <MenuItem
                icon="pencil"
                text="Edit Profile"
                onPress={() => {
                  setEditName(user?.name || "");
                  setEditAvatar(user?.avatar || null);
                  setEditEmail(user?.email || "");
                  setEditPhone(user?.phone || "");
                  setEditModalVisible(true);
                }}
              />
              <View style={styles.divider} />
              {/* Activity Section */}
              <Text style={styles.sectionTitleSmall}>Activity</Text>
              {activityMenu.map((item) => (
                <MenuItem
                  key={item.text}
                  icon={item.icon}
                  text={item.text}
                  onPress={() => navigation.navigate(item.screen)}
                />
              ))}
              <View style={styles.divider} />
              {/* Settings Section */}
              <Text style={styles.sectionTitleSmall}>Settings</Text>
              {settingsMenu.map((item) => (
                <MenuItem
                  key={item.text}
                  icon={item.icon}
                  text={item.text}
                  onPress={() => navigation.navigate(item.screen)}
                />
              ))}
              <View style={styles.divider} />
              {/* Volunteer Toggle */}
              <MenuItem
                icon="people"
                text="Available as Volunteer"
                rightComponent={
                  <Switch
                    value={isVolunteer}
                    onValueChange={handleVolunteerToggle}
                    trackColor={{ false: "#374151", true: "#10b981" }}
                    thumbColor={isVolunteer ? "#10b981" : "#f4f3f4"}
                  />
                }
              />
              <View style={styles.divider} />
              {/* Logout Button */}
              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="log-out"
                  size={20}
                  color={ICON_COLORS["log-out"]}
                />
                <Text style={styles.logoutText}>Log Out</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>AidConnect v1.0.0</Text>
          </View>
        </ScrollView>
      </View>

      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={modalStyles.overlay}>
          <View style={modalStyles.container}>
            <Text style={modalStyles.title}>Edit Profile</Text>
            <AvatarPicker
              uri={editAvatar || undefined}
              onChange={(uri) => setEditAvatar(uri)}
              size={100}
            />

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Full name"
              style={modalStyles.input}
              placeholderTextColor="#9ca3af"
              autoCapitalize="words"
            />
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Email"
              style={modalStyles.input}
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="Phone number"
              style={modalStyles.input}
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
            />

            <View style={modalStyles.buttonsRow}>
              <TouchableOpacity
                style={[modalStyles.btn, { backgroundColor: "#6b7280" }]}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={modalStyles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.btn, { backgroundColor: "#10b981" }]}
                onPress={async () => {
                  // save
                  setUser &&
                    setUser({
                      ...(user as any),
                      name: editName || user?.name || "",
                      avatar: editAvatar || undefined,
                      email: editEmail || user?.email || "",
                      phone: editPhone || user?.phone || "",
                    });
                  setEditModalVisible(false);
                }}
              >
                <Text style={modalStyles.btnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  headerRowFixed: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    minHeight: 120,
    maxHeight: 120,
    paddingHorizontal: 16,
    gap: 12,
  },
  avatarColumnFixed: {
    width: 120,
    alignItems: "center",
    justifyContent: "flex-start",
    flexShrink: 0,
  },
  headerRightStats: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
    minWidth: 0,
  },
  nameSmallUnderAvatar: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginTop: 2,
    marginBottom: 2,
    textAlign: "left",
    flexShrink: 1,
  },
  statsRowAlwaysVisible: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginLeft: 8,
    marginRight: 0,
    flexWrap: "nowrap",
    justifyContent: "flex-start",
    width: "auto",
    gap: 8,
  },
  statChipSmall: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 10,
    marginRight: 0,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
    minWidth: 68,
    justifyContent: "center",
  },
  verifiedBadgeUnderAvatar: {
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  header: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 20 : 60,
    paddingBottom: 30,
    alignItems: "center",
  },
  headerContent: {
    alignItems: "center",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
    zIndex: 10,
    elevation: 10,
  },
  avatarGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    flex: 1,
    borderRadius: 47,
    backgroundColor: "#1a1f2e",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImageWrapper: {
    width: 92,
    height: 92,
    borderRadius: 46,
    overflow: "hidden",
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImageModern: {
    width: 92,
    height: 92,
    resizeMode: "cover",
  },
  /* removed overlay to let photo fill the circle */
  editAvatarButton: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: "#1a1f2e", // match avatar container
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)", // subtle border
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  onlineBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#10b981",
    borderWidth: 3,
    borderColor: "#0a0f1a",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  volunteerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 48,
  },
  volunteerText: {
    fontSize: 13,
    color: "#10b981",
    fontWeight: "600",
    marginLeft: 6,
  },
  headerRight: {
    flex: 1,
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginBottom: 8,
  },
  nameSmall: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginRight: 8,
  },
  volunteerBadgeSmall: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(16,185,129,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.2)",
  },
  volunteerTextSmall: {
    fontSize: 11,
    color: "#10b981",
    fontWeight: "600",
    marginLeft: 6,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    paddingHorizontal: 16,
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
  },
  statChipIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: "rgba(156,163,175,0.06)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 3,
  },
  statChipText: {
    flexDirection: "column",
  },
  statChipValue: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },
  statChipLabel: {
    fontSize: 7,
    color: "#9ca3af",
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#1a1f2e",
    marginHorizontal: 16,
    marginTop: -10,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(156, 163, 175, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
  },
  statLabel: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 2,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 14,
    flex: 1,
  },
  glassCard: {
    borderRadius: 22,
    padding: 18,
    marginHorizontal: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
    overflow: "hidden",
    marginBottom: 18,
    position: "relative",
    flexShrink: 1,
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(30,41,59,0.25)",
    zIndex: 0,
    borderRadius: 22,
    // Optionally add backdropFilter: 'blur(12px)' for web
  },
  sectionTitleSmall: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7b8494",
    marginTop: 10,
    marginBottom: 2,
    marginLeft: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    opacity: 0.7,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(120,130,150,0.10)",
    marginVertical: 8,
    borderRadius: 1,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 2,
    borderBottomWidth: 0,
    backgroundColor: "transparent",
  },
  menuItemNoBorder: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: "rgba(156, 163, 175, 0.13)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuItemText: {
    fontSize: 15,
    color: "#fff",
    marginLeft: 10,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ef4444",
    marginLeft: 8,
  },
  footer: {
    alignItems: "center",
    padding: 30,
  },
  footerText: {
    fontSize: 12,
    color: "#6b7280",
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "92%",
    backgroundColor: "#0a0f1a",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2d3748",
  },
  title: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#111827",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  btn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 6,
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
  },
});
