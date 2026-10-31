import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { UserMinus, Send, CheckCircle2, FileText, AlertCircle, TrendingDown, Star } from 'lucide-react';

export const OffboardingView: React.FC = () => {
  const { tenantData } = useTenant();
  const { currentEmployee } = useAuth();

  const [colabName, setColabName] = useState('Juan Ignacio Pérez');
  const [colabLegajo, setColabLegajo] = useState('LEG-1033');
  const [colabDept, setColabDept] = useState('Front Desk');
  const [reasonCategory, setReasonCategory] = useState<'Salario' | 'Crecimiento' | 'Clima' | 'Traslado' | 'Personal'>('Crecimiento');
  const [leadershipRating, setLeadershipRating] = useState<number>(4);
  const [wouldRecommend, setWouldRecommend] = useState<'si' | 'neutral' | 'no'>('si');
  const [feedbackNotes, setFeedbackNotes] = useState('Me llevo una gran experiencia del equipo, pero acepté una propuesta con mayor proyección de liderazgo.');
  const [submitted, setSubmitted] = useState(false);

  // Past offboarding records
  const [offboardingLogs, setOffboardingLogs] = useState([
    {
      id: 'off-1',
      colaborador: 'Mariano Castro',
      legajo: 'LEG-1018',
      departamento: 'Housekeeping',
      motivo: 'Salario & Compensación',
      fecha: '2026-09-15',
      recomienda: 'Sí',
    },
    {
      id: 'off-2',
      colaborador: 'Luciana Gómez',
      legajo: 'LEG-1025',
      departamento: 'Alimentos y Bebidas',
      motivo: 'Traslado Geográfico',
      fecha: '2026-08-30',
      recomienda: 'Sí',
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord = {
      id: `off-${Date.now()}`,
      colaborador: colabName,
      legajo: colabLegajo,
      departamento: colabDept,
      motivo: reasonCategory,
      fecha: new Date().toISOString().split('T')[0],
      recomienda: wouldRecommend === 'si' ? 'Sí' : wouldRecommend === 'neutral' ? 'Neutral' : 'No',
    };
    setOffboardingLogs([newRecord, ...offboardingLogs]);
    setSubmitted(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full">
              Gestión de Bajas & Retención
            </span>
            <span className="text-xs text-zinc-400 font-mono">Entrevista de Salida y Feedback de Cultura</span>
          </div>
          <h2 className="text-lg font-bold text-white">Entrevista de Offboarding & Desvinculaciones</h2>
          <p className="text-xs text-zinc-400">
            Al registrar una baja, se envía y procesa la entrevista de desvinculación para alimentar los indicadores de rotación y clima.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 bg-zinc-950/70 border border-zinc-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Registrar Entrevista de Salida</h3>

            {submitted ? (
              <div className="p-6 text-center space-y-3 bg-zinc-900/50 rounded-xl border border-emerald-500/30">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Entrevista de Offboarding Registrada</h4>
                <p className="text-xs text-zinc-400">
                  Las causas de desvinculación y notas de feedback se han integrado al informe histórico de rotación.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-1.5 bg-zinc-800 text-zinc-200 hover:text-white rounded-lg text-xs"
                >
                  Registrar otra entrevista
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">Colaborador en Baja</label>
                    <input
                      type="text"
                      required
                      value={colabName}
                      onChange={(e) => setColabName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">Legajo</label>
                    <input
                      type="text"
                      required
                      value={colabLegajo}
                      onChange={(e) => setColabLegajo(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">Departamento</label>
                    <input
                      type="text"
                      required
                      value={colabDept}
                      onChange={(e) => setColabDept(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Motivo Principal de Desvinculación</label>
                  <select
                    value={reasonCategory}
                    onChange={(e) => setReasonCategory(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                  >
                    <option value="Crecimiento">Oportunidades de Crecimiento & Plan de Carrera</option>
                    <option value="Salario">Compensación & Beneficios Salariales</option>
                    <option value="Clima">Clima Laboral / Relación con Mandos Medios</option>
                    <option value="Traslado">Distancia al Lugar de Trabajo / Mudanza</option>
                    <option value="Personal">Motivos Familiares o Personales</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Evaluación de la Relación con su Líder Directo:
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setLeadershipRating(val)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold ${
                          leadershipRating >= val
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {val} ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">¿Recomendaría trabajar en la empresa a un colega?</label>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="radio"
                        name="recommend"
                        checked={wouldRecommend === 'si'}
                        onChange={() => setWouldRecommend('si')}
                      />
                      <span>Sí, sin dudas</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="radio"
                        name="recommend"
                        checked={wouldRecommend === 'neutral'}
                        onChange={() => setWouldRecommend('neutral')}
                      />
                      <span>Neutral</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="radio"
                        name="recommend"
                        checked={wouldRecommend === 'no'}
                        onChange={() => setWouldRecommend('no')}
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Comentarios y Feedback Cualitativo</label>
                  <textarea
                    rows={3}
                    value={feedbackNotes}
                    onChange={(e) => setFeedbackNotes(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-zinc-800">
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Guardar Entrevista de Offboarding</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Historical Logs */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Historial de Bajas Registradas ({offboardingLogs.length})
            </h3>
            <div className="space-y-2">
              {offboardingLogs.map((log) => (
                <div key={log.id} className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{log.colaborador}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">{log.fecha}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400">{log.departamento} ({log.legajo})</div>
                  <div className="text-[11px] text-amber-400">Motivo: {log.motivo}</div>
                  <div className="text-[10px] text-zinc-500">¿Recomienda? {log.recomienda}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
