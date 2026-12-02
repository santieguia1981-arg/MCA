# Login y progreso en la nube (Supabase)

Todo el sitio se puede navegar **con o sin sesión**. Quien inicia sesión guarda en su cuenta el historial de intentos del Quiz (con el que se arma la lista de errores a repasar) el avance de estudio de Normativa y los términos del glosario que ya sabe, y los recupera desde cualquier dispositivo.

## Cómo funciona
- Acceso por **enlace mágico** al correo (sin contraseñas). Google y Apple figuran como "Próximamente".
- `js/config.js`: URL y clave pública (`anon`) del proyecto. **Vacío = modo solo local**; el botón "Ingresar" avisa que el acceso aún no está configurado.
- `js/nube.js`: sesión y sincronización. Une el progreso local con el de la nube: del historial del Quiz (`mca.quiz.history.v1`) se suman los intentos de todos los dispositivos, ordenados por `t` y hasta 15 (borrar el historial en un dispositivo no lo borra en la cuenta). También sincroniza el avance de estudio de `NORMATIVA.HTML` (clave `mca.normativa.estudiados.v1`: gana el cambio más reciente) y los términos que ya se saben del glosario (clave `mca.glosario.sabidos.v1`, mismo criterio). Las claves `wrong` y `config` de la lista de `nube.js` están previstas, pero hoy ninguna página las escribe. Todo viaja en la columna `datos` de la tabla `progreso`, sin cambios en la base.
- `js/login.js`: botón de la cuenta y ventana de acceso. **Se carga en las siete páginas con menú** (portada y las seis secciones), junto con `config.js`, la librería y `nube.js`. Sin sesión muestra «Ingresar»; con sesión, el nombre del usuario, y al tocarlo la ventana con el correo y «Cerrar sesión», que fuera de la portada devuelve a la portada. Hasta el 01-12-2026 solo estaba en `index.HTML`.
- `vendor/supabase/supabase.js`: librería oficial `supabase-js` 2.45.4, copiada localmente (la política de seguridad no permite cargar scripts externos).
- `HERRAMIENTAS/supabase_setup.sql`: crea la tabla `progreso` con seguridad por fila (cada usuario solo accede a lo suyo).

## Puesta en marcha (una vez)
1. Crear un proyecto en supabase.com.
2. **SQL Editor** → pegar y ejecutar `HERRAMIENTAS/supabase_setup.sql`.
3. **Project Settings → API**: copiar *Project URL* y la clave *anon public* en `PÁGINA/js/config.js`. **Nunca** poner la clave `service_role`.
4. **Authentication → URL Configuration**: en *Site URL* poner el dominio de Vercel (y `http://localhost:*` en *Redirect URLs* para probar localmente).
5. **Authentication → Providers → Email**: dejar activo el acceso por correo (enlace mágico).
6. Opcional: en **Authentication → SMTP Settings** configurar un correo propio; el envío por defecto de Supabase tiene límite de mensajes por hora.

## Acceso
- Desde el 02-12-2026 **no hay control de acceso**: las seis secciones y la portada se abren sin iniciar sesión (se retiró `js/acceso.js` y el bloqueo de la portada). Sin sesión, el progreso se guarda solo en el navegador (`localStorage`); con sesión se sincroniza con la nube.
- La sesión la maneja `supabase-js` y se usa desde `nube.js` y `login.js`.
- `reset-password.html` sirve para recuperar la contraseña. El alta de usuarios se hace desde la ventana «Ingresá» (botón «Registrate»).

## Seguridad
- La clave `anon` es pública por diseño; la protección real son las políticas de fila de `supabase_setup.sql`. No desactivar RLS.
- La CSP (en cada `<meta>` y en `_headers`) permite conexiones solo a `https://*.supabase.co`. Si se usa un dominio propio de Supabase, hay que sumarlo.
- Se guardan correo y progreso del quiz: conviene publicar una política de privacidad antes de abrir el sitio al público.
