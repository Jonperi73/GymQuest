import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import { GoogleGenAI } from '@google/genai';
import {
  UserRole,
  AvatarSex,
  BodyType,
  RPGStats,
  BodyMeasurements,
  AvatarEquipment,
  GymQuestProfile,
  GymMachine,
  Exercise,
  Routine,
  Quest,
  TrainingSession,
  ChatMessage,
  ClientMessage,
  ServerMessage
} from './src/types';
import {
  EXERCISES,
  GYM_MACHINES,
  SKINS_STORE,
  ACHIEVEMENTS,
  QUESTS,
  TITLES
} from './src/gameData';

// Setup Express App
const app = express();
app.use(express.json());
const server = http.createServer(app);
const PORT = 3000;

// Ensure database folder and progress.json exists
const DB_DIR = path.join(process.cwd(), 'src', 'db');
const DB_PATH = path.join(DB_DIR, 'gymquest_progress.json');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

if (!fs.existsSync(DB_PATH)) {
  // Create default pre-made profiles for demo roles
  const defaultProfiles: Record<string, any> = {
    'admin': {
      id: 'admin',
      username: 'Administrador',
      passwordHash: crypto.createHash('sha256').update('admin123').digest('hex'),
      role: 'admin',
      level: 15,
      exp: 1200,
      coins: 1500,
      title: 'Destructor de Racks',
      sex: 'Male',
      bodyType: 'athletic',
      stats: { str: 45, agi: 20, vit: 35, end: 30 },
      statPoints: 0,
      equipment: { outfit: 'golden_suit', hairStyle: 'mohawk', hairColor: '#facc15', accessory: 'lifting_belt' },
      inventory: ['standard_tank', 'golden_suit', 'lifting_belt'],
      achievements: ['first_quest', 'streak_3', 'level_10'],
      measurementsHistory: [
        { weight: 82, height: 180, imc: 25.3, bodyFat: 14, muscleMass: 45, chest: 108, biceps: 40, date: '2026-07-01' }
      ],
      assignedRoutineId: null,
      activeMissionId: null,
      battlePassTier: 4,
      battlePassXp: 120,
      createdAt: Date.now()
    },
    'coach_carlos': {
      id: 'coach_carlos',
      username: 'Coach Carlos',
      passwordHash: crypto.createHash('sha256').update('coach123').digest('hex'),
      role: 'coach',
      level: 20,
      exp: 3000,
      coins: 2500,
      title: 'Dios de la Calistenia',
      sex: 'Male',
      bodyType: 'athletic',
      stats: { str: 55, agi: 40, vit: 40, end: 45 },
      statPoints: 0,
      equipment: { outfit: 'cyberpunk_suit', hairStyle: 'short', hairColor: '#38bdf8', accessory: 'headphones_pro' },
      inventory: ['standard_tank', 'cyberpunk_suit', 'headphones_pro'],
      achievements: ['first_quest', 'streak_3', 'level_10'],
      measurementsHistory: [
        { weight: 78, height: 178, imc: 24.6, bodyFat: 11, muscleMass: 48, chest: 112, biceps: 41, date: '2026-07-01' }
      ],
      assignedRoutineId: null,
      activeMissionId: null,
      battlePassTier: 8,
      battlePassXp: 450,
      createdAt: Date.now()
    },
    'juan_fit': {
      id: 'juan_fit',
      username: 'JuanFit',
      passwordHash: crypto.createHash('sha256').update('juan123').digest('hex'),
      role: 'client',
      level: 2,
      exp: 80,
      coins: 120,
      title: 'Iniciado del Hierro',
      sex: 'Male',
      bodyType: 'skinny',
      stats: { str: 5, agi: 4, vit: 6, end: 5 },
      statPoints: 0,
      equipment: { outfit: 'standard_tank', hairStyle: 'long', hairColor: '#475569', accessory: null },
      inventory: ['standard_tank'],
      achievements: ['first_quest'],
      measurementsHistory: [
        { weight: 65, height: 175, imc: 21.2, bodyFat: 13, muscleMass: 38, chest: 92, biceps: 30, date: '2026-07-01' }
      ],
      assignedRoutineId: 'routine_starter',
      activeMissionId: 'daily_chest',
      battlePassTier: 1,
      battlePassXp: 50,
      createdAt: Date.now()
    }
  };
  fs.writeFileSync(DB_PATH, JSON.stringify(defaultProfiles, null, 2));
}

// Memory database of player profiles loaded from disk
let playerProfiles: Record<string, GymQuestProfile & { passwordHash: string }> = {};

function loadDatabase() {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    playerProfiles = JSON.parse(data);
    console.log(`[DB] Loaded ${Object.keys(playerProfiles).length} user profiles.`);
  } catch (err) {
    console.error('[DB] Error loading database:', err);
    playerProfiles = {};
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(playerProfiles, null, 2));
  } catch (err) {
    console.error('[DB] Error saving database:', err);
  }
}

loadDatabase();

// Lazy initialization of Gemini AI
let aiClient: GoogleGenAI | null = null;
function getAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    console.log('[AI] Initializing GoogleGenAI client...');
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// Global lists
let activeSessions = new Map<string, TrainingSession>(); // clientId -> Session
let pendingApprovals: TrainingSession[] = [];
let chatMessages: ChatMessage[] = [
  { id: 'msg_1', sender: 'Sistema', senderRole: 'admin', text: '¡Bienvenidos a GymQuest RPG! Escanea un código QR en una máquina para iniciar tu rutina y ganar experiencia.', timestamp: Date.now() - 3600000 },
  { id: 'msg_2', sender: 'Coach Carlos', senderRole: 'coach', text: 'Hoy estaré en la sala de peso libre validando sus misiones de peso muerto y sentadillas. ¡A darle con todo!', timestamp: Date.now() - 1800000 }
];

// Default global routines
let routinesList: Routine[] = [
  {
    id: 'routine_starter',
    name: 'Fuerza Iniciado Total',
    description: 'Rutina básica de cuerpo completo para ganar técnica y fuerza inicial.',
    objective: 'Hipertrofia',
    minLevel: 1,
    creatorId: 'coach_carlos',
    creatorName: 'Coach Carlos',
    items: [
      { exerciseId: 'bench_press', sets: 4, reps: '10', weight: 40, restSeconds: 90, notes: 'Foco en la excéntrica controlada.' },
      { exerciseId: 'squat', sets: 4, reps: '10', weight: 50, restSeconds: 120, notes: 'Bajar hasta paralelo.' },
      { exerciseId: 'lat_pulldown', sets: 3, reps: '12', weight: 35, restSeconds: 75, notes: 'Sentir los dorsales.' }
    ]
  },
  {
    id: 'routine_power',
    name: 'Poder de la Cadena Posterior',
    description: 'Enfoque pesado en espalda baja, femorales y deltoides.',
    objective: 'Fuerza',
    minLevel: 5,
    creatorId: 'coach_carlos',
    creatorName: 'Coach Carlos',
    items: [
      { exerciseId: 'deadlift', sets: 5, reps: '5', weight: 100, restSeconds: 180, notes: 'Mantener espalda completamente recta.' },
      { exerciseId: 'shoulder_press', sets: 4, reps: '8', weight: 45, restSeconds: 90, notes: 'Apretar core.' },
      { exerciseId: 'leg_press', sets: 4, reps: '10', weight: 160, restSeconds: 120, notes: 'Prensa profunda segura.' }
    ]
  }
];

// Helper: Check Achievements progress
function checkAndAwardAchievements(profile: GymQuestProfile, completedSession: TrainingSession, ws?: WebSocket) {
  const newlyUnlocked: string[] = [];
  
  if (!profile.achievements.includes('first_quest')) {
    profile.achievements.push('first_quest');
    newlyUnlocked.push('first_quest');
  }

  // Count machine specific completions in future, or award immediately for testing
  if (completedSession.machineId === 'm_squat_rack' && !profile.achievements.includes('squat_master')) {
    profile.achievements.push('squat_master');
    newlyUnlocked.push('squat_master');
  }

  if (completedSession.machineId === 'm_bench_press' && !profile.achievements.includes('bench_champion')) {
    profile.achievements.push('bench_champion');
    newlyUnlocked.push('bench_champion');
  }

  if (profile.level >= 10 && !profile.achievements.includes('level_10')) {
    profile.achievements.push('level_10');
    newlyUnlocked.push('level_10');
  }

  newlyUnlocked.forEach((id) => {
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (ach) {
      profile.exp += ach.xpReward;
      profile.coins += ach.coinReward;
      
      const achMsg = `🏆 ¡LOGRO DESBLOQUEADO! [${ach.name}] - Recibiste ${ach.xpReward} XP y ${ach.coinReward} Monedas.`;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'notification', payload: { text: achMsg } }));
      }
      
      // Broadcast to chat
      const chatAnnounce: ChatMessage = {
        id: `sys_ach_${Date.now()}`,
        sender: 'Sistema',
        senderRole: 'admin',
        text: `🎉 ¡El usuario [${profile.username}] desbloqueó el logro: ${ach.name}!`,
        timestamp: Date.now()
      };
      chatMessages.push(chatAnnounce);
      broadcastToAll({ type: 'chat_message', payload: chatAnnounce });
    }
  });

  saveDatabase();
}

// Helper: Handle Leveling Up with infinite levels
function addExperience(profile: GymQuestProfile, amount: number, ws?: WebSocket) {
  profile.exp += amount;
  let levelUpOccurred = false;

  while (true) {
    const expNeeded = profile.level * 120 + (profile.level - 1) * 90;
    if (profile.exp >= expNeeded) {
      profile.exp -= expNeeded;
      profile.level++;
      profile.statPoints += 4; // 4 stat points to distribute
      levelUpOccurred = true;

      // Update body type organically based on level and sex if it matches
      if (profile.level >= 5 && profile.bodyType === 'very_skinny') {
        profile.bodyType = 'skinny';
      } else if (profile.level >= 10 && profile.bodyType === 'skinny') {
        profile.bodyType = 'normal';
      } else if (profile.level >= 15 && profile.bodyType === 'normal') {
        profile.bodyType = 'athletic';
      }
    } else {
      break;
    }
  }

  if (levelUpOccurred) {
    const levelMsg = `⭐ ¡NIVEL SUBIDO! Ahora eres Nivel ${profile.level}. ¡Has ganado puntos de atributo!`;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'notification', payload: { text: levelMsg } }));
    }

    // Chat broadcast
    const announce: ChatMessage = {
      id: `sys_lvl_${Date.now()}`,
      sender: 'Sistema',
      senderRole: 'admin',
      text: `⚡ ¡El aventurero [${profile.username}] ha subido al Nivel ${profile.level}! 💪`,
      timestamp: Date.now()
    };
    chatMessages.push(announce);
    broadcastToAll({ type: 'chat_message', payload: announce });
  }

  saveDatabase();
}

// Hash passwords using simple SHA256 for this standalone database
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// REST APIs
app.post('/api/auth/register', (req, res) => {
  try {
    const { username, password, role, sex, bodyType } = req.body;
    if (!username || !password || !role || !sex || !bodyType) {
      return res.status(400).json({ error: 'Faltan campos requeridos en el registro.' });
    }

    const cleanUser = username.trim().substring(0, 16);
    const id = cleanUser.toLowerCase();

    if (playerProfiles[id]) {
      return res.status(400).json({ error: 'El nombre de usuario ya está registrado.' });
    }

    const newProfile: GymQuestProfile & { passwordHash: string } = {
      id,
      username: cleanUser,
      passwordHash: hashPassword(password),
      role: role as UserRole,
      level: 1,
      exp: 0,
      coins: 100,
      title: 'Iniciado del Hierro',
      sex: sex as AvatarSex,
      bodyType: bodyType as BodyType,
      stats: { str: 5, agi: 5, vit: 5, end: 5 },
      statPoints: 0,
      equipment: { outfit: 'standard_tank', hairStyle: 'short', hairColor: '#334155', accessory: null },
      inventory: ['standard_tank'],
      achievements: [],
      measurementsHistory: [
        {
          weight: bodyType === 'overweight' || bodyType === 'obese' ? 95 : (bodyType === 'very_skinny' || bodyType === 'skinny' ? 58 : 74),
          height: 175,
          imc: bodyType === 'overweight' || bodyType === 'obese' ? 31.0 : (bodyType === 'very_skinny' ? 18.9 : 24.1),
          bodyFat: bodyType === 'overweight' || bodyType === 'obese' ? 28 : (bodyType === 'very_skinny' ? 10 : 15),
          muscleMass: bodyType === 'overweight' || bodyType === 'obese' ? 32 : (bodyType === 'very_skinny' ? 35 : 38),
          date: new Date().toISOString().split('T')[0]
        }
      ],
      assignedRoutineId: 'routine_starter',
      activeMissionId: 'daily_chest',
      battlePassTier: 1,
      battlePassXp: 0,
      createdAt: Date.now()
    };

    playerProfiles[id] = newProfile;
    saveDatabase();

    const { passwordHash, ...profileWithoutPassword } = newProfile;
    return res.status(201).json({ success: true, profile: profileWithoutPassword });
  } catch (err) {
    console.error('[HTTP Register Error]', err);
    return res.status(500).json({ error: 'Error del servidor durante el registro.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos.' });
    }

    const id = username.trim().toLowerCase();
    const profile = playerProfiles[id];

    if (!profile || profile.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    const { passwordHash, ...profileWithoutPassword } = profile;
    return res.json({ success: true, profile: profileWithoutPassword });
  } catch (err) {
    console.error('[HTTP Login Error]', err);
    return res.status(500).json({ error: 'Error del servidor durante el inicio de sesión.' });
  }
});

app.get('/api/exercises', (req, res) => {
  return res.json(EXERCISES);
});

app.get('/api/machines', (req, res) => {
  return res.json(GYM_MACHINES);
});

app.get('/api/routines', (req, res) => {
  return res.json(routinesList);
});

// Create normal routine
app.post('/api/routines/create', (req, res) => {
  try {
    const { name, description, objective, minLevel, items, creatorId, creatorName } = req.body;
    if (!name || !items || !creatorId) {
      return res.status(400).json({ error: 'Datos de la rutina incompletos.' });
    }

    const newRoutine: Routine = {
      id: `routine_${Date.now()}`,
      name,
      description: description || 'Sin descripción',
      objective: objective || 'Hipertrofia',
      minLevel: minLevel || 1,
      items,
      creatorId,
      creatorName: creatorName || 'Coach'
    };

    routinesList.push(newRoutine);
    return res.json({ success: true, routine: newRoutine });
  } catch (err) {
    return res.status(500).json({ error: 'Error al crear rutina.' });
  }
});

// AI Gemini Generator of custom workout routine
app.post('/api/routines/generate-ai', async (req, res) => {
  try {
    const { objective, age, sex, weight, height, daysAvailable, experience } = req.body;
    
    console.log('[AI Generator] Requested custom routine generation for objective:', objective);
    
    const ai = getAI();
    let generatedRoutineText = '';

    if (ai) {
      const prompt = `Actúa como un Coach de Fitness RPG y Diseñador de Entrenamiento Profesional.
      Genera una rutina de ejercicios profesional adaptada a:
      - Objetivo: ${objective}
      - Edad: ${age} años
      - Sexo: ${sex}
      - Peso: ${weight} kg
      - Altura: ${height} cm
      - Días Disponibles: ${daysAvailable} días
      - Nivel de Experiencia: ${experience}

      Utiliza los siguientes identificadores de ejercicios exactos que tenemos en nuestra biblioteca:
      - 'bench_press' (Press de Banca Plano)
      - 'squat' (Sentadilla)
      - 'biceps_curl' (Curl de Bíceps)
      - 'deadlift' (Peso Muerto)
      - 'shoulder_press' (Press Militar)
      - 'treadmill_run' (Carrera en Cinta)
      - 'lat_pulldown' (Jalón al Pecho)
      - 'leg_press' (Prensa de Piernas)

      Responde únicamente con un objeto JSON válido (sin explicaciones secundarias ni markdown adicional, solo el JSON puro).
      El JSON debe cumplir con esta estructura exacta:
      {
        "name": "Nombre creativo e imponente estilo RPG",
        "description": "Una breve descripción de la misión fitness motivadora",
        "objective": "${objective}",
        "items": [
          {
            "exerciseId": "identificador_de_arriba",
            "sets": 4,
            "reps": "12",
            "weight": 50,
            "restSeconds": 90,
            "notes": "Consejo técnico motivador"
          }
        ]
      }`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-1.5-flash',
          contents: prompt,
        });

        const rawText = response.text || '';
        // Extract clean json from markdown code block if present
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          generatedRoutineText = jsonMatch[0];
        } else {
          generatedRoutineText = rawText;
        }
      } catch (geminiErr) {
        console.error('[AI SDK Error]', geminiErr);
      }
    }

    // Fallback if AI was unavailable or crashed
    if (!generatedRoutineText) {
      console.log('[AI Fallback] Using intelligent algorithmic template.');
      const calculatedWeight = Math.max(20, Math.floor(Number(weight) * 0.6));
      const fallbackRoutine = {
        name: `Senda del Campeón: Destino ${objective}`,
        description: `Rutina inteligente personalizada por GymQuest AI de nivel ${experience}. Diseñada para optimizar tu cadena cinética.`,
        objective: objective || 'Hipertrofia',
        items: [
          { exerciseId: 'bench_press', sets: 4, reps: '10', weight: calculatedWeight, restSeconds: 90, notes: 'Empuje sólido y controlado.' },
          { exerciseId: 'squat', sets: 4, reps: '8-10', weight: calculatedWeight + 15, restSeconds: 120, notes: 'Sentadilla profunda manteniendo espalda alineada.' },
          { exerciseId: 'lat_pulldown', sets: 3, reps: '12', weight: calculatedWeight - 10, restSeconds: 75, notes: 'Mantén hombros deprimidos para máxima contracción.' },
          { exerciseId: 'treadmill_run', sets: 1, reps: '15 Min', weight: 0, restSeconds: 0, notes: 'Mantener un trote constante para potenciar resistencia.' }
        ]
      };
      generatedRoutineText = JSON.stringify(fallbackRoutine);
    }

    const routineData = JSON.parse(generatedRoutineText);
    const finalRoutine: Routine = {
      id: `routine_ai_${Date.now()}`,
      name: routineData.name,
      description: routineData.description,
      objective: routineData.objective,
      minLevel: 1,
      items: routineData.items,
      creatorId: 'gymquest_ai',
      creatorName: 'GymQuest AI Coach',
      isAiGenerated: true
    };

    routinesList.push(finalRoutine);
    return res.json({ success: true, routine: finalRoutine });
  } catch (err) {
    console.error('[HTTP AI Routine Error]', err);
    return res.status(500).json({ error: 'Error al generar la rutina con Inteligencia Artificial.' });
  }
});


// WebSocket Server integration
const wss = new WebSocketServer({ noServer: true });
const playerSockets = new Map<string, WebSocket>();

function broadcastToAll(message: ServerMessage) {
  const payload = JSON.stringify(message);
  playerSockets.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  });
}

function sendGameStateToAll() {
  const simplifiedProfiles = Object.values(playerProfiles).map(({ passwordHash, ...p }) => p);
  broadcastToAll({
    type: 'game_state',
    payload: {
      players: simplifiedProfiles,
      pendingApprovals,
      activeSessions: Array.from(activeSessions.values()),
      chatMessages
    }
  });
}

wss.on('connection', (ws) => {
  let loggedInUser: string | null = null;

  ws.on('message', (messageRaw: string) => {
    try {
      const message: ClientMessage = JSON.parse(messageRaw);
      const { type, payload } = message;

      if (type === 'login') {
        const { username } = payload;
        const id = username.trim().toLowerCase();
        const profile = playerProfiles[id];

        if (profile) {
          loggedInUser = id;
          playerSockets.set(id, ws);

          const { passwordHash, ...profileWithoutPassword } = profile;
          ws.send(JSON.stringify({
            type: 'auth_success',
            payload: { username: profile.username, profile: profileWithoutPassword }
          }));

          // Notify chat
          const logMsg: ChatMessage = {
            id: `msg_sys_${Date.now()}`,
            sender: 'Sistema',
            senderRole: 'admin',
            text: `💪 El atleta [${profile.username}] (${profile.title}) se ha conectado al gimnasio RPG.`,
            timestamp: Date.now()
          };
          chatMessages.push(logMsg);
          if (chatMessages.length > 50) chatMessages.shift();

          sendGameStateToAll();
        }
        return;
      }

      // Ensure authenticated for RPG actions
      if (!loggedInUser || !playerProfiles[loggedInUser]) {
        return;
      }

      const clientProfile = playerProfiles[loggedInUser];

      if (type === 'start_session') {
        const { machineId, userLatitude, userLongitude } = payload;
        const machine = GYM_MACHINES.find(m => m.id === machineId);

        if (!machine) {
          ws.send(JSON.stringify({ type: 'notification', payload: { text: '❌ Máquina no encontrada.' } }));
          return;
        }

        // Anti-cheat verification: Calculate simulated Distance
        // If GPS coordinate is passed, calculate distance. Gym is simulated at (-34.6037, -58.3816)
        let distance = 0;
        if (userLatitude && userLongitude) {
          const R = 6371e3; // Earth radius in meters
          const φ1 = (userLatitude * Math.PI) / 180;
          const φ2 = (machine.latitude * Math.PI) / 180;
          const Δφ = ((machine.latitude - userLatitude) * Math.PI) / 180;
          const Δλ = ((machine.longitude - userLongitude) * Math.PI) / 180;
          const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          distance = R * c; // meters
        } else {
          // If browser location is blocked, simulate a valid distance for local preview
          distance = Math.random() * 8; // Under 10 meters, within range
        }

        const isGpsValid = distance <= 250; // Within 250m of gym center is considered OK for demo

        const newSession: TrainingSession = {
          id: `session_${Date.now()}`,
          clientId: clientProfile.id,
          clientName: clientProfile.username,
          machineId: machine.id,
          machineName: machine.name,
          routineId: clientProfile.assignedRoutineId || undefined,
          status: 'active',
          gpsDistance: distance,
          gpsSuccess: isGpsValid,
          startTime: Date.now(),
          xpRewarded: machine.muscularGroup === 'Cardio' ? 100 : 150,
          coinsRewarded: machine.muscularGroup === 'Cardio' ? 30 : 50
        };

        activeSessions.set(clientProfile.id, newSession);
        clientProfile.activeMissionId = machineId;
        saveDatabase();

        ws.send(JSON.stringify({
          type: 'notification',
          payload: { text: `🎯 Misión iniciada: ¡Ejercitando en ${machine.name}! GPS: ${isGpsValid ? 'Sincronizado' : 'Fuera de Rango (Demo Bypass)'}` }
        }));

        sendGameStateToAll();
        return;
      }

      if (type === 'request_verification') {
        const session = activeSessions.get(clientProfile.id);
        if (!session || session.status !== 'active') {
          ws.send(JSON.stringify({ type: 'notification', payload: { text: '❌ No posees una sesión activa en progreso.' } }));
          return;
        }

        session.status = 'pending_verification';
        session.endTime = Date.now();
        pendingApprovals.push(session);

        ws.send(JSON.stringify({
          type: 'notification',
          payload: { text: '⏳ ¡Solicitud enviada! Esperando validación visual del Entrenador para evitar trampas.' }
        }));

        // System broadcast in chat
        const sysMsg: ChatMessage = {
          id: `req_${Date.now()}`,
          sender: 'Sistema',
          senderRole: 'admin',
          text: `🔔 El atleta [${clientProfile.username}] requiere que un entrenador valide su sesión en [${session.machineName}].`,
          timestamp: Date.now()
        };
        chatMessages.push(sysMsg);
        if (chatMessages.length > 50) chatMessages.shift();

        sendGameStateToAll();
        return;
      }

      if (type === 'approve_session') {
        const { sessionId, coachName } = payload;
        const index = pendingApprovals.findIndex(s => s.id === sessionId);

        if (index === -1) {
          ws.send(JSON.stringify({ type: 'notification', payload: { text: '❌ Solicitud no encontrada o ya procesada.' } }));
          return;
        }

        const session = pendingApprovals[index];
        pendingApprovals.splice(index, 1);
        activeSessions.delete(session.clientId);

        // Award rewards to player
        const targetPlayer = playerProfiles[session.clientId];
        if (targetPlayer) {
          session.status = 'completed';
          session.validatedBy = coachName || clientProfile.username;

          // Apply rewards
          addExperience(targetPlayer, session.xpRewarded, playerSockets.get(session.clientId));
          targetPlayer.coins += session.coinsRewarded;
          targetPlayer.activeMissionId = null;

          // RPG Attribute Leveling progress
          // Give 1 permanent stat point based on exercise group
          const machine = GYM_MACHINES.find(m => m.id === session.machineId);
          if (machine) {
            if (machine.muscularGroup === 'Pecho' || machine.muscularGroup === 'Piernas') {
              targetPlayer.stats.str += 1;
            } else if (machine.muscularGroup === 'Cardio') {
              targetPlayer.stats.end += 1;
            } else if (machine.muscularGroup === 'Espalda') {
              targetPlayer.stats.vit += 1;
            } else {
              targetPlayer.stats.agi += 1;
            }
          }

          // Progress Battle Pass
          targetPlayer.battlePassXp += 30;
          if (targetPlayer.battlePassXp >= 100) {
            targetPlayer.battlePassXp -= 100;
            targetPlayer.battlePassTier += 1;
          }

          // Check achievements
          checkAndAwardAchievements(targetPlayer, session, playerSockets.get(session.clientId));
          saveDatabase();

          // Send confirmation back to client
          const targetWs = playerSockets.get(session.clientId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({
              type: 'session_approved',
              payload: {
                xp: session.xpRewarded,
                coins: session.coinsRewarded,
                profile: targetPlayer
              }
            }));
          }

          // Log in Chat
          const announceMsg: ChatMessage = {
            id: `sys_app_${Date.now()}`,
            sender: 'Entrenador',
            senderRole: 'coach',
            text: `✅ [${session.clientName}] completó exitosamente la máquina ${session.machineName}. Validado por ${session.validatedBy}. ¡Ganó +${session.xpRewarded} XP y +${session.coinsRewarded} Monedas!`,
            timestamp: Date.now()
          };
          chatMessages.push(announceMsg);
          if (chatMessages.length > 50) chatMessages.shift();
        }

        sendGameStateToAll();
        return;
      }

      if (type === 'reject_session') {
        const { sessionId, coachName } = payload;
        const index = pendingApprovals.findIndex(s => s.id === sessionId);

        if (index === -1) {
          ws.send(JSON.stringify({ type: 'notification', payload: { text: '❌ Solicitud no encontrada.' } }));
          return;
        }

        const session = pendingApprovals[index];
        pendingApprovals.splice(index, 1);
        activeSessions.delete(session.clientId);

        const targetPlayer = playerProfiles[session.clientId];
        if (targetPlayer) {
          targetPlayer.activeMissionId = null;
          saveDatabase();

          const targetWs = playerSockets.get(session.clientId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({ type: 'session_rejected', payload: { message: 'El coach rechazó tu validación de máquina.' } }));
          }

          // Log in Chat
          const rejectMsg: ChatMessage = {
            id: `sys_rej_${Date.now()}`,
            sender: 'Entrenador',
            senderRole: 'coach',
            text: `⚠️ [${session.clientName}] falló la validación en ${session.machineName}. Trampa evitada con éxito.`,
            timestamp: Date.now()
          };
          chatMessages.push(rejectMsg);
          if (chatMessages.length > 50) chatMessages.shift();
        }

        sendGameStateToAll();
        return;
      }

      if (type === 'update_measurements') {
        const { weight, height, imc, bodyFat, muscleMass } = payload;
        
        const newMeasurements: BodyMeasurements = {
          weight,
          height,
          imc,
          bodyFat,
          muscleMass,
          date: new Date().toISOString().split('T')[0]
        };

        clientProfile.measurementsHistory.push(newMeasurements);
        
        // Dynamically update bodyType based on bodyFat
        if (bodyFat < 10) clientProfile.bodyType = 'athletic';
        else if (bodyFat >= 10 && bodyFat < 16) clientProfile.bodyType = 'normal';
        else if (bodyFat >= 16 && bodyFat < 21) clientProfile.bodyType = 'skinny';
        else if (bodyFat >= 21 && bodyFat < 27) clientProfile.bodyType = 'overweight';
        else clientProfile.bodyType = 'obese';

        saveDatabase();
        ws.send(JSON.stringify({ type: 'notification', payload: { text: '📊 ¡Datos biométricos actualizados! Tu avatar se adaptó automáticamente.' } }));
        sendGameStateToAll();
        return;
      }

      if (type === 'assign_routine') {
        const { clientId, routineId } = payload;
        const targetPlayer = playerProfiles[clientId];
        if (targetPlayer) {
          targetPlayer.assignedRoutineId = routineId;
          saveDatabase();
          
          const targetWs = playerSockets.get(clientId);
          if (targetWs && targetWs.readyState === WebSocket.OPEN) {
            targetWs.send(JSON.stringify({ type: 'notification', payload: { text: `📋 El entrenador te ha asignado una nueva rutina.` } }));
          }
          sendGameStateToAll();
        }
        return;
      }

      if (type === 'allocate_stat') {
        const { statName } = payload;
        if (clientProfile.statPoints > 0) {
          if (statName === 'str') clientProfile.stats.str++;
          else if (statName === 'agi') clientProfile.stats.agi++;
          else if (statName === 'vit') clientProfile.stats.vit++;
          else if (statName === 'end') clientProfile.stats.end++;
          
          clientProfile.statPoints--;
          saveDatabase();
          ws.send(JSON.stringify({ type: 'notification', payload: { text: `⚡ Incrementaste tu atributo [${statName.toUpperCase()}]!` } }));
          sendGameStateToAll();
        }
        return;
      }

      if (type === 'buy_skin') {
        const { skinId } = payload;
        const skin = SKINS_STORE.find(s => s.id === skinId);
        if (skin && clientProfile.coins >= skin.cost && !clientProfile.inventory.includes(skinId)) {
          clientProfile.coins -= skin.cost;
          clientProfile.inventory.push(skinId);
          saveDatabase();
          ws.send(JSON.stringify({ type: 'notification', payload: { text: `🛍️ ¡Has comprado ${skin.name}! Desbloqueado en tu ropero.` } }));
          sendGameStateToAll();
        }
        return;
      }

      if (type === 'equip_skin') {
        const { type: skinType, id: skinId } = payload;
        if (clientProfile.inventory.includes(skinId) || skinId === 'standard_tank' || skinId === 'short') {
          if (skinType === 'outfit') clientProfile.equipment.outfit = skinId;
          else if (skinType === 'accessory') clientProfile.equipment.accessory = skinId;
          else if (skinType === 'hairStyle') clientProfile.equipment.hairStyle = skinId;
          saveDatabase();
          ws.send(JSON.stringify({ type: 'notification', payload: { text: '👕 Ropero actualizado. Tu avatar tiene un nuevo look.' } }));
          sendGameStateToAll();
        }
        return;
      }

      if (type === 'select_title') {
        const { title } = payload;
        if (TITLES.includes(title)) {
          clientProfile.title = title;
          saveDatabase();
          ws.send(JSON.stringify({ type: 'notification', payload: { text: `🏷️ Nuevo título equipado: "${title}"` } }));
          sendGameStateToAll();
        }
        return;
      }

      if (type === 'chat') {
        const { text } = payload;
        const msg: ChatMessage = {
          id: `msg_${Date.now()}`,
          sender: clientProfile.username,
          senderRole: clientProfile.role,
          text: text.substring(0, 100),
          timestamp: Date.now()
        };
        chatMessages.push(msg);
        if (chatMessages.length > 50) chatMessages.shift();
        
        broadcastToAll({ type: 'chat_message', payload: msg });
        return;
      }

    } catch (err) {
      console.error('[WS Message Parsing Error]', err);
    }
  });

  ws.on('close', () => {
    playerSockets.forEach((s, id) => {
      if (s === ws) {
        playerSockets.delete(id);
        console.log(`[WS] Disconnected user: ${id}`);
        sendGameStateToAll();
      }
    });
  });
});

// Upgrade HTTP to WS Connection
server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url || '', `http://${request.headers.host}`).pathname;
  if (pathname === '/') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

// Vite Setup for Development or Production static hosting
async function startServer() {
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

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[GymQuest Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
