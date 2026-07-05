/**
 * GymQuest - RPG Gamified Gym Application Types
 * Senior Software Architecture
 */

export type UserRole = 'admin' | 'owner' | 'coach' | 'client';

export type AvatarSex = 'Male' | 'Female';

export type BodyType = 'very_skinny' | 'skinny' | 'normal' | 'overweight' | 'obese' | 'athletic';

export interface RPGStats {
  str: number; // Strength - Gained from lifting / resistance training
  agi: number; // Agility - Gained from high tempo, functional training
  vit: number; // Vitality - Gained from consistency, core training
  end: number; // Endurance - Gained from cardiovascular exercises
}

export interface BodyMeasurements {
  weight: number; // kg
  height: number; // cm
  imc: number;
  bodyFat: number; // %
  muscleMass: number; // %
  chest?: number; // cm
  biceps?: number; // cm
  waist?: number; // cm
  thigh?: number; // cm
  date: string; // YYYY-MM-DD
}

export interface AvatarEquipment {
  outfit: string; // e.g. 'standard_tank', 'cyberpunk_suit', 'gladiator_armor'
  hairStyle: string; // e.g. 'short', 'mohawk', 'long', 'spiky'
  hairColor: string; // hex
  accessory: string | null; // e.g. 'headphones', 'weightlifting_belt', 'aura_glow'
}

export interface GymQuestProfile {
  id: string;
  username: string;
  role: UserRole;
  level: number;
  exp: number;
  coins: number;
  title: string;
  sex: AvatarSex;
  bodyType: BodyType;
  stats: RPGStats;
  statPoints: number;
  equipment: AvatarEquipment;
  inventory: string[]; // unlocked skins, titles, etc.
  achievements: string[]; // list of unlocked achievement IDs
  measurementsHistory: BodyMeasurements[];
  assignedRoutineId: string | null;
  activeMissionId: string | null;
  gpsLatitude?: number;
  gpsLongitude?: number;
  battlePassTier: number;
  battlePassXp: number;
  createdAt: number;
}

export interface GymMachine {
  id: string;
  name: string;
  qrCode: string; // unique code scanned
  muscularGroup: string;
  latitude: number; // For anti-cheat checking
  longitude: number;
  gymName: string;
  description: string;
}

export interface Exercise {
  id: string;
  name: string;
  group: 'Pecho' | 'Espalda' | 'Piernas' | 'Hombros' | 'Brazos' | 'Core' | 'Cardio';
  secondaryGroups: string[];
  description: string;
  errors: string[];
  tips: string[];
  difficulty: 'Principiante' | 'Intermedio' | 'Avanzado';
  caloriesPerHour: number;
  machineId?: string;
  videoUrl?: string;
  animationType: string; // e.g., 'bench_press', 'squat', 'biceps_curl', 'running', 'deadlift', 'pull_up', 'shoulder_press'
}

export interface RoutineItem {
  exerciseId: string;
  sets: number;
  reps: string; // e.g. "12", "10-12", "Fallo"
  weight: number; // kg
  restSeconds: number;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  objective: 'Hipertrofia' | 'Fuerza' | 'Definición' | 'Resistencia' | 'Pérdida de Peso';
  minLevel: number;
  items: RoutineItem[];
  creatorId: string; // Coach / System
  creatorName: string;
  isAiGenerated?: boolean;
}

export interface Quest {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'season';
  xpReward: number;
  coinReward: number;
  targetMachineId?: string;
  completed?: boolean;
}

export interface TrainingSession {
  id: string;
  clientId: string;
  clientName: string;
  machineId: string;
  machineName: string;
  routineId?: string;
  status: 'active' | 'pending_verification' | 'completed' | 'failed';
  gpsDistance?: number; // distance in meters during validation check
  gpsSuccess: boolean;
  startTime: number;
  endTime?: number;
  validatedBy?: string; // Coach name
  xpRewarded: number;
  coinsRewarded: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
}

// Websocket Message Types
export type ClientMessageType =
  | 'login'
  | 'register'
  | 'start_session'
  | 'request_verification'
  | 'approve_session'
  | 'reject_session'
  | 'update_measurements'
  | 'assign_routine'
  | 'create_routine'
  | 'generate_ai_routine'
  | 'buy_skin'
  | 'equip_skin'
  | 'select_title'
  | 'chat'
  | 'allocate_stat';

export interface ClientMessage {
  type: ClientMessageType;
  payload: any;
}

export type ServerMessageType =
  | 'auth_success'
  | 'auth_error'
  | 'game_state'
  | 'chat_message'
  | 'notification'
  | 'session_approved'
  | 'session_rejected'
  | 'routine_created'
  | 'ai_routine_success'
  | 'pending_approvals_list';

export interface ServerMessage {
  type: ServerMessageType;
  payload: any;
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole: UserRole;
  text: string;
  timestamp: number;
}
