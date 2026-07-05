import React from 'react';
import { GymQuestProfile } from '../types';
import { Sparkles, Trophy, Dumbbell, ShieldAlert, Activity } from 'lucide-react';

interface AvatarVisualizerProps {
  profile: GymQuestProfile;
}

export default function AvatarVisualizer({ profile }: AvatarVisualizerProps) {
  const { sex, bodyType, level, title, stats, equipment } = profile;

  // Determine size scaling factors based on RPG Stats and Body Type
  // Str swells shoulders/chest/arms. End/Agi keeps it slim. Vit increases thickness.
  const strFactor = 1 + (stats.str * 0.015);
  const vitFactor = 1 + (stats.vit * 0.01);
  const endFactor = 1 - (stats.end * 0.005);

  // Define SVG dimension modifications based on body types
  let chestWidth = 60 * strFactor;
  let waistWidth = 48 * vitFactor * endFactor;
  let shoulderWidth = 90 * strFactor;
  let armWidth = 14 * strFactor;
  let legWidth = 18 * (1 + (stats.str * 0.01));

  // Visual offsets/colors according to equipment
  const skinColor = '#fed7aa'; // healthy tan
  const hairColor = equipment.hairColor || '#475569';
  
  let outfitColor = '#f59e0b'; // Amber-500
  if (equipment.outfit === 'cyberpunk_suit') outfitColor = '#06b6d4'; // Cyan
  else if (equipment.outfit === 'gladiator_armor') outfitColor = '#b91c1c'; // Red-700
  else if (equipment.outfit === 'golden_suit') outfitColor = '#facc15'; // Yellow-400

  // Body Type description labels
  const bodyLabels: Record<string, string> = {
    very_skinny: 'Ectomorfo Delgado',
    skinny: 'Magro en Desarrollo',
    normal: 'Físico Balanceado',
    overweight: 'Volumen de Fuerza',
    obese: 'Hipertrofia Endomorfa',
    athletic: 'Semi-Dios del Templo'
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex flex-col items-center relative overflow-hidden h-full">
      {/* Radiant energy background according to equipped outfit / aura */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full filter blur-3xl pointer-events-none opacity-20 transition-all duration-700 ${
        equipment.accessory === 'fire_aura' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
      }`}></div>

      {/* Floating Sparkles indicator if very high level */}
      {level >= 10 && (
        <div className="absolute top-4 right-4 flex items-center gap-1 bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 text-[10px] font-mono tracking-widest animate-pulse">
          <Sparkles className="w-3 h-3" /> ATLETA LEGENDARIO
        </div>
      )}

      {/* Active Equip Badge */}
      <div className="text-center mb-4">
        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block">Título Equipado</span>
        <h3 className="text-lg font-extrabold text-amber-400 drop-shadow font-sans">
          ⚔️ "{title}"
        </h3>
        <p className="text-xs text-slate-400 font-mono mt-0.5">{bodyLabels[bodyType] || 'Iniciado'}</p>
      </div>

      {/* Interactive Avatar SVG Drawing */}
      <div className="relative w-full aspect-[4/5] max-w-[220px] bg-slate-900/60 rounded-xl border border-slate-800/80 p-4 flex items-center justify-center">
        
        {/* Dynamic Glow aura accessory */}
        {equipment.accessory === 'fire_aura' && (
          <div className="absolute inset-4 rounded-xl border-2 border-red-500/20 animate-ping pointer-events-none"></div>
        )}

        <svg viewBox="0 0 200 250" className="w-full h-full drop-shadow-[0_0_15px_rgba(245,158,11,0.15)]">
          {/* 1. Fire Aura particles if equipped */}
          {equipment.accessory === 'fire_aura' && (
            <g className="animate-pulse">
              <circle cx="100" cy="120" r="75" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,5" opacity="0.3" />
              <circle cx="100" cy="120" r="85" fill="none" stroke="#f97316" strokeWidth="1" strokeDasharray="3,8" opacity="0.15" />
            </g>
          )}

          {/* 2. Head / Face */}
          {/* Neck */}
          <rect x="94" y="58" width="12" height="15" fill={skinColor} rx="2" />
          {/* Head */}
          <circle cx="100" cy="46" r="16" fill={skinColor} />
          {/* Hair style & hair color */}
          {equipment.hairStyle === 'mohawk' && (
            <path d="M96,28 Q100,20 104,28 Q100,26 96,28 Z" fill={hairColor} />
          )}
          {equipment.hairStyle === 'long' && (
            <path d="M84,40 Q100,20 116,40 L116,58 L110,58 L100,42 L90,58 L84,58 Z" fill={hairColor} />
          )}
          {equipment.hairStyle === 'spiky' && (
            <path d="M86,36 L94,26 L100,32 L106,26 L114,36 L100,36 Z" fill={hairColor} />
          )}
          {/* Default/short */}
          {equipment.hairStyle === 'short' && (
            <path d="M84,42 C84,32 116,32 116,42 C116,34 84,34 84,42" fill={hairColor} stroke={hairColor} strokeWidth="3" />
          )}

          {/* Eyes (gender styling) */}
          <circle cx="95" cy="44" r="1.5" fill="#0f172a" />
          <circle cx="105" cy="44" r="1.5" fill="#0f172a" />
          {sex === 'Female' && (
            <path d="M92,41 L97,43 M108,41 L103,43" stroke="#000" strokeWidth="1" />
          )}

          {/* Headphones accessory */}
          {equipment.accessory === 'headphones_pro' && (
            <g>
              <path d="M81,46 A 19 19 0 0 1 119 46" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
              <rect x="80" y="40" width="6" height="12" fill="#0f172a" rx="1.5" stroke="#38bdf8" strokeWidth="1" />
              <rect x="114" y="40" width="6" height="12" fill="#0f172a" rx="1.5" stroke="#38bdf8" strokeWidth="1" />
            </g>
          )}

          {/* 3. Upper Body (Shoulders / Chest) */}
          <g transform="translate(100, 110)">
            {/* Traps */}
            <path d={`M -${shoulderWidth/2.5} -35 L 0 -50 L ${shoulderWidth/2.5} -35 Z`} fill={skinColor} />
            
            {/* Shoulders / Deltoids */}
            <circle cx={`-${shoulderWidth/2}`} cy="-30" r={armWidth * 1.1} fill={skinColor} />
            <circle cx={`${shoulderWidth/2}`} cy="-30" r={armWidth * 1.1} fill={skinColor} />

            {/* Chest Plate / Torso */}
            <path d={`M -${shoulderWidth/2} -30 L ${shoulderWidth/2} -30 L ${waistWidth/2} 35 L -${waistWidth/2} 35 Z`} fill={outfitColor} />
            
            {/* Female specific anatomical chest layout overlay */}
            {sex === 'Female' && (
              <g opacity="0.3">
                <circle cx="-16" cy="-10" r="14" fill="#000" />
                <circle cx="16" cy="-10" r="14" fill="#000" />
              </g>
            )}

            {/* Abdominal muscle lines if high Str or Athletic */}
            {(stats.str > 15 || bodyType === 'athletic') && (
              <g stroke="#000" strokeWidth="1" opacity="0.25">
                {/* 6 pack */}
                <line x1="-10" y1="5" x2="10" y2="5" />
                <line x1="-12" y1="15" x2="12" y2="15" />
                <line x1="-10" y1="25" x2="10" y2="25" />
                <line x1="0" y1="0" x2="0" y2="30" />
              </g>
            )}

            {/* Chest line */}
            <path d={`M -${chestWidth/2.2} -12 Q 0 -5 C ${chestWidth/2.2} -12 ${chestWidth/2.2} -12`} fill="none" stroke="#000" strokeWidth="1.5" opacity="0.2" />

            {/* Left Arm */}
            <g transform={`translate(-${shoulderWidth/2}, -30)`}>
              <line x1="0" y1="0" x2="-22" y2="30" stroke={skinColor} strokeWidth={armWidth} strokeLinecap="round" />
              <line x1="-22" y1="30" x2="-10" y2="52" stroke={skinColor} strokeWidth={armWidth * 0.85} strokeLinecap="round" />
              {/* Bicep bump */}
              <circle cx="-13" cy="18" r={armWidth * 0.42} fill={skinColor} />
            </g>

            {/* Right Arm */}
            <g transform={`translate(${shoulderWidth/2}, -30)`}>
              <line x1="0" y1="0" x2="22" y2="30" stroke={skinColor} strokeWidth={armWidth} strokeLinecap="round" />
              <line x1="22" y1="30" x2="10" y2="52" stroke={skinColor} strokeWidth={armWidth * 0.85} strokeLinecap="round" />
              {/* Bicep bump */}
              <circle cx="13" cy="18" r={armWidth * 0.42} fill={skinColor} />
            </g>

            {/* Weightlifting belt accessory if equipped */}
            {equipment.accessory === 'lifting_belt' && (
              <rect x={`-${waistWidth/2 + 2}`} y="18" width={waistWidth + 4} height="12" fill="#78350f" rx="1.5" stroke="#facc15" strokeWidth="1" />
            )}

            {/* 4. Lower Body (Legs / Pants) */}
            <g transform="translate(0, 35)">
              {/* Waist hips */}
              <rect x={`-${waistWidth/2}`} y="0" width={waistWidth} height="15" fill={outfitColor} />
              
              {/* Left Leg */}
              <g transform={`translate(-${waistWidth/3.5}, 12)`}>
                <line x1="0" y1="0" x2="-8" y2="45" stroke={outfitColor} strokeWidth={legWidth} strokeLinecap="round" />
                <line x1="-8" y1="45" x2="-10" y2="85" stroke={skinColor} strokeWidth={legWidth * 0.8} strokeLinecap="round" />
                {/* Calves muscle bump */}
                <circle cx="-11" cy="62" r={legWidth * 0.35} fill={skinColor} />
                {/* Shoe */}
                <rect x="-18" y="80" width="13" height="10" fill="#0f172a" rx="2" />
              </g>

              {/* Right Leg */}
              <g transform={`translate(${waistWidth/3.5}, 12)`}>
                <line x1="0" y1="0" x2="8" y2="45" stroke={outfitColor} strokeWidth={legWidth} strokeLinecap="round" />
                <line x1="8" y1="45" x2="10" y2="85" stroke={skinColor} strokeWidth={legWidth * 0.8} strokeLinecap="round" />
                {/* Calves muscle bump */}
                <circle cx="11" cy="62" r={legWidth * 0.35} fill={skinColor} />
                {/* Shoe */}
                <rect x="5" y="80" width="13" height="10" fill="#0f172a" rx="2" />
              </g>
            </g>
          </g>
        </svg>

        {/* Level Banner Overlaid */}
        <div className="absolute bottom-3 flex items-center gap-1.5 bg-slate-950 border border-slate-800 px-3 py-1 rounded-full text-[11px] font-extrabold text-white">
          <Trophy className="w-3.5 h-3.5 text-amber-500" />
          NVL <span className="text-amber-500">{level}</span>
        </div>
      </div>

      {/* Attributes stats view */}
      <div className="w-full mt-5 bg-slate-900/60 rounded-xl border border-slate-800/80 p-3.5 space-y-2.5">
        <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-1.5">
          <span className="font-mono text-slate-400">Atributos de Héroe</span>
          {profile.statPoints > 0 && (
            <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded animate-pulse">
              +{profile.statPoints} PUNTOS DISPONIBLES
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-950/40 p-2 rounded border border-slate-800/40 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-500 block">Fuerza (STR)</span>
              <span className="font-mono font-bold text-red-400">{stats.str}</span>
            </div>
            <Dumbbell className="w-3.5 h-3.5 text-red-500/50" />
          </div>

          <div className="bg-slate-950/40 p-2 rounded border border-slate-800/40 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-500 block">Agilidad (AGI)</span>
              <span className="font-mono font-bold text-cyan-400">{stats.agi}</span>
            </div>
            <Sparkles className="w-3.5 h-3.5 text-cyan-500/50" />
          </div>

          <div className="bg-slate-950/40 p-2 rounded border border-slate-800/40 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-500 block">Vitalidad (VIT)</span>
              <span className="font-mono font-bold text-emerald-400">{stats.vit}</span>
            </div>
            <Trophy className="w-3.5 h-3.5 text-emerald-500/50" />
          </div>

          <div className="bg-slate-950/40 p-2 rounded border border-slate-800/40 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-500 block">Resistencia (END)</span>
              <span className="font-mono font-bold text-purple-400">{stats.end}</span>
            </div>
            <Activity className="w-3.5 h-3.5 text-purple-500/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
