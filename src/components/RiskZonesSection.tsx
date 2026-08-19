import React, { useState } from 'react';
import {
  RiskZone,
  DepartmentId,
  RiskType,
  AlertLevel,
} from '../types';
import {
  AlertTriangle,
  Waves,
  Mountain,
  Snowflake,
  Wind,
  Sun,
  ShieldCheck,
  Building,
  Navigation,
  CheckCircle2,
} from 'lucide-react';

interface RiskZonesSectionProps {
  risks: RiskZone[];
  onSelectDepartment: (id: DepartmentId) => void;
}

export const RiskZonesSection: React.FC<RiskZonesSectionProps> = ({
  risks,
  onSelectDepartment,
}) => {
  const [selectedType, setSelectedType] = useState<string>('todos');
  const [selectedLevel, setSelectedLevel] = useState<string>('todos');

  const filteredRisks = risks.filter((r) => {
    const matchesType = selectedType === 'todos' || r.type === selectedType;
    const matchesLevel = selectedLevel === 'todos' || r.level === selectedLevel;
    return matchesType && matchesLevel;
  });

  const getRiskIcon = (type: RiskType) => {
    switch (type) {
      case 'inundacion':
        return <Waves className="w-5 h-5 text-sky-400" />;
      case 'mazamorra':
      case 'deslizamiento':
        return <Mountain className="w-5 h-5 text-amber-500" />;
      case 'helada':
        return <Snowflake className="w-5 h-5 text-blue-300" />;
      case 'surazo':
      case 'vientos_fuertes':
        return <Wind className="w-5 h-5 text-teal-400" />;
      case 'sequia':
        return <Sun className="w-5 h-5 text-orange-400" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    }
  };

  const getLevelBadge = (level: AlertLevel) => {
    switch (level) {
      case 'roja':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-500/20 text-red-300 border border-red-500/40">
            ALERTA ROJA (Peligro Inminente)
          </span>
        );
      case 'naranja':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
            ALERTA NARANJA (Riesgo Alto)
          </span>
        );
      case 'amarilla':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">
            ALERTA AMARILLA (Precaución)
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
            ALERTA VERDE
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-900 border border-amber-800/60 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Zonas en Riesgo y Alertas Hidrometeorológicas (SENAMHI / VIDECI)
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Monitoreo de cuencas fluviales, mazamorras en laderas, frentes fríos (surazos) y heladas en Bolivia.
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3 mt-5 pt-4 border-t border-slate-800 text-xs">
          
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Tipo de Amenaza:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 outline-none font-medium"
            >
              <option value="todos">Todos los Tipos ({risks.length})</option>
              <option value="inundacion">Inundaciones / Riadas</option>
              <option value="deslizamiento">Deslizamientos / Mazamorras</option>
              <option value="helada">Heladas Altiplánicas</option>
              <option value="surazo">Surazos / Frentes Fríos</option>
              <option value="sequia">Déficit Hídrico / Sequía</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold">Nivel de Alerta:</span>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 outline-none font-medium"
            >
              <option value="todos">Todos los Niveles</option>
              <option value="roja">Alerta Roja</option>
              <option value="naranja">Alerta Naranja</option>
              <option value="amarilla">Alerta Amarilla</option>
            </select>
          </div>

        </div>
      </div>

      {/* Grid of Risk Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredRisks.map((risk) => {
          const isRed = risk.level === 'roja';
          return (
            <div
              key={risk.id}
              id={`risk-card-${risk.id}`}
              className={`bg-slate-900 rounded-2xl p-5 border transition-all shadow-xl ${
                isRed
                  ? 'border-red-600/70 bg-gradient-to-br from-red-950/20 via-slate-900 to-slate-900'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-slate-800 border border-slate-700">
                    {getRiskIcon(risk.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base leading-tight">
                      {risk.municipality}
                    </h3>
                    <button
                      onClick={() => onSelectDepartment(risk.department)}
                      className="text-xs text-amber-400 hover:underline flex items-center gap-1 mt-0.5"
                    >
                      <Navigation className="w-3 h-3" />
                      Ver departamento en el mapa
                    </button>
                  </div>
                </div>

                {getLevelBadge(risk.level)}
              </div>

              <h4 className="text-sm font-bold text-slate-100 mt-2">
                {risk.title}
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {risk.description}
              </p>

              <div className="mt-3 bg-slate-800/80 rounded-xl p-3 border border-slate-700/80 space-y-1.5 text-xs">
                <div className="text-slate-400">
                  <span className="font-semibold text-slate-300">Cuenca / Zona Afectada: </span>
                  {risk.affectedBasinOrZone}
                </div>
                <div className="text-amber-300">
                  <span className="font-semibold text-amber-200">Acción Recomendada: </span>
                  {risk.recommendedAction}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Autoridad: {risk.authority}</span>
                <span>{risk.validUntil}</span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
