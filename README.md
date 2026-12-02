# Centro Virtual de Salud Pública — Frontend

Portal web del Centro Virtual de Salud Pública, plataforma de la Universidad de Caldas para encontrar y
estudiar el material de los cursos.

Proyecto Integrador II · Ingeniería de Sistemas · agosto–diciembre 2026

| | |
|---|---|
| **Backend** | [back-centro-salud](https://github.com/oxjhony/back-centro-salud) |
| **Equipo** | Juan Pablo Pulgarín ([@JuanIIDX](https://github.com/JuanIIDX)) · Jhony Alejandro Pérez ([@Oxjhony](https://github.com/Oxjhony)) |
| **Empresa aliada** | Universidad de Caldas |

---

## Qué resuelve

A los estudiantes les cuesta encontrar el material de estudio en el Moodle de la Universidad: los
elementos se nombran por fecha o por tipo de actividad y no dicen tema ni unidad.

Este portal es la cara visible de la solución. El estudiante busca el material por unidad, tema, tipo o
palabra, y estudia con un asistente que responde desde los documentos, cita cada afirmación y abre el PDF
en la página citada. Quien gestiona los cursos revisa las propuestas de clasificación que hace la IA y
decide qué se publica.

---

## Stack

| Aspecto | Tecnología |
|---|---|
| Framework | Angular 21 · TypeScript · componentes independientes |
| Renderizado | En servidor (SSR) sobre Express |
| Estilos | SCSS · tipografía Mona Sans · paleta esmeralda y dorado |
| Documentos | PDF.js para el visor del asistente |
| Pruebas | Vitest |
| Entrega | Docker · GitHub Actions |

> **El renderizado en servidor está activo** (`outputMode: "server"` en `angular.json`): el sitio se
> sirve como aplicación Node, no como archivos estáticos. Las páginas públicas llegan ya armadas, lo que
> mejora la indexación y la primera carga en conexiones limitadas.

---

## Requisitos previos

- Node.js 22 o superior
- El backend corriendo en `http://localhost:3001`

---

## Instalación

```bash
git clone https://github.com/oxjhony/front-centro-salud.git
cd front-centro-salud
npm install
```

### Variables de entorno

Solo las usa el servidor de renderizado:

| Variable | Para qué | Ejemplo |
|---|---|---|
| `API_BASE_URL` | URL de la API | `http://localhost:3001` |
| `PORT` | Puerto del servidor | `4000` |
| `NG_ALLOWED_HOSTS` | Dominios desde los que se acepta servir el sitio | `localhost` |

En desarrollo, el navegador usa `http://localhost:3001`. Publicado, usa `/api` del mismo dominio, de modo
que la cookie de sesión viaja siempre con HTTPS.

---

## Ejecución

```bash
npm start                        # desarrollo en http://localhost:4200
npm run build                    # compilación de producción
npm run serve:ssr:centro-salud   # servidor con renderizado sobre el build
npm run watch                    # compilación continua
```

### Con Docker

```bash
docker build -t cvsp-web .
```

La imagen corre sin privilegios de root y escucha en el puerto 4000. En el despliegue va junto con la API,
la base de datos y un proxy nginx que sirve el sitio en `/` y la API en `/api`, detrás de CloudFront.

---

## Pruebas

```bash
npm test
```

Cubren la sesión y las guardas de ruta, la navegación según los permisos, el panel editorial, el catálogo
de cursos y el acceso al aula, la taxonomía, el renderizado de documentos y el cuestionario de repaso.

El sitio publicado se comprueba además en navegador con Playwright: rutas públicas y protegidas, permisos
por rol, ingreso directo a rutas y anchos de teléfono.

### Integración continua

`.github/workflows/ci.yml` corre en cada cambio a `main` y en cada solicitud de cambio: tipos, pruebas
unitarias, compilación de producción, revisión de dependencias y construcción de la imagen Docker.

---

## Páginas

| Área | Rutas |
|---|---|
| Portal público | `/` · `/buscar` · `/temas` · `/aprender` · `/comunidad` · `/orientacion` · `/quienes-somos` |
| Catálogos | `/iniciativas` · `/recursos` · `/cursos`, con su ficha de detalle |
| Estudio | `/material` · `/guia-ia` · `/asistente` |
| Gestión del material | `/clasificacion` |
| Contenidos propios | `/mis-iniciativas` · `/mis-recursos` · `/mis-cursos` |
| Revisión editorial | `/revision` |
| Cuenta | `/ingresar` · `/mi-area` · `/mi-perfil` · `/notificaciones` |
| Administración | `/administracion` |

Las rutas que exigen sesión o permiso están protegidas, y el menú solo muestra lo que la persona puede
usar. Eso es comodidad, no seguridad: la autorización real la valida la API en cada operación.

---

## Lineamientos de interfaz

- **Móvil primero.** Usable desde 360 px de ancho.
- **Accesibilidad WCAG 2.2 nivel AA** en las vistas del MVP.
- **Navegación completa por teclado**, con foco visible.
- **Movimiento con control**: las animaciones respetan la preferencia de reducir movimiento del sistema
  y se pueden pausar.
- **El color nunca es el único portador de información**: estados, errores y prioridades llevan además
  texto o forma.
- **Estados explícitos** de carga, vacío y error; nunca una página en blanco.
- **Lenguaje ciudadano.** Sin tecnicismos, o explicados cuando son indispensables.
- **Uso educativo de la IA**: el asistente y la guía avisan que son una herramienta de estudio, que pueden
  equivocarse, que se verifica en la fuente y que no reemplazan la orientación de un profesional de la
  salud.

---

## Estructura

```
src/
├── app/
│   ├── core/        # cliente de la API, sesión, guardas y modelos
│   ├── shared/      # navegación, migas de pan, panel editorial, taxonomía e ilustraciones
│   └── features/    # una carpeta por área del portal
├── main.ts          # arranque del cliente
├── main.server.ts   # arranque del servidor
└── server.ts        # servidor Express para el renderizado
public/              # fuentes, íconos y logotipo
```

---

## Flujo de trabajo

Cada cambio entra en un commit con una sola frase en español que dice qué se hizo.

```
Convierte «Ponme a prueba» en un formulario interactivo y mantiene a la vista el chat
Ajusta la cabecera para que «Ingresar» no se recorte en pantallas de menos de 400 px
```

| Rama | Para qué |
|---|---|
| `main` | Lo publicado |
| `feature/visualizacion-v1` | Rediseño del portal y asistente de estudio, ya integrados a `main` |
| `prototipo-recorridos-moviles` | Prototipo móvil de los recorridos prioritarios |

---

## Documentación del proyecto

Los documentos del curso acompañan la entrega del proyecto:

| Documento | Semana |
|---|---|
| Especificación Ejecutable v1.1 | 2 |
| Product Backlog v1.1 | 2 |
| Documento de Arquitectura v1.1 | 4 |
| Playbook de Orquestación de IA | 4 |
| Documentación Técnica del MVP | 12 |

La Especificación Ejecutable es la fuente de verdad del proyecto.
