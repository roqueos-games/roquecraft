# Conhecimento do RoqueCraft

Base: `origin/main`, versão 0.1.13 (28/12/2026). Repositório público, licença MIT.

## O jogo em uma frase e para quem

Mundo de blocos infinito, gerado por semente, em 3D no navegador. Minerar, fabricar, plantar, criar bichos e atravessar dimensões, sozinho ou em sala com amigos. Dez idiomas. Roda dentro do RoqueOS e também sozinho, com `yarn dev`.

## Decisões de produto (com data)

- 23/08: menu e HUD com a identidade do jogo, não de aplicativo. Entre três caminhos, escolheu o híbrido: bloco puro no HUD, moderno com eco do bloco nos menus.
- 23/08: atenção especial ao céu, com nuvens e sem brilho de fonte inexistente.
- 23/08: corrigir personagens tortos e com a cabeça virada para o lado errado.
- 24/08: o visual foi aprovado e congelado. Não mexer em shader, textura, luz ou modelo sem liberação do mantenedor. Liberações pontuais: 18/09 (porta, alçapão, portão, armadura, arco, escudo).
- 24/08: validação visual obrigatória. Sem olhar as fotos uma a uma não há publicação.
- 24/08: o objetivo é qualidade de produto, próximo do original do gênero. Quem diz que chegou é o mantenedor.
- 14/09: refazer vilas e aldeões, que estavam abaixo da régua.
- 15/09: desfoque de fundo e borrão ao girar a câmera, só no computador.
- 26/12: o RoqueCraft é o jogo aberto.
- Asset só CC0, CC BY, MIT, BSD, domínio público ou autoral. Nada do jogo original, nada de pacote de shader proprietário.

## Régua de qualidade: referências, critérios, notas alcançadas, o que trava a nota

- Nada fica pronto por parecer melhor numa foto. Cada item tem critério, instrumento e prova de que o instrumento enxerga o defeito.
- O inverso também vale: número verde não substitui olhar a tela.
- Mecânica se compara com o comportamento documentado do gênero. Se o número e a sensação na mão discordam, vence a mão, e a divergência fica escrita.
- Copia-se a convenção e a técnica, nunca a arte nem o código de terceiros.
- Uma frente fecha quando duas rodadas seguidas não acham nada novo.
- Nota de avaliador externo: não registrado.

Exemplos de critério com número:

| Assunto                                             | Antes   | Depois           |
| --------------------------------------------------- | ------- | ---------------- |
| Intervalo entre passos                              | 0,667 s | 0,316 s          |
| Metros por passada                                  | 3,13    | 1,48             |
| Nitidez do leito visto de fora da água              | 3,228   | 2,079 (−36%)     |
| Repetição da malha de água vista de cima            | 0,0142  | 0                |
| Faces desenhadas em célula de ar ao entrar          | 1.035   | 0                |
| Água caindo, diferença com relógio andando e parado | não     | 4,50 contra 0,05 |

## Menus e telas

- **Início:** Continuar (só com mundo salvo, com a linha que diz qual mundo é), Novo mundo, Jogar com amigos, Ajustes. O botão forte é Continuar; sem mundo salvo, é Novo mundo.
- **Pausa:** voltar, ajustes, multijogador, controles, créditos, modo e semente.
- **Ajustes:** distância 3 a 16; nível; campo de visão 55 a 100°; sensibilidade 0,3 a 3; efeitos adaptativos; pulo automático; balanço da câmera; estatísticas; som; música em controle separado.
- Música separada porque quem a baixa ainda quer ouvir o passo e o bicho chegando.

**Identidade da interface (23/08)**

- Identidade vem de material e forma, não de fonte. Fonte de pixel não tem os glifos de árabe, hindi, japonês, chinês e russo.
- HUD: canto 0. Menu: canto até 2 px. Nada de desfoque de vidro nem ícone de sistema.
- Bisel claro em cima e escuro embaixo, como a face do cubo: 0,30 de luz, 0,74 de sombra, 2 px. Mais fraco some sobre um mundo de alto contraste.
- Cores tiradas das texturas do próprio jogo: ardósia `#3b3b42`, pedra `#8a8a90`, terra `#7a5334`, grama `#5cb847`.
- Contraste mínimo 4,5:1. Toque mínimo de 44 px. Os dez idiomas cabem.
- Ícone em grade 8×8 se julga numa folha de contato: um pixel separa o desenho da mancha.
- Coluna de botões: ou todos têm ícone, ou nenhum.
- Abrir uma tela foca o primeiro controle; Tab e setas circulam; fechar devolve o foco. Tecla digitada em campo é do campo.
- Sem textura de pedra atrás de texto denso: vira ruído.

## Gráficos: níveis, o que muda em cada um, orçamento medido

Fonte: `src/servicos/render/engine.js`.

|                             | Baixo | Médio         | Alto          | Ultra         |
| --------------------------- | ----- | ------------- | ------------- | ------------- |
| Sombra                      | não   | 1024, raio 24 | 2048, raio 30 | 2048, raio 34 |
| Reflexo (escala)            | não   | 0,34          | 0,5           | 0,5           |
| Oclusão                     | não   | não           | não           | sim           |
| Brilho e raios de sol       | não   | não           | sim           | sim           |
| Desfoque de fundo e de giro | não   | não           | sim           | sim           |
| FXAA                        | não   | sim           | sim           | sim           |
| Nuvens                      | não   | 1             | 2             | 2             |
| Relevo nas texturas         | não   | sim           | sim           | sim           |
| Distância (chunks)          | 5     | 8             | 10            | 12            |
| Densidade de pixel          | 1,5   | 1,75          | 2             | 2             |

- **Detecção:** aparelho leve ou tela de toque abre no Baixo. Até 4 GB ou 4 núcleos, Médio. 8 GB e 8 núcleos, Ultra. O resto, Alto.
- **O save nunca sobe um aparelho fraco.** Nem o nível, nem a distância: no Baixo o teto é 5. Antes, um save com distância 16 passava inteiro para o celular.
- **Efeitos adaptativos** (opcional, desligado de fábrica): média acima de 22 ms por 3 janelas de 1 s desce um degrau; abaixo de 18 ms por 15 janelas sobe. Três degraus. Densidade cai para 0,85 e 0,75 só a partir do segundo. A interface continua nítida.
- **Trocar de nível recria o motor.** O laço não desenha até o novo existir, as edições do mundo são reaplicadas e falha vira aviso.
- O Baixo é dono do orçamento: efeito bonito que mata o celular não entra.
- Medida de quadro em aparelho real: não registrado. Zero de diferença no teto de 120 fps não é custo zero; suba a escala para medir.

## O que deixa o jogo interessante

- **A ação precisa contar que aconteceu.** O capim quebrava em três quadros e não dava nada em 7 de 8 vezes. Parecia defeito. Resposta visual, sonora e de item resolve.
- **Circuito fechado.** Cada rodada procura a cadeia que existe e não termina.
- **Recurso novo pode ser anulado por regra antiga.** O curral funcionava e sumia, porque uma constante apagava bichos a 72 blocos.
- **Vila precisa de centro, luz, trabalho e variedade.** O diagnóstico de 14/09: 5 casas iguais, 3 blocos de 82, nenhuma luz, nenhum móvel. Quase tudo o que faltava já existia no jogo.
- **Três portes:** aldeia (3 a 4 casas, comum), vila (6 a 9), cidade (20 a 30, rara). Lote irregular: rua em grade parece cidade de computador.
- **Ordem do conserto:** primeiro o que se vê em dez segundos. Cidade grande com aldeão errado é o mesmo defeito, trinta vezes.
- **Aldeão com IA só fala.** Troca, presente e amizade passam pelas regras do jogo. Sem modelo, há fala local.
- **Recorde de exploração (0.1.13):** cada família de material natural pontua uma vez, de 10 (solo) a 400 (diamante), máximo de 1.570. Tempo, distância, repetição e inventário não pontuam. Só em mundo novo, sozinho e em sobrevivência.
- O hostil também vai no save: se sumisse, fechar o jogo viraria botão de fuga.

## Movimento, câmera e controles

- Som, câmera e mão leem a mesma fase do passo. O som sai quando a cabeça está no ponto mais baixo.
- Conte deslocamento, não velocidade. Sem deslocamento não há passo.
- Ao disparar o passo, subtraia o limiar; zerar deixa o ritmo dependente do fps.
- O balanço pode ser desligado: enjoo é acessibilidade.
- Correr abre o campo de visão em 7,5%, em 0,16 s.
- Borrão de giro começa em 1,2 rad/s, chega ao teto em 9 rad/s, no máximo 0,9% da tela, suavizado em 0,09 s. Câmera parada: força zero e o passe sai da cadeia.
- Mira em criatura por raio contra caixa, ficando com o primeiro acerto. Cone errava entre dois bichos juntos.
- O clique inicia a partida mesmo se o navegador recusar capturar o mouse.
- Celular: toque continua disponível ao girar a tela; campo de visão padrão de 78°.
- Cada classe de ferramenta tem silhueta e arco próprios. A tocha é haste de 4 × 16 pixels, com chama de até 4.
- Personagem olha para onde anda, e o hostil encara enquanto ataca. Dois eixos de frente no mesmo projeto fizeram todo bicho andar de ré.

## Som

- Efeitos e ambientes da Kenney e do OpenGameArt, todos CC0, com a fonte de cada grupo em `audio/CREDITOS.md`.
- Ondas e cachoeira são sintetizadas por script próprio.
- Ao fechar, soltar também os ouvintes de áudio pendentes.

## Arte e assets (origem, o que funcionou, o que não)

- Texturas de bloco e ícones de item saem de geradores em `qa/`. Mude o gerador, não o PNG.
- Arquivo novo em `public/` precisa de linha no `ASSETS.md`.
- Id de bloco nunca é renumerado.
- Forma com dezenas de retângulos se gera por código: à mão, um canto invertido some sem erro.

**Céu**

- Sol com 0,53° e lua com 0,52° são o tamanho real. Os antigos tinham 3,6° e 2,7°.
- Raio de sol só com o sol perto do quadro. Ligado a até 155° de giro, criava brilho de uma fonte inexistente.
- A marcha do raio não pode repetir o pixel da borda.
- Estrela tem forma própria; pintar a célula inteira dá quadrado. Gradiente grande pede pontilhado depois do ajuste de tom.

**Água e lava**

- Oito oitavas com razão de 1,37 entre elas tiram a repetição vista de cima.
- A luz no fundo deriva da mesma onda da superfície. Dois padrões separados não batem.
- Água que cai tem face vertical animada e rampa no topo.
- Lava não é água lenta: duas camadas em direções diferentes, crosta escura e veio aceso.
- Chuva tira o espelho do mar. Sem isso, chove e a água continua lisa.

## Pesquisas feitas e o que concluíram

- **Interface do mundo do jogo:** consistência e função acima de beleza; bonito e ilegível é pior que nada. https://www.wayline.io/blog/diegetic-interfaces-game-design
- **Nuvens e céu:** ruído com deriva por oitava, projetado no domo e não num plano. https://github.com/mrdoob/three.js/blob/dev/examples/jsm/objects/Sky.js
- **Nuvem volumétrica:** gradiente de altura e amostras em cone na direção do sol (Schneider e Vos, SIGGRAPH 2015). https://github.com/clayjohn/realtime_clouds traz uma forma compacta da fase da luz, MIT.
- **Estrelas em grade:** a literatura culpava a distribuição; a medida mostrou que o erro era a forma. https://www.jcgt.org/published/0007/02/01/paper-lowres.pdf
- **Ruído com seno varia entre placas:** usar hash sem seno. https://www.jcgt.org/published/0009/03/02/paper.pdf
- **Personagem com IA:** o jogo escreve a memória importante, a saída é estruturada e há recuo para modelo lento. https://www.respan.ai/resources/building-ai-npc-system
- **Cidade medieval:** bairro irregular, lote dividido por dentro. https://hackaday.com/2017/05/28/procedurally-generating-random-medieval-cities/
- Shadertoy é CC BY-NC-SA por padrão: ler a técnica, não copiar.

## Erros que custaram caro e como evitar

- **Cinco rodadas verdes com a mão quebrada na tela.** As sondas desligavam a mão porque ela atrapalhava. Nunca desligue o que incomoda: meça pela diferença entre quadros.
- **Shader publicado sem ver no iPhone:** 27 minutos de blocos com a textura errada. Verde no computador não é verde no aparelho.
- **Save que falhava em silêncio.** O banco recusa lista dentro de lista. Desde a 0.1.2 o save v13 embrulha em `{ _a: [...] }` e lê v12 e v13.
- **Leitura que falhou não pode gravar por cima.**
- **Reabrir no iPhone somava dois contextos gráficos.** Ao fechar, chamar `forceContextLoss()` depois do descarte. Só ao fechar.
- **7.445 testes verdes e o jogo morto:** ordem de declaração errada no componente. Algum teste precisa montar e abrir o jogo.
- **`let` passado por valor** a um módulo mente depois da primeira troca. Passe uma função que lê.
- **Substituir texto às cegas nos testes** trocou a vida de uma vaca pela versão do save.
- **Sonda que só sabe devolver zero** não mede. Antes de aceitar número baixo, exija dela um número alto.

## Como testar e provar

- `yarn verificar`: lint, formato, testes e `jogo check`. Toda correção traz teste que reprova sem ela.
- `node qa/qa-sondas.mjs`: cerca de uma hora. Varredura e medida do gerador de malha vencem em 21 dias.
- Abra as fotos uma por uma.
- A sonda não monta o que vai julgar: para saber como o jogo abre, entre pelo menu.
- Todo efeito se mede com controle: água andando contra pedra parada no mesmo quadro.
- Coisa rápida demais para foto se mede no grafo da cena.
- Mutante que sobrevive pode ser código inútil. Uma guarda recusava 14 casos com ela e os mesmos 14 sem ela: foi apagada.

## Em aberto

- Evidência em iPhone real para gráficos.
- Vários mundos por conta, exportar e importar, mundo por link (plano de 30/09).
- O plano aponta também: pistão, repetidor, botão, trilho, barco, controle de videogame e conquistas.
- Conferir se a regra da sala aceita id de bloco acima de 255, antes do segundo bloco novo.
- O comentário do código diz que o iPhone usa o Médio, mas a detecção atual manda toda tela de toque para o Baixo. Vale o código; o comentário precisa de correção.
