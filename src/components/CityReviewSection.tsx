import React, { useState } from 'react';
import { DepartmentWeather, CityReview, DepartmentId, WeatherCategory } from '../types';
import {
  Search,
  CloudRain,
  Snowflake,
  Sun,
  Flame,
  CloudSun,
  Mountain,
  Compass,
  Wind,
  Droplets,
  AlertTriangle,
  Eye,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';

interface CityReviewSectionProps {
  departments: DepartmentWeather[];
  selectedDeptId: DepartmentId;
  onSelectDepartment: (id: DepartmentId) => void;
  onSelectCity?: (city: CityReview) => void;
}

export const CityReviewSection: React.FC<CityReviewSectionProps> = ({
  departments,
  selectedDeptId,
  onSelectDepartment,
  onSelectCity,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'todas' | 'lluvia' | 'nieve' | 'soleado' | 'humo'>('todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCityDetail, setSelectedCityDetail] = useState<CityReview | null>(null);

  // Flatten all cities across all 9 departments
  const allCities: CityReview[] = departments.flatMap((dept) => dept.cities || []);

  const filteredCities = allCities.filter((city) => {
    const matchesFilter =
      selectedFilter === 'todas'
        ? true
        : selectedFilter === 'lluvia'
        ? city.isRainActive || city.weatherCategory === 'lluvia'
        : selectedFilter === 'nieve'
        ? city.isSnowActive || city.weatherCategory === 'nieve'
        : selectedFilter === 'humo'
        ? city.weatherCategory === 'humo'
        : city.weatherCategory === 'soleado';

    const matchesSearch =
      city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.provinceOrMunicipality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.departmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.notableLandmark.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const getCategoryBadge = (category: WeatherCategory, isRain: boolean, isSnow: boolean) => {
    if (isSnow || category === 'nieve') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-sm animate-pulse">
          <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
          Nevada / Nieve
        </span>
      );
    }
    if (isRain || category === 'lluvia') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-200 border border-blue-400/40 shadow-sm">
          <CloudRain className="w-3.5 h-3.5 text-blue-300" />
          Lluvia Activa
        </span>
      );
    }
    if (category === 'humo') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40 shadow-sm">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          Humo & Calima
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-sm">
        <Sun className="w-3.5 h-3.5 text-emerald-300" />
        Despejado / Estable
      </span>
    );
  };

  const getDeptName = (deptId: DepartmentId) => {
    const d = departments.find((dept) => dept.id === deptId);
    return d ? d.name : deptId;
  };

  return (
    <div id="city-review-section" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 text-slate-100 shadow-xl space-y-6">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-400 to-indigo-600 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Mountain className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <h3 className="text-xl font-extrabold text-white tracking-tight">
              Revisión Total por Ciudades & Municipios de Bolivia
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Auditoría climática detallada: precipitación, riesgo de nieve cordillerana, alertas de defensa civil y monumentos clave en los 9 departamentos.
          </p>
        </div>

        {/* Global summary counters */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-lg bg-blue-950/60 border border-blue-700/50 text-blue-300 font-semibold flex items-center gap-1">
            <CloudRain className="w-3.5 h-3.5" />
            {allCities.filter((c) => c.isRainActive).length} con Lluvias
          </span>
          <span className="px-3 py-1 rounded-lg bg-cyan-950/60 border border-cyan-700/50 text-cyan-300 font-semibold flex items-center gap-1">
            <Snowflake className="w-3.5 h-3.5" />
            {allCities.filter((c) => c.isSnowActive).length} con Nieve
          </span>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setSelectedFilter('todas')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              selectedFilter === 'todas'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Todas ({allCities.length})
          </button>
          <button
            onClick={() => setSelectedFilter('lluvia')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              selectedFilter === 'lluvia'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-blue-400 hover:bg-blue-950/40'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Lluvias ({allCities.filter((c) => c.isRainActive).length})
          </button>
          <button
            onClick={() => setSelectedFilter('nieve')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              selectedFilter === 'nieve'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-cyan-400 hover:bg-cyan-950/40'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            Nieve & Heladas ({allCities.filter((c) => c.isSnowActive).length})
          </button>
          <button
            onClick={() => setSelectedFilter('humo')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              selectedFilter === 'humo'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-amber-400 hover:bg-amber-950/40'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Humo / Quemas ({allCities.filter((c) => c.weatherCategory === 'humo').length})
          </button>
          <button
            onClick={() => setSelectedFilter('soleado')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              selectedFilter === 'soleado'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-emerald-400 hover:bg-emerald-950/40'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            Despejado ({allCities.filter((c) => c.weatherCategory === 'soleado').length})
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar ciudad, provincia o cerro..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Cities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCities.map((city) => {
          const isSnow = city.isSnowActive || city.weatherCategory === 'nieve';
          const isRain = city.isRainActive || city.weatherCategory === 'lluvia';
          const isSelectedDept = selectedDeptId === city.departmentId;

          return (
            <div
              key={city.id}
              onClick={() => {
                onSelectDepartment(city.departmentId);
                setSelectedCityDetail(city);
                if (onSelectCity) onSelectCity(city);
              }}
              className={`group p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isSnow
                  ? 'bg-gradient-to-b from-cyan-950/40 to-slate-900 border-cyan-700/60 hover:border-cyan-400 hover:shadow-cyan-900/20 hover:shadow-lg'
                  : isRain
                  ? 'bg-gradient-to-b from-blue-950/40 to-slate-900 border-blue-700/60 hover:border-blue-400 hover:shadow-blue-900/20 hover:shadow-lg'
                  : 'bg-slate-950/80 border-slate-800 hover:border-slate-600 hover:bg-slate-850'
              }`}
            >
              <div>
                {/* Card Top: Name, Dept, Category */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-bold text-white text-sm group-hover:text-amber-300 transition-colors flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {city.name}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {city.provinceOrMunicipality} &bull; <span className="text-amber-300/90 font-medium">{getDeptName(city.departmentId)}</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-lg font-black text-white font-mono">
                      {city.temp}°C
                    </span>
                    <div className="text-[10px] text-slate-400">
                      {city.tempMin}° / {city.tempMax}°
                    </div>
                  </div>
                </div>

                {/* Status Badge & Altitude */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {getCategoryBadge(city.weatherCategory, city.isRainActive, city.isSnowActive)}
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono">
                    {city.altitudeMeters} msnm
                  </span>
                </div>

                {/* Condition Detail */}
                <p className="text-xs text-slate-300 leading-relaxed mb-3 line-clamp-2">
                  {city.conditionDetail}
                </p>
              </div>

              {/* Card Footer: Metrics & Landmark */}
              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-[11px]">
                <div className="grid grid-cols-3 gap-2 text-center bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase">Lluvia</span>
                    <span className="font-bold text-blue-300">{city.rainfallMm} mm</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase">Nieve</span>
                    <span className={`font-bold ${city.snowRiskPercent > 30 ? 'text-cyan-300' : 'text-slate-300'}`}>
                      {city.snowRiskPercent}%
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase">Viento</span>
                    <span className="font-bold text-slate-200">{city.windSpeedKmH} km/h</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="truncate max-w-[200px] text-slate-300">
                    🏛️ {city.notableLandmark}
                  </span>
                  <span className="text-amber-400 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                    Detalles &rarr;
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected City Detail Modal / Drawer */}
      {selectedCityDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 text-slate-100 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-extrabold text-white">
                    {selectedCityDetail.name}
                  </h3>
                  {getCategoryBadge(
                    selectedCityDetail.weatherCategory,
                    selectedCityDetail.isRainActive,
                    selectedCityDetail.isSnowActive
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {selectedCityDetail.provinceOrMunicipality} &bull; Departamento de {getDeptName(selectedCityDetail.departmentId)}
                </p>
              </div>

              <button
                onClick={() => setSelectedCityDetail(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center font-bold text-sm"
              >
                &times;
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Temperatura</span>
                <span className="text-lg font-black text-amber-400 font-mono">
                  {selectedCityDetail.temp}°C
                </span>
                <span className="text-[10px] text-slate-500 block">
                  Mín {selectedCityDetail.tempMin}° / Máx {selectedCityDetail.tempMax}°
                </span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Altitud</span>
                <span className="text-lg font-black text-cyan-400 font-mono">
                  {selectedCityDetail.altitudeMeters}
                </span>
                <span className="text-[10px] text-slate-500 block">msnm</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Lluvia 24h</span>
                <span className="text-lg font-black text-blue-400 font-mono">
                  {selectedCityDetail.rainfallMm}
                </span>
                <span className="text-[10px] text-slate-500 block">milímetros</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Riesgo Nieve</span>
                <span className={`text-lg font-black font-mono ${selectedCityDetail.snowRiskPercent > 30 ? 'text-cyan-300' : 'text-slate-300'}`}>
                  {selectedCityDetail.snowRiskPercent}%
                </span>
                <span className="text-[10px] text-slate-500 block">cordillera</span>
              </div>
            </div>

            {/* Advisory Box */}
            <div className="bg-amber-950/30 border border-amber-700/60 rounded-xl p-4 text-xs text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Recomendación de Seguridad y Defensa Civil:
              </div>
              <p className="leading-relaxed text-amber-100/90">
                {selectedCityDetail.specialAdvisory}
              </p>
            </div>

            {/* Landmark & Environment */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="text-slate-400">
                <span className="font-semibold text-slate-300">Referencia Geográfica / Hito Notable: </span>
                {selectedCityDetail.notableLandmark}
              </div>
              <div className="text-slate-400">
                <span className="font-semibold text-slate-300">Diagnóstico Atmosférico: </span>
                {selectedCityDetail.conditionDetail}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedCityDetail(null)}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-md"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
