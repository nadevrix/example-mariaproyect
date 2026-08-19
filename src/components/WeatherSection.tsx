import React, { useState } from 'react';
import {
  DepartmentWeather,
  DepartmentId,
  CityReview,
} from '../types';
import {
  CloudSun,
  Sun,
  CloudRain,
  CloudLightning,
  Wind,
  Droplets,
  Eye,
  Thermometer,
  Compass,
  AlertTriangle,
  Search,
  ArrowUpRight,
  Gauge,
  Snowflake,
  Flame,
} from 'lucide-react';
import { CityReviewSection } from './CityReviewSection';

interface WeatherSectionProps {
  departments: DepartmentWeather[];
  selectedDeptId: DepartmentId;
  onSelectDepartment: (id: DepartmentId) => void;
  onSelectCity?: (city: CityReview) => void;
}

export const WeatherSection: React.FC<WeatherSectionProps> = ({
  departments,
  selectedDeptId,
  onSelectDepartment,
  onSelectCity,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const selectedDept = departments.find((d) => d.id === selectedDeptId) || departments[0];

  const filteredDepts = departments.filter((dept) => {
    const matchesRegion = selectedRegion === 'todos' || dept.region === selectedRegion;
    const matchesSearch =
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.capital.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const getConditionIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun':
        return <Sun className="w-5 h-5 text-amber-400" />;
      case 'CloudRain':
        return <CloudRain className="w-5 h-5 text-sky-400" />;
      case 'CloudLightning':
        return <CloudLightning className="w-5 h-5 text-purple-400" />;
      case 'Wind':
        return <Wind className="w-5 h-5 text-teal-400" />;
      default:
        return <CloudSun className="w-5 h-5 text-amber-300" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <CloudSun className="w-6 h-6 text-amber-400" />
              Pronóstico y Clima en Todo el País de Bolivia
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Información meteorológica oficial de los 9 departamentos (SENAMHI) con índice UV, vientos, nevadas y altitud
            </p>
          </div>

          {/* Search bar */}
          <div className="w-full md:w-72 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar ciudad o departamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>
        </div>

        {/* Region Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-800">
          <span className="text-xs text-slate-400 mr-1">Filtrar por región:</span>
          {['todos', 'Altiplano', 'Valles', 'Llanos / Amazonía'].map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedRegion === region
                  ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {region === 'todos' ? 'Todo Bolivia (9 Depts)' : region}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Department Main Deep-Dive Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border border-slate-700/80 rounded-2xl p-5 sm:p-7 shadow-2xl text-slate-100 relative overflow-hidden">
        
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
          
          {/* Main Temp & Status */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {selectedDept.region}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {selectedDept.altitudeMeters} msnm
                </span>
              </div>
              
              <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {selectedDept.name}
              </h3>
              <p className="text-sm text-slate-300 mt-1">
                Capital: <span className="font-semibold text-slate-100">{selectedDept.capital}</span>
              </p>

              <div className="flex items-baseline gap-4 my-4">
                <span className="text-5xl sm:text-6xl font-black font-mono text-white">
                  {selectedDept.current.temp}°
                </span>
                <div>
                  <div className="text-sm font-semibold text-amber-300">
                    {selectedDept.current.condition}
                  </div>
                  <div className="text-xs text-slate-400">
                    Mín: {selectedDept.current.tempMin}°C &bull; Máx: {selectedDept.current.tempMax}°C
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-300 bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
                {selectedDept.current.conditionDetail}
              </p>

              {selectedDept.isSnowAlert && (
                <div className="bg-cyan-950/40 border border-cyan-700/60 p-3 rounded-xl text-xs text-cyan-200 flex items-start gap-2">
                  <Snowflake className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Alerta de Nieve / Cumbres: </span>
                    {selectedDept.snowDetail}
                  </div>
                </div>
              )}

              {selectedDept.isRainAlert && (
                <div className="bg-blue-950/40 border border-blue-700/60 p-3 rounded-xl text-xs text-blue-200 flex items-start gap-2">
                  <CloudRain className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Alerta de Lluvias & Precipitaciones: </span>
                    {selectedDept.rainDetail}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            
            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Radiación Solar</span>
                <Sun className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl font-bold text-amber-300 font-mono">
                UV {selectedDept.current.uvIndex}
              </div>
              <span className="text-[11px] font-semibold text-amber-400/90">
                Nivel {selectedDept.current.uvRisk}
              </span>
              <p className="text-[10px] text-slate-400 mt-1">
                {selectedDept.current.uvIndex >= 11
                  ? 'Extrema: sombrero y protector solar indispensables.'
                  : 'Moderada.'}
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Calidad del Aire</span>
                <Eye className="w-4 h-4 text-emerald-400" />
              </div>
              <div className={`text-xl font-bold font-mono ${selectedDept.current.airQualityIndex > 100 ? 'text-red-400' : 'text-emerald-300'}`}>
                ICA {selectedDept.current.airQualityIndex}
              </div>
              <span className={`text-[11px] font-semibold ${selectedDept.current.airQualityIndex > 100 ? 'text-red-400' : 'text-emerald-300'}`}>
                {selectedDept.current.airQualityStatus}
              </span>
              <p className="text-[10px] text-slate-400 mt-1">
                {selectedDept.current.airQualityIndex > 100
                  ? 'Uso de barbijo sugerido por humo o partículas.'
                  : 'Parámetros normales y aire limpio.'}
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Humedad Relativa</span>
                <Droplets className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-xl font-bold text-slate-100 font-mono">
                {selectedDept.current.humidity}%
              </div>
              <span className="text-[11px] text-slate-400">
                Punto de Rocío: {Math.round(selectedDept.current.temp * 0.7)}°C
              </span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Viento Superficial</span>
                <Wind className="w-4 h-4 text-teal-400" />
              </div>
              <div className="text-xl font-bold text-slate-100 font-mono">
                {selectedDept.current.windSpeedKmH} km/h
              </div>
              <span className="text-[11px] text-slate-400">
                Dirección: {selectedDept.current.windDirection}
              </span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Precipitación</span>
                <CloudRain className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-xl font-bold text-blue-300 font-mono">
                {selectedDept.current.rainfallMm} mm
              </div>
              <span className="text-[11px] text-slate-400">
                Probabilidad: {selectedDept.daily?.[0]?.pop ?? (selectedDept.current.rainfallMm > 0 ? 85 : 15)}%
              </span>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/70 p-3.5 rounded-xl">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
                <span>Presión Atmosférica</span>
                <Gauge className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-xl font-bold text-slate-100 font-mono">
                {selectedDept.current.pressureHpa} hPa
              </div>
              <span className="text-[11px] text-slate-400">
                Altitud: {selectedDept.altitudeMeters}m
              </span>
            </div>

          </div>
        </div>

        {/* 5-Day Forecast Strip */}
        <div className="mt-6 pt-5 border-t border-slate-700/80">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Pronóstico Extendido a 5 Días para {selectedDept.name}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {(selectedDept.daily || []).map((fc, idx) => (
              <div
                key={idx}
                className="bg-slate-800/60 border border-slate-700 p-3 rounded-xl text-center flex flex-col items-center justify-between"
              >
                <span className="text-xs font-bold text-amber-300">{fc.dayName || fc.date}</span>
                <div className="my-2">{getConditionIcon(fc.icon)}</div>
                <div className="text-xs font-mono font-bold text-white">
                  {fc.tempMin}° / {fc.tempMax}°
                </div>
                <span className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                  {fc.condition}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Grid of all 9 Departments Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">
            Departamentos de Bolivia ({filteredDepts.length})
          </h3>
          <span className="text-xs text-slate-400">
            Haz clic en una tarjeta para ver sus detalles completos
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDepts.map((dept) => {
            const isSelected = dept.id === selectedDeptId;
            return (
              <div
                key={dept.id}
                id={`weather-card-${dept.id}`}
                onClick={() => onSelectDepartment(dept.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800/90 border-amber-500/80 shadow-lg shadow-amber-950/20 ring-1 ring-amber-500/50'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-slate-100 text-base">{dept.name}</h4>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                        {dept.region}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Cap: {dept.capital}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black font-mono text-amber-400">
                      {dept.current.temp}°C
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {dept.current.tempMin}° / {dept.current.tempMax}°
                    </span>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-300 line-clamp-1 flex items-center gap-1.5">
                  {dept.isSnowAlert && <Snowflake className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                  {dept.isRainAlert && <CloudRain className="w-3.5 h-3.5 text-blue-300 shrink-0" />}
                  {dept.current.condition}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-1">
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>UV {dept.current.uvIndex}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                    <span>ICA {dept.current.airQualityIndex}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sky-400 font-semibold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Ver</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* COMPREHENSIVE CITY-BY-CITY REVIEW OF BOLIVIA */}
      <CityReviewSection
        departments={departments}
        selectedDeptId={selectedDeptId}
        onSelectDepartment={onSelectDepartment}
        onSelectCity={onSelectCity}
      />

    </div>
  );
};
