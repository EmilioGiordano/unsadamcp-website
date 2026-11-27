export type AnswerBlock =
  | { kind: "text"; text: string }
  | { kind: "rows"; rows: { day: string; time: string; what: string; where: string; flag?: string }[] }
  | { kind: "points"; points: string[] }
  | { kind: "files"; folder: string; files: { name: string; note?: string }[] };

export type Step =
  | { kind: "think"; text: string }
  | { kind: "plan"; tasks: string[] }
  | { kind: "call"; tool: string; args?: string; result: string; ms: number; agentTool?: boolean; completes?: number }
  | { kind: "progress"; tool: string; args: string; total: number; result: string; ms: number; completes?: number }
  | AnswerBlock;

export interface Session {
  id: string;
  label: string;
  prompt: string;
  steps: Step[];
}

export const sessions: Session[] = [
  {
    id: "parcial",
    label: "Parcial",
    prompt:
      "Descarga todo el material de Bases de Datos, ordénalo por unidad en la carpeta de la materia y prepárame resúmenes para el primer parcial.",
    steps: [
      { kind: "think", text: "Primero veo qué hay en el curso y qué entra en el parcial." },
      {
        kind: "plan",
        tasks: [
          "Revisar el curso y la fecha del parcial",
          "Descargar el material, una carpeta por unidad",
          "Leer los apuntes de las unidades 1 a 4",
          "Escribir un resumen por unidad",
        ],
      },
      { kind: "call", tool: "unsada_get_course", args: '{"courseId":2481}', result: "9 secciones, 31 archivos", ms: 412 },
      {
        kind: "call",
        tool: "unsada_get_calendar",
        args: '{"daysAhead":30}',
        result: "Parcial 1: jue 29, 18:00",
        ms: 655,
        completes: 0,
      },
      { kind: "think", text: "Según el programa entran las unidades 1 a 4. Descargo cada una en su carpeta." },
      {
        kind: "progress",
        tool: "unsada_download",
        args: '{"directory":"Bases de Datos/Unidad 1…4"}',
        total: 31,
        result: "30 guardados, 1 ya estaba",
        ms: 8240,
        completes: 1,
      },
      { kind: "call", tool: "unsada_read_file", args: '{"url":"…/Unidad 1 - Modelo ER.pdf"}', result: "18 páginas", ms: 930 },
      { kind: "call", tool: "unsada_read_file", args: '{"url":"…/Unidad 2 - Relacional.pptx"}', result: "32 diapositivas", ms: 1104 },
      { kind: "call", tool: "unsada_read_file", args: '{"url":"…/Unidad 3 - Normalización.pdf"}', result: "22 páginas", ms: 870 },
      {
        kind: "call",
        tool: "unsada_read_file",
        args: '{"url":"…/Unidad 4 - SQL.pdf"}',
        result: "26 páginas",
        ms: 1012,
        completes: 2,
      },
      {
        kind: "call",
        tool: "Write",
        args: "Bases de Datos/Resúmenes/*.md",
        result: "4 archivos",
        ms: 96,
        agentTool: true,
        completes: 3,
      },
      { kind: "text", text: "Listo. Quedó así, dentro de la carpeta donde me abriste:" },
      {
        kind: "files",
        folder: "Bases de Datos",
        files: [
          { name: "Unidad 1/", note: "8 archivos" },
          { name: "Unidad 2/", note: "9 archivos" },
          { name: "Unidad 3/", note: "7 archivos" },
          { name: "Unidad 4/", note: "7 archivos, 1 ya estaba" },
          { name: "Resúmenes/", note: "4 resúmenes" },
        ],
      },
      {
        kind: "text",
        text: "El parcial es el jueves 29 a las 18:00. En cada resumen marqué los ejercicios que la cátedra dijo que entran. ¿Te preparo un simulacro con las guías?",
      },
    ],
  },
  {
    id: "entregas",
    label: "Entregas",
    prompt: "Revisa todas mis materias y dime qué me falta entregar este mes, de lo más urgente a lo menos.",
    steps: [
      { kind: "think", text: "Cruzo el calendario con las tareas de cada materia para saber qué ya entregaste." },
      { kind: "call", tool: "unsada_list_courses", result: "6 cursos", ms: 388 },
      { kind: "call", tool: "unsada_get_calendar", args: '{"daysAhead":30}', result: "9 eventos", ms: 702 },
      {
        kind: "progress",
        tool: "unsada_list_assignments",
        args: "6 cursos",
        total: 6,
        result: "14 tareas, 9 entregadas",
        ms: 2310,
      },
      { kind: "think", text: "Quedan cinco sin entregar. El TP2 cierra en dos días y no tiene nada subido." },
      { kind: "text", text: "Te faltan cinco, por fecha de cierre:" },
      {
        kind: "rows",
        rows: [
          { day: "Mar 20", time: "23:59", what: "TP2: Normalización", where: "Bases de Datos", flag: "En 2 días" },
          { day: "Mié 21", time: "18:00", what: "Cuestionario Unidad 4", where: "Análisis Matemático II" },
          { day: "Vie 23", time: "12:00", what: "Avance del anteproyecto", where: "Trabajo de Grado" },
          { day: "Lun 26", time: "23:59", what: "Informe de laboratorio 3", where: "Física II" },
          { day: "Vie 30", time: "23:59", what: "TP3: Consultas SQL", where: "Bases de Datos" },
        ],
      },
      {
        kind: "text",
        text: "Empezaría por el TP2. ¿Quieres que lea la consigna y te prepare un plan para terminarlo a tiempo?",
      },
    ],
  },
  {
    id: "devoluciones",
    label: "Devoluciones",
    prompt:
      "Revisa las devoluciones de las entregas de los trabajos prácticos de Algoritmos y Programación II y coméntame si deberíamos aplicar alguna revisión, hacer cambios o reforzar algún aspecto.",
    steps: [
      { kind: "think", text: "Busco los trabajos prácticos ya corregidos y abro la devolución de cada uno." },
      { kind: "call", tool: "unsada_list_assignments", args: '{"courseId":2479}', result: "4 tareas, 2 corregidas", ms: 540 },
      {
        kind: "call",
        tool: "unsada_open",
        args: '{"url":"…/mod/assign/view.php?id=94870"}',
        result: "TP1: 7/10, 4 comentarios",
        ms: 498,
      },
      {
        kind: "call",
        tool: "unsada_open",
        args: '{"url":"…/mod/assign/view.php?id=94912"}',
        result: "TP2: 8/10, devolución en PDF",
        ms: 611,
      },
      { kind: "call", tool: "unsada_read_file", args: '{"url":"…/TP2-devolucion.pdf"}', result: "2 páginas", ms: 734 },
      { kind: "think", text: "Las dos devoluciones coinciden en un punto: faltan pruebas de casos borde." },
      { kind: "text", text: "Hay dos trabajos corregidos, y en los dos conviene hacer cambios:" },
      {
        kind: "points",
        points: [
          "TP1, Listas enlazadas (7): al eliminar el último nodo no se libera la memoria. Hay que corregirlo.",
          "TP2, Árboles binarios de búsqueda (8): la búsqueda recorre todo el árbol. La cátedra pide aprovechar el orden.",
          "Para reforzar: pruebas de casos borde, como la estructura vacía o con un solo elemento. Lo marcan las dos devoluciones.",
        ],
      },
      { kind: "text", text: "¿Quieres que revise el código del TP1 y te proponga la corrección?" },
    ],
  },
  {
    id: "foros",
    label: "Foros",
    prompt: "¿Hubo avisos en los foros esta semana que cambien alguna fecha?",
    steps: [
      { kind: "think", text: "Reviso el foro de avisos de cada materia y abro solo las discusiones nuevas." },
      { kind: "call", tool: "unsada_list_courses", result: "6 cursos", ms: 362 },
      {
        kind: "progress",
        tool: "unsada_open",
        args: "6 foros de avisos",
        total: 6,
        result: "4 discusiones nuevas",
        ms: 2580,
      },
      { kind: "call", tool: "unsada_open", args: '{"url":"…/mod/forum/discuss.php?d=18822"}', result: "7 respuestas", ms: 590 },
      { kind: "call", tool: "unsada_open", args: '{"url":"…/mod/forum/discuss.php?d=18840"}', result: "2 respuestas", ms: 545 },
      { kind: "text", text: "Sí, hubo dos cambios de fecha:" },
      {
        kind: "points",
        points: [
          "Física II: el informe de laboratorio 3 pasa al lunes 26 a las 23:59. Lo avisó el ayudante el martes.",
          "Análisis Matemático II: el cuestionario de la Unidad 4 abre una hora antes, a las 17:00.",
        ],
      },
      { kind: "text", text: "Los otros dos avisos suben material nuevo, sin cambios de fecha. ¿Te lo resumo?" },
    ],
  },
];
