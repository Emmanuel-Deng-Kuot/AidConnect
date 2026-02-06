import axios from "axios";

const WEATHER_API_KEY = "1024dd0f24ac4af07ac8d2e18b96e7a4";
const WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";

export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
  description: string;
  city: string;
  country: string;
}

export interface WeatherResponse {
  success: boolean;
  data?: WeatherData;
  error?: string;
}

/**
 * Get weather data by coordinates (latitude, longitude)
 */
export const getWeatherByCoordinates = async (
  latitude: number,
  longitude: number,
): Promise<WeatherResponse> => {
  try {
    const url = `${WEATHER_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${WEATHER_API_KEY}&units=metric`;
    console.log("[Weather API] Fetching:", url);

    const response = await axios.get(url);
    console.log("[Weather API] Response:", response.status, response.data);

    const { main, weather, wind, sys, name } = response.data;

    const weatherData: WeatherData = {
      temperature: Math.round(main.temp),
      feelsLike: Math.round(main.feels_like),
      humidity: main.humidity,
      windSpeed: wind.speed,
      condition: weather[0].main,
      icon: weather[0].icon,
      description: weather[0].description,
      city: name,
      country: sys.country,
    };

    return {
      success: true,
      data: weatherData,
    };
  } catch (error: any) {
    console.error(
      "[Weather API] Error fetching by coordinates:",
      error.message,
      error.response?.status,
      error.response?.data,
    );
    return {
      success: false,
      error:
        error.response?.data?.message ||
        error.message ||
        "Failed to fetch weather data",
    };
  }
};

/**
 * Get weather data by city name
 */
export const getWeatherByCity = async (
  cityName: string,
): Promise<WeatherResponse> => {
  try {
    const response = await axios.get(
      `${WEATHER_BASE_URL}/weather?q=${cityName}&appid=${WEATHER_API_KEY}&units=metric`,
    );

    const { main, weather, wind, sys, name } = response.data;

    const weatherData: WeatherData = {
      temperature: Math.round(main.temp),
      feelsLike: Math.round(main.feels_like),
      humidity: main.humidity,
      windSpeed: wind.speed,
      condition: weather[0].main,
      icon: weather[0].icon,
      description: weather[0].description,
      city: name,
      country: sys.country,
    };

    return {
      success: true,
      data: weatherData,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.message || "Failed to fetch weather data",
    };
  }
};

/**
 * Get weather icon URL
 */
export const getWeatherIconUrl = (iconCode: string): string => {
  return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
};

/**
 * Get weather condition color based on condition type
 */
export const getWeatherConditionColor = (condition: string): string => {
  const conditionMap: { [key: string]: string } = {
    Clear: "#FFD700",
    Clouds: "#B0C4DE",
    Rain: "#4682B4",
    Drizzle: "#87CEEB",
    Thunderstorm: "#2F4F4F",
    Snow: "#F0F8FF",
    Mist: "#D3D3D3",
    Smoke: "#A9A9A9",
    Haze: "#C0C0C0",
    Dust: "#D2B48C",
    Fog: "#D3D3D3",
    Sand: "#EDC9AF",
    Ash: "#808080",
    Squall: "#696969",
    Tornado: "#8B0000",
  };

  return conditionMap[condition] || "#87CEEB";
};
