import React, { useState } from 'react';
import { UserRole, AvatarSex, BodyType } from '../types';
import { Shield, Flame, Activity, Award, Dumbbell, User, Eye, EyeOff } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (username: string, pass: string) => void;
  onRegister: (
    username: string,
    pass: string,
    role: UserRole,
    sex: AvatarSex,
    bodyType: BodyType
  ) => void;
  authError: string | null;
  loading: boolean;
}

export default function AuthScreen({ onLogin, onRegister, authError, loading }: AuthScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // GymQuest Registration Customization States
  const [selectedRole, setSelectedRole] = useState<UserRole>('client');
  const [selectedSex, setSelectedSex] = useState<AvatarSex>('Male');
  const [selectedBodyType, setSelectedBodyType] = useState<BodyType>('normal');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    if (isRegister) {
      onRegister(username, password, selectedRole, selectedSex, selectedBodyType);
    } else {
      onLogin(username, password);
    }
  };

  const bodyTypesConfig = [
    { id: 'very_skinny', label: 'Muy Delgado', desc: 'Metabolismo ultra rápido' },
    { id: 'skinny', label: 'Delgado', desc: 'Fácil definición muscular' },
    { id: 'normal', label: 'Equilibrado', desc: 'Punto de partida estándar' },
    { id: 'overweight', label: 'Sobrepeso', desc: 'Mayor fuerza base inicial' },
    { id: 'obese', label: 'Endomorfo', desc: 'Máximo potencial de masa' },
    { id: 'athletic', label: 'Atlético', desc: 'Condición física óptima' }
  ];

  const rolesConfig = [
    { id: 'client', label: 'Atleta (Cliente)', desc: 'Entrena, escanea máquinas, gana nivel y personaliza tu avatar.', icon: <Dumbbell className="w-5 h-5 text-amber-500" /> },
    { id: 'coach', label: 'Entrenador (Coach)', desc: 'Crea rutinas, supervisa alumnos y valida códigos QR en tiempo real.', icon: <Activity className="w-5 h-5 text-emerald-500" /> },
    { id: 'owner', label: 'Propietario de Gym', desc: 'Administra estadísticas de retención, ganancias e ingresos.', icon: <Award className="w-5 h-5 text-purple-500" /> },
    { id: 'admin', label: 'Administrador Global', desc: 'Control total de las bases de datos de máquinas y usuarios.', icon: <Shield className="w-5 h-5 text-red-500" /> }
  ];

  // Quick Demo Access buttons for easy testing in AI Studio
  const handleQuickAccess = (demoUser: string, demoPass: string) => {
    setUsername(demoUser);
    setPassword(demoPass);
    onLogin(demoUser, demoPass);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background visual ambiance */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.06),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.06),transparent_50%)] pointer-events-none"></div>
      
      {/* Imposing background grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none"></div>

      <div className="w-full max-w-4xl bg-slate-900/80 border border-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 backdrop-blur-md z-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Visual Ambience & Fast Demo Login */}
        <div className="md:col-span-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0 md:pr-8">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3.5 mb-3">
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
                <Flame className="w-8 h-8 animate-pulse" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans uppercase">
                  Gym<span className="text-amber-500">Quest</span>
                </h1>
                <p className="text-xs text-slate-400 tracking-wider font-mono">RPG GYM GAMIFICATION</p>
              </div>
            </div>
            
            <p className="text-sm text-slate-300 leading-relaxed mt-4">
              Convierte el sudor en puntos de experiencia. Entrena en tu gimnasio real, escanea códigos QR certificados, evita trampas con validación GPS y de entrenadores, y evoluciona tu avatar en tiempo real.
            </p>
          </div>

          {/* Quick Access Area for easy grading / testing */}
          <div className="mt-8 pt-6 border-t border-slate-800/80">
            <p className="text-xs font-mono uppercase text-amber-500/80 tracking-widest mb-3 text-center md:text-left">
              ⚡ Acceso Rápido Demo (1-Click)
            </p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleQuickAccess('JuanFit', 'juan123')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-950 rounded-xl text-left transition-all group"
              >
                <div>
                  <span className="text-xs font-bold text-slate-200 block group-hover:text-amber-400 transition-colors">JuanFit</span>
                  <span className="text-[10px] text-slate-500 block">Atleta (Nivel 2)</span>
                </div>
                <Dumbbell className="w-4 h-4 text-slate-500 group-hover:text-amber-500 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickAccess('Coach Carlos', 'coach123')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-950 rounded-xl text-left transition-all group"
              >
                <div>
                  <span className="text-xs font-bold text-slate-200 block group-hover:text-emerald-400 transition-colors">Coach Carlos</span>
                  <span className="text-[10px] text-slate-500 block">Entrenador (Nivel 20)</span>
                </div>
                <Activity className="w-4 h-4 text-slate-500 group-hover:text-emerald-500 transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickAccess('Administrador', 'admin123')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 hover:border-red-500/50 hover:bg-slate-950 rounded-xl text-left transition-all group"
              >
                <div>
                  <span className="text-xs font-bold text-slate-200 block group-hover:text-red-400 transition-colors">Administrador</span>
                  <span className="text-[10px] text-slate-500 block">Dueño de Gimnasio / Global</span>
                </div>
                <Shield className="w-4 h-4 text-slate-500 group-hover:text-red-500 transition-colors" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Active Form with deep RPG customizations */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Form Toggle Tabs */}
            <div className="flex border-b border-slate-800 pb-3">
              <button
                type="button"
                onClick={() => setIsRegister(false)}
                className={`flex-1 py-1.5 text-center font-bold text-sm transition-all border-b-2 -mb-3 ${
                  !isRegister ? 'border-amber-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Ingresar a la Forja
              </button>
              <button
                type="button"
                onClick={() => setIsRegister(true)}
                className={`flex-1 py-1.5 text-center font-bold text-sm transition-all border-b-2 -mb-3 ${
                  isRegister ? 'border-amber-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Crear Personaje
              </button>
            </div>

            {/* Inputs: Username & Password */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-1.5">
                  Nombre de Personaje / Usuario
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. ConanFit"
                    maxLength={16}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-1.5">
                  Contraseña de progreso
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Escribe tu contraseña secreta"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Registration specific fields: Role, Sex, Body Type */}
            {isRegister && (
              <div className="space-y-4 pt-2 max-h-[280px] overflow-y-auto pr-1">
                
                {/* 1. RPG Role Selection */}
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-2">
                    1. Elige tu Rol de Destino
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {rolesConfig.map((role) => (
                      <button
                        type="button"
                        key={role.id}
                        onClick={() => setSelectedRole(role.id as UserRole)}
                        className={`p-2.5 rounded-xl border text-left flex gap-3 transition-all ${
                          selectedRole === role.id
                            ? 'border-amber-500 bg-amber-500/5 text-white'
                            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-400'
                        }`}
                      >
                        <div className="mt-0.5">{role.icon}</div>
                        <div>
                          <span className="font-bold text-xs block text-slate-200">{role.label}</span>
                          <span className="text-[10px] text-slate-500 block leading-tight mt-0.5">{role.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Avatar Sex */}
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-2">
                    2. Género del Avatar
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Male', 'Female'] as AvatarSex[]).map((sex) => (
                      <button
                        type="button"
                        key={sex}
                        onClick={() => setSelectedSex(sex)}
                        className={`py-2 px-3 rounded-xl border font-bold text-xs transition-all text-center ${
                          selectedSex === sex
                            ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        {sex === 'Male' ? 'Hombre' : 'Mujer'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Initial Body Type */}
                <div>
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 block mb-2">
                    3. Contextura Física Inicial (Evoluciona al entrenar!)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {bodyTypesConfig.map((bt) => (
                      <button
                        type="button"
                        key={bt.id}
                        onClick={() => setSelectedBodyType(bt.id as BodyType)}
                        className={`p-2 rounded-xl border text-left transition-all ${
                          selectedBodyType === bt.id
                            ? 'border-amber-500 bg-amber-500/5 text-white'
                            : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-400'
                        }`}
                      >
                        <span className="font-bold text-xs block text-slate-200">{bt.label}</span>
                        <span className="text-[9px] text-slate-500 block mt-0.5">{bt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Error notifications */}
            {authError && (
              <div className="p-3 bg-red-950/40 border border-red-900/60 text-red-200 text-xs rounded-xl text-center">
                ⚠️ {authError}
              </div>
            )}

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-black py-3 rounded-xl text-sm uppercase tracking-widest transition-all shadow-lg shadow-amber-500/10 cursor-pointer"
            >
              {loading ? 'Preparando la Forja...' : isRegister ? 'Forjar Nuevo Atleta' : 'Iniciar Sesión RPG'}
            </button>

          </form>

          {/* Footer details */}
          <div className="text-center text-[10px] text-slate-500 mt-5 border-t border-slate-800/60 pt-3">
            GymQuest de grado AAA. Conexión WebSocket automatizada. IA impulsada por Gemini para generación inteligente de misiones de hipertrofia.
          </div>
        </div>

      </div>
    </div>
  );
}
