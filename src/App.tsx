import React, { useState, useEffect } from 'react';
import {
  DepartmentId,
  ActiveTab,
  DepartmentWeather,
  FireHotspot,
  SeismicEvent,
  RiskZone,
} from './types';
import {
  BOLIVIA_WEATHER_DATA,
  FIRE_HOTSPOTS,
  SEISMIC_EVENTS,
  RISK_ZONES,
  DEPARTMENTS_INFO,
} from './data/boliviaData';
import { Header } from './components/Header';
import { BoliviaMap } from './components/BoliviaMap';
import { WeatherSection } from './components/WeatherSection';
import { FiresSection } from './components/FiresSection';
import { SeismicSection } from './components/SeismicSection';
import { RiskZonesSection } from './components/RiskZonesSection';
import { AiAssistant } from './components/AiAssistant';
import { EmergencyModal } from './components/EmergencyModal';
import { SimulationAlertModal } from './components/SimulationAlertModal';
import {
  Compass,
  CloudSun,
  AlertTriangle,
  Flame,
  Activity,
  Bot,
  Shield,
  PhoneCall,
  MapPin,
  Radio,
  Clock,
  Sparkles,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('resumen');
  const [selectedDeptId, setSelectedDeptId] = useState<DepartmentId>('la-paz');
  
  // Data states
  const [departments, setDepartments] = useState<DepartmentWeather[]>(BOLIVIA_WEATHER_DATA);
  const [fires, setFires] = useState<FireHotspot[]>(FIRE_HOTSPOTS);
  const [seismic, setSeismic] = useState<SeismicEvent[]>(SEISMIC_EVENTS);
  const [risks, setRisks] = useState<RiskZone[]>(RISK_ZONES);

  // Modals state
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isSeismicSimOpen, setIsSeismicSimOpen] = useState(false);

  // GPS state
  const [userGps, setUserGps] = useState<{ lat: number; lng: number; department: DepartmentId } | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsActive, setGpsActive] = useState(false);

  // Fetch live initial data from server endpoints
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [wRes, fRes, sRes, rRes] = await Promise.allSettled([
          fetch('/api/weather').then((r) => r.json()),
          fetch('/api/fires').then((r) => r.json()),
          fetch('/api/seismic').then((r) => r.json()),
          fetch('/api/risks').then((r) => r.json()),
        ]);

        if (wRes.status === 'fulfilled' && wRes.value?.departments) {
          setDepartments(wRes.value.departments);
        }
        if (fRes.status === 'fulfilled' && fRes.value?.hotspots) {
          setFires(fRes.value.hotspots);
        }
        if (sRes.status === 'fulfilled' && sRes.value?.events) {
          setSeismic(sRes.value.events);
        }
        if (rRes.status === 'fulfilled' && rRes.value?.risks) {
          setRisks(rRes.value.risks);
        }
      } catch (err) {
        console.warn('Using local dataset fallback for Bolivia data:', err);
      }
    };

    fetchData();
  }, []);

  // Helper to find nearest department from GPS coordinates
  const findClosestDepartment = (lat: number, lng: number): DepartmentId => {
    let closestId: DepartmentId = 'la-paz';
    let minDistance = Infinity;

    Object.entries(DEPARTMENTS_INFO).forEach(([id, info]) => {
      const dLat = info.lat - lat;
      const dLng = info.lng - lng;
      const dist = Math.sqrt(dLat * dLat + dLng * dLng);
      if (dist < minDistance) {
        minDistance = dist;
        closestId = id as DepartmentId;
      }
    });

    return closestId;
  };

  // Trigger GPS detection
  const handleDetectGpsLocation = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización GPS.');
      return;
    }

    setIsLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const matchedDept = findClosestDepartment(latitude, longitude);
        setUserGps({
          lat: latitude,
          lng: longitude,
          department: matchedDept,
        });
        setSelectedDeptId(matchedDept);
        setGpsActive(true);
        setIsLocatingGps(false);
      },
      (err) => {
        console.warn('Geolocation denied or unavailable:', err);
        // Default to La Paz as representative GPS point
        setUserGps({
          lat: -16.4897,
          lng: -68.1193,
          department: 'la-paz',
        });
        setSelectedDeptId('la-paz');
        setGpsActive(true);
        setIsLocatingGps(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const currentDept = departments.find((d) => d.id === selectedDeptId) || departments[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* Top Main Navigation & Emergency Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedDeptId={selectedDeptId}
        setSelectedDeptId={setSelectedDeptId}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onTriggerSeismicSim={() => setIsSeismicSimOpen(true)}
        onDetectGpsLocation={handleDetectGpsLocation}
        isLocatingGps={isLocatingGps}
        gpsActive={gpsActive}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* TAB 1: RESUMEN Y MAPA */}
        {activeTab === 'resumen' && (
          <div className="space-y-6">
            <BoliviaMap
              departments={departments}
              fires={fires}
              seismic={seismic}
              risks={risks}
              selectedDeptId={selectedDeptId}
              onSelectDepartment={(id) => setSelectedDeptId(id)}
              userGps={userGps}
            />

            {/* Quick overview of all modules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Clima Card */}
              <div
                onClick={() => setActiveTab('clima')}
                className="bg-slate-900 border border-slate-800 hover:border-sky-500/60 p-4 rounded-2xl cursor-pointer transition-all shadow-md group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CloudSun className="w-4 h-4" />
                    Clima Nacional
                  </span>
                  <span className="text-xs font-mono text-slate-400 group-hover:text-sky-300">
                    Ver todos &rarr;
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white">{currentDept.name}</span>
                  <span className="text-2xl font-black font-mono text-amber-400">
                    {currentDept.current.temp}°C
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                  {currentDept.current.condition} &bull; UV {currentDept.current.uvIndex}
                </p>
              </div>

              {/* Incendios Card */}
              <div
                onClick={() => setActiveTab('incendios')}
                className="bg-slate-900 border border-slate-800 hover:border-red-500/60 p-4 rounded-2xl cursor-pointer transition-all shadow-md group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Flame className="w-4 h-4" />
                    Incendios & Aire
                  </span>
                  <span className="text-xs font-mono text-slate-400 group-hover:text-red-300">
                    {fires.length} activos &rarr;
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white">Chiquitania / Beni</span>
                  <span className="text-sm font-bold font-mono text-red-400">
                    ICA {currentDept.current.airQualityIndex}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                  Calidad de aire: {currentDept.current.airQualityStatus}
                </p>
              </div>

              {/* Sismos Card */}
              <div
                onClick={() => setActiveTab('sismos')}
                className="bg-slate-900 border border-slate-800 hover:border-emerald-500/60 p-4 rounded-2xl cursor-pointer transition-all shadow-md group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4" />
                    Monitor Sísmico
                  </span>
                  <span className="text-xs font-mono text-slate-400 group-hover:text-emerald-300">
                    San Calixto &rarr;
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white">Último Sismo</span>
                  <span className="text-2xl font-black font-mono text-amber-400">
                    M {seismic[0]?.magnitude || 4.8}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                  {seismic[0]?.location || 'Red Sísmica Nacional de Bolivia'}
                </p>
              </div>

            </div>

            {/* Embedded Live AI Quick Consultation */}
            <AiAssistant
              currentDept={currentDept}
              departments={departments}
              onSelectDepartment={(id) => setSelectedDeptId(id)}
              userGps={userGps}
            />
          </div>
        )}

        {/* TAB 2: CLIMA NACIONAL */}
        {activeTab === 'clima' && (
          <WeatherSection
            departments={departments}
            selectedDeptId={selectedDeptId}
            onSelectDepartment={(id) => setSelectedDeptId(id)}
          />
        )}

        {/* TAB 3: ZONAS EN RIESGO */}
        {activeTab === 'riesgos' && (
          <RiskZonesSection
            risks={risks}
            onSelectDepartment={(id) => {
              setSelectedDeptId(id);
              setActiveTab('resumen');
            }}
          />
        )}

        {/* TAB 4: INCENDIOS & CALIDAD DEL AIRE */}
        {activeTab === 'incendios' && (
          <FiresSection
            fires={fires}
            departments={departments}
            onSelectDepartment={(id) => {
              setSelectedDeptId(id);
              setActiveTab('resumen');
            }}
          />
        )}

        {/* TAB 5: SISMOS */}
        {activeTab === 'sismos' && (
          <SeismicSection
            seismicEvents={seismic}
            onTriggerSeismicSim={() => setIsSeismicSimOpen(true)}
            onSelectDepartment={(id) => {
              setSelectedDeptId(id);
              setActiveTab('resumen');
            }}
          />
        )}

        {/* TAB 6: ASISTENTE IA EN TIEMPO REAL */}
        {activeTab === 'ia-asistente' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  Asistente IA de Emergencias y Clima en Bolivia
                </h2>
                <p className="text-xs text-slate-400">
                  Consulta libremente sobre condiciones climáticas, estado de rutas, alertas de fuego o sismos según tu ubicación.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Ubicación Activa:</span>
                <span className="font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2.5 py-1 rounded-lg">
                  {currentDept.name} ({currentDept.current.temp}°C)
                </span>
              </div>
            </div>

            <AiAssistant
              currentDept={currentDept}
              departments={departments}
              onSelectDepartment={(id) => setSelectedDeptId(id)}
              userGps={userGps}
            />
          </div>
        )}

      </main>

      {/* Emergency Phone Contacts Modal */}
      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
      />

      {/* Seismic Early Warning Simulation Modal */}
      <SimulationAlertModal
        isOpen={isSeismicSimOpen}
        onClose={() => setIsSeismicSimOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-slate-900/90 border-t border-slate-800 mt-auto py-6 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-4 bg-gradient-to-r from-red-600 via-yellow-400 to-emerald-600 rounded-sm" />
            <span className="font-semibold text-slate-300">
              GeoAlerta Bolivia &bull; Monitoreo Nacional de Riesgos
            </span>
          </div>
          <p className="text-center sm:text-right text-[11px] text-slate-500">
            Integración de datos: SENAMHI &bull; Observatorio San Calixto &bull; SIMB / ABT &bull; Defensa Civil (VIDECI) &bull; Asistente Gemini AI
          </p>
        </div>
      </footer>

    </div>
  );
}
