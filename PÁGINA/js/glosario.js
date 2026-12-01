/* Glosario: términos y siglas que la CNV define en sus Normas (data/glosario.js, generado por
   HERRAMIENTAS/generar_glosario.py desde el art. 2° del Título I).
   - Búsqueda sin tildes, filtros (todos / para repasar / sabidos), índice por letras y barra de progreso.
   - «Repasar con tarjetas»: se muestra el término, se destapa la definición y se marca «Lo sé» o «Repasar de nuevo».
   - Los términos que ya se saben se guardan en este navegador (localStorage) y, con sesión iniciada, en la cuenta:
     la clave está en la lista de js/nube.js, que avisa con el evento «mca:cloud-pulled» al traer los datos. */
(function () {
    'use strict';

    var G = window.GLOSARIO || [];
    var META = window.GLOSARIO_META || {};
    var KEY = 'mca.glosario.sabidos.v1';
    var LARGO = 380; // desde este largo (en caracteres) la definición se muestra recortada con «Ver más»

    var elLista = document.getElementById('glos-lista');
    if (!elLista) return;
    if (!G.length) {
        elLista.innerHTML = '<p class="g-vacio">No se pudo cargar el glosario. Recargá la página (Ctrl+F5).</p>';
        return;
    }
    var elBuscar = document.getElementById('glos-buscar');
    var elConteo = document.getElementById('glos-conteo');
    var elFiltros = document.querySelector('.g-filtros');
    var elLetras = document.querySelector('.g-letras');
    var elAvance = document.getElementById('glos-avance');
    var elRepaso = document.getElementById('glos-repaso');
    var elZona = document.getElementById('glos-zona');
    var btnRepasar = document.getElementById('glos-repasar');

    // ---------- utilidades ----------
    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }
    function fold(s) {
        return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    }
    function parrafos(d) {
        return String(d).split('\n').map(function (p) { return p.trim() ? '<p>' + esc(p) + '</p>' : ''; }).join('');
    }
    function mezclar(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }
    var porId = {};
    G.forEach(function (g) {
        porId[g.id] = g;
        g._hay = fold([g.t].concat(g.a || [], [g.d]).join(' ')); // texto donde se busca
        g._nombres = [fold(g.t)].concat((g.a || []).map(fold));   // el término y sus alias, para ordenar por relevancia
    });
    // 0 = es el término (o un alias); 1 = empieza igual; 2 = lo contiene; 3 = solo aparece en la definición
    function puntaje(g, f) {
        var n = g._nombres, i;
        for (i = 0; i < n.length; i++) if (n[i] === f) return 0;
        for (i = 0; i < n.length; i++) if (n[i].indexOf(f) === 0) return 1;
        for (i = 0; i < n.length; i++) if (n[i].indexOf(f) !== -1) return 2;
        return 3;
    }

    // ---------- lo que ya se sabe (se sincroniza con la cuenta) ----------
    var sabidos = {};
    function leer() {
        var m = {};
        try {
            var a = JSON.parse(localStorage.getItem(KEY) || '[]');
            if (Array.isArray(a)) a.forEach(function (id) { if (porId[id]) m[id] = true; });
        } catch (e) {}
        sabidos = m;
    }
    function guardar() {
        try { localStorage.setItem(KEY, JSON.stringify(Object.keys(sabidos))); } catch (e) {}
        // avisa a js/nube.js para subir el cambio a la cuenta (si hay sesión)
        try { if (window.MCA_CLOUD && window.MCA_CLOUD.marcarCambio) window.MCA_CLOUD.marcarCambio(KEY); } catch (e) {}
    }
    function cantSabidos() { return Object.keys(sabidos).length; }
    leer();

    // ---------- cabecera ----------
    var stats = document.getElementById('glos-stats');
    if (stats) {
        stats.textContent = (META.total || G.length) + ' términos definidos' +
            (META.fuente ? ' · ' + META.fuente : '') + (META.vigente ? ' · texto vigente al ' + META.vigente : '');
    }
    var linkFuente = document.getElementById('glos-fuente-link');
    if (linkFuente && /^\d+(\.\d+)*$/.test(META.ruta || '')) {
        linkFuente.setAttribute('href', 'NORMAS%20CNV%20T.O..HTML#p=' + META.ruta); // abre el artículo en las Normas
    }

    // ---------- lista ----------
    var filtro = 'todos';   // todos | repasar | sabidos
    var q = '';

    function visibles() {
        var palabras = fold(q).split(/\s+/).filter(Boolean);
        return G.filter(function (g) {
            var sabe = !!sabidos[g.id];
            if (filtro === 'sabidos' && !sabe) return false;
            if (filtro === 'repasar' && sabe) return false;
            for (var i = 0; i < palabras.length; i++) if (g._hay.indexOf(palabras[i]) === -1) return false;
            return true;
        });
    }
    function tarjeta(g) {
        var sabe = !!sabidos[g.id];
        var largo = g.d.length > LARGO;
        return '<article class="g-term' + (sabe ? ' is-known' : '') + '" id="t-' + esc(g.id) + '" data-id="' + esc(g.id) + '">' +
            '<div class="g-term-head"><h3>' + esc(g.t) + '</h3>' +
                (g.a && g.a.length ? '<span class="g-alias">también: ' + esc(g.a.join(', ')) + '</span>' : '') +
                '<button type="button" class="g-know" aria-pressed="' + (sabe ? 'true' : 'false') + '">' + (sabe ? '✓ Lo sé' : 'Marcar como sabido') + '</button></div>' +
            '<div class="g-def' + (largo ? ' g-def--corto' : '') + '">' + parrafos(g.d) + '</div>' +
            (largo ? '<button type="button" class="g-mas" aria-expanded="false">Ver más</button>' : '') +
            '</article>';
    }
    function pintarFiltros(visiblesLetras) {
        var n = G.length, s = cantSabidos();
        var defs = [['todos', 'Todos', n], ['repasar', 'Para repasar', n - s], ['sabidos', 'Sabidos', s]];
        elFiltros.innerHTML = defs.map(function (d) {
            return '<button type="button" class="g-pill" data-filtro="' + d[0] + '" aria-pressed="' + (filtro === d[0] ? 'true' : 'false') + '">' +
                d[1] + ' (' + d[2] + ')</button>';
        }).join('');
        var letras = [], vistas = {};
        G.forEach(function (g) { if (!vistas[g.l]) { vistas[g.l] = 1; letras.push(g.l); } });
        elLetras.innerHTML = letras.map(function (l) {
            return '<a class="g-letra-link' + (visiblesLetras[l] ? '' : ' off') + '" href="#letra-' + l + '">' + (l === '#' ? '0-9' : l) + '</a>';
        }).join('');
    }
    function pintarAvance() {
        var n = G.length, s = cantSabidos(), p = Math.round(100 * s / n);
        elAvance.innerHTML =
            '<div class="g-avance-txt"><strong>Tu avance en el glosario</strong>' +
            '<span>' + (s ? 'Sabés ' + s + ' de ' + n + ' términos (' + p + ' %).' : 'Todavía no marcaste ningún término como sabido.') + '</span>' +
            '<div class="g-barra" role="progressbar" aria-label="Avance en el glosario" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i></div></div>' +
            (s ? '<button type="button" class="g-reset">Reiniciar avance</button>' : '');
        elAvance.hidden = false;
    }
    function render() {
        var lista = visibles();
        var f = fold(q).trim().replace(/\s+/g, ' ');
        var html = '', letra = '', usadas = {};
        if (f) {
            // buscando: lista plana, de lo más a lo menos relevante (a igual relevancia, por orden alfabético)
            lista = lista.map(function (g, i) { return { g: g, s: puntaje(g, f), i: i }; })
                .sort(function (a, b) { return a.s - b.s || a.i - b.i; })
                .map(function (x) { return x.g; });
            lista.forEach(function (g) { html += tarjeta(g); });
        } else {
            lista.forEach(function (g) {
                if (g.l !== letra) {
                    letra = g.l; usadas[letra] = true;
                    html += '<h2 class="g-letra" id="letra-' + letra + '">' + (letra === '#' ? '0-9' : letra) + '</h2>';
                }
                html += tarjeta(g);
            });
        }
        elLista.innerHTML = html || '<p class="g-vacio">' + (q.trim()
            ? 'Sin resultados para «' + esc(q.trim()) + '». Probá con otra palabra o cambiá el filtro.'
            : (filtro === 'sabidos' ? 'Todavía no marcaste ningún término como sabido.' : '¡No te queda ningún término por repasar!')) + '</p>';
        elConteo.textContent = 'Mostrando ' + lista.length + ' de ' + G.length + ' términos.';
        pintarFiltros(usadas);
        pintarAvance();
    }

    elBuscar.addEventListener('input', function () {
        clearTimeout(elBuscar._t);
        elBuscar._t = setTimeout(function () { q = elBuscar.value; render(); }, 150);
    });
    elFiltros.addEventListener('click', function (e) {
        var b = e.target.closest('.g-pill');
        if (!b) return;
        filtro = b.getAttribute('data-filtro');
        render();
    });
    elLista.addEventListener('click', function (e) {
        var mas = e.target.closest('.g-mas');
        if (mas) {
            var def = mas.previousElementSibling, abierto = def.classList.toggle('g-def--corto');
            mas.setAttribute('aria-expanded', abierto ? 'false' : 'true');
            mas.textContent = abierto ? 'Ver más' : 'Ver menos';
            return;
        }
        var b = e.target.closest('.g-know');
        if (!b) return;
        var art = b.closest('.g-term'), id = art.getAttribute('data-id');
        if (sabidos[id]) delete sabidos[id]; else sabidos[id] = true;
        guardar();
        if (filtro === 'todos') {           // la tarjeta sigue a la vista: solo se actualiza ella y los contadores
            var sabe = !!sabidos[id];
            art.classList.toggle('is-known', sabe);
            b.setAttribute('aria-pressed', sabe ? 'true' : 'false');
            b.textContent = sabe ? '✓ Lo sé' : 'Marcar como sabido';
            pintarFiltros(letrasActuales());
            pintarAvance();
        } else {
            render();                       // en «Para repasar» / «Sabidos» la tarjeta cambia de lista
        }
    });
    function letrasActuales() {
        var m = {};
        elLista.querySelectorAll('.g-letra').forEach(function (h) { m[h.id.replace('letra-', '')] = true; });
        return m;
    }
    elAvance.addEventListener('click', function (e) {
        if (!e.target.closest('.g-reset')) return;
        if (!window.confirm('¿Reiniciar el avance del glosario? Se desmarcarán todos los términos.')) return;
        sabidos = {};
        guardar();
        render();
        if (!elRepaso.hidden) salirRepaso();
    });

    // ---------- repaso con tarjetas ----------
    var mazo = [], total = 0, revelada = false;

    function pintarRepaso() {
        var cuerpo = '';
        if (!mazo.length) {
            var faltan = G.length - cantSabidos();
            cuerpo = '<div class="g-fin"><h3>' + (total ? '¡Terminaste el mazo!' : '¡Ya sabés todos los términos!') + '</h3>' +
                '<p>Sabés ' + cantSabidos() + ' de ' + G.length + ' términos' + (faltan ? ' y te quedan ' + faltan + ' por repasar.' : '.') + '</p>' +
                '<div class="g-repaso-acc">' +
                    (faltan ? '<button type="button" class="g-btn g-btn--acc" data-acc="otra">Repasar los que faltan</button>' : '<button type="button" class="g-btn" data-acc="todos">Repasar todos igual</button>') +
                    '<button type="button" class="g-btn" data-acc="salir">Volver al glosario</button></div></div>';
        } else {
            var g = mazo[0];
            cuerpo =
                '<div class="g-repaso-top"><span>Quedan ' + mazo.length + ' de ' + total + ' tarjetas</span>' +
                    '<button type="button" class="g-reset" data-acc="salir">Salir del repaso</button></div>' +
                '<div class="g-tarjeta" role="button" tabindex="0" data-acc="voltear" aria-label="' + (revelada ? 'Definición de ' + esc(g.t) : 'Tarjeta: ' + esc(g.t) + '. Tocá para ver la definición') + '">' +
                    '<h3>' + esc(g.t) + '</h3>' +
                    (g.a && g.a.length ? '<span class="g-alias">también: ' + esc(g.a.join(', ')) + '</span>' : '') +
                    (revelada ? '<div class="g-def">' + parrafos(g.d) + '</div>' : '<span class="g-pista">Tocá la tarjeta para ver la definición</span>') +
                '</div>' +
                '<div class="g-repaso-acc">' + (revelada
                    ? '<button type="button" class="g-btn" data-acc="de-nuevo">Repasar de nuevo</button><button type="button" class="g-btn g-btn--acc" data-acc="se">✓ Lo sé</button>'
                    : '<button type="button" class="g-btn g-btn--acc" data-acc="voltear">Mostrar definición</button>') + '</div>';
        }
        elRepaso.innerHTML = cuerpo;
        pintarAvance();
        var foco = elRepaso.querySelector('.g-tarjeta, [data-acc]');
        if (foco) foco.focus({ preventScroll: true });
    }
    function iniciarRepaso(todos) {
        var base = G.filter(function (g) { return todos || !sabidos[g.id]; });
        mazo = mezclar(base);
        total = mazo.length;
        revelada = false;
        elZona.hidden = true;
        elRepaso.hidden = false;
        pintarRepaso();
        window.scrollTo({ top: Math.max(0, elRepaso.getBoundingClientRect().top + window.scrollY - 110), behavior: 'smooth' });
    }
    function salirRepaso() {
        elRepaso.hidden = true;
        elZona.hidden = false;
        render();
    }
    btnRepasar.addEventListener('click', function () { iniciarRepaso(false); });
    elRepaso.addEventListener('click', function (e) {
        var a = e.target.closest('[data-acc]');
        if (!a) return;
        var acc = a.getAttribute('data-acc');
        if (acc === 'voltear') { revelada = !revelada; pintarRepaso(); }
        else if (acc === 'se') { sabidos[mazo[0].id] = true; guardar(); mazo.shift(); revelada = false; pintarRepaso(); }
        else if (acc === 'de-nuevo') { mazo.push(mazo.shift()); revelada = false; pintarRepaso(); }
        else if (acc === 'otra') { iniciarRepaso(false); }
        else if (acc === 'todos') { iniciarRepaso(true); }
        else if (acc === 'salir') { salirRepaso(); }
    });
    elRepaso.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('g-tarjeta')) {
            e.preventDefault();
            revelada = !revelada;
            pintarRepaso();
        }
    });

    // ---------- enlace directo a un término (GLOSARIO.HTML#t-acr) ----------
    function irAlHash() {
        var m = /^#t-([a-z0-9-]{1,80})$/.exec(location.hash);
        if (!m || !porId[m[1]]) return;
        if (!elRepaso.hidden) salirRepaso();
        var el = document.getElementById('t-' + m[1]);
        if (!el) { filtro = 'todos'; q = ''; elBuscar.value = ''; render(); el = document.getElementById('t-' + m[1]); }
        if (!el) return;
        setTimeout(function () {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('g-flash');
            setTimeout(function () { el.classList.remove('g-flash'); }, 1800);
        }, 60);
    }
    window.addEventListener('hashchange', irAlHash);

    // ---------- sincronización ----------
    document.addEventListener('mca:cloud-pulled', function () {   // llegaron datos de la cuenta
        leer();
        if (elRepaso.hidden) render(); else pintarRepaso();
    });
    window.addEventListener('storage', function (e) {            // se marcó algo en otra pestaña
        if (e.key !== KEY) return;
        leer();
        if (elRepaso.hidden) render(); else pintarAvance();
    });

    render();
    irAlHash();
})();
