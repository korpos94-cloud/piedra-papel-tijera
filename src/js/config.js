/* ============================================================
   config.js — LA FICHA DEL JUEGO: PIEDRA, PAPEL O TIJERA
   ------------------------------------------------------------
   Aquí va:
     · id:     el identificador corto del juego.
     · reglas: las REGLAS del juego como configuración
               (números y opciones, sin textos): qué ajustes
               se bloquean en partida, a cuántos puntos se
               puede jugar y cada cuánto usa la máquina su
               memoria según el nivel. Así las reglas se
               cambian en un solo sitio, sin tocar el código
               que las aplica.

   Los TEXTOS no van aquí: viven en src/idiomas/, un archivo
   por idioma (es.js, en.js, fr.js, ro.js, pt.js, it.js).
   El título, el subtítulo y las frases de «Cómo se juega»
   están en es.js, y los demás idiomas se rellenan por
   tandas con las mismas claves; mientras tanto, lo que
   falte sale en español.

   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto, sin espacios ni acentos.
  // Sirve para guardar los ajustes sin mezclarlos con los de
  // otros juegos: cada juego guarda lo suyo con su nombre.
  id: 'piedra-papel-tijera',

  // Las reglas del juego, como configuración.
  reglas: {
    // Ajustes que son reglas: se bloquean mientras hay
    // partida en curso (ajustes.js lee esta lista). El
    // idioma, el tema, el sonido y la ayuda para daltonismo
    // NO son reglas: se pueden cambiar en cualquier momento,
    // también en partida.
    clavesBloqueadas: ['dificultad', 'metaPuntos'],

    // A cuántos puntos se gana la partida: las opciones del
    // ajuste metaPuntos y el valor de fábrica. ajustes.js
    // los lee de aquí, el desplegable de Ajustes se rellena
    // con estas opciones y la frase de «Cómo se juega» las
    // enseña sola.
    metaPuntos: {
      opciones: [3, 5, 10],
      porDefecto: 5
    },

    // Cada cuánto usa la máquina su memoria según el nivel
    // (logica.js lee estos números de aquí). El resto de las
    // veces elige al azar, para que no sea imposible ganarle
    // ni se vuelva previsible ella misma. Fácil: azar puro.
    probabilidadesMemoria: {
      facil: 0,
      medio: 0.45,
      dificil: 0.8
    }
  }
};
