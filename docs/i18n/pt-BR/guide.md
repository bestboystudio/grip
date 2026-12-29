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
  <a href="guide.md">🇧🇷&nbsp;Português&nbsp;(Brasil)</a> ·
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
  <sub>Traduzimos esta página automaticamente. Algo soa estranho? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=pt-BR&where=guide">Conte pra gente</a></sub>
</p>
<!-- /languages -->

Tudo o que o Grip faz, em um arquivo só: capturar, apresentar, o acabamento automático, o editor, o visual, exportar, privacidade, atalhos, agentes, como funciona e como compilar.
A versão curta é o [README](README.md).

## Capture com um atalho só
<!-- en capture-in-one-keystroke 1779d456f672 -->

Aperte o seu próprio atalho, que pode até ser o de captura de tela do macOS, ou clique no ícone da barra de menus.
A tela congela sob a camada do Grip, no último modo que você usou.
Arraste sobre uma área ou clique na última: o contorno dela continua lá.
Copie ou grave, e, antes de copiar, desenhe direto na tela congelada.

O Grip espera na barra de menus, então a camada aparece **8 ms** depois do atalho.
Isso é 12 vezes mais rápido que a piscada mais rápida (cerca de 100 ms), 2 vezes mais rápido que uma batida de asas de um beija-flor (cerca de 20 ms) e cabe cem vezes em uma batida do coração em repouso (cerca de 0,8 s).
A imagem congelada vem uns 100 ms depois: é o tempo que o macOS leva para entregar uma tela.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="A camada do Grip sobre uma tela congelada: uma área selecionada de um app web, com um retângulo vermelho em volta do campo Project name, uma seta vermelha com o texto “Name it, then create” que aponta para o botão Create project, um traço amarelo de caneta embaixo do título e dois nomes de projeto pixelados. Ao lado da área fica uma barra com seta, retângulo, caneta, texto, pixelado e seis cores, e embaixo dela, outra com Copy ⌘C.">
</p>

<p align="center">
  <sub>Um atalho, algumas marcações, e ⌘C põe tudo na área de transferência.</sub>
</p>

- **Grave.** Aperte **↩︎**, e a gravação começa depois de uma contagem regressiva 3-2-1.
  A contagem mostra se o zoom automático está ativado, e **Z** ativa ou desativa.
  No botão de origem, você escolhe uma tela inteira, uma janela, uma área ou um iPhone ou iPad por USB, e ele mostra a sua última escolha.
  Deixe o iPhone ou iPad na mesma posição a gravação inteira: se você virar o aparelho no meio, o vídeo fica deitado dali em diante.
  A câmera, o microfone e o áudio do sistema são um ícone cada, ao lado desse botão.
  O áudio do sistema é tudo o que os outros apps tocam, então as vozes de uma chamada também entram.
- **Ou faça uma captura de tela.** **⌘C** copia a área na hora, e **Salvar na Mesa**, no cartão que aparece depois, guarda a captura em um arquivo.
  Se você está escolhendo uma tela ou uma janela, **⌘C** copia essa tela ou janela; uma janela sai sozinha, com cantos transparentes.
  Copiada ou salva daqui, a captura mantém as cores Display P3 que o macOS usa.
  Os vídeos saem em sRGB, e uma captura que você arruma no editor também.
- **Faça as marcações antes.** Seta, retângulo, caneta e texto em seis cores, e pixelado, cada um em uma tecla (**A R P T B**).
  A caneta faz um traço suave, que afina com a velocidade, ou com a pressão de uma caneta digital.
  Arraste o ponto no meio de uma seta para ela fazer uma curva.
  Arraste qualquer retângulo, texto ou parte pixelada para mudar de lugar, e dá para desfazer cada traço.
  Depois que você escolhe uma ferramenta, **↩︎** também copia a captura: os desenhos feitos aqui não entram em uma gravação.
- **Acerte o tamanho exato.** Arraste as alças, digite um tamanho, trave em 16:9, 4:3, 1:1 ou 9:16, ou ponha uma janela em um tamanho pronto.
  O tamanho de uma área é em pixels.
  Os tamanhos prontos de uma janela são em pontos: 1280 × 720 sai com 2560 × 1440 pixels em uma tela Retina.
  Para mudar o tamanho de uma janela, o Grip precisa da permissão “System & App Protection Override” (“Acessibilidade” antes do macOS 27).
  Do macOS 27.0 ao 27.2, essa permissão se chama “Controle do Dispositivo e Acesso a Dados”.
  Enquanto você ajusta a área, linhas dividem o espaço em terços.
  Linhas azuis medem, em pixels, a distância entre os lados que você arrasta e o que está na tela, e **Shift** em um canto deixa os dois lados iguais.
  Segure **Z** para ter uma lupa de vidro sobre os pixels que você está mirando.
  Empurre uma área contra a borda da tela, e a tela recua, então uma janela colada na borda ganha margem na captura.
- **Uma barra de ferramentas que vai até você.** Ela segue o cursor até a tela em que você está trabalhando, e cada botão mostra o nome dele quando você aponta, e a tecla, se tiver uma.

### Enquanto você grava
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="O rascunho de uma landing page sobre um papel de parede de seda preta iluminada do azul ao laranja: as teclas ⌥⇧⌘D aparecem, um traço vermelho circula o título “Get paid in days, not weeks.”, uma seta desce até o botão Start free trial, e uma linha sublinha o preço de $24. A imagem se afasta até mostrar a página inteira, e os traços somem.">
  </picture>
</p>

<p align="center">
  <sub>Desenhe na tela com ⌥⇧⌘D enquanto grava.
  Os traços somem sozinhos.</sub>
</p>

- **Câmera, microfone e áudio do sistema no mesmo relógio**, então a voz bate com os lábios por horas.
- **Uma bolha da câmera** logo abaixo da sua câmera, para você olhar para a lente.
  Ela fica transparente quando você aponta para ela, vai para onde você arrastar e não aparece no vídeo: o lugar da câmera você escolhe na edição.
- **Desenhe na tela** com **⌥⇧⌘D**.
  Os traços somem na tela do mesmo jeito que vão sumir no vídeo.
- **Anotações do apresentador** que rolam em um teleprompter que só você vê.
- **O Grip fica fora da imagem.** As janelas dele nunca aparecem na gravação, e dá para ocultar os ícones da mesa também.
  Com várias telas, os controles abrem onde estava a barra de ferramentas e ficam ali, não importa para onde o mouse vá.
- **Pause, retome ou apague** uma gravação pelos controles de gravação, pela barra de menus ou por um atalho.
  **Recomeçar** é um botão nos controles.
  Tanto para recomeçar quanto para apagar, o Grip pergunta antes de você perder a gravação.
- **Avisos que importam.** O Grip avisa quando o microfone fica mudo ou é desconectado, antes de a gravação ir por água abaixo.

### Apresente em uma chamada
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="O Grip apresentando em uma tela compartilhada: um painel de receita congelado embaixo da barra de apresentação, que tem Capture, os fundos Frozen, Blank e Live, as ferramentas de desenho com a caneta escolhida, seis cores, desfazer e limpar. Um traço vermelho circula o salto no gráfico MRR growth, uma seta vermelha sai das palavras “Launch day” e aponta para ele, e uma linha amarela sublinha o MRR de $84,210.">
</p>

<p align="center">
  <sub>Apresente em uma chamada: a tela congela, e a caneta está pronta.</sub>
</p>

Compartilhe a tela, aperte o seu atalho e clique em **Apresentar** na barra de ferramentas.
A tela em que está o cursor congela, e a caneta já está pronta, então você sai desenhando na hora para quem está assistindo.

- **Três fundos.** Desenhe na tela como estava (**1**), em uma lousa (**2**) ou na tela ao vivo (**3**).
  Cada um guarda o próprio desenho e o próprio “Desfazer”, e um se dissolve no outro.
  Quando você volta da tela ao vivo para a congelada, o Grip congela a tela como ela está agora, sem nada desenhado.
- **As ferramentas da captura.** Seta, retângulo, caneta e texto em seis cores, e pixelado (**A R P T B**), e mais uma borracha (**E**), que apaga cada forma por onde passa.
  O pixelado precisa de pixels embaixo dele, então funciona na tela congelada.
  **Limpar tudo** tira tudo de uma vez, e “Desfazer” traz de volta.
- **A tela ao vivo continua sua.** Ali os traços somem sozinhos depois de alguns segundos, como em uma gravação.
  Escolha o ponteiro (**V**), e os seus apps voltam a receber o mouse e as teclas, embaixo da barra.
  Aí um **P** que você aperta vai para o seu app, então clique na caneta da barra para desenhar de novo.
- **Uma barra que sai da frente.** Arraste pela alça, na ponta esquerda.
  Em cada tela, ela fica onde você deixou, e, se você soltar perto do lugar de origem, ela volta para lá.
- **De volta à captura.** **Capturar**, na barra, abre a barra de ferramentas, e o seu atalho ou o botão de fechar da barra encerra a apresentação.
  **Esc** também encerra, menos na tela ao vivo com o ponteiro: ali a tecla vai para o seu app, então escolha antes uma ferramenta na barra.

Quando outro app está compartilhando a sua tela, o botão **Apresentar** da barra de ferramentas diz “Sua tela está compartilhada”.
O Grip nunca começa uma apresentação por conta própria: quem abriu foi você, então quem escolhe é você.
O Grip deixa as próprias janelas fora das suas gravações, mas uma apresentação existe para ser vista, então ela aparece no app que compartilha a sua tela.

### Depois compartilhe sem perder o ritmo
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Toda gravação termina em um cartãozinho:

- **Copiar** faz um MP4 com menos de 20 MB, pronto para colar.
  Para caber, uma gravação mais longa cai para 30 fps e depois para uma imagem menor.
  A partir de uns 11 minutos, uma gravação larga não cabe mais, e o Grip avisa: encurte ou exporte sem limite de tamanho.
- **GIF** faz um com menos de 10 MB, na medida para READMEs e issues do GitHub.
- **Link** leva a uma página que funciona antes mesmo de o envio terminar.
- **Editar** abre o editor completo.

Depois que **Copiar** ou **GIF** cria o arquivo, arraste a prévia até outro app e solte ali.
Uma captura de tela dá para arrastar na hora.
**Recentes**, na barra de menus, reabre as suas últimas cem capturas e gravações, e os seus projetos recentes, com miniaturas agrupadas por data.

O cartão de uma captura também tem **Editar**, para dar um trato nela antes de postar.
Ela abre no editor com o mesmo visual com que as gravações novas começam.
Escolha um preset, um papel de parede, a margem, os cantos, uma sombra e um formato: 16:9, 4:5, 1:1 ou 9:16.
Auto e 16:9 mostram inteira uma captura larga, e nos outros três os lados ficam de fora, a não ser que você escolha **Ajustar** em **Recortar**.
Ali dá para desenhar mais setas, retângulos e texto, e mover os que você já tinha desenhado na camada do Grip.
**⌘C** copia a imagem, e **⌘S** salva na Mesa, no tamanho da própria captura, até 8000 px no lado maior.
Solte qualquer PNG no Grip para fazer o mesmo com ele.

## O acabamento já vem pronto
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Um painel de receita sobre um papel de parede de seda preta iluminada do azul ao laranja: uma lupa de vidro segue o cursor pelo gráfico MRR growth e amplia a dica de cada dia, sobe até os valores de Net new MRR e MRR e depois amplia o botão Export CSV, que passa para Exported.">
  </picture>
</p>

<p align="center">
  <sub>Uma lupa de vidro amplia um ponto e mantém o resto do painel à vista.</sub>
</p>

- **Zoom automático.** Ative nos Ajustes, e os cliques e a digitação viram zooms.
  Ele fica desativado até você ativar: a gravação sai do jeito que você fez.
  Escolha um estilo: a imagem se aproxima do que você está fazendo, uma lupa de vidro amplia esse ponto com a imagem parada, ou as duas coisas.
  No estilo Câmera, a imagem fica parada dentro de um zoom, e um clique isolado não ganha zoom.
  Escolha uma intensidade, Sutil, Médio ou Forte, conforme o tamanho que o texto deve ter no vídeo.
  O Grip calcula o quanto se aproximar pelo tamanho da tela que você grava, para um texto de 13 pt, o tamanho normal no Mac.
  Onde esse texto já está fácil de ler, como costuma acontecer em uma janela pequena, não tem zoom.
  O Grip não mede o texto do seu app, então, onde o seu é menor, aperte `Z` no editor para adicionar um zoom.
  Cada zoom é um item comum da linha do tempo, que dá para mover, esticar, encurtar ou desativar.
  Escolha entre um movimento suave, que desliza, e um ágil, que para rápido.
- **Uma lupa de vidro.** Amplie um ponto e mantenha o resto da tela à vista.
  A lupa fica parada onde você está trabalhando, ou segue o cursor por um gráfico ou uma linha de texto.
  Ela dobra a luz como vidro de verdade, e fica elástica quando você quer que ela estique.
  Escolha o tamanho, e cada zoom que você adiciona repete o último visual que você escolheu.
- **Texto nítido de perto.** O texto em que você dá zoom continua nítido, na prévia e na exportação, sem nada para ativar.
- **Um cursor bom de ver.** Redesenhado a partir dos eventos: suave, exato em cada clique, oculto quando fica parado, com desfoque de movimento.
  Cada clique faz a própria tela pulsar, e a lupa e os zooms levam o pulso junto.
  Ou escolha uma onda com luz, um círculo suave ou um anel de foco que se fecha no clique, e também sons de clique, um tamanho maior ou um círculo, como a ponta de um dedo.
- **As suas teclas no vídeo.** Os atalhos aparecem com a cara das teclas do Mac, no layout do seu teclado.
  As letras que você digita nunca aparecem, nem os atalhos de uma letra só.
  Segure **⇧**, **⌥** ou **⌘** ao clicar, e o vídeo mostra isso também.
  Permita “System & App Protection Override” para o Grip ouvir as suas teclas: sem isso, nenhuma tecla aparece no vídeo, e a digitação não gera zoom.
  Os campos de senha continuam privados.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Uma lista de lançamento com o título Relay 2.0 launch: enquanto uma voz narra, legendas grandes, palavra por palavra, mostram “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” e “Pricing page, done.”. Cada item é marcado, e a barra de progresso vai enchendo. Depois vem “And…”, o último item, Go live, é marcado, e o status passa para Live.">
  </picture>
</p>

<p align="center">
  <sub>Com legendas palavra por palavra, dá para entender tudo até sem som.</sub>
</p>

- **Legendas escritas no seu Mac.** O NVIDIA Parakeet v3 transcreve ali mesmo 25 idiomas europeus, incluindo o português, com o tempo de cada palavra.
  Clique em **Transcrever** na aba Legendas do editor, e elas aparecem na prévia e no MP4.
  Escolha uma linha ou uma palavra por vez, surgindo aos poucos ou deslizando.
  A aba Transcrição também transcreve, mas não ativa as legendas: quem faz isso é **Mostrar legendas**, na aba Legendas.
  Os 25 idiomas são alemão, búlgaro, croata, dinamarquês, eslovaco, esloveno, espanhol, estoniano, finlandês, francês, grego, holandês, húngaro, inglês, italiano, letão, lituano, maltês, polonês, português, romeno, russo, sueco, tcheco e ucraniano.
- **Uma voz com som de estúdio.** O DeepFilterNet3 abaixa o ruído de fundo no seu Mac, um de-esser suaviza o S que chia, e um nivelador lento mantém audível o que você fala baixinho.
  A sua voz toca em -14 LUFS, como nos vídeos da internet, com um limitador para nada estourar.
- **Uma imagem limpa, e o resto você decide.** As gravações novas mostram a tela de borda a borda.
  Escolha um papel de parede, e o Grip adiciona a margem para ele aparecer; basta desfazer uma vez para tirar os dois.
  Para cantos arredondados e uma sombra suave, é só mexer em um controle deslizante.

## Edite vídeo como quem edita texto
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="O editor do Grip: a prévia mostra uma lupa de vidro sobre um botão Create project, com uma legenda embaixo. No painel da transcrição, três vícios de linguagem estão riscados, e a linha do tempo mostra um zoom e uma lupa acima dos clipes, divididos onde os vícios foram cortados.">
</p>

- **Edite pela transcrição.** Selecione palavras e aperte Delete, e o vídeo vai junto.
  O Grip acha os vícios de linguagem e as pausas longas: um clique marca todos, e outro corta os vícios ou encurta as pausas.
  Uma pausa de mais de 1 s encolhe para 0,5 s, a não ser que nela tenha um clique, uma tecla ou uma rolagem: aí o Grip não mexe.
  Os vícios são sons como “ahn” e “hum”, nunca palavras de verdade, como “tipo”.
  O Grip conhece esses sons em 14 dos 25 idiomas: alemão, dinamarquês, eslovaco, espanhol, francês, holandês, inglês, italiano, polonês, português, russo, sueco, tcheco e ucraniano.
  Clique duas vezes em uma palavra para corrigir a legenda.
- **Uma linha do tempo feita para o teclado.** `C` divide, `X` apaga e fecha o espaço, `Z` adiciona um zoom, e `⌘K` tem todas as ações.
  Copie, cole, duplique, junte clipes, desfaça um encurtamento ou traga de volta qualquer coisa que você cortou.
  Os zooms, os layouts da câmera e as máscaras ficam em faixas acima do vídeo, e uma faixa só aparece quando tem algo nela.
  Selecione uma faixa, e o que você corta ou apaga sai só dela, enquanto as outras ficam como estão.
- **Clipes que você reconhece.** Cada clipe mostra imagens do que tem nele.
  Arraste um clipe para outro lugar, e os zooms e as legendas dele vão junto.
- **Encurte no quadro exato.** Arraste a borda de um clipe, e a prévia mostra aquele quadro, com uma lupa para andar um quadro por vez.
- **Recorte** a gravação até ficar só a parte que importa, e os zooms miram dentro do recorte.
  Em “Recortar”, escolha um formato e depois **Preencher**, para a gravação ocupar tudo, ou **Ajustar**, para ela caber inteira.
- **Velocidade sem voz de esquilo.** Qualquer clipe vai de 0.25× a 8×, e o tom da voz não muda.
- **Refaça uma frase com uma narração.** Aperte `V` e fale por cima do vídeo a partir da agulha da linha do tempo: o microfone da gravação fica mudo nesse trecho, e o áudio do sistema continua tocando.
  A voz nova recebe o mesmo tratamento, e as legendas mostram o que você disse.
- **Som e cursor em cada clipe.** O microfone e o áudio do sistema têm um volume cada, do mudo a 200%, e dá para ocultar o cursor ou desativar o movimento suave dele em um clipe só.
  Uma música de fundo toca por baixo de tudo e se repete sem emenda.
- **Layouts da câmera.** Picture-in-picture, tela cheia, tela dividida ou oculta, com animação na troca.
  A tela dividida mostra a gravação inteira em todos os formatos.
  Em picture-in-picture ou com a câmera oculta, é o formato que decide o quanto dela aparece.
- **Máscaras.** Desfoque ou pixele o que for sensível, ou destaque o que importa.
  Só aparece uma máscara por vez, e ela continua no lugar durante os zooms.
  Ela não acompanha a rolagem: quando a página anda, o que você cobriu pode escapar de baixo dela.
  Uma máscara cobre o vídeo que você exporta, e o projeto guarda o que está embaixo dela.
- **A gravação original está sempre segura.** Ela nunca muda.
  As edições são salvas sozinhas enquanto você trabalha, e dá para desfazer cada uma.

## Do seu jeito
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Um app de calendário em uma moldura de MacBook, sobre um papel de parede de seda preta iluminada do azul ao laranja: a imagem se aproxima enquanto alguém arrasta para criar um evento, digita “Design review”, convida Maya Chen, escolhe um verde-sálvia e salva. Depois ela se afasta até mostrar o notebook inteiro, com o evento novo na semana.">
  </picture>
</p>

<p align="center">
  <sub>A moldura de MacBook e o papel de parede entraram depois da gravação.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Uma grade com 28 papéis de parede do Grip: dunas claras de primavera, dunas quentes de pôr do sol, dobras em rosa e violeta, cores fortes sobre azul-marinho, dobras peroladas, seda cinza sobre preto, e brilhos, rastros e anéis em neon.">
</p>

- **166 papéis de parede** em 7 coleções: Primavera, Pôr do sol, Radiante, Energia, Iridescente, Meia-noite e Neon.
  Cada um é desenhado ao vivo na GPU, então fica nítido em qualquer tamanho e em qualquer formato.
  Ou use os papéis de parede do seu macOS, um degradê, uma cor ou qualquer imagem, com desfoque se você quiser.
  Adicione a sua própria imagem uma vez, e ela espera por você em todos os projetos.
- **Uma borda** em volta da gravação, de qualquer cor.
- **Molduras de aparelho** para MacBook, iPhone e iPad.
- **Todos os formatos:** 16:9, 9:16, 4:5, 1:1 ou personalizado.
  Auto dá ao vídeo o formato da gravação, e um formato largo, como 16:9, também mostra a gravação inteira.
  Escolha 1:1, 4:5 ou 9:16 no menu de formato, e uma gravação larga preenche a altura: os lados ficam de fora, e a imagem segue o cursor.
  De uma gravação em 16:10, aparecem cerca de 62% da largura em 1:1, 50% em 4:5 e 35% em 9:16.
  Para decidir qual parte aparece, abra **Recortar**, escolha ali o formato e depois **Preencher**: a parte que você enquadra preenche o formato e fica parada.
  Escolha **Ajustar** ali, e a gravação inteira fica dentro do formato, sobre o fundo, com zooms que funcionam como em um vídeo largo.
  Aí o menu de formato mostra “Ajustar a 9:16”, e um formato que você escolhe nesse menu volta a preencher a altura.
- **Estilos da câmera:** em círculo, arredondada ou quadrada, espelhada ou não, sem o fundo atrás de você, seguindo o seu rosto e oculta quando você não fala.
  Mude as cores com um estilo pronto ou com o seu próprio LUT `.cube`.
- **Presets** salvam o visual inteiro em um arquivo `.grippreset`, fácil de levar, com as imagens e o **Ajustar** junto.

## Exporte e compartilhe
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Uma mesma gravação de um chat exportada de três jeitos e reproduzida lado a lado: 16:9 para o YouTube, 1:1 para o LinkedIn e 9:16 para o Reels. Nas três, a imagem acompanha o que acontece: alguém abre uma thread, responde “Safari + iOS look good. Ship it 🚀”, envia com ⌘↩︎ e reage com 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Uma gravação, três formatos.
  O quadrado e o vertical seguem o cursor, e os lados da gravação ficam de fora.</sub>
</p>

- **MP4** em H.264 ou HEVC, de 720p a 4K, a 30 ou 60 fps.
  O mecanismo de mídia do Mac codifica o vídeo com quadros B (B-frames), direto da GPU, então ele guarda mais detalhe no mesmo tamanho.
  A qualidade vai do maior arquivo para o menor: Estúdio, Redes sociais, Web e Leve.
  Ela começa em Redes sociais.
  Escolha um limite de tamanho, 5, 10, 15 ou 20 MB, e o Grip faz o arquivo caber nele.
- **GIF** com uma paleta para cada cena, para as cores não piscarem, com o número de repetições que você quiser e os mesmos limites de tamanho.
- **Em um arquivo, na área de transferência ou em um link.** As exportações esperam na fila, em segundo plano, enquanto você continua editando, e a exportação em lote faz vários projetos de uma vez.
- **Legendas** em SRT ou VTT, alinhadas em cada corte e em cada mudança de velocidade.
- **Links para compartilhar** com comentários no segundo exato, links privados e número de visualizações.
  O primeiro link de um projeto é público, inclusive o que você cria pelo cartãozinho: qualquer pessoa com o link pode assistir.
  Para começar com um privado, escolha **Link privado** em **Compartilhar**, no editor, antes de criar o link.
  Depois disso, um novo link de vídeo é tão privado quanto o mais recente que o projeto ainda tem, inclusive pelo cartão ou por um agente que não diz qual dos dois quer.
  Com os links que mandam o projeto em si é igual: o novo segue o mais recente deles.
  Se não sobrou nenhum, ou se o envio do link mais recente falhou, o Grip segue o que veio por último: um link que você criou ou mudou, do vídeo ou do projeto, ou uma escolha em **Visibilidade**.
  Então, depois que você apaga um link privado, o próximo pode ser público: olhe **Visibilidade**, em **Compartilhar**, antes de criar.
  Quando você torna um link privado, ele ganha um endereço novo, e o antigo para de funcionar.
  Os envios continuam de onde pararam se a conexão cair ou se você reiniciar.
  Dá para compartilhar também o projeto editável inteiro: a outra pessoa abre no Grip com um link só.
  Ela recebe junto a gravação original: o que você cortou, o que está embaixo de um desfoque ou de outra máscara e cada tecla que você digitou, menos em campos de senha.

## Privado por princípio
<!-- en private-by-design 068e677670e3 -->

Gravação, edição, transcrição e remoção do fundo acontecem no seu Mac.
Para gravar e editar, você não precisa de conta; para compartilhar um link, entra no bestboy.dev uma vez.
Clique com o botão direito no ícone da barra de menus para entrar ou sair da conta.
Não existe opção que desative o compartilhamento: um vídeo ou um projeto só é enviado quando você ou um agente compartilha.
Um projeto guarda mais do que o vídeo mostra, então compartilhe o vídeo quando a gravação original deve ficar com você.
O Grip compartilha estatísticas de uso, como o fim de uma gravação ou uma exportação, e nunca o que você grava.
Se você entrou na conta, elas vão com a sua conta; se não entrou, vão com um ID aleatório criado para esta instalação, que nunca é ligado a você nem à sua conta.
Elas também contam os dias em que você usa o Grip e os passos da configuração inicial a que você chega, uma vez cada um.
A configuração inicial avisa isso, e dá para desativar as estatísticas nos Ajustes: o Grip envia uma última, sem ID, e apaga o ID da instalação.
Com `DO_NOT_TRACK=1` definido, o Grip não envia nenhuma, mas continua procurando atualizações.
Os relatórios de falhas ficam no seu disco.
O Grip usa a internet para estas coisas e mais nada:

- **Atualizações**, de `github.com`: uma busca quando o Grip abre e mais ou menos a cada 4 horas, e depois o download.
  A busca leva um ID aleatório criado para esta instalação, diferente do que vai nas estatísticas.
- **Estatísticas de uso**, para `bestboy.dev`: as que estão acima, até você desativar.
- **O modelo de fala**, de `huggingface.co`: cerca de 670 MB, uma vez só, quando você ou um agente transcreve a primeira gravação.
- **A sua conta**, em `bestboy.dev`: quando você entra ou sai, e cada vez que abre uma gravação no editor depois de entrar na conta.
- **Links para compartilhar**, em `bestboy.dev`: quando você ou um agente envia um vídeo ou um projeto, quando você muda quem pode assistir ou apaga um link, e quando você abre **Compartilhar**, que busca o número de visualizações e de comentários.
  Um envio interrompido continua na próxima vez que o Grip abre.
- **Comentários em um link**, em `bestboy.dev`: quando um agente lê ou responde.
- **Um projeto compartilhado**, do endereço que está no link: quando você abre esse link no Grip.
- **Uma página que um agente grava**, no endereço que o agente informa: ela carrega como em um navegador, com tudo o que tem nela.

Os links em que você clica, como o deste guia no menu Ajuda, abrem no seu navegador.

O Grip fica na barra de menus e, quando abre no início da sessão, vai direto para lá, sem mostrar nenhuma janela.
As atualizações são baixadas em segundo plano e se instalam sozinhas enquanto você está longe do Mac, nunca durante uma gravação ou uma exportação.

## Atalhos
<!-- en shortcuts 59ca4d416da8 -->

| Em qualquer app | |
| --- | --- |
| **O seu atalho** | Capturar: abre a camada do Grip ou termina a gravação (você define na configuração inicial ou nos Ajustes) |
| **⌥⇧⌘P** | Pausar ou retomar |
| **⌥⇧⌘D** | Desenhar na tela enquanto grava |
| **⌥⇧⌘⌫** | Apagar a gravação, depois de perguntar |
| **⌥⌘.** | Iniciar ou parar o teleprompter com as anotações do apresentador |

| Na camada do Grip | |
| --- | --- |
| **↩︎** | Gravar a área, a janela ou a tela; com uma ferramenta de desenho escolhida, copiar a captura |
| **Z** | Durante a contagem regressiva: ativar ou desativar o zoom automático |
| **⌘C** | Copiar a captura |
| **A R P T B** | Seta, retângulo, caneta, texto, pixelado |
| **Z** (segure) | Enquanto você ajusta uma área: uma lupa de vidro sobre ela |
| **⇧** (segure) | Em um canto: o mesmo espaço dos dois lados |
| **Esc** | Fechar a camada |

| Enquanto você apresenta | |
| --- | --- |
| **1** / **2** / **3** | A tela congelada / uma lousa / a tela ao vivo |
| **A R P T B** / **E** | Seta, retângulo, caneta, texto, pixelado / borracha |
| **V** | Ponteiro: na tela ao vivo, os seus apps recebem o mouse e as teclas, até você clicar em uma ferramenta da barra |
| **⌘Z** | Desfazer |
| **O seu atalho** / **Esc** | Fechar a apresentação / também fechar, menos na tela ao vivo com o ponteiro |

| No editor | |
| --- | --- |
| **Espaço** | Reproduzir ou pausar |
| **C** ou **⌘B** | Dividir na agulha |
| **Q** / **W** | Apagar o começo do clipe, até a agulha / o fim dele, a partir da agulha |
| **S** ou segure **⌥** | Ferramenta Dividir |
| **X** | Apagar e fechar o espaço |
| **Z** / **1**-**9**, **0** / **E** | Adicionar um zoom / definir o quanto ele se aproxima, de 1.5× a 6× / ativar ou desativar |
| **B** | Adicionar um desfoque |
| **L** / **M** | Adicionar um layout da câmera / silenciar um clipe |
| **V** | Gravar uma narração, e parar |
| **← →** / **↑ ↓** | Andar 0,5 s (1 s com **⇧**) / pular de corte em corte |
| **Home** / **End** | Ir para o começo / o fim |
| **⌘C** / **⌘V** / **⌘D** | Copiar / colar na agulha / duplicar |
| **⌘X** / **⌘A** | Cortar a seleção, para colar em outro lugar / selecionar tudo |
| **⌘Z** / **⇧⌘Z** | Desfazer / refazer |
| **⌘+** / **⌘-** / **⌘0** | Aproximar a linha do tempo / afastar / ver inteira |
| **⌘E** / **⇧⌘E** | Repetir a última exportação, ou abrir o menu de exportação na primeira vez / abrir o menu |
| **⌘C** / **⌘S** | Em uma captura de tela: copiar a imagem / salvar na Mesa |
| **⌘O** / **⌘I** | Abrir um projeto / importar um vídeo |
| **⇧⌘R** | Mostrar o projeto no Finder |
| **⌘,** | Abrir os Ajustes |
| **⌘K** | Menu de comandos: todas as ações, com busca |

| Na janela Recortar | |
| --- | --- |
| **← → ↑ ↓** | Mover o recorte 1 px, ou 10 px com **⇧** |
| **⇧** / **⌥** (segure) | Ao redimensionar: manter o formato / redimensionar a partir do centro |
| **↩︎** / **Esc** | Recortar / fechar sem mudar nada |

Comande o Grip pelo Raycast, pelo app Atalhos ou por um script com links `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agentes
<!-- en agents d8ced593cb7e -->

O Grip é um servidor MCP: com as ferramentas dele, apps de agentes conseguem listar, cortar, acelerar, dar zoom, legendar, exportar e compartilhar os seus projetos.
Em um projeto aberto no editor, as edições entram ali enquanto você olha, em um passo só, que dá para desfazer.
Um agente também lê os comentários que o time deixa em um link, cada um no seu momento e no seu ponto do vídeo, com o quadro daquele instante.
Ele corrige o que pediram, depois responde em cada thread e marca como resolvida.
Nenhuma ferramenta apaga nada, uma exportação nunca substitui um arquivo, e um agente que precisa do Grip abre o app na barra de menus.

Adicione o Grip ao Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

No Claude Desktop, adicione em `~/Library/Application Support/Claude/claude_desktop_config.json`.
O Grok Build (antigo Cursor) aceita o mesmo JSON em `~/.cursor/mcp.json`, e o Devin Desktop (antigo Windsurf), em `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

O comando e o JSON também estão nos Ajustes, na seção Agentes, com botões “Copiar”.

Um agente que mudou um app web consegue gravar a mudança sem ninguém no teclado.
O `record_demo` abre a página onde ninguém vê e clica, aponta, digita, aperta teclas, rola e espera, com um cursor que anda como a mão andaria.
O resultado é um projeto normal do Grip, com cursor suave, efeitos de clique e zoom automático, se ele está ativado nos Ajustes, e mais um MP4, um GIF, um quadro de cada passo e, quando você pede, um link.
O quanto ele se aproxima depende da intensidade que você escolheu e do tamanho da página.
No tamanho padrão, 1440 × 900, e sem preset, a intensidade inicial, Sutil, mostra a demo inteira, sem zoom.
Médio se aproxima até 1.3×, e Forte, até 1.65×.
O `say` de um passo dá um nome a ele e vira um capítulo do link.
Quando o agente recebe o link de uma demo anterior, o vídeo novo vira a próxima versão dela, então o pull request ou o chat que tem o link mostra a correção sem outra mensagem.
Os arquivos vão para a pasta da sua última exportação, ou para a Mesa, se você ainda não exportou nada.
Eles não têm limite de tamanho, assim como tudo o que um agente exporta, então o GIF de uma demo longa pode passar de 10 MB.
O `record_demo` não precisa da permissão “Gravação do Áudio do Sistema e da Tela”, e, quando um passo falha, ele diz qual foi e por quê, e não guarda nada.

Todas as ferramentas também rodam pelo shell, para scripts e para agentes sem MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

O comando imprime a resposta e os dados dela em JSON, salva as imagens em uma pasta temporária e imprime os caminhos, e sai com um código diferente de zero quando a chamada falha.

Uma exportação, um link, uma transcrição ou uma demo que passa de 45 s responde nessa hora, com o estado `running`, e o trabalho continua.
Chame `export_status` com o ID que veio na resposta para esperar o resto; no caso de uma transcrição, chame `transcribe_project` de novo.

## Por dentro
<!-- en under-the-hood d93892bb5a14 -->

O Grip segue três regras, então os bugs típicos dos gravadores de tela não têm como acontecer.

- **Gravação original, faixas separadas.** Tela sem o cursor, câmera, microfone, áudio do sistema e os eventos de entrada.
  O Grip redesenha o cursor a partir dos eventos, e é por isso que dá para suavizar, ocultar e pôr efeitos de clique.
- **Um mapa de tempo só.** Cada zoom, palavra de legenda e tecla fica no tempo da gravação original e chega ao vídeo final pelo mesmo mapa de cortes e mudanças de velocidade.
  As legendas e o áudio continuam em sincronia depois de centenas de cortes.
- **Renderização pura.** O quadro no tempo *t* é uma função do projeto e de *t*.
  A prévia e a exportação usam o mesmo renderizador WebGPU e o mesmo grafo de áudio, então a exportação bate com a prévia quadro a quadro.

A stack: Electron e Svelte 5 no app, um addon em Rust (napi-rs, objc2) para o ScreenCaptureKit, o AVFoundation, os event taps do CoreGraphics, o Vision e a codificação com o VideoToolbox, um compositor em WebGPU que entrega os quadros ao VideoToolbox sem tirar nada da GPU, WebCodecs para decodificar e o [mediabunny](https://github.com/Vanilagy/mediabunny) para montar o arquivo final.

## Compile a partir do código-fonte
<!-- en build-from-source ad9e88e41a76 -->

Você precisa do macOS 15 ou mais recente em um Mac com Apple Silicon, do Node 24, do Rust e das ferramentas de linha de comando do Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Sem tempo para gravar? Gere um projeto de demonstração de 24 segundos (precisa do `ffmpeg`) e abra:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Rode os testes com `npm test`, `npm run check` e `cd native && cargo test`.
