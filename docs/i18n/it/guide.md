# Guida di Grip
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="../cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="../da/guide.md">🇩🇰&nbsp;Dansk</a> ·
  <a href="../de/guide.md">🇩🇪&nbsp;Deutsch</a> ·
  <a href="../et/guide.md">🇪🇪&nbsp;Eesti</a> ·
  <a href="../es/guide.md">🇪🇸&nbsp;Español</a> ·
  <a href="../fr/guide.md">🇫🇷&nbsp;Français</a> ·
  <a href="../hr/guide.md">🇭🇷&nbsp;Hrvatski</a> ·
  <a href="guide.md">🇮🇹&nbsp;Italiano</a> ·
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
  <sub>Abbiamo tradotto questa pagina in automatico. Qualcosa suona male? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=it&where=guide">Faccelo sapere</a></sub>
</p>
<!-- /languages -->

Tutto quello che fa Grip, in un solo file: gli screenshot e le registrazioni, le presentazioni, i ritocchi automatici, l’editor, l’aspetto, l’esportazione, la privacy, le scorciatoie, gli agenti, come funziona e come farne la build.
La versione breve è il [README](README.md).

## Screenshot e registrazioni con una scorciatoia
<!-- en capture-in-one-keystroke 1779d456f672 -->

Premi la tua scorciatoia, anche i tasti di macOS per gli screenshot, o clicca l’icona nella barra dei menu.
Lo schermo si congela sotto l’overlay di Grip, nell’ultima modalità che hai usato.
Trascina su un’area, o clicca l’ultima: il suo contorno è ancora lì.
Copiala o registrala, e prima di copiarla disegna direttamente sullo schermo congelato.

Grip aspetta nella barra dei menu, quindi l’overlay compare **8 ms** dopo la scorciatoia.
È 12 volte più veloce del battito di ciglia più rapido (circa 100 ms) e 2 volte più veloce di un battito d’ali di un colibrì (circa 20 ms), e in un solo battito del cuore a riposo (circa 0,8 s) ci sta cento volte.
L’immagine congelata arriva circa 100 ms dopo: è il tempo che serve a macOS per consegnare quella di uno schermo.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="L’overlay di Grip su uno schermo congelato: un’area di un’app web, con un rettangolo rosso intorno al campo Project name, una freccia rossa con la scritta “Name it, then create” che indica il pulsante Create project, una sottolineatura gialla a penna sotto il titolo e due nomi di progetto pixelati. Accanto all’area c’è una barra con freccia, rettangolo, penna, testo, pixelatura e sei colori, e sotto un’altra barra offre Copy ⌘C.">
</p>

<p align="center">
  <sub>Una scorciatoia, qualche segno, e con ⌘C è già negli appunti.</sub>
</p>

- **Registrala.** Premi **↩︎**: parte un conto alla rovescia 3-2-1, poi la registrazione.
  Il conto alla rovescia mostra se lo zoom automatico è attivo, e **Z** lo attiva o lo disattiva.
  Con il pulsante della sorgente scegli uno schermo intero, una finestra, un’area, o un iPhone o iPad via USB, e il pulsante mostra la tua ultima scelta.
  Tieni l’iPhone o l’iPad nello stesso verso per tutta la registrazione: se lo giri a metà, da lì in poi si vede coricato.
  Lì accanto, webcam, microfono e audio di sistema hanno un’icona ciascuno.
  L’audio di sistema è tutto quello che si sente dalle altre app, quindi ci sono anche le voci di una call.
- **O fanne uno screenshot.** **⌘C** copia subito l’area, e **Salva sulla scrivania**, nella finestrella che compare, la conserva come file.
  Se stai scegliendo uno schermo o una finestra, **⌘C** copia quello che scegli; una finestra viene fuori da sola, con gli angoli trasparenti.
  Copiato o salvato da qui, uno screenshot mantiene i colori Display P3 che usa macOS.
  I video escono in sRGB, e così anche uno screenshot che sistemi nell’editor.
- **Prima, disegnaci sopra.** Freccia, rettangolo, penna e testo in sei colori, e pixelatura, un tasto ciascuno (**A R P T B**).
  La penna fa tratti morbidi, più sottili se vai veloce, o in base alla pressione se usi una penna grafica.
  Per piegare una freccia, trascina il puntino al centro.
  Rettangoli, testi e parti pixelate si spostano trascinandoli, e ogni tratto si può annullare.
  Una volta scelto uno strumento, anche **↩︎** copia lo screenshot: quello che disegni qui non finisce in una registrazione.
- **Scegli la misura esatta.** Trascina le maniglie, scrivi una misura, blocca 16:9, 4:3, 1:1 o 9:16, o porta una finestra a una misura pronta.
  Le dimensioni di un’area sono in pixel.
  Le misure pronte delle finestre sono in punti: 1280 × 720 diventa 2560 × 1440 pixel su uno schermo Retina.
  Per ridimensionare una finestra, a Grip serve System & App Protection Override (Accessibilità prima di macOS 27).
  Da macOS 27.0 a 27.2 il permesso si chiama Controllo del dispositivo e accesso ai dati.
  Mentre regoli le dimensioni dell’area, delle linee la dividono in terzi.
  Altre linee, blu, misurano in pixel lo spazio tra i lati che trascini e quello che c’è sullo schermo, e con **Maiuscole** su un angolo i due lati diventano uguali.
  Tieni premuto **Z** per vedere con una lente di vetro i pixel che stai puntando.
  Spingi un’area contro il bordo dello schermo, e lo schermo arretra, così nello screenshot anche una finestra sul bordo ha il suo margine.
- **Una barra degli strumenti che ti trova.** Segue il cursore sullo schermo su cui lavori, e quando passi su un pulsante te ne dice il nome, e il tasto se ce l’ha.

### Mentre registri
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="La bozza di una landing page su un wallpaper di seta nera illuminata dal blu all’arancione: compaiono i tasti ⌥⇧⌘D, poi un tratto rosso cerchia il titolo “Get paid in days, not weeks.”, una freccia scende fino al pulsante Start free trial e una linea sottolinea il prezzo di $24. L’inquadratura si allarga su tutta la pagina e i tratti svaniscono.">
  </picture>
</p>

<p align="center">
  <sub>Disegna sullo schermo con ⌥⇧⌘D mentre registri.
  I tratti svaniscono da soli.</sub>
</p>

- **Webcam, microfono e audio di sistema scanditi dallo stesso orologio**, così le labbra vanno a tempo con la voce per ore.
- **Una bolla con la tua faccia** proprio sotto la webcam, così guardi nell’obiettivo.
  Svanisce quando ci passi sopra, la trascini dove vuoi e nel video non c’è: dove mettere la webcam lo decidi durante il montaggio.
- **Disegna sullo schermo** con **⌥⇧⌘D**.
  I tratti svaniscono sullo schermo proprio come faranno nel video.
- **Le note del relatore** scorrono in un teleprompter che vedi solo tu.
- **Grip resta fuori dall’inquadratura.** Le sue finestre non finiscono mai nella registrazione, e puoi nascondere anche le icone della scrivania.
  Se hai più schermi, i controlli si aprono dove stava la barra degli strumenti, e lì restano, ovunque vada il mouse.
- **Metti in pausa, riprendi o elimina** una registrazione dai controlli di registrazione, dalla barra dei menu o con una scorciatoia.
  **Ricomincia** è un pulsante dei controlli.
  Quando ricominci o elimini, Grip chiede conferma prima di farti perdere la registrazione.
- **Avvisi che servono davvero.** Grip ti dice se il microfono non dà più segnale o si scollega, prima che la registrazione sia da buttare.

### Presenta durante una call
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Una presentazione di Grip su uno schermo condiviso: una dashboard dei ricavi congelata sotto la barra delle presentazioni, che contiene Capture, gli sfondi Frozen, Blank e Live, gli strumenti per disegnare con la penna selezionata, sei colori, annulla e cancella tutto. Un tratto rosso cerchia il balzo nel grafico MRR growth, una freccia rossa lo indica partendo dalle parole “Launch day”, e una linea gialla sottolinea la cifra MRR, $84,210.">
</p>

<p align="center">
  <sub>Presenta durante una call: lo schermo si congela, e la penna è pronta.</sub>
</p>

Condividi lo schermo, premi la scorciatoia e clicca **Presenta** nella barra degli strumenti.
Lo schermo dove si trova il cursore si congela e la penna è pronta, così disegni subito per chi guarda.

- **Tre sfondi.** Disegna sullo schermo congelato (**1**), su una lavagna vuota (**2**) o sullo schermo live (**3**).
  Ognuno ha i suoi disegni, che si annullano a parte, e l’uno si dissolve nell’altro.
  Se dallo schermo live torni a quello congelato, Grip congela lo schermo com’è in quel momento, senza niente disegnato sopra.
- **Gli strumenti degli screenshot.** Freccia, rettangolo, penna e testo in sei colori, e pixelatura (**A R P T B**), più una gomma (**E**) che toglie ogni forma che attraversa.
  La pixelatura ha bisogno di pixel sotto, quindi funziona sullo schermo congelato.
  **Cancella tutto** toglie tutto in un colpo, e se annulli ritorna.
- **Lo schermo live resta tuo.** Lì i tratti svaniscono da soli dopo qualche secondo, come in una registrazione.
  Scegli il puntatore (**V**), e il mouse e i tasti tornano alle tue app, sotto la barra.
  Da quel momento anche una **P** va alla tua app, quindi per disegnare di nuovo clicca la penna nella barra.
- **Una barra che si sposta.** Trascinala dalla maniglia all’estremità sinistra.
  Su ogni schermo resta dove la lasci, e se la molli vicino al punto di partenza torna lì.
- **Di nuovo alla barra degli strumenti.** La apri con **Cattura**, nella barra della presentazione.
  La scorciatoia e il pulsante di chiusura, invece, chiudono la presentazione.
  La chiude anche **Esc**, tranne sullo schermo live con il puntatore: lì quel tasto va alla tua app, quindi prima scegli uno strumento nella barra.

Quando un’altra app condivide il tuo schermo, il pulsante **Presenta** della barra degli strumenti dice “Lo schermo è condiviso”.
Grip non avvia mai una presentazione da solo: la apri tu, quindi scegli tu.
Grip tiene le sue finestre fuori dalle tue registrazioni, ma una presentazione è lì per farsi vedere, quindi l’app che condivide il tuo schermo la mostra.

### Poi condividi, senza perdere il filo
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Ogni registrazione finisce con una finestrella:

- **Copia** un MP4 che resta sotto i 20 MB, pronto da incollare.
  Per starci, una registrazione più lunga scende a 30 fps, poi a un’immagine più piccola.
  Oltre gli 11 minuti circa, una registrazione orizzontale non ci sta più, e Grip te lo dice: accorciala, o esportala senza una dimensione massima.
- **GIF** sotto i 10 MB, su misura per i README e le segnalazioni di GitHub.
- **Link** a una pagina che funziona ancora prima che finisca il caricamento.
- **Modifica** per aprire l’editor completo.

Appena **Copia** o **GIF** ha creato il file, trascina l’anteprima in un’altra app per metterlo lì.
Uno screenshot si trascina subito.
**Recenti**, nella barra dei menu, riapre i tuoi ultimi cento screenshot e registrazioni, e i tuoi progetti recenti, con le miniature divise per data.

Anche la finestrella di uno screenshot ha **Modifica**, per dargli un bell’aspetto prima di metterlo in un post.
Lo apre nell’editor con lo stesso aspetto con cui partono le nuove registrazioni.
Scegli un preset, un wallpaper, il margine, gli angoli, un’ombra e un formato: 16:9, 4:5, 1:1 o 9:16.
“Auto” e 16:9 mostrano tutto uno screenshot largo, mentre negli altri tre i lati restano fuori, a meno che tu non scelga **Adatta** in **Ritaglia**.
Lì ci disegni altre frecce, altri rettangoli e altro testo, e sposti quelli che avevi fatto nell’overlay.
**⌘C** copia l’immagine e **⌘S** la salva sulla scrivania, nelle dimensioni dello screenshot, fino a 8000 px sul lato lungo.
Per fare lo stesso con un PNG qualsiasi, trascinalo su Grip.

## Un video già curato
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Una dashboard dei ricavi su un wallpaper di seta nera illuminata dal blu all’arancione: una lente di vetro segue il cursore lungo il grafico MRR growth e ingrandisce il tooltip di ogni giorno, sale fino alle cifre Net new MRR e MRR, poi ingrandisce il pulsante Export CSV mentre diventa Exported.">
  </picture>
</p>

<p align="center">
  <sub>Una lente di vetro ingrandisce un punto solo e lascia in vista il resto della dashboard.</sub>
</p>

- **Zoom automatico.** Attivalo in Impostazioni, e dove clicchi o scrivi arriva uno zoom.
  È disattivato finché non lo attivi tu: una registrazione resta come l’hai fatta.
  Scegli uno stile: l’inquadratura si avvicina a quello che fai, una lente d’ingrandimento lo fa più grande mentre l’immagine resta ferma, oppure tutte e due.
  Con lo stile “Inquadratura”, durante uno zoom l’immagine sta ferma, e un clic isolato non fa partire nessuno zoom.
  Scegli un’intensità, “Leggera”, “Bilanciata” o “Forte”, in base a quanto grande vuoi il testo nel video.
  Grip calcola quanto avvicinarsi dalle dimensioni dello schermo che registri, per un testo a 13 pt, la misura normale sul Mac.
  Dove si legge già bene, come spesso succede in una finestra piccola, non c’è nessuno zoom.
  Grip non misura il testo della tua app, quindi se il tuo è più piccolo premi `Z` nell’editor per aggiungere uno zoom.
  Ogni zoom è un normale elemento della timeline: lo sposti, lo allunghi, lo accorci o lo disattivi.
  Scegli un movimento che scivola fluido, o uno agile che si ferma in fretta.
- **Una lente di vetro.** Ingrandisci un punto e tieni in vista il resto dello schermo.
  La lente resta ferma su quello che fai, o segue il cursore lungo un grafico o una riga di testo.
  Rifrange come il vetro vero, e diventa elastica se vuoi che si allunghi.
  Scegli quanto dev’essere grande, e ogni zoom che aggiungi mantiene l’ultimo aspetto che hai scelto.
- **Testo nitido da vicino.** Il testo che ingrandisci resta nitido, nell’anteprima e nel video esportato, senza niente da attivare.
- **Un cursore che è un piacere guardare.** Ridisegnato dagli eventi: è fluido, passa esattamente per ogni clic, sparisce quando sta fermo e ha la sfocatura di movimento.
  Ogni clic è una pulsazione che attraversa lo schermo stesso, e si vede anche nella lente e negli zoom.
  Oppure scegli un’onda di luce, un cerchio morbido o un mirino che si stringe sul clic, e in più i suoni del clic, un cursore più grande o un cerchio come la punta di un dito.
- **I tasti nel video.** Le scorciatoie compaiono disegnate come i tasti di macOS, nel layout della tua tastiera.
  Le lettere che scrivi non si vedono mai, e nemmeno le scorciatoie di una lettera sola.
  Tieni premuto **⇧**, **⌥** o **⌘** mentre clicchi, e il video mostra anche quello.
  Consenti System & App Protection Override, così Grip sente i tasti: senza, nel video non compaiono, e quando scrivi non parte nessuno zoom.
  I campi password restano privati.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Una checklist di lancio con il titolo Relay 2.0 launch: mentre una voce racconta, grandi sottotitoli parola per parola dicono “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” e “Pricing page, done.”, ogni punto si spunta e la barra di avanzamento si riempie. Poi compare “And…”, si spunta l’ultimo punto, Go live, e lo stato diventa Live.">
  </picture>
</p>

<p align="center">
  <sub>I sottotitoli parola per parola raccontano la storia, anche senza audio.</sub>
</p>

- **I sottotitoli li scrive il tuo Mac.** NVIDIA Parakeet v3 trascrive 25 lingue europee sul Mac, con il tempo di ogni parola.
  Clicca **Trascrivi** nella scheda Sottotitoli dell’editor, e compaiono nell’anteprima e nell’MP4.
  Scegli una riga o una parola alla volta, in dissolvenza o in scorrimento.
  Anche la scheda Trascrizione trascrive, ma non attiva i sottotitoli: per quello c’è **Mostra sottotitoli** nella scheda Sottotitoli.
  Le 25 lingue sono bulgaro, ceco, croato, danese, estone, finlandese, francese, greco, inglese, italiano, lettone, lituano, maltese, olandese, polacco, portoghese, rumeno, russo, slovacco, sloveno, spagnolo, svedese, tedesco, ucraino e ungherese.
- **Una voce da studio.** DeepFilterNet3 abbassa il rumore di fondo sul tuo Mac, un de-esser ammorbidisce le S troppo dure, e un livellatore lento fa sentire anche le frasi dette piano.
  La tua voce sta a -14 LUFS, come nei video online, con un limiter perché niente distorca.
- **Un’immagine pulita, se la vuoi.** Le nuove registrazioni mostrano lo schermo da bordo a bordo.
  Scegli un wallpaper, e Grip aggiunge il margine per farlo vedere; annulla una volta, e spariscono tutti e due.
  Per gli angoli arrotondati e un’ombra morbida basta uno slider.

## Il video si monta come un testo
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="L’editor di Grip: l’anteprima mostra una lente su un pulsante Create project, con un sottotitolo sotto. Nel pannello della trascrizione ci sono tre intercalari barrati, e sulla timeline uno zoom e una lente stanno sopra le clip, divise nei punti in cui gli intercalari sono stati tagliati.">
</p>

- **Monta dalla trascrizione.** Seleziona delle parole e premi Canc: spariscono anche dal video.
  Grip trova gli intercalari e le pause lunghe: un clic li segna tutti, un altro taglia gli intercalari o accorcia le pause.
  Una pausa più lunga di 1 s si accorcia a 0,5 s, a meno che dentro non ci sia un clic, un tasto premuto o uno scorrimento: allora Grip la lascia stare.
  Gli intercalari sono suoni come “eh” ed “ehm”, mai parole vere come “cioè”.
  Grip li conosce in 14 delle 25 lingue: ceco, danese, francese, inglese, italiano, olandese, polacco, portoghese, russo, slovacco, spagnolo, svedese, tedesco e ucraino.
  Per correggere una parola dei sottotitoli, fai doppio clic.
- **Una timeline pensata per la tastiera.** `C` divide, `X` elimina la clip e chiude il vuoto (ripple delete), `Z` aggiunge uno zoom e con `⌘K` arrivi a ogni azione.
  Copia, incolla, duplica, unisci le clip, reimposta la durata di una clip, o recupera quello che hai tagliato.
  Zoom, layout webcam e maschere stanno su tracce sopra il video, e una traccia compare quando c’è dentro qualcosa.
  Seleziona una traccia, e quello che dividi o elimini riguarda solo quella, mentre le altre restano come sono.
- **Clip che si riconoscono.** Ogni clip mostra le immagini di quello che contiene.
  Trascinala in un altro punto, e i suoi zoom e i suoi sottotitoli la seguono.
- **Accorcia al fotogramma esatto.** Trascina il bordo di una clip, e l’anteprima mostra quel fotogramma, con una lente per spostarti di un fotogramma alla volta.
- **Ritaglia** la registrazione e tieni solo la parte che conta: gli zoom puntano dentro il ritaglio.
  In “Ritaglia” scegli un formato, poi **Riempi** per riempirlo con la registrazione, o **Adatta** per farcela stare tutta.
- **Velocità senza elio.** Qualsiasi clip da 0.25× a 8×, con un time-stretch che non tocca la tonalità.
- **Rifai una frase con la voce fuori campo.** Premi `V` e parla sopra il video dalla testina in poi: lì sotto il microfono della registrazione è silenziato, e l’audio di sistema va avanti.
  Grip migliora anche la nuova voce, e i sottotitoli mostrano quello che hai detto.
- **Audio e cursore clip per clip.** Regola il microfono e l’audio di sistema, ciascuno da silenziato al 200%, nascondi il cursore, o disattiva il cursore fluido per una clip sola.
  Una musica di sottofondo sta sotto a tutto e va in loop senza stacchi.
- **Layout webcam.** Picture-in-picture, a tutto schermo, schermo diviso o nascosta, con un’animazione a ogni cambio.
  Con lo schermo diviso si vede tutta la registrazione in ogni formato.
  Con il picture-in-picture o la webcam nascosta, è il formato a decidere quanta se ne vede.
- **Maschere.** Sfoca o pixela quello che è riservato, o evidenzia quello che conta.
  Si vede una maschera alla volta, e durante gli zoom resta sul suo punto.
  Non segue lo scorrimento: quando la pagina si muove, quello che hai coperto può uscire da sotto.
  Una maschera copre il video che esporti, e nel progetto resta quello che ha sotto.
- **Al sicuro di default.** La registrazione grezza non cambia mai.
  Le modifiche si salvano da sole mentre lavori, e si possono annullare tutte.

## A modo tuo
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Un’app calendario in una cornice MacBook, su un wallpaper di seta nera illuminata dal blu all’arancione: l’inquadratura si avvicina mentre qualcuno trascina per creare un nuovo evento, scrive “Design review”, aggiunge Maya Chen tra gli invitati, sceglie un verde salvia e salva, poi si allarga su tutto il portatile, con il nuovo evento nella settimana.">
  </picture>
</p>

<p align="center">
  <sub>Una cornice MacBook e un wallpaper, aggiunti dopo la registrazione.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Una griglia di 28 wallpaper di Grip: dune chiare di primavera, dune calde al tramonto, pieghe rosa e viola, colori accesi su blu notte, pieghe di madreperla, seta grigia su nero, e bagliori, scie e anelli al neon.">
</p>

- **166 wallpaper** in 7 collezioni: Primavera, Tramonto, Radioso, Energia, Iridescente, Mezzanotte e Neon.
  La GPU li disegna al volo, quindi restano nitidi a qualsiasi dimensione e in qualsiasi formato.
  Oppure usa i wallpaper di macOS, un gradiente, un colore o qualsiasi immagine, anche sfocati.
  Aggiungi una tua immagine una volta, e la ritrovi in ogni progetto.
- **Un contorno** di qualsiasi colore attorno alla registrazione.
- **Cornici del dispositivo** per MacBook, iPhone e iPad.
- **Tutti i formati:** 16:9, 9:16, 4:5, 1:1 o personalizzato.
  “Auto” dà al video la forma della registrazione, e anche un formato orizzontale come 16:9 la mostra tutta.
  Scegli 1:1, 4:5 o 9:16 nel menu del formato, e una registrazione orizzontale riempie l’altezza: i lati restano fuori dall’immagine, e l’inquadratura segue il cursore.
  Di una registrazione 16:10 si vede circa il 62% della larghezza in 1:1, il 50% in 4:5 e il 35% in 9:16.
  Per scegliere quale parte si vede, apri **Ritaglia**, scegli lì il formato e poi **Riempi**: la parte che inquadri riempie il formato e resta ferma.
  Se invece scegli **Adatta**, la registrazione sta tutta dentro il formato, sopra lo sfondo, e gli zoom funzionano come in un video orizzontale.
  Il menu del formato allora dice “Adatta a 9:16”, e se scegli un formato in quel menu, la registrazione torna a riempire l’altezza.
- **Stili della webcam:** rotonda, arrotondata o quadrata, a specchio o no, senza lo sfondo, con l’inquadratura che segue il viso, o nascosta quando non parli.
  Per i colori, scegli un look già pronto o la tua LUT `.cube`.
- **I preset** salvano tutto l’aspetto in un file `.grippreset` da portare dove vuoi, comprese le immagini e **Adatta**.

## Esportazione e condivisione
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="La registrazione di una chat esportata in tre formati, uno accanto all’altro: 16:9 per YouTube, 1:1 per LinkedIn e 9:16 per Reels. In tutti l’inquadratura resta sull’azione mentre qualcuno apre un thread, risponde “Safari + iOS look good. Ship it 🚀”, invia con ⌘↩︎ e reagisce con 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Una registrazione, tre formati.
  Quello quadrato e quello verticale seguono il cursore, e i lati della registrazione restano fuori.</sub>
</p>

- **MP4** in H.264 o HEVC, da 720p a 4K a 30 o 60 fps.
  Lo codifica il media engine del Mac con i B-frame, i fotogrammi bidirezionali, direttamente dalla GPU, quindi a parità di peso c’è più dettaglio.
  La qualità va dal file più pesante al più leggero: “Studio”, “Social”, “Web” e “Leggero”.
  Si parte da “Social”.
  Scegli una dimensione massima, 5, 10, 15 o 20 MB, e Grip ci fa stare il file.
- **GIF** con una palette per ogni scena, così i colori non sfarfallano, più il numero di ripetizioni e le stesse dimensioni massime.
- **In un file, negli appunti o dietro un link.** Le esportazioni si mettono in coda in background mentre continui a montare, e l’esportazione multipla fa tanti progetti in un colpo solo.
- **Sottotitoli** in SRT o VTT, allineati a ogni taglio e a ogni cambio di velocità.
- **Link da condividere** con commenti al secondo esatto, link privati e numero di visualizzazioni.
  Il primo link di un progetto è pubblico, anche quello creato dalla finestrella: chiunque ce l’abbia può guardare.
  Se lo vuoi privato già dal primo, scegli **Link privato** sotto **Condividi** nell’editor prima di crearlo.
  Dopo, un nuovo link al video è privato quanto il più recente che il progetto ha ancora, anche dalla finestrella, o da un agente che non dice quale vuole.
  Un nuovo link al progetto segue allo stesso modo il link al progetto più recente.
  Se non ne resta nessuno, o se il caricamento del link più recente non è riuscito, Grip segue l’ultima cosa che hai fatto: un link creato o cambiato, di un tipo o dell’altro, o una scelta in **Visibilità**.
  Quindi, dopo che hai eliminato un link privato, il prossimo può essere pubblico: guarda **Visibilità** sotto **Condividi** prima di crearlo.
  Quando rendi privato un link, il suo indirizzo cambia, e quello vecchio smette di funzionare.
  I caricamenti riprendono dopo una connessione persa o un riavvio.
  Puoi condividere anche il progetto intero, ancora da modificare: chi lo riceve lo apre in Grip con un solo link.
  Insieme riceve la registrazione grezza: quello che hai tagliato, quello che sta sotto una sfocatura o un’altra maschera, e ogni tasto che hai premuto, tranne che nei campi password.

## Privacy by design
<!-- en private-by-design 068e677670e3 -->

Registrazione, montaggio, trascrizione e rimozione dello sfondo: si fa tutto sul tuo Mac.
Per registrare e montare non serve un account; per condividere un link accedi una volta a bestboy.dev.
Per accedere o uscire dall’account, clicca con il tasto destro sull’icona nella barra dei menu.
Non c’è un’impostazione che disattiva la condivisione: un video o un progetto va online solo quando lo condividi tu, o un agente.
Un progetto contiene più di quello che si vede nel video, quindi se la registrazione grezza deve restare a te, condividi il video.
Grip condivide statistiche d’uso, per esempio che è finita una registrazione o un’esportazione, e mai quello che registri.
Se hai fatto l’accesso portano il tuo account; se non l’hai fatto portano un ID casuale creato per questa installazione, mai collegato a te o al tuo account.
Contano anche i giorni in cui usi Grip e i passaggi della configurazione che raggiungi, ognuno una volta sola.
La configurazione iniziale te lo dice, e le puoi disattivare in Impostazioni: Grip manda un’ultima statistica senza ID, ed elimina quello dell’installazione.
Con `DO_NOT_TRACK=1`, Grip non ne manda nessuna, e continua a cercare aggiornamenti.
I rapporti sui crash restano sul disco.
Grip va online per queste cose e nient’altro:

- **Gli aggiornamenti**, da `github.com`: un controllo quando Grip si apre e circa ogni 4 ore, poi il download.
  Con il controllo parte un ID casuale creato per questa installazione, diverso da quello delle statistiche.
- **Le statistiche d’uso**, verso `bestboy.dev`: quelle qui sopra, finché non le disattivi.
- **Il modello di trascrizione**, da `huggingface.co`: circa 670 MB, una volta, la prima volta che tu o un agente trascrivete una registrazione.
- **Il tuo account**, su `bestboy.dev`: quando accedi o esci dall’account e, con l’accesso effettuato, ogni volta che apri una registrazione nell’editor.
- **I link da condividere**, su `bestboy.dev`: quando tu o un agente caricate un video o un progetto, quando cambi chi può guardare o elimini un link, e quando apri **Condividi**, che legge le visualizzazioni e il numero di commenti.
  Un caricamento interrotto riprende quando Grip si riapre.
- **I commenti a un link**, su `bestboy.dev`: quando un agente li legge o risponde.
- **Un progetto condiviso**, dall’indirizzo nel suo link: quando apri quel link in Grip.
- **Una pagina registrata da un agente**, all’indirizzo che dà l’agente: si carica come in un browser, con tutto quello che c’è dentro.

I link che clicchi, come questa guida nel menu Aiuto, si aprono nel browser.

Grip vive nella barra dei menu, e se si apre al login parte lì, senza farsi notare.
Gli aggiornamenti si scaricano in background e si installano quando non sei al Mac, mai durante una registrazione o un’esportazione.

## Scorciatoie
<!-- en shortcuts 59ca4d416da8 -->

| Ovunque | |
| --- | --- |
| **La tua scorciatoia** | Apri l’overlay, o ferma la registrazione (la scegli nella configurazione iniziale o in Impostazioni) |
| **⌥⇧⌘P** | Metti in pausa o riprendi |
| **⌥⇧⌘D** | Disegna sullo schermo mentre registri |
| **⌥⇧⌘⌫** | Elimina la registrazione, dopo una conferma |
| **⌥⌘.** | Avvia o ferma il teleprompter con le note del relatore |

| Nell’overlay | |
| --- | --- |
| **↩︎** | Registra l’area, la finestra o lo schermo; se hai scelto uno strumento per disegnare, copia lo screenshot |
| **Z** | Durante il conto alla rovescia: attiva o disattiva lo zoom automatico |
| **⌘C** | Copia lo screenshot |
| **A R P T B** | Freccia, rettangolo, penna, testo, pixelatura |
| **Z** (tieni premuto) | Mentre regoli un’area: una lente di vetro sopra |
| **⇧** (tieni premuto) | Su un angolo: lo stesso spazio sui due lati |
| **Esc** | Chiudi l’overlay |

| Mentre presenti | |
| --- | --- |
| **1** / **2** / **3** | Lo schermo congelato / una lavagna vuota / lo schermo live |
| **A R P T B** / **E** | Freccia, rettangolo, penna, testo, pixelatura / gomma |
| **V** | Puntatore: sullo schermo live il mouse e i tasti vanno alle tue app, finché non clicchi uno strumento nella barra |
| **⌘Z** | Annulla |
| **La tua scorciatoia** / **Esc** | Chiudi la presentazione / la chiude anche questo, tranne sullo schermo live con il puntatore |

| Nell’editor | |
| --- | --- |
| **Spazio** | Riproduci o metti in pausa |
| **C** o **⌘B** | Dividi sulla testina |
| **Q** / **W** | Elimina l’inizio della clip, fino alla testina / la fine, dalla testina in poi |
| **S** o tieni premuto **⌥** | Strumento Dividi |
| **X** | Elimina e chiudi il vuoto (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Aggiungi uno zoom / impostane il livello, da 1.5× a 6× / attivalo o disattivalo |
| **B** | Aggiungi una sfocatura |
| **L** / **M** | Aggiungi un layout webcam / silenzia una clip |
| **V** | Registra una voce fuori campo, e fermala |
| **← →** / **↑ ↓** | Spostati di 0,5 s (di 1 s con **⇧**) / salta da un taglio all’altro |
| **Inizio** / **Fine** | Vai all’inizio / alla fine |
| **⌘C** / **⌘V** / **⌘D** | Copia / incolla sulla testina / duplica |
| **⌘X** / **⌘A** | Taglia la selezione, per incollarla altrove / seleziona tutto |
| **⌘Z** / **⇧⌘Z** | Annulla / ripristina |
| **⌘+** / **⌘-** / **⌘0** | Ingrandisci la timeline / riducila / mostrala tutta |
| **⌘E** / **⇧⌘E** | Ripeti l’ultima esportazione, o la prima volta apri il menu di esportazione / apri il menu |
| **⌘C** / **⌘S** | Uno screenshot: copia l’immagine / salvala sulla scrivania |
| **⌘O** / **⌘I** | Apri un progetto / importa un video |
| **⇧⌘R** | Mostra il progetto nel Finder |
| **⌘,** | Apri Impostazioni |
| **⌘K** | Menu dei comandi: tutte le azioni, con la ricerca |

| Nella finestra di ritaglio | |
| --- | --- |
| **← → ↑ ↓** | Sposta il ritaglio di 1 px, o di 10 px con **⇧** |
| **⇧** / **⌥** (tieni premuto) | Mentre ridimensioni: mantieni la forma / parti dal centro |
| **↩︎** / **Esc** | Ritaglia / chiudi senza cambiare niente |

Comanda Grip da Raycast, da Comandi Rapidi o da uno script con i link `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenti
<!-- en agents d8ced593cb7e -->

Grip è un server MCP: con i suoi strumenti, le app con agenti possono elencare, tagliare, velocizzare, zoomare, sottotitolare, esportare e condividere i tuoi progetti.
Se un progetto è aperto nell’editor, le modifiche ci arrivano sotto i tuoi occhi, tutte in un passaggio che puoi annullare.
Un agente legge anche i commenti che il team lascia su un link, ognuno al suo momento e nel suo punto del video, con quel fotogramma.
Corregge quello che gli hanno chiesto, poi risponde in ogni thread e lo segna come risolto.
Nessuno strumento elimina niente, le esportazioni non sostituiscono mai un file, e un agente che ha bisogno di Grip lo avvia nella barra dei menu.

Aggiungi Grip a Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Per Claude Desktop, aggiungilo a `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (ex Cursor) prende lo stesso JSON in `~/.cursor/mcp.json`, e Devin Desktop (ex Windsurf) in `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

In Impostazioni, nella sezione Agenti, trovi il comando e il JSON, con i pulsanti “Copia”.

Un agente che ha cambiato un’app web può registrare la modifica senza nessuno alla tastiera.
`record_demo` apre la pagina dove nessuno la vede e clicca, passa sopra gli elementi, scrive, preme tasti, scorre e aspetta, con un cursore che si muove come lo muoverebbe una mano.
Ne esce un normale progetto di Grip con il cursore fluido, gli effetti clic e lo zoom automatico, se lo hai attivato in Impostazioni, più un MP4, una GIF, un fotogramma per passaggio e, se lo chiedi, un link da condividere.
Quanto si avvicina dipende dall’intensità che hai scelto e dalle dimensioni della pagina.
Con le dimensioni predefinite, 1440 × 900, e senza preset, l’intensità di partenza, “Leggera”, mostra la demo per intero, senza zoom.
“Bilanciata” porta l’inquadratura a 1.3×, e “Forte” a 1.65×.
Il `say` di un passaggio gli dà un nome e diventa un capitolo del link.
Se l’agente parte dal link di una demo precedente, il nuovo video ne diventa la versione successiva, così la pull request o la chat che ha il link mostra la correzione senza un nuovo messaggio.
I file vanno nella cartella della tua ultima esportazione, o sulla scrivania se non hai ancora esportato niente.
Per questi file, e per tutto quello che esporta un agente, non c’è una dimensione massima, quindi la GIF di una demo lunga può superare i 10 MB.
Il permesso Registrazione schermo e audio di sistema non serve, e se un passaggio non riesce, l’agente viene a sapere quale e perché, e Grip non tiene niente.

Ogni strumento si usa anche dalla shell, per gli script e per gli agenti senza MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Il comando stampa la risposta e i suoi dati in JSON, salva le immagini in una cartella temporanea e ne stampa i percorsi, e quando la chiamata non riesce esce con un codice diverso da zero.

Un’esportazione, una condivisione, una trascrizione o una demo che dura più di 45 s a quel punto risponde con lo stato `running`, e intanto il lavoro va avanti.
`export_status` con l’id che ricevi aspetta il resto, mentre per una trascrizione chiami di nuovo `transcribe_project`.

## Sotto il cofano
<!-- en under-the-hood d93892bb5a14 -->

Grip si regge su tre regole, che escludono in partenza i bug tipici dei registratori schermo.

- **Sorgenti grezze, tracce separate.** Schermo senza cursore, webcam, microfono, audio di sistema e il flusso degli eventi di input.
  Il cursore è ridisegnato dagli eventi, ed è per questo che puoi renderlo fluido, nasconderlo e aggiungere gli effetti clic.
- **Una sola mappa del tempo.** Ogni zoom, parola dei sottotitoli e tasto vive nel tempo della registrazione, e arriva nel video finale attraverso un’unica mappa di tagli e cambi di velocità.
  Sottotitoli e audio restano in sincrono anche dopo centinaia di tagli.
- **Rendering puro.** Il fotogramma al tempo *t* è una funzione del progetto e di *t*.
  Anteprima ed esportazione usano lo stesso renderer WebGPU e lo stesso grafo audio, quindi coincidono fotogramma per fotogramma.

Lo stack: Electron e Svelte 5 per l’app, un addon in Rust (napi-rs, objc2) per ScreenCaptureKit, AVFoundation, gli event tap di CoreGraphics, Vision e la codifica con VideoToolbox, un compositor WebGPU che passa i fotogrammi a VideoToolbox senza farli uscire dalla GPU, WebCodecs per la decodifica e [mediabunny](https://github.com/Vanilagy/mediabunny) per il muxing.

## Build dal codice sorgente
<!-- en build-from-source ad9e88e41a76 -->

Ti servono macOS 15 o successivo su un Mac con chip Apple, Node 24, Rust e gli strumenti da riga di comando di Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Non hai tempo di registrare qualcosa? Genera un progetto demo di 24 secondi (serve `ffmpeg`) e aprilo:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Esegui i controlli con `npm test`, `npm run check` e `cd native && cargo test`.
