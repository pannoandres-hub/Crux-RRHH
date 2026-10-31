import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { useAuth } from '../../../context/AuthContext';
import { StorageService } from '../../../services/storage';
import {
  TrendingUp,
  Users,
  Briefcase,
  HeartHandshake,
  DollarSign,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  ChevronRight,
  Filter,
  Flame,
  Award,
} from 'lucide-react';

export const ModDashboardEjecutivo: React.FC = () => {
  const { activeTenant } = useTenant();
  const { role } = useAuth();
  const tenantData = StorageService.getTenantData(activeTenant.id);
  const burnoutScores = StorageService.getBurnoutScores(activeTenant.id);
  const nueveBox = StorageService.getNueveBox(activeTenant.id);

  const [dateRange, setDateRange] = useState<'30d' | '90d' | '12m'>('90d');
  const [selectedSede, setSelectedSede] = useState<string>('todas');

  // Computed metrics
  const totalEmployees = tenantData.employeeMatrix?.length || 24;
  const activePostulantes = tenantData.candidates?.length || 18;
  const avgTimeToHire = '19.4 días';
  const turnoverRate = '4.2%';
  const eNPS = '+48';

  // Sede breakdown
  const sedesList = activeTenant.sedes || [
    { id: 'sede-palermo', name: 'Sede Palermo' },
    { id: 'sede-recoleta', name: 'Sede Recoleta' },
    { id: 'sede-bellini', name: 'Sede Bellini' },
  ];

  // 9-Box top talent count
  const topTalentCount = nueveBox.filter(
    (b) => (b.desempeno === 3 && b.potencial === 3) || (b.desempeno === 3 && b.potencial === 2)
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Banner Executive */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded-full">
                Vista de Alta Dirección
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {activeTenant.name} · Consolidado Multi-Módulo
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Dashboard Ejecutivo & Core People Analytics
            </h1>
            <p className="text-xs text-zinc-400 mt-1 max-w-3xl">
              Consolidación en tiempo real de métricas de Selección (ATS), Nómina y Plantilla,
              Índices de Clima Laboral, Matriz 9-Box y Alertas Epidemiológicas de Burnout.
            </p>
          </div>

          {/* Time & Sede Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center bg-zinc-950/80 border border-zinc-800 rounded-xl p-1">
              <button
                onClick={() => setDateRange('30d')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                  dateRange === '30d' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Últimos 30d
              </button>
              <button
                onClick={() => setDateRange('90d')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                  dateRange === '90d' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Trimestre
              </button>
              <button
                onClick={() => setDateRange('12m')}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all ${
                  dateRange === '12m' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Anual
              </button>
            </div>

            <select
              value={selectedSede}
              onChange={(e) => setSelectedSede(e.target.value)}
              className="bg-zinc-950/80 border border-zinc-800 text-zinc-300 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="todas">Todas las Sedes</option>
              {sedesList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Headcount */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Headcount Activo</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">{totalEmployees}</div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+3 incorporaciones en el período</span>
          </div>
        </div>

        {/* ATS Pipeline */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Candidatos en ATS</span>
            <Briefcase className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">{activePostulantes}</div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tiempo prom.: <strong className="text-zinc-200">{avgTimeToHire}</strong></span>
          </div>
        </div>

        {/* Rotación / Turnover */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Tasa de Rotación</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">{turnoverRate}</div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-400">
            <span>Dentro de banda benchmark (&lt; 6%)</span>
          </div>
        </div>

        {/* eNPS Clima */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Índice eNPS</span>
            <HeartHandshake className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">{eNPS}</div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-rose-300">
            <span>Clima Excelente (Promotores 68%)</span>
          </div>
        </div>

        {/* Top Talent 9-Box */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 relative overflow-hidden">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Talento Clave (9-Box)</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono tabular-nums">{topTalentCount} Colabs</div>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-amber-400">
            <span>Con PDI y plan de sucesión activo</span>
          </div>
        </div>
      </div>

      {/* Section 2: Detailed Correlated Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ATS & Recruiting Health */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">Pipeline de Selección Activo</h2>
            </div>
            <span className="text-xs text-zinc-400 font-mono">5 Etapas</span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-300">1. Postulados en Portal</span>
                <span className="text-zinc-400 font-mono">12</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-300">2. Screened & Auto-Matching</span>
                <span className="text-zinc-400 font-mono">7</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: '58%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-300">3. Entrevista Técnica STAR</span>
                <span className="text-zinc-400 font-mono">4</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: '33%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-300">4. Oferta Económica</span>
                <span className="text-zinc-400 font-mono">2</span>
              </div>
              <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '16%' }} />
              </div>
            </div>
          </div>

          <div className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-800/80 text-xs text-zinc-400 space-y-1">
            <div className="text-zinc-200 font-medium">Auto-Matching Promedio: 84.6%</div>
            <p>Los candidatos evaluados presentan alta afinidad técnica en las áreas de Front Desk y Housekeeping.</p>
          </div>
        </div>

        {/* Burnout Risk Copenhagen Matrix */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Semáforos de Desgaste (CBI)</h2>
            </div>
            <span className="text-xs text-zinc-400">Salud Laboral</span>
          </div>

          <div className="space-y-3">
            {burnoutScores.map((score, i) => (
              <div key={i} className="p-3 bg-zinc-950/70 border border-zinc-800/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-200">{score.departamento}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      score.nivelRiesgo === 'bajo'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : score.nivelRiesgo === 'moderado'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    Riesgo {score.nivelRiesgo}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] text-zinc-400">
                  <div>
                    <span className="block text-zinc-500 text-[10px]">Personal</span>
                    <span className="font-mono text-zinc-300 tabular-nums">{score.agotamientoPersonal}%</span>
                  </div>
                  <div>
                    <span className="block text-zinc-500 text-[10px]">Laboral</span>
                    <span className="font-mono text-zinc-300 tabular-nums">{score.agotamientoLaboral}%</span>
                  </div>
                  <div>
                    <span className="block text-zinc-500 text-[10px]">Clientes</span>
                    <span className="font-mono text-zinc-300 tabular-nums">{score.agotamientoClientes}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nómina, Masa Salarial & Sedes */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-white">Distribución por Sedes</h2>
            </div>
            <span className="text-xs text-zinc-400 font-mono">Nómina Activa</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-zinc-200">Sede Palermo</span>
                <span className="text-zinc-400 font-mono">11 colaboradores (45%)</span>
              </div>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full rounded-full" style={{ width: '45%' }} />
              </div>
            </div>

            <div className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-zinc-200">Sede Recoleta</span>
                <span className="text-zinc-400 font-mono">7 colaboradores (30%)</span>
              </div>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full" style={{ width: '30%' }} />
              </div>
            </div>

            <div className="p-3 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-zinc-200">Sede Bellini</span>
                <span className="text-zinc-400 font-mono">6 colaboradores (25%)</span>
              </div>
              <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '25%' }} />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
            <span>Cumplimiento Onboarding:</span>
            <span className="text-emerald-400 font-semibold font-mono">94.8% completado</span>
          </div>
        </div>
      </div>
    </div>
  );
};
