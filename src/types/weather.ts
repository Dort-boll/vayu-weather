export interface WeatherData {
  current: {
    temp: number;
    apparentTemp?: number;
    windSpeed: number;
    windDirection?: number;
    pressure?: number;
    precipitation: number;
    humidity: number;
    weatherCode: number;
    time: string;
    visibility?: number;
    uvIndex?: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max?: number[];
    apparent_temperature_min?: number[];
    weather_code: number[];
    uv_index_max?: number[];
  };
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  };
}

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}
