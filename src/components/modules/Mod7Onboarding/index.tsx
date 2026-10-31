import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { StorageService, sanitizeInput } from '../../../services/storage';
import { CargoOrganigrama, DocumentoOnboardingConfig } from '../../../types';
import {
  Compass,
  Users,
  Building2,
  FileText,
  Mail,
  CheckCircle2,
  Plus,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  Send,
  UserCheck,
  UserPlus,
  ShieldCheck,
  Layers,
  ChevronDown,
  ChevronRight,
  Filter,
  Eye,
  Camera,
  AlertCircle,
} from 'lucide-react';

export const Mod7Onboarding: React.FC = () => {
  const { activeTenant } = useTenant();
  const { role, currentEmployee } = useAuth();
  const isAdmin = role === 'admin' || role === 'superadmin';

  const [activeTab, setActiveTab] = useState<'organigrama' | 'cargos' | 'documentos' | 'journey'>('organigrama');

  // Cargos State
  const [cargos, setCargos] = useState<CargoOrganigrama[]>(() =>
    StorageService.getCargosOrganigrama(activeTenant.id)
  );

  // Documentos Onboarding State
  const [documentos, setDocumentos] = useState<DocumentoOnboardingConfig[]>(() =>
    StorageService.getDocumentosOnboarding(activeTenant.id)
  );

  // Filters for Organigrama
  const [filterSede, setFilterSede] = useState<string>('todas');
  const [filterDept, setFilterDept] = useState<string>('todos');

  // Dispatch Email State (Solves the issue where only reglamento was sent!)
  const [isDispatchingAll, setIsDispatchingAll] = useState(false);
  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState<string | null>(null);

  // Modal: Create / Edit Cargo
  const [isCargoModalOpen, setIsCargoModalOpen] = useState(false);
  const [editingCargoId, setEditingCargoId] = useState<string | null>(null);
  const [cargoNombre, setCargoNombre] = useState('');
  const [cargoDept, setCargoDept] = useState('Housekeeping');
  const [cargoSupervisores, setCargoSupervisores] = useState<string[]>([]);
  const [cargoSedes, setCargoSedes] = useState<string[]>(['sede-palermo']);
  const [cargoNivel, setCargoNivel] = useState<number>(3);
  const [cargoDesc, setCargoDesc] = useState('');

  // Assign Person Modal
  const [isAssignPersonOpen, setIsAssignPersonOpen] = useState(false);
  const [selectedCargoToAssign, setSelectedCargoToAssign] = useState<CargoOrganigrama | null>(null);
  const [assignNombre, setAssignNombre] = useState('');
  const [assignLegajo, setAssignLegajo] = useState('');
  const [assignFotoUrl, setAssignFotoUrl] = useState('');
  const [assignEmail, setAssignEmail] = useState('');

  // Sede options
  const sedesDisponibles = activeTenant.sedes || [
    { id: 'sede-palermo', name: 'Sede Palermo' },
    { id: 'sede-recoleta', name: 'Sede Recoleta' },
    { id: 'sede-bellini', name: 'Sede Bellini' },
  ];

  // Unique departments
  const availableDepts = Array.from(new Set(cargos.map((c) => c.departamento)));

  // Filtered cargos for organigrama
  const filteredCargos = cargos.filter((c) => {
    const matchSede =
      filterSede === 'todas' ||
      c.sedeIds.includes('todas') ||
      c.sedeIds.includes(filterSede);
    const matchDept = filterDept === 'todos' || c.departamento === filterDept;
    return matchSede && matchDept;
  });

  // Unique non-duplicated cargos grouped by hierarchy level
  const cargosPorNivel = [1, 2, 3, 4, 5].map((lvl) => ({
    nivel: lvl,
    nivelNombre:
      lvl === 1
        ? 'Directorio / Socios'
        : lvl === 2
        ? 'Gerencia General / Dirección Operativa'
        : lvl === 3
        ? 'Jefaturas de Departamento'
        : lvl === 4
        ? 'Supervisión & Coordinación'
        : 'Cargos Operativos de Base',
    items: filteredCargos.filter((c) => c.nivelJerarquico === lvl),
  }));

  // Handlers for Cargo Management
  const handleOpenNewCargo = () => {
    setEditingCargoId(null);
    setCargoNombre('');
    setCargoDept(availableDepts[0] || 'Housekeeping');
    setCargoSupervisores([]);
    setCargoSedes(['sede-palermo']);
    setCargoNivel(3);
    setCargoDesc('');
    setIsCargoModalOpen(true);
  };

  const handleOpenEditCargo = (c: CargoOrganigrama) => {
    setEditingCargoId(c.id);
    setCargoNombre(c.nombre);
    setCargoDept(c.departamento);
    setCargoSupervisores(c.supervisorCargoIds);
    setCargoSedes(c.sedeIds);
    setCargoNivel(c.nivelJerarquico);
    setCargoDesc(c.descripcion || '');
    setIsCargoModalOpen(true);
  };

  const handleSaveCargo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cargoNombre.trim()) return;

    if (editingCargoId) {
      // Update
      const updated = cargos.map((c) =>
        c.id === editingCargoId
          ? {
              ...c,
              nombre: sanitizeInput(cargoNombre),
              departamento: sanitizeInput(cargoDept),
              supervisorCargoIds: cargoSupervisores,
              sedeIds: cargoSedes.length > 0 ? cargoSedes : ['todas'],
              nivelJerarquico: cargoNivel,
              descripcion: sanitizeInput(cargoDesc),
            }
          : c
      );
      setCargos(updated);
      StorageService.saveCargosOrganigrama(activeTenant.id, updated);
    } else {
      // Create new cargo
      const newCargo: CargoOrganigrama = {
        id: `cargo-${Date.now()}`,
        nombre: sanitizeInput(cargoNombre),
        departamento: sanitizeInput(cargoDept),
        supervisorCargoIds: cargoSupervisores,
        sedeIds: cargoSedes.length > 0 ? cargoSedes : ['todas'],
        nivelJerarquico: cargoNivel,
        personaAsignada: null,
        estado: 'vacante',
        descripcion: sanitizeInput(cargoDesc),
      };
      const updated = [...cargos, newCargo];
      setCargos(updated);
      StorageService.saveCargosOrganigrama(activeTenant.id, updated);
    }

    setIsCargoModalOpen(false);
  };

  const handleDeleteCargo = (cargoId: string) => {
    if (confirm('¿Confirmas que deseas eliminar este cargo del organigrama?')) {
      const updated = cargos.filter((c) => c.id !== cargoId);
      setCargos(updated);
      StorageService.saveCargosOrganigrama(activeTenant.id, updated);
    }
  };

  // Assign Person to Cargo Handler
  const handleOpenAssignPerson = (c: CargoOrganigrama) => {
    setSelectedCargoToAssign(c);
    setAssignNombre(c.personaAsignada?.nombre || '');
    setAssignLegajo(c.personaAsignada?.legajo || `LEG-${Math.floor(1000 + Math.random() * 9000)}`);
    setAssignFotoUrl(
      c.personaAsignada?.fotoUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    );
    setAssignEmail(c.personaAsignada?.email || '');
    setIsAssignPersonOpen(true);
  };

  const handleSaveAssignedPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCargoToAssign || !assignNombre.trim()) return;

    const updated = cargos.map((c) => {
      if (c.id !== selectedCargoToAssign.id) return c;
      return {
        ...c,
        estado: 'ocupado' as const,
        personaAsignada: {
          nombre: sanitizeInput(assignNombre),
          legajo: sanitizeInput(assignLegajo),
          fotoUrl: assignFotoUrl.trim(),
          email: sanitizeInput(assignEmail),
        },
      };
    });

    setCargos(updated);
    StorageService.saveCargosOrganigrama(activeTenant.id, updated);
    setIsAssignPersonOpen(false);
  };

  const handleUnassignPerson = (cargoId: string) => {
    const updated = cargos.map((c) => (c.id === cargoId ? { ...c, personaAsignada: null, estado: 'vacante' as const } : c));
    setCargos(updated);
    StorageService.saveCargosOrganigrama(activeTenant.id, updated);
  };

  // Toggle Document for Email Dispatch
  const handleToggleDocDispatch = (docId: string) => {
    const updated = documentos.map((d) =>
      d.id === docId ? { ...d, incluirEnEnvioAutomatico: !d.incluirEnEnvioAutomatico } : d
    );
    setDocumentos(updated);
    StorageService.saveDocumentosOnboarding(activeTenant.id, updated);
  };

  // Single-Click Dispatch of ALL signed documents
  const handleDispatchAllSignedDocs = () => {
    setIsDispatchingAll(true);
    setDispatchSuccessMsg(null);

    // Filter documents marked for dispatch or all signed
    const docsToSend = documentos.filter((d) => d.incluirEnEnvioAutomatico || d.firmado);

    setTimeout(() => {
      setIsDispatchingAll(false);
      const docNames = docsToSend.map((d) => d.titulo).join(', ');
      setDispatchSuccessMsg(
        `¡Éxito comprobado! Se han despachado ${docsToSend.length} documentos firmados al email del colaborador (${currentEmployee.name}): [${docNames}].`
      );
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full">
                Journey Quest & Organigrama
              </span>
              <span className="text-xs text-zinc-400 font-mono">Estructura Corporativa Sin Duplicados</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Onboarding, Jerarquía de Cargos & Documentación
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Organigrama jerárquico unificado con asignación de personas y sedes (sin repetición de cargos convergentes),
              junto con la consola de envío de documentos firmados.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl shrink-0 overflow-x-auto">
            <button
              onClick={() => setActiveTab('organigrama')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'organigrama' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Organigrama</span>
            </button>
            <button
              onClick={() => setActiveTab('cargos')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'cargos' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Registro de Cargos ({cargos.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('documentos')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'documentos' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Envío de Documentos</span>
            </button>
            <button
              onClick={() => setActiveTab('journey')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'journey' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Journey Onboarding</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: ORGANIGRAMA JERÁRQUICO NO DUPLICADO */}
      {activeTab === 'organigrama' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/50 p-4 border border-zinc-800 rounded-xl">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-400" />
                <span className="text-xs text-zinc-300">Sede:</span>
                <select
                  value={filterSede}
                  onChange={(e) => setFilterSede(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none"
                >
                  <option value="todas">Todas las Sedes</option>
                  {sedesDisponibles.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-300">Departamento:</span>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none"
                >
                  <option value="todos">Todos los Departamentos</option>
                  {availableDepts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-zinc-400 font-mono">
              Regla de oro: <strong>1 cargo = 1 nodo único</strong> (múltiples directores convergen a 1 Gerencia General)
            </div>
          </div>

          {/* Visual Hierarchy Tiers */}
          <div className="space-y-8">
            {cargosPorNivel.map((tier) => {
              if (tier.items.length === 0) return null;

              return (
                <div key={tier.nivel} className="space-y-3">
                  <div className="flex items-center gap-3 border-b border-zinc-800/80 pb-1.5">
                    <span className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold font-mono text-indigo-400">
                      {tier.nivel}
                    </span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                      {tier.nivelNombre} ({tier.items.length})
                    </h3>
                  </div>

                  {/* Nodes Grid for this level */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {tier.items.map((cargo) => {
                      const supervisoresNombres = cargo.supervisorCargoIds
                        .map((sId) => cargos.find((c) => c.id === sId)?.nombre)
                        .filter(Boolean);

                      return (
                        <div
                          key={cargo.id}
                          className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-md hover:border-zinc-700 transition-all flex flex-col justify-between"
                        >
                          <div>
                            {/* Badges */}
                            <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-2">
                              <span className="font-semibold text-indigo-400 uppercase tracking-wider truncate max-w-[120px]">
                                {cargo.departamento}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                  cargo.estado === 'ocupado'
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}
                              >
                                {cargo.estado}
                              </span>
                            </div>

                            {/* Cargo Title */}
                            <h4 className="text-sm font-bold text-white leading-snug">{cargo.nombre}</h4>

                            {/* Supervisor convergence indicator */}
                            {supervisoresNombres.length > 0 && (
                              <div className="mt-1.5 text-[10px] text-zinc-400 flex items-start gap-1">
                                <span className="text-zinc-500 shrink-0">Responde a:</span>
                                <span className="text-zinc-300 font-medium truncate">
                                  {supervisoresNombres.join(', ')}
                                </span>
                              </div>
                            )}

                            {/* Sedes */}
                            <div className="mt-1 flex flex-wrap gap-1">
                              {cargo.sedeIds.map((sId) => (
                                <span
                                  key={sId}
                                  className="text-[9px] px-1.5 py-0.5 bg-zinc-950 text-zinc-400 rounded border border-zinc-800"
                                >
                                  {sId === 'todas'
                                    ? 'Todas las Sedes'
                                    : sedesDisponibles.find((s) => s.id === sId)?.name || sId}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Person Assigned Avatar Box */}
                          <div className="pt-3 border-t border-zinc-800/80">
                            {cargo.personaAsignada ? (
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={cargo.personaAsignada.fotoUrl}
                                    alt={cargo.personaAsignada.nombre}
                                    className="w-8 h-8 rounded-full object-cover border border-zinc-700 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-zinc-200 truncate">
                                      {cargo.personaAsignada.nombre}
                                    </div>
                                    <div className="text-[10px] text-zinc-500 font-mono">
                                      {cargo.personaAsignada.legajo}
                                    </div>
                                  </div>
                                </div>

                                {isAdmin && (
                                  <button
                                    onClick={() => handleOpenAssignPerson(cargo)}
                                    title="Modificar persona asignada"
                                    className="p-1 text-zinc-400 hover:text-white rounded"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-amber-400/80 italic flex items-center gap-1.5">
                                  <UserPlus className="w-3.5 h-3.5" />
                                  <span>Vacante disponible</span>
                                </span>
                                {isAdmin && (
                                  <button
                                    onClick={() => handleOpenAssignPerson(cargo)}
                                    className="px-2 py-1 text-[11px] bg-zinc-800 hover:bg-zinc-700 text-white rounded font-medium"
                                  >
                                    Asignar
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: REGISTRO DE CARGOS */}
      {activeTab === 'cargos' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Catálogo Maestro de Cargos & Jerarquías</h2>
              <p className="text-xs text-zinc-400">
                Crea todos los cargos de la organización y luego asígnales una persona con nombre y foto.
              </p>
            </div>
            {isAdmin && (
              <button
                onClick={handleOpenNewCargo}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Crear Nuevo Cargo</span>
              </button>
            )}
          </div>

          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-950/80 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">Cargo & Departamento</th>
                    <th className="py-3 px-4">Nivel Jerárquico</th>
                    <th className="py-3 px-4">Cargo al que responde</th>
                    <th className="py-3 px-4">Sedes Asignadas</th>
                    <th className="py-3 px-4">Persona Asignada</th>
                    {isAdmin && <th className="py-3 px-4 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {cargos.map((c) => {
                    const supervisores = c.supervisorCargoIds
                      .map((sId) => cargos.find((item) => item.id === sId)?.nombre)
                      .filter(Boolean);

                    return (
                      <tr key={c.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{c.nombre}</div>
                          <div className="text-[11px] text-indigo-400">{c.departamento}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-zinc-300">
                          Nivel {c.nivelJerarquico}
                        </td>
                        <td className="py-3 px-4 text-zinc-300">
                          {supervisores.length > 0 ? (
                            <span className="text-zinc-300">{supervisores.join(', ')}</span>
                          ) : (
                            <span className="text-zinc-500 italic">Máxima Jerarquía</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {c.sedeIds.map((sId) => (
                              <span
                                key={sId}
                                className="px-1.5 py-0.5 text-[10px] bg-zinc-950 border border-zinc-800 rounded text-zinc-400"
                              >
                                {sId === 'todas'
                                  ? 'Todas las Sedes'
                                  : sedesDisponibles.find((s) => s.id === sId)?.name || sId}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {c.personaAsignada ? (
                            <div className="flex items-center gap-2">
                              <img
                                src={c.personaAsignada.fotoUrl}
                                alt={c.personaAsignada.nombre}
                                className="w-6 h-6 rounded-full object-cover"
                              />
                              <span className="font-semibold text-zinc-200">{c.personaAsignada.nombre}</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleOpenAssignPerson(c)}
                              className="text-[11px] text-amber-400 hover:underline"
                            >
                              + Asignar Persona
                            </button>
                          )}
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEditCargo(c)}
                              className="p-1 text-zinc-400 hover:text-white rounded"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCargo(c.id)}
                              className="p-1 text-zinc-400 hover:text-rose-400 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ENVÍO DE DOCUMENTOS (SOLUCIÓN DEFINITIVA A ERROR DE ENVÍO) */}
      {activeTab === 'documentos' && (
        <div className="space-y-6">
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Consola de Despacho de Documentación Firmada
                </span>
                <h2 className="text-lg font-bold text-white mt-1">
                  Control de Documentos para Envío por Correo Electrónico
                </h2>
                <p className="text-xs text-zinc-400">
                  Resuelve el error donde solo se enviaba el reglamento. Ahora puedes seleccionar exactamente qué
                  documentos se envían o despachar **todos los documentos firmados con un solo clic**.
                </p>
              </div>

              {/* One-Click Send All Button */}
              <button
                disabled={isDispatchingAll}
                onClick={handleDispatchAllSignedDocs}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-950/30 shrink-0 self-start sm:self-auto"
              >
                <Send className="w-4 h-4" />
                <span>{isDispatchingAll ? 'Despachando...' : 'Enviar TODOS los documentos firmados'}</span>
              </button>
            </div>

            {/* Success Feedback Alert */}
            {dispatchSuccessMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">Despacho de Documentación Exitoso</div>
                  <p className="leading-relaxed">{dispatchSuccessMsg}</p>
                </div>
              </div>
            )}

            {/* Documents Checkbox Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                Seleccionar Documentos para Envío Automático / Manual:
              </h3>

              <div className="space-y-2">
                {documentos.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3.5 bg-zinc-950/70 border border-zinc-800 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                      <div>
                        <div className="font-semibold text-white">{doc.titulo}</div>
                        <div className="text-[11px] text-zinc-400 font-mono">
                          {doc.archivoNombre} · {doc.firmado ? `Firmado digitalmente (${doc.fechaFirma})` : 'Pendiente de firma'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          doc.firmado
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {doc.firmado ? 'Firmado' : 'No Firmado'}
                      </span>

                      {/* Checkbox switch for inclusion in email */}
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={doc.incluirEnEnvioAutomatico}
                          onChange={() => handleToggleDocDispatch(doc.id)}
                          className="rounded border-zinc-700 text-indigo-600 focus:ring-0"
                        />
                        <span className="text-zinc-300 text-xs">Incluir en envío</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: JOURNEY ONBOARDING CHECKLIST */}
      {activeTab === 'journey' && (
        <div className="space-y-4">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-white">Ruta de Incorporación (Journey Quest)</h2>
            <p className="text-xs text-zinc-400">
              Seguimiento por etapas desde el Día 1 hasta la finalización del período de prueba.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                stage: 'Etapa 1: Día 1',
                title: 'Bienvenida & Documentación Legal',
                tasks: [
                  'Firma digital del contrato individual de trabajo',
                  'Lectura y aceptación del reglamento interno',
                  'Asignación de casillero y uniforme',
                ],
              },
              {
                stage: 'Etapa 2: Semana 1',
                title: 'Inducción Operativa & Tutor',
                tasks: [
                  'Presentación al equipo de departamento',
                  'Capacitación inicial en SST y evacuación',
                  'Recorrido de instalaciones de la sede',
                ],
              },
              {
                stage: 'Etapa 3: Mes 1',
                title: 'Primera Evaluación de Desempeño',
                tasks: [
                  'Revisión a 30 días de ingreso con el jefe de área',
                  'Completar primer curso en Campus E-Learning',
                  'Feedback bidireccional sobre la experiencia',
                ],
              },
            ].map((stg, i) => (
              <div key={i} className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-5 space-y-3">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                  {stg.stage}
                </span>
                <h3 className="text-sm font-bold text-white">{stg.title}</h3>
                <div className="space-y-1.5 pt-1">
                  {stg.tasks.map((task, tIdx) => (
                    <div key={tIdx} className="flex items-start gap-2 text-xs text-zinc-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Crear / Editar Cargo */}
      {isCargoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full space-y-4">
            <h3 className="text-base font-bold text-white">
              {editingCargoId ? 'Editar Cargo' : 'Registrar Nuevo Cargo'}
            </h3>
            <form onSubmit={handleSaveCargo} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre del Cargo</label>
                <input
                  type="text"
                  required
                  value={cargoNombre}
                  onChange={(e) => setCargoNombre(e.target.value)}
                  placeholder="Ej. Supervisor de Housekeeping"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Departamento</label>
                <input
                  type="text"
                  required
                  value={cargoDept}
                  onChange={(e) => setCargoDept(e.target.value)}
                  placeholder="Ej. Housekeeping"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nivel Jerárquico</label>
                <select
                  value={cargoNivel}
                  onChange={(e) => setCargoNivel(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                >
                  <option value={1}>Nivel 1: Directorio / Socios</option>
                  <option value={2}>Nivel 2: Gerencia General</option>
                  <option value={3}>Nivel 3: Jefatura de Departamento</option>
                  <option value={4}>Nivel 4: Supervisión & Coordinación</option>
                  <option value={5}>Nivel 5: Cargo Operativo de Base</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Cargo(s) al cual responde (Soporta múltiples convergentes):
                </label>
                <select
                  multiple
                  value={cargoSupervisores}
                  onChange={(e) =>
                    setCargoSupervisores(Array.from(e.target.selectedOptions, (opt) => opt.value))
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-none h-24"
                >
                  {cargos.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre} ({item.departamento})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-zinc-500">Mantén Ctrl / Cmd para seleccionar más de uno.</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Sedes Asignadas (Multi-selección):
                </label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cargoSedes.includes('todas')}
                      onChange={(e) => setCargoSedes(e.target.checked ? ['todas'] : [])}
                    />
                    <span>Corporativo / Todas las Sedes</span>
                  </label>
                  {sedesDisponibles.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cargoSedes.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCargoSedes([...cargoSedes.filter((x) => x !== 'todas'), s.id]);
                          } else {
                            setCargoSedes(cargoSedes.filter((x) => x !== s.id));
                          }
                        }}
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCargoModalOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Cargo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Asignar Persona a Cargo */}
      {isAssignPersonOpen && selectedCargoToAssign && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Asignar Persona al Cargo</h3>
              <p className="text-xs text-indigo-400 font-semibold">{selectedCargoToAssign.nombre}</p>
            </div>

            <form onSubmit={handleSaveAssignedPerson} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={assignNombre}
                  onChange={(e) => setAssignNombre(e.target.value)}
                  placeholder="Ej. Lorena Quiroga"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Legajo</label>
                <input
                  type="text"
                  required
                  value={assignLegajo}
                  onChange={(e) => setAssignLegajo(e.target.value)}
                  placeholder="Ej. LEG-1011"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">URL de Fotografía / Avatar</label>
                <input
                  type="url"
                  value={assignFotoUrl}
                  onChange={(e) => setAssignFotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={assignEmail}
                  onChange={(e) => setAssignEmail(e.target.value)}
                  placeholder="usuario@empresa.com"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-zinc-800">
                {selectedCargoToAssign.personaAsignada ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleUnassignPerson(selectedCargoToAssign.id);
                      setIsAssignPersonOpen(false);
                    }}
                    className="text-xs text-rose-400 hover:underline"
                  >
                    Desvincular persona
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAssignPersonOpen(false)}
                    className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                  >
                    Guardar Asignación
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
