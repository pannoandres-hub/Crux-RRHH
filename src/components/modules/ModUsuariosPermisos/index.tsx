import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { StorageService, sanitizeInput } from '../../../services/storage';
import { UserAccountSecurity, ModuleKey, AccessRole } from '../../../types';
import {
  ShieldCheck,
  UserCheck,
  Key,
  Lock,
  Plus,
  Edit2,
  Trash2,
  CheckSquare,
  Square,
  RefreshCw,
  Search,
  Filter,
  AlertTriangle,
  UserPlus,
  Eye,
  EyeOff,
} from 'lucide-react';

export const ModUsuariosPermisos: React.FC = () => {
  const { activeTenant } = useTenant();
  const { role } = useAuth();

  const [users, setUsers] = useState<UserAccountSecurity[]>(() =>
    StorageService.getUserAccounts(activeTenant.id)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'todos' | 'nomina' | 'externo'>('todos');

  // Password Change Modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedUserForPass, setSelectedUserForPass] = useState<UserAccountSecurity | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passChangeSuccess, setPassChangeSuccess] = useState<string | null>(null);

  // User Permissions Modal
  const [isPermModalOpen, setIsPermModalOpen] = useState(false);
  const [selectedUserForPerm, setSelectedUserForPerm] = useState<UserAccountSecurity | null>(null);
  const [userRole, setUserRole] = useState<AccessRole>('employee');
  const [customPermEnabled, setCustomPermEnabled] = useState(false);
  const [selectedModules, setSelectedModules] = useState<ModuleKey[]>([]);

  // Create External User Modal
  const [isCreateExternalOpen, setIsCreateExternalOpen] = useState(false);
  const [extUsername, setExtUsername] = useState('');
  const [extFullName, setExtFullName] = useState('');
  const [extEmail, setExtEmail] = useState('');
  const [extCargo, setExtCargo] = useState('Consultor Externo');
  const [extDept, setExtDept] = useState('Servicios Externos');
  const [extRole, setExtRole] = useState<AccessRole>('employee');
  const [extPass, setExtPass] = useState('externo2026');

  const allAvailableModules: { key: ModuleKey; label: string }[] = [
    { key: 'dashboard_ejecutivo', label: 'Dashboard Ejecutivo (Core HR)' },
    { key: 'cartelera', label: 'Cartelera Digital' },
    { key: 'viandas', label: 'Comedor & Viandas' },
    { key: 'horarios', label: 'Horarios y Turnos' },
    { key: 'fichadas', label: 'Fichadas Biométricas' },
    { key: 'nomina', label: 'Nómina e Informes' },
    { key: 'legajos', label: 'Legajos Digitales' },
    { key: 'recibos', label: 'Recibos y Documentos' },
    { key: 'onboarding', label: 'Onboarding & Organigrama' },
    { key: 'ats', label: 'Portal de Empleos / ATS' },
    { key: 'clima', label: 'Clima Laboral y Bienestar' },
    { key: 'desarrollo_personal', label: 'Desarrollo de Personal (9-Box/Psico/E-Learning)' },
    { key: 'conflictos', label: 'Mediación de Conflictos' },
    { key: 'vacaciones', label: 'Gestión de Vacaciones' },
    { key: 'documentos', label: 'Gestor Documental & Firmas' },
    { key: 'tareas', label: 'Gestor de Tareas' },
    { key: 'alertas', label: 'Alertas Tempranas' },
    { key: 'usuarios_permisos', label: 'Gestión de Usuarios y Seguridad' },
  ];

  // Filtering users
  const filteredUsers = users.filter((u) => {
    const matchType = filterType === 'todos' || u.tipo === filterType;
    const matchQuery =
      u.nombreCompleto.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.cargo.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchQuery;
  });

  // Open Password Modal
  const handleOpenPasswordModal = (u: UserAccountSecurity) => {
    setSelectedUserForPass(u);
    setNewPassword('');
    setShowPassword(false);
    setPassChangeSuccess(null);
    setIsPasswordModalOpen(true);
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForPass || !newPassword.trim()) return;

    const updated = users.map((u) => {
      if (u.id !== selectedUserForPass.id) return u;
      return {
        ...u,
        passwordHash: newPassword.trim(),
        forcePasswordChange: false,
      };
    });

    setUsers(updated);
    StorageService.saveUserAccounts(activeTenant.id, updated);
    setPassChangeSuccess(
      `¡Contraseña actualizada exitosamente para ${selectedUserForPass.nombreCompleto}! Nueva clave: "${newPassword.trim()}"`
    );
    setTimeout(() => {
      setIsPasswordModalOpen(false);
      setPassChangeSuccess(null);
    }, 1500);
  };

  // Open Permissions Modal
  const handleOpenPermModal = (u: UserAccountSecurity) => {
    setSelectedUserForPerm(u);
    setUserRole(u.role);
    setCustomPermEnabled(u.customPermissionsEnabled);
    setSelectedModules(u.allowedModules);
    setIsPermModalOpen(true);
  };

  const handleSavePermModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForPerm) return;

    const updated = users.map((u) => {
      if (u.id !== selectedUserForPerm.id) return u;
      return {
        ...u,
        role: userRole,
        customPermissionsEnabled: customPermEnabled,
        allowedModules: selectedModules,
      };
    });

    setUsers(updated);
    StorageService.saveUserAccounts(activeTenant.id, updated);
    setIsPermModalOpen(false);
  };

  const handleToggleModulePermission = (modKey: ModuleKey) => {
    if (selectedModules.includes(modKey)) {
      setSelectedModules(selectedModules.filter((m) => m !== modKey));
    } else {
      setSelectedModules([...selectedModules, modKey]);
    }
  };

  // Create External User Handler
  const handleCreateExternalUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extUsername.trim() || !extFullName.trim()) return;

    const newUser: UserAccountSecurity = {
      id: `usr-ext-${Date.now()}`,
      username: sanitizeInput(extUsername.toLowerCase().trim()),
      nombreCompleto: sanitizeInput(extFullName),
      email: sanitizeInput(extEmail),
      cargo: sanitizeInput(extCargo),
      departamento: sanitizeInput(extDept),
      tipo: 'externo',
      role: extRole,
      customPermissionsEnabled: true,
      allowedModules: ['cartelera', 'horarios'],
      passwordHash: extPass.trim() || 'externo2026',
      forcePasswordChange: false,
      estado: 'activo',
    };

    const updated = [newUser, ...users];
    setUsers(updated);
    StorageService.saveUserAccounts(activeTenant.id, updated);
    setIsCreateExternalOpen(false);
    setExtUsername('');
    setExtFullName('');
    setExtEmail('');
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('¿Confirmas que deseas eliminar esta cuenta de usuario?')) {
      const updated = users.filter((u) => u.id !== userId);
      setUsers(updated);
      StorageService.saveUserAccounts(activeTenant.id, updated);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
                Seguridad & Control de Acceso (RBAC)
              </span>
              <span className="text-xs text-zinc-400 font-mono">Cuentas Nómina & Usuarios Externos</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Gestión de Usuarios, Contraseñas & Permisos
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Administración unificada de contraseñas por olvido o desvinculación, control de poderes por cargo y
              creación de usuarios externos con asignación granular de módulos mediante checkboxes.
            </p>
          </div>

          <button
            onClick={() => setIsCreateExternalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md self-start md:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Crear Usuario Externo</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl">
        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, usuario o cargo..."
            className="bg-transparent text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-zinc-400" />
          <span className="text-xs text-zinc-400">Origen:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none"
          >
            <option value="todos">Todos los Usuarios ({users.length})</option>
            <option value="nomina">Nómina Interna</option>
            <option value="externo">Usuarios Externos</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/80 text-zinc-400 uppercase font-mono text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3 px-4">Usuario & Nombre</th>
                <th className="py-3 px-4">Cargo / Departamento</th>
                <th className="py-3 px-4">Tipo & Rol Base</th>
                <th className="py-3 px-4">Poderes / Módulos Habilitados</th>
                <th className="py-3 px-4">Estado & Último Acceso</th>
                <th className="py-3 px-4 text-right">Acciones de Seguridad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-zinc-800/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-white">{u.nombreCompleto}</div>
                    <div className="text-[11px] text-zinc-400 font-mono">@{u.username} · {u.email}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-zinc-200 font-medium">{u.cargo}</div>
                    <div className="text-[10px] text-indigo-400">{u.departamento}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          u.tipo === 'nomina'
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {u.tipo}
                      </span>
                      <span className="text-xs text-zinc-300 font-semibold uppercase">{u.role}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {u.customPermissionsEnabled ? (
                      <span className="text-emerald-400 font-medium">
                        Personalizado ({u.allowedModules.length} módulos)
                      </span>
                    ) : (
                      <span className="text-zinc-400">Por defecto del rol ({u.role})</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-zinc-300 font-medium capitalize">{u.estado}</span>
                    </div>
                    <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      {u.lastLogin || 'Nunca'}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenPasswordModal(u)}
                      className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded text-[11px] font-semibold transition-all inline-flex items-center gap-1.5"
                    >
                      <Key className="w-3 h-3 text-amber-400" />
                      <span>Cambiar Clave</span>
                    </button>

                    <button
                      onClick={() => handleOpenPermModal(u)}
                      className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 rounded text-[11px] font-semibold transition-all inline-flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3 h-3" />
                      <span>Permisos</span>
                    </button>

                    {u.tipo === 'externo' && (
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1 text-zinc-500 hover:text-rose-400 rounded transition-colors inline-block"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Cambiar Contraseña */}
      {isPasswordModalOpen && selectedUserForPass && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Cambiar / Restablecer Contraseña</h3>
                <p className="text-xs text-zinc-400">{selectedUserForPass.nombreCompleto}</p>
              </div>
            </div>

            {passChangeSuccess ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold">
                {passChangeSuccess}
              </div>
            ) : (
              <form onSubmit={handleSavePassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Nueva Contraseña de Acceso:
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Ingresa la nueva clave..."
                      className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 pr-10 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-zinc-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const generated = `Crux#${Math.floor(1000 + Math.random() * 9000)}`;
                        setNewPassword(generated);
                        setShowPassword(true);
                      }}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Generar Clave Aleatoria Segura
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-zinc-950/70 rounded-xl border border-zinc-800/80 text-[11px] text-zinc-400 space-y-1">
                  <div className="text-zinc-200 font-medium">Nota de Seguridad Operativa:</div>
                  <p>
                    Usa esta función cuando un colaborador olvide su clave o para suspender el acceso de inmediato
                    en caso de desvinculación preventiva.
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setIsPasswordModalOpen(false)}
                    className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg"
                  >
                    Actualizar Contraseña
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Asignación Manual de Permisos & Módulos */}
      {isPermModalOpen && selectedUserForPerm && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-xl w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Configuración de Accesos y Módulos</h3>
                <p className="text-xs text-indigo-400 font-semibold">{selectedUserForPerm.nombreCompleto}</p>
              </div>
              <span className="text-xs text-zinc-400 font-mono">@{selectedUserForPerm.username}</span>
            </div>

            <form onSubmit={handleSavePermModal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Rol Base del Usuario:</label>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value as AccessRole)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="admin">Administrador (Control Total)</option>
                  <option value="jefe">Jefe de Área / Departamento</option>
                  <option value="employee">Colaborador Estándar</option>
                  <option value="cocina">Concesionario de Cocina / Viandas</option>
                  <option value="tesorero">Tesorero / Finanzas</option>
                  <option value="fichador">Kiosco Fichador Sede</option>
                </select>
              </div>

              {/* Checkbox switch for custom module permissions */}
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customPermEnabled}
                    onChange={(e) => setCustomPermEnabled(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-0"
                  />
                  <span className="text-xs font-bold text-white">
                    Habilitar asignación manual de módulos específicos (Poderes personalizados)
                  </span>
                </label>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Permite activar o desactivar individualmente el acceso a los módulos que el admin decida para este usuario.
                </p>
              </div>

              {/* Checkboxes of Modules */}
              {customPermEnabled && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Módulos Habilitados para este usuario:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {allAvailableModules.map((m) => (
                      <label
                        key={m.key}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                          selectedModules.includes(m.key)
                            ? 'bg-indigo-950/40 border-indigo-500/50 text-white'
                            : 'bg-zinc-950/40 border-zinc-800/80 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedModules.includes(m.key)}
                          onChange={() => handleToggleModulePermission(m.key)}
                          className="rounded text-indigo-600 focus:ring-0"
                        />
                        <span className="truncate">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsPermModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Permisos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear Usuario Externo */}
      {isCreateExternalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-white">Crear Usuario Externo (Fuera de Nómina)</h3>
            <form onSubmit={handleCreateExternalUser} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre Completo o Razón Social</label>
                <input
                  type="text"
                  required
                  value={extFullName}
                  onChange={(e) => setExtFullName(e.target.value)}
                  placeholder="Ej. Estudio Contable Martínez & Asoc."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Nombre de Usuario (Login)</label>
                <input
                  type="text"
                  required
                  value={extUsername}
                  onChange={(e) => setExtUsername(e.target.value)}
                  placeholder="Ej. auditoria.externa"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={extEmail}
                  onChange={(e) => setExtEmail(e.target.value)}
                  placeholder="contacto@estudio.com"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Rol Inicial</label>
                  <select
                    value={extRole}
                    onChange={(e) => setExtRole(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                  >
                    <option value="employee">Colaborador / Auditor</option>
                    <option value="cocina">Concesionario de Cocina</option>
                    <option value="tesorero">Tesorero Externo</option>
                    <option value="jefe">Líder Externo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Contraseña Inicial</label>
                  <input
                    type="text"
                    value={extPass}
                    onChange={(e) => setExtPass(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateExternalOpen(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
