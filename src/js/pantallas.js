/* ============================================================
   pantallas.js — MOSTRAR UNA PANTALLA CADA VEZ Y CARTELES
   ------------------------------------------------------------
   El juego es una sola página con varias pantallas (menú,
   ajustes, cómo se juega, partida). Solo se ve una cada vez:
   mostrar() esconde todas y enseña la pedida. Un solo sitio
   manda en «qué pantalla se ve», igual que Ajustes manda en
   los ajustes.

   También están los carteles que se muestran UNA SOLA VEZ
   (como el de fin de mano del dominó): cartelUnaVez() lleva
   la cuenta de los ya enseñados para no repetirlos.

   Los textos salen del idioma elegido (src/idiomas/), nunca
   escritos aquí sueltos.
   ============================================================ */

(function () {
  'use strict';

  var yaMostrados = {}; // claves de carteles ya enseñados

  function mostrar(idPantalla) {
    document.querySelectorAll('.pantalla').forEach(function (p) {
      p.classList.toggle('oculta', p.id !== idPantalla);
    });
  }

  // Enseña un cartel solo la primera vez que se pide con esa
  // clave. Devuelve true si lo enseñó, false si ya se había
  // enseñado (y no hace nada).
  function cartelUnaVez(clave, titulo, texto) {
    if (yaMostrados[clave]) return false;
    yaMostrados[clave] = true;

    document.getElementById('cartelTitulo').textContent = titulo;
    document.getElementById('cartelTexto').textContent = texto;
    document.getElementById('cartel').classList.remove('oculta');
    // El foco va al botón «Vale», para lector de pantalla
    // y teclado: así el cartel se anuncia y se cierra fácil.
    var btnVale = document.getElementById('btnCerrarCartel');
    if (btnVale && btnVale.focus) btnVale.focus();
    return true;
  }

  // Al empezar una partida nueva, los carteles pueden volver
  // a salir (p. ej. el de fin de partida de la nueva partida).
  function reiniciarCarteles() {
    yaMostrados = {};
    document.getElementById('cartel').classList.add('oculta');
  }

  function cerrarCartel() {
    document.getElementById('cartel').classList.add('oculta');
    // Al cerrarse, el foco vuelve a la partida (al botón de
    // jugar otra, si está a la vista), para que quien navega
    // con teclado o lector de pantalla no se quede sin sitio.
    var btnOtra = document.getElementById('btnOtraPartida');
    if (btnOtra && btnOtra.focus &&
        !btnOtra.classList.contains('oculta')) {
      btnOtra.focus();
    }
  }

  // Pantalla de «pasa el teléfono» para el 1 contra 1 local:
  // tapa el tablero entre turno y turno para que el otro
  // jugador no vea lo que no debe. Al tocar, sigue el juego.
  function pasarTelefono(nombreJugador, alContinuar) {
    document.getElementById('pasarTexto').textContent =
      window.Idiomas.t('pasarTelefono.texto', { jugador: nombreJugador });
    var pantalla = document.getElementById('pasarTelefono');
    pantalla.classList.remove('oculta');
    var btnListo = document.getElementById('btnPasarListo');
    if (btnListo && btnListo.focus) btnListo.focus();

    document.getElementById('btnPasarListo').onclick = function () {
      pantalla.classList.add('oculta');
      if (alContinuar) alContinuar();
    };
  }

  window.Pantallas = {
    mostrar: mostrar,
    cartelUnaVez: cartelUnaVez,
    reiniciarCarteles: reiniciarCarteles,
    cerrarCartel: cerrarCartel,
    pasarTelefono: pasarTelefono
  };
})();
