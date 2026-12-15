# Aldoria: Reino de Sombras

Juego web listo para GitHub Pages; incluye todas sus ilustraciones y funciona sin compilación.

## Novedades de esta versión

- Selección de personaje con personajes disponibles; los aliados IA y las plazas online reciben un personaje distinto al elegido por el jugador cuando hace falta.
- La nueva hoja de 24 personajes medievales se reparte por temática: campesinos en el bosque, comerciantes en el desierto, monjes y sabios en la nieve, aventureros en el volcán y magos, guardias y caballeros en el castillo.
- El castillo usa el atlas de habitaciones proporcionado: salón del trono, biblioteca, galerías, mazmorra, pasillos, laboratorio, patios y otras estancias cambian según la zona.
- Los aldeanos usan sprites transparentes de campesino, aldeana, anciano y guardia inspirados en la referencia, con combinaciones distintas según el mundo.
- Cada uno de los cuatro mundos tiene aldeanos rescatables integrados en la progresión narrativa, con más aldeanos en la mazmorra. Se muestran con el mismo personaje pixel-art de las cinemáticas; basta con acercarse para liberarlos.
- En el castillo, la llave de la mazmorra aparece en una posición aleatoria en cada partida. Cualquier jugador puede recogerla.
- Al conseguir la llave comienza una cuenta atrás de 7 minutos. El grupo debe derrotar a los enemigos, llegar a la puerta de la mazmorra y rescatar a los prisioneros. Si se agota el tiempo, la llave cambia de lugar.
- El modo online usa PeerJS/WebRTC: crea una sala, comparte el código y juega con hasta 8 aventureros. El anfitrión simula la partida y sincroniza la historia, aldeanos, llave, puerta, enemigos y cinemáticas.

## Cómo jugar

Abre `index.html` en un navegador con internet para usar el modo online, o sirve la carpeta con cualquier servidor estático. En GitHub Pages: sube todos los archivos y `assets/` a la raíz de un repositorio, activa **Settings → Pages → Deploy from a branch** y elige `main` y `/ (root)`.

Controles: `W A S D` para moverte, ratón para apuntar y atacar, clic derecho para el poder. En cooperativo local/online se muestran también los controles del segundo jugador.

Las imágenes están incluidas en el proyecto. PeerJS, las fuentes de Google y el modo online requieren conexión a internet.

### Si el online no conecta

Abre el juego desde la misma URL `https://` para ambos jugadores; no abras `index.html` directamente con doble clic. Comprueba que el navegador permita JavaScript, que no haya un bloqueador/VPN bloqueando `cdn.jsdelivr.net` o PeerJS y prueba otra red si aparece un error de red.
