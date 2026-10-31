import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { StorageService, sanitizeInput } from '../../../services/storage';
import { ConflictCase } from '../../../types';
import {
  ShieldAlert,
  MessageSquare,
  Lock,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UserCheck,
  Send,
  FileText,
  ChevronRight,
  Filter,
} from 'lucide-react';

export const ModConflictos: React.FC = () => {
  const { activeTenant } = useTenant();
  const { role, currentEmployee } = useAuth();
  const isAdmin = role === 'admin' || role === 'superadmin';

  const [cases, setCases] = useState<ConflictCase[]>(() =>
    StorageService.getConflictCases(activeTenant.id)
  );

  const [activeTab, setActiveTab] = useState<'casos' | 'nueva_queja'>('casos');
  const [selectedCase, setSelectedCase] = useState<ConflictCase | null>(() => cases[0] || null);

  // New Complaint Form
  const [quejaTitulo, setQuejaTitulo] = useState('');
  const [quejaTipo, setQuejaTipo] = useState<'conducta' | 'acoso' | 'comunicacion' | 'condiciones' | 'otro'>('comunicacion');
  const [quejaDesc, setQuejaDesc] = useState('');
  const [quejaSede, setQuejaSede] = useState('sede-palermo');
  const [quejaDept, setQuejaDept] = useState('Housekeeping');
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);

  // Admin New Mediation Note Modal
  const [isActaModalOpen, setIsActaModalOpen] = useState(false);
  const [actaResumen, setActaResumen] = useState('');
  const [actaAcuerdos, setActaAcuerdos] = useState('');
  const [nuevoEstado, setNuevoEstado] = useState<'abierto' | 'en_mediacion' | 'acuerdo_alcanzado' | 'resuelto'>('en_mediacion');

  const sedesDisponibles = activeTenant.sedes || [
    { id: 'sede-palermo', name: 'Sede Palermo' },
    { id: 'sede-recoleta', name: 'Sede Recoleta' },
    { id: 'sede-bellini', name: 'Sede Bellini' },
  ];

  const handleCreateQueja = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quejaTitulo.trim() || !quejaDesc.trim()) return;

    const cod = `MED-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newCase: ConflictCase = {
      id: `conf-${Date.now()}`,
      codigoAnonimo: cod,
      tipo: quejaTipo,
      titulo: sanitizeInput(quejaTitulo),
      descripcion: sanitizeInput(quejaDesc),
      sedeId: quejaSede,
      departamento: sanitizeInput(quejaDept),
      fechaReporte: new Date().toISOString().split('T')[0],
      estado: 'abierto',
      mediadorAsignado: 'Comité de Convivencia Laboral',
      actasMediacion: [],
    };

    const updated = [newCase, ...cases];
    setCases(updated);
    StorageService.saveConflictCases(activeTenant.id, updated);
    setTicketSuccess(`¡Incidente radicado confidencialmente! Tu código de seguimiento es: ${cod}`);
    setQuejaTitulo('');
    setQuejaDesc('');
    setSelectedCase(newCase);
  };

  const handleAddActa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase || !actaResumen.trim()) return;

    const acuerdosArr = actaAcuerdos
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const nuevaActa = {
      id: `acta-${Date.now()}`,
      fecha: new Date().toISOString().replace('T', ' ').substring(0, 16),
      resumen: sanitizeInput(actaResumen),
      acuerdos: acuerdosArr.length > 0 ? acuerdosArr : ['Seguimiento continuo pautado.'],
      registradoPor: 'Lic. Sofía Albarracín (RRHH)',
    };

    const updated = cases.map((c) => {
      if (c.id !== selectedCase.id) return c;
      return {
        ...c,
        estado: nuevoEstado,
        actasMediacion: [...c.actasMediacion, nuevaActa],
      };
    });

    setCases(updated);
    StorageService.saveConflictCases(activeTenant.id, updated);
    setSelectedCase(updated.find((c) => c.id === selectedCase.id) || null);
    setIsActaModalOpen(false);
    setActaResumen('');
    setActaAcuerdos('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full">
                Canal Confidencial de Convivencia
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {isAdmin ? 'Panel de Mediación & Acuerdos' : 'Solo Vista de Seguimiento'}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Gestión de Conflictos, Incidentes & Mediación
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Canal estructurado para recepción de incidentes laborales, trazabilidad de expedientes y
              registro inmutable de acuerdos para prevenir escalamientos críticos.
            </p>
          </div>

          <div className="flex items-center p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl shrink-0">
            <button
              onClick={() => setActiveTab('casos')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'casos' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Expedientes ({cases.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('nueva_queja');
                setTicketSuccess(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'nueva_queja' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Radicar Queja / Incidente
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: LISTA Y EXPEDIENTE */}
      {activeTab === 'casos' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cases List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Casos Registrados
            </h3>
            {cases.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedCase?.id === c.id
                    ? 'bg-zinc-900 border-indigo-500 shadow-md'
                    : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-mono text-indigo-400 font-bold">{c.codigoAnonimo}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      c.estado === 'resuelto' || c.estado === 'acuerdo_alcanzado'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}
                  >
                    {c.estado.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white line-clamp-1">{c.titulo}</h4>
                <div className="flex justify-between items-center text-[10px] text-zinc-500 mt-2 pt-2 border-t border-zinc-800">
                  <span>{c.departamento}</span>
                  <span className="font-mono">{c.fechaReporte}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Case Detail View */}
          {selectedCase && (
            <div className="lg:col-span-2 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-indigo-400">{selectedCase.codigoAnonimo}</span>
                    <span className="text-xs text-zinc-500">· {selectedCase.departamento}</span>
                  </div>
                  <h2 className="text-base font-bold text-white">{selectedCase.titulo}</h2>
                </div>

                <div className="text-right">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                      selectedCase.estado === 'resuelto' || selectedCase.estado === 'acuerdo_alcanzado'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {selectedCase.estado.replace('_', ' ')}
                  </span>
                  <div className="text-[10px] text-zinc-500 font-mono mt-1">
                    Reportado: {selectedCase.fechaReporte}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-zinc-300">Descripción del Caso:</span>
                <p className="text-xs text-zinc-300 bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80 leading-relaxed">
                  {selectedCase.descripcion}
                </p>
              </div>

              {/* Mediation Log */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Bitácora de Mediación & Actas ({selectedCase.actasMediacion.length})
                  </h3>
                  {isAdmin && (
                    <button
                      onClick={() => setIsActaModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Registrar Acta / Intervención</span>
                    </button>
                  )}
                </div>

                {selectedCase.actasMediacion.length === 0 ? (
                  <div className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-800 text-xs text-zinc-500 text-center italic">
                    Expediente en análisis inicial. Aún no se han asentado actas de mediación.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedCase.actasMediacion.map((acta) => (
                      <div key={acta.id} className="p-4 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-zinc-400 border-b border-zinc-800/60 pb-1.5">
                          <span className="font-semibold text-indigo-300">{acta.registradoPor}</span>
                          <span className="font-mono">{acta.fecha}</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">{acta.resumen}</p>
                        <div className="pt-1.5 space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Acuerdos Establecidos:
                          </span>
                          <ul className="space-y-1 text-xs text-emerald-300">
                            {acta.acuerdos.map((ac, i) => (
                              <li key={i} className="flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span>{ac}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: NUEVA QUEJA / INCIDENTE */}
      {activeTab === 'nueva_queja' && (
        <div className="max-w-2xl mx-auto bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-5">
          <div className="border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-rose-400 mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Canal Seguro & Confidencial</span>
            </div>
            <h2 className="text-lg font-bold text-white">Radicar Incidente o Situación de Convivencia</h2>
            <p className="text-xs text-zinc-400">
              Este formulario es tratado bajo estricta confidencialidad por el comité de RRHH y mediadores designados.
            </p>
          </div>

          {ticketSuccess ? (
            <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">Incidente Registrado Exitosamente</h3>
              <p className="text-xs text-zinc-300">{ticketSuccess}</p>
              <button
                onClick={() => {
                  setTicketSuccess(null);
                  setActiveTab('casos');
                }}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold rounded-lg"
              >
                Volver a la Lista de Expedientes
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateQueja} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Título del Incidente</label>
                <input
                  type="text"
                  required
                  value={quejaTitulo}
                  onChange={(e) => setQuejaTitulo(e.target.value)}
                  placeholder="Ej. Desacuerdo en asignación de turnos o trato inadecuado..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Tipo de Situación</label>
                  <select
                    value={quejaTipo}
                    onChange={(e) => setQuejaTipo(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                  >
                    <option value="comunicacion">Problemas de Comunicación / Tono</option>
                    <option value="conducta">Conducta Inapropiada / Convivencia</option>
                    <option value="condiciones">Condiciones de Seguridad / Turnos</option>
                    <option value="acoso">Hostigamiento / Maltrato</option>
                    <option value="otro">Otro Motivo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Sede del Incidente</label>
                  <select
                    value={quejaSede}
                    onChange={(e) => setQuejaSede(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                  >
                    {sedesDisponibles.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Departamento Afectado</label>
                <input
                  type="text"
                  required
                  value={quejaDept}
                  onChange={(e) => setQuejaDept(e.target.value)}
                  placeholder="Ej. Front Desk / Housekeeping"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Relato de los Hechos (Fecha, involucrados y descripción detallada)
                </label>
                <textarea
                  rows={4}
                  required
                  value={quejaDesc}
                  onChange={(e) => setQuejaDesc(e.target.value)}
                  placeholder="Describe con precisión qué ocurrió, cuándo y qué solución esperas..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('casos')}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Radicar Queja Formal</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Modal: Registrar Acta de Mediación (Admin Only) */}
      {isActaModalOpen && selectedCase && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full space-y-4">
            <h3 className="text-base font-bold text-white">Registrar Acta de Mediación</h3>
            <p className="text-xs text-indigo-400 font-mono">{selectedCase.codigoAnonimo}</p>

            <form onSubmit={handleAddActa} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Estado Procesal del Caso</label>
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="en_mediacion">En Mediación Activa</option>
                  <option value="acuerdo_alcanzado">Acuerdo Alcanzado</option>
                  <option value="resuelto">Caso Resuelto & Cerrado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Resumen de la Sesión de Mediación</label>
                <textarea
                  rows={3}
                  required
                  value={actaResumen}
                  onChange={(e) => setActaResumen(e.target.value)}
                  placeholder="Detalla los puntos tratados con las partes involucradas..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Acuerdos Concretos (Un acuerdo por línea)
                </label>
                <textarea
                  rows={3}
                  value={actaAcuerdos}
                  onChange={(e) => setActaAcuerdos(e.target.value)}
                  placeholder="Ej. Revisión quincenal de turnos&#10;Disculpas y compromiso mutuo"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsActaModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Acta en Expediente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
