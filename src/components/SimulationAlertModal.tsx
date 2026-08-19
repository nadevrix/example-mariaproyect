import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
  Activity,
  AlertTriangle,
  Flame,
  CheckCircle,
} from 'lucide-react';

interface SimulationAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimulationAlertModal: React.FC<SimulationAlertModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [countdown, setCountdown] = useState(15);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<any>(null);

  // Play Web Audio emergency siren
  useEffect(() => {
    if (!isOpen) {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    setCountdown(15);

    // Audio synthesizer for siren
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass && !isSoundMuted) {
      try {
        const audioCtx = new AudioContextClass();
        audioCtxRef.current = audioCtx;

        const playBeep = () => {
          if (audioCtx.state === 'suspended') {
            audioCtx.resume();
          }
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime); // High pitch alert
          osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.3);

          gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

          osc.connect(gain);
          gain.connect(audioCtx.destination);

          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        };

        playBeep();
        const sirenInterval = setInterval(playBeep, 800);

        return () => {
          clearInterval(sirenInterval);
          if (audioCtxRef.current) {
            audioCtxRef.current.close().catch(() => {});
            audioCtxRef.current = null;
          }
        };
      } catch (err) {
        console.warn('Web Audio could not start automatically:', err);
      }
    }
  }, [isOpen, isSoundMuted]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen) return;

    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-red-950/95 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-red-500 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative text-slate-100 animate-in zoom-in-90 ring-8 ring-red-500/20">
        
        {/* Top bar with sound toggle & close */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-red-600 text-white font-mono font-black text-xs animate-pulse">
              ALERTA SÍSMICA NACIONAL
            </span>
            <span className="text-xs text-slate-400 font-mono">SIMULACRO EN VIVO</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSoundMuted(!isSoundMuted)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              title={isSoundMuted ? 'Activar sirena' : 'Silenciar'}
            >
              {isSoundMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Countdown & Wave Icon */}
        <div className="text-center space-y-3 my-4">
          <div className="w-20 h-20 rounded-full bg-red-600/20 border-2 border-red-500 flex items-center justify-center mx-auto text-red-400 animate-bounce">
            <Activity className="w-10 h-10 animate-pulse" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              SISMO FUERTE DETECTADO
            </h2>
            <p className="text-xs text-amber-300 font-mono mt-1">
              Epicentro estimado: Región Chapare / Cochabamba &bull; M 5.8
            </p>
          </div>

          {/* Countdown display */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-red-800/80 inline-block my-2">
            <span className="text-xs uppercase font-bold text-slate-400 block mb-1">
              Tiempo estimado de arribo de onda principal:
            </span>
            <div className="text-5xl sm:text-6xl font-black font-mono text-red-400 animate-pulse">
              00:{countdown < 10 ? `0${countdown}` : countdown}
            </div>
          </div>
        </div>

        {/* Immediate Life-Saving Action Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-5 text-center text-xs">
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
            <span className="font-bold text-amber-400 block mb-1 text-sm">1. AGÁCHATE</span>
            <p className="text-slate-300 text-[11px]">Baja al suelo sobre manos y rodillas</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
            <span className="font-bold text-amber-400 block mb-1 text-sm">2. CÚBRETE</span>
            <p className="text-slate-300 text-[11px]">Protege cabeza y cuello bajo una mesa firme</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700">
            <span className="font-bold text-amber-400 block mb-1 text-sm">3. SUJÉTATE</span>
            <p className="text-slate-300 text-[11px]">Aférrate hasta que termine el temblor</p>
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg cursor-pointer transition-all"
          >
            Entendido &bull; Finalizar Prueba de Alerta
          </button>
        </div>

      </div>
    </div>
  );
};
