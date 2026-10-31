import React, { useState } from 'react';
import { useTenant } from '../../../context/TenantContext';
import { StorageService } from '../../../services/storage';
import { NueveBoxEvaluacion, BigFiveResult, RIASECResult, CourseItem } from '../../../types';
import {
  Award,
  Compass,
  GraduationCap,
  Sparkles,
  Users,
  Target,
  Play,
  CheckCircle2,
  FileCheck2,
  Plus,
  Search,
  Filter,
  ExternalLink,
  ChevronRight,
  UserCheck,
  BookOpen,
  HelpCircle,
  Clock,
  ArrowRight,
  Shield,
} from 'lucide-react';

export const ModDesarrolloPersonal: React.FC = () => {
  const { activeTenant } = useTenant();

  const [activeTab, setActiveTab] = useState<'9box' | 'psicometria' | 'elearning'>('9box');
  const [selectedDept, setSelectedDept] = useState<string>('todos');

  // 9-Box state
  const [evaluaciones9Box, setEvaluaciones9Box] = useState<NueveBoxEvaluacion[]>(() =>
    StorageService.getNueveBox(activeTenant.id)
  );
  const [selectedColab9Box, setSelectedColab9Box] = useState<NueveBoxEvaluacion | null>(() =>
    evaluaciones9Box[0] || null
  );

  // Psychometrics state
  const [bigFiveData] = useState<BigFiveResult[]>(() =>
    StorageService.getBigFive(activeTenant.id)
  );
  const [riasecData] = useState<RIASECResult[]>(() =>
    StorageService.getRIASEC(activeTenant.id)
  );
  const [selectedColabPsico, setSelectedColabPsico] = useState<string>(
    bigFiveData[0]?.colaboradorLegajo || 'LEG-1044'
  );

  // E-Learning state
  const [courses, setCourses] = useState<CourseItem[]>(() =>
    StorageService.getCourses(activeTenant.id)
  );
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(() => courses[0] || null);
  const [activeLessonIndex, setActiveLessonIndex] = useState<number>(0);
  const [completedLessons, setCompletedLessons] = useState<Record<string, boolean>>({
    'lec-1': true,
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number } | null>(null);

  // New Course Modal (Admin)
  const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseCat, setNewCourseCat] = useState('Liderazgo & Desarrollo');
  const [newCourseVideoUrl, setNewCourseVideoUrl] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  // 9-Box grid definitions (X: Desempeño 1-3, Y: Potencial 1-3)
  const cuadrantesDef: Record<string, { title: string; color: string; desc: string }> = {
    '1-3': { title: 'Diamante en Bruto', color: 'from-amber-500/20 to-amber-900/10 border-amber-500/30 text-amber-300', desc: 'Bajo desempeño, alto potencial. Requiere acompañamiento y coaching.' },
    '2-3': { title: 'Crecimiento Rápido', color: 'from-cyan-500/20 to-cyan-900/10 border-cyan-500/30 text-cyan-300', desc: 'Desempeño medio, alto potencial. Promotor de innovación.' },
    '3-3': { title: 'Estrella / Sucesor Natural', color: 'from-emerald-500/20 to-emerald-900/10 border-emerald-500/40 text-emerald-300', desc: 'Máximo desempeño y potencial. Plan de sucesión clave.' },

    '1-2': { title: 'Enigma de Desarrollo', color: 'from-purple-500/20 to-purple-900/10 border-purple-500/30 text-purple-300', desc: 'Desempeño bajo, potencial medio. Evaluar adecuación al puesto.' },
    '2-2': { title: 'Desempeño Clave / Núcleo', color: 'from-indigo-500/20 to-indigo-900/10 border-indigo-500/30 text-indigo-300', desc: 'Desempeño medio, potencial medio. Columna vertebral operativa.' },
    '3-2': { title: 'Alto Impacto / Futuro Líder', color: 'from-teal-500/20 to-teal-900/10 border-teal-500/30 text-teal-300', desc: 'Alto desempeño, potencial medio. Excelente mentor de pares.' },

    '1-1': { title: 'Riesgo de Talento', color: 'from-rose-500/20 to-rose-900/10 border-rose-500/30 text-rose-300', desc: 'Bajo desempeño y potencial. Plan de acción urgente o reubicación.' },
    '2-1': { title: 'Dilema de Efectividad', color: 'from-orange-500/20 to-orange-900/10 border-orange-500/30 text-orange-300', desc: 'Desempeño medio, bajo potencial. Mantener en rol actual con métricas.' },
    '3-1': { title: 'Especialista Clave / Sólido', color: 'from-blue-500/20 to-blue-900/10 border-blue-500/30 text-blue-300', desc: 'Alto desempeño, bajo potencial de liderazgo. Profesional confiable.' },
  };

  // Filtered 9-box items
  const filtered9Box = evaluaciones9Box.filter((e) =>
    selectedDept === 'todos' ? true : e.departamento === selectedDept
  );

  // Psychometrics active user data
  const activeBigFive = bigFiveData.find((b) => b.colaboradorLegajo === selectedColabPsico) || bigFiveData[0];
  const activeRIASEC = riasecData.find((r) => r.colaboradorLegajo === selectedColabPsico) || riasecData[0];

  // Radar SVG Math for Big Five
  const getRadarPoints = () => {
    if (!activeBigFive) return '';
    const center = 140;
    const radius = 100;
    const values = [
      activeBigFive.apertura,
      activeBigFive.responsabilidad,
      activeBigFive.extraversion,
      activeBigFive.amabilidad,
      activeBigFive.estabilidadEmocional,
    ];
    const total = values.length;
    return values
      .map((val, i) => {
        const angle = (Math.PI * 2 / total) * i - Math.PI / 2;
        const r = (val / 100) * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(' ');
  };

  const handleLessonToggle = (lecId: string) => {
    setCompletedLessons((prev) => ({
      ...prev,
      [lecId]: !prev[lecId],
    }));
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    let correct = 0;
    selectedCourse.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.respuestaCorrectaIndex) {
        correct++;
      }
    });
    setQuizScore({ correct, total: selectedCourse.quiz.length });
    setQuizSubmitted(true);
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) return;
    const newCourse: CourseItem = {
      id: `course-${Date.now()}`,
      titulo: newCourseTitle.trim(),
      categoria: newCourseCat,
      duracionMinutos: 30,
      videoUrl: newCourseVideoUrl.trim() || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      descripcion: newCourseDesc.trim() || 'Curso corporativo de desarrollo profesional.',
      lecciones: [
        { id: `lec-${Date.now()}-1`, titulo: '1. Introducción y Conceptos Básicos', duracion: '10 min', videoOffset: 0 },
        { id: `lec-${Date.now()}-2`, titulo: '2. Aplicación Práctica y Casos', duracion: '15 min', videoOffset: 60 },
      ],
      quiz: [
        {
          id: `q-${Date.now()}-1`,
          pregunta: '¿Cuál es el objetivo principal de este módulo de capacitación?',
          opciones: [
            'Cumplir con una formalidad sin aplicación en el puesto',
            'Incorporar mejores prácticas observables en el trabajo diario',
            'Reemplazar la comunicación directa con los supervisores',
            'Ninguna de las anteriores',
          ],
          respuestaCorrectaIndex: 1,
        },
      ],
      totalEstudiantes: 0,
    };
    const updated = [newCourse, ...courses];
    setCourses(updated);
    StorageService.saveCourses(activeTenant.id, updated);
    setSelectedCourse(newCourse);
    setIsAddCourseModalOpen(false);
    setNewCourseTitle('');
    setNewCourseDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
                Exclusivo Alta Dirección & RRHH
              </span>
              <span className="text-xs text-zinc-400 font-mono">Talent Management & Succession</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Desarrollo de Personal, Potencial & E-Learning
            </h1>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Gestión unificada de talento mediante la Matriz 9-Box con PDIs automáticos,
              evaluaciones psicométricas científicas (Big Five y RIASEC) y campus de formación corporativa.
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center p-1 bg-zinc-950/80 border border-zinc-800 rounded-xl shrink-0">
            <button
              onClick={() => setActiveTab('9box')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === '9box' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Matriz 9-Box</span>
            </button>
            <button
              onClick={() => setActiveTab('psicometria')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'psicometria' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Psicometría Científica</span>
            </button>
            <button
              onClick={() => setActiveTab('elearning')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'elearning' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Campus E-Learning</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: 9-BOX MATRIX */}
      {activeTab === '9box' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/50 p-4 border border-zinc-800/80 rounded-xl">
            <div className="flex items-center gap-3">
              <Filter className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-medium text-zinc-300">Filtrar por Departamento:</span>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                <option value="todos">Todos los Departamentos</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Front Desk">Front Desk</option>
                <option value="Alimentos y Bebidas">Alimentos y Bebidas</option>
                <option value="Mantenimiento & Edilicio">Mantenimiento</option>
              </select>
            </div>
            <div className="text-xs text-zinc-400">
              Evaluaciones cargadas: <strong className="text-zinc-200 font-mono">{filtered9Box.length} colaboradores</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 9-Box Grid (3x3) */}
            <div className="lg:col-span-2 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-zinc-800 pb-2">
                <span className="font-semibold text-zinc-300">Eje Vertical: Potencial</span>
                <span className="font-semibold text-zinc-300">Eje Horizontal: Desempeño</span>
              </div>

              {/* 3x3 Grid */}
              <div className="grid grid-cols-3 gap-3">
                {[3, 2, 1].map((potencialVal) => (
                  <React.Fragment key={`row-${potencialVal}`}>
                    {[1, 2, 3].map((desempenoVal) => {
                      const coordKey = `${desempenoVal}-${potencialVal}`;
                      const def = cuadrantesDef[coordKey];
                      const colabsInQuadrant = filtered9Box.filter(
                        (c) => c.desempeno === desempenoVal && c.potencial === potencialVal
                      );

                      return (
                        <div
                          key={coordKey}
                          className={`min-h-[125px] rounded-xl border p-3 flex flex-col justify-between transition-all bg-gradient-to-b ${def.color}`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <h3 className="text-[11px] font-bold leading-tight truncate">
                                {def.title}
                              </h3>
                              <span className="text-[10px] opacity-70 font-mono">
                                ({desempenoVal},{potencialVal})
                              </span>
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-1 line-clamp-1">{def.desc}</p>
                          </div>

                          <div className="mt-2 space-y-1">
                            {colabsInQuadrant.length === 0 ? (
                              <div className="text-[10px] text-zinc-500 italic">Sin colaboradores</div>
                            ) : (
                              colabsInQuadrant.map((colab) => (
                                <button
                                  key={colab.id}
                                  onClick={() => setSelectedColab9Box(colab)}
                                  className={`w-full text-left px-2 py-1 rounded text-[11px] font-medium transition-all flex items-center justify-between ${
                                    selectedColab9Box?.id === colab.id
                                      ? 'bg-white text-zinc-900 shadow-md font-bold'
                                      : 'bg-zinc-950/60 hover:bg-zinc-950 text-zinc-200'
                                  }`}
                                >
                                  <span className="truncate">{colab.colaboradorNombre}</span>
                                  <span className="text-[9px] opacity-70 font-mono ml-1">{colab.colaboradorLegajo}</span>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>

              {/* Axis Footnote */}
              <div className="flex justify-between items-center text-[11px] text-zinc-400 pt-2 border-t border-zinc-800">
                <span>◀ Bajo Desempeño</span>
                <span>Desempeño Medio</span>
                <span>Alto Desempeño ▶</span>
              </div>
            </div>

            {/* PDI & Individual Profile Panel */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 space-y-4">
              {selectedColab9Box ? (
                <>
                  <div className="border-b border-zinc-800 pb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      Plan de Desarrollo Individual (PDI)
                    </span>
                    <h2 className="text-base font-bold text-white mt-1">
                      {selectedColab9Box.colaboradorNombre}
                    </h2>
                    <div className="text-xs text-zinc-400 font-mono">
                      {selectedColab9Box.cargo} · {selectedColab9Box.departamento}
                    </div>
                  </div>

                  <div className="p-3 bg-zinc-950/70 border border-zinc-800/80 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Cuadrante Asignado
                    </span>
                    <div className="text-xs font-semibold text-indigo-300">
                      {selectedColab9Box.cuadranteNombre}
                    </div>
                    <div className="flex gap-4 text-[11px] text-zinc-400 font-mono mt-1">
                      <span>Desempeño: <strong>{selectedColab9Box.desempeno}/3</strong></span>
                      <span>Potencial: <strong>{selectedColab9Box.potencial}/3</strong></span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Objetivo Principal de Carrera:</span>
                    </span>
                    <p className="text-xs text-zinc-300 bg-zinc-950/50 p-2.5 rounded-lg border border-zinc-800/60 leading-relaxed">
                      {selectedColab9Box.pdi.objetivoPrincipal}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-zinc-300">Acciones Clave Recomendadas:</span>
                    <ul className="space-y-1.5 text-xs text-zinc-400">
                      {selectedColab9Box.pdi.accionesClave.map((acc, i) => (
                        <li key={i} className="flex items-start gap-2 bg-zinc-950/40 p-2 rounded border border-zinc-800/40">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{acc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 border-t border-zinc-800 space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Mentor asignado:</span>
                      <strong className="text-zinc-200">{selectedColab9Box.pdi.mentorAsignado}</strong>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Próxima revisión:</span>
                      <strong className="text-zinc-200 font-mono">{selectedColab9Box.pdi.fechaRevision}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('elearning')}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all shadow-md"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Ver Cursos Recomendados del PDI</span>
                  </button>
                </>
              ) : (
                <div className="text-center py-10 text-zinc-500 text-xs">
                  Selecciona un colaborador en la matriz para ver su Plan de Desarrollo Individual.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PSYCHOMETRICS (BIG FIVE & RIASEC) */}
      {activeTab === 'psicometria' && (
        <div className="space-y-6">
          {/* Colaborador selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl">
            <div className="flex items-center gap-3">
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-medium text-zinc-300">Seleccionar Perfil Psicométrico:</span>
              <select
                value={selectedColabPsico}
                onChange={(e) => setSelectedColabPsico(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                {bigFiveData.map((b) => (
                  <option key={b.colaboradorLegajo} value={b.colaboradorLegajo}>
                    {b.colaboradorNombre} ({b.cargo})
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-zinc-400 font-mono">
              Modelos Científicos Abiertos: IPIP de Goldberg (Big Five) & RIASEC O*NET (Holland)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* BIG FIVE RADAR CARD */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">Test de Personalidad Big Five (IPIP)</h2>
                  <p className="text-xs text-zinc-400">Cinco grandes factores de personalidad en el trabajo</p>
                </div>
                <span className="text-xs text-indigo-400 font-mono">{activeBigFive?.fechaEvaluacion}</span>
              </div>

              {/* Native SVG Radar Chart */}
              <div className="flex justify-center py-2">
                <svg width="280" height="280" className="overflow-visible">
                  {/* Concentric Polygons */}
                  {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, idx) => {
                    const radius = 100 * level;
                    const center = 140;
                    const pts = [0, 1, 2, 3, 4]
                      .map((i) => {
                        const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
                        return `${center + radius * Math.cos(a)},${center + radius * Math.sin(a)}`;
                      })
                      .join(' ');
                    return (
                      <polygon
                        key={idx}
                        points={pts}
                        fill="none"
                        stroke="#27272a"
                        strokeWidth="1"
                        strokeDasharray={idx === 4 ? 'none' : '2,2'}
                      />
                    );
                  })}

                  {/* Axes lines */}
                  {[0, 1, 2, 3, 4].map((i) => {
                    const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
                    const x2 = 140 + 100 * Math.cos(a);
                    const y2 = 140 + 100 * Math.sin(a);
                    return <line key={i} x1="140" y1="140" x2={x2} y2={y2} stroke="#3f3f46" strokeWidth="1" />;
                  })}

                  {/* Data Polygon */}
                  <polygon
                    points={getRadarPoints()}
                    fill="rgba(99, 102, 241, 0.35)"
                    stroke="#818cf8"
                    strokeWidth="2.5"
                  />

                  {/* Dimension Labels */}
                  <text x="140" y="25" textAnchor="middle" fill="#a1a1aa" fontSize="10" fontWeight="bold">Apertura</text>
                  <text x="248" y="105" textAnchor="start" fill="#a1a1aa" fontSize="10" fontWeight="bold">Responsabilidad</text>
                  <text x="210" y="240" textAnchor="start" fill="#a1a1aa" fontSize="10" fontWeight="bold">Extraversión</text>
                  <text x="70" y="240" textAnchor="end" fill="#a1a1aa" fontSize="10" fontWeight="bold">Amabilidad</text>
                  <text x="32" y="105" textAnchor="end" fill="#a1a1aa" fontSize="10" fontWeight="bold">Estabilidad</text>
                </svg>
              </div>

              {/* Trait Values Strip */}
              <div className="grid grid-cols-5 gap-2 text-center pt-2 border-t border-zinc-800">
                <div className="p-1.5 bg-zinc-950/50 rounded-lg">
                  <span className="block text-[10px] text-zinc-500">Apertura</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">{activeBigFive?.apertura}%</span>
                </div>
                <div className="p-1.5 bg-zinc-950/50 rounded-lg">
                  <span className="block text-[10px] text-zinc-500">Responsab.</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">{activeBigFive?.responsabilidad}%</span>
                </div>
                <div className="p-1.5 bg-zinc-950/50 rounded-lg">
                  <span className="block text-[10px] text-zinc-500">Extravers.</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">{activeBigFive?.extraversion}%</span>
                </div>
                <div className="p-1.5 bg-zinc-950/50 rounded-lg">
                  <span className="block text-[10px] text-zinc-500">Amabilidad</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">{activeBigFive?.amabilidad}%</span>
                </div>
                <div className="p-1.5 bg-zinc-950/50 rounded-lg">
                  <span className="block text-[10px] text-zinc-500">Estabilidad</span>
                  <span className="text-xs font-bold text-indigo-400 font-mono">{activeBigFive?.estabilidadEmocional}%</span>
                </div>
              </div>

              <div className="p-3 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-1.5 text-xs">
                <strong className="text-zinc-200">Fortalezas Destacadas:</strong>
                <p className="text-zinc-400 leading-relaxed">{activeBigFive?.resumenFortalezas}</p>
                <div className="pt-1 text-zinc-400">
                  <strong className="text-amber-400">Oportunidad de Coaching:</strong> {activeBigFive?.areasDesarrollo}
                </div>
              </div>
            </div>

            {/* RIASEC VOCATIONAL HOLLAND CARD */}
            <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white">Intereses Vocacionales RIASEC (O*NET)</h2>
                  <p className="text-xs text-zinc-400">Alineación vocacional para movilidad interna y planes de sucesión</p>
                </div>
                <span className="text-xs text-emerald-400 font-semibold font-mono">
                  {activeRIASEC?.vocacionPredominante}
                </span>
              </div>

              {/* Horizontal Bars */}
              <div className="space-y-3 pt-2">
                {[
                  { label: 'Realista (R) - Práctico, mecánico, concreto', val: activeRIASEC?.realista || 0, color: 'bg-blue-500' },
                  { label: 'Investigador (I) - Analítico, científico, lógico', val: activeRIASEC?.investigador || 0, color: 'bg-cyan-500' },
                  { label: 'Artístico (A) - Expresivo, innovador, estético', val: activeRIASEC?.artistico || 0, color: 'bg-purple-500' },
                  { label: 'Social (S) - Cooperativo, formador, empático', val: activeRIASEC?.social || 0, color: 'bg-emerald-500' },
                  { label: 'Emprendedor (E) - Liderazgo, influencia, metas', val: activeRIASEC?.emprendedor || 0, color: 'bg-amber-500' },
                  { label: 'Convencional (C) - Metódico, organizado, datos', val: activeRIASEC?.convencional || 0, color: 'bg-rose-500' },
                ].map((dim, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300">{dim.label}</span>
                      <span className="text-zinc-400 font-mono tabular-nums">{dim.val}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div className={`${dim.color} h-full rounded-full transition-all`} style={{ width: `${dim.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-2">
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Cargos Internos Recomendados por Compatibilidad Vocacional:</span>
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeRIASEC?.cargosCompatibles.map((cargo, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg"
                    >
                      {cargo}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: E-LEARNING CAMPUS */}
      {activeTab === 'elearning' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl">
            <div>
              <h2 className="text-sm font-bold text-white">Campus E-Learning & Capacitación Continua</h2>
              <p className="text-xs text-zinc-400">Lecciones en video, seguimiento de avance y evaluaciones de certificación</p>
            </div>
            <button
              onClick={() => setIsAddCourseModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-md self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Crear Nuevo Curso</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Courses Sidebar List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Catálogo de Cursos ({courses.length})
              </h3>
              {courses.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedCourse(c);
                    setActiveLessonIndex(0);
                    setQuizSubmitted(false);
                    setQuizScore(null);
                    setQuizAnswers({});
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedCourse?.id === c.id
                      ? 'bg-zinc-900 border-indigo-500 shadow-lg shadow-indigo-950/20'
                      : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                    <span className="text-indigo-400 font-medium">{c.categoria}</span>
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" /> {c.duracionMinutos} min
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-2">{c.titulo}</h4>
                  <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">{c.descripcion}</p>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/80 text-[10px] text-zinc-400">
                    <span>{c.lecciones.length} lecciones</span>
                    <span className="text-emerald-400 font-semibold">{c.totalEstudiantes} inscriptos</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Video Player & Lesson Player */}
            {selectedCourse && (
              <div className="lg:col-span-2 space-y-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    {selectedCourse.categoria}
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1">{selectedCourse.titulo}</h2>
                  <p className="text-xs text-zinc-400 mt-1">{selectedCourse.descripcion}</p>
                </div>

                {/* HTML5 Video Player */}
                <div className="bg-black rounded-xl overflow-hidden aspect-video relative border border-zinc-800 flex items-center justify-center">
                  <video
                    controls
                    className="w-full h-full object-contain"
                    src={selectedCourse.videoUrl}
                    poster="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80"
                  >
                    Tu navegador no soporta el reproductor de video HTML5.
                  </video>
                </div>

                {/* Lessons checklist */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Módulos y Lecciones del Curso
                  </h3>
                  <div className="space-y-2">
                    {selectedCourse.lecciones.map((lec, idx) => (
                      <div
                        key={lec.id}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                          activeLessonIndex === idx
                            ? 'bg-indigo-950/40 border-indigo-500/60 text-white'
                            : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300'
                        }`}
                      >
                        <div
                          className="flex items-center gap-3 cursor-pointer flex-1"
                          onClick={() => setActiveLessonIndex(idx)}
                        >
                          <Play className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="font-medium">{lec.titulo}</span>
                          <span className="text-[11px] text-zinc-500 font-mono">({lec.duracion})</span>
                        </div>

                        <button
                          onClick={() => handleLessonToggle(lec.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-all ${
                            completedLessons[lec.id]
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{completedLessons[lec.id] ? 'Completada' : 'Marcar Leída'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive Certification Quiz */}
                <div className="pt-4 border-t border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-bold text-white">Evaluación de Certificación del Módulo</h3>
                    </div>
                    {quizScore && (
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold font-mono ${
                          quizScore.correct === quizScore.total
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        Puntaje: {quizScore.correct} / {quizScore.total}
                      </span>
                    )}
                  </div>

                  <form onSubmit={handleQuizSubmit} className="space-y-4">
                    {selectedCourse.quiz.map((q, qIdx) => (
                      <div key={q.id} className="p-4 bg-zinc-950/70 border border-zinc-800 rounded-xl space-y-3">
                        <span className="text-xs font-semibold text-zinc-200">
                          {qIdx + 1}. {q.pregunta}
                        </span>
                        <div className="space-y-2">
                          {q.opciones.map((opt, optIdx) => (
                            <label
                              key={optIdx}
                              className={`flex items-center gap-2.5 p-2 rounded-lg text-xs cursor-pointer transition-all ${
                                quizAnswers[q.id] === optIdx
                                  ? 'bg-indigo-600/20 border border-indigo-500/40 text-white'
                                  : 'bg-zinc-900/40 hover:bg-zinc-900 border border-zinc-800/40 text-zinc-300'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${q.id}`}
                                checked={quizAnswers[q.id] === optIdx}
                                onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: optIdx })}
                                className="text-indigo-600 focus:ring-0"
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all shadow-md flex items-center gap-2"
                      >
                        <FileCheck2 className="w-4 h-4" />
                        <span>Calificar y Emitir Certificado</span>
                      </button>

                      {quizSubmitted && quizScore && quizScore.correct === quizScore.total && (
                        <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>¡Felicitaciones! Has aprobado y tu certificado ha sido emitido.</span>
                        </div>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Crear Curso */}
      {isAddCourseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-lg w-full space-y-4">
            <h3 className="text-base font-bold text-white">Crear Nuevo Curso Corporativo</h3>
            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Título del Curso</label>
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="Ej. Protocolo de Calidad en Habitaciones"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Categoría</label>
                <select
                  value={newCourseCat}
                  onChange={(e) => setNewCourseCat(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Liderazgo & Desarrollo">Liderazgo & Desarrollo</option>
                  <option value="Atención al Cliente">Atención al Cliente</option>
                  <option value="Higiene & Seguridad">Higiene & Seguridad</option>
                  <option value="Operaciones & Técnica">Operaciones & Técnica</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">URL de Video de la Lección (MP4)</label>
                <input
                  type="url"
                  value={newCourseVideoUrl}
                  onChange={(e) => setNewCourseVideoUrl(e.target.value)}
                  placeholder="https://... o dejar vacío para muestra predeterminada"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Descripción Breve</label>
                <textarea
                  rows={3}
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  placeholder="Describe los objetivos y aprendizajes del curso..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg p-2.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddCourseModalOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                >
                  Guardar Curso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
