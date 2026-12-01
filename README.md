# MCA · Mercado de Capitales Argentino

Plataforma educativa interactiva sobre el mercado de capitales argentino y la acreditación de idoneidad ante la Comisión Nacional de Valores (CNV). Es un **sitio estático** (HTML, CSS y JavaScript) publicado en Vercel desde GitHub: **https://mercado-de-capitales-argentino.vercel.app**. No tiene servidor propio: las cuentas de usuario y el progreso en la nube usan **Supabase** como servicio externo (ver [`DOCUMENTACION/SUPABASE.md`](DOCUMENTACION/SUPABASE.md)) y los audios y el video de Extras se cargan desde Cloudinary, por lo que hace falta conexión a internet.

> Contenido con fines educativos e informativos. No reemplaza los textos oficiales ni constituye asesoramiento profesional.

> Estado documentado: **1 de diciembre de 2026**.

## Cómo abrirlo

- **Publicado:** https://mercado-de-capitales-argentino.vercel.app
- **En tu equipo:** doble clic en [`HERRAMIENTAS/abrir_sitio.bat`](HERRAMIENTAS/abrir_sitio.bat), o abrir [`PÁGINA/index.HTML`](PÁGINA/index.HTML) con el navegador. Abriendo los archivos directamente no se pide iniciar sesión.

## Qué hay en el sitio

| Página | Archivo | Contenido |
|---|---|---|
| Inicio | `PÁGINA/index.HTML` | Mapa interactivo de actores con voz, simulador de operación en vivo, ingreso de usuarios y accesos a las seis secciones |
| Normas CNV T.O. | `PÁGINA/NORMAS CNV T.O..HTML` | Texto Ordenado completo (22 títulos, 2.232 artículos; vigente al 01-12-2026, última R.G. incorporada: 1178) con buscador y un panel de **novedades normativas** (las últimas resoluciones de la CNV y los artículos que cambiaron) |
| Normativa | `PÁGINA/NORMATIVA.HTML` | Los 6 módulos de la guía de idoneidad, con temarios y bibliografía, **seguimiento de estudio** (marcar módulos como estudiados y ver el avance) y acceso al Quiz por módulo, con tu resultado en el Quiz y un «siguiente paso» sugerido |
| Glosario | `PÁGINA/GLOSARIO.HTML` | Los 198 términos y siglas que la CNV define en sus Normas (art. 2° del Título I), con buscador, índice por letras, marcado de los que ya sabés y **repaso con tarjetas** |
| Extras | `PÁGINA/EXTRAS.HTML` | 19 podcasts y 1 video (alojados en Cloudinary) y enlaces institucionales |
| Cálculos | `PÁGINA/CALCULOS.HTML` | 33 calculadoras de matemática financiera (tasas, bonos, acciones, derivados, cartera y balances), con menú lateral |
| Quiz | `PÁGINA/QUIZ.HTML` | Simulador de examen: 560 preguntas (61 de cálculo), progreso guardado y repaso de errores |
| Nueva contraseña | `PÁGINA/reset-password.html` | Pantalla a la que llega el enlace del correo de recuperación (sin menú) |

**En todas las páginas:**
- **Modo diurno / nocturno:** botón sol-luna al final del menú; recuerda la elección del lector y parte del modo de su sistema.
- **AVISO LEGAL:** botón en el pie que abre un modal (en modo diurno, fondo blanco con texto negro).
- **Menú común:** Inicio · Normas CNV T.O. · Normativa · Glosario · Extras · Cálculos · Quiz. **Todos los enlaces al Quiz se abren en una pestaña nueva** (salvo desde el propio Quiz), para que el lector conserve la pestaña en la que inició sesión.
- **Cuenta:** botón al final del menú de todas las páginas: «Ingresar» sin sesión y, con sesión, tu nombre. Al tocarlo se abre la ventana con tu correo y **«Cerrar sesión»**, disponible desde cualquier sección (te devuelve a la portada).

## Cuenta, acceso y progreso

- **Las seis secciones (Normas CNV T.O., Normativa, Glosario, Extras, Cálculos y Quiz) requieren iniciar sesión.** Sin sesión, `js/acceso.js` lleva a la portada y abre el ingreso; en la portada, los accesos aparecen bloqueados. Es un control del navegador: frena el uso normal pero **no es seguridad real**, porque los archivos de un sitio estático son públicos (detalle en [`DOCUMENTACION/SEGURIDAD.md`](DOCUMENTACION/SEGURIDAD.md)).
- **Ingreso y registro con correo y contraseña.** La contraseña debe tener **al menos 8 caracteres, con mayúsculas, minúsculas y números** (los mismos requisitos que configuró Supabase). La recuperación llega por correo a `reset-password.html`.
- **Progreso en la nube:** quien inicia sesión sincroniza con su cuenta el historial del Quiz (de ahí salen los errores a repasar) el **avance de estudio de Normativa** y los **términos del glosario que ya sabés**, y los recupera desde cualquier dispositivo (tabla `progreso`, con seguridad por fila: cada usuario solo accede a lo suyo). Si dos dispositivos cambian el avance a la vez, gana el cambio más reciente.
- **Quiz por módulo:** en cada módulo de Normativa, «Practicar con el Quiz» abre el Quiz con solo ese módulo marcado (`QUIZ.HTML?modulo=MOD1` … `MOD6`).

## Mapa de carpetas

```
MCA/
├── PÁGINA/          El sitio. Es lo único que se publica en el hosting (~4,5 MB)
│   ├── *.HTML       Las siete páginas (la portada es index.HTML) y reset-password.html
│   ├── css/ js/ data/ fonts/ vendor/ img/   Estilos, scripts, Texto Ordenado, tipografía, librerías y logo
│   └── vercel.json  Cabeceras de seguridad para Vercel (_headers: las mismas para Netlify / Cloudflare)
├── FUENTES/         Leyes, Texto Ordenado, guía de estudio y resoluciones en que se basa el contenido
├── RECURSOS/        Logos originales (LOGO/) y los originales de audios, presentaciones y video (EXTRAS/, ~494 MB); no está en GitHub
├── HERRAMIENTAS/    Verificador del sitio, acceso directo, herramienta del banco de preguntas y SQL de Supabase
├── DOCUMENTACION/   Toda la documentación (.md) y la lista de pendientes (MODIFICACIONES.docx)
└── ARCHIVO/         Copias y material histórico (no se usa; no borrar sin revisar)
```

## Documentación

| Documento | Para qué sirve |
|---|---|
| [`DOCUMENTACION/ESPECIFICACIONES_PROYECTO_MCA.md`](DOCUMENTACION/ESPECIFICACIONES_PROYECTO_MCA.md) | Documento técnico y funcional completo de las páginas, el diseño (con modo claro), el acceso con sesión y el mantenimiento |
| [`DOCUMENTACION/FUENTES.md`](DOCUMENTACION/FUENTES.md) | Inventario de las fuentes de información y qué contenido sale de cada una |
| [`DOCUMENTACION/ACTUALIZACION_NORMAS.md`](DOCUMENTACION/ACTUALIZACION_NORMAS.md) | Cómo y con qué criterios se incorporan las resoluciones de la CNV a las Normas del sitio, y el estado de la última revisión |
| [`DOCUMENTACION/BANCO_DE_PREGUNTAS.md`](DOCUMENTACION/BANCO_DE_PREGUNTAS.md) | Cómo se armó el banco de preguntas (500 + 61 de cálculo), cómo se verificó y cómo agregar más |
| [`DOCUMENTACION/SEGURIDAD.md`](DOCUMENTACION/SEGURIDAD.md) | Medidas aplicadas, cabeceras de servidor, límites y la revisión de seguridad del 01-12-2026 |
| [`DOCUMENTACION/SUPABASE.md`](DOCUMENTACION/SUPABASE.md) | Cuentas, control de acceso y progreso en la nube: configuración paso a paso |
| [`DOCUMENTACION/PUBLICACION.md`](DOCUMENTACION/PUBLICACION.md) | Qué se publica, cómo funciona el despliegue GitHub → Vercel y qué revisar |
| [`DOCUMENTACION/CAMBIOS.md`](DOCUMENTACION/CAMBIOS.md) | Historial de cambios y reorganización (incluye dónde estaba cada cosa antes) |
| [`DOCUMENTACION/muestra_revision_preguntas.md`](DOCUMENTACION/muestra_revision_preguntas.md) | Muestra de 24 preguntas nuevas con su cita, para revisión |
| `DOCUMENTACION/MODIFICACIONES.docx` | Lista de pendientes de trabajo (GitHub, Vercel, Supabase, login, seguridad) |
| [`HERRAMIENTAS/README.md`](HERRAMIENTAS/README.md) | Cómo usar los scripts |

## Antes de publicar o después de cambiar algo

```bash
python -X utf8 HERRAMIENTAS/verificar_sitio.py
```

Revisa que no haya enlaces rotos (respetando mayúsculas), que el banco de preguntas no tenga repetidas ni opciones duplicadas y que cada página tenga sus etiquetas de seguridad. Debe terminar con `0 problema(s)`; los avisos que quedan son de `reset-password.html`, que no lleva menú ni `ui.js`.

## Publicación (GitHub → Vercel)

El sitio ya está publicado. El flujo de trabajo es:

1. Cambiar los archivos y ejecutar el verificador (arriba).
2. `git add`, `git commit` y `git push origin main`: **Vercel despliega solo** en uno o dos minutos. Se sigue en *Deployments* del proyecto.
3. Si cambió algo, abrir el sitio publicado con Ctrl+F5 y comprobar la sección tocada.

Configuración del proyecto en Vercel: **Root Directory = `PÁGINA`**, Framework "Other", sin comando de build. Está activada la opción *Skip deployments*: un commit que solo toca archivos fuera de `PÁGINA/` (documentación, herramientas) no genera despliegue. En Supabase, *Site URL* y *Redirect URLs* apuntan al dominio de Vercel (ver [`DOCUMENTACION/SUPABASE.md`](DOCUMENTACION/SUPABASE.md)).

Detalle y advertencias en [`DOCUMENTACION/PUBLICACION.md`](DOCUMENTACION/PUBLICACION.md) y [`DOCUMENTACION/SEGURIDAD.md`](DOCUMENTACION/SEGURIDAD.md).

## Reglas para no romper el sitio

1. **`PÁGINA/` se publica completa y sin sacarle carpetas:** los enlaces son relativos (`css/`, `js/`, `data/`, `img/`, `fonts/`, `vendor/`). Todo lo que esté dentro de `PÁGINA/` se publica: no dejar ahí documentos de trabajo, copias ni medios pesados.
2. **No renombrar los `.HTML`:** sus nombres (mayúsculas, espacios y doble punto de `NORMAS CNV T.O..HTML`) están en los menús de todas las páginas, y los hostings en Linux distinguen mayúsculas. La portada es `index.HTML` (antes `MCA.HTML`; `vercel.json` redirige la dirección vieja).
3. **`data/normativa.js` se actualiza a mano, resolución por resolución;** no se regenera desde el Texto Ordenado. Antes de cambios grandes, guardar una copia en `ARCHIVO/respaldos-normativa/`.
4. **Audios y video de Extras:** se agregan subiéndolos a Cloudinary y poniendo su URL en `EXTRAS.HTML`. La política de seguridad (`vercel.json`, `_headers` y la `<meta>` de la página) solo autoriza `https://res.cloudinary.com` para medios; otro dominio quedaría bloqueado.
5. **Colores nuevos:** definirlos como variable en `css/mca.css` para modo oscuro y modo claro; los colores fijos se ven mal en uno de los dos modos.
6. **Cabeceras de seguridad:** si se cambia una, mantener `vercel.json` y `_headers` iguales. Una página que se conecte a un servicio nuevo necesita su dominio en `connect-src`.
7. Los plazos, montos y porcentajes de las normas cambian con frecuencia: contrastar siempre con el texto oficial vigente.
8. **Requisitos de contraseña:** están repetidos en `js/login.js`, `reset-password.html` y en el panel de Supabase (*Authentication → Providers → Email*). Si se cambian en uno, cambiarlos en los tres.
9. **Claves de Supabase:** en el sitio solo va la clave `anon` (pública por diseño); **nunca** la `service_role`. La protección real de los datos es la seguridad por fila: toda tabla nueva debe tener RLS activada y probarse con la clave pública y sin sesión.
10. **Dominio en las etiquetas:** `og:url`, `og:image` y `canonical` (las siete páginas), `robots.txt` y `sitemap.xml` llevan escrita la dirección del sitio; si cambia el dominio hay que actualizarlas (ver `DOCUMENTACION/PUBLICACION.md`). Si cambia el logo, regenerar las imágenes con `HERRAMIENTAS/generar_imagenes.py`.
11. **Glosario:** `PÁGINA/data/glosario.js` se genera desde el art. 2° del Título I de `normativa.js`. Cada vez que una resolución toca ese artículo hay que regenerarlo con `python -X utf8 HERRAMIENTAS/generar_glosario.py`; el verificador falla si quedó desactualizado.

## Pendientes conocidos

- **Tabla `perfiles` de Supabase:** se cerró al público el 01-12-2026 y nada la usa. Falta exportar sus 6 contactos, si se quieren conservar, y borrarla.
- **Dependencias:** `supabase-js` (2.45.4, de agosto 2024) y Font Awesome están copiados en `vendor/` y no tienen escaneo automático; actualizar `supabase-js` exige volver a probar el ingreso y la sincronización. La política de seguridad todavía permite scripts incrustados (`'unsafe-inline'`): quitarlos implica mover el JavaScript de las páginas a archivos aparte.
- **GitHub:** confirmar que estén activados, en *Settings → Code security*, el escaneo de secretos y las alertas de Dependabot (no cambian el sitio).
- **Normas CNV:** la R.G. 1179 (25-11-2026, régimen informativo de tenencias) es una consulta pública y no se incorporó; si se aprueba, cargarla siguiendo `ACTUALIZACION_NORMAS.md`. No se revisaron las resoluciones de la UIF que cita Normativa.
- **Revisión de preguntas:** las preguntas del quiz que provienen de la guía de estudio y las 61 de cálculo no fueron validadas por un especialista (ver `DOCUMENTACION/BANCO_DE_PREGUNTAS.md`).
- **Revisión visual manual:** las pruebas de modo claro y de las páginas nuevas se hicieron con capturas y mediciones automáticas, no con una revisión a mano de cada calculadora y de cada título de las Normas.
- **Ideas:** una CAPTCHA en el registro (se activa en Supabase y requiere sumar su dominio a la política de seguridad).
- **Glosario:** solo tiene los términos del art. 2° del Título I (198). Se podrían sumar términos de la guía de estudio y de las leyes, siempre con su fuente. Algunas definiciones conservan errores de espaciado heredados del texto fuente (se corrigieron los dos detectados).
- **Presentaciones PowerPoint:** ya no se usan (se convirtieron a audio); se conservan en `RECURSOS/EXTRAS/`.
