/**
 * GymQuest - RPG Constant Game Data and Database
 */

import { Exercise, GymMachine, Quest, Achievement } from './types';

export const EXERCISES: Exercise[] = [
  {
    id: 'bench_press',
    name: 'Press de Banca Plano',
    group: 'Pecho',
    secondaryGroups: ['Tríceps', 'Hombro Anterior'],
    description: 'El ejercicio rey para el pectoral. Acostado sobre un banco plano, empuja la barra verticalmente desde el pecho.',
    errors: [
      'Rebotar la barra en el pecho de forma violenta.',
      'Bloquear los codos abruptamente al final del movimiento.',
      'Despegar los glúteos del banco durante la fase de empuje.'
    ],
    tips: [
      'Mantén una retracción escapular activa (junta los hombros detrás).',
      'Mantén los pies firmemente apoyados en el suelo (leg drive).',
      'Baja la barra de forma controlada hasta tocar la zona media del pecho.'
    ],
    difficulty: 'Intermedio',
    caloriesPerHour: 350,
    machineId: 'm_bench_press',
    animationType: 'bench_press'
  },
  {
    id: 'squat',
    name: 'Sentadilla con Barra Libre',
    group: 'Piernas',
    secondaryGroups: ['Glúteos', 'Femoral', 'Core'],
    description: 'El pilar del entrenamiento de pierna. Coloca la barra en los trapecios, baja la cadera flexionando las rodillas.',
    errors: [
      'Rodillas colapsando hacia adentro (valgo de rodilla).',
      'Levantar los talones del suelo al bajar.',
      'Encorvar la espalda baja en la parte profunda (butt wink).'
    ],
    tips: [
      'Inicia el movimiento llevando la cadera ligeramente hacia atrás, como sentándote.',
      'Mantén el pecho arriba y el core apretado durante todo el recorrido.',
      'Empuja activamente con toda la planta del pie, no solo con las puntas.'
    ],
    difficulty: 'Avanzado',
    caloriesPerHour: 550,
    machineId: 'm_squat_rack',
    animationType: 'squat'
  },
  {
    id: 'biceps_curl',
    name: 'Curl de Bíceps con Barra/Mancuerna',
    group: 'Brazos',
    secondaryGroups: ['Antebrazos'],
    description: 'Aislamiento puro para la flexión del codo y desarrollo del bíceps braquial.',
    errors: [
      'Balancear el cuerpo hacia atrás para levantar el peso.',
      'Mover los codos hacia adelante despegándolos del torso.',
      'No completar el rango de movimiento (parciales inconscientes).'
    ],
    tips: [
      'Mantén los codos pegados a los costados del cuerpo.',
      'Aprieta el bíceps al menos un segundo en la posición de máxima contracción.',
      'Controla la bajada (fase excéntrica) para un estímulo máximo.'
    ],
    difficulty: 'Principiante',
    caloriesPerHour: 220,
    machineId: 'm_dumbbell_rack',
    animationType: 'biceps_curl'
  },
  {
    id: 'deadlift',
    name: 'Peso Muerto Convencional',
    group: 'Espalda',
    secondaryGroups: ['Femoral', 'Glúteos', 'Core', 'Antebrazos'],
    description: 'Ejercicio multiarticular supremo que entrena casi toda la cadena posterior levantando la barra desde el suelo.',
    errors: [
      'Encorvar la columna lumbar (espalda de gato) bajo carga.',
      'Comenzar con la barra demasiado alejada de las espinillas.',
      'Hacer fuerza principalmente con los brazos para jalar.'
    ],
    tips: [
      'La barra debe rozar tus piernas en todo el trayecto.',
      'Empuja el suelo con tus pies, imaginando que quieres empujar el mundo hacia abajo.',
      'Activa tus dorsales metiendo las axilas como si quisieras exprimir una naranja.'
    ],
    difficulty: 'Avanzado',
    caloriesPerHour: 600,
    machineId: 'm_deadlift_platform',
    animationType: 'deadlift'
  },
  {
    id: 'shoulder_press',
    name: 'Press Militar con Barra / Mancuerna',
    group: 'Hombros',
    secondaryGroups: ['Tríceps', 'Core'],
    description: 'Empuje vertical por encima de la cabeza para el desarrollo de los deltoides.',
    errors: [
      'Arquear la espalda lumbar excesivamente por falta de movilidad o peso excesivo.',
      'No extender completamente los brazos al final.'
    ],
    tips: [
      'Aprieta los glúteos y el abdomen para crear una base rígida.',
      'Lleva la cabeza ligeramente hacia atrás para dejar pasar la barra y luego métela hacia adelante.'
    ],
    difficulty: 'Intermedio',
    caloriesPerHour: 320,
    machineId: 'm_shoulder_rack',
    animationType: 'shoulder_press'
  },
  {
    id: 'treadmill_run',
    name: 'Carrera en Cinta / Trote',
    group: 'Cardio',
    secondaryGroups: ['Pantorrillas', 'Cuádriceps', 'Resistencia'],
    description: 'Entrenamiento cardiovascular clásico para quemar calorías y potenciar la capacidad pulmonar.',
    errors: [
      'Apoyarse pesadamente de los pasamanos laterales continuamente.',
      'Correr demasiado cerca del frente de la máquina golpeando el plástico.'
    ],
    tips: [
      'Mantén una postura erguida con los hombros relajados.',
      'Intenta que el impacto sea con la mitad del pie en lugar de caer con el talón rígido.'
    ],
    difficulty: 'Principiante',
    caloriesPerHour: 450,
    machineId: 'm_treadmill',
    animationType: 'running'
  },
  {
    id: 'lat_pulldown',
    name: 'Jalón al Pecho',
    group: 'Espalda',
    secondaryGroups: ['Bíceps', 'Hombro Posterior'],
    description: 'Excelente sustituto o complemento de las dominadas en polea alta para la anchura de la espalda.',
    errors: [
      'Jalar la barra detrás de la nuca (puede lesionar el hombro).',
      'Inclinarse excesivamente hacia atrás usando inercia.'
    ],
    tips: [
      'Jala llevando tus codos hacia las costillas traseras.',
      'Lleva la barra hacia la parte alta del pecho con control.'
    ],
    difficulty: 'Principiante',
    caloriesPerHour: 280,
    machineId: 'm_pulldown_station',
    animationType: 'pull_up'
  },
  {
    id: 'leg_press',
    name: 'Prensa de Piernas inclinada',
    group: 'Piernas',
    secondaryGroups: ['Glúteos', 'Femoral'],
    description: 'Excelente máquina para empujar cargas elevadas enfocando cuádriceps y glúteos de forma estable.',
    errors: [
      'Bloquear y estirar las rodillas por completo en la extensión superior (peligro extremo).',
      'Levantar la pelvis o espalda baja del asiento al bajar.'
    ],
    tips: [
      'Baja de forma profunda pero solo hasta el límite donde tus lumbares sigan apoyadas.',
      'Mantén tus manos sujetando firmemente los agarres laterales del asiento.'
    ],
    difficulty: 'Intermedio',
    caloriesPerHour: 400,
    machineId: 'm_leg_press',
    animationType: 'squat'
  }
];

export const GYM_MACHINES: GymMachine[] = [
  {
    id: 'm_bench_press',
    name: 'Banco de Press de Pecho Plano',
    qrCode: 'GYMQ_BENCH_PRESS_101',
    muscularGroup: 'Pecho',
    latitude: -34.6037, // Simulated Gym Center
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Banco olímpico con barra y soportes de seguridad.'
  },
  {
    id: 'm_squat_rack',
    name: 'Jaula de Sentadillas Olímpica',
    qrCode: 'GYMQ_SQUAT_RACK_202',
    muscularGroup: 'Piernas',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Estructura pesada con pines de seguridad regulables.'
  },
  {
    id: 'm_dumbbell_rack',
    name: 'Mancuerna & Peso Libre Rack',
    qrCode: 'GYMQ_DUMBBELL_RACK_303',
    muscularGroup: 'Brazos / Hombros',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Estación de mancuernas de 2kg a 50kg con bancos regulables.'
  },
  {
    id: 'm_deadlift_platform',
    name: 'Plataforma de Peso Muerto',
    qrCode: 'GYMQ_DEADLIFT_PLATFORM_404',
    muscularGroup: 'Espalda / Piernas',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Piso de goma de alto impacto y barras olímpicas.'
  },
  {
    id: 'm_treadmill',
    name: 'Cinta de Correr TechnoQuest',
    qrCode: 'GYMQ_TREADMILL_505',
    muscularGroup: 'Cardio',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Cinta caminadora profesional con pantalla interactiva.'
  },
  {
    id: 'm_pulldown_station',
    name: 'Polea Alta de Jalones',
    qrCode: 'GYMQ_PULLDOWN_606',
    muscularGroup: 'Espalda',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Máquina de jalón al pecho con lingotera de 120kg.'
  },
  {
    id: 'm_leg_press',
    name: 'Prensa de Piernas a 45°',
    qrCode: 'GYMQ_LEG_PRESS_707',
    muscularGroup: 'Piernas',
    latitude: -34.6037,
    longitude: -58.3816,
    gymName: 'Gimnasio Central Iron Quest',
    description: 'Prensa reforzada con carga de discos de fundición.'
  }
];

export const SKINS_STORE = [
  // Outfits
  { id: 'standard_tank', name: 'Musculosa Clásica', cost: 0, type: 'outfit', description: 'Ropa clásica de entrenamiento.' },
  { id: 'cyberpunk_suit', name: 'Traje de Neón Cyberpunk', cost: 150, type: 'outfit', description: 'Brilla con estilo en el gimnasio del futuro.' },
  { id: 'gladiator_armor', name: 'Arnés de Gladiador Coliseo', cost: 350, type: 'outfit', description: 'Para los guerreros más experimentados.' },
  { id: 'golden_suit', name: 'Chándal Dorado VIP', cost: 600, type: 'outfit', description: 'Demuestra quién tiene el control del rack.' },
  
  // Accessories
  { id: 'headphones_pro', name: 'Auriculares Inalámbricos Pro', cost: 80, type: 'accessory', description: 'Evita hablar con la gente. +10 Concentración.' },
  { id: 'lifting_belt', name: 'Cinturón de Cuero Powerlifter', cost: 200, type: 'accessory', description: 'Protección lumbar imbuida en oro. +20 Fuerza de Espalda.' },
  { id: 'fire_aura', name: 'Aura de Energía Flamígera', cost: 500, type: 'accessory', description: 'Efecto de calor rodeando tu cuerpo al entrenar.' }
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_quest', name: 'Iniciado del Hierro', description: 'Escanea un QR y completa tu primer entrenamiento.', icon: 'Award', xpReward: 100, coinReward: 50 },
  { id: 'squat_master', name: 'Piernas de Titanio', description: 'Completa 5 misiones de sentadilla en la jaula olímpica.', icon: 'Shield', xpReward: 300, coinReward: 150 },
  { id: 'bench_champion', name: 'Señor del Banco', description: 'Completa 5 misiones de Press de Banca Plano.', icon: 'Flame', xpReward: 300, coinReward: 150 },
  { id: 'streak_3', name: 'Constancia de Hierro', description: 'Inicia sesión o entrena 3 días seguidos.', icon: 'Calendar', xpReward: 200, coinReward: 100 },
  { id: 'level_10', name: 'Súper Humano Nvl 10', description: 'Alcanza el nivel 10 en tu aventura de GymQuest.', icon: 'TrendingUp', xpReward: 500, coinReward: 300 }
];

export const QUESTS: Quest[] = [
  { id: 'daily_chest', name: 'Destructor de Pecho Diario', description: 'Escanea el Banco Plano de Press de Banca y haz un set completo de 4 series.', type: 'daily', xpReward: 120, coinReward: 40, targetMachineId: 'm_bench_press' },
  { id: 'daily_legs', name: 'Día de Pierna Obligatorio', description: 'No saltes el entrenamiento de pierna. Escanea la jaula de sentadillas olímpicas.', type: 'daily', xpReward: 150, coinReward: 50, targetMachineId: 'm_squat_rack' },
  { id: 'daily_cardio', name: 'Resistencia Legendaria', description: 'Completa 15 minutos en la Cinta de Correr TechnoQuest.', type: 'daily', xpReward: 100, coinReward: 30, targetMachineId: 'm_treadmill' },
  { id: 'weekly_beast', name: 'Bestia Semanal de Fuerza', description: 'Escanea la Plataforma de Peso Muerto y completa un entrenamiento supervisado.', type: 'weekly', xpReward: 400, coinReward: 150, targetMachineId: 'm_deadlift_platform' }
];

export const TITLES = [
  'Iniciado del Hierro',
  'Destructor de Racks',
  'Fuerza Divina',
  'Cazador de Hipertrofia',
  'Monstruo de Sentadilla',
  'Dios de la Calistenia',
  'Rey de las Mancuernas'
];
