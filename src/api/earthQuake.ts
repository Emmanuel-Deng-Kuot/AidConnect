import axios from "axios";

const EARTHQUAKE_API_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query";

export interface EarthquakeEvent {
  id: string;
  magnitude: number;
  place: string;
  time: number;
  depth: number;
  latitude: number;
  longitude: number;
  url: string;
}

export interface EarthquakeResponse {
  success: boolean;
  data?: EarthquakeEvent[];
  error?: string;
}

interface EarthquakeQuery {
  latitude: number;
  longitude: number;
  maxradiuskm?: number;
  minmagnitude?: number;
  limit?: number;
  starttime?: string;
  endtime?: string;
}

export const fetchRecentEarthquakes = async (
  params: EarthquakeQuery,
): Promise<EarthquakeResponse> => {
  try {
    const {
      latitude,
      longitude,
      maxradiuskm = 800,
      minmagnitude = 3,
      limit = 10,
      starttime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      endtime = new Date().toISOString(),
    } = params;

    const response = await axios.get(EARTHQUAKE_API_URL, {
      params: {
        format: "geojson",
        latitude,
        longitude,
        maxradiuskm,
        minmagnitude,
        orderby: "time",
        limit,
        starttime,
        endtime,
      },
    });

    const features = response.data?.features || [];

    const quakes: EarthquakeEvent[] = features.map((feature: any) => {
      const [lon, lat, depth] = feature.geometry?.coordinates || [];
      const props = feature.properties || {};

      return {
        id: feature.id,
        magnitude: Number(props.mag) || 0,
        place: props.place || "Unknown location",
        time: props.time || 0,
        depth: Number(depth) || 0,
        latitude: Number(lat) || 0,
        longitude: Number(lon) || 0,
        url: props.url || "",
      };
    });

    return { success: true, data: quakes };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.message || "Failed to fetch earthquake data",
    };
  }
};
