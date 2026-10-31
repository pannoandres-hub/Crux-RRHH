import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { ATSJobOffer } from '../../../types';
import { Sparkles, Plus, CheckCircle2, Copy, FileText, ArrowRight } from 'lucide-react';

interface JDCopilotViewProps {
  onPublishJob: (job: Partial<ATSJobOffer>) => void;
}

export const JDCopilotView: React.FC<JDCopilotViewProps> = ({ onPublishJob }) => {
  const { activeTenant } = useTenant();

  const [roleTitle, setRoleTitle] = useState('Supervisor de Housekeeping');
  const [department, setDepartment] = useState('Housekeeping');
  const [seniority, setSeniority] = useState('Semi-Senior / Mando Medio');
  const [workType, setWorkType] = useState<'Presencial' | 'Híbrido' | 'Remoto'>('Presencial');
  const [sede, setSede] = useState('Sede Palermo');
  const [keySkills, setKeySkills] = useState('Liderazgo de equipos, control de calidad en pisos, gestión de inventarios');

  const [generatedJD, setGeneratedJD] = useState<{
    mision: string;
    responsabilidades: string[];
    requisitos: string[];
    competenciasSTAR: string[];
    beneficios: string[];
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [published, setPublished] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setPublished(false);
    setGeneratedJD({
      mision: `Liderar y supervisar de forma integral las operaciones de ${department} en ${sede}, garantizando los más altos estándares de excelencia, higiene y hospitalidad de la empresa.`,
      responsabilidades: [
        `Coordinar la asignación diaria de turnos y cuadrantes del equipo operativo en ${sede}.`,
        'Auditar y verificar el cumplimiento de los protocolos de limpieza y tiempos de entrega.',
        'Controlar el stock de amenities, insumos químicos y equipamiento de seguridad.',
        'Capacitar a nuevas incorporaciones y conducir las evaluaciones de desempeño periódicas.',
        'Actuar como nexo de comunicación directa entre la Gerencia General y el personal de base.',
      ],
      requisitos: [
        `Experiencia comprobable mínima de 2 años en posiciones similares de ${department}.`,
        'Manejo de herramientas informáticas de gestión hotelera / ERP.',
        'Disponibilidad para trabajar en turnos rotativos y fines de semana.',
        'Vocación de servicio, proactividad y sólida capacidad resolutiva ante imprevistos.',
      ],
      competenciasSTAR: [
        'Liderazgo participativo y motivación de personal operativo',
        'Resolución asertiva de situaciones críticas con huéspedes',
        'Rigor metódico y atención minuciosa al detalle',
        'Gestión eficiente del tiempo en picos de alta demanda',
      ],
      beneficios: [
        'Comedor en planta / Vianda cubierta por la empresa en todos los turnos',
        'Programa continuo de capacitación en el Campus E-Learning corporativo',
        'Día libre por cumpleaños y paquete de beneficios de bienestar',
        'Oportunidades reales de movilidad interna y plan de carrera',
      ],
    });
  };

  const handlePublish = () => {
    if (!generatedJD) return;
    onPublishJob({
      title: roleTitle,
      department: department,
      sede: sede,
      workType: workType,
      vacanciesTotal: 1,
      description: `${generatedJD.mision}\n\nResponsabilidades:\n${generatedJD.responsabilidades.join('\n')}`,
      publicRequirements: generatedJD.requisitos,
      internalRequirements: generatedJD.competenciasSTAR,
    });
    setPublished(true);
  };

  const handleCopy = () => {
    if (!generatedJD) return;
    const text = `PUESTO: ${roleTitle}\nDEPARTAMENTO: ${department}\nSEDE: ${sede}\n\nMISIÓN:\n${generatedJD.mision}\n\nRESPONSABILIDADES:\n- ${generatedJD.responsabilidades.join('\n- ')}\n\nREQUISITOS:\n- ${generatedJD.requisitos.join('\n- ')}\n\nBENEFICIOS:\n- ${generatedJD.beneficios.join('\n- ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full">
              Asistente de Job Descriptions
            </span>
            <span className="text-xs text-zinc-400 font-mono">Estandarización de Perfiles de Puesto</span>
          </div>
          <h2 className="text-lg font-bold text-white">JD Copilot · Generador de Perfiles y Competencias</h2>
          <p className="text-xs text-zinc-400">
            Formulación guiada de requerimientos técnicos, responsabilidades y competencias conductuales STAR para cualquier vacante.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form inputs */}
          <form onSubmit={handleGenerate} className="space-y-4 bg-zinc-950/70 p-5 rounded-xl border border-zinc-800">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Título del Cargo a Buscar</label>
              <input
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Departamento</label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Sede Destino</label>
                <input
                  type="text"
                  required
                  value={sede}
                  onChange={(e) => setSede(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Seniority</label>
                <select
                  value={seniority}
                  onChange={(e) => setSeniority(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="Junior / Operativo Inicial">Junior / Inicial</option>
                  <option value="Semi-Senior / Mando Medio">Semi-Senior</option>
                  <option value="Senior / Especialista">Senior / Especialista</option>
                  <option value="Liderazgo / Jefatura">Liderazgo / Jefatura</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Modalidad</label>
                <select
                  value={workType}
                  onChange={(e) => setWorkType(e.target.value as any)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2"
                >
                  <option value="Presencial">Presencial</option>
                  <option value="Híbrido">Híbrido</option>
                  <option value="Remoto">Remoto</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">Habilidades o Focos Clave</label>
              <textarea
                rows={3}
                value={keySkills}
                onChange={(e) => setKeySkills(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generar Job Description con JD Copilot</span>
            </button>
          </form>

          {/* Generated Result Output */}
          <div className="lg:col-span-2 space-y-4">
            {generatedJD ? (
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{roleTitle}</h3>
                    <div className="text-xs text-zinc-400 font-mono">
                      {department} · {sede} · {workType}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
                    </button>

                    <button
                      onClick={handlePublish}
                      disabled={published}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-md"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{published ? '¡Publicado en ATS!' : 'Publicar como Vacante'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">
                    Misión del Puesto
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
                    {generatedJD.mision}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Responsabilidades Principales
                    </span>
                    <ul className="space-y-1 text-xs text-zinc-300">
                      {generatedJD.responsabilidades.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-violet-400 font-bold">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Requisitos de Selección
                    </span>
                    <ul className="space-y-1 text-xs text-zinc-300">
                      {generatedJD.requisitos.map((req, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800 space-y-1.5">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                    Competencias Conductuales Evaluables en Entrevista STAR:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {generatedJD.competenciasSTAR.map((comp, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 text-xs bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-lg"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center border-2 border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500 space-y-2">
                <Sparkles className="w-8 h-8 text-zinc-600" />
                <div className="text-xs font-medium text-zinc-400">
                  Configura los parámetros del puesto a la izquierda y presiona Generar.
                </div>
                <p className="text-[11px] text-zinc-500 max-w-sm">
                  JD Copilot creará la estructura completa con requisitos, funciones y competencias para tu búsqueda activa.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
