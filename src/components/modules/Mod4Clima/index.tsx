import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { StorageService, sanitizeInput } from '../../../services/storage';
import { ClimaPregunta, ClimaPlanAccion, CopenhagenBurnoutScore } from '../../../types';
import {
  HeartHandshake,
  BarChart2,
  CheckCircle2,
  Plus,
  Clock,
  TrendingUp,
  UserCheck,
  Send,
  Sparkles,
  Flame,
  ShieldCheck,
  Edit3,
  Trash2,
  CheckSquare,
  Square,
  Smile,
  Meh,
  Frown,
  MessageSquare,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const Mod4Clima: React.FC = () => {
  const { activeTenant } = useTenant();
  const { role, currentEmployee, currentJefe } = useAuth();
  const isAdmin = role === 'admin' || role === 'superadmin';
  const isJefe = role === 'jefe';
  const isEmployee = role === 'employee';

  const [activeTab, setActiveTab] = useState<'analitica' | 'encuesta' | 'planes' | 'burnout' | 'editor'>(
    isAdmin ? 'analitica' : isJefe ? 'planes' : 'encuesta'
  );

  // Clima state
  const [preguntas, setPreguntas] = useState<ClimaPregunta[]>(() =>
    StorageService.getClimaPreguntas(activeTenant.id)
  );
  const [planes, setPlanes] = useState<ClimaPlanAccion[]>(() =>
    StorageService.getClimaPlanes(activeTenant.id)
  );
  const [burnoutScores] = useState<CopenhagenBurnoutScore[]>(() =>
    StorageService.getBurnoutScores(activeTenant.id)
  );

  // Form answer state for employee
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, number | string>>({});
  const [surveySubmitted, setSurveySubmitted] = useState(false);

  // WHO-5 Quick Pulse state
  const [who5Scores, setWho5Scores] = useState<number[]>([4, 3, 4, 3, 4]);
  const [who5Submitted, setWho5Submitted] = useState(false);

  // Anonymous Suggestion Box
  const [anonMessage, setAnonMessage] = useState('');
  const [anonCategory, setAnonCategory] = useState('Condiciones');
  const [anonSent, setAnonSent] = useState(false);
  const [anonTrackingCode, setAnonTrackingCode] = useState('');

  // Admin New Question Modal
  const [isNewQuestionOpen, setIsNewQuestionOpen] = useState(false);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionDim, setNewQuestionDim] = useState<'liderazgo' | 'condiciones' | 'reconocimiento' | 'comunicacion' | 'desarrollo'>('liderazgo');
  const [newQuestionType, setNewQuestionType] = useState<'likert' | 'enps' | 'texto'>('likert');

  // Admin New Plan Modal
  const [isNewPlanOpen, setIsNewPlanOpen] = useState(false);
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanDept, setNewPlanDept] = useState('Housekeeping');
  const [newPlanJefe, setNewPlanJefe] = useState('Lorena Quiroga');
  const [newPlanDate, setNewPlanDate] = useState('2026-12-15');

  // Handlers
  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSurveySubmitted(true);
  };

  const handleWho5Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setWho5Submitted(true);
  };

  const handleAnonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!anonMessage.trim()) return;
    const code = `ANON-${Math.floor(100000 + Math.random() * 900000)}`;
    setAnonTrackingCode(code);
    setAnonSent(true);
    setAnonMessage('');
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    const newQ: ClimaPregunta = {
      id: `clim-${Date.now()}`,
      dimension: newQuestionDim,
      texto: sanitizeInput(newQuestionText),
      tipo: newQuestionType,
      activa: true,
    };
    const updated = [...preguntas, newQ];
    setPreguntas(updated);
    StorageService.saveClimaPreguntas(activeTenant.id, updated);
    setIsNewQuestionOpen(false);
    setNewQuestionText('');
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) return;
    const newP: ClimaPlanAccion = {
      id: `plan-clima-${Date.now()}`,
      titulo: sanitizeInput(newPlanTitle),
      dimension: 'Liderazgo & Condiciones',
      departamento: newPlanDept,
      responsableJefe: newPlanJefe,
      progreso: 0,
      estado: 'planificado',
      fechaLimite: newPlanDate,
      hitos: [
        { id: `h-${Date.now()}-1`, texto: 'Reunión de alineación con equipo', completado: false },
        { id: `h-${Date.now()}-2`, texto: 'Implementación del plan de contingencia', completado: false },
      ],
    };
    const updated = [newP, ...planes];
    setPlanes(updated);
    StorageService.saveClimaPlanes(activeTenant.id, updated);
    setIsNewPlanOpen(false);
    setNewPlanTitle('');
  };

  const handleToggleHito = (planId: string, hitoId: string) => {
    const updated = planes.map((p) => {
      if (p.id !== planId) return p;
      const hitos = p.hitos.map((h) => (h.id === hitoId ? { ...h, completado: !h.completado } : h));
      const doneCount = hitos.filter((h) => h.completado).length;
      const prog = Math.round((doneCount / hitos.length) * 100);
      const est = prog === 100 ? 'completado' : prog > 0 ? 'en_progreso' : 'planificado';
      return { ...p, hitos, progreso: prog, estado: est as 'planificado' | 'en_progreso' | 'completado' };
    });
    setPlanes(updated);
    StorageService.saveClimaPlanes(activeTenant.id, updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full">
                {isAdmin ? 'Gestión Estratégica & Editor' : isJefe ? 'Panel de Jefatura' : 'Portal de Escucha & Pulso'}
              </span>
              <span className="text-xs text-zinc-400 font-mono">Insight Hub Enterprise</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Clima Laboral y Bienestar Organizacional
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Medición periódica de eNPS, diagnóstico de salud psicosocial (CBI), encuestas configurables y
              planes de acción con seguimiento operativo por sector.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl shrink-0 overflow-x-auto">
            {isAdmin && (
              <button
                onClick={() => setActiveTab('analitica')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  activeTab === 'analitica' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Métricas eNPS
              </button>
            )}

            <button
              onClick={() => setActiveTab('encuesta')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'encuesta' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Responder Encuesta
            </button>

            <button
              onClick={() => setActiveTab('planes')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'planes' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Planes de Acción ({planes.length})
            </button>

            {isAdmin && (
              <>
                <button
                  onClick={() => setActiveTab('burnout')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'burnout' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Riesgo Burnout (CBI)
                </button>
                <button
                  onClick={() => setActiveTab('editor')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'editor' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Editor de Preguntas
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: ANALÍTICA (ADMIN ONLY) */}
      {isAdmin && activeTab === 'analitica' && (
        <div className="space-y-6">
          {/* Top Score Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-zinc-400">eNPS Organizacional</span>
              <div className="text-2xl font-bold text-white font-mono">+48</div>
              <span className="text-[11px] text-emerald-400 font-medium">Banda de Excelencia (+30 a +50)</span>
            </div>
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-zinc-400">Tasa de Participación</span>
              <div className="text-2xl font-bold text-white font-mono">87.5%</div>
              <span className="text-[11px] text-zinc-400">21 de 24 colaboradores</span>
            </div>
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-zinc-400">Satisfacción Media</span>
              <div className="text-2xl font-bold text-white font-mono">4.4 / 5.0</div>
              <span className="text-[11px] text-indigo-400">Dimensiones ponderadas</span>
            </div>
            <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-1">
              <span className="text-[10px] font-bold uppercase text-zinc-400">Planes en Ejecución</span>
              <div className="text-2xl font-bold text-white font-mono">{planes.length}</div>
              <span className="text-[11px] text-amber-400">Mitigación activa por jefes</span>
            </div>
          </div>

          {/* Breakdown by Dimensions */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Dimensiones de Clima y Cultura Laboral</h2>
            <div className="space-y-3">
              {[
                { name: 'Liderazgo & Apoyo de Mandos Medios', score: 4.6, color: 'bg-emerald-500' },
                { name: 'Condiciones de Trabajo & Herramientas', score: 4.1, color: 'bg-indigo-500' },
                { name: 'Reconocimiento y Sentido de Pertenencia', score: 4.3, color: 'bg-cyan-500' },
                { name: 'Comunicación Institucional & Transparencia', score: 4.0, color: 'bg-amber-500' },
                { name: 'Oportunidades de Formación & Desarrollo', score: 4.7, color: 'bg-purple-500' },
              ].map((dim, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-200 font-medium">{dim.name}</span>
                    <span className="text-zinc-400 font-mono font-bold">{dim.score} / 5.0</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div className={`${dim.color} h-full rounded-full`} style={{ width: `${(dim.score / 5) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESPONDER ENCUESTA (COLABORADORES & JEFES) */}
      {activeTab === 'encuesta' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Survey Form */}
          <div className="lg:col-span-2 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="border-b border-zinc-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                Encuesta Periódica Confidencial
              </span>
              <h2 className="text-lg font-bold text-white mt-1">Tu opinión transforma nuestro lugar de trabajo</h2>
              <p className="text-xs text-zinc-400">
                Las respuestas son 100% anónimas y se consolidan en promedios estadísticos departamentales.
              </p>
            </div>

            {surveySubmitted ? (
              <div className="p-8 text-center bg-zinc-950/70 border border-emerald-500/30 rounded-2xl space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">¡Muchas gracias por participar!</h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  Tu evaluación ha sido registrada de manera confidencial y formará parte de los planes de mejora continua.
                </p>
                <button
                  onClick={() => setSurveySubmitted(false)}
                  className="px-4 py-1.5 bg-zinc-800 text-zinc-300 hover:text-white rounded-lg text-xs"
                >
                  Enviar otra respuesta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSurveySubmit} className="space-y-4">
                {preguntas.map((q, idx) => (
                  <div key={q.id} className="p-4 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span className="uppercase tracking-wider font-semibold text-indigo-400">{q.dimension}</span>
                      <span>Pregunta {idx + 1} de {preguntas.length}</span>
                    </div>
                    <p className="text-xs font-medium text-zinc-200">{q.texto}</p>

                    {q.tipo === 'likert' && (
                      <div className="grid grid-cols-5 gap-2 pt-2">
                        {[
                          { val: 1, label: 'Muy en desacuerdo' },
                          { val: 2, label: 'En desacuerdo' },
                          { val: 3, label: 'Neutral' },
                          { val: 4, label: 'De acuerdo' },
                          { val: 5, label: 'Muy de acuerdo' },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => setSurveyAnswers({ ...surveyAnswers, [q.id]: opt.val })}
                            className={`p-2 rounded-lg text-center border text-[11px] transition-all flex flex-col items-center justify-center ${
                              surveyAnswers[q.id] === opt.val
                                ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                            }`}
                          >
                            <span className="font-mono text-sm">{opt.val}</span>
                            <span className="text-[9px] line-clamp-1">{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {q.tipo === 'enps' && (
                      <div className="grid grid-cols-11 gap-1 pt-2">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setSurveyAnswers({ ...surveyAnswers, [q.id]: num })}
                            className={`p-2 rounded border text-xs font-mono transition-all ${
                              surveyAnswers[q.id] === num
                                ? 'bg-rose-600 border-rose-500 text-white font-bold'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    )}

                    {q.tipo === 'texto' && (
                      <textarea
                        rows={2}
                        value={(surveyAnswers[q.id] as string) || ''}
                        onChange={(e) => setSurveyAnswers({ ...surveyAnswers, [q.id]: e.target.value })}
                        placeholder="Escribe tu comentario o sugerencia constructiva..."
                        className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
                      />
                    )}
                  </div>
                ))}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar Respuestas Anónimas de Clima</span>
                </button>
              </form>
            )}
          </div>

          {/* Quick WHO-5 Pulse & Anonymous Box */}
          <div className="space-y-6">
            {/* WHO-5 Wellbeing Index */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-400">
                <HeartHandshake className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white">Pulso de Bienestar WHO-5 (OMS)</h3>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Evaluación rápida de energía vital y estado anímico en las últimas dos semanas.
              </p>

              {who5Submitted ? (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>¡Pulso de bienestar WHO-5 registrado!</span>
                </div>
              ) : (
                <form onSubmit={handleWho5Submit} className="space-y-2.5">
                  {[
                    'Me he sentido alegre y de buen ánimo',
                    'Me he sentido tranquilo/a y relajado/a',
                    'Me he sentido activo/a y con energía',
                  ].map((item, i) => (
                    <div key={i} className="text-xs space-y-1 bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800">
                      <span className="text-zinc-300">{item}</span>
                      <div className="flex justify-between gap-1 pt-1">
                        {[0, 1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              const updated = [...who5Scores];
                              updated[i] = val;
                              setWho5Scores(updated);
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                              who5Scores[i] === val
                                ? 'bg-rose-600 text-white font-bold'
                                : 'bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold"
                  >
                    Confirmar Pulso Emocional
                  </button>
                </form>
              )}
            </div>

            {/* Anonymous Listening Box */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-indigo-400">
                <MessageSquare className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white">Buzón de Escucha Anónimo (HSE)</h3>
              </div>
              <p className="text-[11px] text-zinc-400">
                Reporte confidencial de factores psicosociales o propuestas directas para el comité de RRHH.
              </p>

              {anonSent ? (
                <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-xl text-xs space-y-1">
                  <div className="font-bold">¡Mensaje anónimo despachado!</div>
                  <div className="text-[10px] text-zinc-400">
                    Código de seguimiento seguro: <strong className="font-mono text-white">{anonTrackingCode}</strong>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAnonSubmit} className="space-y-2">
                  <select
                    value={anonCategory}
                    onChange={(e) => setAnonCategory(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                  >
                    <option value="Condiciones">Condiciones de Trabajo & Herramientas</option>
                    <option value="Convivencia">Convivencia & Relaciones</option>
                    <option value="Salud">Salud Ocupacional & Ergonomía</option>
                    <option value="Idea">Propuesta de Mejora</option>
                  </select>

                  <textarea
                    rows={3}
                    required
                    value={anonMessage}
                    onChange={(e) => setAnonMessage(e.target.value)}
                    placeholder="Escribe tu mensaje con total tranquilidad de anonimato..."
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:outline-none focus:border-indigo-500"
                  />

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
                  >
                    Enviar al Buzón Seguro
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PLANES DE ACCIÓN (ADMIN & JEFES) */}
      {activeTab === 'planes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Planes de Acción y Mitigación Operativa</h2>
              <p className="text-xs text-zinc-400">
                Los jefes de departamento pueden marcar hitos y dar seguimiento al progreso de su área.
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={() => setIsNewPlanOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Crear Plan de Acción</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {planes.map((p) => (
              <div key={p.id} className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      {p.departamento} · {p.dimension}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-0.5">{p.titulo}</h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      p.estado === 'completado'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {p.estado}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Progreso:</span>
                    <span className="font-mono font-bold text-white">{p.progreso}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        p.progreso === 100 ? 'bg-emerald-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${p.progreso}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                  <span className="text-xs font-semibold text-zinc-300">Hitos de Cumplimiento (Clic para marcar):</span>
                  <div className="space-y-1">
                    {p.hitos.map((h) => (
                      <div
                        key={h.id}
                        onClick={() => handleToggleHito(p.id, h.id)}
                        className={`flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer transition-all ${
                          h.completado
                            ? 'bg-emerald-950/20 text-emerald-300 line-through'
                            : 'bg-zinc-950/60 text-zinc-300 hover:bg-zinc-950'
                        }`}
                      >
                        {h.completado ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-zinc-500 shrink-0" />
                        )}
                        <span>{h.texto}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 text-[11px] text-zinc-400 border-t border-zinc-800/60">
                  <span>Responsable: <strong className="text-zinc-200">{p.responsableJefe}</strong></span>
                  <span className="font-mono">Límite: {p.fechaLimite}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: COPENHAGEN BURNOUT (ADMIN ONLY) */}
      {isAdmin && activeTab === 'burnout' && (
        <div className="space-y-6">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-2">
            <h2 className="text-base font-bold text-white">Semáforos de Desgaste (Copenhagen Burnout Inventory)</h2>
            <p className="text-xs text-zinc-400 max-w-3xl">
              El modelo CBI mide 3 escalas independientes: Agotamiento Personal (fatiga física/psicológica),
              Agotamiento Laboral (atribuible a la carga de trabajo) y Agotamiento con Clientes (desgaste por interacción directa).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {burnoutScores.map((score, i) => (
              <div key={i} className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{score.departamento}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      score.nivelRiesgo === 'bajo'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : score.nivelRiesgo === 'moderado'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    Riesgo {score.nivelRiesgo}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-300">Agotamiento Personal (Fatiga Física)</span>
                      <span className="font-mono font-bold text-white">{score.agotamientoPersonal}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${score.agotamientoPersonal}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-300">Agotamiento Laboral (Sobrecarga de Turno)</span>
                      <span className="font-mono font-bold text-white">{score.agotamientoLaboral}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: `${score.agotamientoLaboral}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-300">Agotamiento con Clientes / Huéspedes</span>
                      <span className="font-mono font-bold text-white">{score.agotamientoClientes}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-rose-500 h-full rounded-full" style={{ width: `${score.agotamientoClientes}%` }} />
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-zinc-950/60 rounded-lg border border-zinc-800 text-[11px] text-zinc-400">
                  {score.nivelRiesgo === 'bajo'
                    ? 'Parámetros dentro de la normalidad biológica. Sin necesidad de intervención inmediata.'
                    : 'Recomendada rotación de tareas críticas y revisión ergonómica de pausas activas.'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: EDITOR DE PREGUNTAS (ADMIN ONLY) */}
      {isAdmin && activeTab === 'editor' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Editor de Formularios y Encuestas (Insight Hub)</h2>
              <p className="text-xs text-zinc-400">
                Personaliza las preguntas, dimensiones evaluadas y escalas de respuesta de tu empresa.
              </p>
            </div>
            <button
              onClick={() => setIsNewQuestionOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir Pregunta</span>
            </button>
          </div>

          <div className="space-y-2">
            {preguntas.map((q, idx) => (
              <div
                key={q.id}
                className="flex items-center justify-between p-3.5 bg-zinc-900/70 border border-zinc-800 rounded-xl text-xs"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-bold uppercase text-[10px]">
                      {q.dimension}
                    </span>
                    <span className="text-zinc-500 font-mono">Tipo: {q.tipo}</span>
                  </div>
                  <p className="text-zinc-200 font-medium">{idx + 1}. {q.texto}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const updated = preguntas.map((item) =>
                        item.id === q.id ? { ...item, activa: !item.activa } : item
                      );
                      setPreguntas(updated);
                      StorageService.saveClimaPreguntas(activeTenant.id, updated);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-semibold ${
                      q.activa ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {q.activa ? 'Activa' : 'Pausada'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Nueva Pregunta */}
      {isNewQuestionOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">Añadir Pregunta a la Encuesta</h3>
            <form onSubmit={handleCreateQuestion} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Texto de la Pregunta</label>
                <textarea
                  rows={2}
                  required
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="Ej. Mi líder de área fomenta la colaboración y el trabajo en equipo..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Dimensión</label>
                <select
                  value={newQuestionDim}
                  onChange={(e) => setNewQuestionDim(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="liderazgo">Liderazgo & Mandos Medios</option>
                  <option value="condiciones">Condiciones de Trabajo</option>
                  <option value="reconocimiento">Reconocimiento & Pertenencia</option>
                  <option value="comunicacion">Comunicación Institucional</option>
                  <option value="desarrollo">Desarrollo Profesional</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Tipo de Escala</label>
                <select
                  value={newQuestionType}
                  onChange={(e) => setNewQuestionType(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="likert">Escala Likert (1 a 5 estrellas)</option>
                  <option value="enps">Escala eNPS (0 a 10)</option>
                  <option value="texto">Texto Libre / Comentario Cualitativo</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsNewQuestionOpen(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Pregunta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Nuevo Plan de Acción */}
      {isNewPlanOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">Crear Plan de Acción de Clima</h3>
            <form onSubmit={handleCreatePlan} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Título del Plan</label>
                <input
                  type="text"
                  required
                  value={newPlanTitle}
                  onChange={(e) => setNewPlanTitle(e.target.value)}
                  placeholder="Ej. Mejora de Equipamiento y Pausas en Cocina"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Departamento</label>
                <select
                  value={newPlanDept}
                  onChange={(e) => setNewPlanDept(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="Housekeeping">Housekeeping</option>
                  <option value="Front Desk">Front Desk</option>
                  <option value="Alimentos y Bebidas">Alimentos y Bebidas</option>
                  <option value="Mantenimiento & Edilicio">Mantenimiento</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Líder / Jefe Responsable</label>
                <input
                  type="text"
                  required
                  value={newPlanJefe}
                  onChange={(e) => setNewPlanJefe(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Fecha Límite</label>
                <input
                  type="date"
                  required
                  value={newPlanDate}
                  onChange={(e) => setNewPlanDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsNewPlanOpen(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
