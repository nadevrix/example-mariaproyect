import React, { useState } from 'react';
import {
  FireHotspot,
  DepartmentWeather,
  DepartmentId,
} from '../types';
import {
  Flame,
  AlertTriangle,
  Wind,
  Shield,
  Eye,
  PlusCircle,
  CheckCircle2,
  TreePine,
  Users,
  MapPin,
  Send,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface FiresSectionProps {
  fires: FireHotspot[];
  departments: DepartmentWeather[];
  onSelectDepartment: (id: DepartmentId) => void;
}

export const FiresSection: React.FC<FiresSectionProps> = ({
  fires,
  departments,
  onSelectDepartment,
}) => {
  const [filterDept, setFilterDept] = useState<string>('todos');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Form state for reporting
  const [reportForm, setReportForm] = useState({
    department: 'santa-cruz',
    municipality: '',
    locality: '',
    description: '',
    severity: 'Alta',
    contactPhone: '',
  });

  const totalHectares = fires.reduce((acc, curr) => acc + curr.hectaresEstimated, 0);
  const activeFiresCount = fires.filter((f) => f.status === 'Activo' || f.status === 'En Combate').length;

  const filteredFires = fires.filter((f) => filterDept === 'todos' || f.department === filterDept);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReportSuccess(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
    setTimeout(() => {
      setShowReportModal(false);
      setReportSuccess(false);
      setReportForm({
        department: 'santa-cruz',
        municipality: '',
        locality: '',
        description: '',
        severity: 'Alta',
        contactPhone: '',
      });
    }, 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Stats & Report Trigger */}
      <div className="bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-900 border border-red-800/60 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center">
                <Flame className="w-5 h-5 text-red-500 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Monitoreo de Focos de Incendio y Calidad del Aire (Bolivia)
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Datos satelitales del Sistema de Información y Monitoreo de Bosques (SIMB), ABT y NASA FIRMS en la Chiquitania, Amazonía y Valles.
            </p>
          </div>

          <button
            id="btn-report-fire"
            onClick={() => setShowReportModal(true)}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-red-950/50 transition-all shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Reportar Foco de Incendio
          </button>
        </div>

        {/* Highlight Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800">
          
          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400">Focos Activos / Combate</span>
            <div className="text-2xl font-black text-red-400 font-mono mt-0.5">
              {activeFiresCount}
            </div>
            <span className="text-[10px] text-red-300">En 4 departamentos</span>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400">Hectáreas Estimadas</span>
            <div className="text-2xl font-black text-amber-400 font-mono mt-0.5">
              {totalHectares.toLocaleString('es-BO')} <span className="text-xs font-normal">ha</span>
            </div>
            <span className="text-[10px] text-slate-400">Bosque & pastizales</span>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400">Brigadas Desplegadas</span>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-0.5">
              63
            </div>
            <span className="text-[10px] text-emerald-300">Bomberos & FF.AA.</span>
          </div>

          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400">Ciudad con Peor Aire</span>
            <div className="text-2xl font-black text-purple-400 font-mono mt-0.5">
              Trinidad
            </div>
            <span className="text-[10px] text-purple-300">ICA 182 (Muy Dañina)</span>
          </div>

        </div>
      </div>

      {/* Air Quality Index (ICA) Bar Across Bolivia */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
          <Eye className="w-4 h-4 text-emerald-400" />
          Índice de Calidad del Aire (ICA) en Principales Capitales
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {departments.slice(0, 5).map((dept) => {
            const aqi = dept.current.airQualityIndex;
            let aqiColor = 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300';
            let badgeBg = 'bg-emerald-500/30 text-emerald-200';

            if (aqi > 150) {
              aqiColor = 'border-purple-500/50 bg-purple-950/20 text-purple-300';
              badgeBg = 'bg-purple-500/30 text-purple-200';
            } else if (aqi > 100) {
              aqiColor = 'border-red-500/50 bg-red-950/20 text-red-300';
              badgeBg = 'bg-red-500/30 text-red-200';
            } else if (aqi > 50) {
              aqiColor = 'border-amber-500/50 bg-amber-950/20 text-amber-300';
              badgeBg = 'bg-amber-500/30 text-amber-200';
            }

            return (
              <div
                key={dept.id}
                onClick={() => onSelectDepartment(dept.id)}
                className={`p-3.5 rounded-xl border ${aqiColor} cursor-pointer hover:opacity-90 transition-all`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-sm">{dept.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeBg}`}>
                    ICA {aqi}
                  </span>
                </div>
                <div className="text-xs font-semibold mt-2">{dept.current.airQualityStatus}</div>
                <div className="text-[10px] text-slate-400 mt-1">PM2.5: {dept.current.pm25} µg/m³</div>
              </div>
            );
          })}
        </div>

        {/* Health Advisory Warning */}
        <div className="mt-4 p-3 bg-amber-950/30 border border-amber-800/60 rounded-xl text-xs text-amber-200 flex items-start gap-3">
          <Shield className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Recomendación Sanitaria por Humo: </span>
            En Santa Cruz, Beni y Pando con ICA superior a 100, se aconseja el uso de barbijos KN95 en exteriores, mantener cerradas puertas y ventanas, y proteger a niños, ancianos y personas asmáticas.
          </div>
        </div>
      </div>

      {/* Active Wildfire Hotspots Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            Focos de Calor e Incendios Activos Registrados
          </h3>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Departamento:</span>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="bg-slate-800 text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1 text-xs outline-none"
            >
              <option value="todos">Todos los departamentos</option>
              <option value="santa-cruz">Santa Cruz</option>
              <option value="beni">Beni</option>
              <option value="la-paz">La Paz</option>
              <option value="pando">Pando</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFires.map((fire) => {
            const isCritical = fire.riskToCommunities === 'Crítico';
            return (
              <div
                key={fire.id}
                id={`fire-card-${fire.id}`}
                className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 hover:border-red-500/60 transition-all shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/30">
                        {fire.status}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {fire.detectedAt}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-base mt-1.5">
                      {fire.municipality}
                    </h4>
                    <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-red-400" />
                      {fire.locality}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-black font-mono text-amber-400">
                      {fire.hectaresEstimated.toLocaleString('es-BO')} ha
                    </div>
                    <span className="text-[10px] text-slate-400">Área afectada</span>
                  </div>
                </div>

                {fire.protectedArea && (
                  <div className="mt-3 bg-slate-900/90 rounded-lg px-2.5 py-1.5 border border-slate-800 text-[11px] text-emerald-300 flex items-center gap-1.5">
                    <TreePine className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Área Protegida: {fire.protectedArea}</span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    <span>{fire.brigadesDeployed} brigadas en terreno</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400">Riesgo a comunidades:</span>
                    <span
                      className={`font-bold text-xs ${
                        isCritical ? 'text-red-400 animate-pulse' : 'text-amber-300'
                      }`}
                    >
                      {fire.riskToCommunities}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Report Wildfire Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative text-slate-100 animate-in fade-in zoom-in-95">
            
            <button
              onClick={() => setShowReportModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            {reportSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-white">¡Reporte Enviado a Bomberos!</h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  La alerta satelital y el despacho a la Unidad de Bomberos Forestales de Bolivia ha sido registrado con éxito. Gracias por tu colaboración ciudadana.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-red-500/20 text-red-400">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Reportar Foco de Incendio</h3>
                    <p className="text-xs text-slate-400">Alerta directa a brigadas forestales y Defensa Civil</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Departamento *
                    </label>
                    <select
                      value={reportForm.department}
                      onChange={(e) => setReportForm({ ...reportForm, department: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none"
                    >
                      <option value="santa-cruz">Santa Cruz</option>
                      <option value="beni">Beni</option>
                      <option value="la-paz">La Paz</option>
                      <option value="cochabamba">Cochabamba</option>
                      <option value="pando">Pando</option>
                      <option value="tarija">Tarija</option>
                      <option value="chuquisaca">Chuquisaca</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Municipio *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. San Ignacio, Roboré, etc."
                      value={reportForm.municipality}
                      onChange={(e) => setReportForm({ ...reportForm, municipality: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Comunidad o Localidad Exacta *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Km 45 camino a San Bartolo"
                    value={reportForm.locality}
                    onChange={(e) => setReportForm({ ...reportForm, locality: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Detalles del Fuego y Amenaza
                  </label>
                  <textarea
                    rows={3}
                    placeholder="¿Hay viviendas en peligro? ¿Se observan columnas densas de humo o fuego de copa?"
                    value={reportForm.description}
                    onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nivel de Gravedad
                    </label>
                    <select
                      value={reportForm.severity}
                      onChange={(e) => setReportForm({ ...reportForm, severity: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none"
                    >
                      <option value="Crítica">Crítica (Riesgo inminente a viviendas)</option>
                      <option value="Alta">Alta (Bosque denso en avance)</option>
                      <option value="Media">Media (Chaqueo / Pastizal)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Teléfono de Contacto
                    </label>
                    <input
                      type="tel"
                      placeholder="Ej. 71234567"
                      value={reportForm.contactPhone}
                      onChange={(e) => setReportForm({ ...reportForm, contactPhone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-slate-100 outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Enviar Alerta
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
