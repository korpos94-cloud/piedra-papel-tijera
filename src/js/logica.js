/* ============================================================
   logica.js — LAS REGLAS PURAS DEL PIEDRA, PAPEL O TIJERA
   ------------------------------------------------------------
   Aquí no hay pantalla ni botones: solo las tres jugadas,
   quién gana cada ronda y cómo elige la máquina.

   Separarlo así tiene una ventaja práctica: las reglas se
   pueden probar solas, miles de veces, sin abrir el juego.
   Eso es lo que hace pruebas.mjs: comprueba las 9
   combinaciones posibles, que la máquina no hace trampa
   (contra un jugador que varía al azar gana un tercio de
   las rondas, como todo el mundo) y que los marcadores de
   miles de partidas simuladas cuadran.

   La pizca de estrategia: la máquina de nivel medio y
   difícil RECUERDA las jugadas anteriores del jugador y a
   veces saca lo que vence a la que más repite. Fíjate en
   que elegirMaquina() recibe solo el HISTORIAL, nunca la
   jugada de esta ronda: no puede verla, igual que en la
   vida real los dos sacáis la mano a la vez.
   ============================================================ */

(function (global) {
  'use strict';

  var JUGADAS = ['piedra', 'papel', 'tijera'];

  // Qué jugada vence a cada una: el papel envuelve la
  // piedra, la tijera corta el papel, la piedra aplasta la
  // tijera. Es un círculo: nadie vence a las otras dos.
  var VENCE_A = {
    piedra: 'papel',   // el papel vence a la piedra
    papel: 'tijera',   // la tijera vence al papel
    tijera: 'piedra'   // la piedra vence a la tijera
  };

  function esJugadaValida(jugada) {
    return JUGADAS.indexOf(jugada) !== -1;
  }

  // La jugada que vence a `jugada`.
  function venceA(jugada) {
    return VENCE_A[jugada];
  }

  // Resultado de una ronda: 'a' si gana la primera jugada,
  // 'b' si gana la segunda, 'empate' si son la misma.
  function resultado(a, b) {
    if (a === b) return 'empate';
    return venceA(b) === a ? 'a' : 'b';
  }

  /* ----------------------------------------------------------
     La predicción de la máquina: la jugada que el jugador
     más ha repetido hasta ahora. Si hay empate entre dos,
     se queda con la que sacó más recientemente (la última
     costumbre manda). Sin historial, no hay predicción.
     ---------------------------------------------------------- */
  function prediccion(historial) {
    if (!historial || historial.length === 0) return null;

    var cuentas = { piedra: 0, papel: 0, tijera: 0 };
    historial.forEach(function (jugada) {
      if (esJugadaValida(jugada)) cuentas[jugada]++;
    });

    var maxima = Math.max(cuentas.piedra, cuentas.papel, cuentas.tijera);
    if (maxima === 0) return null;

    // De la última jugada hacia atrás: la primera que tenga
    // la cuenta máxima es la predicción.
    for (var i = historial.length - 1; i >= 0; i--) {
      if (cuentas[historial[i]] === maxima) return historial[i];
    }
    return null;
  }

  // Cada cuánto usa la máquina su memoria según el nivel.
  // El resto de las veces elige al azar, para que no sea
  // imposible ganarle ni se vuelva previsible ella misma.
  // Los números viven como configuración en config.js
  // (reglas.probabilidadesMemoria); estos son los de
  // respaldo, los mismos de siempre, por si la configuración
  // faltara o trajera algo raro.
  var PROB_POR_DEFECTO = {
    facil: 0,      // azar puro: no recuerda nada
    medio: 0.45,   // usa la memoria casi la mitad de las veces
    dificil: 0.8   // la usa casi siempre
  };
  var probabilidadesConfig = global.CONFIG_JUEGO &&
    global.CONFIG_JUEGO.reglas &&
    global.CONFIG_JUEGO.reglas.probabilidadesMemoria;
  var PROB_USAR_MEMORIA = {};
  Object.keys(PROB_POR_DEFECTO).forEach(function (nivel) {
    var valor = probabilidadesConfig &&
      probabilidadesConfig[nivel];
    PROB_USAR_MEMORIA[nivel] =
      (typeof valor === 'number' && valor >= 0 && valor <= 1)
        ? valor
        : PROB_POR_DEFECTO[nivel];
  });

  /* ----------------------------------------------------------
     Elegir la jugada de la máquina según el nivel.
     `historial` son las jugadas ANTERIORES del jugador (la
     de esta ronda no está y no puede estar). `azar` es una
     función que devuelve un número de 0 a 1 (en el juego,
     Math.random); se pasa desde fuera para poder repetir
     las pruebas siempre igual.

     Contra un jugador que repite siempre lo mismo, el nivel
     difícil gana la mayoría de las rondas. Contra uno que
     varía al azar, gana un tercio, empata un tercio y
     pierde un tercio, igual que el nivel fácil: la memoria
     solo sirve contra las costumbres.
     ---------------------------------------------------------- */
  function elegirMaquina(historial, dificultad, azar) {
    azar = azar || Math.random;
    var prob = PROB_USAR_MEMORIA[dificultad] || 0;
    var prevista = prediccion(historial);

    if (prevista && azar() < prob) {
      return venceA(prevista);
    }
    return JUGADAS[Math.floor(azar() * JUGADAS.length)];
  }

  var LogicaPiedraPapelTijera = {
    JUGADAS: JUGADAS,
    esJugadaValida: esJugadaValida,
    venceA: venceA,
    resultado: resultado,
    prediccion: prediccion,
    elegirMaquina: elegirMaquina,
    PROB_USAR_MEMORIA: PROB_USAR_MEMORIA
  };

  global.LogicaPiedraPapelTijera = LogicaPiedraPapelTijera;
  // Para poder probarla también desde Node, si algún día hace falta.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LogicaPiedraPapelTijera;
  }
})(typeof window !== 'undefined' ? window : globalThis);
