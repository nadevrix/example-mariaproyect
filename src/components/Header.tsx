import React, { useState, useEffect } from 'react';
import {
  CloudSun,
  Flame,
  Activity,
  AlertTriangle,
  MapPin,
  PhoneCall,
  Bot,
  Compass,
  Radio,
  Clock,
  ShieldAlert,
  Building2,
  Sparkles,
} from 'lucide-react';
import { DepartmentId, ActiveTab } from '../types';
import { BOLIVIA_WEATHER_DATA } from '../data/boliviaData';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedDeptId: DepartmentId;
  setSelectedDeptId: (id: DepartmentId) => void;
  onOpenEmergencyModal: () => void;
  onTriggerSeismicSim: () => void;
  onDetectGpsLocation: () => void;
  isLocatingGps: boolean;
  gpsActive: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedDeptId,
  setSelectedDeptId,
  onOpenEmergencyModal,
  onTriggerSeismicSim,
  onDetectGpsLocation,
  isLocatingGps,
  gpsActive,
}) => {
  const [boliviaTime, setBoliviaTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Bolivia is UTC-4 (America/La_Paz)
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'America/La_Paz',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };
      setBoliviaTime(new Intl.DateTimeFormat('es-BO', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentDept = BOLIVIA_WEATHER_DATA.find((d) => d.id === selectedDeptId) || BOLIVIA_WEATHER_DATA[0];

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string; badgeColor?: string }[] = [
    { id: 'resumen', label: 'Mapa & Resumen 3D', icon: <Compass className="w-4 h-4" /> },
    { id: 'clima', label: 'Clima & Ciudades', icon: <CloudSun className="w-4 h-4" /> },
    { id: 'riesgos', label: 'Zonas de Riesgo', icon: <AlertTriangle className="w-4 h-4" />, badge: '7 Alertas', badgeColor: 'bg-amber-600' },
    { id: 'incendios', label: 'Focos & Humo', icon: <Flame className="w-4 h-4" />, badge: 'Chiquitania', badgeColor: 'bg-red-600' },
    { id: 'sismos', label: 'Monitor Sísmico', icon: <Activity className="w-4 h-4" />, badge: 'San Calixto', badgeColor: 'bg-emerald-700' },
    { id: 'ia-asistente', label: 'Asistente IA', icon: <Bot className="w-4 h-4" />, badge: 'En Vivo', badgeColor: 'bg-indigo-600' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-2xl">
      {/* Top Banner with Bolivia Tricolor Flag Line */}
      <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-yellow-400 to-emerald-600 shadow-[0_2px_10px_rgba(234,179,8,0.4)]" />

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* 3D EMBOSSED LOGO & APP TITLE */}
          <div className="flex items-center gap-3.5 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-3">
              
              {/* 3D Isometric Bolivia Tricolor Badge */}
              <div className="relative group cursor-pointer" onClick={() => setActiveTab('resumen')}>
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500 via-amber-400 to-emerald-500 p-[2px] shadow-[0_8px_16px_rgba(239,68,68,0.35),0_2px_4px_rgba(0,0,0,0.8)] transform transition-transform group-hover:scale-105 group-hover:rotate-1">
                  <div className="w-full h-full bg-gradient-to-b from-slate-800 via-slate-950 to-slate-900 rounded-[14px] flex flex-col items-center justify-center relative overflow-hidden border border-amber-300/30">
                    <ShieldAlert className="w-5 h-5 text-amber-400 drop-shadow-[0_2px_6px_rgba(251,191,36,0.8)] animate-pulse" />
                    <span className="text-[7px] font-black tracking-widest text-amber-300 font-mono uppercase">BOLIVIA</span>
                    {/* 3D gloss specular streak */}
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-white/15 rotate-45 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-black text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-amber-200 bg-clip-text text-transparent drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    GEOALERTA BOLIVIA 3D
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-red-500/20 via-amber-500/20 to-emerald-500/20 text-amber-300 border border-amber-500/40 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1" />
                    OFICIAL SENAMHI
                  </span>
                </div>
                <p className="text-xs text-slate-400 hidden sm:block">
                  Monitoreo de Lluvias, Nevadas, Focos de Fuego, Sismicidad & Asistente IA
                </p>
              </div>
            </div>

            {/* Mobile Clock & Status */}
            <div className="flex md:hidden items-center gap-2 text-xs font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{boliviaTime} BOT</span>
            </div>
          </div>

          {/* Quick Action Buttons & GPS Location Bar */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
            
            {/* Live Weather 14°C Pill */}
            <button
              id="header-live-weather-pill"
              onClick={() => setActiveTab('clima')}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-amber-500/20 hover:from-sky-500/30 hover:to-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
              title="Ver Clima Actual en Vivo de Bolivia"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <CloudSun className="w-4 h-4 text-sky-400" />
              <span className="text-white font-mono">{currentDept.current.temp}°C</span>
              <span className="text-[11px] text-slate-300 hidden xl:inline font-normal">Ahorita en {currentDept.name}</span>
            </button>

            {/* GPS Location Button */}
            <button
              id="header-gps-detect-btn"
              onClick={onDetectGpsLocation}
              disabled={isLocatingGps}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border shadow-sm ${
                gpsActive
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:border-slate-600 hover:bg-slate-750'
              }`}
            >
              <MapPin className={`w-3.5 h-3.5 ${isLocatingGps ? 'animate-spin text-amber-400' : 'text-emerald-400'}`} />
              <span>{isLocatingGps ? 'Detectando...' : gpsActive ? 'GPS Activo' : 'Detectar mi Ubicación'}</span>
            </button>

            {/* Department Quick Selector Dropdown */}
            <div className="relative">
              <select
                id="header-dept-select"
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value as DepartmentId)}
                className="bg-slate-800 text-slate-100 text-xs font-bold py-1.5 px-3 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-400 cursor-pointer shadow-sm"
              >
                {BOLIVIA_WEATHER_DATA.map((dept) => (
                  <option key={dept.id} value={dept.id} className="bg-slate-900 text-white font-medium">
                    {dept.name} ({dept.current.temp}°C {dept.isSnowAlert ? '❄️' : dept.isRainAlert ? '🌧️' : ''})
                  </option>
                ))}
              </select>
            </div>

            {/* Simulated Seismic Siren Button */}
            <button
              id="header-seismic-sim-btn"
              onClick={onTriggerSeismicSim}
              className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm"
              title="Simular Alerta Sísmica Nacional"
            >
              <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">Simulador Sismo</span>
            </button>

            {/* Emergency Hotline Button */}
            <button
              id="header-emergency-call-btn"
              onClick={onOpenEmergencyModal}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-[0_4px_12px_rgba(220,38,38,0.4)]"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
              <span>SOS BOLIVIA</span>
            </button>

            {/* Bolivia Live Time Display */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{boliviaTime} BOT</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 mt-3 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all duration-200 shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full text-white ${
                      isActive ? 'bg-slate-900/80 text-amber-300' : tab.badgeColor || 'bg-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
