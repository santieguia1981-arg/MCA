/* Control de acceso: las secciones del sitio (Normas CNV T.O., Normativa, Extras, Cálculos y Quiz)
   requieren sesión iniciada. Sin sesión, se vuelve a la portada y se abre el ingreso.

   Se carga SINCRÓNICO en el <head> (después de js/config.js), antes de que se dibuje la página,
   para que quien no tenga sesión no llegue a ver el contenido.

   LÍMITE: es un control del lado del navegador. Frena el acceso normal, pero no es seguridad real:
   los archivos de un sitio estático son públicos. Para proteger contenido de verdad habría que
   servirlo solo a usuarios autenticados (por ejemplo, desde Supabase). Ver DOCUMENTACION/SUPABASE.md. */
(function () {
    'use strict';

    var cfg = window.MCA_CONFIG || {};
    // Sin Supabase configurado nadie podría iniciar sesión: no se bloquea (modo solo local).
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) return;
    // Abriendo los archivos directamente (file://) tampoco se bloquea: es uso local de revisión.
    if (location.protocol === 'file:') return;

    var raiz = document.documentElement;
    raiz.style.visibility = 'hidden'; // no mostrar nada hasta confirmar la sesión

    function haySesion() {
        try {
            // supabase-js guarda la sesión en localStorage como "sb-<id-del-proyecto>-auth-token"
            var id = new URL(cfg.SUPABASE_URL).hostname.split('.')[0];
            var crudo = localStorage.getItem('sb-' + id + '-auth-token');
            if (!crudo) return false;
            var s = JSON.parse(crudo);
            s = (s && s.currentSession) || s; // formato antiguo de supabase-js
            return !!(s && s.access_token && s.user);
        } catch (e) { return false; }
    }

    if (haySesion()) {
        raiz.style.visibility = '';
    } else {
        // replace: el botón "Atrás" no devuelve a la página bloqueada
        location.replace('index.HTML?acceso=1');
    }
})();
