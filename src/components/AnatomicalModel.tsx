import React, { useState, useEffect } from 'react';
import { Play, RotateCcw } from 'lucide-react';

interface AnatomicalModelProps {
  primaryMuscle: string;
  secondaryMuscles: string[];
  animationType?: string; // e.g. 'bench_press', 'squat', 'biceps_curl', 'running', 'pull_up', 'deadlift'
  userSex?: 'Male' | 'Female';
}

export default function AnatomicalModel({ primaryMuscle, secondaryMuscles, animationType, userSex = 'Male' }: AnatomicalModelProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [frame, setFrame] = useState(0);
  const [selectedSex, setSelectedSex] = useState<'Male' | 'Female'>(userSex);

  // Sync sex with user profile if it updates
  useEffect(() => {
    setSelectedSex(userSex);
  }, [userSex]);

  // Simple rhythmic animation tick for movement (simulating mechanical execution!)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setFrame((prev) => (prev + 1) % 40);
    }, 40);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Map Spanish names to anatomical diagram parts
  const muscleMap: Record<string, string> = {
    'Pecho': 'chest',
    'Espalda': 'lats',
    'Piernas': 'quads',
    'Hombros': 'deltoids',
    'Brazos': 'biceps',
    'Core': 'abs',
    'Cardio': 'cardio',
    'Tríceps': 'triceps',
    'Glúteos': 'glutes',
    'Femoral': 'hamstrings',
    'Antebrazos': 'forearms',
    'Hombro Anterior': 'deltoids',
    'Hombro Posterior': 'deltoids',
    'Músculos secundarios': 'lats'
  };

  const getMuscleColor = (muscleName: string) => {
    const mapped = muscleMap[muscleName];
    if (muscleName === primaryMuscle || mapped === muscleMap[primaryMuscle]) {
      return '#ef4444'; // Red-500 (Primary muscle active)
    }
    if (secondaryMuscles.some(sm => sm === muscleName || muscleMap[sm] === mapped)) {
      return '#fb923c'; // Orange-400 (Secondary muscle active)
    }
    return '#334155'; // Gray-700 (Inactive muscle)
  };

  // Calculate dynamic movement offset using sine waves to simulate workouts
  let verticalMove = 0;
  let chestContraction = 1;
  let bicepsSwell = 1;
  let legBend = 0;

  if (isPlaying) {
    const rad = (frame / 40) * Math.PI * 2;
    const wave = Math.sin(rad); // oscillates between -1 and 1

    if (animationType === 'bench_press') {
      verticalMove = wave * 6; // hands moving up/down
      chestContraction = 1 - (wave * 0.08);
    } else if (animationType === 'squat') {
      verticalMove = wave * 10; // crouching down/up
      legBend = (wave + 1) * 6;
    } else if (animationType === 'biceps_curl') {
      bicepsSwell = 1 + (wave * 0.15);
      verticalMove = wave * 8;
    } else if (animationType === 'running') {
      verticalMove = Math.sin(rad * 2) * 3; // jogging bounce
      legBend = Math.sin(rad) * 4;
    } else if (animationType === 'deadlift') {
      verticalMove = (wave + 1) * 8; // hip hinge bending
    } else {
      verticalMove = wave * 2; // general idle breath
    }
  }

  const isMale = selectedSex === 'Male';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-5 items-center relative overflow-hidden">
      {/* Visual Simulation Control Toolbar */}
      <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
        {/* Gender selector */}
        <div className="flex bg-slate-950/80 rounded-lg p-0.5 border border-slate-800 text-[10px] font-mono">
          <button
            type="button"
            onClick={() => setSelectedSex('Male')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer font-bold ${
              isMale ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            HOMBRE ♂
          </button>
          <button
            type="button"
            onClick={() => setSelectedSex('Female')}
            className={`px-2 py-0.5 rounded transition-all cursor-pointer font-bold ${
              !isMale ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
            }`}
          >
            MUJER ♀
          </button>
        </div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1 cursor-pointer ${
            isPlaying ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-slate-950 border-slate-800 text-slate-400'
          }`}
          title={isPlaying ? 'Pausar simulación' : 'Reproducir simulación'}
        >
          <Play className={`w-3.5 h-3.5 ${isPlaying ? 'animate-pulse' : ''}`} />
          <span>{isPlaying ? 'ANIMADO' : 'ESTÁTICO'}</span>
        </button>
      </div>

      {/* SVG Anatomical Model */}
      <div className="relative w-full aspect-[1/1.2] max-w-[160px] flex items-center justify-center bg-slate-950/40 rounded-xl border border-slate-800/40 p-2">
        <svg viewBox="0 0 100 120" className="w-full h-full">
          {/* SKELETAL AXIS & MOTION PATHS */}
          <g opacity="0.1" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2,2">
            <line x1="50" y1="5" x2="50" y2="115" />
            <line x1="5" y1="60" x2="95" y2="60" />
            {animationType === 'bench_press' && <path d="M30 40 Q50 65 70 40" fill="none" />}
            {animationType === 'squat' && <path d="M50 30 L50 80" fill="none" />}
          </g>

          {/* ANATOMICAL MANNEQUIN GROUP with motion transform */}
          <g transform={`translate(0, ${animationType === 'squat' || animationType === 'deadlift' ? verticalMove * 0.4 : 0})`}>
            {/* FEMALE HAIR BUN */}
            {!isMale && (
              <circle cx="50" cy="13" r="3" fill="#334155" />
            )}

            {/* Head */}
            <circle cx="50" cy={isMale ? '22' : '21'} r={isMale ? '6' : '5.5'} fill="#475569" />

            {/* Traps & Shoulders */}
            {isMale ? (
              <path d="M 40 33 L 50 28 L 60 33 L 64 38 L 36 38 Z" fill={getMuscleColor('Hombros')} />
            ) : (
              <path d="M 42 33 L 50 29 L 58 33 L 61 38 L 39 38 Z" fill={getMuscleColor('Hombros')} />
            )}

            {/* Chest (Pectoral) */}
            {isMale ? (
              <g transform={`scale(${chestContraction}, 1) translate(${(1-chestContraction)*-50}, 0)`}>
                <path d="M 39 39 L 49 39 L 49 48 L 37 46 Z" fill={getMuscleColor('Pecho')} />
                <path d="M 61 39 L 51 39 L 51 48 L 63 46 Z" fill={getMuscleColor('Pecho')} strokeWidth="0.5" />
              </g>
            ) : (
              <g transform={`scale(${chestContraction}, 1) translate(${(1-chestContraction)*-50}, 0)`}>
                {/* Curved feminine breasts outline for biomechanical focus */}
                <path d="M 40 39 Q 47 40 49 47 L 38 45 Z" fill={getMuscleColor('Pecho')} />
                <path d="M 60 39 Q 53 40 51 47 L 62 45 Z" fill={getMuscleColor('Pecho')} />
              </g>
            )}

            {/* Abdominals (Core) */}
            {isMale ? (
              <rect x="44" y="49" width="12" height="15" fill={getMuscleColor('Core')} rx="1" />
            ) : (
              <rect x="45.5" y="49" width="9" height="15" fill={getMuscleColor('Core')} rx="1" />
            )}
            
            {/* Abs details */}
            <g stroke="#0f172a" strokeWidth="0.75" opacity="0.3">
              <line x1={isMale ? '45' : '46.5'} y1="54" x2={isMale ? '55' : '53.5'} y2="54" />
              <line x1={isMale ? '45' : '46.5'} y1="59" x2={isMale ? '55' : '53.5'} y2="59" />
              <line x1="50" y1="49" x2="50" y2="64" />
            </g>

            {/* Deltoids / Shoulder caps */}
            <circle cx={isMale ? '34' : '36'} cy="37" r={isMale ? '4' : '3.2'} fill={getMuscleColor('Hombros')} />
            <circle cx={isMale ? '66' : '64'} cy="37" r={isMale ? '4' : '3.2'} fill={getMuscleColor('Hombros')} />

            {/* Biceps (Arm upper) */}
            <g transform={`translate(0, ${animationType === 'biceps_curl' || animationType === 'bench_press' ? verticalMove * 0.2 : 0})`}>
              <rect 
                x={isMale ? '29' : '31.5'} 
                y="38" 
                width={isMale ? '5' : '4'} 
                height="11" 
                fill={getMuscleColor('Brazos')} 
                rx={isMale ? '2.5' : '2'} 
                transform={`scale(${bicepsSwell}, 1) translate(${(1-bicepsSwell)*-(isMale ? 29 : 31.5)}, 0)`} 
              />
              <rect 
                x={isMale ? '66' : '64.5'} 
                y="38" 
                width={isMale ? '5' : '4'} 
                height="11" 
                fill={getMuscleColor('Brazos')} 
                rx={isMale ? '2.5' : '2'} 
                transform={`scale(${bicepsSwell}, 1) translate(${(1-bicepsSwell)*-(isMale ? 66 : 64.5)}, 0)`} 
              />
            </g>

            {/* Forearms */}
            <rect x={isMale ? '27' : '29.5'} y="49" width={isMale ? '4' : '3.2'} height="11" fill={getMuscleColor('Antebrazos')} rx="2" />
            <rect x={isMale ? '69' : '67.3'} y="49" width={isMale ? '4' : '3.2'} height="11" fill={getMuscleColor('Antebrazos')} rx="2" />

            {/* Back (Lats/Dorsales) */}
            {isMale ? (
              <g>
                <path d="M 36 39 L 44 42 L 44 54 L 35 45 Z" fill={getMuscleColor('Espalda')} opacity="0.9" />
                <path d="M 64 39 L 56 42 L 56 54 L 65 45 Z" fill={getMuscleColor('Espalda')} opacity="0.9" />
              </g>
            ) : (
              <g>
                <path d="M 38 39 L 45 42 L 45 54 L 37 45 Z" fill={getMuscleColor('Espalda')} opacity="0.9" />
                <path d="M 62 39 L 55 42 L 55 54 L 63 45 Z" fill={getMuscleColor('Espalda')} opacity="0.9" />
              </g>
            )}

            {/* Hips & Glutes */}
            {isMale ? (
              <path d="M 42 64 L 58 64 L 56 75 L 44 75 Z" fill={getMuscleColor('Glúteos')} />
            ) : (
              <path d="M 44 64 L 56 64 L 60 75 L 40 75 Z" fill={getMuscleColor('Glúteos')} />
            )}

            {/* Legs (Quads) with dynamic knee bending */}
            <g transform={`translate(0, ${legBend * 0.1})`}>
              {/* Left thigh */}
              <rect x={isMale ? '40' : '41'} y="75" width={isMale ? '7' : '6'} height="16" fill={getMuscleColor('Piernas')} rx="3" />
              {/* Right thigh */}
              <rect x={isMale ? '53' : '53'} y="75" width={isMale ? '7' : '6'} height="16" fill={getMuscleColor('Piernas')} rx="3" />
              
              {/* Calves */}
              <rect x={isMale ? '39.5' : '40.5'} y="91" width={isMale ? '5.5' : '4.5'} height="15" fill={getMuscleColor('Piernas')} rx="2.5" opacity="0.85" />
              <rect x={isMale ? '55' : '55'} y="91" width={isMale ? '5.5' : '4.5'} height="15" fill={getMuscleColor('Piernas')} rx="2.5" opacity="0.85" />
            </g>
          </g>
        </svg>
      </div>

      {/* Anatomy Explanation & Muscle List */}
      <div className="flex-1 space-y-2.5 w-full">
        <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">Enfoque Biomecánico</h4>
        <p className="text-sm font-bold text-white leading-tight">Modelo {isMale ? 'Masculino' : 'Femenino'} de Estimulación</p>
        
        <div className="space-y-1.5 pt-1.5">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-xs text-slate-300 font-semibold">Motor Principal: <span className="text-red-400 font-extrabold">{primaryMuscle}</span></span>
          </div>

          {secondaryMuscles.length > 0 && (
            <div className="flex items-start gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-400 mt-0.5"></span>
              <span className="text-xs text-slate-400">Estabilizadores: <span className="text-orange-300 font-medium">{secondaryMuscles.join(', ')}</span></span>
            </div>
          )}

          <div className="text-[11px] text-slate-500 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/50 mt-2">
            {animationType === 'bench_press' && "La fase concéntrica comprime las fibras del pectoral mayor, mientras los deltoides anteriores y tríceps asisten en el bloqueo superior."}
            {animationType === 'squat' && "Demanda máxima en cuádriceps, glúteo mayor y erector de la columna para empujar en plano vertical contra gravedad."}
            {animationType === 'biceps_curl' && "Aislamiento directo del bíceps braquial con reclutamiento menor del supinador largo en fase de supinación."}
            {animationType === 'deadlift' && "Estimulación total de la cadena posterior, demandando contracción isométrica dorsal profunda y empuje isquiotibial."}
            {animationType === 'running' && "Acondicionamiento cardiopulmonar con impacto de fuerza excéntrica en pantorrillas e impulso cíclico coordinado."}
            {!animationType && "Se resalta la cadena cinética requerida. Mantén el core firme para evitar desalineación lumbar."}
          </div>
        </div>
      </div>
    </div>
  );
}
