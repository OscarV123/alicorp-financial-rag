# Frontend de Alicorp Financial RAG

Aplicación de investigación financiera en español. La fuente editable está en `frontend/`; `docs/` contiene la compilación que GitHub Pages publica desde el repositorio. No se añadió GitHub Actions ni se cambió la estrategia de publicación.

## Desarrollo y compilación

Requiere Node.js 22.12 o posterior compatible con Vite. Las versiones resueltas están registradas en `package-lock.json`.

```powershell
cd C:\Proyectos\alicorp-financial-rag\frontend
npm ci
npm run dev
```

Desarrollo: `http://127.0.0.1:5173/alicorp-financial-rag/`.

```powershell
npm run typecheck
npm run lint
npm run format:check
npm run build
npm run verify:build
npm run preview -- --port 4173
```

Vista previa: `http://127.0.0.1:4173/alicorp-financial-rag/`. El build valida TypeScript, compila en `.build/` y copia la salida a `../docs/`. Nunca vacía `docs/`: el backend también monta `docs/pdfjs/`. Después de copiar, retira únicamente los archivos vanilla auditados y los bundles anteriores generados por Vite. Los recursos desconocidos se conservan.

`public/assets/` y `public/pdfjs/` son las fuentes estáticas. El build conserva también las imágenes usadas por el README y todos los archivos de PDF.js, incluidos workers, traducciones, fuentes, mapas y WASM. `verify:build` compara el contenido de todos los recursos con SHA-256 y comprueba los enlaces de producción.

## Pruebas sin costes de IA

En una terminal:

```powershell
node scripts/static-server.mjs ../docs 4173
```

En otra:

```powershell
npm test
```

Playwright usa Edge en Windows y Chromium en otros sistemas. Si no hay navegador instalado, instala el navegador de Playwright para tu entorno o establece `PLAYWRIGHT_EXECUTABLE_PATH`. `PLAYWRIGHT_BASE_URL` permite probar otro servidor. El servidor estático incluido reproduce `/alicorp-financial-rag/`.

Las pruebas interceptan el origen del backend y bloquean cualquier endpoint remoto no previsto. Las respuestas indican explícitamente que son pruebas técnicas y no contienen resultados financieros. Para PDF se utiliza el código real de PDF.js y un documento técnico local de cuatro páginas: se ejercitan la carga, el worker y los saltos de página sin descargar documentos del servicio real. No hay mocks en la aplicación de producción.

## Línea base funcional y riesgos detectados

La interfaz anterior utilizaba un HTML, cinco hojas de estilo y ocho scripts globales con dependencias de orden. Se observaron tres paneles permanentes en pantallas anchas, paneles superpuestos en tamaños menores, iconos rasterizados duplicados por tema, estado mutable compartido, HTML construido por concatenación, identificadores duplicados y revelado progresivo de respuestas ya completas. La apariencia solo contemplaba claro/oscuro, sin seguimiento del sistema ni manejo de fallos de almacenamiento.

Flujos preservados a partir del código original y de la lectura acotada de `app.py`, `src/config.py`, el limitador y los tipos de evidencia:

| Función    | Contrato y comportamiento conservados                                                                                                          |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Consulta   | `POST /query`, solo `question`, `top_k`, `explicit_where`, `mode`                                                                              |
| Pregunta   | 1–500 caracteres, espacios normalizados; Enter envía en escritorio y Shift+Enter crea una línea; Enter crea una línea en dispositivos táctiles |
| Modos      | `strict` y `explanatory`; estricto por defecto                                                                                                 |
| Evidencias | 1–10, cinco por defecto; cada respuesta conserva sus propias evidencias                                                                        |
| Filtros    | Año como cadena y `document_type`; solo combinaciones disponibles en 2022, 2023 y 2024                                                         |
| Respuesta  | `answer` en Markdown; `evidences` con `chunk_id`, `text`, `metadata`, `distance`                                                               |
| Citas      | Patrón `doc_id, Pág. N`; nombre legible, visor y referencia a página                                                                           |
| Catálogo   | Los ocho identificadores originales; búsqueda y filtro local del catálogo                                                                      |
| PDF        | `/pdfjs/web/viewer.html?file=...#page=N` y `/abrir-pdf/{filename}` del mismo backend; se mantiene la apertura en otra pestaña                  |
| Límites    | 5 consultas/minuto y 70/día; PDF: 30/minuto y 500/día; límite aplicado por servidor                                                            |
| Errores    | Red, 422, 429, error de servidor, JSON no válido y resultados sin evidencias                                                                   |
| Ayuda      | Aviso inicial, catálogo indexado, falta de memoria/multiturno y precisión de citas ±3 páginas                                                  |
| Enlaces    | GitHub, LinkedIn, YouTube y el proyecto image-classification-resnet18 originales                                                               |

Las sugerencias ahora preparan la pregunta para revisarla antes de enviarla. Las preguntas fallidas se conservan y se pueden recuperar junto con sus ajustes. No se añadió historial persistente, autenticación, memoria ni conversación multiturno; las consultas de la sesión solo viven en memoria.

## Arquitectura y decisiones visuales

- `src/App.tsx`: composición del espacio y coordinación de paneles.
- `src/components/`: navegación, ayuda, apariencia y primitivas shadcn/ui Button/Dialog adaptadas al producto. Radix gestiona foco, aislamiento modal y teclado; la restauración del foco también funciona con aperturas controladas.
- `src/features/research/`: introducción, sugerencias, consulta, filtros, resultados y Markdown sanitizado con DOMPurify. Los enlaces externos solo admiten HTTP/HTTPS.
- `src/features/documents/`: catálogo, evidencia contextual y visor PDF.
- `src/hooks/`: estado de consultas independientes y apariencia. Se bloquean envíos duplicados y se aborta la solicitud al desmontar.
- `src/lib/`: contratos TypeScript, catálogo auténtico, API y utilidades.
- `src/styles/`: tokens semánticos integrados con Tailwind, composición y overlays. Las reglas de contenido de respuesta se encuentran junto a esa funcionalidad.
- `tests/`: regresión de contratos, estados, seguridad de presentación, documentos, temas, teclado, movimiento reducido y reflujo.

Identidad: grafito y pizarra, acento índigo/violeta y tipografía del sistema con numerales y metadatos monoespaciados. El vidrio se concentra en navegación, compositor, filtros y diálogos: superficies translúcidas, desenfoque de 24px, reflejos finos y fondo ambiental discreto, con respaldo opaco. Las respuestas usan una superficie sólida. No se inventaron cifras financieras ni indicadores de disponibilidad del servicio.

La conversación domina la composición. Biblioteca, evidencias y PDF mantienen su comportamiento contextual. En móvil, los paneles se adaptan al viewport y los enlaces externos siguen disponibles desde Acerca de la aplicación.

Los tokens definen temas claro y oscuro; Sistema sigue los cambios del dispositivo. La preferencia se persiste y el script previo a React evita el destello inicial de tema incorrecto. Se migra la preferencia `theme` de la interfaz anterior. La falta de acceso al almacenamiento no impide cambiar de apariencia.

La animación usa CSS: entrada breve, feedback de botones, foco del compositor, diálogos y entrada lateral de evidencias. Solo hay un indicador indeterminado durante la petición; no se simulan etapas, porcentajes ni streaming. Se respeta `prefers-reduced-motion` y se ofrecen superficies opacas con `prefers-reduced-transparency`.

## Integración y límites de la validación

La URL pública original permanece en `src/lib/api.ts`; `VITE_API_BASE_URL` permite configurar otro backend antes de compilar. El frontend solo contiene una URL pública, sin credenciales.

El backend limita CORS al origen público de GitHub Pages. Por tanto, las consultas reales desde localhost necesitan un backend autorizado que permita ese origen o un proxy de desarrollo configurado por el responsable del servicio. No se modificó CORS ni el backend. Las pruebas se ejecutan con interceptaciones y no necesitan ese cambio.

No se enviaron consultas reales, solicitudes de embeddings ni llamadas a un modelo. La disponibilidad, el comportamiento financiero del servicio desplegado y sus cabeceras de incrustación PDF no se certifican con estas pruebas. Si el servicio impide incrustar PDF, se conserva el enlace para abrir el visor en otra pestaña.

La validación en Chromium/Edge es emulada, no una certificación de dispositivos físicos, Safari/Firefox, lectores de pantalla ni de conformidad WCAG completa. Los tests comprueban contrastes de tokens de lectura y controles, foco, teclado, zoom de texto, movimiento reducido y anchos de 320 a 2560 px.

Capturas de la migración inicial en `.audit/` (ignoradas por Git): `before-desktop.png`, `before-mobile.png`, `before-welcome-desktop.png`, `after-desktop-light.png`, `after-desktop-dark.png`, `after-mobile-light.png`, `after-mobile-dark.png`, `after-response-fixture.png`, `after-evidence-fixture.png` y `after-pdf-fixture-mobile.png`. Las que incluyen respuestas o PDF contienen únicamente fixtures técnicos identificados.

Validación de la migración inicial, el 10 de diciembre de 2026: build de producción, comprobación estricta de tipos, ESLint y formato aprobados; 18 pruebas Playwright aprobadas contra `docs/`, con nueva comprobación de los flujos afectados tras el refinamiento de capturas. Se verificaron 422 recursos estáticos idénticos mediante SHA-256 y las referencias de bundles bajo `/alicorp-financial-rag/`. No se detectaron errores de ejecución ni solicitudes de recursos fallidas en el recorrido de tamaños y paneles probado. Se mantuvo la rama `feat/frontend-modernization`, sin modificar `AGENTS.md`, Python, Dockerfile ni dependencias de Python; no se crearon commits ni se desplegó.

## Refinamiento conversacional

El espacio utiliza la altura visible de la ventana: navegación persistente, conversación con desplazamiento propio y compositor flotante inferior. Antes del primer envío se muestran un título funcional y sugerencias; después desaparece esa composición y quedan las consultas independientes de la sesión. Las respuestas se presentan sin una tarjeta exterior de tablero.

El compositor empieza en una línea, crece con el texto y conserva el contador, las sugerencias y todos los ajustes. Se adapta a `VisualViewport` y a cambios de tamaño. Los filtros aparecen en un panel contextual sin cambiar el tamaño de la conversación ni del compositor. Al consultar se muestra el inicio de la respuesta completa; si el usuario vuelve a leer consultas anteriores, la llegada de una respuesta no lo desplaza. Un botón contextual permite ir al final. No se añade memoria, historial persistente ni contexto multiturno.

La barra lateral contiene consulta, biblioteca, información y apariencia. La atribución, el proyecto y los iconos SVG de GitHub, LinkedIn y YouTube permanecen en el diálogo de información. La bienvenida tiene un título funcional, lista progresiva de documentos y una acción inferior accesible al ampliar la lista o reducir la ventana. Se eliminaron los eslóganes y la tarjeta promocional. Los selects mantienen el teclado nativo con tratamiento visual propio; los modos y el stepper conservan sus contratos. No se añadieron dependencias.

Antes de esta revisión: `conversation-before-desktop.png`, `conversation-before-mobile.png` y `conversation-before-welcome.png`. Después: `conversation-after-initial-light.png`, `conversation-after-initial-dark.png`, `conversation-after-initial-mobile-light.png`, `conversation-after-active-fixture.png`, `conversation-after-active-mobile-fixture.png`, `conversation-after-filters.png`, `conversation-after-welcome.png`, `conversation-after-evidence-fixture.png` y `conversation-after-pdf-mobile-fixture.png`. Todas están en `.audit/`; las respuestas y PDF mostrados son pruebas técnicas identificadas.

La cobertura incorpora cinco pruebas de UX conversacional además de las 18 regresiones de la migración: altura del viewport, expansión del compositor, desplazamiento independiente sin saltos al leer mensajes anteriores, filtros sin cambios de layout, diálogo compacto y vidrio en ambos temas. Se mantienen las limitaciones de validación del servicio real descritas arriba. El teclado virtual se ha previsto en código y probado con alturas reducidas; falta comprobarlo en dispositivos físicos.

Resultado de esta revisión: 23 pruebas Playwright aprobadas sobre la salida de `docs/`; build de producción con TypeScript estricto, lint y formato aprobados. Se comprobaron 423 recursos públicos idénticos mediante SHA-256, incluidos todos los recursos de PDF.js. El único recurso estático añadido es el icono vectorial de YouTube. El texto secundario del tema claro se reforzó para su lectura sobre vidrio. Las comprobaciones afectadas se repitieron tras ese ajuste. No se enviaron solicitudes reales al servicio de IA, ni se modificaron Python, Dockerfile, dependencias, contratos o configuración de publicación.

## Habilidades aplicadas

### Correcciones puntuales de interacción y regresión

Se conservaron el diseño, el layout conversacional y los contratos existentes. Los siete ajustes incluyen: despliegue de documentos con altura/opacidad e indicador animados; foco redondeado y hover sutil; sustitución de sugerencias con salida/entrada sin saltos de altura; aviso del compositor alineado en una misma línea base; separación del icono de búsqueda; scrollbar compartido entre conversación y diálogos; y limpieza inmediata del compositor al aceptar una consulta.

La aceptación del envío captura la pregunta normalizada y sus opciones, bloquea duplicados y solo después permite vaciar el campo. El resultado asíncrono actualiza la consulta de la conversación, sin escribir en el borrador. Se puede preparar otra pregunta durante la petición. Un fallo no repuebla el campo: la consulta y sus opciones siguen disponibles en **Recuperar pregunta**. Las entradas inválidas permanecen intactas.

Archivos afectados en `src/`: `App.tsx`, `hooks/use-research.ts`, `features/research/Composer.tsx`, `features/research/ResearchWelcome.tsx`, `features/research/welcome.css`, `components/HelpDialog.tsx`, `components/help.css`, `features/documents/DocumentLibrary.tsx`, `features/documents/library.css`, `styles/workspace.css`, `styles/scrollbars.css` y `styles/index.css`. Regresiones actualizadas en `tests/research.spec.ts` y siete casos específicos añadidos en `tests/polish.spec.ts`. También se actualizó este documento y se regeneró la salida de `docs/`.

Validación: 30 pruebas Playwright aprobadas sobre la compilación temporal antes de copiarla a `docs/`; tipos, lint, formato y compilación Vite aprobados. Las transiciones de documentos se inspeccionaron en fotogramas renderizados de sus líneas temporales CSS nativas; las sugerencias también se verificaron durante salida y entrada con clics rápidos. Se probaron foco de teclado, movimiento reducido, búsqueda vacía y poblada, temas claro/oscuro, alineación y borradores conservados ante éxito y error. Capturas de búsqueda inspeccionadas: `.audit/polish-library-light.png` y `.audit/polish-library-dark.png`. Se mantienen los límites de validación del servicio real y de dispositivos físicos descritos anteriormente. No se añadieron dependencias.

`design-systems`: tokens y temas; `ui-ux-design`: composición y flujos; `component-engineering`: React, contratos y componentes; `responsive-accessibility`: adaptación, teclado, foco y preferencias; `visual-qa` y `playwright-cli`: verificaciones y capturas; `ui-refinement`: correcciones visuales y de interacción tras la inspección.

La configuración sigue la documentación de [Vite para base y compilación estática](https://vite.dev/guide/static-deploy) y la [integración de Tailwind con Vite](https://tailwindcss.com/docs/installation/using-vite). La publicación continúa desde `docs/`; estos comandos no hacen commits, push ni despliegues remotos.
