import { Routes } from '@angular/router';
import { requirePermission, requireSession } from './core/auth';
import { ADMIN_PERMISSIONS, Permission } from './core/models';

const SITE = 'Centro Virtual de Salud Pública';

export const routes: Routes = [
  // --- Portal publico: sin sesion
  { path: '', title: SITE, loadComponent: () => import('./features/home/home').then((m) => m.Home) },
  {
    path: 'buscar',
    title: `Buscar · ${SITE}`,
    loadComponent: () => import('./features/search/search-page').then((m) => m.SearchPage),
  },
  {
    path: 'temas',
    title: `Temas de salud · ${SITE}`,
    loadComponent: () => import('./features/topics/topics').then((m) => m.Topics),
  },
  {
    path: 'temas/:slug',
    title: `Tema de salud · ${SITE}`,
    loadComponent: () => import('./features/topics/topic-page').then((m) => m.TopicPage),
  },
  {
    path: 'aprender',
    title: `Aprender · ${SITE}`,
    loadComponent: () => import('./features/learn/learn').then((m) => m.Learn),
  },
  {
    path: 'comunidad',
    title: `Comunidad y territorio · ${SITE}`,
    loadComponent: () => import('./features/community/community').then((m) => m.Community),
  },
  {
    path: 'comunidad/villa-juanita',
    title: `Huerta Villa Juanita · ${SITE}`,
    loadComponent: () => import('./features/community/villa-juanita').then((m) => m.VillaJuanita),
  },
  {
    path: 'orientacion',
    title: `Orientación · ${SITE}`,
    loadComponent: () => import('./features/guidance/guidance').then((m) => m.Guidance),
  },
  {
    path: 'ruta/:slug',
    title: `Tu ruta · ${SITE}`,
    loadComponent: () => import('./features/audience/audience-page').then((m) => m.AudiencePage),
  },
  { path: 'investigacion', redirectTo: 'iniciativas', pathMatch: 'full' },
  { path: 'el-centro', redirectTo: 'quienes-somos', pathMatch: 'full' },
  {
    path: 'iniciativas',
    title: `Investigación y proyectos · ${SITE}`,
    loadComponent: () => import('./features/initiatives/initiative-list').then((m) => m.InitiativeList),
  },
  {
    path: 'iniciativas/:id',
    title: `Iniciativa · ${SITE}`,
    loadComponent: () => import('./features/initiatives/initiative-detail').then((m) => m.InitiativeDetailPage),
  },
  {
    path: 'recursos',
    title: `Biblioteca de recursos · ${SITE}`,
    loadComponent: () => import('./features/resources/resource-list').then((m) => m.ResourceList),
  },
  {
    path: 'recursos/:id',
    title: `Recurso · ${SITE}`,
    loadComponent: () => import('./features/resources/resource-detail').then((m) => m.ResourceDetailPage),
  },
  {
    path: 'cursos',
    title: `Cursos y talleres · ${SITE}`,
    loadComponent: () => import('./features/courses/course-catalog').then((m) => m.CourseCatalog),
  },
  {
    path: 'cursos/:id',
    title: `Curso · ${SITE}`,
    loadComponent: () => import('./features/courses/course-detail').then((m) => m.CourseDetailPage),
  },
  {
    path: 'quienes-somos',
    title: `¿Quiénes somos? · ${SITE}`,
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },
  {
    path: 'nuestro-equipo',
    title: `Nuestro equipo · ${SITE}`,
    loadComponent: () => import('./features/about/team').then((m) => m.Team),
  },
  {
    path: 'ingresar',
    title: `Ingresar · ${SITE}`,
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },

  // --- Cualquier persona con sesion (area personal, como el tablero de Moodle)
  {
    path: 'mi-area',
    title: `Mi área · ${SITE}`,
    canActivate: [requireSession()],
    loadComponent: () => import('./features/account/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'mi-perfil',
    title: `Mi perfil · ${SITE}`,
    canActivate: [requireSession()],
    loadComponent: () => import('./features/account/profile').then((m) => m.ProfilePage),
  },
  {
    path: 'notificaciones',
    title: `Notificaciones · ${SITE}`,
    canActivate: [requireSession()],
    loadComponent: () => import('./features/account/notifications').then((m) => m.NotificationsPage),
  },

  // --- Estudiante
  {
    path: 'guia-ia',
    title: `Guía de estudio con IA · ${SITE}`,
    canActivate: [requirePermission(Permission.StudyGuide)],
    loadComponent: () => import('./features/guide/study-guide').then((m) => m.StudyGuide),
  },
  {
    path: 'asistente',
    title: `Asistente de documentos · ${SITE}`,
    canActivate: [requirePermission(Permission.StudyGuide)],
    loadComponent: () => import('./features/documents/document-chat').then((m) => m.DocumentChat),
  },
  {
    path: 'material',
    title: `Material de cursos · ${SITE}`,
    canActivate: [requirePermission(Permission.MaterialView)],
    loadComponent: () => import('./features/materials/material-search').then((m) => m.MaterialSearchPage),
  },

  // --- Clasificacion del material de Moodle (gestor academico)
  {
    path: 'clasificacion',
    title: `Clasificación del material · ${SITE}`,
    canActivate: [requirePermission(Permission.MaterialClassify)],
    loadComponent: () => import('./features/materials/classification').then((m) => m.Classification),
  },

  // --- Autor
  {
    path: 'mis-iniciativas',
    title: `Mis iniciativas · ${SITE}`,
    canActivate: [requirePermission(Permission.InitiativeManage)],
    loadComponent: () => import('./features/initiatives/my-initiatives').then((m) => m.MyInitiatives),
  },
  {
    path: 'mis-iniciativas/nueva',
    title: `Nueva iniciativa · ${SITE}`,
    canActivate: [requirePermission(Permission.InitiativeManage)],
    loadComponent: () => import('./features/initiatives/initiative-form').then((m) => m.InitiativeForm),
  },
  {
    path: 'mis-iniciativas/:id',
    title: `Editar iniciativa · ${SITE}`,
    canActivate: [requirePermission(Permission.InitiativeManage)],
    loadComponent: () => import('./features/initiatives/initiative-form').then((m) => m.InitiativeForm),
  },
  {
    path: 'mis-recursos',
    title: `Mis recursos · ${SITE}`,
    canActivate: [requirePermission(Permission.ResourceManage)],
    loadComponent: () => import('./features/resources/my-resources').then((m) => m.MyResources),
  },
  {
    path: 'mis-recursos/nuevo',
    title: `Nuevo recurso · ${SITE}`,
    canActivate: [requirePermission(Permission.ResourceManage)],
    loadComponent: () => import('./features/resources/resource-form').then((m) => m.ResourceForm),
  },
  {
    path: 'mis-recursos/:id',
    title: `Editar recurso · ${SITE}`,
    canActivate: [requirePermission(Permission.ResourceManage)],
    loadComponent: () => import('./features/resources/resource-form').then((m) => m.ResourceForm),
  },

  // --- Gestor academico
  {
    path: 'mis-cursos',
    title: `Mis cursos · ${SITE}`,
    canActivate: [requirePermission(Permission.CourseManage)],
    loadComponent: () => import('./features/courses/my-courses').then((m) => m.MyCourses),
  },
  {
    path: 'mis-cursos/nuevo',
    title: `Nueva ficha de curso · ${SITE}`,
    canActivate: [requirePermission(Permission.CourseManage)],
    loadComponent: () => import('./features/courses/course-form').then((m) => m.CourseForm),
  },
  {
    path: 'mis-cursos/:id',
    title: `Editar ficha de curso · ${SITE}`,
    canActivate: [requirePermission(Permission.CourseManage)],
    loadComponent: () => import('./features/courses/course-form').then((m) => m.CourseForm),
  },

  // --- Revisor
  {
    path: 'revision',
    title: `Bandeja de revisión · ${SITE}`,
    canActivate: [requirePermission(Permission.ContentReview)],
    loadComponent: () => import('./features/review/review-queue').then((m) => m.ReviewQueue),
  },
  {
    path: 'revision/:entityType/:id',
    title: `Revisar contenido · ${SITE}`,
    canActivate: [requirePermission(Permission.ContentReview)],
    loadComponent: () => import('./features/review/review-detail').then((m) => m.ReviewDetail),
  },

  // --- Administracion
  {
    path: 'administracion',
    title: `Administración · ${SITE}`,
    canActivate: [requirePermission(...ADMIN_PERMISSIONS)],
    loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),
  },

  { path: '**', title: `Página no encontrada · ${SITE}`, loadComponent: () => import('./features/home/not-found').then((m) => m.NotFound) },
];
