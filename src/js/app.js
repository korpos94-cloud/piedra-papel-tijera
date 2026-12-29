/* ============================================================
   app.js — EL QUE LO CONECTA TODO
   ------------------------------------------------------------
   Al abrir el juego, este archivo:
     1. carga los ajustes guardados (la primera vez detecta
        el idioma del teléfono) y aplica idioma, tema y
        ayuda para daltonismo,
     2. pone todos los textos desde src/idiomas/,
     3. conecta los botones del menú, ajustes y cómo se juega,
     4. arranca y para las partidas hablando con juego.js,
     5. registra el service worker (jugar sin conexión).

   Es el app.js de la base común con los retoques de los
   minijuegos: el ajuste metaPuntos (puntos para ganar la
   partida, con sus opciones en las reglas de config.js),
   la ayuda para daltonismo y el cartel de fin una sola vez
   POR PARTIDA (una partida es una serie de rondas hasta
   llegar a la meta; entre partida y partida las reglas se
   desbloquean).

   Al cambiar el idioma en Ajustes se repinta todo al
   momento —menú, ajustes, cómo se juega y la partida si
   está en curso, sin perder su estado ni revelar la
   elección secreta—, también en mitad de una partida.
   Igual con la ayuda para daltonismo: se guarda en Ajustes
   y se puede cambiar en mitad de partida desde el botón
   «Ajustes» de la barra de partida; al volver se regresa a
   la partida sin perderla.
   ============================================================ */

(function () {
  'use strict';

  var partidaEnCurso = false;
  var enPartida = false; // hay pantalla de partida (también entre rondas)
  // Cada partida terminada enseña su cartel una sola vez:
  // por eso la clave lleva el número de partida.
  var partidasTerminadas = 0;

  function $(id) { return document.getElementById(id); }
  function t(clave, parametros) { return window.Idiomas.t(clave, parametros); }

  // --- Tema visual: se aplica poniendo data-tema en <html>;
  // los colores de cada tema están en base.css como variables.
  function aplicarTema(tema) {
    document.documentElement.setAttribute('data-tema', tema);
  }

  // Ayuda para daltonismo: solo cambia cómo se ve (símbolos y
  // bordes además de color), así que se puede tocar siempre,
  // también en mitad de partida. Los símbolos ya están
  // pintados en la pantalla; el CSS los enseña o los esconde
  // según este atributo, así el cambio se ve al instante.
  function aplicarDaltonismo(activa) {
    document.documentElement.setAttribute(
      'data-daltonismo', activa ? 'si' : 'no');
  }

  // Las opciones de puntos para ganar, de las reglas de
  // config.js (reglas.metaPuntos). Se usan para rellenar el
  // desplegable de Ajustes y para enseñar los números en
  // «Cómo se juega».
  function metaConfig() {
    var reglas = window.CONFIG_JUEGO && window.CONFIG_JUEGO.reglas;
    var meta = (reglas && reglas.metaPuntos) || {};
    var opciones = (Array.isArray(meta.opciones) && meta.opciones.length)
      ? meta.opciones.slice()
      : [3, 5, 10];
    var porDefecto = opciones.indexOf(meta.porDefecto) !== -1
      ? meta.porDefecto
      : (opciones.indexOf(5) !== -1 ? 5 : opciones[0]);
    return { opciones: opciones, porDefecto: porDefecto };
  }

  // --- Todos los textos, desde el idioma elegido ---
  function pintarTextos() {
    document.title = t('juego.titulo');
    $('metaDescripcion').setAttribute('content', t('juego.descripcion'));
    $('metaTituloApp').setAttribute('content', t('juego.titulo'));

    // Menú, ajustes, botones, opciones de los desplegables…
    // todo lo que lleva data-i18n en index.html.
    window.Idiomas.aplicar(document);

    // El desplegable de puntos para ganar: sus opciones
    // salen de config.js y su texto («5 puntos») del idioma.
    var meta = metaConfig();
    var selectMeta = $('ajMeta');
    while (selectMeta.firstChild) {
      selectMeta.removeChild(selectMeta.firstChild);
    }
    meta.opciones.forEach(function (puntos) {
      var opcion = document.createElement('option');
      opcion.value = String(puntos);
      opcion.textContent = t('ajustes.metaPuntos', { puntos: puntos });
      selectMeta.appendChild(opcion);
    });
    selectMeta.value = String(window.Ajustes.obtener().metaPuntos);

    // «Cómo se juega»: una frase por línea, del archivo de
    // idioma (comoSeJuega.linea1, linea2…). Se para en la
    // primera que no exista, así cada juego pone las suyas.
    // Los huecos de la meta se rellenan con las reglas de
    // config.js: si cambian las opciones, la frase se
    // actualiza sola.
    var otrasMetas = meta.opciones.filter(function (puntos) {
      return puntos !== meta.porDefecto;
    }).join(' o a ');
    var lista = $('listaComoSeJuega');
    while (lista.firstChild) lista.removeChild(lista.firstChild);
    for (var i = 1; i <= 50; i++) {
      var clave = 'comoSeJuega.linea' + i;
      var frase = t(clave, {
        metaPorDefecto: meta.porDefecto,
        otrasMetas: otrasMetas
      });
      if (frase === clave) break; // ya no hay más líneas
      var li = document.createElement('li');
      li.textContent = frase;
      lista.appendChild(li);
    }

    // Si hay partida en curso, su pantalla también se
    // repinta en el idioma nuevo, sin perder el estado y
    // sin revelar la elección secreta (eso lo garantiza
    // juego.js al reconstruir los textos desde su estado).
    if (window.Juego && window.Juego.repintar) window.Juego.repintar();
  }

  // --- Ajustes en pantalla: la pantalla refleja lo que dice
  // Ajustes (la única fuente), nunca al revés.
  function pintarAjustes() {
    var a = window.Ajustes.obtener();
    $('ajIdioma').value = a.idioma;
    $('ajTema').value = a.tema;
    $('ajSonido').checked = a.sonido;
    $('ajDaltonismo').checked = a.daltonismo;
    $('ajVolumen').value = Math.round(a.volumen * 100);
    $('ajDificultad').value = a.dificultad;
    $('menuDificultad').value = a.dificultad;
    $('ajMeta').value = String(a.metaPuntos);

    // Las reglas se bloquean durante la partida; el idioma,
    // el sonido, el tema y la ayuda para daltonismo se
    // pueden tocar siempre.
    $('ajDificultad').disabled = partidaEnCurso;
    $('menuDificultad').disabled = partidaEnCurso;
    $('ajMeta').disabled = partidaEnCurso;
    $('ajIdioma').disabled = false;
    $('ajDaltonismo').disabled = false;
    $('notaBloqueo').textContent = partidaEnCurso
      ? t('ajustes.notaBloqueo')
      : '';
  }

  function cambiarAjuste(clave, valor) {
    var resultado = window.Ajustes.cambiar(clave, valor, partidaEnCurso);
    if (resultado.ok && clave === 'tema') aplicarTema(valor);
    if (resultado.ok && clave === 'daltonismo') aplicarDaltonismo(valor);
    if (resultado.ok && clave === 'idioma') {
      // Cambiar de idioma repinta todo al momento, también
      // en partida. Lo que aún no esté traducido sale en
      // español (caída al español del motor de idiomas).
      window.Idiomas.cambiar(valor);
      pintarTextos();
    }
    if (resultado.ok && clave === 'sonido' && valor) window.Sonidos.clic();
    pintarAjustes(); // si no se pudo, la pantalla vuelve a lo guardado
  }

  // --- Partida ---
  function empezarPartida(modo) {
    partidaEnCurso = true;
    enPartida = true;
    window.Pantallas.reiniciarCarteles();
    window.Pantallas.mostrar('pantallaJuego');
    pintarAjustes();

    window.Juego.iniciar(modo, window.Ajustes.obtener(), {
      fin: function (titulo, texto) {
        partidaEnCurso = false;
        pintarAjustes();
        partidasTerminadas++;
        window.Pantallas.cartelUnaVez(
          'fin-partida-' + partidasTerminadas, titulo, texto);
      },
      // Al empezar cada partida (también al repetir con
      // «Jugar otra partida»), las reglas vuelven a
      // bloquearse: el estado de «hay partida» vive aquí y
      // tiene que decir la verdad siempre.
      enCurso: function () {
        partidaEnCurso = true;
        pintarAjustes();
      },
      salir: salirAlMenu
    });
  }

  function salirAlMenu() {
    window.Juego.detener();
    partidaEnCurso = false;
    enPartida = false;
    pintarAjustes();
    window.Pantallas.mostrar('pantallaMenu');
  }

  // --- Arranque ---
  function arrancar() {
    // Primero los ajustes: de ahí sale el idioma (guardado, o
    // detectado del teléfono la primera vez), el tema y la
    // ayuda para daltonismo.
    var ajustes = window.Ajustes.cargar();
    window.Idiomas.cambiar(ajustes.idioma);
    window.Idiomas.rellenarSelector($('ajIdioma'));
    aplicarTema(ajustes.tema);
    aplicarDaltonismo(ajustes.daltonismo);
    pintarTextos();
    pintarAjustes();
    window.Pantallas.mostrar('pantallaMenu');

    // Botones del menú
    $('btnJugarMaquina').onclick = function () { empezarPartida('maquina'); };
    $('btnJugarLocal').onclick = function () { empezarPartida('local'); };
    // El botón online queda bloqueado «Próximamente» hasta que
    // se prepare de verdad (servidor, cuentas: decisiones tuyas).
    $('btnAjustes').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnAjustesPartida').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaComoSeJuega'); };
    $('btnVolverAjustes').onclick = function () {
      // Si venías de la partida, vuelves a ella sin perderla.
      window.Pantallas.mostrar(enPartida ? 'pantallaJuego' : 'pantallaMenu');
    };
    $('btnVolverComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaMenu'); };
    $('btnSalirPartida').onclick = salirAlMenu;
    $('btnCerrarCartel').onclick = function () { window.Pantallas.cerrarCartel(); };

    // Ajustes: cada control escribe pasando por Ajustes.
    // Ojo: el desplegable de la meta da texto ('5') y el
    // ajuste guarda número (5); por eso el parseInt.
    $('ajIdioma').onchange = function () { cambiarAjuste('idioma', this.value); };
    $('ajTema').onchange = function () { cambiarAjuste('tema', this.value); };
    $('ajSonido').onchange = function () { cambiarAjuste('sonido', this.checked); };
    $('ajDaltonismo').onchange = function () { cambiarAjuste('daltonismo', this.checked); };
    $('ajVolumen').onchange = function () { cambiarAjuste('volumen', this.value / 100); };
    $('ajDificultad').onchange = function () { cambiarAjuste('dificultad', this.value); };
    $('menuDificultad').onchange = function () { cambiarAjuste('dificultad', this.value); };
    $('ajMeta').onchange = function () { cambiarAjuste('metaPuntos', parseInt(this.value, 10)); };
  }

  // Service worker: guarda el juego en el teléfono para poder
  // jugar sin conexión. Solo funciona servido por http(s),
  // no abriendo el archivo suelto; por eso va con su if.
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./service-worker.js',
        { updateViaCache: 'none' }).catch(function () {
        // Sin service worker el juego funciona igual, solo
        // que necesitará conexión. Nunca debe romper el arranque.
      });
    });
  }

  document.addEventListener('DOMContentLoaded', arrancar);
})();
