import React, { useEffect, useRef, useState } from "react";
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { EarthquakeEvent, fetchRecentEarthquakes } from "../api/earthQuake";
import { getWeatherByCoordinates, WeatherData } from "../api/weather";
import { AlertCard } from "../components/AlertCard";

const DEFAULT_COORDS = { latitude: 37.7749, longitude: -122.4194 }; // San Francisco

const NotificationsScreen = () => {
  const [weatherAlert, setWeatherAlert] = useState<WeatherData | null>(null);
  const [earthquakeAlerts, setEarthquakeAlerts] = useState<EarthquakeEvent[]>(
    [],
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      // Fetch weather
      const weatherRes = await getWeatherByCoordinates(
        DEFAULT_COORDS.latitude,
        DEFAULT_COORDS.longitude,
      );
      if (weatherRes.success && weatherRes.data) {
        setWeatherAlert(weatherRes.data);
      }
      // Fetch earthquakes
      const quakeRes = await fetchRecentEarthquakes({
        latitude: DEFAULT_COORDS.latitude,
        longitude: DEFAULT_COORDS.longitude,
        maxradiuskm: 500,
        minmagnitude: 3,
        limit: 5,
      });
      if (quakeRes.success && quakeRes.data) {
        setEarthquakeAlerts(quakeRes.data);
      }
    } catch {
      // Optionally handle error
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts();
    intervalRef.current = setInterval(fetchAlerts, 60000); // Poll every 60s
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAlerts();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Notifications</Text>
      <ScrollView
        style={{ width: "100%" }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: 16 }}
      >
        {weatherAlert && (
          <AlertCard
            title={`Weather: ${weatherAlert.condition}`}
            description={`Temp: ${weatherAlert.temperature}°C, ${weatherAlert.description}`}
            time={new Date().toLocaleTimeString()}
            severity={
              weatherAlert.condition === "Thunderstorm" ||
              weatherAlert.condition === "Tornado"
                ? "critical"
                : weatherAlert.condition === "Rain"
                  ? "warning"
                  : "info"
            }
          />
        )}
        {earthquakeAlerts.length > 0 && (
          <Text style={styles.sectionTitle}>Earthquake Alerts</Text>
        )}
        {earthquakeAlerts.map((quake) => (
          <AlertCard
            key={quake.id}
            title={`M${quake.magnitude} - ${quake.place}`}
            description={`Depth: ${quake.depth}km | ${new Date(quake.time).toLocaleString()}`}
            time={new Date(quake.time).toLocaleTimeString()}
            severity={
              quake.magnitude >= 6
                ? "critical"
                : quake.magnitude >= 4.5
                  ? "warning"
                  : "info"
            }
            onPress={() => {
              // Optionally open quake.url
            }}
          />
        ))}
        {!weatherAlert && earthquakeAlerts.length === 0 && !loading && (
          <Text style={styles.emptyText}>No alerts at this time.</Text>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0f1a",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  header: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 32,
    marginBottom: 12,
    textAlign: "center",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 18,
    marginBottom: 8,
  },
  emptyText: {
    color: "#888",
    fontSize: 16,
    textAlign: "center",
    marginTop: 32,
  },
});

export default NotificationsScreen;
