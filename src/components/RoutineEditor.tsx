import React, { useState } from 'react';
import { Exercise, RoutineItem } from '../types';
import { Plus, Trash, FileText, Share2, Save, Dumbbell } from 'lucide-react';

interface RoutineEditorProps {
  exercises: Exercise[];
  coachId: string;
  coachName: string;
  onCreateRoutine: (routineData: any) => void;
}

export default function RoutineEditor({
  exercises,
  coachId,
  coachName,
  onCreateRoutine
}: RoutineEditorProps) {
  const [routineName, setRoutineName] = useState('');
  const [routineDesc, setRoutineDesc] = useState('');
  const [objective, setObjective] = useState<'Hipertrofia' | 'Fuerza' | 'Definición' | 'Resistencia' | 'Pérdida de Peso'>('Hipertrofia');
  const [minLevel, setMinLevel] = useState(1);
  const [selectedExercises, setSelectedExercises] = useState<RoutineItem[]>([]);

  // Drag/Drop simulated additions
  const handleAddExercise = (exerciseId: string) => {
    const exists = selectedExercises.some(item => item.exerciseId === exerciseId);
    if (exists) return;

    setSelectedExercises([
      ...selectedExercises,
      { exerciseId, sets: 4, reps: '10', weight: 40, restSeconds: 90, notes: '' }
    ]);
  };

  const handleRemoveExercise = (index: number) => {
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
  };

  const handleUpdateItem = (index: number, key: keyof RoutineItem, value: any) => {
    const updated = [...selectedExercises];
    updated[index] = { ...updated[index], [key]: value };
    setSelectedExercises(updated);
  };

  const handleSave = () => {
    if (!routineName.trim() || selectedExercises.length === 0) return;
    
    onCreateRoutine({
      name: routineName,
      description: routineDesc,
      objective,
      minLevel,
      items: selectedExercises,
      creatorId: coachId,
      creatorName: coachName
    });

    // Reset Form
    setRoutineName('');
    setRoutineDesc('');
    setSelectedExercises([]);
  };

  // Mock PDF / Print Sharing
  const handlePrintMock = () => {
    window.print();
  };

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-amber-500" />
          <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Editor Visual de Rutinas RPG</h3>
        </div>
        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          CREATOR: {coachName}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-y-auto pr-1">
        {/* Left column - Routine Form builder */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Nombre de la Rutina</label>
                <input
                  type="text"
                  placeholder="Ej. Destructor de Dorsales Nivel 5"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Objetivo del Entrenamiento</label>
                <select
                  value={objective}
                  onChange={(e) => setObjective(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Hipertrofia">Hipertrofia (Volumen)</option>
                  <option value="Fuerza">Fuerza Máxima</option>
                  <option value="Definición">Definición (Quema grasa)</option>
                  <option value="Resistencia">Resistencia Muscular</option>
                  <option value="Pérdida de Peso">Pérdida de Peso</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Descripción corta</label>
                <input
                  type="text"
                  placeholder="Ej. Rutina enfocada en empuje y cadena posterior"
                  value={routineDesc}
                  onChange={(e) => setRoutineDesc(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">Nivel Mínimo Recomendado</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={minLevel}
                  onChange={(e) => setMinLevel(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Active selection list */}
          <div className="space-y-2 border-t border-slate-850 pt-3">
            <h4 className="text-xs font-mono text-slate-300 uppercase">Músculos / Ejercicios Agregados</h4>
            {selectedExercises.length === 0 ? (
              <div className="border border-dashed border-slate-800 rounded-xl p-6 text-center text-xs text-slate-500">
                Selecciona ejercicios de la biblioteca derecha para agregarlos a la rutina.
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {selectedExercises.map((item, index) => {
                  const ex = exercises.find(e => e.id === item.exerciseId);
                  return (
                    <div key={index} className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{ex?.name} ({ex?.group})</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveExercise(index)}
                          className="text-slate-500 hover:text-red-400 p-1"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-[10px]">
                        <div>
                          <span className="text-slate-500 block">Series</span>
                          <input
                            type="number"
                            min={1}
                            value={item.sets}
                            onChange={(e) => handleUpdateItem(index, 'sets', Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-white"
                          />
                        </div>
                        <div>
                          <span className="text-slate-500 block">Reps</span>
                          <input
                            type="text"
                            value={item.reps}
                            onChange={(e) => handleUpdateItem(index, 'reps', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-white"
                          />
                        </div>
                        <div>
                          <span className="text-slate-500 block">Peso (kg)</span>
                          <input
                            type="number"
                            value={item.weight}
                            onChange={(e) => handleUpdateItem(index, 'weight', Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-white"
                          />
                        </div>
                        <div>
                          <span className="text-slate-500 block">Descanso (s)</span>
                          <input
                            type="number"
                            value={item.restSeconds}
                            onChange={(e) => handleUpdateItem(index, 'restSeconds', Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-center font-mono text-white"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Footer */}
          {selectedExercises.length > 0 && (
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" /> GUARDAR RUTINA
              </button>

              <button
                type="button"
                onClick={handlePrintMock}
                className="bg-slate-900 hover:bg-slate-850 border border-slate-800 px-3.5 rounded-xl text-xs text-white flex items-center gap-1.5 transition-all cursor-pointer"
                title="Generar PDF"
              >
                <FileText className="w-4 h-4 text-slate-400" /> PDF
              </button>
            </div>
          )}
        </div>

        {/* Right column - Exercise selection rack */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-850 pt-4 lg:pt-0 lg:pl-4 space-y-3.5">
          <label className="text-[10px] font-mono uppercase text-slate-400 block">Biblioteca de Ejercicios</label>
          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {exercises.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => handleAddExercise(ex.id)}
                className="w-full text-left bg-slate-900/40 hover:bg-slate-900 p-2.5 rounded-xl border border-slate-800/80 hover:border-slate-700 flex justify-between items-center transition-all group cursor-pointer"
              >
                <div>
                  <span className="text-xs font-bold text-white block group-hover:text-amber-400 transition-colors">{ex.name}</span>
                  <span className="text-[10px] text-slate-500 block">{ex.group} • {ex.difficulty}</span>
                </div>
                <div className="p-1 bg-slate-950 border border-slate-800 group-hover:border-amber-500/30 rounded-lg text-slate-500 group-hover:text-amber-400 transition-all">
                  <Plus className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
