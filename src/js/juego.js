/* ============================================================
   juego.js — EL PIEDRA, PAPEL O TIJERA (pantalla y rondas)
   ------------------------------------------------------------
   Las reglas puras están en logica.js. Aquí está lo que se
   ve y se toca: las dos manos, los tres botones, el
   marcador y la animación breve de cada ronda (las manos
   se agitan con el puño cerrado y luego se abren a la vez,
   como en la vida real).

   Contrato con la base (igual que en la plantilla):
     Juego.iniciar(modo, ajustes, avisos)
     Juego.detener()
     Juego.repintar()
       Volver a pintar los textos de la partida en el idioma
       elegido, sin perder el estado. La base lo llama al
       cambiar el idioma, también en mitad de una partida.
       OJO: repintar reconstruye los textos desde el estado
       (fase, marcador, última ronda revelada), nunca desde
       la elección secreta sin revelar: si el Jugador 1 ya
       eligió en secreto, sigue viéndose solo el candado.

   Una «partida» desde el menú es una serie de rondas hasta
   que alguien llega a los puntos elegidos (metaPuntos).
   El marcador suma rondas ganadas y empates. Al llegar a
   la meta sale el cartel de fin una sola vez y se puede
   jugar otra partida sin salir al menú.

   En 1 contra 1 local la jugada es secreta: el Jugador 1
   elige, se tapa la pantalla con «pasa el teléfono» y
   luego elige el Jugador 2. La jugada del Jugador 1 no se
   pinta en ningún sitio hasta la revelación.

   Los TEXTOS viven en src/idiomas/ y se piden con
   Idiomas.t('clave'); aquí no se escribe ningún texto
   suelto para el jugador.

   Accesibilidad (patrón de tus juegos): el resultado de
   cada ronda se pinta también con símbolo (✓ ganadora,
   ✕ perdedora, = empate, 🔒 elección secreta ya hecha) y
   la elección de cada jugador con su nombre en palabras;
   los símbolos se ven con la ayuda para daltonismo de
   Ajustes (el CSS los enseña según data-daltonismo, así
   que se puede encender en mitad de partida y se aplica
   al instante). El resultado de la ronda y de la partida
   se anuncia al lector de pantalla (zona aria-live), y si
   el teléfono pide «menos movimiento» no hay sacudida de
   puños y la espera se acorta.
   ============================================================ */

(function () {
  'use strict';

  var Logica = window.LogicaPiedraPapelTijera;

  function t(clave, parametros) {
    return window.Idiomas.t(clave, parametros);
  }

  var EMOJI = { piedra: '✊', papel: '🖐️', tijera: '✌️' };

  // --- Estado: todo en un solo sitio, como manda la base ---
  var modo = 'maquina';        // 'maquina' | 'local'
  var dificultad = 'medio';    // solo para el modo máquina
  var meta = 5;                // puntos para ganar la partida
  var avisos = null;
  // Fases: 'esperando-uno' | 'pasando' | 'esperando-dos' |
  //        'animando' | 'revelado' | 'fin-partida' | 'detenido'
  var fase = 'detenido';
  var marcador = { uno: 0, dos: 0, empates: 0 };
  var historialJugador = [];   // tus jugadas anteriores (modo máquina)
  var eleccionUno = null;      // jugada secreta del Jugador 1 (local)
  // A quién se le pasa el teléfono en la fase 'pasando'
  // ('uno' al empezar la siguiente ronda, 'dos' tras la
  // elección secreta): sirve para repintar ese cartel en
  // otro idioma sin revelar nada.
  var destinoPasar = null;
  // La última ronda YA revelada (jugadas y resultado), para
  // poder contar su mensaje en otro idioma. Mientras la
  // ronda no se revela, aquí no entra ninguna jugada.
  var ultimaRonda = null;
  var temporizador = null;
  // Número de ronda: sirve para que una revelación programada
  // de una ronda vieja no se cuele en la nueva (p. ej. si
  // sales al menú en mitad de la animación).
  var numeroRonda = 0;

  function $(id) { return document.getElementById(id); }

  function nombreUno() {
    return t(modo === 'local' ? 'jugadores.jugador1' : 'jugadores.tu');
  }
  function nombreDos() {
    return t(modo === 'local' ? 'jugadores.jugador2' : 'jugadores.maquina');
  }
  function nombreJugada(jugada) { return t('jugadas.' + jugada); }
  function nombreJugadaMinuscula(jugada) {
    return t('jugadas.' + jugada + 'Minuscula');
  }

  // «Menos movimiento» del teléfono: sin sacudida de puños
  // y con la espera de la revelación acortada.
  function menosMovimiento() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Anuncio para lector de pantalla (zona aria-live oculta):
  // el resultado de cada ronda y de la partida, con marcador.
  function anunciar(texto) {
    $('anuncios').textContent = texto;
  }

  function textoMarcador() {
    return t('marcador.texto', {
      nombreUno: nombreUno(),
      uno: marcador.uno,
      empates: marcador.empates,
      nombreDos: nombreDos(),
      dos: marcador.dos
    });
  }

  function textoModo() {
    return modo === 'local'
      ? t('partida.modoLocal', { meta: meta })
      : t('partida.modoMaquina', {
          dificultad: t('dificultad.' + dificultad),
          meta: meta
        });
  }

  // El mensaje que cuenta la última ronda revelada, en el
  // idioma elegido ahora (p. ej. «El papel envuelve la
  // piedra. ¡Ganas la ronda!»).
  function textoResultado() {
    if (!ultimaRonda) return '';
    if (ultimaRonda.res === 'empate') {
      return t('mensajes.empate', {
        jugada: nombreJugadaMinuscula(ultimaRonda.uno)
      });
    }
    if (ultimaRonda.res === 'a') {
      return t('frase.' + ultimaRonda.uno) + '. ' +
        t(modo === 'local'
          ? 'mensajes.ganaJugador1Ronda'
          : 'mensajes.ganasRonda');
    }
    return t('frase.' + ultimaRonda.dos) + '. ' +
      t(modo === 'local'
        ? 'mensajes.ganaJugador2Ronda'
        : 'mensajes.ganaMaquinaRonda');
  }

  function tituloFin() {
    if (modo === 'maquina') {
      return t(marcador.uno >= meta ? 'fin.tituloTu' : 'fin.tituloMaquina');
    }
    return t('fin.tituloJugador', {
      jugador: marcador.uno >= meta ? nombreUno() : nombreDos()
    });
  }

  function detalleFin() {
    return t('fin.detalle', {
      nombreUno: nombreUno(),
      uno: marcador.uno,
      empates: marcador.empates,
      dos: marcador.dos,
      nombreDos: nombreDos()
    });
  }

  // El mensaje que toca enseñar según la fase, reconstruido
  // desde el estado. Nunca usa la elección secreta sin
  // revelar: en 'pasando' y 'esperando-dos' solo se dice que
  // el Jugador 1 ya ha elegido, nunca qué.
  function textoMensaje() {
    switch (fase) {
      case 'esperando-uno':
        return modo === 'local'
          ? t('mensajes.eligeJugador1Secreto')
          : t('mensajes.eligeMaquina', { meta: meta });
      case 'pasando':
        return destinoPasar === 'uno'
          ? t('mensajes.siguienteRonda')
          : t('mensajes.jugador1YaEligio');
      case 'esperando-dos':
        return t('mensajes.eligeJugador2');
      case 'animando':
        return t('mensajes.cuenta');
      case 'revelado':
        return textoResultado() +
          (modo === 'maquina' ? ' ' + t('mensajes.eligeOtraVez') : '');
      case 'fin-partida':
        return textoResultado();
      default:
        return '';
    }
  }

  // Qué se lee bajo cada mano según la fase. Igual que el
  // mensaje: la elección secreta no se pinta hasta revelar.
  function textosEleccion() {
    switch (fase) {
      case 'esperando-uno':
        return modo === 'local'
          ? [t('estado.sinElegir'), t('estado.sinElegir')]
          : ['', ''];
      case 'pasando':
        return destinoPasar === 'uno'
          ? [t('estado.sinElegir'), t('estado.sinElegir')]
          : [t('estado.secreto'), t('estado.sinElegir')];
      case 'esperando-dos':
        return [t('estado.secreto'), t('estado.sinElegir')];
      case 'animando':
        return [t('estado.sacando'), t('estado.sacando')];
      case 'revelado':
      case 'fin-partida':
        return ultimaRonda
          ? [nombreJugada(ultimaRonda.uno), nombreJugada(ultimaRonda.dos)]
          : ['', ''];
      default:
        return ['', ''];
    }
  }

  function textoAnuncio() {
    if (fase === 'revelado') {
      return textoResultado() + ' ' + textoMarcador();
    }
    if (fase === 'fin-partida') {
      return textoResultado() + ' ' + textoMarcador() + ' ' +
        tituloFin() + ' ' + detalleFin();
    }
    return '';
  }

  // --- Pintar: la pantalla refleja el estado, nunca al revés ---
  function pintarMarcador() {
    $('marcadorUnoNombre').textContent = nombreUno();
    $('marcadorDosNombre').textContent = nombreDos();
    $('marcadorUno').textContent = String(marcador.uno);
    $('marcadorDos').textContent = String(marcador.dos);
    $('marcadorEmpates').textContent = String(marcador.empates);
    $('nombreUno').textContent = nombreUno();
    $('nombreDos').textContent = nombreDos();
    // Quién va ganando, también sin color: con la ayuda para
    // daltonismo su cajita lleva marco y ✓ (ver juego.css).
    $('marcadorCajaUno').classList.toggle('va-ganando',
      marcador.uno > marcador.dos);
    $('marcadorCajaDos').classList.toggle('va-ganando',
      marcador.dos > marcador.uno);
    $('marcador').setAttribute('aria-label', textoMarcador() + ' ' +
      t('marcador.meta', { meta: meta }));
  }

  function pintarBotones() {
    var sePuedeElegir =
      fase === 'esperando-uno' || fase === 'esperando-dos' ||
      (fase === 'revelado' && modo === 'maquina');
    // Nombre claro para lector de pantalla: quién elige y qué.
    var quienElige = fase === 'esperando-dos' ? nombreDos() : nombreUno();
    Logica.JUGADAS.forEach(function (jugada) {
      $('btn-' + jugada).disabled = !sePuedeElegir;
      $('btn-' + jugada).setAttribute('aria-label',
        t('elecciones.elegir', {
          jugador: quienElige,
          jugada: nombreJugadaMinuscula(jugada)
        }));
    });
    $('btnSiguienteRonda').classList.toggle('oculta',
      !(fase === 'revelado' && modo === 'local'));
    $('btnOtraPartida').classList.toggle('oculta', fase !== 'fin-partida');
  }

  function manosNeutras() {
    // Puño cerrado para los dos: la posición de salida, que
    // no revela la jugada de nadie.
    $('manoUno').textContent = '✊';
    $('manoDos').textContent = '✊';
    ['cajaUno', 'cajaDos'].forEach(function (id) {
      $(id).classList.remove('ganadora');
      $(id).classList.remove('perdedora');
      $(id).classList.remove('empate-ronda');
      $(id).classList.remove('eligio-secreto');
      $(id).classList.remove('sacudiendo');
    });
    $('marcaUno').textContent = '';
    $('marcaDos').textContent = '';
    $('eleccionUno').textContent = '';
    $('eleccionDos').textContent = '';
  }

  function decir(texto) {
    $('mensajeTexto').textContent = texto;
  }

  // Pinta todos los textos de la partida desde el estado, en
  // el idioma elegido. Se usa al cambiar el idioma en mitad
  // de partida: no toca marcador, fase, historial ni la
  // elección secreta, y no la revela (ver textosEleccion).
  function repintar() {
    if (fase === 'detenido') return;
    $('modoTexto').textContent = textoModo();
    pintarMarcador();
    pintarBotones();
    var elecciones = textosEleccion();
    $('eleccionUno').textContent = elecciones[0];
    $('eleccionDos').textContent = elecciones[1];
    decir(textoMensaje());
    anunciar(textoAnuncio());
    // El cartel de «pasa el teléfono», si está a la vista,
    // también en el idioma nuevo (sin revelar el secreto).
    if (fase === 'pasando' && destinoPasar) {
      $('pasarTexto').textContent = t('pasarTelefono.texto', {
        jugador: destinoPasar === 'uno' ? nombreUno() : nombreDos()
      });
    }
    // Y el cartel de fin, si está a la vista.
    if (fase === 'fin-partida' &&
        !$('cartel').classList.contains('oculta')) {
      $('cartelTitulo').textContent = tituloFin();
      $('cartelTexto').textContent = detalleFin();
    }
  }

  // --- Flujo de la partida ---
  function empezarPartida() {
    numeroRonda++;
    // Avisar a la base: hay partida en curso, reglas bloqueadas.
    if (avisos && avisos.enCurso) avisos.enCurso();
    marcador = { uno: 0, dos: 0, empates: 0 };
    historialJugador = [];
    eleccionUno = null;
    destinoPasar = null;
    ultimaRonda = null;
    fase = 'esperando-uno';
    manosNeutras();
    anunciar(''); // que no quede el anuncio de la partida anterior
    repintar();
  }

  function elegir(jugada) {
    if (modo === 'maquina') {
      if (fase !== 'esperando-uno' && fase !== 'revelado') return;
      // La máquina elige ANTES de apuntar tu jugada en el
      // historial: solo conoce tus jugadas anteriores, como
      // en la vida real. El orden de estas dos líneas es la
      // garantía de que no hace trampa.
      var jugadaMaquina =
        Logica.elegirMaquina(historialJugador, dificultad, Math.random);
      historialJugador.push(jugada);
      animar(jugada, jugadaMaquina);
      return;
    }

    // Local: primero el Jugador 1 en secreto…
    if (fase === 'esperando-uno' || fase === 'revelado') {
      eleccionUno = jugada;
      fase = 'pasando';
      destinoPasar = 'dos';
      ultimaRonda = null;
      manosNeutras(); // su jugada no se ve en ningún sitio
      // Solo se sabe QUE ya eligió, nunca QUÉ: candado y texto.
      $('cajaUno').classList.add('eligio-secreto');
      $('marcaUno').textContent = '🔒';
      repintar();
      window.Pantallas.pasarTelefono(nombreDos(), function () {
        if (fase !== 'pasando') return;
        fase = 'esperando-dos';
        destinoPasar = null;
        repintar();
        // El foco va a los botones de elección: quien navega
        // con teclado o lector de pantalla sigue desde ahí.
        var btn = $('btn-piedra');
        if (btn && btn.focus) btn.focus();
      });
      return;
    }
    // …y luego el Jugador 2, que dispara la revelación.
    if (fase === 'esperando-dos') {
      animar(eleccionUno, jugada);
    }
  }

  // La animación breve: puños agitándose un momento y luego
  // las dos manos se abren a la vez.
  function animar(jugadaUno, jugadaDos) {
    numeroRonda++;
    var ronda = numeroRonda;
    fase = 'animando';
    destinoPasar = null;
    ultimaRonda = null;
    manosNeutras();
    if (!menosMovimiento()) {
      $('cajaUno').classList.add('sacudiendo');
      $('cajaDos').classList.add('sacudiendo');
    }
    repintar();
    window.Sonidos.clic();

    temporizador = setTimeout(function () {
      temporizador = null;
      // Si la ronda ya no es esta (saliste al menú), la
      // revelación programada se descarta.
      if (ronda !== numeroRonda || fase !== 'animando') return;
      revelar(jugadaUno, jugadaDos);
    }, menosMovimiento() ? 150 : 900);
  }

  function revelar(jugadaUno, jugadaDos) {
    $('cajaUno').classList.remove('sacudiendo');
    $('cajaDos').classList.remove('sacudiendo');
    $('manoUno').textContent = EMOJI[jugadaUno];
    $('manoDos').textContent = EMOJI[jugadaDos];

    var res = Logica.resultado(jugadaUno, jugadaDos);
    ultimaRonda = { uno: jugadaUno, dos: jugadaDos, res: res };
    // Resultado con símbolo además de color: ✓ / ✕ / =
    // (se ven con la ayuda para daltonismo; ver juego.css).
    // La elección de cada jugador, en palabras además del
    // emoji, la pinta repintar() desde ultimaRonda.
    if (res === 'empate') {
      marcador.empates++;
      $('cajaUno').classList.add('empate-ronda');
      $('cajaDos').classList.add('empate-ronda');
      $('marcaUno').textContent = '=';
      $('marcaDos').textContent = '=';
      window.Sonidos.clic();
    } else if (res === 'a') {
      marcador.uno++;
      $('cajaUno').classList.add('ganadora');
      $('cajaDos').classList.add('perdedora');
      $('marcaUno').textContent = '✓';
      $('marcaDos').textContent = '✕';
      window.Sonidos.acierto();
    } else {
      marcador.dos++;
      $('cajaDos').classList.add('ganadora');
      $('cajaUno').classList.add('perdedora');
      $('marcaDos').textContent = '✓';
      $('marcaUno').textContent = '✕';
      if (modo === 'maquina') window.Sonidos.error();
      else window.Sonidos.acierto();
    }

    // ¿Alguien ha llegado a la meta? Fin de la partida.
    if (marcador.uno >= meta || marcador.dos >= meta) {
      fase = 'fin-partida';
      repintar();
      window.Sonidos.fin();
      // Cartel de fin: la base lo enseña una sola vez por
      // partida y desbloquea las reglas entre partidas.
      avisos.fin(tituloFin(), detalleFin());
      return;
    }

    fase = 'revelado';
    repintar();
  }

  function siguienteRondaLocal() {
    if (fase !== 'revelado' || modo !== 'local') return;
    // El teléfono lo tiene el Jugador 2 (eligió el último):
    // se lo pasa al Jugador 1 para la siguiente ronda.
    fase = 'pasando';
    destinoPasar = 'uno';
    eleccionUno = null;
    ultimaRonda = null;
    manosNeutras();
    anunciar('');
    repintar();
    window.Pantallas.pasarTelefono(nombreUno(), function () {
      if (fase !== 'pasando') return;
      fase = 'esperando-uno';
      destinoPasar = null;
      repintar();
      var btn = $('btn-piedra');
      if (btn && btn.focus) btn.focus();
    });
  }

  window.Juego = {
    iniciar: function (modoElegido, ajustes, avisosDeLaBase) {
      modo = modoElegido;
      dificultad = ajustes.dificultad || 'medio';
      meta = ajustes.metaPuntos || 5;
      avisos = avisosDeLaBase;

      Logica.JUGADAS.forEach(function (jugada) {
        $('btn-' + jugada).onclick = function () { elegir(jugada); };
      });
      $('btnSiguienteRonda').onclick = siguienteRondaLocal;
      $('btnOtraPartida').onclick = function () {
        if (fase === 'fin-partida') empezarPartida();
      };

      empezarPartida();
    },

    // Repinta los textos de la partida (al cambiar el idioma)
    // sin tocar el estado ni revelar la elección secreta.
    repintar: repintar,

    detener: function () {
      fase = 'detenido';
      destinoPasar = null;
      numeroRonda++; // invalida cualquier revelación programada
      if (temporizador !== null) {
        clearTimeout(temporizador);
        temporizador = null;
      }
    }
  };
})();
