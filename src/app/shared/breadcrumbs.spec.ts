import { breadcrumbsFor } from './breadcrumbs';

const labels = (url: string) => breadcrumbsFor(url).map((crumb) => crumb.label);

describe('breadcrumbsFor: dónde está la persona', () => {
  it('la portada no tiene migas', () => {
    expect(breadcrumbsFor('/')).toEqual([]);
    expect(breadcrumbsFor('/?q=salud')).toEqual([]);
  });

  it('una sección del portal cuelga del inicio y es la página actual', () => {
    expect(breadcrumbsFor('/iniciativas?tema=t1&pagina=2')).toEqual([
      { label: 'Inicio', link: '/' },
      { label: 'Investigación y proyectos', link: null },
    ]);
  });

  it('la biblioteca y los cursos cuelgan de «Aprender»', () => {
    expect(breadcrumbsFor('/cursos?tema=t1')).toEqual([
      { label: 'Inicio', link: '/' },
      { label: 'Aprender', link: '/aprender' },
      { label: 'Cursos y talleres', link: null },
    ]);
  });

  it('una ficha enlaza de vuelta a su listado', () => {
    expect(breadcrumbsFor('/recursos/abc')).toEqual([
      { label: 'Inicio', link: '/' },
      { label: 'Aprender', link: '/aprender' },
      { label: 'Biblioteca de recursos', link: '/recursos' },
      { label: 'Ficha del recurso', link: null },
    ]);
  });

  it('un tema y una ruta por público se nombran por su título', () => {
    expect(labels('/temas/salud-mental')).toEqual(['Inicio', 'Temas de salud', 'Salud mental']);
    expect(labels('/comunidad/villa-juanita')).toEqual(['Inicio', 'Comunidad y territorio', 'Huerta Villa Juanita']);
    expect(breadcrumbsFor('/ruta/estudiantes')).toEqual([
      { label: 'Inicio', link: '/' },
      { label: 'Estudiantes', link: null },
    ]);
  });

  it('el equipo cuelga de «El Centro»', () => {
    expect(labels('/nuestro-equipo')).toEqual(['Inicio', 'El Centro', 'Nuestro equipo']);
  });

  it('las vistas de gestión cuelgan de «Mi área»', () => {
    expect(labels('/mis-iniciativas')).toEqual(['Inicio', 'Mi área', 'Mis iniciativas']);
    expect(labels('/mis-iniciativas/nueva')).toEqual(['Inicio', 'Mi área', 'Mis iniciativas', 'Nueva iniciativa']);
    expect(labels('/mis-cursos/c-7')).toEqual(['Inicio', 'Mi área', 'Mis cursos', 'Editar ficha de curso']);
    expect(labels('/revision/resources/r-1')).toEqual(['Inicio', 'Mi área', 'Revisión', 'Revisar contenido']);
  });

  it('«Mi área» no se repite a sí misma', () => {
    expect(labels('/mi-area')).toEqual(['Inicio', 'Mi área']);
  });

  it('una ruta desconocida lo dice', () => {
    expect(labels('/no-existe')).toEqual(['Inicio', 'Página no encontrada']);
  });
});
