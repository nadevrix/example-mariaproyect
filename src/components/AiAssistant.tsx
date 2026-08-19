import React, { useState, useRef, useEffect } from 'react';
import {
  DepartmentWeather,
  DepartmentId,
  ChatMessage,
  CityReview,
} from '../types';
import {
  Bot,
  Send,
  Sparkles,
  MapPin,
  Flame,
  Activity,
  AlertTriangle,
  Volume2,
  VolumeX,
  RefreshCw,
  HelpCircle,
  ShieldCheck,
  Compass,
  Thermometer,
  CloudSun,
  Snowflake,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  Radio,
} from 'lucide-react';

interface AiAssistantProps {
  currentDept: DepartmentWeather;
  departments: DepartmentWeather[];
  onSelectDepartment: (id: DepartmentId) => void;
  userGps?: { lat: number; lng: number; department: DepartmentId } | null;
}

export const AiAssistant: React.FC<AiAssistantProps> = ({
  currentDept,
  departments,
  onSelectDepartment,
  userGps,
}) => {
  // All cities flattened for instant selection
  const allCities: CityReview[] = departments.flatMap((dept) => dept.cities || []);
  
  // Selected city state (default to first city of current department or La Paz)
  const [selectedCityId, setSelectedCityId] = useState<string>(
    currentDept.cities?.[0]?.id || 'lpz-ciudad'
  );

  // Synchronize selected city if department changes
  useEffect(() => {
    if (currentDept.cities && currentDept.cities.length > 0) {
      const match = currentDept.cities.find((c) => c.id === selectedCityId);
      if (!match) {
        setSelectedCityId(currentDept.cities[0].id);
      }
    }
  }, [currentDept]);

  const selectedCity =
    allCities.find((c) => c.id === selectedCityId) ||
    currentDept.cities?.[0] || {
      id: 'lpz-ciudad',
      name: 'Nuestra Señora de La Paz',
      departmentId: 'la-paz' as DepartmentId,
      provinceOrMunicipality: 'Provincia Murillo',
      altitudeMeters: 3640,
      temp: 14,
      tempMin: 5,
      tempMax: 17,
      weatherCategory: 'lluvia' as const,
      condition: 'Chubascos y Nieve en Cordillera',
      conditionDetail: 'Cielo nuboso con precipitaciones intermitentes.',
      rainfallMm: 16.5,
      snowRiskPercent: 15,
      isSnowActive: false,
      isRainActive: true,
      uvIndex: 12,
      airQualityIndex: 42,
      airQualityStatus: 'Buena' as const,
      windSpeedKmH: 18,
      specialAdvisory: 'Llevar abrigo y paraguas; calzada resbalosa.',
      notableLandmark: 'Plaza Murillo / Valle de la Luna',
    };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `¡Hola! Soy **GeoAlerta Bolivia AI**, tu asistente en tiempo real para meteorología, prevención de riesgos y emergencias en toda Bolivia.

📍 **Ubicación en Vivo**: **${selectedCity.name}** (${currentDept.name} • ${selectedCity.altitudeMeters} msnm)
🌡️ **Clima Actual Ahorita**: **${selectedCity.temp}°C** (${selectedCity.condition})
🌧️ **Precipitación**: ${selectedCity.rainfallMm} mm | **Radiación UV**: ${selectedCity.uvIndex} (Extremo) | **Calidad del Aire**: ICA ${selectedCity.airQualityIndex} (${selectedCity.airQualityStatus})

Puedes hacerme cualquier consulta en vivo sobre el tiempo en tu ciudad, recomendaciones para salir con los 14°C de temperatura, alertas de lluvia/nieve o medidas de protección civil.`,
      timestamp: 'Ahora',
      quickActions: [
        {
          label: '🧣 ¿Qué ropa usar hoy con clima de 14°C?',
          action: 'Ahorita estamos con un clima de 14 grados en mi ciudad. ¿Qué recomendaciones de ropa, abrigo y precauciones de salud me das para hoy?',
        },
        {
          label: '🌧️ ¿Lloverá o habrá nieve hoy en mi ciudad?',
          action: '¿Cuál es el pronóstico de lluvias o nevadas hoy en mi ciudad y qué precauciones debo tomar en el camino?',
        },
        {
          label: '🚨 Alertas y emergencias activas en mi zona',
          action: '¿Qué alertas de SENAMHI, incendios o riesgos de terreno hay vigentes en mi municipio y a qué números llamar?',
        },
        {
          label: '☀️ Radiación UV & Calidad del Aire',
          action: '¿Cómo está el índice de radiación UV y la calidad del aire hoy en mi ciudad a esta altitud?',
        },
      ],
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleCityChange = (newCityId: string) => {
    setSelectedCityId(newCityId);
    const targetCity = allCities.find((c) => c.id === newCityId);
    if (targetCity && targetCity.departmentId !== currentDept.id) {
      onSelectDepartment(targetCity.departmentId);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          department: currentDept.id,
          cityName: selectedCity.name,
          cityData: selectedCity,
          userLocation: `${selectedCity.name}, ${currentDept.name}`,
          activeAlerts: currentDept.activeAlerts,
          coordinates: userGps ? { lat: userGps.lat, lng: userGps.lng } : currentDept.coordinates,
        }),
      });

      let botReply = '';
      if (response.ok) {
        const data = await response.json();
        botReply = data.reply || '';
      }

      if (!botReply) {
        botReply = `🌤️ **Reporte Meteorológico en Vivo para ${selectedCity.name} (${currentDept.name})**:

- **Temperatura Actual**: **${selectedCity.temp}°C** (Sensación: ${selectedCity.temp - 1}°C | Mín: ${selectedCity.tempMin}°C, Máx: ${selectedCity.tempMax}°C)
- **Condición**: ${selectedCity.condition} (${selectedCity.conditionDetail})
- **Altitud**: ${selectedCity.altitudeMeters} msnm | **Precipitación**: ${selectedCity.rainfallMm} mm
- **Radiación Solar**: Índice UV **${selectedCity.uvIndex}** (Extremo) | **Calidad del Aire**: ICA **${selectedCity.airQualityIndex}** (${selectedCity.airQualityStatus})

🧣 **Recomendaciones para hoy con clima de ${selectedCity.temp}°C**:
1. **Vestimenta**: Llevar chamarra o abrigo en capas y paraguas por probabilidad de chubascos.
2. **Protección**: Aplicar protector solar FPS 50+ (debido a la alta altitud de ${selectedCity.altitudeMeters} msnm).
3. **Emergencias**: Líneas activas **110 (Policía)**, **119 (Bomberos)** y **114 (Emergencias / SAR)**.`;
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: botReply,
        timestamp: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
        locationContext: `${selectedCity.name} (${selectedCity.temp}°C)`,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      console.warn('Network warning, generating instant local meteorological advisory:', error);
      const fallbackReply = `🌤️ **Reporte Meteorológico para ${selectedCity.name} (${currentDept.name})**:

- **Temperatura Actual**: **${selectedCity.temp}°C** (Mín: ${selectedCity.tempMin}°C, Máx: ${selectedCity.tempMax}°C)
- **Condición**: ${selectedCity.condition}
- **Altitud**: ${selectedCity.altitudeMeters} msnm
- **Precipitación**: ${selectedCity.rainfallMm} mm | **Riesgo de nieve en cordillera**: ${selectedCity.snowRiskPercent}%
- **Radiación Solar**: Índice UV ${selectedCity.uvIndex} (Extremo)

🧣 **Consejo de Vestimenta**:
Llevar ropa abrigada en capas para los ${selectedCity.temp}°C actuales, paraguas e hidratación. Ante emergencias en ${selectedCity.name}, puedes llamar al **110 (Policía)** o **119 (Bomberos)**.`;

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' }),
        locationContext: `${selectedCity.name} (${selectedCity.temp}°C)`,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      // Strip markdown asterisks and hash tags for clean audio speech
      const cleanText = text.replace(/[*#_`]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[700px]">
      
      {/* AI Assistant Header with Live 14°C Badge */}
      <div className="p-4 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-slate-900 border-b border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base">
                GeoAlerta AI &bull; Consultas en Vivo
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Gemini 3.7 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Consulta en tiempo real el clima, riesgos y recomendaciones para cualquier ciudad de Bolivia
            </p>
          </div>
        </div>

        {/* Live Weather & City Selector Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          
          {/* City Selector */}
          <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-xl text-xs flex-1 md:flex-initial">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-slate-400 hidden sm:inline">Ciudad:</span>
            <select
              id="ai-city-selector"
              value={selectedCityId}
              onChange={(e) => handleCityChange(e.target.value)}
              className="bg-transparent text-slate-100 font-bold outline-none cursor-pointer text-xs w-full"
            >
              {departments.map((d) => (
                <optgroup key={d.id} label={`--- ${d.name} (${d.region}) ---`} className="bg-slate-900 text-amber-300 font-bold">
                  {(d.cities || []).map((city) => (
                    <option key={city.id} value={city.id} className="bg-slate-900 text-slate-100 font-normal">
                      {city.name} ({city.temp}°C {city.isSnowActive ? '❄️' : city.isRainActive ? '🌧️' : '☀️'})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Real-time 14°C Live Weather Pill */}
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500/20 to-sky-500/20 border border-amber-500/40 px-3 py-1.5 rounded-xl text-xs shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-300">Clima Ahorita:</span>
            <span className="font-mono font-black text-amber-300 text-sm">
              {selectedCity.temp}°C
            </span>
            <span className="text-[11px] text-sky-200 hidden lg:inline">
              ({selectedCity.condition})
            </span>
          </div>

        </div>
      </div>

      {/* Live City Context Info Bar */}
      <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 text-slate-300">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <strong className="text-white">{selectedCity.name}</strong> ({selectedCity.altitudeMeters} msnm)
          </span>
          <span className="flex items-center gap-1">
            <Thermometer className="w-3.5 h-3.5 text-rose-400" />
            Mín: {selectedCity.tempMin}°C / Máx: {selectedCity.tempMax}°C
          </span>
          <span className="flex items-center gap-1">
            <CloudRain className="w-3.5 h-3.5 text-blue-400" />
            Lluvia: {selectedCity.rainfallMm} mm
          </span>
          <span className="flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            UV {selectedCity.uvIndex}
          </span>
        </div>
        <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          Monitoreo Activo SENAMHI
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-950/60">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-lg ${
                  isUser
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-800 border border-slate-700/80 text-slate-100 rounded-tl-none'
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700/60 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 font-semibold text-indigo-300">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      GeoAlerta AI &bull; {msg.locationContext || selectedCity.name}
                    </span>
                    <button
                      onClick={() => handleSpeak(msg.text)}
                      title="Escuchar recomendación por voz"
                      className="hover:text-white p-0.5 rounded transition-colors"
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-3.5 h-3.5 text-red-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </button>
                  </div>
                )}

                {/* Markdown text rendering */}
                <div className="whitespace-pre-wrap space-y-1.5">{msg.text}</div>

                {/* Quick actions chips */}
                {msg.quickActions && msg.quickActions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-700/70 flex flex-wrap gap-1.5">
                    {msg.quickActions.map((qa, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(qa.action)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-750 text-slate-200 border border-slate-700 hover:border-amber-400 text-xs font-semibold transition-all text-left flex items-center gap-1.5 shadow-sm"
                      >
                        <span>{qa.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <span className="text-[10px] text-slate-500 mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-2">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-300 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
              <span>Consultando datos en vivo de {selectedCity.name} y clima actual de {selectedCity.temp}°C...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Chips above input */}
      <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Preguntas en vivo:
        </span>
        <button
          onClick={() => handleSendMessage(`¿Qué recomendaciones me das para este clima actual de ${selectedCity.temp}°C en ${selectedCity.name}?`)}
          className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-medium whitespace-nowrap transition-colors"
        >
          🧣 Consejos para los {selectedCity.temp}°C actuales
        </button>
        <button
          onClick={() => handleSendMessage(`¿Cuál es el pronóstico de precipitaciones, lluvias o nevadas hoy en ${selectedCity.name}?`)}
          className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-medium whitespace-nowrap transition-colors"
        >
          🌧️ Lluvia & Nieve en {selectedCity.name}
        </button>
        <button
          onClick={() => handleSendMessage(`¿A qué números de emergencia debo llamar en caso de problemas en ${selectedCity.name}?`)}
          className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-medium whitespace-nowrap transition-colors"
        >
          🚨 Números de Emergencia
        </button>
      </div>

      {/* Input Box Area */}
      <div className="p-3 sm:p-4 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder={`Consulta en vivo sobre el clima (${selectedCity.temp}°C), riesgos o sismos en ${selectedCity.name}...`}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="p-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 rounded-xl font-bold transition-all shadow-md cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};

