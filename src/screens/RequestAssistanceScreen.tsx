import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { useAuth } from "../hooks/useAuth";
import { createRequest } from "../services/requests.service";
import { eventBus } from "../utils/eventBus";

const { width } = Dimensions.get("window");

type HelpCategory = {
  id: string;
  label: string;
  icon: string;
  color: string;
  gradient: readonly [string, string];
};

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "medical",
    label: "Medical",
    icon: "medkit",
    color: "#f43f5e",
    gradient: ["#f43f5e", "#e11d48"] as const,
  },
  {
    id: "food",
    label: "Food & Water",
    icon: "fast-food",
    color: "#fb923c",
    gradient: ["#fb923c", "#f97316"] as const,
  },
  {
    id: "shelter",
    label: "Shelter",
    icon: "bed",
    color: "#06b6d4",
    gradient: ["#06b6d4", "#0891b2"] as const,
  },
  {
    id: "transport",
    label: "Transport",
    icon: "car-sport",
    color: "#a78bfa",
    gradient: ["#a78bfa", "#8b5cf6"] as const,
  },
  {
    id: "rescue",
    label: "Rescue",
    icon: "shield-checkmark",
    color: "#f472b6",
    gradient: ["#f472b6", "#ec4899"] as const,
  },
  {
    id: "other",
    label: "Other",
    icon: "apps",
    color: "#94a3b8",
    gradient: ["#94a3b8", "#64748b"] as const,
  },
];

const URGENCY_LEVELS = [
  { id: "low", label: "Low", desc: "Within days", color: "#22c55e" },
  { id: "medium", label: "Medium", desc: "Within hours", color: "#f59e0b" },
  { id: "high", label: "High", desc: "Urgent", color: "#f97316" },
  {
    id: "critical",
    label: "Critical",
    desc: "Life-threatening",
    color: "#ef4444",
  },
];

export const RequestAssistanceScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [urgency, setUrgency] = useState<string>("medium");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [peopleCount, setPeopleCount] = useState("1");
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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

  const handleSubmit = async () => {
    setError(null);
    if (!selectedCategory || !urgency || !description.trim()) {
      setError("Please fill all required fields.");
      return;
    }
    if (!user?.id) {
      setError("You must be logged in to submit a request.");
      return;
    }
    setLoading(true);
    try {
      await createRequest({
        userId: user.id,
        userName: user.name || user.email || "Anonymous",
        category: selectedCategory,
        urgency,
        description,
        location: selectedCoords,
      });
      // optimistic update: notify listeners immediately
      try {
        eventBus.emit("activity:created", { type: "request" });
      } catch {
        // ignore
      }
      setLoading(false);
      setSelectedCategory(null);
      setUrgency("medium");
      setDescription("");
      setLocation("");
      setContactNumber("");
      setPeopleCount("1");
      navigation.navigate("MyRequests");
    } catch (e: any) {
      setLoading(false);
      setError(e.message || "Failed to submit request. Please try again.");
    }
  };

  const isFormValid =
    !!selectedCategory && !!urgency && description.trim().length > 0;

  const selectedCategoryData = HELP_CATEGORIES.find(
    (c) => c.id === selectedCategory,
  );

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
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Request Help</Text>
          <View style={styles.placeholder} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Category Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                What do you need help with?
              </Text>
              <View style={styles.categoriesGrid}>
                {HELP_CATEGORIES.map((category) => {
                  const isSelected = selectedCategory === category.id;
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.categoryCard,
                        isSelected && {
                          borderColor: category.color,
                          borderWidth: 2,
                        },
                      ]}
                      onPress={() => setSelectedCategory(category.id)}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={
                          isSelected
                            ? category.gradient
                            : [category.color + "20", category.color + "10"]
                        }
                        style={styles.categoryIcon}
                      >
                        <Ionicons
                          name={category.icon as any}
                          size={26}
                          color={isSelected ? "#fff" : category.color}
                        />
                      </LinearGradient>
                      <Text
                        style={[
                          styles.categoryLabel,
                          isSelected && { color: "#fff" },
                        ]}
                      >
                        {category.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Urgency Level */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Urgency Level</Text>
              <View style={styles.urgencyContainer}>
                {URGENCY_LEVELS.map((level) => {
                  const isSelected = urgency === level.id;
                  return (
                    <TouchableOpacity
                      key={level.id}
                      style={[
                        styles.urgencyCard,
                        isSelected && {
                          borderColor: level.color,
                          backgroundColor: level.color + "15",
                        },
                      ]}
                      onPress={() => setUrgency(level.id)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.urgencyDot,
                          { backgroundColor: level.color },
                        ]}
                      />
                      <View style={styles.urgencyText}>
                        <Text
                          style={[
                            styles.urgencyLabel,
                            isSelected && { color: level.color },
                          ]}
                        >
                          {level.label}
                        </Text>
                        <Text style={styles.urgencyDesc}>{level.desc}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Describe your situation</Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={styles.textArea}
                  placeholder="Please describe what happened and what help you need..."
                  placeholderTextColor="#4b5563"
                  multiline
                  numberOfLines={4}
                  value={description}
                  onChangeText={setDescription}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Location */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Location</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="navigate-circle" size={22} color="#22d3ee" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your address or landmark"
                  placeholderTextColor="#4b5563"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
              <TouchableOpacity
                style={styles.mapPickerButton}
                onPress={() => setShowMapPicker(true)}
                activeOpacity={0.7}
              >
                <Ionicons name="map-outline" size={18} color="#22d3ee" />
                <Text style={styles.mapPickerText}>Choose on Map</Text>
                <Ionicons name="chevron-forward" size={16} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Additional Details */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Details</Text>
              <View style={styles.detailsRow}>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Ionicons name="call" size={20} color="#6b7280" />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Contact number"
                    placeholderTextColor="#4b5563"
                    value={contactNumber}
                    onChangeText={setContactNumber}
                    keyboardType="phone-pad"
                  />
                </View>
                <View
                  style={[
                    styles.inputContainer,
                    { width: 100, marginLeft: 12 },
                  ]}
                >
                  <Ionicons name="people" size={20} color="#6b7280" />
                  <TextInput
                    style={styles.textInput}
                    placeholder="People"
                    placeholderTextColor="#4b5563"
                    value={peopleCount}
                    onChangeText={setPeopleCount}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>

            {/* Preview Card */}
            {selectedCategory && (
              <View style={styles.previewCard}>
                <LinearGradient
                  colors={
                    selectedCategoryData?.gradient || ["#1a1f2e", "#1a1f2e"]
                  }
                  style={styles.previewGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.previewHeader}>
                    <Ionicons
                      name={selectedCategoryData?.icon as any}
                      size={24}
                      color="#fff"
                    />
                    <Text style={styles.previewTitle}>
                      {selectedCategoryData?.label} Request
                    </Text>
                    <View
                      style={[
                        styles.previewBadge,
                        {
                          backgroundColor: URGENCY_LEVELS.find(
                            (u) => u.id === urgency,
                          )?.color,
                        },
                      ]}
                    >
                      <Text style={styles.previewBadgeText}>
                        {URGENCY_LEVELS.find((u) => u.id === urgency)?.label}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.previewDesc} numberOfLines={2}>
                    {description || "Your description will appear here..."}
                  </Text>
                </LinearGradient>
              </View>
            )}
          </Animated.View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          {error && (
            <Text style={{ color: "#ef4444", marginBottom: 8 }}>{error}</Text>
          )}
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!isFormValid || loading) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isFormValid || loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                isFormValid && !loading
                  ? ["#ef4444", "#dc2626"]
                  : ["#374151", "#374151"]
              }
              style={styles.submitGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons name="paper-plane" size={22} color="#fff" />
              )}
              <Text style={styles.submitText}>Submit Request</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Map Picker Modal */}
      <Modal
        visible={showMapPicker}
        animationType="slide"
        onRequestClose={() => setShowMapPicker(false)}
      >
        <View style={styles.mapModalContainer}>
          <LinearGradient
            colors={["#1a237e", "#0d1b3e", "#0a1628"]}
            style={styles.mapModalHeader}
          >
            <TouchableOpacity
              onPress={() => setShowMapPicker(false)}
              style={styles.mapModalClose}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.mapModalTitle}>Choose Location</Text>
            <View style={styles.placeholder} />
          </LinearGradient>

          <View style={styles.mapContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: selectedCoords.latitude,
                longitude: selectedCoords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              onPress={(e) => {
                setSelectedCoords(e.nativeEvent.coordinate);
              }}
            >
              <Marker
                coordinate={selectedCoords}
                draggable
                onDragEnd={(e) => setSelectedCoords(e.nativeEvent.coordinate)}
              >
                <View style={styles.markerContainer}>
                  <LinearGradient
                    colors={["#ef4444", "#dc2626"]}
                    style={styles.markerGradient}
                  >
                    <Ionicons name="location" size={20} color="#fff" />
                  </LinearGradient>
                </View>
              </Marker>
            </MapView>

            <View style={styles.mapInstructions}>
              <Ionicons name="information-circle" size={18} color="#3b82f6" />
              <Text style={styles.mapInstructionsText}>
                Tap on the map or drag the marker to select your location
              </Text>
            </View>
          </View>

          <View style={styles.mapModalFooter}>
            <View style={styles.coordsDisplay}>
              <Text style={styles.coordsLabel}>Selected Coordinates</Text>
              <Text style={styles.coordsValue}>
                {selectedCoords.latitude.toFixed(6)},{" "}
                {selectedCoords.longitude.toFixed(6)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.confirmLocationButton}
              onPress={() => {
                setLocation(
                  `${selectedCoords.latitude.toFixed(6)}, ${selectedCoords.longitude.toFixed(6)}`,
                );
                setShowMapPicker(false);
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={["#22c55e", "#16a34a"]}
                style={styles.confirmLocationGradient}
              >
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.confirmLocationText}>Confirm Location</Text>
              </LinearGradient>
            </TouchableOpacity>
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
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  placeholder: {
    width: 40,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 12,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryCard: {
    width: (width - 56) / 3,
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  categoryIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    fontWeight: "500",
  },
  urgencyContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  urgencyCard: {
    width: (width - 42) / 2,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: "transparent",
  },
  urgencyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  urgencyText: {
    flex: 1,
  },
  urgencyLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  urgencyDesc: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 2,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: "#fff",
  },
  locationButton: {
    padding: 4,
  },
  textAreaContainer: {
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 16,
  },
  textArea: {
    fontSize: 15,
    color: "#fff",
    minHeight: 100,
  },
  detailsRow: {
    flexDirection: "row",
  },
  previewCard: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 8,
  },
  previewGradient: {
    padding: 20,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    marginLeft: 10,
    flex: 1,
  },
  previewBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  previewDesc: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 32 : 16,
    backgroundColor: "#0a0f1a",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  submitButton: {
    borderRadius: 16,
    overflow: "hidden",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
  },
  submitText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
  mapPickerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    gap: 10,
  },
  mapPickerText: {
    flex: 1,
    fontSize: 14,
    color: "#3b82f6",
    fontWeight: "500",
  },
  mapModalContainer: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  mapModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  mapModalClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  mapModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapInstructions: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10, 15, 26, 0.9)",
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  mapInstructionsText: {
    flex: 1,
    fontSize: 13,
    color: "#9ca3af",
  },
  markerContainer: {
    alignItems: "center",
  },
  markerGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  mapModalFooter: {
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 32 : 16,
    backgroundColor: "#0a0f1a",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  coordsDisplay: {
    marginBottom: 16,
  },
  coordsLabel: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 4,
  },
  coordsValue: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "500",
  },
  confirmLocationButton: {
    borderRadius: 16,
    overflow: "hidden",
  },
  confirmLocationGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 10,
  },
  confirmLocationText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
});

export default RequestAssistanceScreen;
