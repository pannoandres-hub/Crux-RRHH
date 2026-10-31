# Plataforma Unificada RRHHCrux Enterprise: Arquitectura de Fusión & Módulos Integrados

Plan arquitectónico integral que fusiona de manera cohesiva la base de código de **RRHHCrux** con los nuevos módulos enterprise, adaptando la terminología, ubicaciones de pestañas, gestión de usuarios avanzada y jerarquía organizacional solicitada por el usuario.

> [!IMPORTANT]
> **Consolidación de Módulos y Decisiones Clave:**
> 1. **Gestión Integral de Usuarios y Credenciales (Admin)**:
>    - Administración centralizada de usuarios por cargo en nómina y creación de **usuarios externos** fuera de nómina.
>    - Asignación flexible de roles base (`admin`, `jefe`, `employee`, `cocina`, `tesorero`) o asignación **manual granular de permisos** y módulos específicos por usuario.
>    - Restablecimiento y cambio de contraseñas por olvido o desvinculación.
> 2. **Portal de Empleos (ATS) Enriquecido (Admin)**:
>    - Se integra dentro del módulo de Portal de Empleos existente de Crux, añadiendo pestañas para Pipeline Kanban (drag-and-drop), JD Copilot, Auto-Matching algorítmico (0-100%) y guías estructuradas STAR.
> 3. **Módulo Unificado de "Desarrollo de Personal y Potencial" (Solo Admin)**:
>    - **Pestaña 1: Matriz 9-Box**: Desempeño vs Potencial, filtrado por área y generación de PDI.
>    - **Pestaña 2: Psicometría Científica**: Big Five IPIP (radar SVG nativo) y RIASEC vocacional O*NET.
>    - **Pestaña 3: Campus E-Learning**: Gestión de cursos, lecciones en video, inscripciones, evaluaciones y certificaciones.
>    *(Los colaboradores y jefes acceden a sus cursos y certificaciones desde su vista de formación/capacitación).*
> 4. **Módulo Unificado de "Clima Laboral y Bienestar Organizacional"**:
>    - Unifica clima laboral, encuestas editables (modelo Insight Hub genérico), índices de bienestar, Copenhagen Burnout Inventory (CBI), índice WHO-5 y buzón anónimo (sin duplicar encuestas de pulso).
>    - **Admin**: Editor completo de formularios/encuestas, mapa de calor, análisis eNPS, semáforos CBI y generación de planes de acción.
>    - **Jefes**: Participación y puntuaciones de su equipo, y seguimiento activo con registro de progreso de los planes de acción asignados.
>    - **Colaboradores**: Respuesta anónima y ágil de encuestas de clima y pulsos emocionales.
> 5. **Onboarding & Jerarquía Organizacional (Journey Quest Genérico)**:
>    - **Organigrama No Duplicado**: Cada cargo/vacante aparece exactamente una vez. Si responde a múltiples superiores (ej. 3 directores -> 1 gerente general), convergen en un único nodo funcional sin duplicar tarjetas.
>    - **Registro de Cargos**: Nombre del cargo, Departamento, Cargo superior, Sedes (soporte multisede) y asignación de persona (nombre y foto).
>    - **Firma y Despacho Documental**: Consola para que el Admin seleccione qué documentos específicos se envían al finalizar de firmar, más botón de envío masivo de todos los documentos firmados con un solo clic.
> 6. **Recibos y Documentos + Entrevista de Offboarding**:
>    - Módulo renombrado **"Recibos y Documentos"**, donde se pueden asignar documentos para firma (contratos, anexos, acuerdos de desvinculación).
>    - Disparador de **Entrevista de Offboarding** ante una baja para retroalimentar las métricas de rotación en Informes de Nómina (con filtros por fecha).

---

## 1. Overview & Core Concept

La plataforma ofrece una experiencia enterprise todo-en-uno que armoniza el día a día operativo con la inteligencia estratégica de recursos humanos:
- **Operaciones Diarias**: Fichadas, horarios y turnos, viandas, vacaciones, recibos y documentos digitales.
- **Talento & Reclutamiento**: Portal de empleos con Kanban, evaluación STAR y scoring predictivo.
- **Desarrollo Estratégico**: Matriz 9-Box, diagnóstico psicométrico con radar vectorial y campus e-learning enlazado al PDI.
- **Escucha & Bienestar**: Clima Laboral y Bienestar Organizacional con encuestas editables, monitoreo de agotamiento (CBI) y planes de mejora con seguimiento.
- **Cultura & Organización**: Onboarding interactivo Journey Quest, organigrama unificado multi-sede y canal de mediación de conflictos.
- **Seguridad & Administración**: Gestión granular de accesos de usuarios externos e internos, endurecimiento de ciberseguridad en 20 puntos y almacenamiento local cifrado.

---

## 2. User Experience & Visual Design

### Mapeo de Módulos y Roles

```
┌────────────────────────────────────────────────────────────────────────┐
│                        RRHHCrux ENTERPRISE SUITE                       │
├────────────────────────────────────────────────────────────────────────┤
│  Top Bar: Branding Dinámico · Selector de Tenant · Selector de Rol     │
├───────────────┬────────────────────────────────────────────────────────┤
│  SIDEBAR      │                    WORKSPACE PRINCIPAL                 │
│               ├────────────────────────────────────────────────────────┤
│  • Cartelera  │  [Dashboard Ejecutivo]: Resumen global ATS + Nómina    │
│  • Fichadas   │                                                        │
│  • Horarios   │  [Portal de Empleos / ATS]                             │
│  • Viandas    │    - Puestos · Kanban · STAR · Auto-Matching 0-100%    │
│  • Nómina e   │                                                        │
│    Informes   │  [Desarrollo de Personal y Potencial (Admin)]          │
│  • Recibos y  │    - Pestaña 1: Matriz 9-Box & PDI Automático          │
│    Documentos │    - Pestaña 2: Psicometría Big Five + RIASEC (SVG)    │
│  • Onboarding │    - Pestaña 3: Campus E-Learning & Certificaciones    │
│    Jerárquico │                                                        │
│  • Clima y    │  [Clima Laboral y Bienestar Organizacional]            │
│    Bienestar  │    - Admin: Editor de encuestas, CBI Burnout, Planes   │
│  • Mediación  │    - Jefes: Clima de equipo & Seguimiento de planes    │
│  • Usuarios y │    - Colaboradores: Encuestas confidenciales y pulsos  │
│    Permisos   │                                                        │
│               │  [Onboarding Journey Quest & Organigrama Único]        │
│               │    - Registro de cargos multi-sede + Asignación persona│
│               │    - Árbol jerárquico no duplicado                     │
│               │    - Firma digital y selector de envío documental      │
│               │                                                        │
│               │  [Gestión de Usuarios y Seguridad]                     │
│               │    - Usuarios nómina + externos · Contraseñas · RBAC   │
├───────────────┴────────────────────────────────────────────────────────┤
│  Seguridad: Sanitización XSS · RBAC Estricto · Cifrado Local de Datos  │
└────────────────────────────────────────────────────────────────────────┘
```

### Detalles de Flujo por Módulo

1. **Dashboard Ejecutivo & Nómina Informes**:
   - Resumen para el Admin que agrega métricas vivas de selección (postulantes activos, tiempo de cobertura), nómina (headcount, ausentismo, masa salarial) y rotación.
   - En la sección de **Nómina > Informes**: filtros interactivos por rangos de fechas (trimestre, semestre, anual) para evaluar la evolución histórica del personal.
2. **Portal de Empleos (ATS) Integrado**:
   - Pestaña de ofertas públicas de trabajo.
   - Pestaña de Pipeline Kanban interactivo para el equipo de selección.
   - Asistente JD Copilot para redactar descripciones de cargo con requerimientos claros.
   - Algoritmo de Auto-Matching (0-100%) cruzando habilidades y aspiraciones con los requisitos de la vacante.
   - Guía metodológica STAR para estandarizar las entrevistas de selección.
3. **Desarrollo de Personal y Potencial**:
   - **Matriz 9-Box**: Cuadrícula de 9 cuadrantes (Desempeño vs Potencial). Al seleccionar un colaborador, genera de inmediato su Plan de Desarrollo Individual (PDI) y sugiere lecciones de e-learning relacionadas.
   - **Psicometría Científica**: Cuestionarios interactivos Big Five (IPIP Goldberg) con gráfico de radar SVG nativo y Test Vocacional RIASEC (O*NET) para planes de carrera y movilidad interna.
   - **Campus E-Learning**: Catálogo de cursos, reproductor de lecciones en video, barra de progreso por módulo y quizzes de evaluación que otorgan certificados digitales.
4. **Clima Laboral y Bienestar Organizacional**:
   - *Editor de Encuestas (Admin)*: Herramienta para crear y editar encuestas de clima, preguntas Likert y escalas de pulso rápido.
   - *Resultados y Alertas (Admin)*: Visualización consolidada, eNPS, mapa de calor por departamento/sede e índices de riesgo de desgaste CBI (Copenhagen Burnout Inventory).
   - *Planes de Acción (Admin & Jefes)*: Creación de planes de mitigación asignados a líderes de sector, con barra de progreso, tareas e hitos de cumplimiento.
   - *Vista Colaborador & Jefes*: Respuesta fluida y anónima a las encuestas vigentes y buzón de escucha confidencial.
5. **Onboarding & Jerarquía Organizacional (Journey Quest)**:
   - *Gestión de Cargos*: Formulario para registrar cargos especificando: Nombre, Departamento, Cargo al que responde, Sedes asignadas (admite múltiples sedes) y Asignación de Persona (nombre y foto).
   - *Organigrama Depurado*: Motor de renderizado de jerarquías que asegura que **cada cargo aparezca una sola vez**; cuando varios directores o jefes supervisan a un mismo cargo (ej. 3 Directores sobre 1 Gerente General), las líneas convergen en un único nodo.
   - *Despacho de Documentos Firmados*: Selector configurable para que el Admin defina qué documentos (reglamento, contrato, declaración jurada) se despachan por email tras la firma digital, complementado con el botón de envío masivo con un solo clic.
6. **Recibos y Documentos + Offboarding**:
   - Repositorio de recibos de sueldo y documentos firmables por los colaboradores.
   - Envío de encuestas de offboarding y firma de acuerdos de desvinculación cuando un colaborador causa baja, registrando los motivos de egreso en las métricas de rotación.
7. **Gestión de Usuarios, Contraseñas y Accesos**:
   - Lista unificada de cuentas con indicador de procedencia (Nómina vs Externo).
   - Selector de rol predeterminado o selector manual de permisos por módulo (checkboxes para cada módulo del sistema).
   - Botón directo de "Restablecer / Cambiar Contraseña" para soporte técnico inmediato o desvinculaciones preventivas.

---

## 3. Ciberseguridad & Endurecimiento Técnico (20 Puntos)

1. Sanitización estricta de todos los inputs en formularios (prevención XSS).
2. Control de Acceso Basado en Roles (RBAC) y validación de permisos en renderizado y handlers.
3. Cifrado lógico local de datos sensibles con salting de tenant (`localStorage`).
4. Protección de sesión y sanitización de estados al cambiar de perfil o usuario.
5. Aislamiento multi-tenant estricto.
6. Tokens anti-duplicación en formularios y encuestas.
7. Validación de esquemas TypeScript en todas las entidades.
8. Anonimización criptográfica no reversible en el buzón anónimo y encuestas de clima.
9. Enrutamiento seguro y protección contra accesos no autorizados a paneles de admin.
10. Ocultación de PII sensible (salarios, legajos) para roles no privilegiados.
11. Validación de URLs de video permitidas en E-Learning.
12. Bitácoras inmutables (append-only) en actas de mediación y cambios de contraseña.
13. Simulación y sanitización segura en carga de avatares y archivos.
14. Prevención de inyecciones en filtros de búsqueda y tablas.
15. Aislamiento de resultados psicométricos individuales a administradores.
16. Compatibilidad estricta con CSP sin scripts inline riesgosos ni `eval`.
17. Auditoría de eventos clave del sistema (cambios de permisos, creación de usuarios externos).
18. Error Boundaries preventivos sin exposición de stacktraces.
19. Compresión de esquemas locales para prevenir exceder cuotas de navegador.
20. Limpieza controlada de almacenamiento transitorio al cerrar sesión.

---

## 4. Technical Architecture & Integration Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│                        COMPONENTE DATA & STORE                         │
├────────────────────────────────────────────────────────────────────────┤
│  TenantContext (Branding, Sedes, Configuración)                        │
│  AuthContext (Usuario activo, Rol, Permisos manuales por módulo)       │
│  StorageService (Cifrado lógico, Sanitización anti-XSS, Auditoría)     │
├────────────────────────────────────────────────────────────────────────┤
│                     MÓDULOS DEL WORKSPACE                              │
├────────────────────────────────────────────────────────────────────────┤
│  • ModDashboardEjecutivo: KPIs cruzados (ATS + Nómina + Clima)         │
│  • Mod9ATS: Portal de Empleos + Kanban + JD Copilot + STAR + Matching  │
│  • ModDesarrolloPersonal: 9-Box + Psicometría SVG + E-Learning         │
│  • ModClimaBienestar: Encuestas editables + CBI + Planes de acción     │
│  • ModOnboardingQuest: Organigrama no duplicado + Envíos documentales  │
│  • ModUsuariosPermisos: Gestión de usuarios, claves y accesos externos │
│  • Mod13RecibosDocumentos: Recibos + Documentos + Offboarding          │
│  • ModConflictos: Canal seguro de quejas y tablero de mediación        │
│  • Módulos Operativos RRHHCrux: Cartelera, Turnos, Viandas, Fichadas...│
└────────────────────────────────────────────────────────────────────────┘
```

### Plan de Integración en el Código

1. **Importación y Fusión**: Incorporar los componentes base de RRHHCrux desde `/tmp/rrhxcrux` preservando estilos, contextos e internacionalización.
2. **Evolución y Creación de Módulos**:
   - `ModDashboardEjecutivo.tsx`: Panel ejecutivo con cruce de métricas e informes de nómina con filtros de fecha.
   - Actualización de `Mod9ATS`: Integración de las pestañas Kanban, JD Copilot, Auto-Matching y STAR.
   - Creación de `ModDesarrolloPersonal`: Matriz 9-Box, Psicometría con radar SVG nativo y Campus E-Learning.
   - Creación de `ModClimaBienestar`: Sistema unificado de encuestas editables, medición CBI, WHO-5, buzón anónimo y planes de acción con seguimiento para jefes y admin.
   - Creación de `ModOnboardingQuest`: Registro de cargos multi-sede, asignación de personas, organigrama no duplicado y selector de despacho de documentos firmados.
   - Creación de `ModUsuariosPermisos`: Gestor de usuarios (nómina + externos), reseteo de claves y asignación granular de módulos por checkbox.
   - Actualización de `Mod13Recibos` a `Recibos y Documentos` con gestor de asignación documental y encuestas de offboarding.
3. **Navegación y Permisos**:
   - Actualizar `Sidebar.tsx`, `App.tsx` y `types/index.ts` reflejando las nuevas opciones y reglas de acceso.
4. **Verificación y Compilación**:
   - Ejecutar `compile_applet` para garantizar que la plataforma compile limpia y fluidamente en React 19 y Tailwind CSS.
