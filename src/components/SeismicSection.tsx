import React, { useState, useEffect, useRef } from 'react';
import {
  SeismicEvent,
  DepartmentId,
} from '../types';
import {
  Activity,
  Radio,
  ShieldAlert,
  AlertTriangle,
  Compass,
  CheckCircle,
  HelpCircle,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface SeismicSectionProps {
  seismicEvents: SeismicEvent[];
  onTriggerSeismicSim: () => void;
  onSelectDepartment: (id: DepartmentId) => void;
}

export const SeismicSection: React.FC<SeismicSectionProps> = ({
  seismicEvents,
  onTriggerSeismicSim,
  onSelectDepartment,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isLiveSeismograph, setIsLiveSeismograph] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<SeismicEvent>(seismicEvents[0]);

  // Seismograph wave animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let offset = 0;

    const renderWave = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Seismograph Trace Line
      ctx.beginPath();
      ctx.strokeStyle = '#10b981'; // Emerald trace
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 4;

      for (let x = 0; x < width; x++) {
        const timeFactor = (x + offset) * 0.05;
        // Simulated micro-tremors and periodic seismic spikes
        const baseNoise = Math.sin(timeFactor * 3) * 3 + Math.cos(timeFactor * 7) * 2;
        const spike = Math.sin(timeFactor * 0.4) > 0.85 ? Math.sin(timeFactor * 25) * 28 : 0;
        const y = centerY + baseNoise + spike;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Reset shadow for performance
      ctx.shadowBlur = 0;

      // Scanning indicator line on current head
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      const scanX = (offset * 2) % width;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, height);
      ctx.stroke();

      if (isLiveSeismograph) {
        offset += 1.2;
      }
      animationFrameId = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isLiveSeismograph]);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Red Sísmica Nacional y Observatorio San Calixto (Bolivia)
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Monitoreo continuo de eventos telúricos, sismos corticales e intermedios-profundos en el territorio boliviano.
            </p>
          </div>

          <button
            id="btn-trigger-drill"
            onClick={onTriggerSeismicSim}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-amber-950/40 transition-all shrink-0 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-slate-950 animate-bounce" />
            Probar Alerta Temprana (Simulacro)
          </button>
        </div>

        {/* Live Seismograph Simulation Box */}
        <div className="mt-5 bg-slate-950 border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-emerald-400 font-bold">ESTACIÓN LPZ - LA PAZ (BBO)</span>
              <span className="text-slate-500">| Eje Vertical Z | Ganancia 100x</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiveSeismograph(!isLiveSeismograph)}
                className="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                {isLiveSeismograph ? 'Pausar Traza' : 'Reanudar'}
              </button>
              <span className="text-slate-400 text-[11px]">Filtro 0.1 - 10 Hz</span>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={720}
            height={130}
            className="w-full h-[120px] rounded-lg bg-[#090d16]"
          />
        </div>
      </div>

      {/* Grid: Recent Seismic Events List & Selected Event Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Recent Earthquakes List */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Últimos Sismos Registrados en Bolivia
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {seismicEvents.length} eventos recientes
            </span>
          </div>

          <div className="space-y-3">
            {seismicEvents.map((evt) => {
              const isSelected = selectedEvent.id === evt.id;
              const isFelt = evt.felt;

              let magColor = 'text-emerald-400 bg-emerald-950/40 border-emerald-700/50';
              if (evt.magnitude >= 5.0) {
                magColor = 'text-red-400 bg-red-950/40 border-red-700/50';
              } else if (evt.magnitude >= 4.0) {
                magColor = 'text-amber-400 bg-amber-950/40 border-amber-700/50';
              }

              return (
                <div
                  key={evt.id}
                  id={`seismic-card-${evt.id}`}
                  onClick={() => {
                    setSelectedEvent(evt);
                    onSelectDepartment(evt.department);
                  }}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 border-amber-500/80 shadow-md ring-1 ring-amber-500/40'
                      : 'bg-slate-850 border-slate-800 hover:border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono border font-black ${magColor}`}
                      >
                        <span className="text-[10px] uppercase">MAG</span>
                        <span className="text-base leading-none">{evt.magnitude.toFixed(1)}</span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-100 text-sm">{evt.location}</h4>
                          {isFelt && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              SENTIDO
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Profundidad: <span className="font-mono text-slate-200">{evt.depthKm} km</span> &bull; {evt.timestamp}
                        </p>
                        {evt.intensityMercalli && (
                          <p className="text-[11px] text-slate-400 mt-1 italic">
                            Intensidad Mercalli: {evt.intensityMercalli}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-mono text-emerald-400 block">
                        {evt.source}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {evt.coordinates.lat}°, {evt.coordinates.lng}°
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Emergency Protocol & 72h Survival Backpack */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Action Protocol Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-slate-100">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Protocolo Oficial ante Sismos en Bolivia
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
                <span className="font-bold text-white block mb-1">1. DURA EL SISMO (Agacharse, Cubrirse, Sujetarse)</span>
                <p className="text-slate-300">
                  Ubicarse bajo un mueble resistente o junto a pilares estructurales. Aléjate de ventanas, ventanales de vidrio y repisas pesadas.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
                <span className="font-bold text-white block mb-1">2. EVACUACIÓN SEGURA</span>
                <p className="text-slate-300">
                  No utilices ascensores en edificios de La Paz, Santa Cruz o Cochabamba. Usa las gradas de emergencia una vez cese el movimiento principal.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700">
                <span className="font-bold text-white block mb-1">3. PUNTO DE ENCUENTRO SEGURO</span>
                <p className="text-slate-300">
                  Dirígete a plazas, avenidas anchas o canchas deportivas lejos de cables de alta tensión y fachadas de adobe o ladrillo vista.
                </p>
              </div>
            </div>
          </div>

          {/* 72h Survival Backpack Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              Mochila de Emergencia de las 72 Horas
            </h3>

            <ul className="text-xs text-slate-300 space-y-2">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Botiquín de primeros auxilios y medicación prescrita</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Agua embotellada (2 litros por persona/día)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Alimentos no perecibles (enlatados, barras energéticas)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Linterna con baterías extra y radio a pilas</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Silbato de auxilio, mantas térmicas y copias de CI</span>
              </li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
};
