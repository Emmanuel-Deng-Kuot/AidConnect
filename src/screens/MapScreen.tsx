import * as Location from "expo-location";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Callout, Marker, Region } from "react-native-maps";
import { EarthquakeEvent, fetchRecentEarthquakes } from "../api/earthQuake";
import { getWeatherByCoordinates, WeatherData } from "../api/weather";

const DEFAULT_REGION: Region = {
  latitude: -6.2088, // Jakarta
  longitude: 106.8456,
  latitudeDelta: 2.5,
  longitudeDelta: 2.5,
};

const getMagnitudeColor = (magnitude: number): string => {
  if (magnitude >= 6) return "#D7263D";
  if (magnitude >= 5) return "#FF8C00";
  if (magnitude >= 4) return "#F2C14E";
  return "#5AB1BB";
};

export const MapScreen = () => {
  console.log("MapScreen rendered");
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [earthquakes, setEarthquakes] = useState<EarthquakeEvent[]>([]);
  const [loadingQuakes, setLoadingQuakes] = useState(true);
  const [, setWeather] = useState<WeatherData | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Location permission denied");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const newRegion: Region = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.5,
        longitudeDelta: 0.5,
      };

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setRegion(newRegion);

      // Animate to user location
      mapRef.current?.animateToRegion(newRegion, 1000);
    } catch (error) {
      console.error("Location error:", error);
    }
  };

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      setLoadingWeather(true);
      const result = await getWeatherByCoordinates(lat, lon);
      if (result.success && result.data) {
        setWeather(result.data);
      }
    } finally {
      setLoadingWeather(false);
    }
  };

  const fetchQuakes = async (lat: number, lon: number) => {
    try {
      setLoadingQuakes(true);
      const result = await fetchRecentEarthquakes({
        latitude: lat,
        longitude: lon,
        maxradiuskm: 800,
        minmagnitude: 3,
        limit: 20,
      });
      if (result.success && result.data) {
        setEarthquakes(result.data);
      }
    } finally {
      setLoadingQuakes(false);
    }
  };

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    const lat = userLocation?.latitude || region.latitude;
    const lon = userLocation?.longitude || region.longitude;
    await Promise.all([fetchQuakes(lat, lon), fetchWeather(lat, lon)]);
    setRefreshing(false);
  }, [userLocation, region]);

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if (userLocation) {
      fetchQuakes(userLocation.latitude, userLocation.longitude);
      fetchWeather(userLocation.latitude, userLocation.longitude);
    } else {
      fetchQuakes(DEFAULT_REGION.latitude, DEFAULT_REGION.longitude);
      fetchWeather(DEFAULT_REGION.latitude, DEFAULT_REGION.longitude);
    }
  }, [userLocation]);

  const quakeMarkers = useMemo(() => {
    return earthquakes.map((quake) => (
      <Marker
        key={quake.id}
        coordinate={{ latitude: quake.latitude, longitude: quake.longitude }}
        pinColor={getMagnitudeColor(quake.magnitude)}
        title={quake.place}
        description={`M ${quake.magnitude.toFixed(1)} | Depth ${quake.depth.toFixed(1)} km`}
      >
        <Callout tooltip>
          <View style={styles.calloutContainer}>
            <Text style={styles.calloutTitle}>{quake.place}</Text>
            <Text style={styles.calloutText}>
              Magnitude {quake.magnitude.toFixed(1)}
            </Text>
            <Text style={styles.calloutText}>
              Depth {quake.depth.toFixed(1)} km
            </Text>
            <Text style={styles.calloutText}>
              {new Date(quake.time).toLocaleString()}
            </Text>
          </View>
        </Callout>
      </Marker>
    ));
  }, [earthquakes]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={region}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {quakeMarkers}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Your Location"
            description="You are here"
          >
            <View style={styles.userMarker}>
              <View style={styles.userMarkerInner} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* My Location Button */}
      <TouchableOpacity
        style={styles.myLocationButton}
        onPress={getUserLocation}
      >
        <Text style={styles.myLocationIcon}>📍</Text>
      </TouchableOpacity>

      {/* Refresh button */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={refreshData}
        disabled={refreshing}
      >
        {refreshing ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.refreshText}>Refresh</Text>
        )}
      </TouchableOpacity>

      {(loadingQuakes || loadingWeather) && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D1321",
  },
  map: {
    flex: 1,
    borderRadius: 12,
    margin: 10,
    overflow: "hidden",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(13,19,33,0.8)",
  },
  weatherBadge: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    elevation: 6,
  },
  weatherTitle: {
    color: "#E2E8F0",
    fontSize: 16,
    fontWeight: "700",
  },
  weatherSubtitle: {
    color: "#E2E8F0",
    fontSize: 12,
    opacity: 0.9,
    marginTop: 2,
  },
  weatherTemp: {
    color: "#E2E8F0",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 4,
  },
  weatherIconWrap: {
    marginLeft: 12,
    width: 56,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
  },
  weatherIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(226,232,240,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  weatherIconImage: {
    width: 48,
    height: 48,
    resizeMode: "contain",
  },
  refreshButton: {
    position: "absolute",
    right: 16,
    bottom: 32,
    backgroundColor: "#FF4081",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 6,
  },
  refreshText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  myLocationButton: {
    position: "absolute",
    right: 16,
    bottom: 100,
    backgroundColor: "#1E293B",
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    borderWidth: 1,
    borderColor: "#334155",
  },
  myLocationIcon: {
    fontSize: 20,
  },
  userMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(59, 130, 246, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  userMarkerInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#3b82f6",
    borderWidth: 2,
    borderColor: "#fff",
  },
  calloutContainer: {
    backgroundColor: "#1E293B",
    padding: 8,
    borderRadius: 8,
    borderColor: "#334155",
    borderWidth: 1,
    maxWidth: 240,
  },
  calloutTitle: {
    fontWeight: "700",
    fontSize: 14,
    color: "#E2E8F0",
    marginBottom: 4,
  },
  calloutText: {
    fontSize: 12,
    color: "#94A3B8",
  },
});

export default MapScreen;
