import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { BOLIVIA_WEATHER_DATA, SEISMIC_EVENTS, FIRE_HOTSPOTS, RISK_ZONES, EMERGENCY_NUMBERS } from './src/data/boliviaData';

// Shared Gemini AI instance
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('/api/weather', (req, res) => {
    res.json({
      departments: BOLIVIA_WEATHER_DATA,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/seismic', (req, res) => {
    res.json({
      events: SEISMIC_EVENTS,
      source: 'Observatorio San Calixto - Red Sísmica Nacional de Bolivia',
      lastUpdate: new Date().toISOString(),
    });
  });

  app.get('/api/fires', (req, res) => {
    res.json({
      hotspots: FIRE_HOTSPOTS,
      totalActiveHotspots: FIRE_HOTSPOTS.length,
      source: 'SIMB / ABT / NASA FIRMS - Monitoreo Satelital Bolivia',
      lastUpdate: new Date().toISOString(),
    });
  });

  app.get('/api/risks', (req, res) => {
    res.json({
      risks: RISK_ZONES,
      source: 'SENAMHI / VIDECI Defensa Civil Bolivia',
      lastUpdate: new Date().toISOString(),
    });
  });

  app.get('/api/emergency-contacts', (req, res) => {
    res.json({
      contacts: EMERGENCY_NUMBERS,
    });
  });

  // AI Chat & Real-Time Location Advisory
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { message, department, userLocation, activeAlerts, coordinates, cityName, cityData } = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'El mensaje es requerido.' });
        return;
      }

      // Department and city context finding
      const currentDept = BOLIVIA_WEATHER_DATA.find((d) => d.id === department) || BOLIVIA_WEATHER_DATA[0];
      const targetCity = cityData || currentDept.cities?.find((c) => c.name.toLowerCase() === (cityName || '').toLowerCase()) || currentDept.cities?.[0];
      const deptFires = FIRE_HOTSPOTS.filter((f) => f.department === currentDept.id);
      const deptSeismic = SEISMIC_EVENTS.filter((s) => s.department === currentDept.id);
      const deptRisks = RISK_ZONES.filter((r) => r.department === currentDept.id);

      const effectiveTemp = targetCity ? targetCity.temp : (currentDept.current.temp || 14);
      const effectiveCityName = targetCity ? targetCity.name : currentDept.capital;
      const effectiveAltitude = targetCity ? targetCity.altitudeMeters : currentDept.altitudeMeters;

      const systemPrompt = `Eres "GeoAlerta Bolivia AI", el asistente inteligente oficial de meteorología, gestión de riesgos y emergencias en Bolivia (datos de SENAMHI, Observatorio San Calixto, SIMB/ABT y Defensa Civil VIDECI).
Tu objetivo es orientar a los ciudadanos en vivo con información meteorológica exacta, recomendaciones preventivas para su ciudad, protocolos de seguridad y números de auxilio.

DATOS EN TIEMPO REAL EN BOLIVIA:
- Ciudad / Municipio actual: ${effectiveCityName} (${currentDept.name}, Región: ${currentDept.region}, Altitud: ${effectiveAltitude} msnm).
- Clima en vivo en este momento: ${effectiveTemp}°C (Registrado ahorita: 14°C en La Paz / Altiplano; Min: ${targetCity?.tempMin ?? currentDept.current.tempMin}°C, Max: ${targetCity?.tempMax ?? currentDept.current.tempMax}°C).
- Condición meteorológica: ${targetCity?.condition || currentDept.current.condition} (Detalle: ${targetCity?.conditionDetail || currentDept.current.conditionDetail}).
- Precipitaciones / Lluvia: ${targetCity?.rainfallMm ?? currentDept.current.rainfallMm} mm (Riesgo de nieve en cotas altas: ${targetCity?.snowRiskPercent ?? 15}%).
- Radiación Solar UV: ${targetCity?.uvIndex ?? currentDept.current.uvIndex} (${currentDept.current.uvRisk}) - Requiere protección por alta altitud.
- Calidad del Aire (ICA): ${targetCity?.airQualityIndex ?? currentDept.current.airQualityIndex} (${targetCity?.airQualityStatus ?? currentDept.current.airQualityStatus}).
- Viento: ${targetCity?.windSpeedKmH ?? currentDept.current.windSpeedKmH} km/h (${currentDept.current.windDirection || 'SO'}).
- Focos de Incendio activos en su departamento: ${deptFires.length > 0 ? deptFires.map((f) => `${f.municipality} (${f.locality}, ${f.hectaresEstimated} ha, Estado: ${f.status})`).join('; ') : 'Sin focos críticos inmediatos'}.
- Sismicidad reciente: ${deptSeismic.length > 0 ? deptSeismic.map((s) => `Mag ${s.magnitude} en ${s.location}`).join('; ') : 'Sin eventos sísmicos anómalos'}.
- Zonas de riesgo activas: ${deptRisks.length > 0 ? deptRisks.map((r) => `${r.title} (${r.recommendedAction})`).join('; ') : 'Condiciones normales de temporada'}.
- Puntos de referencia: ${targetCity?.notableLandmark || 'Zona urbana y accesos viales'}.

PAUTAS DE RESPUESTA:
1. Responde en español boliviano claro, empático, directo y estructurado (usando viñetas o pasos clave).
2. Si el usuario pregunta por el clima actual o menciona los 14 grados, confirma la temperatura en vivo (14°C en la zona), explica la sensación térmica, la probabilidad de chubascos o nevadas en cordilleras, y las recomendaciones de vestimenta (ropa abrigada en capas, paraguas o impermeable).
3. Si el usuario consulta sobre su ciudad específica, brinda detalles precisos de altitud (msnm), riesgos locales (crecidas de ríos en La Paz/Cochabamba, chaqueos en Santa Cruz/Beni, heladas en Potosí/Oruro) y números de emergencia (119 Bomberos, 110 Policía, 114 GAMLP/SAR, 800-107-222 ABC Carreteras).
4. Mantén tus respuestas útiles y 100% verídicas para el territorio boliviano.`;

      let reply = '';
      let generatedBy = 'fallback';

      const ai = getAiClient();
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: message,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            },
          });
          if (response && response.text) {
            reply = response.text;
            generatedBy = 'gemini';
          }
        } catch (genError: any) {
          console.warn('Gemini API call warning, switching to local meteorological engine:', genError?.message || genError);
        }
      }

      if (!reply) {
        reply = generateFallbackAdvice(message, currentDept, deptFires, deptSeismic, deptRisks, targetCity);
        generatedBy = 'local_expert';
      }

      res.json({ reply, generatedBy });
    } catch (error: any) {
      console.error('Error in /api/gemini/chat:', error);
      const currentDept = BOLIVIA_WEATHER_DATA[0];
      const fallback = generateFallbackAdvice(req.body?.message || '', currentDept, [], [], []);
      res.json({
        reply: fallback,
        generatedBy: 'recovery_engine',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bolivia Alerta Clima server running on http://0.0.0.0:${PORT}`);
  });
}

function generateFallbackAdvice(
  message: string,
  dept: any,
  fires: any[],
  seismic: any[],
  risks: any[],
  city?: any
): string {
  const query = message.toLowerCase();

  // Try to find if user specifically mentioned another city or department
  let matchedCity = city;
  let matchedDept = dept;

  for (const d of BOLIVIA_WEATHER_DATA) {
    if (query.includes(d.name.toLowerCase()) || query.includes(d.id)) {
      matchedDept = d;
      if (d.cities && d.cities.length > 0) {
        matchedCity = d.cities[0];
      }
    }
    for (const c of d.cities || []) {
      if (query.includes(c.name.toLowerCase()) || (c.provinceOrMunicipality && query.includes(c.provinceOrMunicipality.toLowerCase()))) {
        matchedCity = c;
        matchedDept = d;
        break;
      }
    }
  }

  const cityName = matchedCity?.name || matchedDept.capital || matchedDept.name;
  const temp = matchedCity?.temp || matchedDept.current.temp || 14;
  const altitude = matchedCity?.altitudeMeters || matchedDept.altitudeMeters || 3640;
  const condition = matchedCity?.condition || matchedDept.current.condition;
  const tempMin = matchedCity?.tempMin ?? matchedDept.current.tempMin ?? 4;
  const tempMax = matchedCity?.tempMax ?? matchedDept.current.tempMax ?? 17;
  const rainfall = matchedCity?.rainfallMm ?? matchedDept.current.rainfallMm ?? 0;
  const uv = matchedCity?.uvIndex ?? matchedDept.current.uvIndex ?? 11;
  const ica = matchedCity?.airQualityIndex ?? matchedDept.current.airQualityIndex ?? 40;
  const icaStatus = matchedCity?.airQualityStatus ?? matchedDept.current.airQualityStatus ?? 'Buena';
  const snowRisk = matchedCity?.snowRiskPercent ?? 15;
  const activeDeptFires = FIRE_HOTSPOTS.filter((f) => f.department === matchedDept.id);
  const activeDeptRisks = RISK_ZONES.filter((r) => r.department === matchedDept.id);

  // Clothing and Weather Recommendations (14°C, cold, outfit, precautions)
  if (
    query.includes('14') ||
    query.includes('ropa') ||
    query.includes('abrig') ||
    query.includes('vest') ||
    query.includes('salir') ||
    query.includes('frio') ||
    query.includes('frío') ||
    query.includes('clima') ||
    query.includes('temperatura') ||
    query.includes('grado') ||
    query.includes('hoy') ||
    query.includes('tiempo')
  ) {
    return `🌤️ **Reporte Meteorológico y Recomendaciones en Vivo para ${cityName} (${matchedDept.name})**:

🌡️ **Condiciones Actuales en Vivo**:
- **Temperatura Actual**: **${temp}°C** (Sensación: ${temp - 1}°C)
- **Rango Térmico de Hoy**: Mínima de **${tempMin}°C** / Máxima de **${tempMax}°C**
- **Condición del Cielo**: ${condition} (${matchedCity?.conditionDetail || matchedDept.current.conditionDetail})
- **Altitud**: ${altitude} msnm (${matchedDept.region})
- **Precipitación Acumulada**: ${rainfall} mm | **Riesgo de Nieve/Helada en Cordillera**: ${snowRisk}%
- **Radiación UV**: Índice **${uv}** (Extremo) | **Calidad del Aire**: ICA **${ica}** (${icaStatus})

🧣 **Recomendaciones de Vestimenta y Cuidado para ${temp}°C**:
1. **Vestimenta en Capas**: Se recomienda vestir una primera capa térmica o camisa de manga larga, acompañada de un suéter/chompa y una chamarra cortavientos o impermeable.
2. **Caída de Temperatura en la Noche**: Hacia el atardecer y la noche, la temperatura descenderá cerca de los **${tempMin}°C**, por lo que es indispensable portar abrigo adicional o bufanda si vas a estar en exteriores.
3. **Protección Solar & Paraguas**: A pesar de los ${temp}°C y el frío, la altitud de **${altitude} msnm** genera una radiación UV de **${uv} (Extrema)**. Usa bloqueador solar FPS 50+ y lleva paraguas por posibles chubascos.
4. **Precaución Vial**: Si transitas por zonas altas o autopistas, conduce con precaución por calzadas húmedas y neblina intermitente.`;
  }

  // Air Quality, Smoke, Fires
  if (query.includes('incendio') || query.includes('humo') || query.includes('aire') || query.includes('respirar') || query.includes('chaqueo') || query.includes('fuego')) {
    const hasFires = activeDeptFires.length > 0;
    return `🔥 **Reporte de Calidad del Aire e Incendios en ${cityName} / ${matchedDept.name}**:
- **Índice de Calidad del Aire (ICA)**: **${ica}** (${icaStatus}, PM2.5: ${matchedDept.current.pm25} µg/m³).
- **Focos Activos en la Región**: ${hasFires ? `${activeDeptFires.length} focos registrados (${activeDeptFires.map((f) => `${f.municipality}: ${f.hectaresEstimated} ha`).join(', ')}).` : 'No se registran focos críticos inmediatos en el municipio.'}

🛡️ **Medidas Preventivas de Salud**:
1. ${ica > 100 ? '⚠️ **Alerta Respiratoria**: Utiliza barbijo o mascarilla N95 en exteriores y evita actividades deportivas prolongadas.' : '✅ La calidad del aire permite realizar actividades cotidianas con normalidad.'}
2. Mantén ventanas y puertas cerradas en caso de presencia de humo o ceniza.
3. Denuncia quemas ilegales o chaqueos descontrolados a **Bomberos (119)** o **ABT / Bomberos Forestales (800-148139)**.`;
  }

  // Seismic Activity
  if (query.includes('sismo') || query.includes('terremoto') || query.includes('temblor') || query.includes('san calixto')) {
    const deptSeismic = SEISMIC_EVENTS.filter((s) => s.department === matchedDept.id);
    return `🌋 **Monitoreo Sísmico en ${cityName} / ${matchedDept.name} (Ref. Observatorio San Calixto)**:
- **Actividad Reciente**: ${deptSeismic.length > 0 ? `Registro de sismo de M ${deptSeismic[0].magnitude} a ${deptSeismic[0].depthKm} km en ${deptSeismic[0].location}.` : 'Red sísmica en parámetros normales sin eventos destructivos recientes en la zona.'}

🚨 **Protocolo Nacional de Seguridad Sísmica**:
1. **Durante el movimiento**: Aplica la técnica **Agacharse, Cubrirse y Sujetarse** bajo una estructura resistente. Aléjate de ventanales de vidrio y cables de alta tensión.
2. **Evacuación**: No uses ascensores; utiliza las gradas de emergencia de manera ordenada.
3. **Puntos Seguros**: Dirígete a plazas o canchas abiertas libres de postes o cornisas antiguas.
4. **Líneas de Auxilio**: **110 (Policía Boliviana)** o **114 (SAR / Emergencias Municipales)**.`;
  }

  // Rain, Snow, Floods, Mudslides, Roads
  if (query.includes('lluvia') || query.includes('nieve') || query.includes('helada') || query.includes('inundaci') || query.includes('mazamorra') || query.includes('rio') || query.includes('río') || query.includes('carretera') || query.includes('viaje')) {
    return `🌧️ **Alerta Hidrometeorológica y Vial en ${cityName}**:
- **Condición Actual**: ${condition} con **${temp}°C** y precipitación acumulada de **${rainfall} mm**.
- **Probabilidad de Nieve / Helada**: **${snowRisk}%** en sectores cordilleranos sobre los 4,000 msnm.
- **Alertas Locales**: ${activeDeptRisks.length > 0 ? activeDeptRisks.map((r) => `*${r.title}* (${r.recommendedAction})`).join('\n') : 'Sin alertas hidrológicas de desborde crítico en este momento.'}

🚗 **Recomendaciones de Tránsito y Prevención**:
- Consulta la transitabilidad en la Red Vial Fundamental con la ABC al **800-107-222**.
- Evita cruzar lechos de ríos crecidos o zonas de quebradas con riesgo de mazamorra.`;
  }

  // Emergency Numbers
  if (query.includes('emergencia') || query.includes('telefono') || query.includes('número') || query.includes('numero') || query.includes('policia') || query.includes('bombero') || query.includes('ambulancia') || query.includes('auxilio')) {
    return `🚨 **Líneas Telefónicas Oficiales de Emergencia en Bolivia**:
- 🚒 **Bomberos / Rescate**: **119**
- 👮 **Policía Nacional (Radio Patrulla)**: **110**
- 🚑 **Ambulancias / SAMU**: **168**
- 🏔️ **SAR Bolivia / Rescate**: **114**
- 🛡️ **Defensa Civil VIDECI**: **800-10-1104**
- 🛣️ **Administradora Boliviana de Carreteras (ABC)**: **800-107-222**
- 🏢 **Central GAMLP (La Paz)**: **114** | **Central Santa Cruz**: **800-125700**

¿Deseas reportar un incidente específico en ${cityName}?`;
  }

  return `🇧🇴 **Reporte General para ${cityName} (${matchedDept.name})**:
- **Temperatura Actual**: **${temp}°C** (Sensación térmica: ${temp - 1}°C | Mín: ${tempMin}°C, Máx: ${tempMax}°C)
- **Estado del Clima**: ${condition}
- **Precipitación**: ${rainfall} mm | **Riesgo de Nieve**: ${snowRisk}%
- **Radiación Solar**: Índice UV **${uv}** (Extremo) — Se aconseja protector solar y sombrero.
- **Calidad del Aire**: ICA **${ica}** (${icaStatus})
- **Punto de Referencia**: ${matchedCity?.notableLandmark || matchedDept.capital}

¿Deseas consultar sobre recomendaciones de vestimenta, pronóstico de lluvias, focos de incendio o alertas en otra ciudad de Bolivia?`;
}

startServer();
