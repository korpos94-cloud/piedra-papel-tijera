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

   Una «partida» desde el menú es una serie de rondas hasta
   que alguien llega a los puntos elegidos (metaPuntos).
   El marcador suma rondas ganadas y empates. Al llegar a
   la meta sale el cartel de fin una sola vez y se puede
   jugar otra partida sin salir al menú.

   En 1 contra 1 local la jugada es secreta: el Jugador 1
   elige, se tapa la pantalla con «pasa el teléfono» y
   luego elige el Jugador 2. La jugada del Jugador 1 no se
   pinta en ningún sitio hasta la revelación.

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

  var EMOJI = { piedra: '✊', papel: '🖐️', tijera: '✌️' };
  var NOMBRE = { piedra: 'Piedra', papel: 'Papel', tijera: 'Tijera' };
  // Por qué gana cada jugada, para contarlo al revelar.
  var FRASE = {
    piedra: 'La piedra aplasta la tijera',
    papel: 'El papel envuelve la piedra',
    tijera: 'La tijera corta el papel'
  };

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
  var temporizador = null;
  // Número de ronda: sirve para que una revelación programada
  // de una ronda vieja no se cuele en la nueva (p. ej. si
  // sales al menú en mitad de la animación).
  var numeroRonda = 0;

  function $(id) { return document.getElementById(id); }

  function nombreUno() { return modo === 'local' ? 'Jugador 1' : 'Tú'; }
  function nombreDos() { return modo === 'local' ? 'Jugador 2' : 'La máquina'; }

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
    return 'Marcador: ' + nombreUno() + ' ' + marcador.uno + ', ' +
      marcador.empates + ' empates, ' + nombreDos() + ' ' + marcador.dos + '.';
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
    $('marcador').setAttribute('aria-label', textoMarcador() +
      ' Gana la partida quien llegue a ' + meta + ' puntos.');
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
        quienElige + ': elegir ' + jugada);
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

  // --- Flujo de la partida ---
  function empezarPartida() {
    numeroRonda++;
    // Avisar a la base: hay partida en curso, reglas bloqueadas.
    if (avisos && avisos.enCurso) avisos.enCurso();
    marcador = { uno: 0, dos: 0, empates: 0 };
    historialJugador = [];
    eleccionUno = null;
    fase = 'esperando-uno';
    manosNeutras();
    if (modo === 'local') {
      $('eleccionUno').textContent = 'Aún sin elegir';
      $('eleccionDos').textContent = 'Aún sin elegir';
    }
    pintarMarcador();
    pintarBotones();
    decir(modo === 'local'
      ? 'Jugador 1, elige en secreto: piedra, papel o tijera.'
      : 'Elige piedra, papel o tijera. Gana la partida quien llegue a ' +
        meta + ' puntos.');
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
      manosNeutras(); // su jugada no se ve en ningún sitio
      // Solo se sabe QUE ya eligió, nunca QUÉ: candado y texto.
      $('cajaUno').classList.add('eligio-secreto');
      $('marcaUno').textContent = '🔒';
      $('eleccionUno').textContent = 'Ya ha elegido (secreto)';
      $('eleccionDos').textContent = 'Aún sin elegir';
      pintarBotones();
      decir('Jugador 1 ya ha elegido.');
      window.Pantallas.pasarTelefono('Jugador 2', function () {
        if (fase !== 'pasando') return;
        fase = 'esperando-dos';
        pintarBotones();
        decir('Jugador 2, elige: piedra, papel o tijera.');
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
    manosNeutras();
    if (!menosMovimiento()) {
      $('cajaUno').classList.add('sacudiendo');
      $('cajaDos').classList.add('sacudiendo');
    }
    $('eleccionUno').textContent = 'Sacando…';
    $('eleccionDos').textContent = 'Sacando…';
    decir('Piedra, papel o… ¡tijera!');
    pintarBotones();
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
    // La elección de cada jugador, en palabras además del emoji.
    $('eleccionUno').textContent = NOMBRE[jugadaUno];
    $('eleccionDos').textContent = NOMBRE[jugadaDos];

    var res = Logica.resultado(jugadaUno, jugadaDos);
    var texto;
    // Resultado con símbolo además de color: ✓ / ✕ / =
    // (se ven con la ayuda para daltonismo; ver juego.css).
    if (res === 'empate') {
      marcador.empates++;
      $('cajaUno').classList.add('empate-ronda');
      $('cajaDos').classList.add('empate-ronda');
      $('marcaUno').textContent = '=';
      $('marcaDos').textContent = '=';
      texto = 'Empate: los dos habéis sacado ' +
        NOMBRE[jugadaUno].toLowerCase() + '.';
      window.Sonidos.clic();
    } else if (res === 'a') {
      marcador.uno++;
      $('cajaUno').classList.add('ganadora');
      $('cajaDos').classList.add('perdedora');
      $('marcaUno').textContent = '✓';
      $('marcaDos').textContent = '✕';
      texto = FRASE[jugadaUno] + '. ' +
        (modo === 'local' ? 'Gana Jugador 1 la ronda.' : '¡Ganas la ronda!');
      window.Sonidos.acierto();
    } else {
      marcador.dos++;
      $('cajaDos').classList.add('ganadora');
      $('cajaUno').classList.add('perdedora');
      $('marcaDos').textContent = '✓';
      $('marcaUno').textContent = '✕';
      texto = FRASE[jugadaDos] + '. ' +
        (modo === 'local' ? 'Gana Jugador 2 la ronda.' : 'Gana la máquina la ronda.');
      if (modo === 'maquina') window.Sonidos.error();
      else window.Sonidos.acierto();
    }
    pintarMarcador();

    // ¿Alguien ha llegado a la meta? Fin de la partida.
    if (marcador.uno >= meta || marcador.dos >= meta) {
      fase = 'fin-partida';
      decir(texto);
      pintarBotones();
      window.Sonidos.fin();
      var titulo, detalle;
      if (modo === 'maquina') {
        titulo = marcador.uno >= meta ? '¡Has ganado la partida! 🎉'
                                      : 'La máquina gana la partida 🤖';
      } else {
        titulo = '¡Gana ' + (marcador.uno >= meta ? 'Jugador 1' : 'Jugador 2') +
          ' la partida! 🎉';
      }
      detalle = 'Marcador final: ' + nombreUno() + ' ' + marcador.uno +
        ' – ' + marcador.empates + ' empates – ' + marcador.dos + ' ' +
        nombreDos() + '.';
      anunciar(texto + ' ' + textoMarcador() + ' ' + titulo + ' ' + detalle);
      // Cartel de fin: la base lo enseña una sola vez por
      // partida y desbloquea las reglas entre partidas.
      avisos.fin(titulo, detalle);
      return;
    }

    fase = 'revelado';
    anunciar(texto + ' ' + textoMarcador());
    decir(texto + (modo === 'maquina'
      ? ' Elige otra vez.'
      : ''));
    pintarBotones();
  }

  function siguienteRondaLocal() {
    if (fase !== 'revelado' || modo !== 'local') return;
    // El teléfono lo tiene el Jugador 2 (eligió el último):
    // se lo pasa al Jugador 1 para la siguiente ronda.
    fase = 'pasando';
    eleccionUno = null;
    manosNeutras();
    $('eleccionUno').textContent = 'Aún sin elegir';
    $('eleccionDos').textContent = 'Aún sin elegir';
    pintarBotones();
    decir('Siguiente ronda.');
    window.Pantallas.pasarTelefono('Jugador 1', function () {
      if (fase !== 'pasando') return;
      fase = 'esperando-uno';
      pintarBotones();
      decir('Jugador 1, elige en secreto: piedra, papel o tijera.');
    });
  }

  window.Juego = {
    iniciar: function (modoElegido, ajustes, avisosDeLaBase) {
      modo = modoElegido;
      dificultad = ajustes.dificultad || 'medio';
      meta = ajustes.metaPuntos || 5;
      avisos = avisosDeLaBase;

      $('modoTexto').textContent = modo === 'local'
        ? '👥 1 contra 1 local · a ' + meta + ' puntos'
        : '🤖 Contra la máquina · ' +
          { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' }[dificultad] +
          ' · a ' + meta + ' puntos';

      Logica.JUGADAS.forEach(function (jugada) {
        $('btn-' + jugada).onclick = function () { elegir(jugada); };
      });
      $('btnSiguienteRonda').onclick = siguienteRondaLocal;
      $('btnOtraPartida').onclick = function () {
        if (fase === 'fin-partida') empezarPartida();
      };

      empezarPartida();
    },

    detener: function () {
      fase = 'detenido';
      numeroRonda++; // invalida cualquier revelación programada
      if (temporizador !== null) {
        clearTimeout(temporizador);
        temporizador = null;
      }
    }
  };
})();
