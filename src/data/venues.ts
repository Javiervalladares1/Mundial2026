import type { Venue } from "../types";

/**
 * Venue data. Altitude/coordinates are approximate real values; June climate
 * profiles are ESTIMATED monthly averages (no live weather API connected).
 */
export const VENUES: Venue[] = [
  { id: "azteca", name: "Estadio Azteca", city: "Mexico City", country: "Mexico", altitudeMeters: 2240, latitude: 19.303, longitude: -99.151, climateProfile: { avgTempC: 23, avgHumidityPct: 62, isIndoor: false, confidence: "estimated" } },
  { id: "akron", name: "Estadio Akron", city: "Zapopan", country: "Mexico", altitudeMeters: 1580, latitude: 20.682, longitude: -103.462, climateProfile: { avgTempC: 26, avgHumidityPct: 58, isIndoor: false, confidence: "estimated" } },
  { id: "bbva", name: "Estadio BBVA", city: "Guadalupe", country: "Mexico", altitudeMeters: 540, latitude: 25.669, longitude: -100.244, climateProfile: { avgTempC: 33, avgHumidityPct: 55, isIndoor: false, confidence: "estimated" } },
  { id: "bmo", name: "BMO Field", city: "Toronto", country: "Canada", altitudeMeters: 76, latitude: 43.633, longitude: -79.418, climateProfile: { avgTempC: 24, avgHumidityPct: 62, isIndoor: false, confidence: "estimated" } },
  { id: "bcplace", name: "BC Place", city: "Vancouver", country: "Canada", altitudeMeters: 5, latitude: 49.277, longitude: -123.112, climateProfile: { avgTempC: 20, avgHumidityPct: 65, isIndoor: true, confidence: "estimated" } },
  { id: "metlife", name: "MetLife Stadium", city: "East Rutherford", country: "United States", altitudeMeters: 3, latitude: 40.813, longitude: -74.074, climateProfile: { avgTempC: 27, avgHumidityPct: 60, isIndoor: false, confidence: "estimated" } },
  { id: "gillette", name: "Gillette Stadium", city: "Foxborough", country: "United States", altitudeMeters: 89, latitude: 42.091, longitude: -71.264, climateProfile: { avgTempC: 25, avgHumidityPct: 62, isIndoor: false, confidence: "estimated" } },
  { id: "lincoln", name: "Lincoln Financial Field", city: "Philadelphia", country: "United States", altitudeMeters: 12, latitude: 39.901, longitude: -75.168, climateProfile: { avgTempC: 28, avgHumidityPct: 60, isIndoor: false, confidence: "estimated" } },
  { id: "sofi", name: "SoFi Stadium", city: "Inglewood", country: "United States", altitudeMeters: 30, latitude: 33.953, longitude: -118.339, climateProfile: { avgTempC: 24, avgHumidityPct: 65, isIndoor: true, confidence: "estimated" } },
  { id: "levis", name: "Levi's Stadium", city: "Santa Clara", country: "United States", altitudeMeters: 12, latitude: 37.403, longitude: -121.97, climateProfile: { avgTempC: 27, avgHumidityPct: 55, isIndoor: false, confidence: "estimated" } },
  { id: "lumen", name: "Lumen Field", city: "Seattle", country: "United States", altitudeMeters: 5, latitude: 47.595, longitude: -122.332, climateProfile: { avgTempC: 21, avgHumidityPct: 65, isIndoor: false, confidence: "estimated" } },
  { id: "mercedes", name: "Mercedes-Benz Stadium", city: "Atlanta", country: "United States", altitudeMeters: 320, latitude: 33.755, longitude: -84.401, climateProfile: { avgTempC: 30, avgHumidityPct: 65, isIndoor: true, confidence: "estimated" } },
  { id: "hardrock", name: "Hard Rock Stadium", city: "Miami Gardens", country: "United States", altitudeMeters: 3, latitude: 25.958, longitude: -80.239, climateProfile: { avgTempC: 31, avgHumidityPct: 75, isIndoor: false, confidence: "estimated" } },
  { id: "att", name: "AT&T Stadium", city: "Arlington", country: "United States", altitudeMeters: 184, latitude: 32.748, longitude: -97.093, climateProfile: { avgTempC: 33, avgHumidityPct: 55, isIndoor: true, confidence: "estimated" } },
  { id: "nrg", name: "NRG Stadium", city: "Houston", country: "United States", altitudeMeters: 15, latitude: 29.685, longitude: -95.411, climateProfile: { avgTempC: 33, avgHumidityPct: 70, isIndoor: true, confidence: "estimated" } },
  { id: "arrowhead", name: "Arrowhead Stadium", city: "Kansas City", country: "United States", altitudeMeters: 265, latitude: 39.049, longitude: -94.484, climateProfile: { avgTempC: 30, avgHumidityPct: 65, isIndoor: false, confidence: "estimated" } },
];

export const VENUES_BY_ID: Record<string, Venue> = Object.fromEntries(
  VENUES.map((v) => [v.id, v]),
);
