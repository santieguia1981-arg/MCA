/* Normativa: seguimiento del estudio por módulo y resumen de la práctica en el Quiz.
   - Botón "Marcar como estudiado" al final de cada módulo (<details class="n-mod">).
   - Panel de avance con anillo de porcentaje; los chips "Módulo I…VI" y el encabezado de cada módulo
     reflejan cuáles están estudiados.
   - Panel "Siguiente paso": intentos del Quiz, mejor y último resultado, errores por repasar y una sugerencia
     (leída del historial del Quiz). Cada módulo muestra su porcentaje de aciertos en el Quiz.
   - Cada módulo ofrece "Practicar con el Quiz" (QUIZ.HTML?modulo=MODn).
   - Se guarda en este navegador (localStorage) y, con sesión iniciada, se sincroniza con la cuenta:
     las claves están en la lista de js/nube.js, que avisa con el evento "mca:cloud-pulled" al traer los datos. */
(function () {
    'use strict';

    var KEY = 'mca.normativa.estudiados.v1';
    var KEY_QUIZ = 'mca.quiz.history.v1';   // historial del Quiz (lo escribe QUIZ.HTML)
    var UMBRAL = 70;                        // % de aprobación, el mismo del Quiz
    var MIN_PREGUNTAS = 5;                  // preguntas mínimas de un módulo para opinar sobre su nivel
    var RADIO = 42, CIRCUNF = 2 * Math.PI * RADIO; // anillo SVG de 100x100
    var ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI']; // modulo-I … modulo-VI -> MOD1 … MOD6 del Quiz

    var mods = [].slice.call(document.querySelectorAll('details.n-mod'));
    var hero = document.querySelector('.m-hero');
    if (!mods.length || !hero) return;

    function ids() { return mods.map(function (m) { return m.id; }); }
    function leer() {
        try {
            var a = JSON.parse(localStorage.getItem(KEY) || '[]');
            return Array.isArray(a) ? a.filter(function (id) { return ids().indexOf(id) !== -1; }) : [];
        } catch (e) { return []; }
    }
    function guardar(a) {
        try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {}
        // avisa a js/nube.js para subir el cambio a la cuenta (si hay sesión)
        try { if (window.MCA_CLOUD && window.MCA_CLOUD.marcarCambio) window.MCA_CLOUD.marcarCambio(KEY); } catch (e) {}
    }

    // ---- Historial del Quiz (solo lectura) ----
    function leerQuiz() {
        try {
            var a = JSON.parse(localStorage.getItem(KEY_QUIZ) || '[]');
            if (!Array.isArray(a)) return [];
            return a.filter(function (h) { return h && typeof h.pct === 'number'; })
                    .sort(function (x, y) { return (y.t || 0) - (x.t || 0); }); // más nuevo primero
        } catch (e) { return []; }
    }
    function resumenQuiz() {
        var hist = leerQuiz();
        var errores = {}, modulos = {}, examenes = [];
        hist.forEach(function (h) {
            (h.wrongIds || []).forEach(function (id) { errores[id] = 1; }); // igual que el botón «Repasar mis errores»
            if (h.repaso) return;            // los repasos de errores no miden el nivel ni los resultados
            examenes.push(h);
            if (!h.porModulo) return;        // intentos anteriores a esta función: sin detalle por módulo
            Object.keys(h.porModulo).forEach(function (k) {
                if (!/^MOD[1-6]$/.test(k)) return;
                var e = h.porModulo[k] || {};
                var a = modulos[k] || (modulos[k] = { ok: 0, total: 0 });
                a.ok += Number(e.ok) || 0;
                a.total += Number(e.total) || 0;
            });
        });
        return {
            intentos: examenes.length,
            mejor: examenes.reduce(function (m, h) { return Math.max(m, h.pct); }, 0),
            ultimo: examenes.length ? examenes[0].pct : null,
            errores: Object.keys(errores).length,
            modulos: modulos
        };
    }

    var hechos = leer();

    // ---- Panel de avance (arriba, antes de los chips) ----
    var panel = document.createElement('div');
    panel.className = 'n-progress';
    panel.innerHTML =
        '<div class="n-ring" role="progressbar" aria-label="Avance de estudio" aria-valuemin="0" aria-valuemax="100">' +
            '<svg viewBox="0 0 100 100" aria-hidden="true">' +
                '<circle class="bg" cx="50" cy="50" r="' + RADIO + '"></circle>' +
                '<circle class="fg" cx="50" cy="50" r="' + RADIO + '"></circle>' +
            '</svg><b></b>' +
        '</div>' +
        '<div class="n-prog-txt" aria-live="polite">' +
            '<strong>Tu avance de estudio</strong>' +
            '<span class="n-prog-count"></span>' +
            '<span class="n-prog-fin" hidden>¡Completaste los módulos! Ponete a prueba en el <a href="QUIZ.HTML" target="_blank" rel="noopener">Quiz</a>.</span>' +
            '<button type="button" class="n-reset" hidden>Reiniciar avance</button>' +
        '</div>';
    var indice = hero.querySelector('.n-index');
    hero.insertBefore(panel, indice || null);

    // ---- Panel «Siguiente paso» (debajo del anillo) ----
    var siguiente = document.createElement('div');
    siguiente.className = 'n-next';
    siguiente.setAttribute('aria-live', 'polite');
    hero.insertBefore(siguiente, indice || null);

    var ring = panel.querySelector('.n-ring');
    var fg = panel.querySelector('.fg');
    var pctTxt = panel.querySelector('.n-ring b');
    var cuenta = panel.querySelector('.n-prog-count');
    var fin = panel.querySelector('.n-prog-fin');
    var reset = panel.querySelector('.n-reset');
    fg.style.strokeDasharray = CIRCUNF;

    // ---- Insignias en el encabezado y botón al final de cada módulo ----
    mods.forEach(function (m) {
        var chev = m.querySelector('summary .n-chev');
        if (chev) {
            // el resultado del Quiz va debajo del subtítulo del módulo, para no apretar el título en pantallas angostas
            var qb = document.createElement('span');
            qb.className = 'n-qbadge';
            var sum = m.querySelector('summary .n-sum');
            if (sum) sum.appendChild(qb);
            var b = document.createElement('span');
            b.className = 'n-badge';
            b.title = 'Módulo estudiado';
            b.innerHTML = '<i aria-hidden="true">✓</i><span class="n-badge-t">Estudiado</span>';
            chev.parentNode.insertBefore(b, chev);
        }
        var cuerpo = m.querySelector('.n-body');
        if (cuerpo) {
            var barra = document.createElement('div');
            barra.className = 'n-done-bar';
            var num = ROMANOS.indexOf(m.id.replace('modulo-', '')) + 1;
            barra.innerHTML = '<span>¿Ya estudiaste este módulo?</span>' +
                '<span class="n-done-actions">' +
                (num > 0 ? '<a class="n-practice" href="QUIZ.HTML?modulo=MOD' + num + '" target="_blank" rel="noopener">Practicar con el Quiz →</a>' : '') +
                '<button type="button" class="n-done-btn" aria-pressed="false">Marcar como estudiado</button>' +
                '</span>';
            cuerpo.appendChild(barra);
            barra.querySelector('button').addEventListener('click', function () {
                var i = hechos.indexOf(m.id);
                if (i === -1) hechos.push(m.id); else hechos.splice(i, 1);
                guardar(hechos);
                pintar();
            });
        }
    });

    reset.addEventListener('click', function () {
        if (!window.confirm('¿Reiniciar el avance de estudio? Se desmarcarán todos los módulos.')) return;
        hechos = [];
        guardar(hechos);
        pintar();
    });

    // ---- Qué hacer ahora, según lo estudiado y lo practicado ----
    function siguientePaso(r) {
        var pendientes = mods.filter(function (m) { return hechos.indexOf(m.id) === -1; });
        if (!hechos.length) {
            return { texto: 'Empezá por el Módulo I: abrilo, leé el temario y marcalo cuando lo termines.', href: '#modulo-I', etiqueta: 'Ir al Módulo I', nueva: false };
        }
        if (pendientes.length) {
            var rom = pendientes[0].id.replace('modulo-', '');
            return { texto: 'Seguí con el Módulo ' + rom + '.', href: '#' + pendientes[0].id, etiqueta: 'Ir al Módulo ' + rom, nueva: false };
        }
        if (!r.intentos) {
            return { texto: 'Ya estudiaste los seis módulos: ponete a prueba con tu primer Quiz.', href: 'QUIZ.HTML', etiqueta: 'Hacer el Quiz', nueva: true };
        }
        var peor = null;
        Object.keys(r.modulos).forEach(function (k) {
            var e = r.modulos[k];
            if (e.total < MIN_PREGUNTAS) return;
            var p = Math.round(100 * e.ok / e.total);
            if (p < UMBRAL && (!peor || p < peor.p)) peor = { k: k, p: p };
        });
        if (peor) {
            return { texto: 'Reforzá el Módulo ' + ROMANOS[Number(peor.k.slice(3)) - 1] + ': acertaste ' + peor.p + ' % de sus preguntas.', href: 'QUIZ.HTML?modulo=' + peor.k, etiqueta: 'Practicar ese módulo', nueva: true };
        }
        if (r.errores) {
            return { texto: 'Tenés ' + r.errores + (r.errores === 1 ? ' error' : ' errores') + ' por repasar.', href: 'QUIZ.HTML', etiqueta: 'Repasar en el Quiz', nueva: true };
        }
        return { texto: '¡Muy buen nivel! Repetí un Quiz completo de vez en cuando para mantenerlo.', href: 'QUIZ.HTML', etiqueta: 'Hacer un Quiz', nueva: true };
    }

    function pintarQuiz() {
        var r = resumenQuiz();
        var sp = siguientePaso(r);
        var stats = r.intentos
            ? '<div class="n-next-stats">' +
                  '<span><b>' + r.intentos + '</b> ' + (r.intentos === 1 ? 'intento' : 'intentos') + ' del Quiz</span>' +
                  '<span>Mejor <b>' + r.mejor + ' %</b></span>' +
                  '<span>Último <b>' + r.ultimo + ' %</b></span>' +
                  '<span><b>' + r.errores + '</b> ' + (r.errores === 1 ? 'error' : 'errores') + ' por repasar</span>' +
              '</div>'
            : '<div class="n-next-stats"><span>Todavía no hiciste ningún Quiz.</span></div>';
        siguiente.innerHTML = stats +
            '<p class="n-next-step"><strong>Siguiente paso:</strong> ' + sp.texto + ' ' +
            '<a href="' + sp.href + '"' + (sp.nueva ? ' target="_blank" rel="noopener"' : '') + '>' + sp.etiqueta + ' →</a></p>';

        // porcentaje de aciertos en el Quiz, módulo por módulo
        mods.forEach(function (m) {
            var num = ROMANOS.indexOf(m.id.replace('modulo-', '')) + 1;
            var e = r.modulos['MOD' + num];
            var qb = m.querySelector('.n-qbadge');
            if (!qb) return;
            var visible = !!e && e.total >= MIN_PREGUNTAS;
            m.classList.toggle('has-quiz', visible);
            if (!visible) { qb.className = 'n-qbadge'; qb.textContent = ''; return; }
            var p = Math.round(100 * e.ok / e.total);
            qb.className = 'n-qbadge ' + (p >= UMBRAL ? 'q-ok' : 'q-bad');
            qb.title = 'Aciertos en el Quiz: ' + e.ok + ' de ' + e.total + ' preguntas';
            qb.innerHTML = '<span class="n-qb-t">Quiz </span>' + p + ' %';
        });
    }

    function pintar() {
        var total = mods.length, n = hechos.length;
        var pct = Math.round((n / total) * 100);

        fg.style.strokeDashoffset = CIRCUNF * (1 - n / total);
        pctTxt.textContent = pct + '%';
        ring.setAttribute('aria-valuenow', String(pct));
        cuenta.textContent = n + ' de ' + total + ' módulos estudiados';
        fin.hidden = n !== total;
        cuenta.hidden = n === total;
        reset.hidden = n === 0;

        mods.forEach(function (m) {
            var hecho = hechos.indexOf(m.id) !== -1;
            m.classList.toggle('is-done', hecho);
            var btn = m.querySelector('.n-done-btn');
            if (btn) {
                btn.setAttribute('aria-pressed', hecho ? 'true' : 'false');
                btn.textContent = hecho ? '✓ Estudiado (tocá para desmarcar)' : 'Marcar como estudiado';
            }
            var chip = document.querySelector('.n-chip[href="#' + m.id + '"]');
            if (chip) chip.classList.toggle('is-done', hecho);
        });
        pintarQuiz();
    }

    // Cuando js/nube.js trae los datos de la cuenta, se vuelve a leer y a pintar
    document.addEventListener('mca:cloud-pulled', function () { hechos = leer(); pintar(); });

    // Si se marca en otra pestaña (por ejemplo, al terminar un Quiz), esta se actualiza sola
    window.addEventListener('storage', function (e) {
        if (e.key === KEY) { hechos = leer(); pintar(); }
        else if (e.key === KEY_QUIZ) { pintarQuiz(); }
    });

    pintar();
})();
