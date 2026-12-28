/* ============================================================
   config.js — LA FICHA DEL JUEGO: PIEDRA, PAPEL O TIJERA
   ------------------------------------------------------------
   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto: los ajustes se guardan con este
  // nombre, sin mezclarse con los de tus otros juegos.
  id: 'piedra-papel-tijera',

  titulo: 'Piedra, papel o tijera',

  subtitulo: 'El de toda la vida, contra la máquina o contra alguien en el mismo teléfono. Gana la partida quien llegue primero a los puntos elegidos.',

  comoSeJuega: [
    'En cada ronda, los dos sacáis a la vez piedra, papel o tijera.',
    'La piedra aplasta la tijera, la tijera corta el papel y el papel envuelve la piedra. Si sacáis lo mismo, empate y nadie suma.',
    'Cada ronda ganada suma un punto en el marcador. Gana la partida quien llegue primero a los puntos elegidos en Ajustes (5 de fábrica; también puede ser a 3 o a 10).',
    'Niveles de la máquina: fácil elige al azar; medio y difícil recuerdan lo que sueles sacar y a veces sacan justo lo que lo vence (difícil, más a menudo). No ve tu jugada de esta ronda, solo las anteriores: si siempre sacas lo mismo, te pillará; varía y vuelve a ser suerte.',
    'En 1 contra 1 local, el Jugador 1 elige en secreto, pasa el teléfono y luego elige el Jugador 2. Nadie ve la jugada del otro antes de tiempo.',
    'La dificultad y los puntos para ganar no se pueden cambiar a mitad de partida; el sonido, el tema y la ayuda para daltonismo, sí.',
    'En Ajustes, la «Ayuda para daltonismo» marca la mano ganadora con ✓ y borde grueso, la perdedora con ✕ y borde discontinuo y el empate con = en las dos, distingue las cajitas del marcador por el borde y señala quién va ganando, para no depender solo del color.'
  ]
};
