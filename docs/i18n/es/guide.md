# Guía de Grip
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="../cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="../da/guide.md">🇩🇰&nbsp;Dansk</a> ·
  <a href="../de/guide.md">🇩🇪&nbsp;Deutsch</a> ·
  <a href="../et/guide.md">🇪🇪&nbsp;Eesti</a> ·
  <a href="guide.md">🇪🇸&nbsp;Español</a> ·
  <a href="../fr/guide.md">🇫🇷&nbsp;Français</a> ·
  <a href="../hr/guide.md">🇭🇷&nbsp;Hrvatski</a> ·
  <a href="../it/guide.md">🇮🇹&nbsp;Italiano</a> ·
  <a href="../lv/guide.md">🇱🇻&nbsp;Latviešu</a> ·
  <a href="../lt/guide.md">🇱🇹&nbsp;Lietuvių</a> ·
  <a href="../hu/guide.md">🇭🇺&nbsp;Magyar</a> ·
  <a href="../mt/guide.md">🇲🇹&nbsp;Malti</a> ·
  <a href="../nl/guide.md">🇳🇱&nbsp;Nederlands</a> ·
  <a href="../nb/guide.md">🇳🇴&nbsp;Norsk</a> ·
  <a href="../pl/guide.md">🇵🇱&nbsp;Polski</a> ·
  <a href="../pt-BR/guide.md">🇧🇷&nbsp;Português&nbsp;(Brasil)</a> ·
  <a href="../pt-PT/guide.md">🇵🇹&nbsp;Português&nbsp;(Portugal)</a> ·
  <a href="../ro/guide.md">🇷🇴&nbsp;Română</a> ·
  <a href="../sk/guide.md">🇸🇰&nbsp;Slovenčina</a> ·
  <a href="../sl/guide.md">🇸🇮&nbsp;Slovenščina</a> ·
  <a href="../fi/guide.md">🇫🇮&nbsp;Suomi</a> ·
  <a href="../sv/guide.md">🇸🇪&nbsp;Svenska</a> ·
  <a href="../vi/guide.md">🇻🇳&nbsp;Tiếng&nbsp;Việt</a> ·
  <a href="../tr/guide.md">🇹🇷&nbsp;Türkçe</a> ·
  <a href="../el/guide.md">🇬🇷&nbsp;Ελληνικά</a> ·
  <a href="../bg/guide.md">🇧🇬&nbsp;Български</a> ·
  <a href="../uk/guide.md">🇺🇦&nbsp;Українська</a> ·
  <a href="../ko/guide.md">🇰🇷&nbsp;한국어</a> ·
  <a href="../ja/guide.md">🇯🇵&nbsp;日本語</a> ·
  <a href="../zh-Hans/guide.md">🇨🇳&nbsp;简体中文</a> ·
  <a href="../zh-Hant/guide.md">🇹🇼&nbsp;繁體中文</a>
</p>

<p align="center">
  <sub>Esta página se tradujo automáticamente. ¿Algo suena raro? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=es&where=guide">Avísanos</a></sub>
</p>
<!-- /languages -->

Todo lo que hace Grip, en un solo archivo: las capturas y las grabaciones, las presentaciones, el acabado automático, el editor, el aspecto, la exportación, la privacidad, los atajos, los agentes, cómo funciona y cómo compilarlo.
La versión corta es el [README](README.md).

## Captura con un solo atajo
<!-- en capture-in-one-keystroke 1779d456f672 -->

Pulsa tu atajo, que puede ser incluso el de captura de macOS, o haz clic en el icono de la barra de menús.
La pantalla se congela bajo la capa de Grip, en el último modo que usaste.
Arrastra para marcar un área, o haz clic en la última, que sigue marcada.
Cópiala o grábala, y antes de copiar, dibuja directamente en la pantalla congelada.

Grip espera en la barra de menús, así que la capa aparece **8 ms** después de tu atajo.
Eso es 12 veces más rápido que el parpadeo más veloz (unos 100 ms) y 2 veces más rápido que un aleteo de colibrí (unos 20 ms), y en un solo latido en reposo (unos 0,8 s) cabe cien veces.
La imagen congelada llega unos 100 ms después: es lo que tarda macOS en entregar la imagen de una pantalla.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="La capa de captura de Grip sobre una pantalla congelada: un área de una app web con un recuadro rojo alrededor del campo Project name, una flecha roja con el texto “Name it, then create” que señala el botón Create project, un subrayado amarillo hecho con el lápiz bajo el título y dos nombres de proyecto pixelados. Al lado del área hay una barra con flecha, rectángulo, lápiz, texto, pixelado y seis colores, y debajo, otra barra ofrece Copy ⌘C.">
</p>

<p align="center">
  <sub>Un atajo, unos trazos y ⌘C, y la captura ya está en el portapapeles.</sub>
</p>

- **Grábala.** Pulsa **↩︎** y, tras una cuenta atrás 3-2-1, empieza la grabación.
  La cuenta atrás te dice si el zoom automático está activado, y con **Z** lo cambias.
  Con el botón de origen eliges una pantalla entera, una ventana, un área, o un iPhone o iPad por USB, y el botón muestra lo último que elegiste.
  Deja el iPhone o iPad en la misma posición durante toda la grabación: si lo giras a la mitad, a partir de ahí el vídeo se ve de lado.
  Al lado, la cámara, el micrófono y el audio del sistema tienen un icono cada uno.
  El audio del sistema es todo lo que suena en tus otras apps, así que las voces de una llamada también se graban.
- **O haz una captura.** **⌘C** copia el área al momento, y **Guardar en el escritorio**, en la tarjeta que sale después, la guarda como archivo.
  Si estás eligiendo una pantalla o una ventana, **⌘C** copia eso, y una ventana sale sola, con las esquinas transparentes.
  Si la copias o la guardas desde aquí, la captura conserva los colores Display P3 que usa macOS.
  Los vídeos salen en sRGB, y también una captura que arreglas en el editor.
- **Antes, anótala.** Flecha, rectángulo, lápiz y texto en seis colores, y pixelado, cada uno con su tecla (**A R P T B**).
  El lápiz dibuja trazos suaves, más finos cuanto más rápido vas, o según cuánto aprietas si usas un lápiz digital.
  Para curvar una flecha, arrastra el punto que tiene en medio.
  Los recuadros, los textos y las partes pixeladas se mueven arrastrándolos, y cada trazo se puede deshacer.
  En cuanto eliges una herramienta, **↩︎** también copia la captura: lo que dibujas aquí no pasa a una grabación.
- **Dale el tamaño exacto.** Arrastra los tiradores, escribe un tamaño, fija 16:9, 4:3, 1:1 o 9:16, o pon una ventana a un tamaño predefinido.
  El tamaño de un área va en píxeles.
  Los tamaños predefinidos de una ventana van en puntos: 1280 × 720 sale a 2560 × 1440 píxeles en una pantalla Retina.
  Para cambiar el tamaño de una ventana, Grip necesita “System & App Protection Override” (“Accesibilidad” antes de macOS 27).
  De macOS 27.0 a 27.2, ese permiso se llama “Control de dispositivos y acceso a datos”.
  Unas líneas dividen el área en tercios mientras ajustas el tamaño.
  Otras, azules, miden en píxeles el espacio que queda entre los lados que arrastras y lo que hay en la pantalla, y **⇧** en una esquina iguala los dos lados.
  Mantén pulsada **Z** y una lupa de cristal amplía los píxeles a los que apuntas.
  Lleva un área hasta el borde de la pantalla, y la pantalla se echa atrás, así que una ventana pegada al borde tiene su margen en la captura.
- **Una barra de herramientas que te sigue.** Va detrás del cursor a la pantalla en la que trabajas, y si señalas un botón, te dice su nombre, y su tecla si la tiene.

### Mientras grabas
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="El borrador de una landing sobre un fondo de pantalla de seda negra con una luz que va del azul al naranja: aparece ⌥⇧⌘D dibujado como teclas, un trazo rojo rodea el titular “Get paid in days, not weeks.”, una flecha baja hasta el botón Start free trial y una línea subraya el precio de $24. La vista se aleja hasta mostrar la página entera, y los trazos se desvanecen.">
  </picture>
</p>

<p align="center">
  <sub>Dibuja en la pantalla con ⌥⇧⌘D mientras grabas.
  Los trazos se borran solos.</sub>
</p>

- **La cámara, el micrófono y el audio del sistema con el mismo reloj**, así que la voz y los labios van a la par durante horas.
- **Una burbuja con tu imagen** justo debajo de la cámara, para que mires a la lente.
  Se desvanece cuando la señalas, la arrastras adonde quieras y no sale en el vídeo: el sitio de la cámara en el vídeo lo eliges al editar.
- **Dibuja en la pantalla** con **⌥⇧⌘D**.
  Los trazos se borran en la pantalla igual que se borrarán en el vídeo.
- **Notas del orador** en un teleprompter que solo ves tú, y que avanza solo.
- **Grip no sale en la imagen.** Sus ventanas no aparecen nunca en la grabación, y los iconos del escritorio también se pueden ocultar.
  Con varias pantallas, los controles se abren donde estaba la barra de herramientas, y ahí se quedan aunque el ratón se vaya a otra.
- **Pausa, reanuda o elimina** una grabación desde los controles de grabación, la barra de menús o un atajo.
  **Repetir** es un botón de los controles.
  Tanto para repetir como para eliminar, Grip te pregunta antes de que pierdas la grabación.
- **Avisos que importan.** Si el micrófono se queda en silencio o se desconecta, Grip te lo dice antes de que la grabación se eche a perder.

### Presenta en una llamada
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip presenta en una pantalla compartida: un panel de ingresos congelado bajo la barra de presentación, que tiene Capture, los fondos Frozen, Blank y Live, las herramientas de dibujo con el lápiz elegido, seis colores, deshacer y borrar. Un trazo rojo rodea el salto en la gráfica de crecimiento del MRR, una flecha roja lo señala desde las palabras “Launch day” y una línea amarilla subraya los $84,210 de MRR.">
</p>

<p align="center">
  <sub>Presenta en una llamada: la pantalla se congela, y ya tienes el lápiz a mano.</sub>
</p>

Comparte la pantalla, pulsa tu atajo y haz clic en **Presentar** en la barra de herramientas.
La pantalla en la que está el cursor se congela y ya tienes el lápiz a mano, así que dibujas al momento para quienes están mirando.

- **Tres fondos.** Dibuja en la pantalla tal como estaba (**1**), en una pizarra en blanco (**2**) o en la pantalla en vivo (**3**).
  Cada uno conserva su propio dibujo y se deshace por separado, y al cambiar, uno se funde con el otro.
  Si vuelves de la pantalla en vivo a la congelada, Grip congela la pantalla tal como está en ese momento, sin nada dibujado.
- **Las herramientas de las capturas.** Flecha, rectángulo, lápiz y texto en seis colores, y pixelado (**A R P T B**), además de una goma (**E**) que quita cada forma por la que pasa.
  El pixelado necesita píxeles debajo, así que funciona en la pantalla congelada.
  **Borrar todo** lo quita todo de una vez, y si lo deshaces, vuelve.
- **La pantalla en vivo sigue siendo tuya.** Ahí los trazos se borran solos a los pocos segundos, como en una grabación.
  Elige el puntero (**V**), y tus apps vuelven a recibir el ratón y las teclas, debajo de la barra.
  Si entonces pulsas **P**, la tecla va a tu app, así que para volver a dibujar haz clic en el lápiz de la barra.
- **Una barra que se puede mover.** Arrástrala por el tirador de su extremo izquierdo.
  En cada pantalla se queda donde la dejaste, y si la sueltas cerca de su primer sitio, vuelve a él.
- **De vuelta a las capturas.** **Capturar**, en la barra, abre la barra de herramientas, y la presentación se cierra con tu atajo o con el botón de cerrar de la barra.
  **Esc** también la cierra, menos en la pantalla en vivo con el puntero: esa tecla la recibe tu app, así que elige antes una herramienta de la barra.

Cuando otra app comparte tu pantalla, el botón **Presentar** de la barra de herramientas dice “Se está compartiendo tu pantalla”.
Grip nunca empieza una presentación por su cuenta: la abres tú, así que decides tú.
Grip deja sus ventanas fuera de tus grabaciones, pero una presentación está para que la vean, así que la app que comparte tu pantalla la muestra.

### Y compártelo sin perder el hilo
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Cada grabación acaba en una tarjeta pequeña:

- **Copiar** un MP4 de menos de 20 MB, listo para pegar.
  Para que quepa, una grabación más larga baja a 30 fps, y después a una imagen más pequeña.
  A partir de unos 11 minutos, una grabación ancha ya no cabe, y Grip te lo dice: acórtala, o expórtala sin límite de tamaño.
- **GIF** de menos de 10 MB, a la medida de los README y los issues de GitHub.
- **Enlace** a una página para compartir que funciona incluso antes de que termine la subida.
- **Editar** para abrir el editor completo.

En cuanto **Copiar** o **GIF** ha creado el archivo, arrastra la miniatura a otra app para soltarlo ahí.
Una captura se arrastra desde el primer momento.
**Recientes**, en la barra de menús, vuelve a abrir tus últimas cien capturas y grabaciones y tus proyectos recientes, con miniaturas y ordenados por fecha.

La tarjeta de una captura también tiene **Editar**, para arreglarla antes de publicarla.
La captura se abre en el editor con el mismo aspecto con el que empiezan las grabaciones nuevas.
Elige un preset, un fondo de pantalla, el margen, las esquinas, una sombra y una forma: 16:9, 4:5, 1:1 o 9:16.
“Auto” y 16:9 muestran entera una captura ancha, y en las otras tres sus lados quedan fuera, a menos que elijas **Encajar** en **Recortar**.
Ahí también dibujas más flechas, recuadros y texto, y mueves los que ya dibujaste en la capa.
**⌘C** copia la imagen y **⌘S** la guarda en el escritorio, con el tamaño de la propia captura, hasta 8000 px en el lado largo.
Suelta cualquier PNG sobre Grip y haz lo mismo con él.

## Queda bien sin que toques nada
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Un panel de ingresos sobre un fondo de pantalla de seda negra con una luz que va del azul al naranja: una lupa de cristal sigue el cursor por la gráfica de crecimiento del MRR y amplía la etiqueta de cada día, sube hasta las cifras Net new MRR y MRR, y luego amplía el botón Export CSV mientras pasa a Exported.">
  </picture>
</p>

<p align="center">
  <sub>Una lupa de cristal amplía un punto y deja a la vista el resto del panel.</sub>
</p>

- **Zoom automático.** Actívalo en Ajustes, y tus clics y lo que escribes se convierten en zooms.
  Está desactivado hasta que tú lo activas: una grabación se ve tal como la hiciste.
  Elige un estilo: la cámara se acerca a lo que haces, una lupa de cristal lo amplía sin que la imagen se mueva, o las dos cosas.
  En el estilo de cámara, la vista se queda quieta dentro de un zoom, y un clic suelto no tiene zoom.
  Elige una intensidad, “Sutil”, “Media” o “Alta”, según lo grande que quieras ver el texto en el vídeo.
  Grip calcula cuánto acercarse a partir del tamaño de la pantalla que grabas, para un texto de 13 pt, el tamaño normal en el Mac.
  Donde ese texto ya se lee bien, como suele pasar en una ventana pequeña, no hay zoom.
  Grip no mide el texto de tu app, así que si el tuyo es más pequeño, pulsa `Z` en el editor para añadir un zoom.
  Cada zoom es un elemento normal de la línea de tiempo, y puedes moverlo, cambiar su duración o desactivarlo.
  Elige un movimiento suave, o uno ágil que se asienta enseguida.
- **Una lupa de cristal.** Amplía un punto y deja a la vista el resto de la pantalla.
  La lupa se queda quieta sobre lo que haces, o sigue el cursor por una gráfica o una línea de texto.
  Dobla la imagen como el cristal de verdad, y si prefieres que se estire, la haces elástica.
  Elige su tamaño, y cada zoom que añadas tendrá el último aspecto que elegiste.
- **Texto nítido de cerca.** El texto que acercas se ve nítido, en la vista previa y en la exportación, sin activar nada.
- **Un cursor que da gusto mirar.** Se dibuja a partir de los eventos: se mueve con suavidad, pasa justo por cada clic, se oculta cuando está quieto y lleva desenfoque de movimiento.
  Cada clic lanza un pulso por la propia pantalla, que también se nota en la lupa y en los zooms.
  O elige una onda de luz, un círculo suave o un anillo de enfoque que se cierra sobre el clic, y además sonidos de clic, un cursor más grande o un círculo, como en una pantalla táctil.
- **Las teclas que pulsas, dibujadas en el vídeo.** Los atajos aparecen como teclas de macOS, según la distribución de tu teclado.
  Las letras que escribes no salen nunca, y los atajos de una sola letra tampoco.
  Mantén pulsada **⇧**, **⌥** o **⌘** al hacer clic, y el vídeo también lo muestra.
  Permite “System & App Protection Override” para que Grip oiga tus teclas: sin ese permiso no se dibuja ninguna, y escribir no crea zooms.
  Lo que escribes en un campo de contraseña no se muestra nunca.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Una lista de lanzamiento titulada Relay 2.0 launch: mientras una voz la va contando, unos subtítulos grandes, palabra por palabra, dicen “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” y “Pricing page, done.”, cada punto se marca y la barra de progreso se llena. Después sale “And…”, se marca el último punto, Go live, y el estado pasa a Live.">
  </picture>
</p>

<p align="center">
  <sub>Con subtítulos palabra por palabra, el vídeo se entiende incluso sin sonido.</sub>
</p>

- **Subtítulos escritos en tu Mac.** NVIDIA Parakeet v3 transcribe 25 idiomas europeos en tu Mac, con el momento exacto de cada palabra.
  Pulsa **Transcribir** en la pestaña Subtítulos del editor, y salen en la vista previa y en el MP4.
  Elige si van por líneas o palabra por palabra, y si aparecen con un fundido o deslizándose.
  La pestaña Transcripción también transcribe, pero no activa los subtítulos: eso lo hace **Mostrar subtítulos**, en la pestaña Subtítulos.
  Los 25 idiomas son alemán, búlgaro, checo, croata, danés, eslovaco, esloveno, español, estonio, finés, francés, griego, húngaro, inglés, italiano, letón, lituano, maltés, neerlandés, polaco, portugués, rumano, ruso, sueco y ucraniano.
- **Una voz como de estudio.** DeepFilterNet3 quita el ruido de fondo en tu Mac, un de-esser suaviza las eses fuertes y un nivelador hace, poco a poco, que se oiga lo que dices en voz baja.
  Tu voz suena a -14 LUFS, como los vídeos de internet, con un limitador para que nada sature.
- **Una imagen limpia, y tú decides.** Las grabaciones nuevas muestran la pantalla de borde a borde.
  Elige un fondo de pantalla y Grip añade el margen para que se vea, y si deshaces una vez, se van los dos.
  Las esquinas redondeadas y una sombra suave se ponen con un control deslizante.

## Edita el vídeo como un documento
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="El editor de Grip: en la vista previa hay una lupa sobre el botón Create project, con un subtítulo debajo. El panel de la transcripción tiene tres muletillas tachadas, y en la línea de tiempo se ven un zoom y una lupa encima de los clips, divididos donde se quitaron las muletillas.">
</p>

- **Edita desde la transcripción.** Selecciona palabras, pulsa Suprimir y desaparecen también del vídeo.
  Grip encuentra las muletillas y las pausas largas: un clic las marca todas, y otro quita las muletillas o acorta las pausas.
  Una pausa de más de 1 s se queda en 0,5 s, a menos que en ella haya un clic, una tecla o un desplazamiento: entonces Grip no la toca.
  Las muletillas son sonidos como “eh” o “mmm”, nunca palabras de verdad, como “bueno”.
  Grip las conoce en 14 de los 25 idiomas: alemán, checo, danés, eslovaco, español, francés, inglés, italiano, neerlandés, polaco, portugués, ruso, sueco y ucraniano.
  Haz doble clic en una palabra para corregirla en los subtítulos.
- **Una línea de tiempo pensada para el teclado.** `C` divide, `X` quita y cierra el hueco (ripple delete), `Z` añade un zoom y con `⌘K` llegas a todas las acciones.
  Copia, pega, duplica y une clips, restablece la duración de uno, o recupera cualquier cosa que hayas quitado.
  Los zooms, las disposiciones de la cámara y las máscaras van en pistas encima del vídeo, y una pista aparece en cuanto tiene algo dentro.
  Selecciona una pista, y lo que divides o eliminas cambia solo en ella: las demás se quedan como están.
- **Clips que se ven.** Cada clip muestra imágenes de lo que tiene dentro.
  Arrastra un clip a otro sitio, y sus zooms y sus subtítulos se van con él.
- **Acorta con precisión de fotograma.** Arrastra el borde de un clip y la vista previa muestra ese fotograma, con una lupa para avanzar de uno en uno.
- **Recortar** deja la grabación en la parte que importa, y los zooms apuntan dentro del recorte.
  Elige ahí una forma, y luego **Rellenar** para llenarla con la grabación, o **Encajar** para que quepa entera.
- **Velocidad sin voz de pitufo.** Cualquier clip va de 0.25× a 8×, y el tono de la voz no cambia.
- **Repite una frase con una voz en off.** Pulsa `V` y habla encima del vídeo desde el cabezal: debajo, el micrófono de la grabación se silencia y el audio del sistema sigue sonando.
  Grip limpia la voz nueva igual que la otra, y los subtítulos muestran lo que has dicho.
- **Sonido y cursor, clip a clip.** Ajusta el volumen del micrófono y el del audio del sistema por separado, desde el silencio hasta el 200%, y en un solo clip oculta el cursor o quítale la suavidad.
  Una música de fondo suena por debajo de la mezcla y se repite sin cortes.
- **Disposiciones de la cámara.** Imagen dentro de imagen, pantalla completa, pantalla dividida u oculta, con animación al pasar de una a otra.
  La pantalla dividida muestra la grabación entera en todos los formatos.
  Con imagen dentro de imagen o con la cámara oculta, el formato decide cuánto se ve de la grabación.
- **Máscaras.** Desenfoca o pixela cualquier dato delicado, o resalta lo que importa.
  Se ve una sola máscara a la vez, y no se separa de su punto con los zooms.
  Pero no sigue el desplazamiento: si la página se mueve, lo que tapabas puede quedar al descubierto.
  Una máscara tapa el vídeo que exportas, y el proyecto conserva lo que hay debajo.
- **A salvo desde el principio.** Tu grabación original no cambia nunca.
  La edición se guarda sola mientras trabajas, y cada cambio se puede deshacer.

## A tu manera
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Una app de calendario dentro de un marco de MacBook, sobre un fondo de pantalla de seda negra con una luz que va del azul al naranja: la vista se acerca mientras alguien arrastra para crear un evento, escribe “Design review”, añade a Maya Chen a los invitados, elige un color salvia y guarda. Luego se aleja hasta mostrar el portátil entero, con el evento nuevo en la semana.">
  </picture>
</p>

<p align="center">
  <sub>Un marco de MacBook y un fondo de pantalla, añadidos después de grabar.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Una cuadrícula de 28 fondos de pantalla de Grip: dunas claras de primavera, dunas cálidas de atardecer, pliegues rosas y violetas, colores intensos sobre azul marino, pliegues de perla, seda gris sobre negro, y resplandores, estelas y aros de neón.">
</p>

- **166 fondos de pantalla** en 7 colecciones: Primavera, Atardecer, Radiante, Energía, Iridiscente, Medianoche y Neón.
  La GPU dibuja cada uno en vivo, así que se ve nítido a cualquier tamaño y en cualquier formato.
  O usa los fondos de pantalla de macOS, un degradado, un color o cualquier imagen, y desenfócalos si quieres.
  Añade tu propia imagen una vez, y te espera en todos los proyectos.
- **Un contorno** alrededor de la grabación, de cualquier color.
- **Marcos del dispositivo** para MacBook, iPhone y iPad.
- **Todos los formatos:** 16:9, 9:16, 4:5, 1:1 o personalizado.
  “Auto” le da al vídeo la forma de la grabación, y un formato ancho como 16:9 también la muestra entera.
  Elige 1:1, 4:5 o 9:16 en el menú de formatos, y una grabación ancha llena la altura: sus lados quedan fuera de la imagen, y la vista sigue el cursor.
  De una grabación en 16:10 se ve más o menos el 62% del ancho en 1:1, el 50% en 4:5 y el 35% en 9:16.
  Para elegir qué parte se ve, abre **Recortar**, elige ahí la forma y luego **Rellenar**: la parte que encuadras llena la forma y no se mueve.
  Si eliges **Encajar**, la grabación entera queda dentro de la forma, sobre el fondo, y los zooms funcionan como en un vídeo ancho.
  Entonces el menú de formatos pone “Encajar en 9:16”, y con cualquier formato que elijas en ese menú, la grabación vuelve a llenar la altura.
- **Estilos de la cámara:** círculo, rectángulo redondeado o cuadrado, con espejo o sin él, y Grip puede quitar el fondo, seguir tu cara y ocultarte si no hablas.
  Cámbiale el color con un aspecto ya incluido o con tu propia LUT `.cube`.
- **Los presets** guardan un aspecto entero en un archivo `.grippreset` que te llevas adonde quieras, con las imágenes y con **Encajar**.

## Exportar y compartir
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Una grabación de un chat exportada de tres formas, que se reproducen una al lado de otra: 16:9 para YouTube, 1:1 para LinkedIn y 9:16 para Reels. En las tres, la vista no se aparta de lo que pasa mientras alguien abre un hilo, responde “Safari + iOS look good. Ship it 🚀”, lo envía con ⌘↩︎ y reacciona con 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Una grabación, tres formatos.
  El cuadrado y el vertical siguen el cursor, y los lados de la grabación quedan fuera.</sub>
</p>

- **MP4** en H.264 o HEVC, de 720p a 4K, a 30 o 60 fps.
  El motor multimedia del Mac lo codifica con fotogramas B (B-frames), directamente desde la GPU, así que conserva más detalle con el mismo tamaño.
  La calidad va del archivo más grande al más pequeño: “Estudio”, “Redes”, “Web” y “Ligero”.
  De entrada está en “Redes”.
  Elige un límite de tamaño, 5, 10, 15 o 20 MB, y Grip hace que el archivo quepa.
- **GIF** con una paleta para cada escena, para que los colores no parpadeen, con las repeticiones que elijas y los mismos límites de tamaño.
- **A un archivo, al portapapeles o a un enlace.** Las exportaciones hacen cola en segundo plano mientras sigues editando, y también puedes exportar muchos proyectos de una vez.
- **Subtítulos** en SRT o VTT, que siguen encajando después de cada corte y de cada cambio de velocidad.
- **Enlaces para compartir** con comentarios en el segundo exacto, enlaces privados y número de visualizaciones.
  El primer enlace de un proyecto es público, también el que creas desde la tarjeta: quien lo tenga puede ver el vídeo.
  Para empezar con uno privado, elige **Enlace privado** en **Compartir**, en el editor, antes de crearlo.
  Después, un enlace nuevo a un vídeo es tan privado como el más reciente que le quede al proyecto, también desde la tarjeta, o desde un agente que no diga cuál quiere.
  Con los enlaces a proyectos pasa lo mismo: el nuevo sigue al enlace a un proyecto más reciente.
  Si no queda ninguno, o si falló la subida del enlace más reciente, Grip se fija en lo último que hubo: un enlace que creaste o cambiaste, de cualquiera de los dos tipos, o lo que elegiste en **Visibilidad**.
  Por eso, después de eliminar un enlace privado, el siguiente puede ser público: mira **Visibilidad**, en **Compartir**, antes de crearlo.
  Cuando haces privado un enlace, su dirección cambia, y la antigua deja de funcionar.
  Las subidas siguen por donde iban después de perder la conexión o de un reinicio.
  Y puedes compartir el proyecto entero, listo para editar: la otra persona lo abre en Grip con un enlace.
  Con él recibe la grabación original: lo que quitaste, lo que hay debajo de un desenfoque o de otra máscara, y todas las teclas que pulsaste, menos en los campos de contraseña.

## Privacidad desde el diseño
<!-- en private-by-design 068e677670e3 -->

Grabar, editar, transcribir y quitar el fondo: todo pasa en tu Mac.
Para grabar y editar no hace falta cuenta, y para compartir un enlace inicias sesión en bestboy.dev una sola vez.
Haz clic derecho en el icono de la barra de menús para iniciar o cerrar sesión.
Compartir no se puede desactivar en ningún ajuste: un vídeo o un proyecto solo se sube cuando lo compartes tú, o cuando lo comparte un agente.
Un proyecto lleva más de lo que se ve en el vídeo, así que comparte el vídeo si la grabación original tiene que quedarse contigo.
Grip comparte estadísticas de uso, por ejemplo, que has terminado una grabación o una exportación, y nunca lo que grabas.
Con la sesión iniciada, llevan tu cuenta. Sin ella, llevan un ID aleatorio creado para esta instalación, que nunca se relaciona contigo ni con tu cuenta.
También cuentan los días que usas Grip y los pasos de la configuración inicial a los que llegas, cada uno una sola vez.
La configuración inicial te lo dice, y puedes desactivarlas en Ajustes: entonces sale un último dato, sin ID, y el ID de la instalación se elimina.
Con `DO_NOT_TRACK=1`, Grip no envía ninguna, y sigue buscando actualizaciones.
Los informes de cierres inesperados se quedan en tu disco.
Grip se conecta a internet para esto y para nada más:

- **Actualizaciones**, desde `github.com`: Grip las busca al abrirse y cada 4 horas, más o menos, y luego las descarga.
  La búsqueda lleva un ID aleatorio creado para esta instalación, distinto del de las estadísticas.
- **Estadísticas de uso**, a `bestboy.dev`: las de arriba, hasta que las desactivas.
- **El modelo de transcripción**, desde `huggingface.co`: unos 670 MB, una sola vez, la primera vez que se transcribe una grabación, lo pidas tú o lo pida un agente.
- **Tu cuenta**, en `bestboy.dev`: cuando inicias o cierras sesión y, mientras la tienes iniciada, cada vez que abres una grabación en el editor.
- **Enlaces para compartir**, en `bestboy.dev`: cuando se sube un vídeo o un proyecto, lo hagas tú o un agente, cuando cambias quién puede verlo o eliminas un enlace, y cuando abres **Compartir**, que consulta el número de visualizaciones y de comentarios.
  Una subida que se cortó sigue la próxima vez que se abre Grip.
- **Los comentarios de un enlace**, en `bestboy.dev`: cuando un agente los lee o los responde.
- **Un proyecto compartido**, desde la dirección de su enlace: cuando abres ese enlace en Grip.
- **Una página que graba un agente**, en la dirección que él da: se carga como en un navegador, con todo lo que lleva.

Los enlaces en los que haces clic, como esta guía en el menú Ayuda, se abren en tu navegador.

Grip vive en la barra de menús, y si se abre al iniciar sesión en el Mac, se queda ahí sin molestar.
Las actualizaciones se descargan en segundo plano y se instalan cuando no estás, nunca durante una grabación o una exportación.

## Atajos
<!-- en shortcuts 59ca4d416da8 -->

| En cualquier app | |
| --- | --- |
| **Tu atajo** | Capturar: abre la capa, o detiene la grabación (lo eliges en la configuración inicial o en Ajustes) |
| **⌥⇧⌘P** | Pausa o reanuda |
| **⌥⇧⌘D** | Dibuja en la pantalla mientras grabas |
| **⌥⇧⌘⌫** | Elimina la grabación, pero antes te pregunta |
| **⌥⌘.** | Inicia o detiene el teleprompter de las notas del orador |

| En la capa | |
| --- | --- |
| **↩︎** | Graba el área, la ventana o la pantalla; con una herramienta de dibujo elegida, copia la captura |
| **Z** | Durante la cuenta atrás: activa o desactiva el zoom automático |
| **⌘C** | Copia la captura |
| **A R P T B** | Flecha, rectángulo, lápiz, texto, pixelado |
| **Z** (mantener pulsada) | Mientras ajustas un área: una lupa de cristal encima |
| **⇧** (mantener pulsada) | En una esquina: el mismo espacio a los dos lados |
| **Esc** | Cierra la capa |

| Mientras presentas | |
| --- | --- |
| **1** / **2** / **3** | La pantalla congelada / una pizarra en blanco / la pantalla en vivo |
| **A R P T B** / **E** | Flecha, rectángulo, lápiz, texto, pixelado / goma |
| **V** | Puntero: en la pantalla en vivo, tus apps reciben el ratón y las teclas, hasta que haces clic en una herramienta de la barra |
| **⌘Z** | Deshace |
| **Tu atajo** / **Esc** | Cierra la presentación / también la cierra, menos en la pantalla en vivo con el puntero |

| En el editor | |
| --- | --- |
| **Espacio** | Reproduce o pausa |
| **C** o **⌘B** | Divide en el cabezal |
| **Q** / **W** | Elimina el principio del clip, hasta el cabezal / el final, desde el cabezal |
| **S**, o mantener pulsada **⌥** | Herramienta Dividir |
| **X** | Quita y cierra el hueco |
| **Z** / **1**-**9**, **0** / **E** | Añade un zoom / elige su nivel, de 1.5× a 6× / lo activa o lo desactiva |
| **B** | Añade un desenfoque |
| **L** / **M** | Añade una disposición de cámara / silencia un clip |
| **V** | Graba una voz en off, y la detiene |
| **← →** / **↑ ↓** | Retrocede o avanza 0,5 s (1 s con **⇧**) / salta de un corte a otro |
| **Inicio** / **Fin** | Va al principio / al final |
| **⌘C** / **⌘V** / **⌘D** | Copia / pega en el cabezal / duplica |
| **⌘X** / **⌘A** | Corta la selección, para pegarla en otro sitio / selecciona todo |
| **⌘Z** / **⇧⌘Z** | Deshace / rehace |
| **⌘+** / **⌘-** / **⌘0** | Acerca la línea de tiempo / la aleja / la muestra entera |
| **⌘E** / **⇧⌘E** | Repite la última exportación, o la primera vez abre el menú de exportación / abre ese menú |
| **⌘C** / **⌘S** | Con una captura: copia la imagen / la guarda en el escritorio |
| **⌘O** / **⌘I** | Abre un proyecto / importa un vídeo |
| **⇧⌘R** | Muestra el proyecto en el Finder |
| **⌘,** | Abre Ajustes |
| **⌘K** | Menú de comandos: todas las acciones, con buscador |

| En la ventana Recortar | |
| --- | --- |
| **← → ↑ ↓** | Mueve el recorte 1 px, o 10 px con **⇧** |
| **⇧** / **⌥** (mantener pulsada) | Mientras cambias el tamaño: conserva la forma / lo cambia desde el centro |
| **↩︎** / **Esc** | Recorta / cierra la ventana y no cambia nada |

Automatiza Grip desde Raycast, Atajos o un script con enlaces `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agentes
<!-- en agents d8ced593cb7e -->

Grip es un servidor MCP: con sus herramientas, las apps de agentes ven la lista de tus proyectos, los cortan, los aceleran, les ponen zooms y subtítulos, los exportan y los comparten.
Si el proyecto está abierto en el editor, los cambios aparecen ahí mientras miras, como un solo paso que puedes deshacer.
Un agente también lee los comentarios que tu equipo deja en un enlace, cada uno en su momento y en su punto del vídeo, con ese fotograma.
Corrige lo que han pedido, y luego responde en cada hilo y lo marca como resuelto.
Ninguna herramienta elimina nada, una exportación nunca reemplaza un archivo, y el agente que necesita Grip lo abre en la barra de menús.

Añade Grip a Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Para Claude Desktop, añádelo a `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (antes Cursor) usa el mismo JSON en `~/.cursor/mcp.json`, y Devin Desktop (antes Windsurf), en `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

En Ajustes, en la sección Agentes, están el comando y el JSON, cada uno con su botón “Copiar”.

Un agente que ha cambiado una app web puede grabar el cambio sin nadie delante del teclado.
`record_demo` abre la página donde nadie la ve y hace clic, pasa el cursor por encima, escribe, pulsa teclas, se desplaza y espera, con un cursor que se mueve como lo movería una mano.
De ahí sale un proyecto de Grip como los demás, con cursor suave, efectos de clic y zoom automático si lo tienes activado en Ajustes, y además un MP4, un GIF, un fotograma de cada paso y, si se pide, un enlace para compartir.
Cuánto se acerca depende de la intensidad que elegiste y del tamaño de la página.
Con el tamaño predeterminado, 1440 × 900, y sin ningún preset, la intensidad inicial, “Sutil”, muestra la demo entera, sin zoom.
“Media” acerca la cámara hasta 1.3×, y “Alta”, hasta 1.65×.
El `say` de un paso le da nombre, y en el enlace se convierte en un capítulo.
Si recibe el enlace de una demo anterior, el vídeo nuevo pasa a ser la versión siguiente de esa demo, así que el pull request o el chat que tiene el enlace muestra el arreglo sin que nadie publique nada más.
Los archivos van a la carpeta de tu última exportación, o al escritorio si todavía no hay ninguna.
No tienen límite de tamaño, y tampoco lo tiene ninguna exportación que hace un agente, así que el GIF de una demo larga puede pasar de 10 MB.
No hace falta el permiso “Grabación de pantalla y del audio del sistema”, y si un paso falla, la respuesta dice cuál y por qué, y no se guarda nada.

Todas las herramientas funcionan también desde un shell, para scripts y para agentes sin MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

El comando escribe la respuesta y sus datos en JSON, guarda las imágenes en una carpeta temporal y escribe sus rutas, y si la llamada falla, termina con un código distinto de cero.

Cuando exportar, compartir, transcribir o grabar una demo tarda más de 45 s, la respuesta llega en ese momento, con el estado `running`, y el trabajo sigue.
`export_status`, con el ID que viene en la respuesta, espera a que acabe, y para una transcripción se llama otra vez a `transcribe_project`.

## Por dentro
<!-- en under-the-hood d93892bb5a14 -->

Grip se apoya en tres reglas, y por eso los fallos típicos de un grabador de pantalla no tienen por dónde entrar.

- **La grabación original, en pistas separadas.** La pantalla sin el cursor, la cámara, el micrófono, el audio del sistema y el registro de eventos del ratón y del teclado.
  El cursor se dibuja a partir de los eventos, y por eso se puede suavizar u ocultar, y puede tener efectos de clic.
- **Un solo mapa del tiempo.** Cada zoom, cada palabra de los subtítulos y cada tecla se guarda en el tiempo de la grabación original, y llega al vídeo por un mismo mapa de cortes y cambios de velocidad.
  Los subtítulos y el audio siguen sincronizados después de cientos de cortes.
- **Render puro.** El fotograma del momento *t* es una función del proyecto y de *t*.
  La vista previa y la exportación comparten un motor de render WebGPU y un grafo de audio, así que coinciden fotograma a fotograma.

De qué está hecho: Electron y Svelte 5 para la app, un addon en Rust (napi-rs, objc2) para ScreenCaptureKit, AVFoundation, los eventos de CoreGraphics, Vision y la codificación con VideoToolbox, un compositor WebGPU cuyos fotogramas llegan a VideoToolbox sin salir de la GPU, WebCodecs para decodificar y [mediabunny](https://github.com/Vanilagy/mediabunny) para juntar las pistas en un archivo.

## Compilar desde el código fuente
<!-- en build-from-source ad9e88e41a76 -->

Necesitas macOS 15 o posterior en un Mac con chip de Apple, Node 24, Rust y las herramientas de línea de comandos de Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

¿No tienes tiempo de grabar nada? Genera un proyecto de demostración de 24 segundos (necesita `ffmpeg`) y ábrelo:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Haz las comprobaciones con `npm test`, `npm run check` y `cd native && cargo test`.
