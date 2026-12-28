# Piedra, papel o tijera

Minijuego completo, hecho sobre la **base común** de la tanda 6
(`06-base-comun/plantilla-juego`): menú, ajustes guardados, temas,
sonidos sin archivos, carteles que salen una sola vez, manifest y
service worker para jugar sin conexión, y diseño que encaja en el
teléfono en vertical y en horizontal. Es un juego **sin tablero**:
sirve para comprobar que la base vale también para juegos así.

## Qué trae

- **Contra la máquina** con tres niveles:
  - *Fácil*: elige al azar, sin memoria.
  - *Medio*: recuerda lo que sueles sacar y casi la mitad de las
    veces saca justo lo que lo vence.
  - *Difícil*: usa esa memoria casi siempre. Si repites siempre la
    misma jugada, te pillará; si varías al azar, gana un tercio de
    las rondas como todo el mundo. **No ve tu jugada de esta ronda**,
    solo las anteriores.
- **1 contra 1 local** en el mismo teléfono, con elección secreta:
  el Jugador 1 elige, se tapa la pantalla con «pasa el teléfono» y
  luego elige el Jugador 2.
- **Online bloqueado «Próximamente»**, como en tus otros juegos,
  hasta prepararlo de verdad (servidor y cuentas son decisiones
  tuyas).
- **Marcador** de rondas ganadas y empates. Gana la partida quien
  llegue primero a los puntos elegidos en Ajustes (3, 5 o 10; 5 de
  fábrica). Al terminar sale el cartel de fin una sola vez y se
  puede jugar otra partida sin salir al menú.
- **Animación breve** en cada ronda: los puños se agitan cerrados
  («piedra, papel o… ¡tijera!») y luego las dos manos se abren a la
  vez, con la mano ganadora señalada. Si tu teléfono pide menos
  movimiento, no hay sacudida de puños y la espera se acorta.
- **Ajustes guardados**: tema, sonidos, ayuda para daltonismo,
  volumen, dificultad y puntos para ganar. La dificultad y los
  puntos se bloquean durante la partida; el sonido, el tema y la
  ayuda para daltonismo se pueden cambiar siempre, también en
  mitad de partida desde el botón «Ajustes» de la partida.
- **Accesibilidad**, como en el resto de tus juegos: ayuda para
  daltonismo (símbolos y bordes además de color: ✓ en la mano
  ganadora, ✕ en la perdedora, = en el empate, 🔒 en la elección
  secreta ya hecha, cajitas del marcador distinguidas por el
  borde y marco con ✓ para quien va ganando), la elección de cada
  jugador escrita en palabras bajo su mano, botones con nombre
  claro para lector de pantalla, anuncios del resultado de cada
  ronda y de la partida (aria-live) y respeto a «menos movimiento»
  del teléfono.

## Cómo está hecho (para aprender)

```
piedra-papel-tijera/
├── index.html            Las pantallas, las manos y los botones.
├── manifest.json         La ficha para instalarlo en el teléfono.
├── service-worker.js     La copia para jugar sin conexión.
├── icons/                Iconos SVG propios (piedra, papel y tijera).
└── src/
    ├── css/
    │   ├── base.css      De la base común: menú y temas.
    │   └── juego.css     Manos, marcador y animación.
    └── js/
        ├── config.js     Nombre del juego y «Cómo se juega».
        ├── logica.js     ⭐ Las reglas puras, sin pantalla.
        ├── juego.js      Rondas, marcador y toques en pantalla.
        ├── ajustes.js    De la base común, con un ajuste nuevo (abajo).
        ├── sonidos.js    De la base común.
        ├── pantallas.js  De la base común.
        └── app.js        De la base común, con el mismo ajuste nuevo.
```

La idea clave: **las reglas están separadas de la pantalla**
(`logica.js` no sabe nada de botones). Gracias a eso se pueden
probar solas miles de veces sin abrir el juego: las pruebas de la
tanda (`../pruebas.mjs`) comprueban las 9 combinaciones, que la
máquina difícil pilla las costumbres pero no hace trampa contra un
jugador que varía, y que los marcadores de miles de partidas
simuladas cuadran.

El único cambio en archivos de la base es el ajuste nuevo
**`metaPuntos`** (puntos para ganar: 3, 5 o 10), añadido en
`ajustes.js` igual que la dificultad (valor de fábrica, valores
válidos, regla bloqueada en partida) con su fila en `index.html` y
su conexión en `app.js`. Así se añade cualquier ajuste nuevo a un
juego de la base.

Un detalle que garantiza que la máquina no hace trampa: en
`juego.js` la máquina elige **antes** de apuntar tu jugada en el
historial, y `logica.js` solo recibe las jugadas anteriores. El
orden de esas dos líneas es la garantía.

## Probarlo en local

```
cd piedra-papel-tijera
python3 -m http.server 8000
```

y abrir `http://localhost:8000` en el navegador. (El service worker
solo funciona servido por http, no abriendo el archivo suelto.)

## Pendiente conocido

- El icono de iPhone (`apple-touch-icon`) tiene que ser PNG; se
  añadirá cuando haya una vía de subida binaria, igual que en el
  dominó. Para Play Store también hará falta un PNG de 512.
- El marcador vive mientras estás en la partida: salir al menú y
  volver a entrar empieza una partida nueva. Guardar un marcador
  histórico entre visitas se puede añadir si lo quieres.
