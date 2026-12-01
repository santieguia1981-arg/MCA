/* Normativa: seguimiento del estudio por módulo.
   - Botón "Marcar como estudiado" al final de cada módulo (<details class="n-mod">).
   - Panel de avance con anillo de porcentaje; los chips "Módulo I…VI" y el encabezado de cada módulo
     reflejan cuáles están estudiados.
   - Se guarda en este navegador (localStorage). No se sincroniza con la cuenta. */
(function () {
    'use strict';

    var KEY = 'mca.normativa.estudiados.v1';
    var RADIO = 42, CIRCUNF = 2 * Math.PI * RADIO; // anillo SVG de 100x100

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
    function guardar(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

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
            '<span class="n-prog-fin" hidden>¡Completaste los módulos! Ponete a prueba en el <a href="QUIZ.HTML">Quiz</a>.</span>' +
            '<button type="button" class="n-reset" hidden>Reiniciar avance</button>' +
        '</div>';
    var indice = hero.querySelector('.n-index');
    hero.insertBefore(panel, indice || null);

    var ring = panel.querySelector('.n-ring');
    var fg = panel.querySelector('.fg');
    var pctTxt = panel.querySelector('.n-ring b');
    var cuenta = panel.querySelector('.n-prog-count');
    var fin = panel.querySelector('.n-prog-fin');
    var reset = panel.querySelector('.n-reset');
    fg.style.strokeDasharray = CIRCUNF;

    // ---- Insignia en el encabezado y botón al final de cada módulo ----
    mods.forEach(function (m) {
        var chev = m.querySelector('summary .n-chev');
        if (chev) {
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
            barra.innerHTML = '<span>¿Ya estudiaste este módulo?</span>' +
                '<button type="button" class="n-done-btn" aria-pressed="false">Marcar como estudiado</button>';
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
    }

    // Si se marca en otra pestaña, esta se actualiza sola
    window.addEventListener('storage', function (e) {
        if (e.key === KEY) { hechos = leer(); pintar(); }
    });

    pintar();
})();
