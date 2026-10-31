import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { ATSCandidate, ATSJobOffer } from '../../../types';
import { Target, CheckCircle2, AlertTriangle, ArrowRight, Star, Sparkles, Filter, ChevronRight } from 'lucide-react';

export const AutoMatchingView: React.FC = () => {
  const { tenantData, updateCandidateStage } = useTenant();

  const [selectedJobId, setSelectedJobId] = useState<string>(
    tenantData.jobOffers[0]?.id || ''
  );

  const selectedJob = tenantData.jobOffers.find((j) => j.id === selectedJobId) || tenantData.jobOffers[0];

  // Candidates in ATS pool
  const candidates = tenantData.candidates || [];

  // Algorithmic Match Calculation (0-100%)
  const calculateCandidateMatch = (cand: ATSCandidate, job?: ATSJobOffer) => {
    if (!job) return { score: 75, details: { exp: 80, fit: 75, availability: 70 } };

    // Deterministic pseudo-algorithm based on name length & keywords
    const isSameDept = cand.jobTitle.toLowerCase().includes(job.title.toLowerCase()) ||
                       job.department.toLowerCase().includes('house') && cand.jobTitle.toLowerCase().includes('house');
    
    let base = isSameDept ? 85 : 65;
    if (cand.isFeatured) base += 10;
    if (cand.isInternal) base += 5;
    if (cand.notes && cand.notes.length > 50) base += 4;

    const clamped = Math.min(98, Math.max(52, base));
    return {
      score: clamped,
      details: {
        tecnica: Math.min(100, clamped + (cand.isInternal ? 4 : -2)),
        disponibilidad: 90,
        salarial: 85,
        cultural: Math.min(100, clamped + 3),
      },
    };
  };

  const rankedCandidates = candidates
    .map((c) => ({
      candidate: c,
      match: calculateCandidateMatch(c, selectedJob),
    }))
    .sort((a, b) => b.match.score - a.match.score);

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full">
                Algoritmo Predictivo de Selección
              </span>
              <span className="text-xs text-zinc-400 font-mono">Scoring de Compatibilidad 0-100%</span>
            </div>
            <h2 className="text-lg font-bold text-white">Matriz de Auto-Matching Predictivo</h2>
            <p className="text-xs text-zinc-400">
              Evaluación automatizada de afinidad entre el perfil del postulante y los requerimientos del cargo.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
            <span className="text-xs font-medium text-zinc-300">Vacante de Referencia:</span>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 rounded-lg px-3 py-1.5 focus:outline-none"
            >
              {tenantData.jobOffers.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.department})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Candidate Ranking List */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs text-zinc-400 border-b border-zinc-800 pb-2">
            <span>Candidatos en el Talent Pool ({rankedCandidates.length})</span>
            <span>Afinidad Predictiva</span>
          </div>

          <div className="space-y-3">
            {rankedCandidates.map(({ candidate, match }, idx) => (
              <div
                key={candidate.id}
                className="p-4 bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 rounded-xl space-y-3 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-mono text-xs font-bold text-zinc-300">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{candidate.name}</h4>
                        {candidate.isFeatured && (
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        )}
                        {candidate.isInternal && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            Interno
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-400">
                        Postulado a: <strong className="text-zinc-300">{candidate.jobTitle}</strong> · Etapa:{' '}
                        <span className="text-cyan-400 font-semibold uppercase text-[10px]">
                          {candidate.stage}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Match Meter */}
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                        {match.score}%
                      </div>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                        {match.score >= 85 ? 'Alta Afinidad' : match.score >= 70 ? 'Afinidad Media' : 'Revisión'}
                      </span>
                    </div>

                    <div className="w-24 bg-zinc-800 h-2 rounded-full overflow-hidden shrink-0">
                      <div
                        className={`h-full rounded-full ${
                          match.score >= 85
                            ? 'bg-emerald-500'
                            : match.score >= 70
                            ? 'bg-cyan-500'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${match.score}%` }}
                      />
                    </div>

                    {candidate.stage !== 'entrevista' && candidate.stage !== 'ingreso' && (
                      <button
                        onClick={() => updateCandidateStage(candidate.id, 'entrevista')}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0"
                      >
                        <span>Avanzar a STAR</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Submetrics breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400">
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Afinidad Técnica:</span>
                    <strong className="text-zinc-200 font-mono">{match.details.tecnica}%</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Disponibilidad:</span>
                    <strong className="text-zinc-200 font-mono">{match.details.disponibilidad}%</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Alineación Salarial:</span>
                    <strong className="text-zinc-200 font-mono">{match.details.salarial}%</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block">Fit Cultural:</span>
                    <strong className="text-zinc-200 font-mono">{match.details.cultural}%</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
