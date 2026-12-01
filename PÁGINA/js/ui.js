/* Mejoras de navegación compartidas: saltar al contenido, volver arriba, atajo "/" para buscar y menú centrado en la sección actual. */
(function () {
    'use strict';

    function init() {
        // 1) Enlace "Saltar al contenido" (accesibilidad por teclado)
        var main = document.querySelector('main');
        if (main) {
            if (!main.id) main.id = 'contenido';
            main.setAttribute('tabindex', '-1');
            var skip = document.createElement('a');
            skip.className = 'm-skip';
            skip.href = '#' + main.id;
            skip.textContent = 'Saltar al contenido';
            skip.addEventListener('click', function (e) {
                e.preventDefault();
                main.focus();
                main.scrollIntoView();
            });
            document.body.insertBefore(skip, document.body.firstChild);
        }

        // 2) Botón "Volver arriba" (aparece al bajar)
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'm-totop';
        btn.setAttribute('aria-label', 'Volver arriba');
        btn.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
        btn.addEventListener('click', function () {
            var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        });
        document.body.appendChild(btn);
        var ticking = false;
        function onScroll() {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () {
                btn.classList.toggle('is-visible', window.scrollY > 700);
                ticking = false;
            });
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // 3) Atajo "/" para ir al buscador (si la página tiene uno)
        var search = document.getElementById('norm-search') || document.getElementById('glos-buscar'); // Normas o Glosario
        if (search) {
            document.addEventListener('keydown', function (e) {
                if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
                var t = e.target, tag = t && t.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
                e.preventDefault();
                search.focus();
                search.select();
            });
        }

        // 4) En pantallas angostas el menú se desliza: se deja centrada la sección actual
        var actual = document.querySelector('.m-links a[aria-current="page"]');
        if (actual && actual.parentElement) {
            var nav = actual.parentElement;
            nav.scrollLeft = actual.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft - (nav.clientWidth - actual.offsetWidth) / 2;
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
