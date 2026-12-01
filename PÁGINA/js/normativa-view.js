/* Desplegable de la normativa completa: Título > Capítulo > Sección > Artículo (+ Anexos).
   Los nodos se construyen al abrirlos (carga diferida) para que la página siga ágil con ~2.150 artículos. */
(function () {
    'use strict';
    var D = window.NORMATIVA || [];
    var META = window.NORMATIVA_META || {};
    var root = document.getElementById('norm-tree');
    if (!root) return;
    // si los datos no llegaron (descarga cortada o bloqueada), avisar en lugar de dejar la lista vacía
    if (!D.length) {
        root.innerHTML = '<p class="norm-loading">No se pudieron cargar las Normas. Recargá la página (Ctrl+F5).</p>';
        return;
    }

    var LABEL = { title: 'TÍTULO', chapter: 'CAPÍTULO', section: 'SECCIÓN', anexo: 'ANEXO' };

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }
    function fold(s) {
        return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    }
    function nodeAt(path) {
        var idx = path.split('.').map(Number);
        var n = D[idx[0]];
        for (var i = 1; i < idx.length; i++) n = n.children[idx[i]];
        return n;
    }
    function artCount(n) {
        if (n._ac !== undefined) return n._ac;
        var c = n.kind === 'article' ? 1 : 0;
        (n.children || []).forEach(function (k) { c += artCount(k); });
        n._ac = c;
        return c;
    }
    function artLabel(n) {
        var suffix = String(n.num).replace(/^\d+\s*/, '');
        return 'Art. ' + n.n + '°' + (suffix ? ' ' + suffix : '');
    }
    function paragraphs(text) {
        if (!text) return '';
        return text.split('\n').map(function (p) { return p.trim() ? '<p>' + esc(p) + '</p>' : ''; }).join('');
    }

    function make(n, path) {
        var d = document.createElement('details');
        d.className = 'norm norm-' + n.kind;
        d.setAttribute('data-p', path);
        var s = document.createElement('summary');
        var tag, badge = '';
        if (n.kind === 'article') {
            tag = artLabel(n);
        } else {
            tag = LABEL[n.kind] + ' ' + n.num;
            var c = artCount(n);
            if (c) badge = '<span class="n-badge">' + c + (c === 1 ? ' artículo' : ' artículos') + '</span>';
        }
        s.innerHTML = '<span class="n-tag">' + esc(tag) + '</span>' +
            '<span class="n-name">' + esc(n.name || '') + '</span>' + badge +
            '<span class="n-chev" aria-hidden="true">▾</span>';
        d.appendChild(s);
        var body = document.createElement('div');
        body.className = 'n-body';
        d.appendChild(body);
        return d;
    }

    function fill(d) {
        if (d._filled) return;
        d._filled = true;
        var n = nodeAt(d.getAttribute('data-p'));
        var body = d.querySelector(':scope > .n-body');
        var html = n.text ? '<div class="n-text">' + paragraphs(n.text) + '</div>' : '';
        (n.nota || []).forEach(function (t) { html += '<p class="n-fuente">' + esc(t) + '</p>'; });
        if (n.fuente && n.fuente.length) {
            var VIG = META.vigencias || {};
            html += '<p class="n-fuente">Fuente: ' + esc(n.fuente.map(function (id) {
                var lbl = id.replace(/^RGCRGN(\d+)-(\d\d)$/, function (m, a, b) { return 'RG ' + a + '/20' + b; });
                return VIG[id] ? lbl + ' (' + VIG[id] + ')' : lbl;
            }).join(', ')) + '</p>';
        }
        body.innerHTML = html;
        (n.children || []).forEach(function (k, i) {
            body.appendChild(make(k, d.getAttribute('data-p') + '.' + i));
        });
    }

    // ---- árbol raíz ----
    var frag = document.createDocumentFragment();
    D.forEach(function (t, i) { frag.appendChild(make(t, String(i))); });
    root.textContent = ''; // quita el aviso «Cargando…»
    root.appendChild(frag);

    // carga diferida al abrir (el evento toggle no burbujea: se escucha en captura)
    root.addEventListener('toggle', function (e) {
        var d = e.target;
        if (d.tagName === 'DETAILS' && d.open) fill(d);
    }, true);

    // ---- estadísticas / cabecera ----
    var st = { title: 0, chapter: 0, section: 0, article: 0, anexo: 0 };
    (function walk(list) {
        list.forEach(function (n) { st[n.kind]++; walk(n.children || []); });
    })(D);
    var stats = document.getElementById('norm-stats');
    if (stats) {
        stats.textContent = st.title + ' Títulos · ' + st.chapter + ' Capítulos · ' + st.section +
            ' Secciones · ' + st.article + ' Artículos · ' + st.anexo + ' Anexos';
    }
    var dateEl = document.getElementById('norm-date');
    if (dateEl) dateEl.textContent = META.fecha || '';
    var updEl = document.getElementById('norm-upd');
    if (updEl) updEl.textContent = META.actualizacion || '';

    // ---- abrir una ruta completa (para resultados de búsqueda) ----
    function openPath(path) {
        var parts = path.split('.');
        var container = root;
        for (var i = 0; i < parts.length; i++) {
            var p = parts.slice(0, i + 1).join('.');
            var el = container.querySelector(':scope > details[data-p="' + p + '"]');
            if (!el) return null;
            el.open = true;
            fill(el);
            container = el.querySelector(':scope > .n-body');
        }
        return container.parentElement;
    }

    // abrir un nodo, llevar la vista hasta él y resaltarlo un instante (buscador y novedades)
    function goTo(path) {
        var el = openPath(path);
        if (el) setTimeout(function () {
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
            el.classList.add('norm-flash');
            setTimeout(function () { el.classList.remove('norm-flash'); }, 1800);
        }, 60);
    }

    // ---- botones ----
    var collapse = document.getElementById('norm-collapse');
    if (collapse) collapse.addEventListener('click', function () {
        root.querySelectorAll('details[open]').forEach(function (d) { d.open = false; });
        window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' });
    });
    function openLevel(depth) {
        // depth 1 = Títulos; depth 2 = Títulos y Capítulos
        root.querySelectorAll(':scope > details').forEach(function (t) {
            t.open = true; fill(t);
            if (depth > 1) t.querySelectorAll(':scope > .n-body > details').forEach(function (c) { c.open = true; fill(c); });
        });
    }
    var openChapters = document.getElementById('norm-open-chapters');
    if (openChapters) openChapters.addEventListener('click', function () { openLevel(2); });
    openLevel(1); // primera visualización: todos los Títulos abiertos

    // ---- buscador (texto de artículos, nombres de apartados y número de artículo) ----
    var flat = null;
    function buildFlat() {
        flat = [];
        (function walk(list, base, trail) {
            list.forEach(function (n, i) {
                var path = base ? base + '.' + i : String(i);
                var t = trail.concat([n.kind === 'article' ? artLabel(n) : (LABEL[n.kind] + ' ' + n.num)]);
                var hay = fold((n.name || '') + ' ' + (n.text || '') + ' ' + (n.fuente ? n.fuente.join(' ') : '') + ' ' + (n.nota ? n.nota.join(' ') : ''));
                flat.push({ path: path, n: n, trail: t, hay: hay, isArt: n.kind === 'article' });
                walk(n.children || [], path, t);
            });
        })(D, '', []);
    }
    var input = document.getElementById('norm-search');
    var results = document.getElementById('norm-results');
    var timer = null;
    function search() {
        var q = fold(input.value.trim());
        results.innerHTML = '';
        if (q.length < 3) { results.classList.add('hidden'); return; }
        if (!flat) buildFlat();
        var words = q.split(/\s+/).filter(Boolean);
        var out = [], total = 0;
        for (var i = 0; i < flat.length; i++) {
            var f = flat[i], ok = true;
            for (var w = 0; w < words.length; w++) { if (f.hay.indexOf(words[w]) === -1) { ok = false; break; } }
            if (!ok) continue;
            total++;
            if (out.length < 40) out.push(f);
        }
        results.classList.remove('hidden');
        if (!out.length) {
            results.innerHTML = '<p class="norm-res-empty">Sin resultados para “' + esc(input.value) + '”.</p>';
            return;
        }
        var head = '<p class="norm-res-count">' + total + ' resultado' + (total === 1 ? '' : 's') +
            (total > out.length ? ' (se muestran los primeros ' + out.length + ')' : '') + '</p>';
        results.innerHTML = head + out.map(function (f) {
            var txt = f.n.text || '';
            var pos = fold(txt).indexOf(words[0]);
            var snip = '';
            if (pos > -1) {
                var a = Math.max(0, pos - 60);
                snip = (a > 0 ? '…' : '') + txt.substr(a, 190).replace(/\n/g, ' ') + '…';
            }
            return '<button type="button" class="norm-res" data-path="' + f.path + '">' +
                '<span class="norm-res-trail">' + esc(f.trail.join(' › ')) + '</span>' +
                '<span class="norm-res-name">' + esc(f.n.name || '') + '</span>' +
                (snip ? '<span class="norm-res-snip">' + esc(snip) + '</span>' : '') + '</button>';
        }).join('');
    }
    if (input) {
        input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 250); });
        results.addEventListener('click', function (e) {
            var b = e.target.closest('.norm-res');
            if (!b) return;
            goTo(b.getAttribute('data-path'));
        });
    }

    // ---- Novedades normativas: resoluciones incorporadas, de la más nueva a la más antigua ----
    // Datos: data/novedades.js (lo genera HERRAMIENTAS/generar_novedades.py desde FUENTES/resoluciones-cnv/).
    // Los artículos afectados salen de la «fuente» que cada artículo lleva en data/normativa.js.
    (function novedades() {
        var N = window.NORMATIVA_NOVEDADES || [];
        var sec = document.getElementById('norm-news');
        if (!sec || !N.length) return;
        var VIG = META.vigencias || {};
        // Qué se muestra por defecto: las resoluciones desde el día 1 del último mes cerrado, contado desde la fecha de
        // vigencia del texto (no desde el reloj del visitante). Con el texto al 01-12-2026: desde el 1 de noviembre de 2026.
        // Si ya hay resoluciones del mes en curso, también se ven. El resto queda detrás de «Ver las N resoluciones anteriores».
        var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
        var corte = '0000-00-00', nombreCorte = '';
        (function () {
            var f = /^(\d\d)-(\d\d)-(\d{4})$/.exec(META.fecha || '');
            if (!f) { corte = N[Math.min(4, N.length - 1)].fecha; return; } // sin fecha de vigencia: las 5 más nuevas
            var m = Number(f[2]) - 1, a = Number(f[3]);
            if (m < 1) { m = 12; a--; }
            corte = a + '-' + (m < 10 ? '0' : '') + m + '-01';
            nombreCorte = MESES[m - 1] + ' de ' + a;
        })();
        var recientes = N.filter(function (r) { return r.fecha >= corte; });
        var resto = N.length - recientes.length;
        var refs = null; // id de la RG -> nodos del texto que la citan (se arma la primera vez que hace falta)

        function indexar() {
            refs = {};
            (function walk(list, base) {
                list.forEach(function (n, i) {
                    var path = base ? base + '.' + i : String(i);
                    (n.fuente || []).forEach(function (id) { (refs[id] = refs[id] || []).push({ path: path, n: n }); });
                    walk(n.children || [], path);
                });
            })(D, '');
        }
        function fecha(iso) {
            var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || '');
            return m ? m[3] + '-' + m[2] + '-' + m[1] : (iso || '');
        }
        function mayus1(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
        function segura(u) { return /^https:\/\//.test(u || '') ? u : ''; }
        function etiqueta(n) {
            if (n.kind === 'article') return artLabel(n);
            if (n.kind === 'anexo') return 'Anexo ' + n.num;
            return LABEL[n.kind] + ' ' + n.num;
        }
        function chips(id) {
            var grupos = {}, orden = [];
            (refs[id] || []).forEach(function (x) {
                var t = x.path.split('.')[0];
                if (!grupos[t]) { grupos[t] = []; orden.push(t); }
                grupos[t].push(x);
            });
            return orden.map(function (t) {
                return '<div class="nm-grupo"><span>Título ' + esc(D[Number(t)].num) + '</span>' +
                    grupos[t].map(function (x) {
                        return '<button type="button" class="nm-chip" data-path="' + esc(x.path) + '" title="' + esc(x.n.name || '') + '">' + esc(etiqueta(x.n)) + '</button>';
                    }).join('') + '</div>';
            }).join('');
        }
        function tarjeta(r, i) {
            var total = (refs[r.id] || []).length;
            var pdf = segura(r.pdf), leg = segura(r.infoleg);
            var enlaces = (pdf ? '<a href="' + esc(pdf) + '" target="_blank" rel="noopener noreferrer">Texto oficial (CNV)</a>' : '') +
                          (leg ? '<a href="' + esc(leg) + '" target="_blank" rel="noopener noreferrer">InfoLeg</a>' : '');
            return '<article class="nm-rg"' + (r.fecha < corte ? ' data-extra hidden' : '') + ' data-id="' + esc(r.id) + '">' +
                '<div class="nm-rg-head"><strong>RG ' + r.numero + '/' + r.anio + '</strong>' +
                    '<time datetime="' + esc(r.fecha) + '">' + esc(fecha(r.fecha)) + '</time>' +
                    '<span class="nm-tag' + (/id[oó]neos/i.test(r.tema) ? ' nm-tag--idon' : '') + '">' + esc(r.tema) + '</span></div>' +
                '<p class="nm-rg-desc">' + esc(r.resumen) + '</p>' +
                (VIG[r.id] ? '<p class="nm-vig">' + esc(mayus1(VIG[r.id])) + '</p>' : '') +
                '<div class="nm-rg-actions">' +
                    (total ? '<button type="button" class="nm-toggle" aria-expanded="false">Ver artículos afectados (' + total + ')</button>' : '') +
                    enlaces + '</div>' +
                (total ? '<div class="nm-arts" hidden></div>' : '') +
            '</article>';
        }

        indexar();
        // Cerrado por defecto: una sola línea, para no empujar hacia abajo el buscador ni el texto
        var ult = N[0], hay = recientes.length;
        var desde = nombreCorte ? 'desde ' + nombreCorte : 'más recientes';
        var resumen = (hay
            ? (nombreCorte ? 'Desde ' + nombreCorte : 'Las más recientes') + ': ' + hay + (hay === 1 ? ' resolución' : ' resoluciones') + ' · la última, RG '
            : 'Sin resoluciones nuevas ' + desde + ' · Última: RG ') + ult.numero + '/' + ult.anio + ' (' + fecha(ult.fecha) + ')';
        sec.innerHTML =
            '<details class="nm-news-d">' +
                '<summary><span id="norm-news-title" class="nm-news-title">Novedades normativas</span>' +
                    '<span class="nm-news-last">' + esc(resumen) + '</span>' +
                    '<span class="nm-chev" aria-hidden="true">▾</span></summary>' +
                '<div class="nm-news-body">' +
                    '<p class="nm-news-sub">' + (hay
                        ? 'Resoluciones generales de la CNV ' + desde + ', ya reflejadas en el texto de abajo. Tocá «Ver artículos afectados» para ir directo a lo que cambió.'
                        : 'No hubo resoluciones nuevas ' + desde + '. Las anteriores están detrás del botón de abajo.') + '</p>' +
                    '<div class="nm-rgs">' + N.map(tarjeta).join('') + '</div>' +
                    (resto > 0 ? '<button type="button" class="nm-more" aria-expanded="false">Ver las ' + resto + ' resoluciones anteriores</button>' : '') +
                '</div>' +
            '</details>';
        sec.hidden = false;

        sec.addEventListener('click', function (e) {
            var t = e.target.closest('.nm-toggle');
            if (t) {
                var card = t.closest('.nm-rg'), panel = card.querySelector('.nm-arts');
                var abrir = panel.hidden;
                if (abrir && !panel.firstChild) panel.innerHTML = chips(card.getAttribute('data-id')); // carga diferida
                panel.hidden = !abrir;
                t.setAttribute('aria-expanded', abrir ? 'true' : 'false');
                return;
            }
            var c = e.target.closest('.nm-chip');
            if (c) { goTo(c.getAttribute('data-path')); return; }
            var m = e.target.closest('.nm-more');
            if (m) {
                var mostrar = m.getAttribute('aria-expanded') !== 'true';
                sec.querySelectorAll('.nm-rg[data-extra]').forEach(function (a) { a.hidden = !mostrar; });
                m.setAttribute('aria-expanded', mostrar ? 'true' : 'false');
                m.textContent = mostrar ? 'Mostrar solo las recientes' : 'Ver las ' + resto + ' resoluciones anteriores';
            }
        });
    })();

    // ---- enlace directo a un artículo desde otra sección (por ejemplo, el Glosario): …T.O..HTML#p=0.1.1.0 ----
    // La ruta son los índices del árbol (título.capítulo.sección.artículo); solo se aceptan dígitos y puntos.
    (function irDesdeHash() {
        var m = /^#p=(\d+(?:\.\d+){0,5})$/.exec(location.hash);
        if (m) goTo(m[1]);
    })();
})();
