import { useState, useEffect } from 'react';
import {
  GymQuestProfile,
  ChatMessage,
  TrainingSession,
  UserRole,
  AvatarSex,
  BodyType,
  Routine
} from './types';
import AuthScreen from './components/AuthScreen';
import GameUI from './components/GameUI';
import { Wifi, WifiOff, Dumbbell, Sparkles } from 'lucide-react';

export default function App() {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Core GymQuest synchronized states
  const [localPlayerId, setLocalPlayerId] = useState<string | null>(null);
  const [players, setPlayers] = useState<GymQuestProfile[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<TrainingSession[]>([]);
  const [activeSessions, setActiveSessions] = useState<TrainingSession[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  // System notification banner
  const [globalNotification, setGlobalNotification] = useState<string | null>(null);

  const localProfile = players.find((p) => p.id === localPlayerId);

  // Fetch routines helper
  const fetchRoutines = async () => {
    try {
      const res = await fetch('/api/routines');
      if (res.ok) {
        const data = await res.json();
        setRoutines(data);
      }
    } catch (err) {
      console.error('Error fetching routines:', err);
    }
  };

  // Fetch routines on mount
  useEffect(() => {
    fetchRoutines();
  }, []);

  // Connect and maintain WebSocket Session
  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimeout: any;

    const connect = () => {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}`;
      
      console.log(`[WS] Connecting to GymQuest RPG Server at ${wsUrl}`);
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('[WS] Connection established.');
        setConnected(true);
        setSocket(ws);

        // If we were already logged in, re-authenticate immediately on socket
        if (localPlayerId) {
          const storedProfile = players.find(p => p.id === localPlayerId);
          ws.send(JSON.stringify({
            type: 'login',
            payload: { username: storedProfile ? storedProfile.username : localPlayerId }
          }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          const { type, payload } = message;

          if (type === 'auth_success') {
            const { username, profile } = payload;
            setLocalPlayerId(profile.id);
            setAuthError(null);
            setLoading(false);
            showNotification(`⚔️ ¡Sincronizado! Personaje [${username}] listo.`);
          }

          else if (type === 'auth_error') {
            setAuthError(payload);
            setLoading(false);
          }

          else if (type === 'game_state') {
            const { players: serverPlayers, pendingApprovals: serverPending, activeSessions: serverActive, chatMessages: serverChat } = payload;
            setPlayers(serverPlayers || []);
            setPendingApprovals(serverPending || []);
            setActiveSessions(serverActive || []);
            setChatMessages(serverChat || []);
          }

          else if (type === 'session_approved') {
            const { xp, coins, profile } = payload;
            showNotification(`🏆 ¡Entrenamiento Aprobado! Ganaste +${xp} EXP y +${coins} Monedas.`);
            // Update individual local player cache
            setPlayers(prev => prev.map(p => p.id === profile.id ? profile : p));
          }

          else if (type === 'session_rejected') {
            showNotification(`⚠️ Tu sesión de entrenamiento fue rechazada por el entrenador.`);
          }

          else if (type === 'notification') {
            showNotification(payload.text);
          }

        } catch (err) {
          console.error('[WS] Error parsing incoming message:', err);
        }
      };

      ws.onclose = () => {
        console.warn('[WS] Socket closed. Reconnecting in 3s...');
        setConnected(false);
        setSocket(null);
        reconnectTimeout = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error('[WS] Error:', err);
        ws.close();
      };
    };

    connect();

    return () => {
      ws?.close();
      clearTimeout(reconnectTimeout);
    };
  }, [localPlayerId]);

  // Sync login on active socket connection
  useEffect(() => {
    if (socket && socket.readyState === WebSocket.OPEN && localPlayerId) {
      const storedProfile = players.find(p => p.id === localPlayerId);
      socket.send(JSON.stringify({
        type: 'login',
        payload: { username: storedProfile ? storedProfile.username : localPlayerId }
      }));
    }
  }, [socket, connected, localPlayerId]);

  const showNotification = (text: string) => {
    setGlobalNotification(text);
    setTimeout(() => {
      setGlobalNotification((prev) => (prev === text ? null : prev));
    }, 4500);
  };

  // REST HTTP Auth Operations
  const handleLogin = async (username: string, pass: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: pass }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Error de login.');
        setLoading(false);
        return;
      }

      const { profile } = data;
      setLocalPlayerId(profile.id);
      setLoading(false);
      showNotification(`⚔️ ¡Sincronizado! Personaje [${profile.username}] listo.`);

      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          type: 'login',
          payload: { username: profile.username }
        }));
      }
    } catch (err) {
      setAuthError('Error de red al conectar.');
      setLoading(false);
    }
  };

  const handleRegister = async (
    username: string,
    pass: string,
    role: UserRole,
    sex: AvatarSex,
    bodyType: BodyType
  ) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: pass, role, sex, bodyType }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Error de registro.');
        setLoading(false);
        return;
      }

      const { profile } = data;
      setLocalPlayerId(profile.id);
      setLoading(false);
      showNotification(`✨ ¡Atleta Creado! Bienvenido al Templo, ${profile.username}.`);

      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
          type: 'login',
          payload: { username: profile.username }
        }));
      }
    } catch (err) {
      setAuthError('Error de red al registrar.');
      setLoading(false);
    }
  };

  // WebSocket Message Wrappers
  const handleAllocateStat = (statName: string) => {
    socket?.send(JSON.stringify({ type: 'allocate_stat', payload: { statName } }));
  };

  const handleBuySkin = (skinId: string) => {
    socket?.send(JSON.stringify({ type: 'buy_skin', payload: { skinId } }));
  };

  const handleEquipSkin = (type: string, id: string) => {
    socket?.send(JSON.stringify({ type: 'equip_skin', payload: { type, id } }));
  };

  const handleSelectTitle = (title: string) => {
    socket?.send(JSON.stringify({ type: 'select_title', payload: { title } }));
  };

  const handleStartSession = (machineId: string, lat?: number, lon?: number) => {
    socket?.send(JSON.stringify({ type: 'start_session', payload: { machineId, userLatitude: lat, userLongitude: lon } }));
  };

  const handleRequestVerification = () => {
    socket?.send(JSON.stringify({ type: 'request_verification', payload: {} }));
  };

  const handleApproveSession = (sessionId: string) => {
    socket?.send(JSON.stringify({ type: 'approve_session', payload: { sessionId, coachName: localProfile?.username } }));
  };

  const handleRejectSession = (sessionId: string) => {
    socket?.send(JSON.stringify({ type: 'reject_session', payload: { sessionId, coachName: localProfile?.username } }));
  };

  const handleUpdateMeasurements = (weight: number, height: number, imc: number, bodyFat: number, muscleMass: number) => {
    socket?.send(JSON.stringify({ type: 'update_measurements', payload: { weight, height, imc, bodyFat, muscleMass } }));
  };

  const handleCreateRoutine = async (routineData: any) => {
    try {
      const res = await fetch('/api/routines/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(routineData),
      });
      if (res.ok) {
        showNotification('📋 ¡Rutina creada exitosamente y guardada en base de datos!');
        await fetchRoutines();
      }
    } catch (err) {
      showNotification('❌ Error de red al guardar la rutina.');
    }
  };

  const handleGenerateAiRoutine = async (aiData: any) => {
    try {
      const res = await fetch('/api/routines/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification(`🤖 ¡AI Coach conjuró tu nueva rutina: "${data.routine.name}"!`);
        await fetchRoutines();
      } else {
        showNotification('❌ Error al procesar rutina con Gemini AI.');
      }
    } catch (err) {
      showNotification('❌ Error al conectar con el servidor de IA.');
    }
  };

  const handleAssignRoutine = (clientId: string, routineId: string) => {
    socket?.send(JSON.stringify({ type: 'assign_routine', payload: { clientId, routineId } }));
    showNotification('📋 ¡Rutina asignada con éxito!');
  };

  const handleSendChat = (text: string) => {
    socket?.send(JSON.stringify({ type: 'chat', payload: { text } }));
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-white">
      {/* Dynamic Global Notifications Banner overlay */}
      {globalNotification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 font-black text-xs px-5 py-3 rounded-2xl shadow-xl z-50 flex items-center gap-2 border border-amber-300 animate-slide-down">
          <Sparkles className="w-4 h-4 text-slate-950 animate-spin" />
          <span>{globalNotification}</span>
        </div>
      )}

      {/* Main Header */}
      <header className="bg-slate-900/40 border-b border-slate-800 p-4 sticky top-0 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white uppercase leading-none">
                Gym<span className="text-amber-500">Quest</span>
              </h1>
              <span className="text-[9px] text-slate-500 tracking-widest font-mono uppercase leading-none mt-0.5 block">RPGMate</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Server connection diagnostic badging */}
            <div className="flex items-center gap-1.5 text-xs font-mono">
              {connected ? (
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-500/5 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                  <Wifi className="w-3.5 h-3.5" /> ONLINE
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-red-400 font-bold bg-red-500/5 border border-red-500/20 px-2.5 py-1 rounded-full animate-pulse">
                  <WifiOff className="w-3.5 h-3.5" /> RECONNECTING
                </span>
              )}
            </div>

            {/* Logout/Exit option */}
            {localPlayerId && (
              <button
                onClick={() => setLocalPlayerId(null)}
                className="text-xs font-mono font-bold text-slate-500 hover:text-white transition-colors border border-slate-800 px-3 py-1.5 rounded-xl bg-slate-950/40"
              >
                CERRAR SESIÓN
              </button>
            )}
          </div>
        </div>
      </header>

      {/* App Body Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 flex flex-col min-h-0">
        {!localPlayerId ? (
          <AuthScreen
            onLogin={handleLogin}
            onRegister={handleRegister}
            authError={authError}
            loading={loading}
          />
        ) : (
          <GameUI
            localPlayerId={localPlayerId}
            players={players}
            pendingApprovals={pendingApprovals}
            activeSessions={activeSessions}
            chatMessages={chatMessages}
            routines={routines}
            onAllocateStat={handleAllocateStat}
            onBuySkin={handleBuySkin}
            onEquipSkin={handleEquipSkin}
            onSelectTitle={handleSelectTitle}
            onStartSession={handleStartSession}
            onRequestVerification={handleRequestVerification}
            onApproveSession={handleApproveSession}
            onRejectSession={handleRejectSession}
            onUpdateMeasurements={handleUpdateMeasurements}
            onCreateRoutine={handleCreateRoutine}
            onGenerateAiRoutine={handleGenerateAiRoutine}
            onAssignRoutine={handleAssignRoutine}
            onSendChat={handleSendChat}
          />
        )}
      </main>
    </div>
  );
}
