import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { ATSCandidate } from '../../../types';
import { Award, CheckCircle2, Star, Save, UserCheck, MessageSquare, Shield } from 'lucide-react';

export const StarGuidesView: React.FC = () => {
  const { tenantData } = useTenant();

  const candidatesInInterview = tenantData.candidates.filter(
    (c) => c.stage === 'entrevista' || c.stage === 'cv_recibido' || c.stage === 'psicotecnico'
  );

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    candidatesInInterview[0]?.id || ''
  );

  const selectedCandidate = candidatesInInterview.find((c) => c.id === selectedCandidateId) || candidatesInInterview[0];

  // Competency Ratings (1 to 5)
  const [ratings, setRatings] = useState<Record<string, number>>({
    'comp-1': 4,
    'comp-2': 5,
    'comp-3': 4,
    'comp-4': 4,
  });

  const [notes, setNotes] = useState<Record<string, string>>({
    'comp-1': 'Detalló con claridad cómo reorganizó al equipo en un evento imprevisto de alta ocupación.',
    'comp-2': 'Excelente compostura y aplicación de empatía con el huésped.',
  });

  const [evalSaved, setEvalSaved] = useState(false);

  const competencies = [
    {
      id: 'comp-1',
      title: 'Liderazgo & Trabajo en Equipo Operativo',
      situacion: 'Cuéntame de una ocasión en la que tu equipo enfrentó una sobrecarga de turnos o imprevistos de personal.',
      tarea: '¿Cuál era tu responsabilidad específica en esa contingencia?',
      accion: '¿Qué medidas concretas tomaste para priorizar tareas y mantener la motivación?',
      resultado: '¿Cuál fue el desenlace y qué aprendiste de esa experiencia?',
    },
    {
      id: 'comp-2',
      title: 'Resolución Asertiva de Conflictos & Clientes Difíciles',
      situacion: 'Describe una situación donde un huésped o compañero de trabajo manifestó un reclamo acalorado.',
      tarea: '¿Qué objetivo te propusiste para contener la situación sin comprometer las normas?',
      accion: '¿Qué palabras y protocolo empleaste para calmar la tensión?',
      resultado: '¿Cómo concluyó el incidente y cuál fue la retroalimentación recibida?',
    },
    {
      id: 'comp-3',
      title: 'Orientación a la Excelencia & Control Minucioso de Calidad',
      situacion: 'Relata un momento donde detectaste una falla de calidad o un error antes de que impactara en la operación.',
      tarea: '¿Por qué era crítico corregirlo a tiempo?',
      accion: '¿Qué acciones preventivas implementaste para que no vuelva a ocurrir?',
      resultado: '¿Qué impacto tuvo en los estándares del departamento?',
    },
    {
      id: 'comp-4',
      title: 'Adaptabilidad & Trabajo Bajo Presión',
      situacion: 'Recuerda una ocasión en la que debiste adaptarte a un cambio súbito de procedimiento o política.',
      tarea: '¿Cuál fue tu actitud inicial y qué desafío representaba?',
      accion: '¿Cómo organizaste tu jornada para cumplir con las nuevas directivas?',
      resultado: '¿En cuánto tiempo lograste la plena normalización de tu labor?',
    },
  ];

  const avgScore = (
    Object.values(ratings).reduce((a, b) => a + b, 0) / Object.values(ratings).length
  ).toFixed(1);

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    setEvalSaved(true);
    setTimeout(() => setEvalSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full">
                Metodología STAR
              </span>
              <span className="text-xs text-zinc-400 font-mono">Situación · Tarea · Acción · Resultado</span>
            </div>
            <h2 className="text-lg font-bold text-white">Guía de Entrevista Estructurada STAR</h2>
            <p className="text-xs text-zinc-400">
              Estandarización de preguntas por competencias conductuales con rúbricas objetivas de calificación.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
            <span className="text-xs font-medium text-zinc-300">Candidato a Evaluar:</span>
            <select
              value={selectedCandidateId}
              onChange={(e) => setSelectedCandidateId(e.target.value)}
              className="bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 rounded-lg px-3 py-1.5 focus:outline-none"
            >
              {candidatesInInterview.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.jobTitle}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedCandidate && (
          <form onSubmit={handleSaveEvaluation} className="space-y-6">
            {/* Candidate Header Card */}
            <div className="p-4 bg-zinc-950/70 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">{selectedCandidate.name}</h3>
                <div className="text-xs text-zinc-400 font-mono">
                  Vacante: {selectedCandidate.jobTitle} · Email: {selectedCandidate.email}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-zinc-400 font-medium">Calificación Promedio STAR:</div>
                  <div className="text-lg font-bold font-mono text-amber-400 tabular-nums">
                    {avgScore} / 5.0
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{evalSaved ? '¡Guardado!' : 'Guardar Rúbrica'}</span>
                </button>
              </div>
            </div>

            {/* Competency Blocks */}
            <div className="space-y-4">
              {competencies.map((comp) => (
                <div key={comp.id} className="p-5 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-2">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span>{comp.title}</span>
                    </h4>

                    {/* 1-5 Star Selector */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onClick={() => setRatings({ ...ratings, [comp.id]: starVal })}
                          className={`w-7 h-7 rounded-lg text-xs font-bold font-mono transition-all ${
                            (ratings[comp.id] || 0) >= starVal
                              ? 'bg-amber-500 text-zinc-950 shadow-sm'
                              : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                          }`}
                        >
                          {starVal}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* STAR 4-Step Questions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800/80 space-y-1">
                      <span className="font-bold text-indigo-400 uppercase text-[10px] tracking-wider block">
                        [S] Situación (Pregunta Disparadora)
                      </span>
                      <p className="text-zinc-300 leading-relaxed">{comp.situacion}</p>
                    </div>

                    <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800/80 space-y-1">
                      <span className="font-bold text-cyan-400 uppercase text-[10px] tracking-wider block">
                        [T] Tarea (Responsabilidad del Candidato)
                      </span>
                      <p className="text-zinc-300 leading-relaxed">{comp.tarea}</p>
                    </div>

                    <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800/80 space-y-1">
                      <span className="font-bold text-emerald-400 uppercase text-[10px] tracking-wider block">
                        [A] Acción (Comportamiento Concreto)
                      </span>
                      <p className="text-zinc-300 leading-relaxed">{comp.accion}</p>
                    </div>

                    <div className="p-3 bg-zinc-900/50 rounded-lg border border-zinc-800/80 space-y-1">
                      <span className="font-bold text-amber-400 uppercase text-[10px] tracking-wider block">
                        [R] Resultado (Impacto Medible)
                      </span>
                      <p className="text-zinc-300 leading-relaxed">{comp.resultado}</p>
                    </div>
                  </div>

                  {/* Interviewer Notes */}
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                      Notas del Entrevistador sobre Evidencias de Conducta:
                    </label>
                    <textarea
                      rows={2}
                      value={notes[comp.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [comp.id]: e.target.value })}
                      placeholder="Registra ejemplos concretos mencionados por el postulante..."
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
