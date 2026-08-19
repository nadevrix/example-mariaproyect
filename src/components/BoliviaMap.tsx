import React, { useState } from 'react';
import {
  DepartmentId,
  DepartmentWeather,
  FireHotspot,
  SeismicEvent,
  RiskZone,
  CityReview,
} from '../types';
import {
  CloudSun,
  Flame,
  Activity,
  AlertTriangle,
  MapPin,
  Layers,
  Thermometer,
  Wind,
  Droplets,
  Sun,
  Eye,
  Info,
  Snowflake,
  CloudRain,
  Compass,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';

interface BoliviaMapProps {
  departments: DepartmentWeather[];
  fires: FireHotspot[];
  seismic: SeismicEvent[];
  risks: RiskZone[];
  selectedDeptId: DepartmentId;
  onSelectDepartment: (id: DepartmentId) => void;
  userGps?: { lat: number; lng: number; department: DepartmentId } | null;
  onSelectCity?: (city: CityReview) => void;
}

// Department SVG Map Paths (Geometrically structured for Bolivia's 9 departments on a 600x650 viewport)
const DEPARTMENT_PATHS: Record<DepartmentId, { d: string; center: { x: number; y: number }; labelPos: { x: number; y: number } }> = {
  pando: {
    d: 'M 140,40 L 220,35 L 265,70 L 250,115 L 180,120 L 120,95 L 115,65 Z',
    center: { x: 185, y: 75 },
    labelPos: { x: 185, y: 75 },
  },
  beni: {
    d: 'M 220,35 L 340,55 L 420,110 L 390,230 L 320,270 L 240,240 L 235,170 L 250,115 L 265,70 Z',
    center: { x: 310, y: 155 },
    labelPos: { x: 310, y: 155 },
  },
  'la-paz': {
    d: 'M 120,95 L 180,120 L 235,170 L 240,240 L 210,290 L 160,320 L 130,300 L 95,240 L 105,170 Z',
    center: { x: 165, y: 215 },
    labelPos: { x: 165, y: 215 },
  },
  cochabamba: {
    d: 'M 240,240 L 320,270 L 325,350 L 280,380 L 230,360 L 210,290 Z',
    center: { x: 270, y: 315 },
    labelPos: { x: 270, y: 315 },
  },
  'santa-cruz': {
    d: 'M 340,55 L 490,110 L 580,240 L 560,390 L 470,440 L 390,430 L 335,380 L 325,350 L 320,270 L 390,230 L 420,110 Z',
    center: { x: 440, y: 265 },
    labelPos: { x: 440, y: 265 },
  },
  oruro: {
    d: 'M 130,300 L 160,320 L 210,290 L 230,360 L 210,430 L 150,445 L 110,410 L 95,340 Z',
    center: { x: 160, y: 375 },
    labelPos: { x: 160, y: 375 },
  },
  potosi: {
    d: 'M 150,445 L 210,430 L 250,420 L 280,480 L 260,590 L 180,600 L 130,550 L 125,480 Z',
    center: { x: 195, y: 515 },
    labelPos: { x: 195, y: 515 },
  },
  chuquisaca: {
    d: 'M 280,380 L 335,380 L 390,430 L 370,490 L 320,530 L 280,480 L 250,420 L 280,380 Z',
    center: { x: 315, y: 445 },
    labelPos: { x: 315, y: 445 },
  },
  tarija: {
    d: 'M 280,480 L 320,530 L 370,490 L 410,540 L 380,600 L 300,595 L 260,590 Z',
    center: { x: 340, y: 555 },
    labelPos: { x: 340, y: 555 },
  },
};

// Key city map coordinates on the 600x650 viewport
const KEY_CITY_PINS: Array<{
  name: string;
  deptId: DepartmentId;
  x: number;
  y: number;
  type: 'lluvia' | 'nieve' | 'soleado' | 'humo';
  icon: string;
  highlightText: string;
}> = [
  { name: 'La Paz / Hoyada', deptId: 'la-paz', x: 155, y: 220, type: 'lluvia', icon: '🌧️', highlightText: 'Lluvia 16.5mm' },
  { name: 'Cordillera Real (Huayna Potosí)', deptId: 'la-paz', x: 175, y: 185, type: 'nieve', icon: '❄️', highlightText: 'Nevada Activa -3°C' },
  { name: 'Santa Cruz de la Sierra', deptId: 'santa-cruz', x: 410, y: 320, type: 'humo', icon: '🔥', highlightText: 'Humo Denso ICA 164' },
  { name: 'San Ignacio de Velasco', deptId: 'santa-cruz', x: 500, y: 190, type: 'humo', icon: '🔥', highlightText: 'Chaco & Incendios' },
  { name: 'Cochabamba Valle', deptId: 'cochabamba', x: 260, y: 310, type: 'soleado', icon: '☀️', highlightText: 'Templado 26°C' },
  { name: 'Villa Tunari (Chapare)', deptId: 'cochabamba', x: 290, y: 280, type: 'lluvia', icon: '🌧️', highlightText: 'Lluvias 48.5mm' },
  { name: 'Nevado Sajama', deptId: 'oruro', x: 125, y: 360, type: 'nieve', icon: '❄️', highlightText: 'Nieve Polar -9°C' },
  { name: 'Oruro Capital', deptId: 'oruro', x: 170, y: 375, type: 'soleado', icon: '☀️', highlightText: 'Viento Helado' },
  { name: 'Cerro Rico Potosí', deptId: 'potosi', x: 220, y: 470, type: 'nieve', icon: '❄️', highlightText: 'Nieve & Escarcha 11°C' },
  { name: 'Salar de Uyuni', deptId: 'potosi', x: 170, y: 520, type: 'soleado', icon: '☀️', highlightText: 'Frío Polar -6°C' },
  { name: 'Sucre Ciudad Blanca', deptId: 'chuquisaca', x: 310, y: 435, type: 'soleado', icon: '☀️', highlightText: 'Primaveral 23°C' },
  { name: 'Tarija Guadalquivir', deptId: 'tarija', x: 330, y: 550, type: 'soleado', icon: '☀️', highlightText: 'Cálido 27°C' },
  { name: 'Yacuiba Chaco', deptId: 'tarija', x: 380, y: 570, type: 'soleado', icon: '☀️', highlightText: 'Calor 36°C' },
  { name: 'Trinidad Moxos', deptId: 'beni', x: 320, y: 190, type: 'humo', icon: '🔥', highlightText: 'Humo ICA 182' },
  { name: 'Riberalta Amazonía', deptId: 'beni', x: 250, y: 90, type: 'lluvia', icon: '🌧️', highlightText: 'Lluvia Tropical' },
  { name: 'Cobija Río Acre', deptId: 'pando', x: 160, y: 70, type: 'lluvia', icon: '🌧️', highlightText: 'Tormenta & Río Acre' },
];

export const BoliviaMap: React.FC<BoliviaMapProps> = ({
  departments,
  fires,
  seismic,
  risks,
  selectedDeptId,
  onSelectDepartment,
  userGps,
  onSelectCity,
}) => {
  const [activeWeatherFilter, setActiveWeatherFilter] = useState<'todos' | 'lluvia' | 'nieve' | 'fuego' | 'sismo'>('todos');
  const [showCityPins, setShowCityPins] = useState(true);
  const [hoveredDeptId, setHoveredDeptId] = useState<DepartmentId | null>(null);
  const [activeCityTooltip, setActiveCityTooltip] = useState<string | null>(null);

  const selectedDept = departments.find((d) => d.id === selectedDeptId) || departments[0];
  const activeHoveredDept = hoveredDeptId ? departments.find((d) => d.id === hoveredDeptId) : null;
  const currentDeptToShow = activeHoveredDept || selectedDept;

  const currentFires = fires.filter((f) => f.department === currentDeptToShow.id);
  const currentSeismic = seismic.filter((s) => s.department === currentDeptToShow.id);
  const currentRisks = risks.filter((r) => r.department === currentDeptToShow.id);

  // Determine fill color for each department based on active mode, snow, rain, fires, or selection
  const getDepartmentFill = (dept: DepartmentWeather, isSelected: boolean, isHovered: boolean) => {
    if (isHovered) return 'url(#hover-gradient)';
    if (isSelected) return 'url(#selected-gradient)';

    // Mode-specific color override
    if (activeWeatherFilter === 'lluvia') {
      return dept.isRainAlert || dept.weatherCategory === 'lluvia' ? 'url(#rain-gradient)' : '#172033';
    }
    if (activeWeatherFilter === 'nieve') {
      return dept.isSnowAlert || dept.weatherCategory === 'nieve' ? 'url(#snow-gradient)' : '#172033';
    }
    if (activeWeatherFilter === 'fuego') {
      return dept.weatherCategory === 'humo' ? 'url(#fire-gradient)' : '#172033';
    }

    // Default dynamic state coloring
    if (dept.isSnowAlert) return 'url(#snow-gradient)';
    if (dept.isRainAlert) return 'url(#rain-gradient)';
    if (dept.weatherCategory === 'humo') return 'url(#fire-gradient)';

    // General regional styling
    if (dept.region === 'Altiplano') return '#1b2537';
    if (dept.region === 'Valles') return '#183125';
    return '#17362a'; // Llanos
  };

  const getDepartmentStroke = (dept: DepartmentWeather, isSelected: boolean, isHovered: boolean) => {
    if (isHovered) return '#60a5fa';
    if (isSelected) return '#38bdf8';
    if (dept.isSnowAlert) return '#67e8f9';
    if (dept.isRainAlert) return '#3b82f6';
    if (dept.weatherCategory === 'humo') return '#f97316';
    return '#334155';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 lg:p-6 text-slate-100 shadow-2xl relative overflow-hidden space-y-4">
      
      {/* 3D EMBOSSED TITLE HEADER WITH BOLIVIA BADGE */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3.5">
          
          {/* 3D Isometric Shield Logo */}
          <div className="relative group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 via-amber-400 to-emerald-600 p-[2px] shadow-[0_10px_20px_rgba(239,68,68,0.3)] transform transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 rounded-[14px] flex flex-col items-center justify-center border border-amber-400/40 relative overflow-hidden shadow-inner">
                {/* 3D Gloss reflection line */}
                <div className="absolute -top-6 -left-6 w-16 h-16 bg-white/20 rotate-45 pointer-events-none blur-[2px]" />
                <Compass className="w-6 h-6 text-amber-400 animate-spin-slow drop-shadow-[0_2px_4px_rgba(251,191,36,0.6)]" />
                <span className="text-[8px] font-black tracking-widest text-amber-300 font-mono mt-0.5">3D MAP</span>
              </div>
            </div>
            {/* Glow orb beneath logo */}
            <div className="absolute -inset-1 bg-amber-500/20 rounded-2xl blur-lg -z-10 group-hover:bg-amber-500/40 transition-colors" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-amber-200 tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                MAPA NACIONAL DE BOLIVIA EN VIVO
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-red-600/30 via-amber-500/30 to-emerald-600/30 text-amber-300 border border-amber-500/40 shadow-sm">
                9 DEPARTAMENTOS
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Visualización diferenciada con código de color: <span className="text-blue-400 font-bold">🌧️ Zonas de Lluvia</span>, <span className="text-cyan-300 font-bold">❄️ Nevadas Cordilleranas</span>, <span className="text-amber-400 font-bold">🔥 Focos de Humo</span> y <span className="text-emerald-400 font-bold">☀️ Valles Soleados</span>.
            </p>
          </div>
        </div>

        {/* Quick Filter Buttons for Map Overlays */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveWeatherFilter('todos')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              activeWeatherFilter === 'todos'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Vista General
          </button>
          <button
            onClick={() => setActiveWeatherFilter('lluvia')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              activeWeatherFilter === 'lluvia'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-blue-400 hover:bg-blue-950/40'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Lluvias
          </button>
          <button
            onClick={() => setActiveWeatherFilter('nieve')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              activeWeatherFilter === 'nieve'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                : 'text-cyan-400 hover:bg-cyan-950/40'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            Nieve
          </button>
          <button
            onClick={() => setActiveWeatherFilter('fuego')}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
              activeWeatherFilter === 'fuego'
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                : 'text-red-400 hover:bg-red-950/40'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Focos ({fires.length})
          </button>
          <button
            onClick={() => setShowCityPins(!showCityPins)}
            className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 border transition-all ${
              showCityPins
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Ciudades
          </button>
        </div>
      </div>

      {/* Main Grid: SVG Map on Left, Detail Panel on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* SVG Bolivia Interactive Map Canvas */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative bg-slate-950/80 rounded-2xl p-4 border border-slate-800 shadow-inner">
          
          {/* Map Color Legend Box */}
          <div className="absolute top-3 left-3 z-10 bg-slate-900/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-700/80 text-[11px] text-slate-200 space-y-1.5 shadow-xl">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-800">
              Leyenda Climática
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
              <span className="font-semibold text-cyan-200">Zona con Nieve / Helada</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              <span className="font-semibold text-blue-200">Zona con Lluvia Activa</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse" />
              <span className="font-semibold text-red-200">Fuego & Humo Denso</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="font-semibold text-emerald-200">Valles / Tiempo Estable</span>
            </div>
            {userGps && (
              <div className="flex items-center gap-2 text-emerald-400 font-bold pt-1 border-t border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span>GPS: {userGps.department.toUpperCase()}</span>
              </div>
            )}
          </div>

          <svg
            viewBox="50 10 560 620"
            className="w-full max-w-[540px] h-auto drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)] select-none"
          >
            <defs>
              {/* Gradients for dynamic weather conditions */}
              <linearGradient id="snow-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#083344" />
                <stop offset="50%" stopColor="#0e7490" />
                <stop offset="100%" stopColor="#164e63" />
              </linearGradient>

              <linearGradient id="rain-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#172554" />
                <stop offset="50%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              <linearGradient id="fire-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#450a0a" />
                <stop offset="50%" stopColor="#991b1b" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>

              <linearGradient id="selected-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f766e" />
                <stop offset="100%" stopColor="#115e59" />
              </linearGradient>

              <linearGradient id="hover-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>

              <filter id="glow-red" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glow-blue" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Department Polygons */}
            {departments.map((dept) => {
              const pathData = DEPARTMENT_PATHS[dept.id];
              if (!pathData) return null;

              const isSelected = selectedDeptId === dept.id;
              const isHovered = hoveredDeptId === dept.id;

              const fillColor = getDepartmentFill(dept, isSelected, isHovered);
              const strokeColor = getDepartmentStroke(dept, isSelected, isHovered);
              const strokeWidth = isSelected || isHovered ? 2.5 : 1.5;

              return (
                <g
                  key={dept.id}
                  id={`svg-dept-${dept.id}`}
                  onClick={() => onSelectDepartment(dept.id)}
                  onMouseEnter={() => setHoveredDeptId(dept.id)}
                  onMouseLeave={() => setHoveredDeptId(null)}
                  className="cursor-pointer transition-all duration-200"
                >
                  <path
                    d={pathData.d}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    className="transition-all duration-300 hover:brightness-125"
                  />

                  {/* Department Name & Temperature Tag */}
                  <text
                    x={pathData.labelPos.x}
                    y={pathData.labelPos.y - 7}
                    textAnchor="middle"
                    fill={isSelected ? '#ffffff' : '#f1f5f9'}
                    fontSize="11"
                    fontWeight="800"
                    className="pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                  >
                    {dept.name}
                  </text>

                  {/* Weather Status Tag */}
                  <text
                    x={pathData.labelPos.x}
                    y={pathData.labelPos.y + 9}
                    textAnchor="middle"
                    fill={dept.isSnowAlert ? '#67e8f9' : dept.isRainAlert ? '#93c5fd' : '#fde047'}
                    fontSize="10"
                    fontWeight="bold"
                    className="pointer-events-none font-mono drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                  >
                    {dept.current.temp}°C {dept.isSnowAlert ? '❄️' : dept.isRainAlert ? '🌧️' : ''}
                  </text>
                </g>
              );
            })}

            {/* Interactive Key City Pins */}
            {showCityPins &&
              KEY_CITY_PINS.map((city, idx) => {
                const isSnow = city.type === 'nieve';
                const isRain = city.type === 'lluvia';
                const isFire = city.type === 'humo';

                return (
                  <g
                    key={idx}
                    id={`map-city-pin-${idx}`}
                    className="cursor-pointer group"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDepartment(city.deptId);
                    }}
                    onMouseEnter={() => setActiveCityTooltip(city.name)}
                    onMouseLeave={() => setActiveCityTooltip(null)}
                  >
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r="12"
                      fill={isSnow ? 'rgba(34,211,238,0.25)' : isRain ? 'rgba(59,130,246,0.25)' : isFire ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.2)'}
                      className="animate-ping pointer-events-none"
                    />
                    <circle
                      cx={city.x}
                      cy={city.y}
                      r="6"
                      fill={isSnow ? '#06b6d4' : isRain ? '#2563eb' : isFire ? '#dc2626' : '#10b981'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={city.x + 8}
                      y={city.y + 3}
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="bold"
                      className="pointer-events-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] select-none"
                    >
                      {city.icon} {city.name}
                    </text>
                  </g>
                );
              })}

            {/* Fire Hotspots Layer */}
            {fires.map((fire) => {
              const offsetX = fire.id === 'foco-scz-01' ? 480 : fire.id === 'foco-scz-02' ? 510 : fire.id === 'foco-scz-03' ? 400 : fire.id === 'foco-beni-01' ? 290 : fire.id === 'foco-beni-02' ? 270 : fire.id === 'foco-lpz-01' ? 190 : 170;
              const offsetY = fire.id === 'foco-scz-01' ? 190 : fire.id === 'foco-scz-02' ? 340 : fire.id === 'foco-scz-03' ? 260 : fire.id === 'foco-beni-01' ? 200 : fire.id === 'foco-beni-02' ? 140 : fire.id === 'foco-lpz-01' ? 170 : 80;

              return (
                <g
                  key={fire.id}
                  id={`map-fire-${fire.id}`}
                  className="cursor-pointer"
                  onClick={() => onSelectDepartment(fire.department)}
                >
                  <circle
                    cx={offsetX}
                    cy={offsetY}
                    r="12"
                    fill="rgba(239, 68, 68, 0.3)"
                    className="animate-ping"
                  />
                  <circle
                    cx={offsetX}
                    cy={offsetY}
                    r="6.5"
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    filter="url(#glow-red)"
                  />
                  <text
                    x={offsetX}
                    y={offsetY + 3}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="7"
                    fontWeight="bold"
                    className="pointer-events-none"
                  >
                    🔥
                  </text>
                </g>
              );
            })}

            {/* Seismic Epicenter Layer */}
            {seismic.map((sismo) => {
              const sX = sismo.id === 'sismo-2026-001' ? 175 : sismo.id === 'sismo-2026-002' ? 285 : sismo.id === 'sismo-2026-003' ? 295 : sismo.id === 'sismo-2026-004' ? 470 : sismo.id === 'sismo-2026-005' ? 210 : 145;
              const sY = sismo.id === 'sismo-2026-001' ? 520 : sismo.id === 'sismo-2026-002' ? 275 : sismo.id === 'sismo-2026-003' ? 340 : sismo.id === 'sismo-2026-004' ? 220 : sismo.id === 'sismo-2026-005' ? 560 : 255;

              return (
                <g
                  key={sismo.id}
                  id={`map-sismo-${sismo.id}`}
                  className="cursor-pointer"
                  onClick={() => onSelectDepartment(sismo.department)}
                >
                  <circle
                    cx={sX}
                    cy={sY}
                    r={Math.max(7, sismo.magnitude * 3.5)}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                    className="animate-spin"
                  />
                  <circle
                    cx={sX}
                    cy={sY}
                    r="4.5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                </g>
              );
            })}

            {/* GPS User Pin */}
            {userGps && DEPARTMENT_PATHS[userGps.department] && (
              <g
                id="map-user-gps"
                transform={`translate(${DEPARTMENT_PATHS[userGps.department].center.x}, ${DEPARTMENT_PATHS[userGps.department].center.y})`}
              >
                <circle r="18" fill="rgba(16, 185, 129, 0.3)" className="animate-ping" />
                <circle r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                <text y="20" textAnchor="middle" fill="#10b981" fontSize="10" fontWeight="bold">
                  📍 Tu Ubicación
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Selected Department Live Card */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 shadow-xl space-y-4">
            
            {/* Top Bar of Card */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-700/80 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-black text-white">
                    {currentDeptToShow.name}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-700 text-amber-300">
                    {currentDeptToShow.region}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Capital: {currentDeptToShow.capital} &bull; {currentDeptToShow.altitudeMeters} msnm
                </p>
              </div>

              <div className="text-right">
                <div className="text-3xl font-black text-amber-400 font-mono">
                  {currentDeptToShow.current.temp}°C
                </div>
                <span className="text-[11px] text-slate-400">
                  Sensación: {currentDeptToShow.current.feelsLike}°C
                </span>
              </div>
            </div>

            {/* Condition & Snow/Rain Alert Status */}
            <div className="space-y-2">
              <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-700 flex items-start gap-2.5 text-xs text-slate-200">
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{currentDeptToShow.current.conditionDetail}</span>
              </div>

              {currentDeptToShow.isSnowAlert && (
                <div className="bg-cyan-950/40 border border-cyan-700/60 rounded-xl p-3 text-xs text-cyan-200 flex items-start gap-2">
                  <Snowflake className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Alerta de Nieve / Cumbres: </span>
                    {currentDeptToShow.snowDetail}
                  </div>
                </div>
              )}

              {currentDeptToShow.isRainAlert && (
                <div className="bg-blue-950/40 border border-blue-700/60 rounded-xl p-3 text-xs text-blue-200 flex items-start gap-2">
                  <CloudRain className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Precipitaciones & Lluvias: </span>
                    {currentDeptToShow.rainDetail}
                  </div>
                </div>
              )}
            </div>

            {/* Vital Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1 text-slate-400 text-[11px] mb-1">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Índice UV</span>
                </div>
                <div className="font-bold text-amber-300">
                  {currentDeptToShow.current.uvIndex} ({currentDeptToShow.current.uvRisk})
                </div>
              </div>

              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1 text-slate-400 text-[11px] mb-1">
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Calidad Aire</span>
                </div>
                <div className={`font-bold ${currentDeptToShow.current.airQualityIndex > 100 ? 'text-red-400' : 'text-emerald-300'}`}>
                  ICA {currentDeptToShow.current.airQualityIndex}
                </div>
              </div>

              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1 text-slate-400 text-[11px] mb-1">
                  <Droplets className="w-3.5 h-3.5 text-blue-400" />
                  <span>Precipitación</span>
                </div>
                <div className="font-bold text-blue-300">
                  {currentDeptToShow.current.rainfallMm} mm
                </div>
              </div>

              <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800">
                <div className="flex items-center gap-1 text-slate-400 text-[11px] mb-1">
                  <Wind className="w-3.5 h-3.5 text-teal-400" />
                  <span>Viento</span>
                </div>
                <div className="font-bold text-slate-200">
                  {currentDeptToShow.current.windSpeedKmH} km/h {currentDeptToShow.current.windDirection}
                </div>
              </div>
            </div>

            {/* Department Cities Quick Review List */}
            {currentDeptToShow.cities && currentDeptToShow.cities.length > 0 && (
              <div className="pt-2 border-t border-slate-700/80 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Ciudades & Zonas en Revisión ({currentDeptToShow.cities.length})</span>
                  <span className="text-[10px] text-cyan-300 font-normal">Clic para auditoría</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {currentDeptToShow.cities.map((city) => (
                    <div
                      key={city.id}
                      onClick={() => onSelectCity && onSelectCity(city)}
                      className="bg-slate-900/90 hover:bg-slate-750 border border-slate-700/80 hover:border-cyan-400/60 p-2 rounded-xl text-xs cursor-pointer transition-all flex items-center justify-between gap-2"
                    >
                      <div className="truncate">
                        <div className="font-bold text-white truncate flex items-center gap-1">
                          {city.isSnowActive ? '❄️' : city.isRainActive ? '🌧️' : '☀️'} {city.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {city.provinceOrMunicipality}
                        </div>
                      </div>
                      <span className="font-black text-amber-300 font-mono shrink-0">
                        {city.temp}°C
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
