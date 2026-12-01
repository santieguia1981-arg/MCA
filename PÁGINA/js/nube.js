/* Sesión de usuario y sincronización del progreso del quiz con Supabase.
   - Sin configurar (js/config.js vacío) o sin conexión: todo sigue funcionando en local.
   - Se sincronizan el historial del Quiz (de ahí salen los errores a repasar), el avance de estudio de Normativa y los términos del glosario que ya se saben (no el examen en curso).
     Las claves «wrong» y «config» están previstas, pero hoy ninguna página las escribe. */
(function () {
    'use strict';
    var cfg = window.MCA_CONFIG || {};
    var KEYS = { history: 'mca.quiz.history.v1', wrong: 'mca.quiz.wrong.v1', config: 'mca.quiz.config.v1', estudiados: 'mca.normativa.estudiados.v1', glosario: 'mca.glosario.sabidos.v1' };
    var STAMP = 'mca.quiz.stamp.v1';   // última modificación local
    var SYNCED = 'mca.quiz.synced.v1'; // este navegador ya se sincronizó alguna vez con la nube

    var configurado = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase && window.supabase.createClient);
    var client = null, user = null, listeners = [], timer = null, pulling = false;

    function lsGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
    function lsSetRaw(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function lsDelRaw(k) { try { localStorage.removeItem(k); } catch (e) {} }

    function leerLocal() {
        return {
            history: lsGet(KEYS.history) || [],
            wrong: lsGet(KEYS.wrong) || [],
            config: lsGet(KEYS.config),
            estudiados: lsGet(KEYS.estudiados) || [],
            glosario: lsGet(KEYS.glosario) || [],
            updated: lsGet(STAMP) || 0
        };
    }
    function escribirLocal(d) {
        if (d.history && d.history.length) lsSetRaw(KEYS.history, d.history); else lsDelRaw(KEYS.history);
        if (d.wrong && d.wrong.length) lsSetRaw(KEYS.wrong, d.wrong); else lsDelRaw(KEYS.wrong);
        if (d.config) lsSetRaw(KEYS.config, d.config); else lsDelRaw(KEYS.config);
        if (d.estudiados && d.estudiados.length) lsSetRaw(KEYS.estudiados, d.estudiados); else lsDelRaw(KEYS.estudiados);
        if (d.glosario && d.glosario.length) lsSetRaw(KEYS.glosario, d.glosario); else lsDelRaw(KEYS.glosario);
        lsSetRaw(STAMP, d.updated || Date.now());
    }
    function unirHistorial(a, b) {
        var vistos = {}, out = [];
        (a || []).concat(b || []).forEach(function (h) {
            if (h && h.t && !vistos[h.t]) { vistos[h.t] = 1; out.push(h); }
        });
        out.sort(function (x, y) { return y.t - x.t; });
        return out.slice(0, 15);
    }
    function unirUnicos(a, b) {
        var s = {};
        (a || []).concat(b || []).forEach(function (k) { s[k] = 1; });
        return Object.keys(s);
    }

    function avisar() { listeners.forEach(function (f) { try { f(user); } catch (e) {} }); }

    async function empujar() {
        if (!client || !user) return;
        var l = leerLocal();
        var datos = { history: l.history, wrong: l.wrong, config: l.config, estudiados: l.estudiados, glosario: l.glosario, updated: l.updated || Date.now() };
        var r = await client.from('progreso').upsert({ user_id: user.id, datos: datos, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (r.error) console.warn('MCA: no se pudo guardar el progreso en la nube', r.error.message);
        else lsSetRaw(SYNCED, 1);
    }

    async function traer() {
        if (!client || !user || pulling) return;
        pulling = true;
        try {
            var r = await client.from('progreso').select('datos').eq('user_id', user.id).limit(1);
if (r.error) { console.warn('MCA: no se pudo leer el progreso', r.error.message); return; }
r.data = r.data && r.data[0] ? r.data[0] : null;
            var local = leerLocal();
            if (!r.data) { await empujar(); return; }
            var nube = r.data.datos || {};
            var yaSincronizado = !!lsGet(SYNCED);
            var merged = {
                history: unirHistorial(local.history, nube.history),
                // primer ingreso en este navegador: se unen los errores; después gana lo más reciente
                wrong: !yaSincronizado ? unirUnicos(local.wrong, nube.wrong)
                    : ((nube.updated || 0) > (local.updated || 0) ? (nube.wrong || []) : local.wrong),
                config: (nube.updated || 0) > (local.updated || 0) ? (nube.config || local.config) : (local.config || nube.config),
                // avance de estudio: como los errores; si la nube todavía no lo tiene, se conserva el local
                estudiados: nube.estudiados === undefined ? local.estudiados
                    : !yaSincronizado ? unirUnicos(local.estudiados, nube.estudiados)
                    : ((nube.updated || 0) > (local.updated || 0) ? nube.estudiados : local.estudiados),
                // términos del glosario que ya se saben: mismo criterio que el avance de estudio
                glosario: nube.glosario === undefined ? local.glosario
                    : !yaSincronizado ? unirUnicos(local.glosario, nube.glosario)
                    : ((nube.updated || 0) > (local.updated || 0) ? nube.glosario : local.glosario),
                updated: Math.max(local.updated || 0, nube.updated || 0, Date.now())
            };
            escribirLocal(merged);
            lsSetRaw(SYNCED, 1);
            await empujar();
            document.dispatchEvent(new CustomEvent('mca:cloud-pulled'));
        } finally { pulling = false; }
    }

    var API = {
        configurado: configurado,
        usuario: function () { return user; },
        onChange: function (f) { listeners.push(f); },
        // El quiz avisa cada vez que cambia algo sincronizable
        marcarCambio: function (key) {
            var esSync = false;
            for (var n in KEYS) if (KEYS[n] === key) esSync = true;
            if (!esSync) return;
            lsSetRaw(STAMP, Date.now());
            if (!user) return;
            clearTimeout(timer);
            timer = setTimeout(empujar, 1500);
        },
        ingresarConPassword: async function (email, password) {
            if (!configurado) return { error: { message: 'no-configurado' } };
            return client.auth.signInWithPassword({ email: email, password: password });
        },
        registrarConPassword: async function (email, password) {
            if (!configurado) return { error: { message: 'no-configurado' } };
            return client.auth.signUp({ email: email, password: password });
        },
       recuperarPassword: async function (email) {
    if (!configurado) throw new Error('no-configurado');
    const r = await client.auth.resetPasswordForEmail(email, {
        redirectTo: location.origin + '/reset-password.html'
    });
    if (r.error) throw r.error;
    return r;
},
actualizarPassword: async function (nueva) {
    if (!configurado) throw new Error('no-configurado');
    const r = await client.auth.updateUser({ password: nueva });
    if (r.error) throw r.error;
    return r;
}, 
       getSession: async function () {
            if (!configurado) return { data: { session: null } };
            return client.auth.getSession();
        }, enviarEnlace: async function (email) {
            if (!configurado) return { error: { message: 'no-configurado' } };
            return client.auth.signInWithOtp({
                email: email,
                options: { emailRedirectTo: location.origin + location.pathname }
            });
        },
        salir: async function () {
            if (client) await client.auth.signOut();
            user = null; avisar();
        }
    };
    window.MCA_CLOUD = API;

    if (!configurado) return;
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    client.auth.onAuthStateChange(function (evento, session) {
        user = session && session.user ? session.user : null;
        avisar();
        if (user && (evento === 'SIGNED_IN' || evento === 'INITIAL_SESSION')) traer();
    });
})();
