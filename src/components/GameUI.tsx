import React, { useState, useRef, useEffect } from 'react';
import {
  GymQuestProfile,
  ChatMessage,
  GymMachine,
  Exercise,
  Routine,
  TrainingSession
} from '../types';
import {
  Dumbbell,
  User,
  Activity,
  Award,
  QrCode,
  LineChart,
  MessageSquare,
  Users,
  Compass,
  Sparkles,
  Shield,
  TrendingUp,
  BrainCircuit,
  Plus,
  Send,
  Printer,
  ChevronRight,
  ShieldAlert,
  Heart
} from 'lucide-react';
import AvatarVisualizer from './AvatarVisualizer';
import AnatomicalModel from './AnatomicalModel';
import QRScannerMock from './QRScannerMock';
import RoutineEditor from './RoutineEditor';
import { EXERCISES, GYM_MACHINES, SKINS_STORE, TITLES, QUESTS } from '../gameData';

interface GameUIProps {
  localPlayerId: string;
  players: GymQuestProfile[];
  pendingApprovals: TrainingSession[];
  activeSessions: TrainingSession[];
  chatMessages: ChatMessage[];
  routines: Routine[];
  onAllocateStat: (statName: string) => void;
  onBuySkin: (skinId: string) => void;
  onEquipSkin: (type: string, id: string) => void;
  onSelectTitle: (title: string) => void;
  onStartSession: (machineId: string, lat?: number, lon?: number) => void;
  onRequestVerification: () => void;
  onApproveSession: (sessionId: string) => void;
  onRejectSession: (sessionId: string) => void;
  onUpdateMeasurements: (weight: number, height: number, imc: number, bodyFat: number, muscleMass: number) => void;
  onCreateRoutine: (routineData: any) => void;
  onGenerateAiRoutine: (aiData: any) => void;
  onAssignRoutine: (clientId: string, routineId: string) => void;
  onSendChat: (text: string) => void;
}

export default function GameUI({
  localPlayerId,
  players,
  pendingApprovals,
  activeSessions,
  chatMessages,
  routines,
  onAllocateStat,
  onBuySkin,
  onEquipSkin,
  onSelectTitle,
  onStartSession,
  onRequestVerification,
  onApproveSession,
  onRejectSession,
  onUpdateMeasurements,
  onCreateRoutine,
  onGenerateAiRoutine,
  onAssignRoutine,
  onSendChat
}: GameUIProps) {
  // Find local user profile
  const localProfile = players.find(p => p.id === localPlayerId);
  const activeRoutine = routines.find(r => r.id === localProfile?.assignedRoutineId) || routines[0];

  // Tabs states
  const [activeTab, setActiveTab] = useState<'character' | 'qr_scanner' | 'routines' | 'metrics' | 'coach_validations' | 'coach_routine_builder' | 'analytics' | 'admin_machines'>('character');
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const [isBuildingManual, setIsBuildingManual] = useState(false);

  // Metrics Logger States
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [muscleMass, setMuscleMass] = useState('');

  // AI Routine generator inputs
  const [aiObjective, setAiObjective] = useState<'Hipertrofia' | 'Fuerza' | 'Definición' | 'Resistencia' | 'Pérdida de Peso'>('Hipertrofia');
  const [aiDays, setAiDays] = useState('3');
  const [aiExperience, setAiExperience] = useState('Principiante');
  const [generatingAi, setGeneratingAi] = useState(false);

  // Selected exercise detail view state
  const [selectedExId, setSelectedExId] = useState<string>('bench_press');

  // Load latest metrics to pre-fill logs
  useEffect(() => {
    if (localProfile?.measurementsHistory && localProfile.measurementsHistory.length > 0) {
      const last = localProfile.measurementsHistory[localProfile.measurementsHistory.length - 1];
      setWeight(last.weight.toString());
      setHeight(last.height.toString());
      setBodyFat(last.bodyFat.toString());
      setMuscleMass(last.muscleMass.toString());
    }
  }, [localProfile]);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  if (!localProfile) return null;

  const activeSession = activeSessions.find(s => s.clientId === localProfile.id);

  // Level Progression Calculations
  const expNeeded = localProfile.level * 120 + (localProfile.level - 1) * 90;
  const expProgress = Math.min(100, (localProfile.exp / expNeeded) * 100);

  const selectedExercise = EXERCISES.find(e => e.id === selectedExId) || EXERCISES[0];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput);
    setChatInput('');
  };

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    const wVal = parseFloat(weight);
    const hVal = parseFloat(height);
    const bfVal = parseFloat(bodyFat);
    const mmVal = parseFloat(muscleMass);

    if (isNaN(wVal) || isNaN(hVal) || isNaN(bfVal) || isNaN(mmVal)) return;

    // Calculate IMC
    const heightInMeters = hVal / 100;
    const calculatedImc = parseFloat((wVal / (heightInMeters * heightInMeters)).toFixed(1));

    onUpdateMeasurements(wVal, hVal, calculatedImc, bfVal, mmVal);
  };

  const handleTriggerAiRoutine = async () => {
    setGeneratingAi(true);
    const latestMetrics = localProfile.measurementsHistory[localProfile.measurementsHistory.length - 1] || { weight: 70, height: 175 };
    
    await onGenerateAiRoutine({
      objective: aiObjective,
      age: 26,
      sex: localProfile.sex,
      weight: latestMetrics.weight,
      height: latestMetrics.height,
      daysAvailable: aiDays,
      experience: aiExperience
    });
    setGeneratingAi(false);
  };

  // Sort Leaderboard players by Level then XP descending
  const leaderboard = [...players].sort((a, b) => {
    if (b.level !== a.level) return b.level - a.level;
    return b.exp - a.exp;
  });

  return (
    <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 min-h-0 overflow-y-auto xl:overflow-hidden p-1">
      {/* LEFT AREA: Tab Controls & Central Active workspace */}
      <div className="xl:col-span-9 flex flex-col min-h-0">
        
        {/* Navigation Rail for Tabs depending on User Roles */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-slate-800 mb-5 scrollbar-thin">
          {/* CLIENT RELEVANT TABS */}
          {localProfile.role === 'client' && (
            <>
              <button
                onClick={() => setActiveTab('character')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'character' ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <User className="w-4 h-4" /> PERSONAJE RPG
              </button>
              <button
                onClick={() => setActiveTab('qr_scanner')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap relative cursor-pointer ${
                  activeTab === 'qr_scanner' ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <QrCode className="w-4 h-4" /> ESCÁNER DE MÁQUINA
                {activeSession && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('routines')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'routines' ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <Dumbbell className="w-4 h-4" /> MI RUTINA & BIBLIOTECA
              </button>
              <button
                onClick={() => setActiveTab('metrics')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'metrics' ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <LineChart className="w-4 h-4" /> MIS BIOMÉTRICOS
              </button>
            </>
          )}

          {/* COACH / OWNER / ADMIN RELEVANT TABS */}
          {(localProfile.role === 'coach' || localProfile.role === 'admin' || localProfile.role === 'owner') && (
            <>
              <button
                onClick={() => setActiveTab('coach_validations')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap relative cursor-pointer ${
                  activeTab === 'coach_validations' ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <Activity className="w-4 h-4" /> PENDIENTES DE VALIDACIÓN
                {pendingApprovals.length > 0 && (
                  <span className="bg-red-500 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse">
                    {pendingApprovals.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('coach_routine_builder')}
                className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === 'coach_routine_builder' ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <Dumbbell className="w-4 h-4" /> CREADOR DE RUTINAS
              </button>
            </>
          )}

          {/* OWNER & ADMIN ONLY TABS */}
          {(localProfile.role === 'owner' || localProfile.role === 'admin') && (
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'analytics' ? 'bg-purple-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
              }`}
            >
              <TrendingUp className="w-4 h-4" /> DASHBOARD ADMINISTRATIVO
            </button>
          )}

          {/* ADMIN ONLY TABS */}
          {localProfile.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin_machines')}
              className={`px-3 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'admin_machines' ? 'bg-red-500 text-slate-950 font-black' : 'bg-slate-900 border border-slate-850 text-slate-300 hover:bg-slate-850'
              }`}
            >
              <QrCode className="w-4 h-4" /> REGISTRO DE MÁQUINAS
            </button>
          )}
        </div>

        {/* Dynamic Workspace Container */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1">
          
          {/* TAB 1: Athlete Character Sheet & Cosmetic Store */}
          {activeTab === 'character' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-5">
                <AvatarVisualizer profile={localProfile} />
              </div>

              <div className="md:col-span-7 space-y-5">
                {/* Level Progress Bar Card */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono text-slate-400">Progreso del Atleta</span>
                    <span className="font-mono text-amber-400 font-extrabold">
                      {localProfile.exp} / {expNeeded} EXP
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-850">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-amber-300 h-full transition-all duration-500"
                      style={{ width: `${expProgress}%` }}
                    ></div>
                  </div>

                  {/* Stat point assigner */}
                  {localProfile.statPoints > 0 && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-center space-y-2">
                      <p className="text-xs font-bold text-amber-400">¡Tienes {localProfile.statPoints} puntos de atributo!</p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <button
                          onClick={() => onAllocateStat('str')}
                          className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          +1 STR (Fuerza)
                        </button>
                        <button
                          onClick={() => onAllocateStat('agi')}
                          className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          +1 AGI (Agilidad)
                        </button>
                        <button
                          onClick={() => onAllocateStat('vit')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          +1 VIT (Vitalidad)
                        </button>
                        <button
                          onClick={() => onAllocateStat('end')}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          +1 END (Resistencia)
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Equipable Titles Panel */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" /> Títulos de Honor Desbloqueados
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {TITLES.map((t) => {
                      const isActive = localProfile.title === t;
                      return (
                        <button
                          key={t}
                          onClick={() => onSelectTitle(t)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 font-black'
                              : 'bg-slate-950 border border-slate-850 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cosmetic skins Shop */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" /> Ropero & Armería de Cosméticos
                    </h4>
                    <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      🪙 {localProfile.coins} Oro
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto pr-1">
                    {SKINS_STORE.map((skin) => {
                      const isUnlocked = localProfile.inventory.includes(skin.id);
                      const isEquipped = localProfile.equipment.outfit === skin.id || localProfile.equipment.accessory === skin.id;

                      return (
                        <div
                          key={skin.id}
                          className="bg-slate-950/60 p-3 rounded-xl border border-slate-850 flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[10px] text-slate-500 font-mono uppercase block">{skin.type}</span>
                            <span className="text-xs font-bold text-white block mt-0.5">{skin.name}</span>
                            <p className="text-[10px] text-slate-400 leading-normal mt-1">{skin.description}</p>
                          </div>

                          <div className="mt-3.5 flex items-center justify-between">
                            {!isUnlocked ? (
                              <button
                                onClick={() => onBuySkin(skin.id)}
                                disabled={localProfile.coins < skin.cost}
                                className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold py-1.5 rounded-lg transition-colors cursor-pointer"
                              >
                                Comprar por 🪙 {skin.cost}
                              </button>
                            ) : (
                              <button
                                onClick={() => onEquipSkin(skin.type, skin.id)}
                                disabled={isEquipped}
                                className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-amber-500/10 disabled:text-amber-400 disabled:border disabled:border-amber-500/20 text-white text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer"
                              >
                                {isEquipped ? 'EQUIPADO' : 'EQUIPAR'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Physical/Virtual Machine QR scanning */}
          {activeTab === 'qr_scanner' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
              <div className="lg:col-span-5 h-full">
                <QRScannerMock
                  machines={GYM_MACHINES}
                  activeSession={activeSession}
                  onStartSession={onStartSession}
                  onRequestVerification={onRequestVerification}
                />
              </div>

              <div className="lg:col-span-7 h-full flex flex-col justify-between bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-1">Misiones de Entrenamiento</h4>
                  <h3 className="text-lg font-extrabold text-white">Quests Diarias Disponibles</h3>
                  <p className="text-xs text-slate-400 mt-1">Completa estas tareas en tu gimnasio real para ganar recompensas masivas.</p>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] my-2 pr-1">
                  {QUESTS.map((q) => {
                    const isTargetActive = activeSession?.machineId === q.targetMachineId;
                    return (
                      <div
                        key={q.id}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isTargetActive
                            ? 'bg-amber-500/5 border-amber-500/40 text-white'
                            : 'bg-slate-950/60 border-slate-850 text-slate-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase font-mono bg-slate-800 px-2 py-0.5 rounded text-amber-400 font-bold">
                            {q.type}
                          </span>
                          <span className="text-xs font-bold block mt-1">{q.name}</span>
                          <p className="text-[10px] text-slate-400 leading-normal">{q.description}</p>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-mono self-end sm:self-auto">
                          <div>
                            <span className="text-emerald-400 font-bold">+{q.xpReward} XP</span>
                          </div>
                          <div>
                            <span className="text-yellow-400 font-bold">+{q.coinReward} Oro</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Cyberpunk Battle Pass system */}
                <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4.5 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <BrainCircuit className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-extrabold text-white">PASE DE BATALLA DE TEMPORADA</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-cyan-400">NIVEL {localProfile.battlePassTier}</span>
                  </div>

                  <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-850">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-cyan-300 h-full transition-all duration-500"
                      style={{ width: `${localProfile.battlePassXp}%` }}
                    ></div>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Cada sesión validada te otorga +30 XP para el pase. Completa niveles para desbloquear cosméticos ultra exclusivos en futuras actualizaciones.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Exercise Library & AI Routine generator */}
          {activeTab === 'routines' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Routine Builder / Routine Display */}
              <div className="lg:col-span-7 space-y-5">
                {isBuildingManual ? (
                  <div className="space-y-3 bg-slate-900/40 border border-slate-800 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-slate-400">HERRAMIENTA MANUAL</span>
                      <button
                        type="button"
                        onClick={() => setIsBuildingManual(false)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-bold cursor-pointer"
                      >
                        VOLVER A MI RUTINA
                      </button>
                    </div>
                    <RoutineEditor
                      exercises={EXERCISES}
                      coachId={localProfile.id}
                      coachName={localProfile.username}
                      onCreateRoutine={(routineData) => {
                        onCreateRoutine(routineData);
                        setIsBuildingManual(false);
                      }}
                    />
                  </div>
                ) : (
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                          <Dumbbell className="w-5 h-5 text-amber-500" /> Mi Rutina Activa
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Sigue el plan de entrenamiento asignado o selecciona otro plan.</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsBuildingManual(true)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" /> ARMAR MANUALMENTE
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                      {activeRoutine ? (
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                          <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                            <div>
                              <span className="text-xs font-extrabold text-amber-400">{activeRoutine.name}</span>
                              <span className="text-[9px] text-slate-500 block">Autor: {activeRoutine.creatorName}</span>
                            </div>
                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                              {activeRoutine.objective}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {activeRoutine.items.map((item, idx) => {
                              const ex = EXERCISES.find(e => e.id === item.exerciseId);
                              if (!ex) return null;
                              return (
                                <div
                                  key={`${item.exerciseId}-${idx}`}
                                  onClick={() => setSelectedExId(item.exerciseId)}
                                  className={`p-2.5 rounded-lg border flex justify-between items-center text-xs transition-all cursor-pointer ${
                                    selectedExId === item.exerciseId
                                      ? 'bg-amber-500/5 border-amber-500/40 text-white'
                                      : 'bg-slate-900 hover:bg-slate-850 border-slate-850 text-slate-300'
                                  }`}
                                >
                                  <div>
                                    <span className="font-bold">{ex.name}</span>
                                    <span className="text-[10px] text-slate-500 block">Músculo: {ex.group}</span>
                                    {item.notes && <span className="text-[9px] text-amber-400/90 font-mono block mt-0.5">✦ {item.notes}</span>}
                                  </div>
                                  <div className="text-right font-mono text-[10px]">
                                    <div className="font-bold text-white">{item.sets} Sets x {item.reps} Reps</div>
                                    <div className="text-slate-500">{item.weight} kg • {item.restSeconds}s Descanso</div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="border border-dashed border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500">
                          No tienes ninguna rutina asignada. Crea una abajo o genera una con IA.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Switcher: select other routines from system */}
                {!isBuildingManual && routines.length > 0 && (
                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3.5">
                    <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">Colección de Rutinas de la Comunidad RPG</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {routines.map((r) => {
                        const isActive = activeRoutine?.id === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => onAssignRoutine(localProfile.id, r.id)}
                            className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer flex flex-col justify-between h-full ${
                              isActive
                                ? 'bg-amber-500/5 border-amber-500 text-white font-bold'
                                : 'bg-slate-950/60 border-slate-850 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <div className="w-full">
                              <div className="font-bold flex items-center justify-between gap-1">
                                <span className="truncate">{r.name}</span>
                                {isActive && (
                                  <span className="text-[8px] font-mono bg-amber-500 text-slate-950 px-1 rounded font-black shrink-0">
                                    ACTIVO
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-normal">{r.description}</p>
                            </div>
                            <div className="text-[9px] text-slate-500 mt-2.5 font-mono flex items-center justify-between w-full border-t border-slate-850/50 pt-1.5">
                              <span>{r.objective}</span>
                              <span className="truncate">Por: {r.creatorName}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Gemini AI Coach generation section */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
                    <div className="p-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
                      <BrainCircuit className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white">Generador de Rutina Inteligente (Gemini AI)</h3>
                      <p className="text-[10px] text-slate-400">Rutinas RPG adaptadas instantáneamente por Inteligencia Artificial</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Objetivo Físico</label>
                      <select
                        value={aiObjective}
                        onChange={(e) => setAiObjective(e.target.value as any)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-white"
                      >
                        <option value="Hipertrofia">Hipertrofia (Masa)</option>
                        <option value="Fuerza">Fuerza Absoluta</option>
                        <option value="Definición">Definición</option>
                        <option value="Resistencia">Resistencia</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Días Disponibles</label>
                      <select
                        value={aiDays}
                        onChange={(e) => setAiDays(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-white"
                      >
                        <option value="2">2 Días</option>
                        <option value="3">3 Días</option>
                        <option value="4">4 Días</option>
                        <option value="5">5 Días</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Tu Experiencia</label>
                      <select
                        value={aiExperience}
                        onChange={(e) => setAiExperience(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-white"
                      >
                        <option value="Principiante">Iniciado / Básico</option>
                        <option value="Intermedio">Intermedio</option>
                        <option value="Avanzado">Avanzado (Powerlifter)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTriggerAiRoutine}
                    disabled={generatingAi}
                    className="w-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 disabled:from-slate-800 disabled:to-slate-850 text-slate-950 font-black py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    {generatingAi ? 'CONJURANDO CON GEMINI AI...' : 'GENERAR RUTINA PERSONALIZADA CON IA'}
                  </button>
                </div>
              </div>

              {/* Anatomy and biomechanics viewer */}
              <div className="lg:col-span-5 space-y-4">
                <AnatomicalModel
                  primaryMuscle={selectedExercise.group}
                  secondaryMuscles={selectedExercise.secondaryGroups}
                  animationType={selectedExercise.animationType}
                  userSex={localProfile.sex}
                />

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">Técnica Profesional de Levantamiento</h4>
                  
                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-red-400 font-extrabold uppercase block">• Errores Críticos Comunes</span>
                      <ul className="list-disc pl-4 text-xs text-slate-300 space-y-0.5 mt-0.5">
                        {selectedExercise.errors.map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-slate-850 pt-2">
                      <span className="text-[10px] text-emerald-400 font-extrabold uppercase block">• Consejos de Seguridad</span>
                      <ul className="list-disc pl-4 text-xs text-slate-300 space-y-0.5 mt-0.5">
                        {selectedExercise.tips.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: Biometrics Progress logs & SVG Chart */}
          {activeTab === 'metrics' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Form to log measurements */}
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 h-fit">
                <h3 className="text-sm font-extrabold text-white">Registrar Métricas del Templo</h3>
                <p className="text-xs text-slate-400 leading-relaxed">Actualizar tus datos biométricos adapta tu avatar físico en el visor central.</p>

                <form onSubmit={handleSaveMetrics} className="space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Peso Corporal (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      placeholder="Ej. 74.5"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Altura (cm)</label>
                    <input
                      type="number"
                      required
                      placeholder="Ej. 175"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Grasa Corporal (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      placeholder="Ej. 14.5"
                      value={bodyFat}
                      onChange={(e) => setBodyFat(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Masa Muscular (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      placeholder="Ej. 42.1"
                      value={muscleMass}
                      onChange={(e) => setMuscleMass(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-2 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                  >
                    GUARDAR BIOMÉTRICOS
                  </button>
                </form>
              </div>

              {/* Custom Line graph and history logs */}
              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-extrabold text-white">Gráfico de Evolución del Atleta</h3>

                {/* Highly elegant Custom HTML/SVG Line chart of biometric weights over time */}
                <div className="h-44 bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col justify-between">
                  <div className="text-[10px] font-mono text-slate-500">GRÁFICO DE PESO CORPORAL (KG) HISTÓRICO</div>
                  <div className="flex-1 relative flex items-end">
                    {localProfile.measurementsHistory && localProfile.measurementsHistory.length > 0 ? (
                      <svg viewBox="0 0 300 100" className="w-full h-full">
                        {/* Grid lines */}
                        <line x1="0" y1="20" x2="300" y2="20" stroke="#1e293b" strokeDasharray="2,2" />
                        <line x1="0" y1="50" x2="300" y2="50" stroke="#1e293b" strokeDasharray="2,2" />
                        <line x1="0" y1="80" x2="300" y2="80" stroke="#1e293b" strokeDasharray="2,2" />

                        {/* Line path */}
                        {(() => {
                          const points = localProfile.measurementsHistory;
                          const weights = points.map(p => p.weight);
                          const minW = Math.min(...weights) - 5;
                          const maxW = Math.max(...weights) + 5;
                          const range = maxW - minW || 10;

                          let pathD = "";
                          points.forEach((p, idx) => {
                            const x = (idx / Math.max(1, points.length - 1)) * 300;
                            const y = 100 - (((p.weight - minW) / range) * 80 + 10);
                            if (idx === 0) pathD = `M ${x} ${y}`;
                            else pathD += ` L ${x} ${y}`;
                          });

                          return (
                            <g>
                              <path d={pathD} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              {/* Draw dots */}
                              {points.map((p, idx) => {
                                const x = (idx / Math.max(1, points.length - 1)) * 300;
                                const y = 100 - (((p.weight - minW) / range) * 80 + 10);
                                return (
                                  <g key={idx}>
                                    <circle cx={x} cy={y} r="4" fill="#fbbf24" stroke="#000" strokeWidth="1" />
                                    <text x={x} y={y - 8} fill="#94a3b8" fontSize="6" textAnchor="middle" fontFamily="monospace">
                                      {p.weight}kg
                                    </text>
                                  </g>
                                );
                              })}
                            </g>
                          );
                        })()}
                      </svg>
                    ) : (
                      <span className="text-xs text-slate-500 m-auto">Sin datos suficientes para graficar.</span>
                    )}
                  </div>
                </div>

                {/* History table */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">Historial Médico/Físico</h4>
                  <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900 border-b border-slate-850 font-mono text-[10px] text-slate-400">
                          <th className="p-2.5">Fecha</th>
                          <th className="p-2.5">Peso</th>
                          <th className="p-2.5">IMC</th>
                          <th className="p-2.5">Grasa</th>
                          <th className="p-2.5">Masa Muscular</th>
                        </tr>
                      </thead>
                      <tbody>
                        {localProfile.measurementsHistory.map((m, idx) => (
                          <tr key={idx} className="border-b border-slate-850/40 hover:bg-slate-900/40">
                            <td className="p-2.5 font-mono text-slate-300">{m.date}</td>
                            <td className="p-2.5 font-bold text-white">{m.weight} kg</td>
                            <td className="p-2.5 font-mono text-slate-400">{m.imc}</td>
                            <td className="p-2.5 text-orange-400 font-semibold">{m.bodyFat}%</td>
                            <td className="p-2.5 text-emerald-400 font-semibold">{m.muscleMass}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: Coach Real-time QR Verification Screen */}
          {activeTab === 'coach_validations' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-500" /> Alertas de Validación Física de Máquinas
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Supervisa a los atletas en la sala. Valida que el alumno esté ejecutando correctamente la técnica y no haciendo trampas con el escaneo QR.
                  </p>
                </div>

                {pendingApprovals.length === 0 ? (
                  <div className="border border-dashed border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-500">
                    No hay solicitudes de validación de máquinas pendientes en este momento.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingApprovals.map((sess) => (
                      <div
                        key={sess.id}
                        className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-white">{sess.clientName}</span>
                            <span className="text-[9px] font-mono bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/20">
                              SOLICITUD ACTIVA
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 space-y-1 font-mono bg-slate-900/60 p-2.5 rounded-lg border border-slate-850">
                            <div>• Estación: <span className="text-white font-bold">{sess.machineName}</span></div>
                            <div>• GPS Distancia: <span className={`${sess.gpsSuccess ? 'text-emerald-400' : 'text-red-400'} font-bold`}>{sess.gpsDistance ? `${sess.gpsDistance.toFixed(1)} metros` : 'Bypassed'}</span></div>
                            <div>• GPS Integridad: <span className="font-bold">{sess.gpsSuccess ? '✓ SEGURO (En Templo)' : '⚠ Desconocido'}</span></div>
                            <div>• Recompensa: <span className="text-emerald-400">+{sess.xpRewarded} XP</span> / <span className="text-yellow-400">+{sess.coinsRewarded}g</span></div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => onApproveSession(sess.id)}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            APROBAR COMPLETADO
                          </button>
                          <button
                            onClick={() => onRejectSession(sess.id)}
                            className="bg-slate-900 hover:bg-red-900/20 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 text-xs font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
                          >
                            RECHAZAR (TRAMPA)
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: Visual Routine Builder */}
          {activeTab === 'coach_routine_builder' && (
            <RoutineEditor
              exercises={EXERCISES}
              coachId={localProfile.id}
              coachName={localProfile.username}
              onCreateRoutine={onCreateRoutine}
            />
          )}

          {/* TAB 7: Business Owner Analytics Panel */}
          {activeTab === 'analytics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Atletas Registrados</span>
                  <span className="text-2xl font-black text-white">{players.length}</span>
                  <span className="text-[9px] text-emerald-400 font-mono mt-1">↑ 14% este mes</span>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Sesiones de Máquinas</span>
                  <span className="text-2xl font-black text-white">{activeSessions.length + 42}</span>
                  <span className="text-[9px] text-emerald-400 font-mono mt-1">↑ 8% promedio diario</span>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Tasa de Retención (RPG)</span>
                  <span className="text-2xl font-black text-white">92.4%</span>
                  <span className="text-[9px] text-emerald-400 font-mono mt-1">✓ Excelente compromiso</span>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Recaudación total de Gym</span>
                  <span className="text-2xl font-black text-amber-400">$3,420 USD</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-1">Facturación de Membresías</span>
                </div>
              </div>

              {/* Graphical distribution of exercise completions */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <h3 className="text-sm font-extrabold text-white">Consumo e Interacción de Máquinas</h3>
                  
                  {/* Custom SVG Bar Chart */}
                  <div className="h-44 bg-slate-950 rounded-xl border border-slate-850 p-4 flex flex-col justify-between">
                    <div className="flex-1 relative flex items-end justify-around">
                      {[
                        { group: 'Pecho', completions: 45, color: '#f87171' },
                        { group: 'Espalda', completions: 30, color: '#60a5fa' },
                        { group: 'Piernas', completions: 55, color: '#34d399' },
                        { group: 'Hombros', completions: 20, color: '#fb7185' },
                        { group: 'Brazos', completions: 38, color: '#a78bfa' },
                        { group: 'Cardio', completions: 28, color: '#facc15' }
                      ].map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-2 w-1/8">
                          <span className="text-[8px] font-mono text-slate-400">{item.completions}</span>
                          <div
                            style={{ height: `${item.completions * 1.5}px`, backgroundColor: item.color }}
                            className="w-5 rounded-t transition-all duration-1000"
                          ></div>
                          <span className="text-[9px] font-mono text-slate-500">{item.group}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Gym high-scores ranking list */}
                <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" /> Top Campeones del Templo
                  </h3>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {leaderboard.map((item, index) => (
                      <div
                        key={item.id}
                        className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-slate-500 w-4">{index + 1}.</span>
                          <div>
                            <span className="text-xs font-bold text-white block">{item.username}</span>
                            <span className="text-[9px] text-slate-500 block leading-none">{item.title}</span>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-black text-amber-400 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/20">
                          NVL {item.level}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: Admin Gym Machine QR registration list */}
          {activeTab === 'admin_machines' && (
            <div className="space-y-5">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-red-500" /> Gestión Central de Códigos QR de Máquinas
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">Registra nuevas estaciones o edita los rangos de tolerancia del GPS.</p>
                  </div>
                  <button className="bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer">
                    <Plus className="w-4 h-4" /> REGISTRAR MÁQUINA
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {GYM_MACHINES.map((machine) => (
                    <div
                      key={machine.id}
                      className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-white">{machine.name}</span>
                          <span className="text-[9px] font-mono bg-slate-800 px-2 py-0.5 rounded text-amber-400">
                            {machine.muscularGroup}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">{machine.description}</p>
                        
                        <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-850 text-[10px] font-mono text-slate-500 space-y-0.5">
                          <div>• QR Code: <span className="text-slate-300 font-bold">{machine.qrCode}</span></div>
                          <div>• GPS Lat: <span className="text-slate-300">{machine.latitude}</span></div>
                          <div>• GPS Lon: <span className="text-slate-300">{machine.longitude}</span></div>
                        </div>
                      </div>

                      <button
                        onClick={() => window.print()}
                        className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white text-xs font-bold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> IMPRIMIR CÓDIGO QR
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* RIGHT SIDEBAR: Server Live RPG chat */}
      <div className="xl:col-span-3 flex flex-col bg-slate-900/60 border border-slate-800 rounded-2xl p-4.5 min-h-[480px] xl:min-h-0 xl:h-full justify-between overflow-hidden">
        
        <div>
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3.5">
            <MessageSquare className="w-4.5 h-4.5 text-amber-500" />
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider">Chat Global del Gimnasio</h4>
          </div>

          <p className="text-[10px] text-slate-500 leading-normal mb-3">
            Interactúa con coaches y atletas activos entrenando en tu gimnasio en tiempo real.
          </p>
        </div>

        {/* Scrollable chat body */}
        <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 my-2 max-h-[300px] xl:max-h-none">
          {chatMessages.map((msg) => {
            const isSystem = msg.sender === 'Sistema';
            const isCoach = msg.senderRole === 'coach';
            const isAdmin = msg.senderRole === 'admin';

            let roleBadge = "Atleta";
            let roleStyle = "bg-slate-900 text-slate-400 border-slate-800";

            if (isSystem) {
              roleBadge = "SISTEMA";
              roleStyle = "bg-amber-500/10 text-amber-400 border-amber-500/20";
            } else if (isCoach) {
              roleBadge = "COACH";
              roleStyle = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
            } else if (isAdmin) {
              roleBadge = "ADMIN";
              roleStyle = "bg-red-500/10 text-red-400 border-red-500/20";
            }

            return (
              <div key={msg.id} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[8px] font-mono font-black border px-1 py-0.2 rounded ${roleStyle}`}>
                    {roleBadge}
                  </span>
                  <span className={`text-[11px] font-bold ${isSystem ? 'text-amber-400' : 'text-slate-200'}`}>
                    {msg.sender}
                  </span>
                  <span className="text-[8px] text-slate-600 font-mono">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60 leading-normal">
                  {msg.text}
                </p>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Send message form */}
        <form onSubmit={handleSendChat} className="flex gap-2 border-t border-slate-800/80 pt-3.5 mt-2">
          <input
            type="text"
            placeholder="Mensaje global..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            maxLength={100}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500 placeholder-slate-600"
          />
          <button
            type="submit"
            className="p-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition-all flex items-center justify-center cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>

      </div>
    </div>
  );
}
