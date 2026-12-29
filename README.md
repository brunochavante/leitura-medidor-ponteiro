# Leitura de Medidor de Ponteiro — versão 2.3


**Usar online:** https://brunochavante.github.io/leitura-medidor-ponteiro/  
**Usar offline:** baixe `leitura-medidor-ponteiro-v2.3.html` e abra no navegador, sem internet.

Aplicativo de Bruno Eugênio Teixeira dos Santos Chavante para auxiliar atendentes na leitura de medidores eletromecânicos de ponteiros (4 ou 5 mostradores) a partir de uma foto, no celular e no computador.

Arquivo único: `leitura-medidor-ponteiro-v2.3.html`. Sem custo, sem CDN e sem dependência externa: basta abrir o HTML no navegador, inclusive offline. A foto é processada no próprio navegador e não é enviada a servidor.

> A leitura é semiautomática e de apoio. A conferência final de cada ponteiro, do sentido de rotação e do zero é sempre do atendente. Quando não há certeza, o aplicativo mostra inconclusivo em vez de inventar um dígito.

## O problema e as decisões

Quem atende recebe foto de medidor de ponteiros tirada pelo cliente: inclinada, com reflexo, às vezes quase ilegível — e precisa transformar aquilo numa leitura confiável, sem chutar dígito. Este aplicativo nasceu dessa dor da operação.

Decisões centrais:

- **Arquivo único, gratuito e offline.** Sem servidor, sem conta, sem custo: abre no celular ou no computador e a foto não sai do navegador.
- **Foto ruim se resolve pela máscara, não pela imagem.** Quando o ponteiro mal aparece, o cálculo é guiado pela geometria da máscara alinhada sobre o relógio — centro, zero/rotação e direção indicada — em vez de depender de detecção na foto.
- **Sem certeza, sem dígito.** Leitura ambígua vira inconclusivo com orientação de próximo passo. A conferência final é sempre de quem atende.
- **Regras da leitura real preservadas:** ponteiro entre dois números vale o menor; ponteiro sobre um número é conferido com o relógio da direita.

Desenvolvimento com IA como ferramenta, com revisão e testes; limitações declaradas abaixo, sem promessa de automação total.

## Como usar

1. Toque em **Escolher / tirar foto** e selecione a quantidade de ponteiros (4 ou 5).
2. Posicione a foto:
   - **Computador:** rodinha do mouse dá zoom centrado no cursor; arrastar move a foto; clique curto marca o ponteiro. Botão do meio/direito ou segurar **Espaço** também arrasta. Com a foto selecionada, setas movem, `+`/`-` dão zoom e `0` volta a 100%.
   - **Celular:** pinça dá zoom; arrastar posiciona; toque curto marca.
   - Os botões **Marcar ponteiro** / **Mover foto** deixam o modo explícito. Slider, botões `+`/`-`, rodinha e pinça ficam sincronizados, com percentual de zoom visível. **Foto inteira** restaura a foto original enquadrada.
3. Leitura semiautomática, por um dos caminhos:
   - **Ler relógios:** deixe os mostradores ocupando a largura do quadro e toque no botão; o recorte usa a área visível após zoom/arraste.
   - **Máscara, um ponteiro por vez — cálculo guiado pela máscara:** ative **Máscara sobre a foto** e alinhe centro, tamanho e números da máscara sobre o relógio. **A rotação da máscara é o zero do cálculo** (girar a máscara gira o zero junto, e vice-versa), e o centro da máscara é a referência geométrica. Arraste sobre a máscara para mover; pinça sobre ela aumenta e gira; controles de tamanho/rotação também estão na tela. Dois caminhos:
     - **Foto ruim → Calcular só pela máscara:** gire a **linha laranja** (controle **Linha do ponteiro**) até ficar sobre o ponteiro e toque em **Calcular só pela máscara**. O cálculo usa somente a geometria da máscara — centro, zero/rotação, sentido e direção indicada — sem depender de enxergar o ponteiro na imagem. A imagem só ajuda a alinhar a máscara.
     - **Ler pela imagem na máscara:** tenta localizar o ponteiro na foto dentro da máscara, calculando o ângulo em relação ao zero da máscara (não ao topo da foto). Se não houver certeza, mostra sem certeza e sugere o cálculo só pela máscara, sem inventar dígito.
     - Ao mover, girar ou redimensionar a máscara depois de ler, o dígito é **recalculado na hora** mantendo a direção do ponteiro na foto — nunca fica dígito velho incompatível com a máscara. Mexer na linha laranja depois de ler também recalcula como indicação do atendente. Ao concluir um ponteiro, o app avança para o próximo sem marcação.
4. Confira a linha sobre cada ponteiro. Corrija manualmente quando necessário: clique/toque curto primeiro no centro do relógio e depois na ponta. Ajuste sentido (horário/anti-horário) e posição do zero por ponteiro.
5. Confira o resultado e os avisos e use **Copiar leitura**.

Regras preservadas da versão 2.2: ponteiro entre dois números vale o menor; ponteiro sobre um número é conferido com o relógio da direita; posição incoerente ou pouco nítida vira inconclusivo (`?`), sem dígito inventado.

## O que mudou na 2.3

- **Zoom com scroll no computador**, centrado no cursor, sem rolar a página sobre a foto.
- **Arrastar a foto** com mouse, toque ou caneta (Pointer Events unificados), sem marcar ponteiro ao arrastar; clique/toque curto continua marcando.
- Pinça para zoom no celular e pinça sobre a máscara para tamanho/rotação, sem conflito com o arraste.
- Modos **Marcar ponteiro** / **Mover foto**, cursor apropriado, botões de zoom, percentual sincronizado e alternativa por teclado.
- **Leitura radial mais robusta:** vários limiares adaptativos por recorte (contraste local por percentis), busca do eixo perto do centro esperado, comprimento plausível do ponteiro, teste de estabilidade do ângulo e exigência de concordância entre hipóteses. Sem concordância, inconclusivo com orientação de próximo passo.
- **Máscara guiada:** tenta várias escalas da máscara, mostra confiança percentual, avança para o próximo ponteiro e orienta ajuste ou marcação manual quando não há certeza.
- **Cálculo guiado pela máscara (foto ruim):** a rotação da máscara define o zero e o centro da máscara é a referência, nos dois caminhos. **Calcular só pela máscara** usa só a geometria da máscara com a linha laranja indicadora do ponteiro, sem depender da imagem; **Ler pela imagem na máscara** localiza o ponteiro na foto e mede contra o zero da máscara. Mover/girar/redimensionar a máscara ou mexer na linha recalcula o dígito de forma visível.
- **Grade (Ler relógios):** vários limiares por coluna e pontuação que premia componente alongado partindo do centro, em vez de só o maior componente escuro.
- Mensagens de confiança/erro mais claras por ponteiro; versão atualizada para 2.3 mantendo autoria e identidade visual verde.

## Critérios de aceitação

- CA-01: no computador, a rodinha sobre a foto amplia/reduz mantendo o ponto sob o cursor, sem rolar a página.
- CA-02: arrastar a foto move a imagem e não marca centro/ponta; clique curto marca.
- CA-03: no celular, pinça amplia, arraste posiciona, toque curto marca e a máscara continua móvel/redimensionável/girável.
- CA-04: slider, botões, rodinha e pinça mostram o mesmo zoom; **Foto inteira** restaura o enquadramento.
- CA-05: **Ler relógios** recorta a área visível correta após pan/zoom.
- CA-06: máscara sobre um relógio lê aquele ponteiro com confiança exibida ou declara sem certeza com próximo passo; correção manual continua possível.
- CA-09: girar a máscara muda o zero e o dígito calculado, com a direção do ponteiro parada na foto; ajustar o zero gira os números da máscara junto.
- CA-10: em foto ruim/sem ponteiro detectável, alinhar a máscara e a linha laranja e tocar em **Calcular só pela máscara** produz o dígito só pela geometria da máscara, nos dois sentidos.
- CA-11: **Ler pela imagem na máscara** mede o ponteiro detectado contra o zero da máscara; mover/girar/redimensionar a máscara ou a linha depois de ler recalcula sem deixar dígito velho.
- CA-07: nenhum dígito é inventado em caso ambíguo; regras de menor número e conferência com o relógio da direita permanecem.
- CA-08: o arquivo abre offline, sem recurso externo, e a foto não sai do navegador.

## Testes executados

Com Node, na pasta `testes/`:

```bash
node testes/leitura.test.js
node testes/interface.test.js
```

- `leitura.test.js`: extrai a lógica pura do HTML e testa zoom ancorado no cursor, fração/dígito nos dois sentidos e leitura radial em medidores sintéticos gerados no próprio teste (ângulos conhecidos, escalas diferentes, máscara deslocada do centro, ruído e reflexo simulado), além de imagem em branco e ponteiros opostos retornando inconclusivo/sem confiança. Também prova o cálculo guiado pela máscara: girar a máscara muda zero/dígito com a direção parada, **só pela máscara** calcula sem imagem detectável (branco e ruído) nos dois sentidos e com máscara inclinada, e o caminho por imagem mede contra o zero da máscara (ignorar a máscara daria dígito errado no caso testado). **Resultado: passou.**
- `interface.test.js`: sintaxe dos scripts embutidos, ausência de recurso externo (offline), presença de `wheel` com `passive:false`, Pointer Events, `touch-action:none`, modos, botões de zoom, pinças, botões **Ler pela imagem na máscara**/**Calcular só pela máscara**, linha indicadora, sincronização zero↔máscara, autoria e versão 2.3. **Resultado: passou.**
- Hash do arquivo original 2.2 conferido antes e depois: inalterado.

Não executado: teste de interação em navegador headless (nenhum navegador/Playwright disponível neste ambiente) e validação com fotos reais. Imagem sintética prova a lógica de ângulo/detecção em condições controladas; **não prova** desempenho em foto real de medidor com reflexo, sujeira, perspectiva e variação de modelo.

## Limitações conhecidas

- Não é leitura totalmente automática confiável: foto inclinada, reflexo no vidro, mostrador sujo, ponteiro fino ou enquadramento fora da grade podem gerar inconclusivo ou exigir máscara/manual.
- A grade de **Ler relógios** ainda presume mostradores lado a lado ocupando a largura do recorte; fora disso, prefira a máscara um a um.
- Zero presumido no topo e sentidos alternados continuam sendo ponto de partida na grade/automático: confira e ajuste por ponteiro. Na máscara, o zero é a rotação que o atendente alinhou — se o alinhamento estiver errado, o dígito acompanha o erro, por isso a conferência visual dos números da máscara sobre o relógio é parte do método.
- Fotos HEIC podem não abrir em alguns navegadores; use JPG ou PNG.
- Para evoluir a automação de verdade, o próximo passo é validar com fotos reais autorizadas e anonimizadas, medindo acerto por ponteiro e por leitura completa; só então avaliar modelo leve local treinado. Até lá, conferência do atendente é obrigatória.

## Arquivos

- `leitura-medidor-ponteiro-v2.3.html` — aplicativo completo em arquivo único.
- `README.md` — este guia.
- `testes/leitura.test.js` e `testes/interface.test.js` — testes automatizados locais.
