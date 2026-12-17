# Historial de cambios

## 17 de diciembre de 2026 · Cinco podcasts nuevos en Extras

Se agregaron a `PÁGINA/EXTRAS.HTML` cinco tarjetas de podcast (ahora son **24 podcasts y 1 video**), con el mismo formato que las anteriores: reproductor en la tarjeta, marca «Escuchado» y `preload="none"`. Los audios están en Cloudinary (`res.cloudinary.com/bbcp8n6k`), dominio ya autorizado en la política de seguridad.

| Podcast | Etiqueta |
|---|---|
| Cómo defender tus inversiones ante la CNV | Protección al Inversor |
| Así rastrea la UIF el dinero sucio | Cumplimiento Normativo |
| Cómo Wall Street fija tus precios | Mercado Bursátil |
| El blindaje digital de la CNV | Supervisión CNV |
| El choque entre economía real y financiera | Análisis Financiero |

**Viñeta «Nuevo»:** las cinco tarjetas llevan una viñeta verde «NUEVO» (estilo `.x-nuevo`, con las variables del sitio, por lo que se ve bien en modo diurno y nocturno). Se muestra **7 días contando el 17-12-2026, es decir hasta el 23-12-2026 inclusive**; desde el 24-12 desaparece sola (el script de `EXTRAS.HTML` la elimina según la fecha del lector, sin que haya que editar nada).

**Orden de Extras:** las 25 tarjetas (24 podcasts y el video) pasan a estar agrupadas por afinidad de tema, sin títulos de grupo ni cambios de diseño: (1) mercado de capitales, regulación y CNV; (2) protección del inversor, OPA y control de empresas; (3) prevención del lavado de activos (UIF y PLAFT); (4) instrumentos y productos (renta fija, derivados, fondos y fideicomisos); (5) análisis financiero, precios y psicología del mercado. El orden es el de las tarjetas en `EXTRAS.HTML`; el progreso «Escuchado» de cada lector se guarda por identificador, por lo que no se pierde.

Los títulos salen del nombre de cada archivo. **Las descripciones se redactaron a partir del título, sin escuchar los audios:** conviene revisarlas y ajustarlas si el contenido difiere.

## 2 de diciembre de 2026 · Navegación libre con o sin sesión

- **Todas las secciones se abren sin iniciar sesión.** Se retiró `js/acceso.js` (y su carga en las seis secciones) y el bloqueo de enlaces de la portada. Iniciar sesión sigue permitiendo guardar el progreso (Quiz, Normativa, Glosario) en la nube y recuperarlo en otros dispositivos; sin sesión queda solo en el navegador.

## 1 de diciembre de 2026 · Acceso con sesión, seguimiento de estudio, seguridad y revisión de la CNV

### Portada y navegación
- **La portada se llama `index.HTML`** (antes `MCA.HTML`). El logo y «Inicio» de las otras cinco páginas seguían apuntando a `MCA.HTML` y funcionaban solo por el redirect de `vercel.json`; ahora apuntan a `index.HTML`. `abrir_sitio.bat` también. El redirect de `/MCA.HTML` se mantiene para enlaces viejos.
- **Accesos de la portada:** nueva tarjeta **Cálculos** y «Simulador de examen» pasa a llamarse **Quiz**. Las cinco tarjetas van en el mismo orden que el menú y entran en una fila (nueva variante `m-grid--5` en `css/mca.css`; una columna en celular).
- **Quiz en pestaña nueva:** todos los enlaces al Quiz (menú, pie de las páginas, tarjeta de la portada y los de Normativa) se abren en una pestaña nueva, para que el lector conserve la pestaña en la que inició sesión.
- **Nombre «Quiz» unificado** en `QUIZ.HTML` (título, metadatos, etiqueta superior y botón «Comenzar Quiz») y en el pie de todas las páginas («práctica con el Quiz»).

### Acceso y cuentas
- **Las cinco secciones requieren sesión.** Nuevo `js/acceso.js` (se carga en el `<head>` de `CALCULOS`, `EXTRAS`, `NORMAS CNV T.O.`, `NORMATIVA` y `QUIZ`, después de `js/config.js`): sin sesión de Supabase redirige a `index.HTML?acceso=1`, que abre el ingreso. Es un control del navegador, no seguridad real; no actúa abriendo los archivos con doble clic ni sin Supabase configurado. `registro.html` y `reset-password.html` quedan sin bloqueo.
- **Bloqueo en la portada:** ahora detecta las secciones por el destino del enlace y no por su texto. Antes la tarjeta «Simulador de examen» quedaba libre porque no contenía la palabra «Quiz».
- **Requisitos de contraseña:** cartel «al menos 8 caracteres, con mayúsculas, minúsculas y números» al registrarse (los mismos de Supabase) y validación antes de enviar, también en `reset-password.html`.
- **Errores del ingreso:** `js/login.js` ignoraba el error que devuelve Supabase y mostraba «¡Cuenta creada!» o «¡Listo!» aunque la operación hubiera fallado. Ahora lo revisa y traduce los errores más comunes.
- **Ventana de ingreso legible en modo claro y oscuro** (usa las variables de color del sitio).
- **`registro.html` se retiró.** Era una página vieja, sin enlaces, que guardaba nombre y correo en la tabla `perfiles` con la clave pública.

### Normativa
- **Seguimiento de estudio** (`js/normativa-estudio.js`): botón «Marcar como estudiado» al final de cada módulo, anillo de avance con el porcentaje, chips «Módulo I…VI» con tilde, insignia «✓ Estudiado» en cada encabezado, mensaje al completar los seis (con enlace al Quiz) y «Reiniciar avance». Respeta el modo claro y el oscuro y el diseño de tarjetas del sitio.
- **«Practicar con el Quiz»** en cada módulo: abre `QUIZ.HTML?modulo=MODn` con solo ese módulo marcado.
- **Sincronización con la cuenta:** `js/nube.js` suma el avance de estudio (clave `mca.normativa.estudiados.v1`) a los datos que ya sincroniza el Quiz, en la misma tabla `progreso`, sin cambios en la base. Primer ingreso: se unen el avance local y el de la nube; después gana el cambio más reciente. `NORMATIVA.HTML` ahora carga Supabase y su política de seguridad permite `*.supabase.co`.

### Normas CNV T.O.
- Se revisó el listado oficial de la CNV: no hay R.G. nuevas que modifiquen las Normas desde la **1178**. La **1179** (25-11-2026, «Régimen Informativo de Tenencias», Título XII, Cap. I, Sec. VI) es una consulta pública y no se incorporó.
- El encabezado pasa a «Texto vigente al 01-12-2026» (última actualización incorporada: R.G. N° 1178). La fecha de la cabecera es ahora la de la última verificación contra el listado de la CNV.
- `ACTUALIZACION_NORMAS.md`: se anotó la R.G. 1179 entre las consultas no incorporadas y se aclaró el criterio de la fecha.

### Seguridad
- **Tabla `perfiles` cerrada.** Cualquier visitante podía leerla con la clave pública (había 6 filas con nombres y correos). Se ejecutó en Supabase `alter table public.perfiles enable row level security; revoke all on public.perfiles from anon;` y se comprobó desde afuera que leer y escribir devuelven 401. La tabla ya no la usa nada.
- **Revisión:** un visitante sin sesión ve 0 filas de `progreso` y no puede listar las tablas; el historial de Git no tiene archivos sensibles ni claves `service_role`; las cabeceras de seguridad llegan en producción.
- `js/login.js` muestra el correo del usuario con `textContent`, no como HTML.
- `HERRAMIENTAS/supabase_setup.sql`: restricción `progreso_datos_tamano` (máximo 200 KB por usuario), ya ejecutada en Supabase.
- Detalle y pendientes en `SEGURIDAD.md`.

### Cuenta y cerrar sesión desde cualquier sección
- El botón de la cuenta, que antes estaba solo en la portada, ahora está al final del menú de **todas las páginas**: con sesión muestra tu nombre y, al tocarlo, abre la ventana con tu correo y **«Cerrar sesión»**. Fuera de la portada, cerrar sesión te devuelve a la portada (las secciones exigen sesión).
- `js/login.js` se carga en las siete páginas; `NORMAS`, `EXTRAS` y `CALCULOS`, que no se conectaban con la cuenta, ahora cargan la librería de Supabase y `nube.js`, y su política de seguridad permite `https://*.supabase.co`. Esto suma, en esas páginas, la sincronización del progreso al abrirlas (ya la hacían las demás).
- El botón pasa de un estilo escrito en cada página a la clase `.m-account` de `css/mca.css` (respeta modo claro y oscuro). En celular queda en la fila del logo y el menú pasa debajo. Con sesión muestra el nombre desde el primer momento, tomándolo de la sesión guardada.

### Nueva sección: Glosario
- **`GLOSARIO.HTML`**, después de Normativa en el menú, con el mismo formato que las demás secciones (cabecera y menú comunes, requiere sesión, modo diurno/nocturno, aviso legal, pie, etiquetas para compartir y política de seguridad). Está en el menú y el pie de las siete páginas y en la portada, que pasa de 5 a **6 tarjetas** (rejilla de 3 × 2; `m-grid--6` reemplaza a `m-grid--5`).
- **198 términos oficiales:** los que la CNV define en el art. 2° del Título I de las Normas, con su definición textual. `data/glosario.js` lo genera `HERRAMIENTAS/generar_glosario.py`; el verificador falla si el artículo cambió y el glosario no se regeneró (compara una huella). Se separan los alias («V/N» o «VN»), se unen las listas numeradas a su definición y se corrigieron una comilla sobrante y dos errores de espaciado heredados del texto.
- **Funciones:** búsqueda sin tildes con orden por relevancia, filtros «Todos / Para repasar / Sabidos», índice de letras, marcar como sabido, barra de avance, y **repaso con tarjetas** (mazo mezclado, «Lo sé» / «Repasar de nuevo»).
- **Sincronización:** `nube.js` suma la clave `mca.glosario.sabidos.v1` (mismo criterio que el avance de estudio).
- **Enlaces directos:** `GLOSARIO.HTML#t-<id>` lleva a un término; las Normas aceptan ahora `…T.O..HTML#p=<ruta>` para abrir un artículo (el glosario enlaza así al art. 2°).
- **Menú:** `js/ui.js` centra la sección actual cuando el menú se desliza en pantallas angostas (ahora son siete secciones) y el atajo «/» también enfoca el buscador del glosario.

### Normas CNV T.O.: «Novedades normativas»
- **Panel nuevo** sobre el buscador con las 61 resoluciones generales de la CNV incorporadas en 2026, de la más nueva a la más antigua: número, fecha, tema, descripción, vigencia y enlaces al texto oficial (CNV e InfoLeg). El panel está **cerrado por defecto** (una línea, para no empujar el buscador: pasó de 851 px a 54 px) y al abrirlo muestra solo las resoluciones desde el 1.º del último mes cerrado, contado desde la fecha de vigencia del texto (hoy, noviembre de 2026: 2 resoluciones); el resto queda detrás de «Ver las N resoluciones anteriores». En celular, el título queda arriba y la línea de la última resolución debajo. Las del Registro de Idóneos (por ejemplo, la RG 1173, «Modernización del examen de idoneidad») llevan la etiqueta resaltada.
- **«Ver artículos afectados»:** muestra, agrupados por Título, los artículos y anexos que cita cada resolución; tocar uno abre el árbol hasta ese artículo y lo resalta. Se comprobó que la RG 1178 enlaza exactamente lo que dice su texto (arts. 58 y 159 del Título II, el Capítulo I del Título XVII y el art. 4 del Título XVIII).
- **Datos:** `data/novedades.js`, generado por el nuevo `HERRAMIENTAS/generar_novedades.py` desde las cabeceras de `FUENTES/resoluciones-cnv/`. El verificador comprueba que cubra todas las RG citadas en `normativa.js`. La guía `ACTUALIZACION_NORMAS.md` suma el paso de regenerarlo.

### Normativa: «Siguiente paso» y Quiz sincronizado
- **Panel «Siguiente paso»** bajo el anillo de avance (`js/normativa-estudio.js`): intentos del Quiz, mejor y último resultado, errores por repasar y una sugerencia (empezar por el Módulo I, seguir con el primer módulo sin estudiar, hacer el primer Quiz, reforzar el módulo con menos de 70 % de aciertos —con al menos 5 preguntas—, repasar errores o mantener el nivel).
- **Resultado del Quiz por módulo:** cada módulo muestra bajo su subtítulo el porcentaje de aciertos (verde desde 70 %, rojo por debajo). No cuentan los repasos de errores ni los intentos anteriores a este cambio, que no guardan el detalle por módulo.
- **Corrección importante: el historial del Quiz no se sincronizaba.** El Quiz guardaba en `mca_quiz_history_v1` y `nube.js` sincroniza `mca.quiz.history.v1`; nunca coincidieron, aunque la documentación decía lo contrario. Ahora el Quiz usa la clave sincronizada (migra solo los intentos que ya había guardados), guarda en cada intento `t`, `porModulo` y `repaso`, avisa a `nube.js` y vuelve a pintar el historial cuando llegan datos de la cuenta. El tope pasa de 8 a 15 intentos.
- La «última configuración» y los «errores a repasar» no eran datos aparte: la primera nunca se guardó y los segundos salen del historial. Se corrigió la documentación (`README`, `SUPABASE`, `ESPECIFICACIONES`, `BANCO_DE_PREGUNTAS`).
- Límite conocido: borrar el historial en un dispositivo no lo borra de la cuenta, porque al sincronizar se suman los intentos de todos los dispositivos.

### Compartir, instalación y velocidad
- **Vista previa al compartir** (WhatsApp y redes): las seis páginas ahora llevan `og:image` (nueva `img/og-mca.png`, 1200×630), `og:url`, `og:site_name`, `twitter:card` y `theme-color`; la portada suma `canonical`. Antes se compartía el enlace sin imagen.
- **Instalable en el celular:** `manifest.webmanifest` (nombre, colores e íconos), `img/icon-192.png`, `img/icon-512.png` e `img/apple-touch-icon.png`. El ícono de la pestaña pasa a ser `icon-192.png` (antes era el logo completo de 132 KB).
- **Buscadores:** `robots.txt` y `sitemap.xml` (solo la portada, porque las demás secciones piden sesión).
- **Logo liviano:** el menú y el pie de todas las páginas usan `img/logo-mca-sm.png` (32 KB) en lugar del logo completo (132 KB); la portada conserva el grande. Las imágenes se generan con `HERRAMIENTAS/generar_imagenes.py`.
- **Extras:** los 19 audios pasan de `preload="metadata"` a `preload="none"`: la página ya no hace pedidos a Cloudinary al abrirse; el audio se pide al reproducir. Contrapartida: la duración aparece al empezar a reproducir.
- **Normas CNV T.O.:** mientras llega `normativa.js` (3 MB, unos 720 KB comprimidos) se muestra «Cargando las Normas CNV…»; si los datos no llegan, un mensaje pide recargar en lugar de dejar la lista vacía. Se precarga la tipografía Inter en todas las páginas.
- **Medido y descartado:** el caché largo de CSS y JS no se aplicó. La portada pesa 321 KB en 11 pedidos y los archivos grandes ya viajan comprimidos y se revalidan con respuestas mínimas; el beneficio era chico y traía el riesgo de que un cambio sin subir la versión quedara oculto por el caché.
- **Mapa:** la voz lee las siglas como se dicen («CNV» → «ce ene ve», ALyC, FCI, YPF, BYMA, T.O., N°); el texto en pantalla no cambia.

### Publicación y documentación
- El sitio quedó publicado en Vercel desde GitHub (`main` → despliegue automático; Root Directory `PÁGINA`; *Skip deployments* activado). Se comprobaron en producción las cabeceras, la portada, el ingreso, la sincronización y los audios de Extras (se revisaron casi todos).
- Documentación actualizada: `README.md` (reescrito), `ESPECIFICACIONES_PROYECTO_MCA.md`, `SUPABASE.md`, `SEGURIDAD.md`, `PUBLICACION.md`, `ACTUALIZACION_NORMAS.md`, `BANCO_DE_PREGUNTAS.md`, `FUENTES.md` y `HERRAMIENTAS/README.md`.

## 24 de noviembre de 2026 · Cálculos, aviso legal, modo nocturno y 560 preguntas

### Contenido y funciones
- **Nueva página `CALCULOS.HTML`** en el menú y en el pie de todas las páginas: 33 calculadoras de matemática financiera en seis categorías. Se **rediseñó con menú lateral**: la lista de fórmulas ya no queda fija sobre la calculadora; en celular se pliega en un botón «Fórmulas». Se conservaron todas las calculadoras, fórmulas y textos.
- **Quiz:**
  - Banco de **500 → 560 preguntas**: 61 preguntas de cálculo basadas en las fórmulas de Cálculos (módulo IV: 24, módulo V: 26, módulo VI: 11). Cada una cita el panel y la fórmula.
  - El botón de inicio pasa de «Comenzar Examen de Idoneidad» a **«Simulador de Examen»**.
  - Se quitaron las opciones de **90 y 120 minutos** del tiempo límite (quedan 10, 20, 30, 45 y 60).
  - Se quitó el botón «Rendir el examen de idoneidad | Argentina.gob.ar» del pie (el enlace «Examen Idoneidad» sigue en las referencias oficiales).
  - Se quitó el botón **«Ingresar»** de `QUIZ.HTML` (ya no carga `js/login.js`); queda solo en `MCA.HTML`.
- **Aviso legal** en las seis páginas: el botón del pie ya existía pero no funcionaba. En `CALCULOS`, `EXTRAS`, `NORMATIVA` y `NORMAS CNV T.O.` el modal estaba cortado (sin cuerpo ni botón «Entendido» y con etiquetas sin cerrar) y en `NORMAS CNV T.O.` las funciones quedaron dentro de un `<script src>`, que el navegador ignora. Se completó con el texto de `MCA.HTML`; `QUIZ.HTML` lo recibió con el mismo contenido.
- **Quiz en pestaña nueva:** el botón «Quiz» del menú se abre en una pestaña nueva desde todas las páginas, salvo desde el propio Quiz.
- **Aviso legal legible en modo diurno:** al elegir el modo diurno, el modal pasa a fondo blanco con todo el texto en negro en las seis páginas (regla compartida en `css/mca.css`). Además `MCA.HTML` recibió los mismos estilos del modal que las demás páginas: antes quedaba sin espaciado y con la tarjeta transparente.
- **Modo diurno / nocturno** en las seis páginas (`js/tema.js` y variables de `css/mca.css`). Detalle en `ESPECIFICACIONES_PROYECTO_MCA.md`, sección 3.6.

### Errores corregidos
- **`QUIZ.HTML` no cargaba el script** después de agregar las preguntas nuevas: faltaba una coma entre la última pregunta anterior y la primera nueva (`SyntaxError`), lo que dejaba sin funcionar todo el quiz y el aviso legal. Corregido.
- **`EXTRAS.html` → `EXTRAS.HTML`:** el archivo tenía la extensión en minúsculas y todos los menús enlazaban a `EXTRAS.HTML`; funcionaba en Windows pero se habría roto en un hosting que distingue mayúsculas (Vercel/GitHub). Se renombró.
- Tres preguntas de cálculo tenían opciones casi idénticas (solo cambiaba el signo); se reemplazó la opción duplicada.

### Reorganización
| Antes | Ahora |
|---|---|
| `PÁGINA/MODIFICACIONES.docx` | `DOCUMENTACION/MODIFICACIONES.docx` (es una lista de pendientes; en `PÁGINA/` se habría publicado) |
| `PÁGINA/EXTRAS.html` | `PÁGINA/EXTRAS.HTML` |
| `PÁGINA/EXTRAS/` (494 MB de audios, presentaciones y video) | `RECURSOS/EXTRAS/`. Extras ya reproduce todo desde Cloudinary; `PÁGINA/` pasó de ~500 MB a ~4,5 MB |
| (copias previas a los cambios de hoy) | `ARCHIVO/copias-html/2026-11-24 antes de modo nocturno y rediseño de Cálculos/` |

Verificación: `python -X utf8 HERRAMIENTAS/verificar_sitio.py` → `0 problema(s)` (6 páginas, 560 preguntas).

### Publicación
- Archivo nuevo **`PÁGINA/vercel.json`** con las cabeceras de seguridad para Vercel (las mismas de `_headers`: HSTS, nosniff, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP y CSP, con `media-src` autorizado para `https://res.cloudinary.com` por los audios y el video de Extras) y caché larga para `fonts/` y `vendor/`. Ver `SEGURIDAD.md` y `PUBLICACION.md` (pasos para publicar en Vercel).


## 13 de noviembre de 2026 · Normas CNV actualizadas hasta la R.G. 1178

Se leyeron las resoluciones publicadas en https://www.cnv.gov.ar/sitioWeb/MarcoRegulatorio?panel=2 después de la R.G. 1173 y se incorporaron a `PÁGINA/data/normativa.js` las que modifican las Normas (las consultas públicas no se incorporan):

| RG | Fecha | Qué modifica en el sitio |
|---|---|---|
| 1174 | 28-10-2026 | Sustituye el **Título XV** (Autopista de la Información Financiera) completo: 45 artículos y 2 anexos (antes 18 y 2) |
| 1175 | 28-10-2026 | Nuevo **Capítulo XIX del Título XVIII** (prórroga excepcional de presentación de estados financieros hasta el 13-11-2026) |
| 1177 | 04-11-2026 | Art. 2 del Título I (términos «FCIA ETF» y «FCICC»); sustituye el art. 21 y agrega el **art. 21 bis** (Título V, Cap. II, Sec. II) |
| 1178 | 04-11-2026 | Sustituye los arts. 58 y 159 del Título II, Cap. V; sustituye el **Capítulo I del Título XVII** (15 artículos); agrega el art. 4 al Cap. XVIII del Título XVIII |

- No se incorporaron las R.G. **1171** y **1176**, que son consultas públicas.
- El encabezado de la página de Normas CNV T.O. pasa a «Texto vigente al 07-11-2026 (última actualización incorporada: R.G. N° 1178)».
- Las normas pasan de 2.200 a **2.232 artículos** y de 86 a 87 capítulos.
- Textos fuente en `FUENTES/resoluciones-cnv/` (61 archivos); copia previa en `ARCHIVO/respaldos-normativa/2026-11-13 antes de RG 1174 a 1178.js`.
- Documento nuevo: `ACTUALIZACION_NORMAS.md` con el procedimiento y los criterios de carga.

## 13 de noviembre de 2026

### Contenido y funciones
- **Portada (`MCA.HTML`) reordenada:** portada → mapa interactivo → simulador de operación en vivo → tarjetas de acceso → marco legal → indicadores (al final). Se quitaron los botones «Practicar con el simulador» y «Ver la normativa».
- **Voz del mapa y del simulador:** femenina con acento argentino (es-AR). Al abrir un actor se leen la Definición CNV, la Función clave y los Ejemplos y tipos.
- **Extras:** nueva tarjeta de enlace a la UIF en «Enlaces Institucionales».
- **Quiz:**
  - Banco de **221 → 500 preguntas**, todas con fuente, las nuevas con cita textual verificada (ver `BANCO_DE_PREGUNTAS.md`).
  - Progreso guardado del examen en curso, historial de intentos, «Repasar mis errores» y recordatorio de la última configuración.
  - Indicador de preguntas de la portada: 220+ → 500.
- **Mejoras en todas las páginas:** enlace «Saltar al contenido», botón «Volver arriba», atajo `/` para el buscador de normas, estilos de impresión, `meta description`, favicon y etiquetas Open Graph (`js/ui.js` y `css/mca.css`).

### Seguridad
- CSP y política de referrer por `<meta>`, redirección a HTTPS fuera de localhost, `rel="noopener noreferrer"` en enlaces externos y validación del hash en `NORMATIVA.HTML`.
- Archivo `PÁGINA/_headers` con las cabeceras de servidor (pendiente de configurar según el hosting). Ver `SEGURIDAD.md`.

### Reorganización del proyecto
El sitio quedó separado del material de apoyo: `PÁGINA/` contiene solo lo que se publica. Se **movió sin borrar nada**; los enlaces del sitio no cambiaron (el verificador confirma `0 problemas`).

| Antes | Ahora |
|---|---|
| `NORMATIVA/` | `FUENTES/normativa/` |
| `PÁGINA/.md/RESOL CNV/` | `FUENTES/resoluciones-cnv/` |
| `PÁGINA/CORRECCIONES/` | `FUENTES/correcciones/` |
| `LOGO/` | `RECURSOS/LOGO/` |
| `COPIA DE SEGURIDAD/` (10 archivos) | `ARCHIVO/copias-html/` |
| `PÁGINA/data/respaldos/` | `ARCHIVO/respaldos-normativa/` |
| `PÁGINA/herramientas/NO USAR (reemplazados)/` | `ARCHIVO/herramientas-reemplazadas/` |
| `detalles_completos_de_mca_html_c.md` (raíz) | `ARCHIVO/documentos-antiguos/` |
| `PÁGINA/ESPECIFICACIONES_PROYECTO_MCA.md` | `DOCUMENTACION/` (actualizado) |
| `PÁGINA/muestra_revision_preguntas.md` | `DOCUMENTACION/` |

Archivos nuevos: `README.md` (raíz), `HERRAMIENTAS/` (`verificar_sitio.py`, `abrir_sitio.bat`, `banco_preguntas/`), `DOCUMENTACION/` (`FUENTES.md`, `BANCO_DE_PREGUNTAS.md`, `SEGURIDAD.md`, `PUBLICACION.md`, este archivo), `ARCHIVO/copias-html/QUIZ_2026-11-13_221-preguntas.HTML` (el quiz de antes de las 500 preguntas) y los README de `ARCHIVO/` y `FUENTES/`.

Notas de la mudanza:
- `ESPECIFICACIONES_PROYECTO_MCA.md` mencionaba un `QUIZ_ESPECIFICACIONES.md` que **no existía** en el proyecto; se quitó la referencia.
- Si abrías el proyecto desde `MCA/PÁGINA`, ahora la raíz de trabajo es `MCA/`.
- Para volver atrás un movimiento basta mover la carpeta a su ubicación anterior según la tabla.

## Antes del 13 de noviembre de 2026

El historial anterior está en `ESPECIFICACIONES_PROYECTO_MCA.md` y en las copias de `ARCHIVO/`: rediseño visual y cambio de logo (10-11-2026), correcciones del 23-10-2026 y actualización de las Normas CNV hasta la R.G. 1173 (versiones guardadas en `ARCHIVO/respaldos-normativa/`).
