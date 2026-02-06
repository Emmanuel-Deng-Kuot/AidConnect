import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { getAuth, onAuthStateChanged, signInAnonymously } from "firebase/auth";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  type DocumentData,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
} from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import db from "../firebase/firestore";

const { width } = Dimensions.get("window");

const SEVERITY_CONFIG: {
  [key: string]: {
    color: string;
    gradient: readonly [string, string];
    icon: string;
    label: string;
  };
} = {
  critical: {
    color: "#f43f5e",
    gradient: ["#f43f5e", "#e11d48"] as const,
    icon: "flame",
    label: "Critical",
  },
  warning: {
    color: "#fb923c",
    gradient: ["#fb923c", "#f97316"] as const,
    icon: "warning",
    label: "Warning",
  },
  info: {
    color: "#22d3ee",
    gradient: ["#22d3ee", "#06b6d4"] as const,
    icon: "information-circle",
    label: "Info",
  },
};

const FILTER_OPTIONS = [
  { id: "all", label: "All", icon: "apps" },
  { id: "critical", label: "Critical", icon: "warning" },
  { id: "warning", label: "Warning", icon: "alert-circle" },
  { id: "info", label: "Info", icon: "information-circle" },
];

export const AlertsMapScreen = ({ navigation }: any) => {
  const [activeView, setActiveView] = useState<"alerts" | "map">("alerts");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);
  const [mapType, setMapType] = useState<"standard" | "satellite" | "terrain">(
    "standard",
  );
  const [showFilterModal, setShowFilterModal] = useState(false);
  const mapRef = useRef<MapView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const goToMyLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Please enable location permissions to use this feature.",
        );
        return;
      }

      // Try last known location first for instant response
      let location = await Location.getLastKnownPositionAsync({});

      // If no cached location, get current with low accuracy for speed
      if (!location) {
        location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low,
        });
      }

      mapRef.current?.animateToRegion(
        {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        },
        500,
      );
    } catch {
      Alert.alert("Error", "Could not get your location.");
    }
  };

  const toggleMapType = () => {
    const types: ("standard" | "satellite" | "terrain")[] = [
      "standard",
      "satellite",
      "terrain",
    ];
    const currentIndex = types.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % types.length;
    setMapType(types[nextIndex]);
  };

  const openDirections = (
    latitude: number,
    longitude: number,
    _label: string,
  ) => {
    const url = Platform.select({
      ios: `maps:?daddr=${latitude},${longitude}&dirflg=d`,
      android: `google.navigation:q=${latitude},${longitude}`,
    });

    Linking.canOpenURL(url!).then((supported) => {
      if (supported) {
        Linking.openURL(url!);
      } else {
        // Fallback to Google Maps web
        Linking.openURL(
          `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`,
        );
      }
    });
  };

  const shareAlert = async (
    title: string,
    description: string,
    location: string,
    severity: string,
  ) => {
    try {
      const message = `🚨 ${severity.toUpperCase()} ALERT: ${title}\n\n📍 Location: ${location}\n\n${description}\n\nStay safe! - AidConnect`;

      await Share.share({
        message,
        title: `Emergency Alert: ${title}`,
      });
    } catch (error) {
      console.error("Error sharing alert:", error);
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // Real-time emergency alerts from Firestore

  interface EmergencyAlert {
    id: string;
    title: string;
    description: string;
    location: string;
    severity: "critical" | "warning" | "info";
    coordinates: { latitude: number; longitude: number };
    affectedAreas: number;
    timestamp: any;
    time: string; // added property
  }

  const [emergencyAlerts, setEmergencyAlerts] = useState<EmergencyAlert[]>([]);

  // Helper to format time difference
  function getTimeAgo(timestamp: any): string {
    if (!timestamp) return "";
    const now = Date.now();
    const ts =
      typeof timestamp === "number"
        ? timestamp
        : timestamp.seconds
          ? timestamp.seconds * 1000
          : new Date(timestamp).getTime();
    const diffMs = now - ts;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 60) return `${diffMin} min ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? "s" : ""} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`;
  }

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<string | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAuthUser(user.uid);
        setAuthReady(true);
        console.log("[AUTH] User UID:", user.uid);
      } else {
        try {
          const result = await signInAnonymously(auth);
          setAuthUser(result.user.uid);
          setAuthReady(true);
          console.log("[AUTH] Signed in anonymously, UID:", result.user.uid);
        } catch (err) {
          setAuthReady(false);
          console.log("[AUTH] Error signing in anonymously:", err);
        }
      }
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) {
      console.log("[AUTH] Not ready, skipping Firestore listener");
      return;
    }
    let unsubscribe: (() => void) | undefined;
    try {
      const q = query(
        collection(db, "emergency_alerts"),
        orderBy("timestamp", "desc"),
      );
      unsubscribe = onSnapshot(
        q,
        (snapshot: QuerySnapshot<DocumentData>) => {
          setEmergencyAlerts(
            snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
              const data = doc.data();
              return {
                id: doc.id,
                ...data,
                time: getTimeAgo((data as any).timestamp),
              } as EmergencyAlert;
            }),
          );
        },
        (error: any) => {
          if (error.code === "permission-denied") {
            console.log("[FIRESTORE] Permission denied for emergency_alerts.");
          } else {
            console.log("[FIRESTORE] Snapshot error:", error);
          }
        },
      );
    } catch (err) {
      console.log("[FIRESTORE] Error setting up snapshot listener:", err);
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [authReady, authUser]);

  const filteredAlerts =
    activeFilter === "all"
      ? emergencyAlerts
      : emergencyAlerts.filter((alert) => alert.severity === activeFilter);

  const getTimeBadgeColor = (time: string) => {
    if (time.includes("min")) return "#ef4444";
    if (time.includes("hour")) return "#f59e0b";
    return "#6b7280";
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      {/* Header */}
      <LinearGradient
        colors={["#1a237e", "#0d1b3e", "#0a1628"]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Emergency Alerts</Text>
          <TouchableOpacity style={styles.backButton}>
            <Ionicons name="notifications" size={18} color="#fff" />
            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>{emergencyAlerts.length}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Toggle View */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              activeView === "alerts" && styles.activeToggle,
            ]}
            onPress={() => setActiveView("alerts")}
          >
            <Ionicons
              name="list"
              size={15}
              color={activeView === "alerts" ? "#fff" : "#9ca3af"}
            />
            <Text
              style={[
                styles.toggleText,
                activeView === "alerts" && styles.activeToggleText,
              ]}
            >
              List View
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              activeView === "map" && styles.activeToggle,
            ]}
            onPress={() => setActiveView("map")}
          >
            <Ionicons
              name="map"
              size={15}
              color={activeView === "map" ? "#fff" : "#9ca3af"}
            />
            <Text
              style={[
                styles.toggleText,
                activeView === "map" && styles.activeToggleText,
              ]}
            >
              Map View
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {activeView === "alerts" ? (
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Filter Chips */}
          <View style={styles.filterRow}>
            {FILTER_OPTIONS.map((filter) => {
              const isActive = activeFilter === filter.id;
              const count =
                filter.id === "all"
                  ? emergencyAlerts.length
                  : emergencyAlerts.filter((a) => a.severity === filter.id)
                      .length;
              const severityColor =
                filter.id === "critical"
                  ? "#ef4444"
                  : filter.id === "warning"
                    ? "#f59e0b"
                    : filter.id === "info"
                      ? "#3b82f6"
                      : "#6b7280";
              return (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterChip,
                    isActive && styles.filterChipActive,
                  ]}
                  onPress={() => setActiveFilter(filter.id)}
                  activeOpacity={0.7}
                >
                  {filter.id !== "all" && (
                    <View
                      style={[
                        styles.filterDot,
                        { backgroundColor: severityColor },
                      ]}
                    />
                  )}
                  <Text
                    style={[
                      styles.filterLabel,
                      isActive && styles.filterLabelActive,
                    ]}
                  >
                    {filter.label}
                  </Text>
                  <Text
                    style={[
                      styles.filterBadge,
                      isActive && styles.filterBadgeActive,
                    ]}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Alerts List */}
          <ScrollView
            style={styles.alertsList}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.alertsContent}
          >
            {filteredAlerts.map((alert, index) => {
              const config = SEVERITY_CONFIG[alert.severity];
              const isExpanded = selectedAlert === alert.id;

              return (
                <TouchableOpacity
                  key={alert.id}
                  style={[
                    styles.alertCard,
                    isExpanded && { borderColor: config.color, borderWidth: 1 },
                  ]}
                  onPress={() => setSelectedAlert(isExpanded ? null : alert.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.alertCardHeader}>
                    <LinearGradient
                      colors={config.gradient}
                      style={styles.severityBadge}
                    >
                      <Ionicons
                        name={config.icon as any}
                        size={16}
                        color="#fff"
                      />
                    </LinearGradient>
                    <View style={styles.alertInfo}>
                      <View style={styles.alertTitleRow}>
                        <Text style={styles.alertTitle} numberOfLines={1}>
                          {alert.title}
                        </Text>
                        <View
                          style={[
                            styles.timeBadge,
                            {
                              backgroundColor:
                                getTimeBadgeColor(alert.time) + "20",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.timeBadgeText,
                              { color: getTimeBadgeColor(alert.time) },
                            ]}
                          >
                            {alert.time}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.alertLocationRow}>
                        <Ionicons name="location" size={12} color="#6b7280" />
                        <Text style={styles.alertLocation} numberOfLines={1}>
                          {alert.location}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {isExpanded && (
                    <Animated.View style={styles.alertExpanded}>
                      <Text style={styles.alertDescription}>
                        {alert.description}
                      </Text>
                      <View style={styles.alertStats}>
                        <View style={styles.alertStat}>
                          <Ionicons name="people" size={14} color="#6b7280" />
                          <Text style={styles.alertStatText}>
                            {alert.affectedAreas} areas affected
                          </Text>
                        </View>
                        <View style={styles.alertStat}>
                          <View
                            style={[
                              styles.severityDot,
                              { backgroundColor: config.color },
                            ]}
                          />
                          <Text style={styles.alertStatText}>
                            {config.label} Priority
                          </Text>
                        </View>
                      </View>
                      <View style={styles.alertActions}>
                        <TouchableOpacity
                          style={styles.alertAction}
                          onPress={() => {
                            setActiveView("map");
                            setSelectedAlert(alert.id);
                          }}
                        >
                          <Ionicons name="navigate" size={14} color="#3b82f6" />
                          <Text style={styles.alertActionText}>
                            View on Map
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.alertAction}
                          onPress={() =>
                            shareAlert(
                              alert.title,
                              alert.description,
                              alert.location,
                              alert.severity,
                            )
                          }
                        >
                          <Ionicons
                            name="share-social"
                            size={14}
                            color="#3b82f6"
                          />
                          <Text style={styles.alertActionText}>Share</Text>
                        </TouchableOpacity>
                      </View>
                    </Animated.View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Safety Tips Card */}
            <View style={styles.safetyCard}>
              <LinearGradient
                colors={["#1e3a5f", "#0f2744"]}
                style={styles.safetyGradient}
              >
                <View style={styles.safetyHeader}>
                  <Ionicons name="shield-checkmark" size={14} color="#22c55e" />
                  <Text style={styles.safetyTitle}>Stay Safe</Text>
                </View>
                <Text style={styles.safetyText}>
                  Follow official instructions. Keep emergency supplies ready.
                </Text>
                <TouchableOpacity style={styles.safetyButton}>
                  <Text style={styles.safetyButtonText}>View Safety Guide</Text>
                  <Ionicons name="arrow-forward" size={12} color="#3b82f6" />
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </ScrollView>
        </Animated.View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            mapType={mapType}
            initialRegion={{
              latitude: -6.2088,
              longitude: 106.8456,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            {emergencyAlerts.map((alert) => {
              const config = SEVERITY_CONFIG[alert.severity];
              return (
                <Marker
                  key={alert.id}
                  coordinate={alert.coordinates}
                  onPress={() => setSelectedAlert(alert.id)}
                >
                  <View style={styles.markerContainer}>
                    <LinearGradient
                      colors={config.gradient}
                      style={[
                        styles.markerGradient,
                        selectedAlert === alert.id && styles.markerSelected,
                      ]}
                    >
                      <Ionicons
                        name={config.icon as any}
                        size={14}
                        color="#fff"
                      />
                    </LinearGradient>
                  </View>
                </Marker>
              );
            })}
          </MapView>

          {/* Map Controls */}
          <View style={styles.mapControls}>
            <TouchableOpacity style={styles.mapButton} onPress={goToMyLocation}>
              <Ionicons name="locate" size={18} color="#3b82f6" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapButton} onPress={toggleMapType}>
              <Ionicons
                name={
                  mapType === "satellite"
                    ? "earth"
                    : mapType === "terrain"
                      ? "map"
                      : "layers"
                }
                size={18}
                color="#3b82f6"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.mapButton}
              onPress={() => setShowFilterModal(true)}
            >
              <Ionicons name="filter" size={18} color="#3b82f6" />
            </TouchableOpacity>
          </View>

          {/* Legend */}
          <View style={styles.mapLegend}>
            {Object.entries(SEVERITY_CONFIG).map(([key, config]) => (
              <View key={key} style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: config.color }]}
                />
                <Text style={styles.legendText}>{config.label}</Text>
              </View>
            ))}
          </View>

          {/* Selected Alert Overlay */}
          {selectedAlert && (
            <View style={styles.mapAlertOverlay}>
              {(() => {
                const alert = emergencyAlerts.find(
                  (a) => a.id === selectedAlert,
                );
                if (!alert) return null;
                const config = SEVERITY_CONFIG[alert.severity];
                return (
                  <TouchableOpacity
                    style={styles.overlayCard}
                    activeOpacity={0.9}
                    onPress={() => setSelectedAlert(null)}
                  >
                    <LinearGradient
                      colors={["#1a1f2e", "#0f1419"]}
                      style={styles.overlayGradient}
                    >
                      <View style={styles.overlayHeader}>
                        <LinearGradient
                          colors={config.gradient}
                          style={styles.overlaySeverity}
                        >
                          <Ionicons
                            name={config.icon as any}
                            size={16}
                            color="#fff"
                          />
                        </LinearGradient>
                        <View style={styles.overlayInfo}>
                          <Text style={styles.overlayTitle}>{alert.title}</Text>
                          <Text style={styles.overlayLocation}>
                            {alert.location}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.overlayClose}
                          onPress={() => setSelectedAlert(null)}
                        >
                          <Ionicons name="close" size={18} color="#6b7280" />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.overlayDescription}>
                        {alert.description}
                      </Text>
                      <View style={styles.overlayActions}>
                        <TouchableOpacity
                          style={styles.overlayAction}
                          onPress={() =>
                            openDirections(
                              alert.coordinates.latitude,
                              alert.coordinates.longitude,
                              alert.title,
                            )
                          }
                        >
                          <Ionicons name="navigate" size={15} color="#fff" />
                          <Text style={styles.overlayActionText}>
                            Directions
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.overlayAction,
                            styles.overlayActionSecondary,
                          ]}
                          onPress={() =>
                            shareAlert(
                              alert.title,
                              alert.description,
                              alert.location,
                              alert.severity,
                            )
                          }
                        >
                          <Ionicons
                            name="share-social"
                            size={15}
                            color="#3b82f6"
                          />
                          <Text style={styles.overlayActionTextSecondary}>
                            Share
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })()}
            </View>
          )}
        </View>
      )}

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={{ flex: 1, width: "100%" }}
            activeOpacity={1}
            onPress={() => setShowFilterModal(false)}
          />
          <View style={styles.filterModal}>
            <Text style={styles.filterModalTitle}>Filter Alerts</Text>
            {FILTER_OPTIONS.map((filter) => {
              const isActive = activeFilter === filter.id;
              const severityColor =
                filter.id === "critical"
                  ? "#ef4444"
                  : filter.id === "warning"
                    ? "#f59e0b"
                    : filter.id === "info"
                      ? "#3b82f6"
                      : "#6b7280";
              return (
                <TouchableOpacity
                  key={filter.id}
                  style={[
                    styles.filterModalItem,
                    isActive && styles.filterModalItemActive,
                  ]}
                  onPress={() => {
                    setActiveFilter(filter.id);
                    setShowFilterModal(false);
                  }}
                >
                  {filter.id !== "all" && (
                    <View
                      style={[
                        styles.filterModalDot,
                        { backgroundColor: severityColor },
                      ]}
                    />
                  )}
                  <Text
                    style={[
                      styles.filterModalText,
                      isActive && styles.filterModalTextActive,
                    ]}
                  >
                    {filter.label}
                  </Text>
                  {isActive && (
                    <Ionicons name="checkmark" size={18} color="#3b82f6" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  header: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 44,
    paddingBottom: 12,
    paddingHorizontal: 14,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  notificationBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "#ef4444",
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "bold",
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 10,
    padding: 3,
  },
  toggleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 5,
  },
  activeToggle: {
    backgroundColor: "rgba(59, 130, 246, 0.25)",
  },
  toggleText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#9ca3af",
  },
  activeToggleText: {
    color: "#fff",
  },
  content: {
    flex: 1,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    gap: 7,
  },
  filterChipActive: {
    backgroundColor: "rgba(59, 130, 246, 0.15)",
    borderColor: "rgba(59, 130, 246, 0.4)",
  },
  filterDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6b7280",
  },
  filterLabelActive: {
    color: "#fff",
    fontWeight: "600",
  },
  filterBadge: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4b5563",
    minWidth: 18,
    textAlign: "center",
  },
  filterBadgeActive: {
    color: "#93c5fd",
  },
  alertsList: {
    flex: 1,
  },
  alertsContent: {
    padding: 12,
    paddingTop: 2,
  },
  alertCard: {
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  alertCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  severityBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  alertInfo: {
    flex: 1,
    marginLeft: 10,
  },
  alertTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    flex: 1,
  },
  timeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  timeBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  alertLocationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 3,
  },
  alertLocation: {
    fontSize: 12,
    color: "#6b7280",
  },
  alertExpanded: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  alertDescription: {
    fontSize: 13,
    color: "#9ca3af",
    lineHeight: 18,
  },
  alertStats: {
    flexDirection: "row",
    marginTop: 10,
    gap: 16,
  },
  alertStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  alertStatText: {
    fontSize: 11,
    color: "#6b7280",
  },
  severityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  alertActions: {
    flexDirection: "row",
    marginTop: 12,
    gap: 8,
  },
  alertAction: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(59, 130, 246, 0.12)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  alertActionText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#3b82f6",
  },
  safetyCard: {
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 6,
  },
  safetyGradient: {
    padding: 10,
  },
  safetyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  safetyTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  safetyText: {
    fontSize: 11,
    color: "#9ca3af",
    lineHeight: 15,
  },
  safetyButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 3,
  },
  safetyButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3b82f6",
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: "center",
  },
  markerGradient: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  markerSelected: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
  },
  mapControls: {
    position: "absolute",
    right: 12,
    top: 12,
    gap: 8,
  },
  mapButton: {
    backgroundColor: "rgba(26, 31, 46, 0.95)",
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  mapLegend: {
    position: "absolute",
    left: 12,
    top: 12,
    backgroundColor: "rgba(10, 15, 26, 0.92)",
    borderRadius: 10,
    padding: 8,
    gap: 6,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: "#9ca3af",
  },
  mapAlertOverlay: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
  },
  overlayCard: {
    borderRadius: 12,
    overflow: "hidden",
  },
  overlayGradient: {
    padding: 12,
  },
  overlayHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  overlaySeverity: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  overlayInfo: {
    flex: 1,
    marginLeft: 10,
  },
  overlayTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  overlayLocation: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 2,
  },
  overlayClose: {
    padding: 2,
  },
  overlayDescription: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 10,
    lineHeight: 17,
  },
  overlayActions: {
    flexDirection: "row",
    marginTop: 12,
    gap: 8,
  },
  overlayAction: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3b82f6",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  overlayActionSecondary: {
    backgroundColor: "rgba(59, 130, 246, 0.12)",
  },
  overlayActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },
  overlayActionTextSecondary: {
    color: "#3b82f6",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  filterModal: {
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    padding: 16,
    width: width * 0.8,
    maxWidth: 300,
  },
  filterModalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 16,
    textAlign: "center",
  },
  filterModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    gap: 10,
  },
  filterModalItemActive: {
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },
  filterModalDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  filterModalText: {
    flex: 1,
    fontSize: 14,
    color: "#9ca3af",
  },
  filterModalTextActive: {
    color: "#fff",
    fontWeight: "500",
  },
});
