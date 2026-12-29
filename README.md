# Piedra, papel o tijera

Minijuego completo, hecho sobre la **base común** de la tanda 6
(`06-base-comun/plantilla-juego`): menú, ajustes guardados, temas,
sonidos sin archivos, carteles que salen una sola vez, manifest y
service worker para jugar sin conexión, y diseño que encaja en el
teléfono en vertical y en horizontal. Es un juego **sin tablero**:
sirve para comprobar que la base vale también para juegos así.

Publicado en https://korpos94-cloud.github.io/piedra-papel-tijera/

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
- **Idiomas**: selector en Ajustes con español, inglés, francés,
  rumano, portugués e italiano (cada uno con su nombre nativo). La
  primera vez se detecta el idioma del teléfono y después manda el
  guardado. Se puede cambiar en mitad de partida sin perderla y
  sin revelar la elección secreta del 1 contra 1 local. De momento
  el **español está completo** y los demás están preparados pero
  vacíos: lo que aún no esté traducido sale en español, sin
  traducciones inventadas ni a medias.
- **Ajustes guardados**: idioma, tema, sonidos, ayuda para
  daltonismo, volumen, dificultad y puntos para ganar. La
  dificultad y los puntos se bloquean durante la partida; el
  idioma, el sonido, el tema y la ayuda para daltonismo se pueden
  cambiar siempre, también en mitad de partida desde el botón
  «Ajustes» de la partida. Los ajustes guardados de versiones
  anteriores se conservan tal cual.
- **Accesibilidad**, como en el resto de tus juegos: ayuda para
  daltonismo guardada y cambiable en mitad de partida (símbolos y
  bordes además de color: ✓ en la mano ganadora, ✕ en la
  perdedora, = en el empate, 🔒 en la elección secreta ya hecha,
  cajitas del marcador distinguidas por el borde y marco con ✓
  para quien va ganando), la elección de cada jugador escrita en
  palabras bajo su mano, botones con nombre claro para lector de
  pantalla, anuncios del resultado de cada ronda y de la partida
  (aria-live), foco visible y que va al cartel de fin y al «pasa
  el teléfono», y respeto a «menos movimiento» del teléfono.
  Nada se distingue solo por el color: el resultado también va en
  palabras en el mensaje y en el marcador.

## Cómo está hecho (para aprender)

```
piedra-papel-tijera/
├── index.html            Las pantallas, las manos y los botones.
├── manifest.json         La ficha para instalarlo en el teléfono.
├── service-worker.js     La copia para jugar sin conexión (caché v3).
├── icons/                Iconos SVG propios (piedra, papel y tijera).
└── src/
    ├── css/
    │   ├── base.css      De la base común: menú y temas.
    │   └── juego.css     Manos, marcador y animación.
    ├── idiomas/          Los textos, un archivo por idioma.
    │   ├── es.js         Español completo (el de respaldo).
    │   └── en/fr/ro/pt/it.js  Preparados, aún vacíos.
    └── js/
        ├── config.js     Identidad y reglas como configuración.
        ├── idiomas.js    El motor de idiomas de la base común.
        ├── logica.js     ⭐ Las reglas puras, sin pantalla.
        ├── juego.js      Rondas, marcador y toques en pantalla.
        ├── ajustes.js    De la base común, con meta y daltonismo.
        ├── sonidos.js    De la base común.
        ├── pantallas.js  De la base común.
        └── app.js        De la base común, con los mismos ajustes.
```

La idea clave: **las reglas están separadas de la pantalla**
(`logica.js` no sabe nada de botones). Gracias a eso se pueden
probar solas miles de veces sin abrir el juego: las pruebas de la
tanda (`../pruebas.mjs`) comprueban las 9 combinaciones, que la
máquina difícil pilla las costumbres pero no hace trampa contra un
jugador que varía, que los marcadores de miles de partidas
simuladas cuadran, y que el idioma se puede cambiar en mitad de
partida sin perderla ni revelar la elección secreta.

Las **reglas viven como configuración** en `config.js`: qué
ajustes se bloquean en partida (`dificultad` y `metaPuntos`), las
opciones de puntos para ganar (3, 5, 10; 5 de fábrica) y cada
cuánto usa la máquina su memoria según el nivel (fácil 0, medio
0,45, difícil 0,8). `ajustes.js`, `logica.js`, el desplegable de
la meta y la frase de «Cómo se juega» leen esos números de ahí:
para cambiar una regla basta tocar `config.js`.

Los **textos viven en `src/idiomas/`**, un archivo por idioma con
las mismas claves. El resto del juego pide cada texto por su
clave (`Idiomas.t('menu.ajustes')`) y nunca lo escribe suelto.
Para traducir el juego basta rellenar el archivo de ese idioma;
mientras falte un texto, sale en español. Al cambiar el idioma,
`app.js` repinta menú, ajustes y «cómo se juega», y `juego.js`
reconstruye los textos de la partida desde su estado (fase,
marcador, última ronda ya revelada): por eso la elección secreta
sin revelar nunca se pinta al repintar.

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
- Las traducciones a inglés, francés, rumano, portugués e
  italiano están preparadas (archivos y selector) pero aún sin
  rellenar: hasta entonces esos idiomas se ven en español.

## Versión visible y memoria sin conexión

En la esquina inferior derecha se ve en pequeño la versión
que se está jugando, también con lector de
pantalla («Versión» y su número). El número vive en un único sitio,
`src/js/version.js`: de ahí salen el indicador y el nombre de
la caché sin conexión. Para publicar cualquier arreglo
futuro basta subir ese número; no hay que tocar el indicador
ni la caché a mano.

## Cómo se numeran las versiones

Este juego usa el sistema de versiones de tres números, como los
programas serios. La versión se ve en pequeño en la esquina inferior
derecha de la pantalla y su única fuente es `src/js/version.js`.

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

El historial de qué lleva cada versión está en
[CHANGELOG.md](CHANGELOG.md). Aparte va un contador interno e
invisible (`CACHE_BUILD` en `version.js`) que solo renueva la
memoria sin conexión en cada subida, para que el teléfono descargue
siempre el juego nuevo entero.

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v4» interna. Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.4.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.
