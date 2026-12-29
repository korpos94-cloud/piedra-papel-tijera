/* ============================================================
   es.js — LOS TEXTOS EN ESPAÑOL
   ------------------------------------------------------------
   Aquí viven TODOS los textos que ve (o escucha con lector
   de pantalla) el jugador: menú, ajustes, cómo se juega,
   la partida, los carteles y «pasa el teléfono».

   Cada texto tiene una clave (p. ej. 'menu.ajustes') y el
   resto del juego pide el texto por su clave, nunca lo
   escribe suelto. Así, para traducir el juego basta con
   rellenar el archivo de ese idioma con las mismas claves.

   El español es el idioma de respaldo: si a otro idioma le
   falta un texto, ese texto sale en español mientras tanto.

   Algunos textos llevan huecos entre llaves, como {meta}:
   el juego rellena el hueco con el número o el nombre que
   toque en cada momento.
   ============================================================ */

window.IDIOMAS_JUEGO = window.IDIOMAS_JUEGO || {};

window.IDIOMAS_JUEGO.es = {
  codigo: 'es',
  nombre: 'Español',
  textos: {
    // Nombre e identidad del juego
    'juego.titulo': 'Piedra, papel o tijera',
    'version.etiqueta': 'Versión {numero}',
    'juego.subtitulo': 'El de toda la vida, contra la máquina o contra alguien en el mismo teléfono. Gana la partida quien llegue primero a los puntos elegidos.',
    'juego.descripcion': 'Piedra, papel o tijera: contra la máquina o 1 contra 1 local, gratis y sin conexión',

    // Menú de inicio
    'menu.jugarMaquina': 'Jugador contra máquina',
    'menu.dificultadMaquina': 'Dificultad de la máquina',
    'menu.jugarLocal': '1 contra 1 local',
    'menu.jugarOnline': '1 contra 1 online',
    'menu.proximamente': 'Próximamente',
    'menu.ajustes': 'Ajustes',
    'menu.comoSeJuega': 'Cómo se juega',

    // Dificultades (menú, ajustes y barra de partida)
    'dificultad.facil': 'Fácil',
    'dificultad.medio': 'Medio',
    'dificultad.dificil': 'Difícil',

    // Pantalla de ajustes
    'ajustes.titulo': 'Ajustes',
    'ajustes.idioma': 'Idioma',
    'ajustes.tema': 'Tema visual',
    'ajustes.sonidos': 'Sonidos',
    'ajustes.daltonismo': 'Ayuda para daltonismo',
    'ajustes.volumen': 'Volumen',
    'ajustes.dificultadRegla': 'Dificultad (regla)',
    'ajustes.metaRegla': 'Puntos para ganar (regla)',
    'ajustes.metaPuntos': '{puntos} puntos',
    'ajustes.notaBloqueo': 'La dificultad y los puntos para ganar están bloqueados mientras hay partida en curso.',

    // Temas visuales
    'tema.clasico': 'Clásico',
    'tema.oscuro': 'Oscuro',
    'tema.claro': 'Claro',

    // Botones que se repiten
    'comun.volver': 'Volver',
    'comun.salir': 'Salir',
    'comun.vale': 'Vale',

    // Cómo se juega (una frase por línea; los números de la
    // meta salen de las reglas de config.js)
    'comoSeJuega.titulo': 'Cómo se juega',
    'comoSeJuega.linea1': 'En cada ronda, los dos sacáis a la vez piedra, papel o tijera.',
    'comoSeJuega.linea2': 'La piedra aplasta la tijera, la tijera corta el papel y el papel envuelve la piedra. Si sacáis lo mismo, empate y nadie suma.',
    'comoSeJuega.linea3': 'Cada ronda ganada suma un punto en el marcador. Gana la partida quien llegue primero a los puntos elegidos en Ajustes ({metaPorDefecto} de fábrica; también puede ser a {otrasMetas}).',
    'comoSeJuega.linea4': 'Niveles de la máquina: fácil elige al azar; medio y difícil recuerdan lo que sueles sacar y a veces sacan justo lo que lo vence (difícil, más a menudo). No ve tu jugada de esta ronda, solo las anteriores: si siempre sacas lo mismo, te pillará; varía y vuelve a ser suerte.',
    'comoSeJuega.linea5': 'En 1 contra 1 local, el Jugador 1 elige en secreto, pasa el teléfono y luego elige el Jugador 2. Nadie ve la jugada del otro antes de tiempo.',
    'comoSeJuega.linea6': 'La dificultad y los puntos para ganar no se pueden cambiar a mitad de partida; el idioma, el sonido, el tema y la ayuda para daltonismo, sí.',
    'comoSeJuega.linea7': 'En Ajustes, la «Ayuda para daltonismo» marca la mano ganadora con ✓ y borde grueso, la perdedora con ✕ y borde discontinuo y el empate con = en las dos, distingue las cajitas del marcador por el borde y señala quién va ganando, para no depender solo del color.',
    'comoSeJuega.linea8': 'El idioma se elige en Ajustes y se puede cambiar también en mitad de partida, sin perderla. De momento el español está completo y los demás idiomas están preparados: lo que aún no esté traducido saldrá en español.',

    // Jugadores
    'jugadores.tu': 'Tú',
    'jugadores.maquina': 'La máquina',
    'jugadores.jugador1': 'Jugador 1',
    'jugadores.jugador2': 'Jugador 2',

    // Las tres jugadas, en palabras (con mayúscula para
    // enseñarlas bajo la mano y en minúscula dentro de frases)
    'jugadas.piedra': 'Piedra',
    'jugadas.papel': 'Papel',
    'jugadas.tijera': 'Tijera',
    'jugadas.piedraMinuscula': 'piedra',
    'jugadas.papelMinuscula': 'papel',
    'jugadas.tijeraMinuscula': 'tijera',

    // Por qué gana cada jugada, para contarlo al revelar
    'frase.piedra': 'La piedra aplasta la tijera',
    'frase.papel': 'El papel envuelve la piedra',
    'frase.tijera': 'La tijera corta el papel',

    // Pantalla de partida
    'partida.titulo': 'Partida',
    'partida.modoLocal': '👥 1 contra 1 local · a {meta} puntos',
    'partida.modoMaquina': '🤖 Contra la máquina · {dificultad} · a {meta} puntos',
    'partida.contra': 'contra',
    'partida.siguienteRonda': 'Siguiente ronda',
    'partida.otraPartida': 'Jugar otra partida',

    // Marcador y su nombre para el lector de pantalla
    'marcador.empates': 'Empates',
    'marcador.texto': 'Marcador: {nombreUno} {uno}, {empates} empates, {nombreDos} {dos}.',
    'marcador.meta': 'Gana la partida quien llegue a {meta} puntos.',

    // Botones de elección y estado de cada mano
    'elecciones.ariaLabel': 'Elige tu jugada',
    'elecciones.elegir': '{jugador}: elegir {jugada}',
    'estado.sinElegir': 'Aún sin elegir',
    'estado.secreto': 'Ya ha elegido (secreto)',
    'estado.sacando': 'Sacando…',

    // Mensajes de la partida
    'mensajes.eligeMaquina': 'Elige piedra, papel o tijera. Gana la partida quien llegue a {meta} puntos.',
    'mensajes.eligeJugador1Secreto': 'Jugador 1, elige en secreto: piedra, papel o tijera.',
    'mensajes.jugador1YaEligio': 'Jugador 1 ya ha elegido.',
    'mensajes.eligeJugador2': 'Jugador 2, elige: piedra, papel o tijera.',
    'mensajes.cuenta': 'Piedra, papel o… ¡tijera!',
    'mensajes.empate': 'Empate: los dos habéis sacado {jugada}.',
    'mensajes.ganaJugador1Ronda': 'Gana Jugador 1 la ronda.',
    'mensajes.ganaJugador2Ronda': 'Gana Jugador 2 la ronda.',
    'mensajes.ganasRonda': '¡Ganas la ronda!',
    'mensajes.ganaMaquinaRonda': 'Gana la máquina la ronda.',
    'mensajes.eligeOtraVez': 'Elige otra vez.',
    'mensajes.siguienteRonda': 'Siguiente ronda.',

    // Fin de la partida (cartel y anuncio)
    'fin.tituloTu': '¡Has ganado la partida! 🎉',
    'fin.tituloMaquina': 'La máquina gana la partida 🤖',
    'fin.tituloJugador': '¡Gana {jugador} la partida! 🎉',
    'fin.detalle': 'Marcador final: {nombreUno} {uno} – {empates} empates – {dos} {nombreDos}.',

    // «Pasa el teléfono» (1 contra 1 local)
    'pasarTelefono.titulo': 'Pasa el teléfono',
    'pasarTelefono.texto': 'Pasa el teléfono a {jugador}',
    'pasarTelefono.listo': 'Ya estoy, ¡a jugar!'
  }
};
