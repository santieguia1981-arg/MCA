# Seguridad

El sitio es estático y no tiene servidor propio. Las **cuentas de usuario y el progreso en la nube** los resuelve **Supabase** (ver [`SUPABASE.md`](SUPABASE.md)): ahí están el hasheo de contraseñas, los límites de intentos de ingreso y la **seguridad por fila (RLS)** de la tabla `progreso`, de modo que cada usuario solo accede a lo suyo. En el código del sitio solo hay una clave pública (`anon`), **nunca** la `service_role`. Las secciones piden sesión (`js/acceso.js`), pero es un control del navegador y no una protección real del contenido (ver «Limitaciones»). Mientras `PÁGINA/js/config.js` esté vacío, el sitio funciona sin usuarios ni conexiones.

## Medidas aplicadas (en las siete páginas)

| Medida | Dónde | Detalle |
|---|---|---|
| Política de seguridad de contenido (CSP) | `<meta http-equiv="Content-Security-Policy">` en cada `.HTML` | Solo recursos propios (`'self'`, `file:` para abrirlo con doble clic), conexiones solo a sí mismo (`connect-src 'self'`) y, en las páginas que usan la cuenta, a `https://*.supabase.co`, sin objetos incrustados, `base-uri` y `form-action` restringidos. Permite scripts y estilos inline (`'unsafe-inline'`) porque `index.HTML` y `QUIZ.HTML` tienen mucho código dentro del HTML |
| Política de referrer | `<meta name="referrer">` | `strict-origin-when-cross-origin` |
| Forzar HTTPS | Script en el `<head>` | Si se entra por `http://` a un dominio real, redirige a `https://`. No actúa en localhost ni en `file://` |
| Enlaces externos | Todos los `target="_blank"` | `rel="noopener noreferrer"` |
| Hash de la URL validado | `NORMATIVA.HTML` | Solo acepta identificadores simples; no usa el hash como selector |
| Texto escapado | `js/normativa-view.js` | El buscador y el árbol escapan el texto antes de insertarlo |
| Sin dependencias externas | Todo el sitio | Tipografía, íconos y estilos son locales (`fonts/`, `vendor/fontawesome/`, `css/`) |
| Datos del alumno | `QUIZ.HTML`, `NORMATIVA.HTML` | `localStorage` del propio navegador (examen en curso, historial, errores, avance de estudio). Se reconstruye desde el banco de preguntas y se valida al leer. Quien inicia sesión sincroniza historial, errores, última configuración y avance de estudio con su fila de `progreso` (tope de 200 KB); el examen en curso no sale del equipo |
| Contenido de la cuenta en pantalla | `js/login.js` | El correo del usuario se inserta con `textContent`, nunca como HTML |
| Requisitos de contraseña | `js/login.js`, `reset-password.html`, Supabase | 8 caracteres, con mayúsculas, minúsculas y números; se validan en el navegador y de nuevo en Supabase |

## Cabeceras de servidor

Las `<meta>` **no pueden** fijar HSTS, `X-Frame-Options` ni `frame-ancestors`: eso se configura en el servidor. El sitio está publicado en **Vercel**, donde `PÁGINA/vercel.json` ya las aplica; se comprobó en producción el 01-12-2026 que llegan en la portada y en las demás páginas. Lo que sigue sirve como referencia si algún día se cambia de hosting.

- **Vercel (hosting elegido):** `PÁGINA/vercel.json` ya tiene las cabeceras (HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` y la CSP completa con `frame-ancestors 'none'`, conexión permitida a `https://*.supabase.co` y medios (audio/video) permitidos desde `https://res.cloudinary.com`) y una caché larga solo para `fonts/` y `vendor/`. Vercel redirige `http` a `https` por sí mismo y entrega el certificado automáticamente. Hay que configurar el proyecto con **Root Directory = `PÁGINA`**, sin framework ni comando de build. Si se cambia una cabecera, hay que mantener `vercel.json` y `_headers` iguales.
- `PÁGINA/_headers` tiene la misma configuración para **Netlify / Cloudflare Pages**; Vercel no lo usa (se deja por si se cambia de hosting).
- Para **Apache / hosting compartido** (cPanel, Hostinger…), usar un `.htaccess` en la raíz del sitio (requiere `mod_headers`):

```apache
<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "DENY"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()"
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src 'self' https://res.cloudinary.com; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
</IfModule>
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

- Para **Nginx**, las mismas cabeceras con `add_header … always;` dentro del bloque `server { … }`.
- **GitHub Pages** no permite cabeceras propias: quedarían solo las de las `<meta>`.

Al publicar en otro hosting:
0. Comprobar después del primer despliegue que las cabeceras llegan (securityheaders.com o `curl -I https://TU-DOMINIO`). En Vercel ya se hizo.
1. Activar HTTPS en el hosting (casi todos ofrecen certificado gratuito); sin eso HSTS y la redirección no sirven.
2. Probar primero **sin** `Strict-Transport-Security`: una vez que un navegador lo recibe, queda obligado a usar HTTPS durante un año.
3. Después de publicar, revisar las cabeceras en securityheaders.com.

## Revisión del 01-12-2026 (base de datos y código)

- **Tabla `perfiles` cerrada.** La página vieja `registro.html` guardaba nombre y correo en una tabla `perfiles` que cualquier visitante podía leer con la clave pública (había 6 filas). Se ejecutó en Supabase `alter table public.perfiles enable row level security; revoke all on public.perfiles from anon;` y se comprobó desde afuera que leer y escribir devuelven 401. La página se retiró del sitio. La tabla ya no la usa nada: se puede exportar y borrar.
- **Verificación:** un visitante sin sesión ve 0 filas de `progreso` y no puede listar las tablas. El historial de Git no tiene archivos sensibles ni claves `service_role`; la única clave del sitio es de rol `anon` (pública por diseño).
- **`js/login.js`:** el correo del usuario se muestra con `textContent`, no como HTML.
- **`supabase_setup.sql`:** nueva restricción `progreso_datos_tamano` (máximo 200 KB por usuario). Hay que ejecutarla una vez en el *SQL Editor* de Supabase.
- **Para repetir la revisión:** probar con la clave pública y sin sesión (`curl` con los encabezados `apikey` y `Authorization: Bearer <clave anon>`) que ninguna tabla devuelva datos, y pedir solo el conteo (`Prefer: count=exact`, `limit=0`) para no leer datos de personas.
- **Sin resolver:** la CSP sigue permitiendo scripts incrustados y `supabase-js` (2.45.4) no se actualizó; ambos requieren pruebas amplias.

## Limitaciones

- La CSP permite scripts inline. Se puede quitar moviendo el JavaScript de `index.HTML` y `QUIZ.HTML` a archivos `.js` aparte, pero es un cambio grande.
- La política se probó abriendo las páginas con doble clic en Edge sin interfaz (sin bloqueos). No se probó en un hosting real.
- Font Awesome 6.4.0 es la única dependencia de terceros (incluida en `vendor/`); no hay gestor de paquetes que la escanee. Conviene revisar si hay una versión más nueva.
