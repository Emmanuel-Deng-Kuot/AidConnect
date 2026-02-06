import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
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
import { logger } from "../debug/logger";
import { useAuth } from "../hooks/useAuth";
import { createVolunteer } from "../services/volunteers.service";
import { eventBus } from "../utils/eventBus";

const { width } = Dimensions.get("window");

type HelpType = {
  id: string;
  label: string;
  icon: string;
  color: string;
  gradient: readonly [string, string];
};

const HELP_TYPES: HelpType[] = [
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

const AVAILABILITY_OPTIONS = [
  { id: "now", label: "Available Now", icon: "flash", color: "#22d3ee" },
  { id: "today", label: "Today", icon: "sunny", color: "#fbbf24" },
  {
    id: "scheduled",
    label: "Scheduled",
    icon: "calendar-outline",
    color: "#a78bfa",
  },
];

export const VolunteerResponseScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string>("now");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState({
    latitude: -6.2088,
    longitude: 106.8456,
  });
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

  const toggleHelpType = (typeId: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId)
        ? prev.filter((t) => t !== typeId)
        : [...prev, typeId],
    );
  };

  const handleSubmit = async () => {
    logger.info("Submitting volunteer availability:", {
      helpTypes: selectedTypes,
      availability,
      description,
      location,
    });
    if (!user?.id) return;
    await createVolunteer({
      userId: user.id,
      userName: user.name || user.email || "Anonymous",
      skills: selectedTypes,
      location: {
        latitude: selectedCoords.latitude,
        longitude: selectedCoords.longitude,
      },
    });
    // optimistic update: notify listeners immediately
    try {
      eventBus.emit("activity:created", { type: "volunteer" });
    } catch {
      // ignore
    }
    navigation.goBack();
  };

  const isFormValid = selectedTypes.length > 0 && location.trim().length > 0;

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
          <Text style={styles.headerTitle}>Offer Help</Text>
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
            {/* Help Type Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What can you help with?</Text>
              <Text style={styles.sectionSubtitle}>Select all that apply</Text>
              <View style={styles.helpTypesGrid}>
                {HELP_TYPES.map((type) => {
                  const isSelected = selectedTypes.includes(type.id);
                  return (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.helpTypeCard,
                        isSelected && {
                          borderColor: type.color,
                          borderWidth: 2,
                        },
                      ]}
                      onPress={() => toggleHelpType(type.id)}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={
                          isSelected
                            ? type.gradient
                            : ([type.color + "20", type.color + "10"] as const)
                        }
                        style={styles.helpTypeIcon}
                      >
                        <Ionicons
                          name={type.icon as any}
                          size={24}
                          color={isSelected ? "#fff" : type.color}
                        />
                      </LinearGradient>
                      <Text
                        style={[
                          styles.helpTypeLabel,
                          isSelected && { color: "#fff" },
                        ]}
                      >
                        {type.label}
                      </Text>
                      {isSelected && (
                        <View
                          style={[
                            styles.checkBadge,
                            { backgroundColor: type.color },
                          ]}
                        >
                          <Ionicons name="checkmark" size={12} color="#fff" />
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Availability */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Availability</Text>
              <View style={styles.availabilityOptions}>
                {AVAILABILITY_OPTIONS.map((option) => {
                  const isSelected = availability === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.availabilityCard,
                        isSelected && styles.availabilityCardSelected,
                      ]}
                      onPress={() => setAvailability(option.id)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={option.icon as any}
                        size={20}
                        color={isSelected ? option.color : option.color + "80"}
                      />
                      <Text
                        style={[
                          styles.availabilityLabel,
                          isSelected && styles.availabilityLabelSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Location */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Location</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="navigate-circle" size={22} color="#22d3ee" />
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your area or address"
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

            {/* Additional Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              <Text style={styles.sectionSubtitle}>
                Optional - Skills, equipment, etc.
              </Text>
              <View style={styles.textAreaContainer}>
                <TextInput
                  style={styles.textArea}
                  placeholder="E.g., I have a vehicle, first aid training..."
                  placeholderTextColor="#4b5563"
                  multiline
                  numberOfLines={4}
                  value={description}
                  onChangeText={setDescription}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Stats Preview */}
            <View style={styles.statsCard}>
              <LinearGradient
                colors={["#1e3a5f", "#0f2744"]}
                style={styles.statsGradient}
              >
                <Text style={styles.statsTitle}>Your Impact</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>People Helped</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>Hours Given</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>New</Text>
                    <Text style={styles.statLabel}>Volunteer</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>
          </Animated.View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              !isFormValid && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isFormValid}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={
                isFormValid ? ["#22c55e", "#16a34a"] : ["#374151", "#374151"]
              }
              style={styles.submitGradient}
            >
              <Ionicons name="heart" size={22} color="#fff" />
              <Text style={styles.submitText}>Post Availability</Text>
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
                    colors={["#22c55e", "#16a34a"]}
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
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 12,
  },
  helpTypesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  helpTypeCard: {
    width: (width - 56) / 3,
    backgroundColor: "#1a1f2e",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  helpTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  helpTypeLabel: {
    fontSize: 12,
    color: "#9ca3af",
    textAlign: "center",
    fontWeight: "500",
  },
  checkBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  availabilityOptions: {
    flexDirection: "row",
    gap: 12,
  },
  availabilityCard: {
    flex: 1,
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    gap: 8,
  },
  availabilityCardSelected: {
    borderColor: "#22c55e",
    backgroundColor: "rgba(34, 197, 94, 0.1)",
  },
  availabilityLabel: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "500",
  },
  availabilityLabelSelected: {
    color: "#22c55e",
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
  statsCard: {
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 8,
  },
  statsGradient: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  statsTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.5)",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.1)",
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

export default VolunteerResponseScreen;
