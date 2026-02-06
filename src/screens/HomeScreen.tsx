import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, {
  MapPressEvent,
  Marker,
  PROVIDER_GOOGLE,
} from "react-native-maps";
import { EarthquakeEvent, fetchRecentEarthquakes } from "../api/earthQuake";
import {
  WeatherData,
  getWeatherByCoordinates,
  getWeatherIconUrl,
} from "../api/weather";
import { logger } from "../debug/logger";
import { firebaseApp } from "../firebase"; // Adjust the path if needed

import { useAuth } from "../hooks/useAuth";

const { width } = Dimensions.get("window");

const getMagnitudeColor = (magnitude: number): string => {
  if (magnitude >= 6) return "#ef4444";
  if (magnitude >= 5) return "#f97316";
  if (magnitude >= 4) return "#eab308";
  return "#22c55e";
};

const getMagnitudeLevel = (magnitude: number): string => {
  if (magnitude >= 6) return "Severe";
  if (magnitude >= 5) return "Moderate";
  if (magnitude >= 4) return "Light";
  return "Minor";
};

// Animated Card Component
const AnimatedCard = ({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: any;
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, fadeAnim, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: fadeAnim,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

export const HomeScreen = ({ navigation }: any) => {
  const { user } = useAuth();
  // SOS button state
  const [sosLoading, setSosLoading] = useState(false);
  const [sosDisabled, setSosDisabled] = useState(false);
  const [sosModalVisible, setSosModalVisible] = useState(false);

  // SOS handler
  const handleSOS = async () => {
    if (!user) {
      alert("You must be logged in to send an SOS alert.");
      return;
    }
    setSosLoading(true);
    setSosDisabled(true);
    try {
      // 1. Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setSosLoading(false);
        setSosDisabled(false);
        alert("Location permission is required to send an SOS alert.");
        return;
      }
      // 2. Get current location
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const latitude = loc.coords.latitude;
      const longitude = loc.coords.longitude;
      // 3. Send to Firestore
      const db = getFirestore(firebaseApp);
      await addDoc(collection(db, "sos_alerts"), {
        userId: user.id,
        name: user.name,
        phone: user.phone ?? null,
        location: { lat: latitude, lng: longitude },
        status: "active",
        createdAt: serverTimestamp(),
      });
      // 4. Show confirmation modal
      setSosModalVisible(true);
    } catch (err) {
      setSosDisabled(false);
      const errorMessage =
        err && typeof err === "object" && "message" in err
          ? (err as Error).message
          : JSON.stringify(err);
      alert("Failed to send SOS alert. Please try again.\n" + errorMessage);
    } finally {
      setSosLoading(false);
    }
  };
  const [refreshing, setRefreshing] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [earthquakes, setEarthquakes] = useState<EarthquakeEvent[]>([]);
  const [loadingQuakes, setLoadingQuakes] = useState(true);
  const [quakeError, setQuakeError] = useState<string | null>(null);
  const [searchVisible, setSearchVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState({
    name: "Jakarta",
    country: "Indonesia",
    latitude: -6.2088,
    longitude: 106.8456,
  });
  const [locationSearch, setLocationSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    earthquakes: EarthquakeEvent[];
    quickActions: {
      title: string;
      icon: string;
      color: string;
      action: string;
    }[];
  }>({ earthquakes: [], quickActions: [] });

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const searchInputRef = useRef<TextInput>(null);

  // Location search results from geocoding API
  const [locationResults, setLocationResults] = useState<
    { name: string; country: string; latitude: number; longitude: number }[]
  >([]);
  const [searchingLocation, setSearchingLocation] = useState(false);

  // State for using current GPS location
  // Removed unused gettingCurrentLocation state to fix lint error.

  // State for map picker mode
  const [mapPickerMode, setMapPickerMode] = useState(false);
  const [mapMarker, setMapMarker] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const mapPickerRef = useRef<MapView>(null);

  // Popular cities organized by region for quick selection
  const POPULAR_CITIES = [
    // Asia
    {
      name: "Jakarta",
      country: "Indonesia",
      latitude: -6.2088,
      longitude: 106.8456,
      region: "Asia",
    },
    {
      name: "Tokyo",
      country: "Japan",
      latitude: 35.6762,
      longitude: 139.6503,
      region: "Asia",
    },
    {
      name: "Mumbai",
      country: "India",
      latitude: 19.076,
      longitude: 72.8777,
      region: "Asia",
    },
    {
      name: "Bangkok",
      country: "Thailand",
      latitude: 13.7563,
      longitude: 100.5018,
      region: "Asia",
    },
    {
      name: "Seoul",
      country: "South Korea",
      latitude: 37.5665,
      longitude: 126.978,
      region: "Asia",
    },
    {
      name: "Manila",
      country: "Philippines",
      latitude: 14.5995,
      longitude: 120.9842,
      region: "Asia",
    },
    {
      name: "Hong Kong",
      country: "China",
      latitude: 22.3193,
      longitude: 114.1694,
      region: "Asia",
    },
    // Americas
    {
      name: "New York",
      country: "USA",
      latitude: 40.7128,
      longitude: -74.006,
      region: "Americas",
    },
    {
      name: "Los Angeles",
      country: "USA",
      latitude: 34.0522,
      longitude: -118.2437,
      region: "Americas",
    },
    {
      name: "São Paulo",
      country: "Brazil",
      latitude: -23.5505,
      longitude: -46.6333,
      region: "Americas",
    },
    {
      name: "Mexico City",
      country: "Mexico",
      latitude: 19.4326,
      longitude: -99.1332,
      region: "Americas",
    },
    {
      name: "Toronto",
      country: "Canada",
      latitude: 43.6532,
      longitude: -79.3832,
      region: "Americas",
    },
    // Europe
    {
      name: "London",
      country: "UK",
      latitude: 51.5074,
      longitude: -0.1278,
      region: "Europe",
    },
    {
      name: "Paris",
      country: "France",
      latitude: 48.8566,
      longitude: 2.3522,
      region: "Europe",
    },
    {
      name: "Berlin",
      country: "Germany",
      latitude: 52.52,
      longitude: 13.405,
      region: "Europe",
    },
    {
      name: "Rome",
      country: "Italy",
      latitude: 41.9028,
      longitude: 12.4964,
      region: "Europe",
    },
    {
      name: "Madrid",
      country: "Spain",
      latitude: 40.4168,
      longitude: -3.7038,
      region: "Europe",
    },
    // Oceania & Africa
    {
      name: "Sydney",
      country: "Australia",
      latitude: -33.8688,
      longitude: 151.2093,
      region: "Oceania",
    },
    {
      name: "Melbourne",
      country: "Australia",
      latitude: -37.8136,
      longitude: 144.9631,
      region: "Oceania",
    },
    {
      name: "Cairo",
      country: "Egypt",
      latitude: 30.0444,
      longitude: 31.2357,
      region: "Africa",
    },
    {
      name: "Lagos",
      country: "Nigeria",
      latitude: 6.5244,
      longitude: 3.3792,
      region: "Africa",
    },
    {
      name: "Cape Town",
      country: "South Africa",
      latitude: -33.9249,
      longitude: 18.4241,
      region: "Africa",
    },
  ];

  // Search any location worldwide using OpenStreetMap Nominatim API
  const searchLocations = async (query: string) => {
    if (query.trim().length < 2) {
      setLocationResults([]);
      return;
    }

    setSearchingLocation(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=15&addressdetails=1`,
        {
          headers: {
            "User-Agent": "AidConnect/1.0",
          },
        },
      );
      const data = await response.json();

      const results = data.map((item: any) => ({
        name:
          item.address?.city ||
          item.address?.town ||
          item.address?.village ||
          item.address?.state ||
          item.name,
        country: item.address?.country || "",
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        displayName: item.display_name,
      }));

      // Remove duplicates based on name and country
      const uniqueResults = results.filter(
        (item: any, index: number, self: any[]) =>
          index ===
          self.findIndex(
            (t) => t.name === item.name && t.country === item.country,
          ),
      );

      setLocationResults(uniqueResults);
    } catch (error) {
      logger.error("Location search error", error);
      setLocationResults([]);
    } finally {
      setSearchingLocation(false);
    }
  };

  // Debounce location search (300ms for faster response)
  const locationSearchTimeout = useRef<NodeJS.Timeout | null>(null);
  const handleLocationSearch = (text: string) => {
    setLocationSearch(text);

    if (locationSearchTimeout.current) {
      clearTimeout(locationSearchTimeout.current);
    }

    locationSearchTimeout.current = setTimeout(() => {
      searchLocations(text);
    }, 300) as unknown as NodeJS.Timeout;
  };

  // Get current location using GPS
  // Removed unused getCurrentLocation function to fix lint error.

  // Handle map press to select location
  const handleMapPress = async (event: MapPressEvent) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setMapMarker({ latitude, longitude });
    setReverseGeocoding(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
        { headers: { "User-Agent": "AidConnect/1.0" } },
      );
      const data = await response.json();

      const cityName =
        data.address?.city ||
        data.address?.town ||
        data.address?.village ||
        data.address?.county ||
        data.address?.state ||
        "Selected Location";
      const countryName = data.address?.country || "";

      // Auto-select the location after reverse geocoding
      selectLocation({
        name: cityName,
        country: countryName,
        latitude,
        longitude,
      });
      setMapPickerMode(false);
      setMapMarker(null);
    } catch (error) {
      logger.error("Error reverse geocoding", error);
    } finally {
      setReverseGeocoding(false);
    }
  };

  // Display cities: search results if searching, otherwise popular cities
  const displayCities =
    locationSearch.length > 0 ? locationResults : POPULAR_CITIES;

  useEffect(() => {
    fetchWeather();
    fetchQuakes();
    startPulseAnimation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocation]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  };

  const fetchWeather = async () => {
    try {
      setLoadingWeather(true);
      setWeatherError(null);
      const result = await getWeatherByCoordinates(
        selectedLocation.latitude,
        selectedLocation.longitude,
      );
      if (result.success && result.data) {
        setWeather(result.data);
      } else {
        logger.error("Failed to fetch weather", result.error);
        setWeatherError(result.error || "Unable to load weather");
      }
    } catch (error) {
      logger.error("Weather fetch error", error);
      setWeatherError("Unable to load weather");
    } finally {
      setLoadingWeather(false);
    }
  };

  const fetchQuakes = async () => {
    try {
      setLoadingQuakes(true);
      setQuakeError(null);
      const result = await fetchRecentEarthquakes({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        maxradiuskm: 1000,
        minmagnitude: 2.5,
        limit: 10,
      });
      if (result.success && result.data) {
        setEarthquakes(result.data);
      } else {
        logger.error("Failed to fetch earthquakes", result.error);
        setQuakeError(result.error || "Unable to load earthquakes");
      }
    } catch (error) {
      logger.error("Earthquake fetch error", error);
      setQuakeError("Unable to load earthquakes");
    } finally {
      setLoadingQuakes(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    logger.info("Refreshing home screen data");
    await Promise.all([fetchWeather(), fetchQuakes()]);
    setRefreshing(false);
  };

  const getInitials = (name: string) => {
    if (!name) return "U";
    // Split by spaces, dots, underscores, or hyphens
    const parts = name.split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0].toUpperCase()}.${parts[1][0].toUpperCase()}`;
    }
    return name.substring(0, 2).toUpperCase();
  };

  const quickActionsData = [
    {
      title: "Request Help",
      icon: "megaphone" as const,
      gradient: ["#f43f5e", "#e11d48"] as const,
      screen: "Requests" as const,
      params: undefined,
    },
    {
      title: "Offer Help",
      icon: "heart-circle" as const,
      gradient: ["#22c55e", "#16a34a"] as const,
      screen: "VolunteerResponse" as const,
      params: undefined,
    },
    {
      title: "View Map",
      icon: "globe" as const,
      gradient: ["#06b6d4", "#0891b2"] as const,
      screen: "Map" as const,
      params: undefined,
    },
    {
      title: "Alerts",
      icon: "notifications" as const,
      gradient: ["#f59e0b", "#d97706"] as const,
      screen: "AlertsMap" as const,
      params: undefined,
    },
  ];

  // Generate real-time notifications from weather and earthquake data
  const generateNotifications = () => {
    const notifications: {
      id: string;
      type: string;
      title: string;
      message: string;
      time: string;
      icon: string;
      color: string;
      read: boolean;
    }[] = [];

    // Weather-based notifications
    if (weather) {
      const weatherDesc = weather.description.toLowerCase();
      const temp = weather.temperature;
      const humidity = weather.humidity;

      // Rain/Storm alerts
      if (
        weatherDesc.includes("rain") ||
        weatherDesc.includes("storm") ||
        weatherDesc.includes("thunder")
      ) {
        notifications.push({
          id: "weather-rain",
          type: "weather",
          title: "Rain Alert",
          message: `${weather.description.charAt(0).toUpperCase() + weather.description.slice(1)} in ${weather.city}. Take precautions and stay safe.`,
          time: "Now",
          icon: "rainy",
          color: "#06b6d4",
          read: false,
        });
      }

      // Flood risk (high humidity + rain conditions)
      if (humidity > 80 && weatherDesc.includes("rain")) {
        notifications.push({
          id: "flood-risk",
          type: "alert",
          title: "Flood Risk Warning",
          message: `High humidity (${humidity}%) with rain conditions. Be aware of potential flooding in low-lying areas.`,
          time: "Now",
          icon: "water",
          color: "#3b82f6",
          read: false,
        });
      }

      // Extreme heat
      if (temp > 35) {
        notifications.push({
          id: "heat-alert",
          type: "weather",
          title: "Extreme Heat Warning",
          message: `Temperature is ${temp}°C. Stay hydrated and avoid prolonged sun exposure.`,
          time: "Now",
          icon: "sunny",
          color: "#f59e0b",
          read: false,
        });
      }

      // Cold weather
      if (temp < 10) {
        notifications.push({
          id: "cold-alert",
          type: "weather",
          title: "Cold Weather Alert",
          message: `Temperature is ${temp}°C. Dress warmly and protect vulnerable individuals.`,
          time: "Now",
          icon: "snow",
          color: "#60a5fa",
          read: false,
        });
      }

      // Strong winds
      if (weather.windSpeed > 10) {
        notifications.push({
          id: "wind-alert",
          type: "weather",
          title: "Strong Wind Advisory",
          message: `Wind speed is ${weather.windSpeed.toFixed(1)} m/s. Secure loose objects outdoors.`,
          time: "Now",
          icon: "flag",
          color: "#8b5cf6",
          read: false,
        });
      }
    }

    // Earthquake notifications
    earthquakes.forEach((quake, index) => {
      const timeAgo = getTimeAgo(quake.time);
      const severity =
        quake.magnitude >= 6
          ? "Severe"
          : quake.magnitude >= 5
            ? "Moderate"
            : quake.magnitude >= 4
              ? "Light"
              : "Minor";

      notifications.push({
        id: `quake-${quake.id}`,
        type: "earthquake",
        title: `${severity} Earthquake Detected`,
        message: `M${quake.magnitude.toFixed(1)} earthquake at ${quake.place}. Depth: ${quake.depth.toFixed(1)} km.`,
        time: timeAgo,
        icon: "pulse",
        color:
          quake.magnitude >= 6
            ? "#ef4444"
            : quake.magnitude >= 5
              ? "#f97316"
              : quake.magnitude >= 4
                ? "#eab308"
                : "#22c55e",
        read: index > 0, // First earthquake is unread
      });
    });

    return notifications;
  };

  const getTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  const notificationsData = generateNotifications();
  const unreadCount = notificationsData.filter((n) => !n.read).length;

  const handleQuickAction = (screen: string, params?: object) => {
    if (params) {
      navigation.navigate(screen, params);
    } else {
      navigation.navigate(screen);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setSearchResults({ earthquakes: [], quickActions: [] });
      return;
    }

    const lowerQuery = query.toLowerCase();

    // Search earthquakes
    const filteredQuakes = earthquakes.filter(
      (quake) =>
        quake.place.toLowerCase().includes(lowerQuery) ||
        getMagnitudeLevel(quake.magnitude).toLowerCase().includes(lowerQuery),
    );

    // Search quick actions
    const filteredActions = quickActionsData
      .filter((action) => action.title.toLowerCase().includes(lowerQuery))
      .map((action) => ({
        title: action.title,
        icon: action.icon,
        color: action.gradient[0],
        action: action.screen,
      }));

    setSearchResults({
      earthquakes: filteredQuakes,
      quickActions: filteredActions,
    });
  };

  const openSearch = () => {
    setSearchVisible(true);
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  const closeSearch = () => {
    setSearchVisible(false);
    setSearchQuery("");
    setSearchResults({ earthquakes: [], quickActions: [] });
  };

  const selectLocation = (city: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  }) => {
    setSelectedLocation(city);
    setLocationPickerVisible(false);
    setLocationSearch("");
    setLocationResults([]);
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
            style={styles.avatarButton}
            onPress={() => navigation.navigate("Profile")}
            activeOpacity={0.7}
          >
            <Text style={styles.avatarText}>
              {getInitials(user?.name || "User")}
            </Text>
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconButton} onPress={openSearch}>
              <Ionicons name="search" size={22} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setNotificationsVisible(true)}
            >
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#ec4899"
            colors={["#ec4899"]}
          />
        }
      >
        {/* Weather Card */}
        <AnimatedCard delay={100} style={styles.section}>
          <View style={styles.weatherCard}>
            <LinearGradient
              colors={["#1e3a5f", "#0f2744"]}
              style={styles.weatherGradient}
            >
              {loadingWeather ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color="#fff" size="large" />
                  <Text style={styles.loadingText}>Loading weather...</Text>
                </View>
              ) : weather ? (
                <>
                  <View style={styles.weatherTop}>
                    <View style={styles.weatherMain}>
                      <Text style={styles.weatherTemp}>
                        {weather.temperature}°
                      </Text>
                      <TouchableOpacity
                        onPress={() => setLocationPickerVisible(true)}
                        style={styles.locationButton}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="location" size={16} color="#22d3ee" />
                        <Text style={styles.weatherCity}>
                          {weather.city}, {weather.country}
                        </Text>
                        <Ionicons
                          name="chevron-down"
                          size={14}
                          color="#9ca3af"
                        />
                      </TouchableOpacity>
                      <Text style={styles.weatherDesc}>
                        {weather.description.charAt(0).toUpperCase() +
                          weather.description.slice(1)}
                      </Text>
                    </View>
                    <View style={styles.weatherIconContainer}>
                      <Image
                        source={{ uri: getWeatherIconUrl(weather.icon) }}
                        style={styles.weatherIcon}
                      />
                    </View>
                  </View>
                  <View style={styles.weatherStats}>
                    <View style={styles.weatherStat}>
                      <Ionicons
                        name="water-outline"
                        size={18}
                        color="#60a5fa"
                      />
                      <Text style={styles.statValue}>{weather.humidity}%</Text>
                      <Text style={styles.statLabel}>Humidity</Text>
                    </View>
                    <View style={styles.weatherStatDivider} />
                    <View style={styles.weatherStat}>
                      <Ionicons
                        name="speedometer-outline"
                        size={18}
                        color="#60a5fa"
                      />
                      <Text style={styles.statValue}>
                        {weather.windSpeed.toFixed(1)}
                      </Text>
                      <Text style={styles.statLabel}>Wind m/s</Text>
                    </View>
                    <View style={styles.weatherStatDivider} />
                    <View style={styles.weatherStat}>
                      <Ionicons
                        name="thermometer-outline"
                        size={18}
                        color="#60a5fa"
                      />
                      <Text style={styles.statValue}>{weather.feelsLike}°</Text>
                      <Text style={styles.statLabel}>Feels like</Text>
                    </View>
                  </View>
                </>
              ) : (
                <View style={styles.errorContainer}>
                  <Ionicons
                    name="cloud-offline-outline"
                    size={40}
                    color="#6b7280"
                  />
                  <Text style={styles.errorText}>{weatherError}</Text>
                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={fetchWeather}
                  >
                    <Text style={styles.retryText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              )}
            </LinearGradient>
          </View>
        </AnimatedCard>

        {/* Quick Actions */}
        <AnimatedCard delay={200} style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            {quickActionsData.map((action) => (
              <TouchableOpacity
                key={action.title}
                style={styles.actionCard}
                onPress={() => handleQuickAction(action.screen, action.params)}
              >
                <LinearGradient
                  colors={action.gradient}
                  style={styles.actionGradient}
                >
                  <Ionicons name={action.icon} size={28} color="#fff" />
                </LinearGradient>
                <Text style={styles.actionText}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </AnimatedCard>

        {/* Earthquake Activity */}
        <AnimatedCard delay={300} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Earthquake Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Map")}>
              <Text style={styles.seeAll}>View Map</Text>
            </TouchableOpacity>
          </View>

          {loadingQuakes ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color="#ec4899" />
              <Text style={styles.loadingCardText}>Loading earthquakes...</Text>
            </View>
          ) : earthquakes.length > 0 ? (
            earthquakes.slice(0, 3).map((quake, index) => (
              <AnimatedCard key={quake.id} delay={350 + index * 100}>
                <TouchableOpacity style={styles.quakeCard} activeOpacity={0.7}>
                  <View
                    style={[
                      styles.magnitudeBadge,
                      { backgroundColor: getMagnitudeColor(quake.magnitude) },
                    ]}
                  >
                    <Text style={styles.magnitudeText}>
                      {quake.magnitude.toFixed(1)}
                    </Text>
                    <Text style={styles.magnitudeLabel}>
                      {getMagnitudeLevel(quake.magnitude)}
                    </Text>
                  </View>
                  <View style={styles.quakeInfo}>
                    <Text style={styles.quakePlace} numberOfLines={1}>
                      {quake.place}
                    </Text>
                    <View style={styles.quakeDetails}>
                      <View style={styles.quakeDetail}>
                        <Ionicons name="arrow-down" size={14} color="#6b7280" />
                        <Text style={styles.quakeDetailText}>
                          {quake.depth.toFixed(1)} km deep
                        </Text>
                      </View>
                      <View style={styles.quakeDetail}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color="#6b7280"
                        />
                        <Text style={styles.quakeDetailText}>
                          {new Date(quake.time).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#4b5563" />
                </TouchableOpacity>
              </AnimatedCard>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="earth-outline" size={40} color="#4b5563" />
              <Text style={styles.emptyText}>
                {quakeError || "No recent earthquakes"}
              </Text>
              <TouchableOpacity
                style={styles.retryButton}
                onPress={fetchQuakes}
              >
                <Text style={styles.retryText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          )}
        </AnimatedCard>

        {/* Emergency SOS Button */}
        <AnimatedCard delay={500} style={styles.section}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={styles.sosButton}
              activeOpacity={0.8}
              onPress={handleSOS}
              disabled={sosDisabled || sosLoading}
            >
              <LinearGradient
                colors={["#dc2626", "#991b1b"]}
                style={styles.sosGradient}
              >
                {sosLoading ? (
                  <ActivityIndicator color="#fff" size={28} />
                ) : (
                  <Ionicons name="warning" size={32} color="#fff" />
                )}
                <View style={styles.sosTextContainer}>
                  <Text style={styles.sosTitle}>Emergency SOS</Text>
                  <Text style={styles.sosSubtitle}>
                    {sosDisabled
                      ? "Alert sent"
                      : "Press for emergency services"}
                  </Text>
                </View>
              </LinearGradient>
              {/* SOS Confirmation Modal */}
              <Modal
                visible={sosModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setSosModalVisible(false)}
              >
                <View
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "rgba(0,0,0,0.5)",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#fff",
                      borderRadius: 16,
                      padding: 28,
                      alignItems: "center",
                      minWidth: 260,
                    }}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={48}
                      color="#22c55e"
                      style={{ marginBottom: 12 }}
                    />
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "bold",
                        marginBottom: 8,
                        color: "#111",
                      }}
                    >
                      Emergency alert sent
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        color: "#333",
                        textAlign: "center",
                        marginBottom: 18,
                      }}
                    >
                      Help is on the way.
                    </Text>
                    <TouchableOpacity
                      style={{
                        backgroundColor: "#22c55e",
                        borderRadius: 8,
                        paddingVertical: 8,
                        paddingHorizontal: 24,
                      }}
                      onPress={() => setSosModalVisible(false)}
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontWeight: "bold",
                          fontSize: 16,
                        }}
                      >
                        OK
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            </TouchableOpacity>
          </Animated.View>
        </AnimatedCard>

        {/* Safety Tips */}
        <AnimatedCard delay={600} style={styles.section}>
          <Text style={styles.sectionTitle}>Safety Tips</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tipsContainer}
          >
            <TouchableOpacity
              style={styles.tipCard}
              onPress={() =>
                navigation.navigate("SafetyDetail", { type: "flood" })
              }
            >
              <LinearGradient
                colors={["#0ea5e9", "#0284c7"]}
                style={styles.tipGradient}
              >
                <Ionicons name="water" size={24} color="#fff" />
                <Text style={styles.tipTitle}>Flood Safety</Text>
                <Text style={styles.tipDesc}>
                  Learn what to do during floods
                </Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tipCard}
              onPress={() =>
                navigation.navigate("SafetyDetail", { type: "fire" })
              }
            >
              <LinearGradient
                colors={["#f59e0b", "#d97706"]}
                style={styles.tipGradient}
              >
                <Ionicons name="flame" size={24} color="#fff" />
                <Text style={styles.tipTitle}>Fire Safety</Text>
                <Text style={styles.tipDesc}>Fire prevention tips</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tipCard}
              onPress={() =>
                navigation.navigate("SafetyDetail", {
                  type: "earthquake",
                })
              }
            >
              <LinearGradient
                colors={["#8b5cf6", "#7c3aed"]}
                style={styles.tipGradient}
              >
                <Ionicons name="pulse" size={24} color="#fff" />
                <Text style={styles.tipTitle}>Earthquake</Text>
                <Text style={styles.tipDesc}>Drop, Cover, Hold On</Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </AnimatedCard>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Search Modal */}
      <Modal
        visible={searchVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeSearch}
      >
        <View style={styles.searchModalContainer}>
          <LinearGradient
            colors={["#1a237e", "#0d1b3e", "#0a1628"]}
            style={styles.searchHeader}
          >
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color="#9ca3af" />
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                placeholder="Search earthquakes, actions..."
                placeholderTextColor="#6b7280"
                value={searchQuery}
                onChangeText={handleSearch}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => handleSearch("")}>
                  <Ionicons name="close-circle" size={20} color="#6b7280" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={closeSearch} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </LinearGradient>

          <ScrollView style={styles.searchResults}>
            {searchQuery.length === 0 ? (
              <View style={styles.searchPlaceholder}>
                <Ionicons name="search" size={48} color="#374151" />
                <Text style={styles.searchPlaceholderText}>
                  Search for earthquakes, quick actions, and more
                </Text>
              </View>
            ) : (
              <>
                {/* Quick Actions Results */}
                {searchResults.quickActions.length > 0 && (
                  <View style={styles.searchSection}>
                    <Text style={styles.searchSectionTitle}>Quick Actions</Text>
                    {searchResults.quickActions.map((action, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.searchResultItem}
                        onPress={() => {
                          closeSearch();
                          navigation.navigate(action.action);
                        }}
                      >
                        <View
                          style={[
                            styles.searchResultIcon,
                            { backgroundColor: action.color },
                          ]}
                        >
                          <Ionicons
                            name={action.icon as any}
                            size={18}
                            color="#fff"
                          />
                        </View>
                        <Text style={styles.searchResultText}>
                          {action.title}
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#6b7280"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Earthquake Results */}
                {searchResults.earthquakes.length > 0 && (
                  <View style={styles.searchSection}>
                    <Text style={styles.searchSectionTitle}>Earthquakes</Text>
                    {searchResults.earthquakes.map((quake) => (
                      <TouchableOpacity
                        key={quake.id}
                        style={styles.searchResultItem}
                        onPress={() => {
                          closeSearch();
                          navigation.navigate("AlertsMap");
                        }}
                      >
                        <View
                          style={[
                            styles.searchResultIcon,
                            {
                              backgroundColor: getMagnitudeColor(
                                quake.magnitude,
                              ),
                            },
                          ]}
                        >
                          <Text style={styles.magnitudeSmall}>
                            {quake.magnitude.toFixed(1)}
                          </Text>
                        </View>
                        <View style={styles.searchResultInfo}>
                          <Text
                            style={styles.searchResultText}
                            numberOfLines={1}
                          >
                            {quake.place}
                          </Text>
                          <Text style={styles.searchResultSubtext}>
                            {getMagnitudeLevel(quake.magnitude)} • Depth:{" "}
                            {quake.depth.toFixed(1)} km
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#6b7280"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* No Results */}
                {searchResults.quickActions.length === 0 &&
                  searchResults.earthquakes.length === 0 && (
                    <View style={styles.noResults}>
                      <Ionicons name="search" size={48} color="#374151" />
                      <Text style={styles.noResultsText}>
                        No results found for &quot;{searchQuery}&quot;
                      </Text>
                    </View>
                  )}
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal
        visible={notificationsVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setNotificationsVisible(false)}
      >
        <View style={styles.notificationModalContainer}>
          <LinearGradient
            colors={["#1a237e", "#0d1b3e", "#0a1628"]}
            style={styles.notificationHeader}
          >
            <Text style={styles.notificationHeaderTitle}>Notifications</Text>
            <TouchableOpacity
              onPress={() => setNotificationsVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>

          <ScrollView style={styles.notificationsList}>
            {notificationsData.length > 0 ? (
              notificationsData.map((notification) => (
                <TouchableOpacity
                  key={notification.id}
                  style={[
                    styles.notificationItem,
                    !notification.read && styles.notificationUnread,
                  ]}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.notificationIconContainer,
                      { backgroundColor: notification.color + "20" },
                    ]}
                  >
                    <Ionicons
                      name={notification.icon as any}
                      size={22}
                      color={notification.color}
                    />
                  </View>
                  <View style={styles.notificationContent}>
                    <View style={styles.notificationTitleRow}>
                      <Text style={styles.notificationTitle}>
                        {notification.title}
                      </Text>
                      {!notification.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.notificationMessage} numberOfLines={2}>
                      {notification.message}
                    </Text>
                    <Text style={styles.notificationTime}>
                      {notification.time}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyNotifications}>
                <Ionicons
                  name="notifications-off-outline"
                  size={48}
                  color="#4b5563"
                />
                <Text style={styles.emptyNotificationsText}>
                  No notifications yet
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* Location Picker Modal */}
      <Modal
        visible={locationPickerVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setLocationPickerVisible(false);
          setMapPickerMode(false);
          setMapMarker(null);
        }}
      >
        <View style={styles.locationModalContainer}>
          <LinearGradient
            colors={["#1a237e", "#0d1b3e", "#0a1628"] as const}
            style={styles.locationHeader}
          >
            {mapPickerMode ? (
              <TouchableOpacity
                onPress={() => {
                  setMapPickerMode(false);
                  setMapMarker(null);
                }}
                style={styles.backButton}
              >
                <Ionicons name="arrow-back" size={24} color="#fff" />
              </TouchableOpacity>
            ) : null}
            <Text
              style={[
                styles.locationHeaderTitle,
                mapPickerMode && { marginLeft: 12 },
              ]}
            >
              {mapPickerMode ? "Tap on Map" : "Select Location"}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setLocationPickerVisible(false);
                setLocationSearch("");
                setLocationResults([]);
                setMapPickerMode(false);
                setMapMarker(null);
              }}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>

          {mapPickerMode ? (
            /* Map Picker View */
            <View style={styles.mapPickerContainer}>
              <MapView
                ref={mapPickerRef}
                style={styles.mapPicker}
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                  latitude: selectedLocation.latitude,
                  longitude: selectedLocation.longitude,
                  latitudeDelta: 30,
                  longitudeDelta: 30,
                }}
                onPress={handleMapPress}
                showsUserLocation={true}
                showsMyLocationButton={false}
              >
                {mapMarker && (
                  <Marker coordinate={mapMarker} pinColor="#22d3ee" />
                )}
              </MapView>

              {/* Map Instructions Overlay */}
              <View style={styles.mapInstructionsOverlay}>
                <View style={styles.mapInstructionsBadge}>
                  <Ionicons name="finger-print" size={16} color="#22d3ee" />
                  <Text style={styles.mapInstructionsText}>
                    {reverseGeocoding
                      ? "Getting location info..."
                      : "Tap anywhere to select location"}
                  </Text>
                  {reverseGeocoding && (
                    <ActivityIndicator
                      size="small"
                      color="#22d3ee"
                      style={{ marginLeft: 8 }}
                    />
                  )}
                </View>
              </View>

              {/* Current Selected Location on Map */}
              <View style={styles.mapSelectedLocation}>
                <Ionicons name="location" size={18} color="#22d3ee" />
                <Text style={styles.mapSelectedLocationText} numberOfLines={1}>
                  {selectedLocation.name}, {selectedLocation.country}
                </Text>
              </View>
            </View>
          ) : (
            /* Search/List View */
            <>
              {/* Search Input */}
              <View style={styles.locationSearchContainer}>
                <Ionicons name="search" size={20} color="#9ca3af" />
                <TextInput
                  style={styles.locationSearchInput}
                  placeholder="Search city, country, or address..."
                  placeholderTextColor="#6b7280"
                  value={locationSearch}
                  onChangeText={handleLocationSearch}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {searchingLocation && (
                  <ActivityIndicator size="small" color="#22d3ee" />
                )}
                {locationSearch.length > 0 && !searchingLocation && (
                  <TouchableOpacity
                    onPress={() => {
                      setLocationSearch("");
                      setLocationResults([]);
                    }}
                  >
                    <Ionicons name="close-circle" size={20} color="#6b7280" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Section Label */}
              {locationSearch.length === 0 && (
                <Text style={styles.popularCitiesLabel}>🌍 Popular Cities</Text>
              )}
              {locationSearch.length > 0 && locationResults.length > 0 && (
                <Text style={styles.popularCitiesLabel}>
                  📍 Search Results ({locationResults.length})
                </Text>
              )}

              <ScrollView
                style={styles.citiesList}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {searchingLocation ? (
                  <View style={styles.searchingContainer}>
                    <ActivityIndicator size="large" color="#22d3ee" />
                    <Text style={styles.searchingText}>
                      Searching worldwide...
                    </Text>
                  </View>
                ) : displayCities.length > 0 ? (
                  displayCities.map((city, index) => (
                    <TouchableOpacity
                      key={`${city.name}-${city.country}-${index}`}
                      style={[
                        styles.cityItem,
                        selectedLocation.name === city.name &&
                          selectedLocation.country === city.country &&
                          styles.cityItemSelected,
                      ]}
                      onPress={() => selectLocation(city)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.cityIconContainer,
                          selectedLocation.name === city.name &&
                            selectedLocation.country === city.country && {
                              backgroundColor: "rgba(34, 211, 238, 0.2)",
                            },
                        ]}
                      >
                        <Ionicons
                          name="location"
                          size={20}
                          color={
                            selectedLocation.name === city.name &&
                            selectedLocation.country === city.country
                              ? "#22d3ee"
                              : "#6b7280"
                          }
                        />
                      </View>
                      <View style={styles.cityInfo}>
                        <Text
                          style={[
                            styles.cityName,
                            selectedLocation.name === city.name &&
                              selectedLocation.country === city.country &&
                              styles.cityNameSelected,
                          ]}
                        >
                          {city.name}
                        </Text>
                        <Text style={styles.cityCountry}>{city.country}</Text>
                      </View>
                      {selectedLocation.name === city.name &&
                        selectedLocation.country === city.country && (
                          <Ionicons
                            name="checkmark-circle"
                            size={22}
                            color="#22d3ee"
                          />
                        )}
                    </TouchableOpacity>
                  ))
                ) : locationSearch.length > 0 ? (
                  <View style={styles.noLocationResults}>
                    <Ionicons
                      name="location-outline"
                      size={48}
                      color="#4b5563"
                    />
                    <Text style={styles.noLocationResultsText}>
                      No locations found for &quot;{locationSearch}&quot;
                    </Text>
                    <Text style={styles.noLocationResultsHint}>
                      Try searching for a city, country, or address
                    </Text>
                  </View>
                ) : null}
              </ScrollView>

              {/* Floating Map Picker Button */}
              <TouchableOpacity
                style={styles.floatingMapButton}
                onPress={() => setMapPickerMode(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="map" size={22} color="#fff" />
              </TouchableOpacity>
            </>
          )}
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
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 16 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    gap: 8,
  },
  greeting: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 2,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(99, 102, 241, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  avatarText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  notificationBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#ec4899",
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 12,
  },
  seeAll: {
    fontSize: 14,
    color: "#ec4899",
    fontWeight: "500",
  },

  // Weather Card
  weatherCard: {
    borderRadius: 16,
    overflow: "hidden",
  },
  weatherGradient: {
    padding: 20,
  },
  weatherTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  weatherMain: {
    flex: 1,
  },
  weatherTemp: {
    fontSize: 56,
    fontWeight: "200",
    color: "#fff",
  },
  weatherDesc: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  weatherIconContainer: {
    width: 80,
    height: 80,
  },
  weatherIcon: {
    width: 80,
    height: 80,
  },
  weatherStats: {
    flexDirection: "row",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  weatherStat: {
    flex: 1,
    alignItems: "center",
  },
  weatherStatDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginTop: 6,
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
  },

  // Quick Actions
  quickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    width: (width - 52) / 4,
    alignItems: "center",
  },
  actionGradient: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: "center",
  },

  // Earthquake Cards
  quakeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  magnitudeBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  magnitudeText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  magnitudeLabel: {
    fontSize: 9,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  quakeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  quakePlace: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  quakeDetails: {
    flexDirection: "row",
    marginTop: 6,
    gap: 16,
  },
  quakeDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  quakeDetailText: {
    fontSize: 12,
    color: "#6b7280",
  },

  // Loading & Error States
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    color: "rgba(255,255,255,0.7)",
    marginTop: 12,
    fontSize: 14,
  },
  loadingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 20,
    gap: 12,
  },
  loadingCardText: {
    color: "#9ca3af",
    fontSize: 14,
  },
  errorContainer: {
    alignItems: "center",
    paddingVertical: 30,
  },
  errorText: {
    color: "#9ca3af",
    marginTop: 8,
    fontSize: 14,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 24,
  },
  emptyText: {
    color: "#6b7280",
    marginTop: 8,
    fontSize: 14,
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(236, 72, 153, 0.2)",
  },
  retryText: {
    color: "#ec4899",
    fontWeight: "600",
    fontSize: 14,
  },

  // SOS Button
  sosButton: {
    borderRadius: 16,
    overflow: "hidden",
  },
  sosGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 16,
  },
  sosTextContainer: {
    flex: 1,
  },
  sosTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  sosSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },

  // Safety Tips
  tipsContainer: {
    gap: 12,
    paddingRight: 20,
  },
  tipCard: {
    width: 140,
    borderRadius: 12,
    overflow: "hidden",
  },
  tipGradient: {
    padding: 16,
    height: 120,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    marginTop: 12,
  },
  tipDesc: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 4,
  },

  bottomSpacer: {
    height: 100,
  },

  // Search Modal Styles
  searchModalContainer: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  searchHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  cancelText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "500",
  },
  searchResults: {
    flex: 1,
    paddingHorizontal: 16,
  },
  searchPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  searchPlaceholderText: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 16,
    textAlign: "center",
  },
  searchSection: {
    marginTop: 20,
  },
  searchSectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#9ca3af",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  searchResultItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  searchResultIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  searchResultText: {
    flex: 1,
    fontSize: 15,
    color: "#fff",
    marginLeft: 12,
  },
  searchResultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  searchResultSubtext: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
  magnitudeSmall: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#fff",
  },
  noResults: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  noResultsText: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 16,
    textAlign: "center",
  },

  // Notification Modal Styles
  notificationModalContainer: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  notificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  notificationHeaderTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  notificationsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  notificationItem: {
    flexDirection: "row",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  notificationUnread: {
    backgroundColor: "#1e293b",
    borderLeftWidth: 3,
    borderLeftColor: "#22d3ee",
  },
  notificationIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationContent: {
    flex: 1,
    marginLeft: 12,
  },
  notificationTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22d3ee",
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 13,
    color: "#9ca3af",
    marginTop: 4,
    lineHeight: 18,
  },
  notificationTime: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 6,
  },
  emptyNotifications: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  emptyNotificationsText: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 16,
  },

  // Location Button in Weather Card
  locationButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "rgba(34, 211, 238, 0.1)",
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  weatherCity: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "500",
  },

  // Location Picker Modal Styles
  locationModalContainer: {
    flex: 1,
    backgroundColor: "#0a0f1a",
  },
  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 12 : 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  locationHeaderTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  locationSearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    height: 50,
    gap: 10,
    borderWidth: 1,
    borderColor: "#2a3548",
  },
  locationSearchInput: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
  },
  currentLocationButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(34, 211, 238, 0.3)",
  },
  currentLocationIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(34, 211, 238, 0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  currentLocationText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: "#22d3ee",
    marginLeft: 12,
  },
  floatingMapButton: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f97316",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#f97316",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    padding: 4,
  },
  mapPickerContainer: {
    flex: 1,
    position: "relative",
  },
  mapPicker: {
    flex: 1,
  },
  mapInstructionsOverlay: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    alignItems: "center",
  },
  mapInstructionsBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10, 15, 26, 0.9)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(34, 211, 238, 0.3)",
  },
  mapInstructionsText: {
    fontSize: 14,
    color: "#fff",
    marginLeft: 8,
  },
  mapSelectedLocation: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10, 15, 26, 0.95)",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2a3548",
  },
  mapSelectedLocationText: {
    flex: 1,
    fontSize: 15,
    color: "#fff",
    marginLeft: 10,
    fontWeight: "500",
  },
  citiesList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  cityItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1f2e",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  cityItemSelected: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#22d3ee",
  },
  cityIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(107, 114, 128, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  cityInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cityName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  cityNameSelected: {
    color: "#22d3ee",
  },
  cityCountry: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  searchingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  searchingText: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 12,
  },
  popularCitiesLabel: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 12,
    marginLeft: 20,
    fontWeight: "600",
  },
  noLocationResults: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  noLocationResultsText: {
    fontSize: 15,
    color: "#9ca3af",
    marginTop: 12,
    textAlign: "center",
  },
  noLocationResultsHint: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 6,
    textAlign: "center",
  },
});

export default HomeScreen;
