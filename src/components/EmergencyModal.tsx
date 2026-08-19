import React, { useState } from 'react';
import {
  PhoneCall,
  Shield,
  X,
  CheckCircle2,
  Phone,
  HelpCircle,
  ExternalLink,
  Flame,
  Activity,
  Waves,
} from 'lucide-react';
import { EMERGENCY_NUMBERS } from '../data/boliviaData';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose }) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const survivalItems = [
    'Agua potable (mínimo 2 litros por persona al día)',
    'Alimentos no perecibles (enlatados con abrelatas, frutos secos)',
    'Botiquín de primeros auxilios con alcohol, gasas y medicinas personales',
    'Linterna LED con baterías de repuesto o dinamo',
    'Radio portátil a pilas para escuchar boletines de Defensa Civil',
    'Silbato para señal de rescate y auxilio auditivo',
    'Fotocopias plastificadas de Cédula de Identidad y documentos clave',
    'Mantas térmicas y muda de ropa impermeable',
    'Cargador portátil / Powerbank para teléfono celular',
    'Mascarillas N95 para protección de ceniza y humo',
  ];

  const toggleCheck = (item: string) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative text-slate-100 animate-in fade-in zoom-in-95">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
            <PhoneCall className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white">
              Líneas de Auxilio & Mochila de 72 Horas (Bolivia)
            </h3>
            <p className="text-xs text-slate-400">
              Directorio oficial de respuesta rápida para emergencias de Defensa Civil y Rescate
            </p>
          </div>
        </div>

        {/* Emergency Numbers Grid */}
        <div className="space-y-3 mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" />
            Números Gratuitos de Emergencia Nacional
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EMERGENCY_NUMBERS.map((contact, i) => (
              <a
                key={i}
                href={`tel:${contact.number.replace(/-/g, '')}`}
                className="p-3 bg-slate-800/90 hover:bg-slate-750 border border-slate-700 hover:border-amber-400 rounded-xl flex items-center justify-between group transition-all"
              >
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-amber-300">
                    {contact.service}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                    {contact.desc}
                  </div>
                </div>

                <div className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-xs font-black font-mono shadow-sm shrink-0 ml-2">
                  {contact.number}
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Interactive 72h Survival Backpack Checklist */}
        <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Checklist: Mochila de Emergencia 72h
            </h4>
            <span className="text-xs font-mono text-slate-400">
              {Object.values(checkedItems).filter(Boolean).length} / {survivalItems.length} listos
            </span>
          </div>

          <div className="space-y-2">
            {survivalItems.map((item, idx) => {
              const isChecked = !!checkedItems[item];
              return (
                <div
                  key={idx}
                  onClick={() => toggleCheck(item)}
                  className={`p-2.5 rounded-lg border text-xs flex items-center gap-2.5 cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-200'
                      : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center ${
                      isChecked
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'border-slate-500'
                    }`}
                  >
                    {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                  <span className={isChecked ? 'line-through opacity-80' : ''}>{item}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl"
          >
            Cerrar Ventana
          </button>
        </div>

      </div>
    </div>
  );
};
