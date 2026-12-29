# Guia do Grip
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
  <a href="../it/guide.md">🇮🇹&nbsp;Italiano</a> ·
  <a href="../lv/guide.md">🇱🇻&nbsp;Latviešu</a> ·
  <a href="../lt/guide.md">🇱🇹&nbsp;Lietuvių</a> ·
  <a href="../hu/guide.md">🇭🇺&nbsp;Magyar</a> ·
  <a href="../mt/guide.md">🇲🇹&nbsp;Malti</a> ·
  <a href="../nl/guide.md">🇳🇱&nbsp;Nederlands</a> ·
  <a href="../nb/guide.md">🇳🇴&nbsp;Norsk</a> ·
  <a href="../pl/guide.md">🇵🇱&nbsp;Polski</a> ·
  <a href="../pt-BR/guide.md">🇧🇷&nbsp;Português&nbsp;(Brasil)</a> ·
  <a href="guide.md">🇵🇹&nbsp;Português&nbsp;(Portugal)</a> ·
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
  <sub>Esta página foi traduzida automaticamente. Algo soa estranho? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=pt-PT&where=guide">Diz-nos</a></sub>
</p>
<!-- /languages -->

Tudo o que o Grip faz, num só ficheiro: capturas e gravações, apresentações, os retoques automáticos, o editor, o aspeto, a exportação, a privacidade, os atalhos, os agentes, como funciona e como o compilar.
A versão curta é o [README](README.md).

## Capturas e gravações com um só atalho
<!-- en capture-in-one-keystroke 1779d456f672 -->

Carrega no teu atalho, que até pode ser uma das teclas de captura de ecrã do macOS, ou clica no ícone da barra de menus.
O ecrã congela por baixo da camada do Grip, no modo que usaste da última vez.
Arrasta uma área ou clica na última, que ainda lá está contornada.
Copia-a ou grava-a e, antes de copiares, desenha mesmo por cima do ecrã congelado.

O Grip espera na barra de menus, por isso a camada aparece **8 ms** depois do atalho.
É 12 vezes mais rápido do que o mais rápido piscar de olhos (uns 100 ms), 2 vezes mais rápido do que um bater de asas de um colibri (uns 20 ms), e cabe cem vezes num só batimento do coração em repouso (uns 0,8 s).
A imagem congelada chega uns 100 ms mais tarde: é o tempo que o macOS demora a entregar a imagem de um ecrã.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="A camada do Grip sobre um ecrã congelado: uma área de uma app web com um retângulo vermelho à volta do campo Project name, uma seta vermelha com o texto “Name it, then create” a apontar para o botão Create project, um sublinhado amarelo a caneta por baixo do título e dois nomes de projetos pixelizados. Ao lado da área está uma barra com seta, retângulo, caneta, texto, pixelização e seis cores, e por baixo há outra com Copy ⌘C.">
</p>

<p align="center">
  <sub>Um atalho, dois ou três traços, e ⌘C põe a captura no clipboard.</sub>
</p>

- **Grava.** Carrega em **↩︎**, e a gravação começa depois de uma contagem decrescente 3-2-1.
  A contagem mostra se o zoom automático está ativado, e com **Z** mudas isso.
  No botão da fonte escolhes um ecrã inteiro, uma janela, uma área, ou um iPhone ou iPad por USB, e ele mostra o que escolheste da última vez.
  Não rodes o iPhone ou o iPad a meio da gravação: a partir daí, a imagem fica deitada.
  Ao lado estão a câmara, o microfone e o áudio do sistema, com um ícone cada.
  O áudio do sistema é tudo o que as tuas outras apps tocam, por isso também leva as vozes de uma chamada.
- **Ou faz uma captura de ecrã.** **⌘C** copia logo a área, e **Guardar na Secretária**, no cartão que aparece a seguir, guarda-a num ficheiro.
  Se escolheres um ecrã ou uma janela, é isso que **⌘C** copia, e a janela sai sozinha, com os cantos transparentes.
  Copiada ou guardada a partir daqui, a captura mantém as cores Display P3 que o macOS usa.
  Os vídeos saem em sRGB, tal como uma captura que arranjes no editor.
- **Desenha primeiro.** Seta, retângulo, caneta e texto em seis cores, e pixelização, cada um na sua tecla (**A R P T B**).
  A caneta faz um traço suave, que afina com a velocidade ou responde à pressão de uma caneta digital.
  Arrasta o ponto do meio de uma seta para a curvares.
  Arrasta um retângulo, um texto ou uma parte pixelizada para outro sítio, e desfaz qualquer traço.
  Depois de escolheres uma ferramenta, **↩︎** também copia a captura: o que desenhas aqui não entra numa gravação.
- **Acerta no tamanho.** Arrasta as pegas, escreve um tamanho, fixa 16:9, 4:3, 1:1 ou 9:16, ou põe uma janela num tamanho predefinido.
  O tamanho de uma área é em píxeis.
  Os tamanhos predefinidos de uma janela são em pontos: 1280 × 720 dá 2560 × 1440 píxeis num ecrã Retina.
  Para mudar o tamanho de uma janela, o Grip precisa de System & App Protection Override (Acessibilidade antes do macOS 27).
  Do macOS 27.0 ao 27.2, a permissão chama-se Controlo do dispositivo e acesso a dados.
  Enquanto ajustas a área, há linhas que a dividem em terços.
  As linhas azuis medem, em píxeis, o espaço entre os lados que arrastas e o que está no ecrã, e com **Shift** num canto o espaço fica igual dos dois lados.
  Segura em **Z**, e uma lupa de vidro mostra os píxeis para onde apontas.
  Empurra uma área contra a borda do ecrã, e o ecrã recua, para uma janela encostada à borda ficar com margem na captura.
- **Uma barra de ferramentas que vem ter contigo.** Segue o cursor até ao ecrã em que trabalhas, e cada botão mostra o nome, e a tecla quando a tem, se apontares para ele.

### Enquanto gravas
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="O rascunho de uma landing page sobre um papel de parede de seda negra iluminada de azul a laranja: depois de ⌥⇧⌘D aparecer em forma de teclas, um traço vermelho rodeia o título “Get paid in days, not weeks.”, uma seta desce até ao botão Start free trial, e uma linha sublinha o preço de $24. A imagem afasta-se até mostrar a página inteira, e os traços desaparecem.">
  </picture>
</p>

<p align="center">
  <sub>Desenha no ecrã com ⌥⇧⌘D enquanto gravas.
  Os traços desaparecem sozinhos.</sub>
</p>

- **Câmara, microfone e áudio do sistema no mesmo relógio**, para os lábios baterem certo com a voz durante horas.
- **Uma bolha com a tua imagem** mesmo por baixo da câmara, para olhares para a lente.
  Quase desaparece quando apontas para ela, arrasta-se para onde quiseres e não aparece no vídeo: é na edição que escolhes o sítio da câmara.
- **Desenhos no ecrã** com **⌥⇧⌘D**.
  Os traços desaparecem do ecrã tal como vão desaparecer do vídeo.
- **Notas do orador** a passar num teleponto que só tu vês.
- **O Grip não aparece na imagem.** As janelas dele nunca entram na gravação, e os ícones da secretária também podem ficar ocultos.
  Com vários ecrãs, os controlos abrem-se onde estava a barra de ferramentas e não saem de lá, vá o rato para onde for.
- **Pausa, retoma ou apaga** uma gravação nos controlos de gravação, na barra de menus ou com um atalho.
  **Recomeçar** é um botão nos controlos.
  Para recomeçar ou apagar, o Grip pergunta-te sempre antes de perderes a gravação.
- **Avisos a tempo.** O Grip diz-te quando o microfone fica em silêncio ou se desliga, antes de a gravação se estragar.

### Apresenta numa chamada
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="O Grip a apresentar num ecrã partilhado: um painel de receitas congelado por baixo da barra de apresentação, que tem Capture, os fundos Frozen, Blank e Live, as ferramentas de desenho com a caneta escolhida, seis cores, desfazer e limpar. Um traço vermelho rodeia o salto no gráfico MRR growth, uma seta vermelha aponta para lá a partir das palavras “Launch day”, e uma linha amarela sublinha o MRR de $84,210.">
</p>

<p align="center">
  <sub>Numa chamada, o ecrã congela, e a caneta já está pronta.</sub>
</p>

Partilha o ecrã, carrega no atalho e clica em **Apresentar** na barra de ferramentas.
O ecrã onde tens o cursor congela, e a caneta já está pronta, por isso começas logo a desenhar para quem está a ver.

- **Três fundos.** Desenha no ecrã congelado (**1**), num quadro em branco (**2**) ou no ecrã em direto (**3**).
  Cada um guarda o seu desenho e desfaz só o que é seu, e um dissolve-se no outro quando mudas.
  Quando voltas do ecrã em direto para o congelado, o Grip congela o ecrã como está agora, sem nada desenhado.
- **As ferramentas das capturas de ecrã.** Seta, retângulo, caneta e texto em seis cores, e pixelização (**A R P T B**), e ainda uma borracha (**E**) que apaga cada forma por onde passa.
  A pixelização precisa de píxeis por baixo, por isso funciona no ecrã congelado.
  **Limpar tudo** apaga tudo de uma vez, e se desfizeres volta tudo.
- **O ecrã em direto continua a ser teu.** Aí, os traços desaparecem sozinhos ao fim de uns segundos, como numa gravação.
  Escolhe o ponteiro (**V**), e as tuas apps voltam a receber o rato e as teclas, por baixo da barra.
  Nessa altura, um **P** vai para a tua app, por isso clica na caneta, na barra, para voltares a desenhar.
- **Uma barra que podes mover.** Arrasta-a pela pega que tem na ponta esquerda.
  Em cada ecrã, fica onde a deixaste e, se a largares perto do primeiro sítio, volta para lá.
- **De volta às capturas.** **Capturar**, na barra, abre a barra de ferramentas, e o teu atalho ou o botão de fechar da barra fecha a apresentação.
  **Esc** também a fecha, exceto no ecrã em direto com o ponteiro: essa tecla vai para a tua app, por isso escolhe primeiro uma ferramenta na barra.

Quando outra app está a partilhar o teu ecrã, o botão **Apresentar** da barra de ferramentas diz “Estás a partilhar o ecrã”.
O Grip nunca começa uma apresentação sozinho: foste tu que o abriste, por isso escolhes tu.
O Grip deixa as janelas dele fora das tuas gravações, mas uma apresentação é para se ver, por isso a app que partilha o teu ecrã mostra-a.

### E partilha antes de perderes o ritmo
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Cada gravação acaba num pequeno cartão:

- **Copiar** dá-te um MP4 com menos de 20 MB, pronto a colar.
  Para caber, uma gravação mais longa desce para 30 fps e depois para uma imagem mais pequena.
  A partir de uns 11 minutos, uma gravação larga já não cabe, e o Grip avisa-te: encurta-a ou exporta-a sem limite de tamanho.
- **GIF** com menos de 10 MB, à medida dos READMEs e das issues do GitHub.
- **Link** para uma página de partilha que funciona ainda antes de o envio acabar.
- **Editar** abre o editor completo.

Depois de **Copiar** ou **GIF** criar o ficheiro, arrasta a pré-visualização para outra app e larga-o lá.
Uma captura de ecrã arrasta-se logo.
**Recentes**, na barra de menus, reabre as tuas últimas cem capturas de ecrã e gravações e os teus projetos recentes, com miniaturas, agrupados por data.

O cartão de uma captura de ecrã também tem **Editar**, para a deixares bonita para um post.
A captura abre-se no editor com o aspeto com que começam as gravações novas.
Escolhe um preset, um papel de parede, a margem, os cantos, uma sombra e uma proporção: 16:9, 4:5, 1:1 ou 9:16.
“Auto” e 16:9 mostram inteira uma captura larga.
Nas outras três, os lados ficam de fora, a não ser que escolhas **Ajustar** em **Recortar**.
Desenha lá mais setas, retângulos e texto, e move os que já tinhas desenhado na camada.
**⌘C** copia a imagem e **⌘S** guarda-a na Secretária, no tamanho da própria captura, até 8000 px no lado maior.
Para fazeres o mesmo com qualquer PNG, larga-o em cima do Grip.

## Fica bem logo à primeira
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Um painel de receitas sobre um papel de parede de seda negra iluminada de azul a laranja: uma lupa de vidro segue o cursor ao longo do gráfico MRR growth e amplia a dica de cada dia, sobe até aos valores Net new MRR e MRR e depois amplia o botão Export CSV, que passa a Exported.">
  </picture>
</p>

<p align="center">
  <sub>Uma lupa de vidro amplia um só ponto e deixa o resto do painel à vista.</sub>
</p>

- **Zoom automático.** Ativa-o nas Definições, e os cliques e a escrita passam a zooms.
  Está desativado até o ativares: até lá, vês a gravação tal como a fizeste.
  Escolhe um estilo: a câmara aproxima-se do que estás a fazer, uma lupa amplia-o com a imagem quieta, ou as duas coisas.
  No estilo “Câmara”, a imagem fica quieta durante o zoom, e um clique isolado não faz zoom.
  Escolhe uma intensidade, “Subtil”, “Equilibrada” ou “Forte”, conforme o tamanho que queres para o texto no vídeo.
  O Grip calcula o zoom a partir do tamanho do ecrã que gravas, para texto de 13 pt, o tamanho habitual no Mac.
  Se esse texto já se lê bem, como acontece muitas vezes numa janela pequena, não há zoom.
  O Grip não mede o texto da tua app, por isso, se for mais pequeno, carrega em `Z` no editor para adicionares um zoom.
  Cada zoom é um elemento normal da linha de tempo, e podes movê-lo, mudar-lhe a duração ou desativá-lo.
  Escolhe entre um movimento suave e um movimento focado, que assenta depressa.
- **Uma lupa de vidro.** Amplia um ponto e deixa o resto do ecrã à vista.
  A lupa fica quieta sobre o que estás a fazer, ou segue o cursor ao longo de um gráfico ou de uma linha de texto.
  Desvia a luz como o vidro a sério, e fica líquida quando queres que se estique.
  Escolhe-lhe o tamanho, e cada zoom que adicionares fica com o último aspeto que escolheste.
- **Texto nítido ao perto.** O texto de que te aproximas fica nítido, na pré-visualização e na exportação, sem teres de ativar nada.
- **Um cursor que dá gosto ver.** É redesenhado a partir dos eventos: suave, passa exatamente por cada clique, desaparece quando está parado e tem desfocagem de movimento.
  Cada clique solta um pulso pelo próprio ecrã, e a lupa e os zooms levam-no com eles.
  Ou escolhe uma onda de luz, um círculo discreto ou uma mira que se fecha sobre o clique, e ainda sons de clique, um tamanho maior ou um círculo como o de um toque.
- **As teclas em que carregas, no vídeo.** Os atalhos aparecem em forma de tecla, como as do Mac e com o esquema do teu teclado.
  As letras que escreves nunca aparecem, nem os atalhos de uma só letra.
  Segura em **⇧**, **⌥** ou **⌘** enquanto clicas, e o vídeo também mostra isso.
  Permite System & App Protection Override, para o Grip receber as tuas teclas: sem isso, elas não aparecem, e a escrita não faz zoom.
  O que escreves num campo de palavra-passe fica privado.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Uma lista de tarefas com o título Relay 2.0 launch: enquanto uma voz fala, legendas grandes mostram, palavra a palavra, “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” e “Pricing page, done.”, cada item ganha um visto e a barra de progresso vai-se enchendo. Depois vem “And…”, o último item, Go live, ganha o visto, e o estado passa a Live.">
  </picture>
</p>

<p align="center">
  <sub>As legendas palavra a palavra contam a história, mesmo sem som.</sub>
</p>

- **Legendas escritas no teu Mac.** O NVIDIA Parakeet v3 transcreve 25 línguas europeias, incluindo o português, sem sair do teu Mac, e marca o tempo de cada palavra.
  Clica em **Transcrever** no separador Legendas do editor, e elas aparecem na pré-visualização e no MP4.
  Escolhe se vêm linha a linha ou palavra a palavra, a surgir aos poucos ou a deslizar.
  O separador Transcrição também transcreve, mas não ativa as legendas: quem o faz é **Mostrar legendas**, no separador Legendas.
  As 25 línguas são alemão, búlgaro, checo, croata, dinamarquês, eslovaco, esloveno, espanhol, estónio, finlandês, francês, grego, húngaro, inglês, italiano, letão, lituano, maltês, neerlandês, polaco, português, romeno, russo, sueco e ucraniano.
- **Uma voz que parece gravada em estúdio.** O DeepFilterNet3 baixa o ruído de fundo no teu Mac, um de-esser suaviza os “s” que assobiam, e um nivelador lento não deixa perder as frases ditas baixinho.
  A tua voz fica a -14 LUFS, como nos vídeos online, com um limitador para nada distorcer.
- **Uma imagem limpa, ao teu gosto.** As gravações novas mostram o ecrã de ponta a ponta.
  Escolhe um papel de parede, e o Grip junta a margem para ele se ver.
  Se desfizeres, saem os dois de uma vez.
  Para teres cantos arredondados e uma sombra suave, basta arrastar uma barra.

## Edita vídeo como quem edita texto
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="O editor do Grip: a pré-visualização mostra uma lupa de vidro sobre o botão Create project, com uma legenda por baixo, o painel da transcrição mostra três bordões riscados, e a linha de tempo mostra um zoom e uma lupa por cima dos clips, divididos nos sítios de onde os bordões saíram.">
</p>

- **Edita pela transcrição.** Seleciona palavras, carrega em Delete, e elas saem também do vídeo.
  O Grip encontra os bordões e as pausas longas: um clique marca-os todos, e outro remove os bordões ou encurta as pausas.
  Uma pausa com mais de 1 s encolhe para 0,5 s, a não ser que tenha um clique, uma tecla ou scroll: aí, o Grip não lhe mexe.
  Os bordões são sons como “hã” e “hum”, nunca palavras a sério como “tipo”.
  O Grip conhece-os em 14 das 25 línguas: alemão, checo, dinamarquês, eslovaco, espanhol, francês, inglês, italiano, neerlandês, polaco, português, russo, sueco e ucraniano.
  Faz duplo clique numa palavra para lhe corrigires a legenda.
- **Uma linha de tempo para usar com o teclado.** `C` divide, `X` apaga e fecha o espaço, `Z` adiciona um zoom, e com `⌘K` chegas a todas as ações.
  Copia, cola, duplica e junta clips, repõe a duração original de um clip ou recupera o que cortaste.
  Os zooms, os layouts da câmara e as máscaras ficam em pistas por cima do vídeo, e uma pista só aparece quando tem alguma coisa.
  Seleciona uma pista, e só divides e apagas nela, enquanto as outras ficam como estão.
- **Clips que mostram o que têm.** Cada clip tem imagens do que lá está dentro.
  Arrasta um clip para outro sítio, e os zooms e as legendas vão com ele.
- **Encurta ao fotograma.** Arrasta a ponta de um clip, e a pré-visualização mostra esse fotograma, com uma lupa para andares um fotograma de cada vez.
- **Recorta** a gravação até ficar só a parte que interessa, e os zooms apontam para dentro do recorte.
  Em “Recortar”, escolhe uma proporção e depois **Preencher**, para a gravação a encher, ou **Ajustar**, para caber lá inteira.
- **Velocidade sem voz de esquilo.** Qualquer clip vai de 0.25× a 8×, e o tom da voz não muda.
- **Repete uma frase com uma voz off.** Carrega em `V` e fala por cima do vídeo a partir da cabeça de leitura: o microfone da gravação fica sem som por baixo, e o áudio do sistema continua a ouvir-se.
  O Grip melhora também a voz nova, e as legendas mostram o que disseste.
- **Som e cursor em cada clip.** Regula o microfone e o áudio do sistema, cada um desde sem som até 200%, oculta o cursor ou desativa-lhe a suavização num só clip.
  Uma música de fundo toca por baixo de tudo e repete-se sem falhas.
- **Layouts da câmara.** Picture-in-picture, ecrã completo, ecrã dividido ou câmara oculta, com movimento quando mudas de um para outro.
  O ecrã dividido mostra a gravação inteira em todos os formatos.
  Com picture-in-picture ou com a câmara oculta, é o formato que decide quanto da gravação se vê.
- **Máscaras.** Desfoca ou pixeliza o que for sensível, ou destaca o que interessa.
  Aparece uma máscara de cada vez, e ela não sai do sítio durante os zooms.
  Mas não acompanha o scroll: quando a página se mexe, o que tapaste pode sair de baixo dela.
  Uma máscara tapa o vídeo que exportas, e o projeto guarda o que está por baixo.
- **Nada se perde.** A gravação em bruto nunca muda.
  As edições guardam-se sozinhas à medida que as fazes, e podes desfazê-las todas.

## Ao teu gosto
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Uma app de calendário numa moldura de MacBook, sobre um papel de parede de seda negra iluminada de azul a laranja: a imagem aproxima-se enquanto alguém arrasta um evento novo, escreve “Design review”, convida Maya Chen, escolhe um verde-sálvia e guarda, e depois afasta-se até mostrar o portátil inteiro, com o evento novo na semana.">
  </picture>
</p>

<p align="center">
  <sub>Uma moldura de MacBook e um papel de parede, escolhidos depois de gravar.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Uma grelha com 28 papéis de parede do Grip: dunas claras de primavera, dunas quentes ao pôr do sol, dobras cor-de-rosa e violeta, cores fortes sobre azul-marinho, dobras de madrepérola, seda cinzenta sobre preto, e brilhos, rastos e anéis de néon.">
</p>

- **166 papéis de parede** em 7 coleções: Primavera, Pôr do sol, Radiante, Energia, Iridescente, Meia-noite e Néon.
  Cada um é desenhado na hora pela GPU, por isso fica nítido em qualquer tamanho e em qualquer formato.
  Ou usa os papéis de parede do macOS, um gradiente, uma cor ou qualquer imagem, desfocados se quiseres.
  Adiciona a tua imagem uma vez, e ela fica à tua espera em todos os projetos.
- **Um contorno** à volta da gravação, de qualquer cor.
- **Molduras do dispositivo** para MacBook, iPhone e iPad.
- **Todos os formatos:** 16:9, 9:16, 4:5, 1:1 ou uma proporção personalizada.
  “Auto” dá ao vídeo a proporção da gravação, e um formato largo, como 16:9, também a mostra inteira.
  Escolhe 1:1, 4:5 ou 9:16 no menu dos formatos, e uma gravação larga enche a altura: os lados ficam de fora, e a imagem segue o cursor.
  De uma gravação em 16:10, vê-se cerca de 62% da largura em 1:1, 50% em 4:5 e 35% em 9:16.
  Para escolheres a parte que se vê, abre **Recortar**, escolhe lá a proporção e depois **Preencher**: a parte que marcares enche o formato e fica quieta.
  Se escolheres **Ajustar**, a gravação cabe inteira no formato, sobre o fundo, e os zooms funcionam como num vídeo largo.
  O menu dos formatos passa então a dizer “Ajustar a 9:16”, e um formato que escolhas nesse menu volta a encher a altura.
- **Estilos da câmara:** em círculo, arredondada ou quadrada, espelhada ou não, sem o fundo, a seguir o teu rosto e oculta quando não falas.
  Muda-lhe as cores com um estilo já incluído ou com a tua LUT `.cube`.
- **Os presets** guardam o aspeto todo num ficheiro `.grippreset`, que levas para onde quiseres, com as imagens e o **Ajustar** incluídos.

## Exportar e partilhar
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="A mesma gravação de um chat exportada em três formatos, lado a lado: 16:9 para o YouTube, 1:1 para o LinkedIn e 9:16 para Reels. Em cada um, a imagem segue o trabalho enquanto alguém abre uma conversa, responde “Safari + iOS look good. Ship it 🚀”, envia com ⌘↩︎ e reage com 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Uma gravação, três formatos.
  O quadrado e o vertical seguem o cursor, e os lados da gravação ficam de fora.</sub>
</p>

- **MP4** em H.264 ou HEVC, de 720p a 4K, a 30 ou 60 fps.
  O motor de multimédia do teu Mac codifica-o com fotogramas B (B-frames), diretamente da GPU, por isso guarda mais detalhe no mesmo tamanho.
  A qualidade vai do ficheiro maior para o mais pequeno: “Estúdio”, “Redes sociais”, “Web” e “Leve”.
  Começa em “Redes sociais”.
  Escolhe um limite de tamanho, 5, 10, 15 ou 20 MB, e o Grip faz o ficheiro caber nele.
- **GIF** com uma paleta para cada cena, para as cores não piscarem, com o número de repetições que quiseres e os mesmos limites de tamanho.
- **Para um ficheiro, para o clipboard ou para um link.** As exportações esperam a vez em segundo plano enquanto continuas a editar, e a exportação em lote trata de muitos projetos de uma só vez.
- **Legendas** em SRT ou VTT, que batem certo depois de cada corte e mudança de velocidade.
- **Links de partilha** com comentários no segundo exato, links privados e contagem de visualizações.
  O primeiro link de um projeto é público, mesmo que o cries no cartão: quem o tiver pode ver.
  Para começares com um privado, escolhe **Link privado** em **Partilhar**, no editor, antes de o criares.
  Depois disso, um novo link de vídeo é tão privado como o mais recente que o projeto ainda tem, também a partir do cartão ou de um agente que não diga qual quer.
  Um novo link do projeto guia-se da mesma maneira pelo link de projeto mais recente.
  Se já não houver nenhum, ou se o envio do link mais recente tiver falhado, o Grip guia-se pelo que veio por último: um link que criaste ou mudaste, de qualquer dos dois tipos, ou uma escolha em **Visibilidade**.
  Por isso, depois de apagares um link privado, o próximo pode ser público: olha para **Visibilidade**, em **Partilhar**, antes de o criares.
  Quando tornas um link privado, ele recebe um endereço novo, e o antigo deixa de funcionar.
  Os envios continuam depois de a internet falhar ou de reiniciares.
  Também dá para partilhares o projeto inteiro, pronto a editar: a outra pessoa abre-o no Grip com um só link.
  Recebe também a gravação em bruto: o que cortaste, o que está por baixo de uma desfocagem ou de outra máscara, e todas as teclas em que carregaste, exceto nos campos de palavra-passe.

## Privado de raiz
<!-- en private-by-design 068e677670e3 -->

Gravar, editar, transcrever e remover o fundo: tudo acontece no teu Mac.
Para gravar e editar não precisas de conta.
Para partilhar um link, inicias sessão em bestboy.dev, uma só vez.
Clica no ícone da barra de menus com o botão direito para iniciares ou terminares sessão.
Nenhuma definição desativa a partilha: um vídeo ou um projeto só vai para a internet quando tu ou um agente o partilha.
Um projeto tem mais do que o vídeo mostra, por isso partilha o vídeo quando a gravação em bruto deve ficar contigo.
O Grip partilha estatísticas de utilização, por exemplo que acabou uma gravação ou uma exportação, e nunca o que gravas.
Com sessão iniciada, as estatísticas vão com a tua conta.
Sem sessão iniciada, vão com um ID aleatório desta instalação, que nunca é associado a ti nem à tua conta.
Contam também os dias em que usas o Grip e os passos da configuração inicial a que chegas, uma vez cada passo.
A configuração inicial avisa-te disso, e podes desativar as estatísticas nas Definições: o Grip envia então uma última estatística, sem ID, e apaga o ID da instalação.
Com `DO_NOT_TRACK=1` definido, o Grip não envia nenhuma, e continua a procurar atualizações.
Os relatórios de falhas ficam no teu disco.
O Grip vai à internet para isto, e para mais nada:

- **Atualizações**, de `github.com`: uma verificação quando o Grip se abre e mais ou menos a cada 4 horas, e depois o download.
  A verificação leva um ID aleatório desta instalação, diferente do das estatísticas.
- **Estatísticas de utilização**, para `bestboy.dev`: as que estão aqui em cima, até as desativares.
- **O modelo de transcrição**, de `huggingface.co`: cerca de 670 MB, uma só vez, na primeira transcrição que tu ou um agente fizerem.
- **A tua conta**, em `bestboy.dev`: quando inicias ou terminas sessão e, com sessão iniciada, de cada vez que abres uma gravação no editor.
- **Links de partilha**, em `bestboy.dev`: quando tu ou um agente enviam um vídeo ou um projeto, quando mudas quem pode ver um link ou o apagas, e quando abres **Partilhar**, que vai buscar as visualizações e o número de comentários.
  Um envio interrompido continua da próxima vez que o Grip se abrir.
- **Os comentários de um link**, em `bestboy.dev`: quando um agente os lê ou lhes responde.
- **Um projeto partilhado**, do endereço que está no link: quando abres esse link no Grip.
- **Uma página que um agente grava**, no endereço que o agente dá: abre-se como num browser, com tudo o que lá está.

Os links em que clicas, como o deste guia no menu Ajuda, abrem-se no teu browser.

O Grip vive na barra de menus e, quando se abre com o início de sessão do Mac, fica ali sem dar nas vistas.
As atualizações são descarregadas em segundo plano e instalam-se quando não estás a usar o Mac, nunca durante uma gravação ou uma exportação.

## Atalhos
<!-- en shortcuts 59ca4d416da8 -->

| Em qualquer lado | |
| --- | --- |
| **O teu atalho** | Capturar: abrir a camada, ou parar a gravação (define-se na configuração inicial ou nas Definições) |
| **⌥⇧⌘P** | Pausar ou retomar |
| **⌥⇧⌘D** | Desenhar no ecrã durante a gravação |
| **⌥⇧⌘⌫** | Apagar a gravação, depois de o Grip te perguntar |
| **⌥⌘.** | Iniciar ou parar o teleponto com as notas do orador |

| Na camada | |
| --- | --- |
| **↩︎** | Gravar a área, a janela ou o ecrã; com uma ferramenta de desenho escolhida, copiar a captura |
| **Z** | Durante a contagem decrescente: ativar ou desativar o zoom automático |
| **⌘C** | Copiar a captura |
| **A R P T B** | Seta, retângulo, caneta, texto, pixelização |
| **Z** (segurar) | Enquanto ajustas uma área: uma lupa de vidro por cima dela |
| **⇧** (segurar) | Num canto: o mesmo espaço dos dois lados |
| **Esc** | Fechar a camada |

| Enquanto apresentas | |
| --- | --- |
| **1** / **2** / **3** | O ecrã congelado / um quadro em branco / o ecrã em direto |
| **A R P T B** / **E** | Seta, retângulo, caneta, texto, pixelização / borracha |
| **V** | Ponteiro: no ecrã em direto, as tuas apps recebem o rato e as teclas até clicares numa ferramenta da barra |
| **⌘Z** | Desfazer |
| **O teu atalho** / **Esc** | Fechar a apresentação / fechá-la também, exceto no ecrã em direto com o ponteiro |

| No editor | |
| --- | --- |
| **Espaço** | Reproduzir ou pausar |
| **C** ou **⌘B** | Dividir na cabeça de leitura |
| **Q** / **W** | Apagar o início do clip, até à cabeça de leitura / o fim, a partir da cabeça de leitura |
| **S** ou segurar em **⌥** | Ferramenta de divisão |
| **X** | Apagar e fechar o espaço (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Adicionar um zoom / escolher o nível, de 1.5× a 6× / ativá-lo ou desativá-lo |
| **B** | Adicionar uma desfocagem |
| **L** / **M** | Adicionar um layout da câmara / silenciar um clip |
| **V** | Gravar uma voz off, e pará-la |
| **← →** / **↑ ↓** | Andar 0,5 s (1 s com **⇧**) / saltar entre cortes |
| **Home** / **End** | Ir para o início / para o fim |
| **⌘C** / **⌘V** / **⌘D** | Copiar / colar na cabeça de leitura / duplicar |
| **⌘X** / **⌘A** | Cortar a seleção, para a colar noutro sítio / selecionar tudo |
| **⌘Z** / **⇧⌘Z** | Desfazer / refazer |
| **⌘+** / **⌘-** / **⌘0** | Ampliar a linha de tempo / reduzi-la / ajustá-la à janela |
| **⌘E** / **⇧⌘E** | Repetir a última exportação ou, da primeira vez, abrir o menu de exportação / abrir o menu |
| **⌘C** / **⌘S** | Numa captura de ecrã: copiar a imagem / guardá-la na Secretária |
| **⌘O** / **⌘I** | Abrir um projeto / importar um vídeo |
| **⇧⌘R** | Mostrar o projeto no Finder |
| **⌘,** | Abrir as Definições |
| **⌘K** | Menu de comandos: todas as ações, com pesquisa |

| Na janela Recortar | |
| --- | --- |
| **← → ↑ ↓** | Mover o recorte 1 px, ou 10 px com **⇧** |
| **⇧** / **⌥** (segurar) | Enquanto mudas o tamanho: manter a proporção / partir do centro |
| **↩︎** / **Esc** | Recortar / fechar sem mudar nada |

Comanda o Grip a partir do Raycast, da app Atalhos ou de um script, com links `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agentes
<!-- en agents d8ced593cb7e -->

O Grip é um servidor MCP: com as ferramentas dele, as apps de agentes listam, cortam, aceleram e exportam os teus projetos, fazem zoom, põem legendas e partilham.
As edições a um projeto aberto no editor aparecem lá à tua frente, como um só passo que podes desfazer.
Um agente também lê os comentários que a tua equipa deixa num link de partilha, cada um no seu momento e no seu sítio do vídeo, com o fotograma que lá está.
Corrige o que pediram, responde a cada conversa e marca-a como resolvida.
Nenhuma ferramenta apaga nada, as exportações nunca substituem um ficheiro, e um agente que precise do Grip abre-o na barra de menus.

Para juntares o Grip ao Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

No Claude Desktop, junta-o a `~/Library/Application Support/Claude/claude_desktop_config.json`.
O Grok Build (antigo Cursor) usa o mesmo JSON em `~/.cursor/mcp.json`, e o Devin Desktop (antigo Windsurf) em `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

O comando e o JSON também estão nas Definições, na secção Agentes, com botões “Copiar”.

Um agente que mudou uma app web pode gravar a alteração sem ninguém ao teclado.
O `record_demo` abre a página onde ninguém a vê e clica, faz hover, escreve, carrega em teclas, faz scroll e espera, com um cursor que se mexe como se uma mão o levasse.
O resultado é um projeto normal do Grip, com um cursor suave, efeitos de clique e, se o tiveres ativado nas Definições, zoom automático.
Vêm também um MP4, um GIF, um fotograma de cada passo e, se o pedires, um link de partilha.
Até onde se aproxima depende da intensidade que escolheste e do tamanho da página.
No tamanho predefinido, 1440 × 900, e sem preset, a intensidade inicial, “Subtil”, mostra a página inteira, sem zoom.
“Equilibrada” aproxima a câmara até 1.3×, e “Forte” até 1.65×.
O `say` de um passo dá-lhe um nome e passa a capítulo do link.
Se o agente der o link de uma demo anterior, o vídeo novo passa a ser a versão seguinte dela, por isso o pull request ou o chat que tem o link mostra a correção sem outra mensagem.
Os ficheiros vão para a pasta da tua última exportação ou, se ainda não houver nenhuma, para a Secretária.
Não têm limite de tamanho, tal como tudo o que um agente exporta, por isso o GIF de uma demo longa pode passar dos 10 MB.
O `record_demo` não precisa da permissão Gravação do ecrã e de áudio do sistema e, quando um passo falha, diz qual foi e porquê, e não guarda nada.

Todas as ferramentas também correm numa shell, para scripts e para agentes sem MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

O comando escreve a resposta e os dados em JSON, guarda as imagens numa pasta temporária e escreve os caminhos delas, e sai com um código diferente de zero quando a chamada falha.

Uma exportação, uma partilha, uma transcrição ou uma demo que demore mais de 45 s responde nessa altura, com o estado `running`, e o trabalho continua.
O `export_status`, com o ID que vem na resposta, espera pelo resto, e para uma transcrição volta-se a chamar o `transcribe_project`.

## Debaixo do capô
<!-- en under-the-hood d93892bb5a14 -->

O Grip assenta em três regras, por isso os bugs típicos dos gravadores de ecrã não têm por onde entrar.

- **Fontes em bruto, pistas separadas.** O ecrã sem o cursor, a câmara, o microfone, o áudio do sistema e o registo do rato e do teclado.
  O cursor é redesenhado a partir dos eventos, e é por isso que o podes suavizar, ocultar ou juntar-lhe efeitos de clique.
- **Um só mapa do tempo.** Cada zoom, cada palavra das legendas e cada tecla vive no tempo da gravação original e chega ao vídeo final por um só mapa, com os cortes e as mudanças de velocidade.
  As legendas e o áudio continuam sincronizados depois de centenas de cortes.
- **Desenho puro.** O fotograma no instante *t* é uma função do projeto e de *t*.
  A pré-visualização e a exportação partilham um motor de desenho em WebGPU e um grafo de áudio, por isso são iguais, fotograma a fotograma.

Por dentro: Electron e Svelte 5 para a app, um addon em Rust (napi-rs, objc2) para o ScreenCaptureKit, o AVFoundation, os event taps do CoreGraphics, o Vision e a codificação com o VideoToolbox, um compositor em WebGPU com fotogramas que chegam ao VideoToolbox sem sair da GPU, WebCodecs para descodificar e o [mediabunny](https://github.com/Vanilagy/mediabunny) para juntar as pistas num só ficheiro.

## Compilar a partir do código-fonte
<!-- en build-from-source ad9e88e41a76 -->

Precisas do macOS 15 ou posterior num Mac com Apple silicon, do Node 24, do Rust e das ferramentas de linha de comandos do Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Não tens tempo para gravar?
Cria um projeto de demo de 24 segundos (precisas do `ffmpeg`) e abre-o:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Corre os testes com `npm test`, `npm run check` e `cd native && cargo test`.
