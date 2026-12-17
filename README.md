# Aldoria: Reino de Sombras 
 
Juego listo para GitHub Pages; incluye todas sus ilustraciones. 
 
## Subirlo a GitHub 
1. Descomprime el ZIP. 
2. Crea un repositorio y sube TODOS los archivos y la carpeta assets a su raíz. 
3. Abre Settings → Pages → Deploy from a branch. 
4. Elige main y / (root), guarda y espera a que GitHub muestre el enlace. 
 
No hace falta instalar paquetes ni compilar. También puedes abrir index.html en tu navegador para jugar en solitario. 
 
Las imágenes están incluidas y no dependen de Lovable. Las fuentes de Google y el modo en línea (PeerJS) requieren internet; el juego usa fuentes alternativas si no se cargan. El modo en línea también depende de la conexión y del servicio PeerJS. 
 
## Novedades: aldeanos con llave, castillo libre y dificultad creciente 
- **Cada mundo** tiene un aldeano enjaulado (los ciudadanos de siempre). Al liberarlo salta una **cinemática** y te regala una **llave del castillo**; el aldeano se une al grupo. 
- **Dificultad**: cada nivel tiene más enemigos, más vida, más velocidad y más daño que el anterior. 
- **Castillo del Brujo** (`castle-roam.js`): 16 salas con pasos aleatorios. Tantas salas como llaves de aldeano estarán **cerradas (en rojo)**; cada llave abre una. La **llave de la mazmorra** está en una de esas salas y cambia de sala cada ~85 s mientras nadie la tenga. 
- Al coger la llave de la mazmorra empieza una cuenta atrás de **7 minutos**: todos los jugadores vivos deben reunirse en los Calabozos y el portador abre la puerta. Funciona online. 
- En las cinemáticas el candado es un héroe al azar que no ha elegido nadie del grupo. 
 
### Llaves reales y cinemática del castillo 
- La llave es tu imagen `assets/llave.png`: el aldeano la entrega en la cinemática diciendo **de qué sala es**, cae al suelo y hay que **recogerla** (hace falta para pasar de mundo). Sus llaves aparecen en pantalla con el nombre de la sala; cada una solo abre su puerta. 
- La cinemática de entrada al castillo usa tus fondos: `castle-moon.webp`, `throne-gold.webp` y `ritual.webp`. 
- Los mundos y el castillo son más largos (más enemigos, apariciones más rápidas, salas con guardianes y menos atajos). 
- La llave de cada aldeano se guarda con la partida: al continuar no vuelve a aparecer ni el aldeano ni su llave./
