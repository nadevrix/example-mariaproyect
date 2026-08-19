export type DepartmentId =
  | 'la-paz'
  | 'santa-cruz'
  | 'cochabamba'
  | 'oruro'
  | 'potosi'
  | 'chuquisaca'
  | 'tarija'
  | 'beni'
  | 'pando';

export type AlertLevel = 'verde' | 'amarilla' | 'naranja' | 'roja';

export type WeatherCategory = 'lluvia' | 'nieve' | 'tormenta' | 'soleado' | 'nublado' | 'humo';

export type RiskType =
  | 'inundacion'
  | 'mazamorra'
  | 'deslizamiento'
  | 'helada'
  | 'surazo'
  | 'sequia'
  | 'vientos_fuertes'
  | 'granizada';

export interface CityReview {
  id: string;
  name: string;
  departmentId: DepartmentId;
  provinceOrMunicipality: string;
  altitudeMeters: number;
  temp: number;
  tempMin: number;
  tempMax: number;
  weatherCategory: WeatherCategory;
  condition: string;
  conditionDetail: string;
  rainfallMm: number;
  snowRiskPercent: number; // 0 - 100%
  isSnowActive: boolean;
  isRainActive: boolean;
  uvIndex: number;
  airQualityIndex: number;
  airQualityStatus: 'Buena' | 'Moderada' | 'Dañina para sensibles' | 'Dañina' | 'Muy Dañina' | 'Peligrosa';
  windSpeedKmH: number;
  specialAdvisory: string;
  notableLandmark: string;
}

export interface WeatherDayForecast {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  condition: string;
  icon: string;
  pop: number; // Probability of precipitation %
}

export interface HourlyForecast {
  time: string;
  temp: number;
  icon: string;
  pop: number;
  condition: string;
}

export interface DepartmentWeather {
  id: DepartmentId;
  name: string;
  capital: string;
  region: 'Altiplano' | 'Valles' | 'Llanos / Amazonía' | 'Chaco';
  altitudeMeters: number;
  weatherCategory: WeatherCategory;
  isSnowAlert: boolean;
  isRainAlert: boolean;
  snowDetail?: string;
  rainDetail?: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  current: {
    temp: number;
    feelsLike: number;
    tempMin: number;
    tempMax: number;
    condition: string;
    conditionDetail: string;
    icon: string;
    humidity: number;
    windSpeedKmH: number;
    windDirection: string;
    uvIndex: number;
    uvRisk: 'Bajo' | 'Moderado' | 'Alto' | 'Muy Alto' | 'Extremo';
    airQualityIndex: number;
    airQualityStatus: 'Buena' | 'Moderada' | 'Dañina para sensibles' | 'Dañina' | 'Muy Dañina' | 'Peligrosa';
    pm25: number;
    pressureHpa: number;
    visibilityKm: number;
    rainfallMm: number;
  };
  hourly: HourlyForecast[];
  daily: WeatherDayForecast[];
  activeAlerts: string[];
  cities: CityReview[];
}

export interface SeismicEvent {
  id: string;
  timestamp: string;
  magnitude: number;
  depthKm: number;
  location: string;
  department: DepartmentId;
  coordinates: {
    lat: number;
    lng: number;
  };
  felt: boolean;
  intensityMercalli?: string;
  source: 'Observatorio San Calixto' | 'USGS' | 'Red Sísmica Nacional';
  alertLevel: AlertLevel;
}

export interface FireHotspot {
  id: string;
  department: DepartmentId;
  municipality: string;
  locality: string;
  detectedAt: string;
  hectaresEstimated: number;
  status: 'Activo' | 'En Combate' | 'Controlado' | 'Extinguido';
  riskToCommunities: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  aqiContribution: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  brigadesDeployed: number;
  protectedArea?: string;
}

export interface RiskZone {
  id: string;
  department: DepartmentId;
  municipality: string;
  type: RiskType;
  level: AlertLevel;
  title: string;
  description: string;
  affectedBasinOrZone: string;
  recommendedAction: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  validUntil: string;
  authority: 'SENAMHI' | 'VIDECI - Defensa Civil' | 'Gobernación Departamental';
}

export interface UserLocationState {
  department: DepartmentId;
  name: string;
  lat: number;
  lng: number;
  isGps: boolean;
  accuracyMeters?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  locationContext?: string;
  threatLevel?: AlertLevel;
  quickActions?: { label: string; action: string }[];
}

export type ActiveTab = 'resumen' | 'clima' | 'riesgos' | 'incendios' | 'sismos' | 'ia-asistente';
