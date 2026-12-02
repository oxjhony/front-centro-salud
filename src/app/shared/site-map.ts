/**
 * Mapa del sitio del Centro Virtual de Salud Pública: la alternativa híbrida de la propuesta
 * (PLANTILLA_PAGINA, 9 de noviembre de 2026). Seis secciones, accesos por público y un catálogo de
 * temas. El menú principal, la barra inferior del celular, la portada, el pie y las migas de pan
 * leen de aquí: una ruta se cambia en un solo lugar.
 */

/** Un destino del portal: una ruta interna (con ancla opcional) o una dirección externa. */
export interface SiteLink {
  label: string;
  route?: string;
  fragment?: string;
  href?: string;
  /** Solo con sesión: el enlace lleva a ingresar si la persona aún no lo ha hecho. */
  session?: boolean;
}

export interface Topic {
  slug: string;
  title: string;
  text: string;
  icon: string;
  group: 'vida' | 'atencion' | 'colectiva';
  /** Palabra con la que se buscan los contenidos publicados del tema. */
  query: string;
  /** Ilustración propia; sin ella, el tema se presenta con su emblema. */
  art?: ArtName;
  related: string[];
}

export type ArtName = 'community' | 'garden' | 'mental' | 'learn';

export const TOPICS: Topic[] = [
  {
    slug: 'promocion-y-autocuidado',
    title: 'Promoción, prevención y autocuidado',
    text: 'Hábitos, prevención y cuidado de la salud en la vida cotidiana.',
    icon: 'heart-pulse',
    group: 'vida',
    query: 'promoción',
    related: ['alimentacion-y-actividad-fisica', 'salud-mental', 'familia-y-etapas-de-vida'],
  },
  {
    slug: 'salud-mental',
    title: 'Salud mental',
    text: 'Bienestar emocional y redes de apoyo en la familia y la comunidad.',
    icon: 'smile',
    group: 'vida',
    query: 'salud mental',
    art: 'mental',
    related: ['familia-y-etapas-de-vida', 'discapacidad-y-cuidadores', 'ambiente-y-una-sola-salud'],
  },
  {
    slug: 'familia-y-etapas-de-vida',
    title: 'Familia y etapas de vida',
    text: 'Gestación, infancia, adolescencia y personas mayores.',
    icon: 'users',
    group: 'vida',
    query: 'familia',
    art: 'community',
    related: ['salud-mental', 'salud-sexual-y-reproductiva', 'alimentacion-y-actividad-fisica'],
  },
  {
    slug: 'alimentacion-y-actividad-fisica',
    title: 'Alimentación y actividad física',
    text: 'Nutrición, recetas del hogar, deporte y recreación.',
    icon: 'apple',
    group: 'vida',
    query: 'alimentaria',
    related: ['promocion-y-autocuidado', 'familia-y-etapas-de-vida'],
  },
  {
    slug: 'salud-sexual-y-reproductiva',
    title: 'Salud sexual y reproductiva',
    text: 'Derechos, diversidades y rutas de atención verificadas.',
    icon: 'heart',
    group: 'vida',
    query: 'sexual',
    related: ['familia-y-etapas-de-vida', 'fundamentos-politicas-y-derechos'],
  },
  {
    slug: 'discapacidad-y-cuidadores',
    title: 'Discapacidad y cuidadores',
    text: 'Apoyos y recursos accesibles para el cuidado.',
    icon: 'accessibility',
    group: 'atencion',
    query: 'discapacidad',
    related: ['condiciones-y-cuidados', 'salud-mental', 'familia-y-etapas-de-vida'],
  },
  {
    slug: 'condiciones-y-cuidados',
    title: 'Condiciones y cuidados',
    text: 'Cáncer, enfermedades crónicas, heridas, ostomías y terapias.',
    icon: 'stethoscope',
    group: 'atencion',
    query: 'cuidado',
    related: ['medicamentos-y-atencion-segura', 'discapacidad-y-cuidadores'],
  },
  {
    slug: 'medicamentos-y-atencion-segura',
    title: 'Medicamentos y atención segura',
    text: 'Uso adecuado de medicamentos y seguridad del paciente.',
    icon: 'pill',
    group: 'atencion',
    query: 'medicamentos',
    related: ['condiciones-y-cuidados', 'salud-penitenciaria'],
  },
  {
    slug: 'infecciones-y-riesgos-colectivos',
    title: 'Infecciones y riesgos colectivos',
    text: 'Vigilancia en salud pública, vectores y brotes.',
    icon: 'activity',
    group: 'colectiva',
    query: 'vigilancia',
    related: ['ambiente-y-una-sola-salud', 'fundamentos-politicas-y-derechos'],
  },
  {
    slug: 'ambiente-y-una-sola-salud',
    title: 'Ambiente y Una Sola Salud',
    text: 'Personas, animales, ambiente y territorio.',
    icon: 'leaf',
    group: 'colectiva',
    query: 'ambiental',
    art: 'garden',
    related: ['infecciones-y-riesgos-colectivos', 'salud-mental'],
  },
  {
    slug: 'fundamentos-politicas-y-derechos',
    title: 'Fundamentos, políticas y derechos',
    text: 'Bases de la salud pública, políticas y derecho a la salud.',
    icon: 'scale',
    group: 'colectiva',
    query: 'derechos',
    related: ['salud-penitenciaria', 'trabajo-y-salud'],
  },
  {
    slug: 'salud-penitenciaria',
    title: 'Salud penitenciaria',
    text: 'Derechos, acceso a medicamentos y resocialización.',
    icon: 'lock',
    group: 'colectiva',
    query: 'penitenciaria',
    related: ['fundamentos-politicas-y-derechos', 'medicamentos-y-atencion-segura'],
  },
  {
    slug: 'trabajo-y-salud',
    title: 'Trabajo y salud',
    text: 'Salud de las personas trabajadoras y sus entornos.',
    icon: 'briefcase',
    group: 'colectiva',
    query: 'trabajo',
    related: ['fundamentos-politicas-y-derechos', 'promocion-y-autocuidado'],
  },
];

export const TOPIC_GROUPS: { id: Topic['group']; title: string }[] = [
  { id: 'vida', title: 'Bienestar y vida' },
  { id: 'atencion', title: 'Condiciones y atención' },
  { id: 'colectiva', title: 'Salud colectiva' },
];

export function topicBySlug(slug: string): Topic | undefined {
  return TOPICS.find((topic) => topic.slug === slug);
}

/** Los seis temas que la portada pone primero. */
export const FEATURED_TOPICS = [
  'salud-mental',
  'familia-y-etapas-de-vida',
  'discapacidad-y-cuidadores',
  'condiciones-y-cuidados',
  'medicamentos-y-atencion-segura',
  'ambiente-y-una-sola-salud',
].map((slug) => topicBySlug(slug)!);

const topicLink = (topic: Topic): SiteLink => ({ label: topic.title, route: `/temas/${topic.slug}` });

export const AULA_VIRTUAL = 'https://virtual.ucaldas.edu.co';

export interface SectionGroup {
  title?: string;
  links: SiteLink[];
}

export interface Section {
  id: string;
  label: string;
  icon: string;
  route: string;
  /** Rutas que también pertenecen a la sección: marcan «estás aquí» en el menú. */
  owns: string[];
  text: string;
  groups: SectionGroup[];
}

export const SECTIONS: Section[] = [
  {
    id: 'temas',
    label: 'Temas de salud',
    icon: 'heart-pulse',
    route: '/temas',
    owns: ['/temas'],
    text: 'Información para la vida cotidiana, por interés, etapa de vida o necesidad.',
    groups: TOPIC_GROUPS.map((group) => ({
      title: group.title,
      links: TOPICS.filter((topic) => topic.group === group.id).map(topicLink),
    })),
  },
  {
    id: 'aprender',
    label: 'Aprender',
    icon: 'graduation-cap',
    route: '/aprender',
    owns: ['/aprender', '/recursos', '/cursos'],
    text: 'Biblioteca, cursos, el material de clase ordenado y un asistente de estudio con IA.',
    groups: [
      {
        title: 'Para todas las personas',
        links: [
          { label: 'Biblioteca de recursos', route: '/recursos' },
          { label: 'Cursos y talleres', route: '/cursos' },
          { label: 'Laboratorio y simulación', route: '/aprender', fragment: 'laboratorio' },
          { label: 'Fundamentos disciplinares', route: '/aprender', fragment: 'fundamentos' },
        ],
      },
      {
        title: 'Para estudiantes y docentes',
        links: [
          { label: 'Material de mis cursos', route: '/material', session: true },
          { label: 'Asistente de estudio con IA', route: '/asistente', session: true },
          { label: 'Casos y recursos para enseñar', route: '/aprender', fragment: 'ensenar' },
          { label: 'Aula virtual', href: AULA_VIRTUAL },
        ],
      },
    ],
  },
  {
    id: 'investigacion',
    label: 'Investigación y proyectos',
    icon: 'microscope',
    route: '/iniciativas',
    owns: ['/iniciativas'],
    text: 'Qué se investiga, cómo se trabaja con las comunidades y cómo colaborar.',
    groups: [
      {
        links: [
          { label: 'Todos los proyectos', route: '/iniciativas', fragment: 'proyectos' },
          { label: 'Producción científica', route: '/iniciativas', fragment: 'produccion' },
          { label: 'Resultados para la comunidad', route: '/iniciativas', fragment: 'resultados' },
        ],
      },
      {
        links: [
          { label: 'Grupos y semilleros', route: '/iniciativas', fragment: 'colaborar' },
          { label: 'Oportunidades y banco de ideas', route: '/iniciativas', fragment: 'colaborar' },
          { label: 'Redes y colaboración', route: '/iniciativas', fragment: 'colaborar' },
        ],
      },
    ],
  },
  {
    id: 'comunidad',
    label: 'Comunidad y territorio',
    icon: 'sprout',
    route: '/comunidad',
    owns: ['/comunidad'],
    text: 'Proyectos comunitarios, saberes del territorio y salud en Caldas.',
    groups: [
      {
        links: [
          { label: 'Proyectos comunitarios', route: '/comunidad', fragment: 'proyectos' },
          { label: 'Huerta Villa Juanita', route: '/comunidad/villa-juanita' },
          { label: 'Buen Vivir', route: '/comunidad', fragment: 'proyectos' },
          { label: 'Participación y liderazgo', route: '/comunidad', fragment: 'participacion' },
        ],
      },
      {
        links: [
          { label: 'Saberes e interculturalidad', route: '/comunidad', fragment: 'saberes' },
          { label: 'Humanismo y relatos', route: '/comunidad', fragment: 'saberes' },
          { label: 'Salud en Caldas y municipios', route: '/comunidad', fragment: 'territorio' },
          { label: 'Observatorio y vigilancia', route: '/comunidad', fragment: 'territorio' },
        ],
      },
    ],
  },
  {
    id: 'orientacion',
    label: 'Orientación',
    icon: 'signpost',
    route: '/orientacion',
    owns: ['/orientacion'],
    text: 'Derechos, rutas de acceso y trámites explicados. Información, no atención.',
    groups: [
      {
        links: [
          { label: 'Derechos y rutas de acceso', route: '/orientacion', fragment: 'derechos' },
          { label: 'Trámites explicados', route: '/orientacion', fragment: 'tramites' },
          { label: 'Discapacidad y apoyos', route: '/orientacion', fragment: 'discapacidad' },
        ],
      },
      {
        links: [
          { label: 'Violencias y redes de orientación', route: '/orientacion', fragment: 'violencias' },
          { label: 'Preguntas frecuentes', route: '/orientacion', fragment: 'preguntas' },
          { label: 'Contacto', route: '/orientacion', fragment: 'contacto' },
        ],
      },
    ],
  },
  {
    id: 'centro',
    label: 'El Centro',
    icon: 'building',
    route: '/quienes-somos',
    owns: ['/quienes-somos', '/nuestro-equipo'],
    text: 'Quiénes somos, equipo, historia y el Laboratorio de Salud Pública.',
    groups: [
      {
        links: [
          { label: '¿Quiénes somos?', route: '/quienes-somos', fragment: 'proposito' },
          { label: 'Nuestro equipo', route: '/nuestro-equipo' },
          { label: 'Historia', route: '/quienes-somos', fragment: 'historia' },
          { label: 'Laboratorio de Salud Pública', route: '/quienes-somos', fragment: 'laboratorio' },
        ],
      },
      {
        links: [
          { label: 'Actualidad y agenda', route: '/quienes-somos', fragment: 'agenda' },
          { label: 'Colaboraciones', route: '/quienes-somos', fragment: 'colaboraciones' },
          { label: 'Cómo navegar', route: '/quienes-somos', fragment: 'como-navegar' },
        ],
      },
    ],
  },
];

/** La sección a la que pertenece una ruta, para el marcador dorado del menú. */
export function sectionOf(path: string): Section | undefined {
  return SECTIONS.find((section) => section.owns.some((own) => path === own || path.startsWith(own + '/')));
}

export interface Audience {
  slug: string;
  title: string;
  intro: string;
  links: (SiteLink & { text: string; icon: string })[];
}

export const AUDIENCES: Audience[] = [
  {
    slug: 'comunidad-y-familias',
    title: 'Comunidad y familias',
    intro: 'Información clara para cuidarte, cuidar a los tuyos y conocer lo que se hace en tu territorio.',
    links: [
      { label: 'Autocuidado y prevención', route: '/temas/promocion-y-autocuidado', icon: 'heart-pulse', text: 'Hábitos y prevención para la vida cotidiana.' },
      { label: 'Familia y etapas de vida', route: '/temas/familia-y-etapas-de-vida', icon: 'users', text: 'Gestación, infancia, adolescencia y personas mayores.' },
      { label: 'Discapacidad y cuidadores', route: '/temas/discapacidad-y-cuidadores', icon: 'accessibility', text: 'Apoyos y recursos accesibles para el cuidado.' },
      { label: 'Derechos y orientación', route: '/orientacion', icon: 'signpost', text: 'Rutas de acceso y trámites explicados.' },
      { label: 'Saberes e interculturalidad', route: '/comunidad', fragment: 'saberes', icon: 'sprout', text: 'Relatos y saberes que se comparten en el territorio.' },
      { label: 'Proyectos comunitarios', route: '/comunidad', fragment: 'proyectos', icon: 'map-pin', text: 'La Huerta Villa Juanita, Buen Vivir y otras iniciativas.' },
    ],
  },
  {
    slug: 'estudiantes',
    title: 'Estudiantes',
    intro: 'Encuentra rápido el material de tus cursos, estudia con ayuda de la IA y sigue aprendiendo con la biblioteca.',
    links: [
      { label: 'Material de mis cursos', route: '/material', session: true, icon: 'folder-search', text: 'El material de Moodle, clasificado por tema y formato.' },
      { label: 'Asistente de estudio con IA', route: '/asistente', session: true, icon: 'sparkles', text: 'Pregunta sobre los documentos y recibe respuestas con su fuente.' },
      { label: 'Guía de estudio', route: '/guia-ia', session: true, icon: 'list-checks', text: 'Una guía de repaso hecha a partir de tus documentos.' },
      { label: 'Biblioteca de recursos', route: '/recursos', icon: 'book-open', text: 'Guías, informes y datos revisados por el Centro.' },
      { label: 'Cursos y talleres', route: '/cursos', icon: 'graduation-cap', text: 'Cursos, microcursos y diplomados.' },
      { label: 'Semilleros y oportunidades', route: '/iniciativas', fragment: 'colaborar', icon: 'lightbulb', text: 'Cómo vincularte a la investigación.' },
    ],
  },
  {
    slug: 'docentes-e-investigadores',
    title: 'Docentes e investigadores',
    intro: 'Publica tus proyectos y recursos, organiza el material de tus cursos y encuentra con quién colaborar.',
    links: [
      { label: 'Proyectos', route: '/iniciativas', fragment: 'proyectos', icon: 'microscope', text: 'Investigación y proyección con las comunidades.' },
      { label: 'Producción científica', route: '/iniciativas', fragment: 'produccion', icon: 'file-text', text: 'Artículos, tesis y libros desde su fuente.' },
      { label: 'Clasificar el material de un curso', route: '/clasificacion', session: true, icon: 'layers', text: 'Ordena el material de Moodle por tema y formato.' },
      { label: 'Casos y recursos para enseñar', route: '/aprender', fragment: 'ensenar', icon: 'presentation', text: 'Material para preparar clases y talleres.' },
      { label: 'Publicar en el Centro', route: '/mi-area', session: true, icon: 'plus', text: 'Envía iniciativas y recursos a revisión.' },
      { label: 'Redes y colaboración', route: '/iniciativas', fragment: 'colaborar', icon: 'messages-square', text: 'Grupos, semilleros y redes.' },
    ],
  },
  {
    slug: 'profesionales-e-instituciones',
    title: 'Profesionales e instituciones',
    intro: 'Actualización en salud pública, evidencia para decidir y formas de trabajar con el Centro.',
    links: [
      { label: 'Actualización en salud pública', route: '/cursos', icon: 'graduation-cap', text: 'Cursos y diplomados del Centro.' },
      { label: 'Calidad y seguridad del paciente', route: '/temas/medicamentos-y-atencion-segura', icon: 'shield-check', text: 'Medicamentos y atención segura.' },
      { label: 'Vigilancia y observatorio', route: '/comunidad', fragment: 'territorio', icon: 'activity', text: 'Salud en Caldas y sus municipios.' },
      { label: 'Salud penitenciaria', route: '/temas/salud-penitenciaria', icon: 'lock', text: 'Derechos y acceso en contextos penitenciarios.' },
      { label: 'Trabajo y salud', route: '/temas/trabajo-y-salud', icon: 'briefcase', text: 'Salud de las personas trabajadoras.' },
      { label: 'Colaborar con el Centro', route: '/quienes-somos', fragment: 'colaboraciones', icon: 'link', text: 'Alianzas y trabajo conjunto.' },
    ],
  },
];

export function audienceBySlug(slug: string): Audience | undefined {
  return AUDIENCES.find((audience) => audience.slug === slug);
}
