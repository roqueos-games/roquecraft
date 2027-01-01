# Padrão de jogos

Vale para qualquer pessoa ou IA que trabalhe neste repositório (Claude, Grok, Codex, Gemini). Leia antes de mudar tela, gráfico, arte, som, movimento ou regra. Este arquivo é cópia: a fonte é o kit do RoqueOS. Não edite aqui; o que for só deste jogo vai em `docs/CONHECIMENTO.md` ou `docs/REGUA.md`.

## 1. Um constrói, outro julga

- **Construtor** muda, mede, fotografa e filma. Não dá nota ao próprio trabalho.
- **Juiz** é outro agente, sem o contexto do construtor. Recebe fotos do jogo rodando, a referência e os critérios. Não edita.
- **Juiz externo** é uma segunda IA com visão (hoje, o ChatGPT), sempre na conversa que tem as referências. Não recebe código, arquivo licenciado nem dado pessoal.
- **O dono do jogo decide.** Nota não é aprovação, e teste verde também não.

**Critérios** se escrevem antes de construir, em `docs/REGUA.md`:

1. de 3 a 8 referências reais ou de jogo consagrado, dizendo o que cada uma manda;
2. o que faz aquilo parecer real, em coisa que se vê;
3. de 6 a 10 critérios: realismo ou fidelidade ao estilo, materiais, luz, movimento, leitura do jogo, e os do gênero;
4. vistas fixas, com uma geral **e** uma a 1 metro;
5. um número para cada critério que aceita número;
6. a meta: 9,5, com foto real valendo 10.

**Cada rodada:** foto de antes; as três maiores diferenças; corrigir; mesmas vistas no nível mais alto e no mais baixo; custo medido; juiz; anotar. Nota caiu, desfaça e diga. Nota parada por três rodadas: troque a fonte (modelo, captura, simulação), não o número. Peça **forma** e **material** em perguntas separadas. Movimento se julga em vídeo. Som se julga de ouvido, por gente.

**Pedido ao juiz:**

> Capturas reais do jogo, nas câmeras das referências desta conversa. Foto real = 10; jogo de referência = 9,5. Mudou: [lista]. Não foi feito: [lista]. Seja duro. Nota de 0 a 10 por critério: [critérios], uma para a vista geral e outra a 1 metro. Depois: os dez piores defeitos com lugar e conserto medível; o que piorou; o que não deve ser mexido; as três mudanças que levam a 9,5, quanto vale cada uma e o teto do caminho atual; se publicaria assim.

## 2. Menus

- O jogo vivo é o fundo. Um botão forte: **Continuar** (com o próximo passo) ou **Jogar**.
- Início, escolha de mapa ou fase, como jogar, opções, pausa, resultado, créditos. Toda tela tem saída.
- Opções do geral ao detalhe: **Vídeo, Gráficos, Imagem, Câmera e lente, Som, Controles, Jogo, Acessibilidade, Idioma e Créditos**. Jogo pequeno junta em Imagem, Som, Jogo, Controles, Créditos.
- Cada opção muda algo que se vê, diz o que pesa, volta ao padrão sozinha e, se indisponível, aparece desligada com o motivo.
- Ao arrastar um ajuste, o painel sai da frente.
- Novidade aparece dentro da escolha, nunca na página inicial.
- HUD só com o que muda a decisão de agora, sem cobrir personagem, mira ou alvo.
- Contraste 4,5:1, alvo de 44 px, nenhum texto cortado em nenhum idioma, de 320 a 1440 px.
- Sem travessão em texto de jogo.

## 3. Gráficos

- Escada: Automático, Mínimo ou Leve, Baixo, Médio, Alto, Ultra, **Cinematográfica**. Jogo pequeno usa menos degraus.
- Cinematográfica: só computador, nunca liga sozinha, avisa o custo, não muda os outros níveis, e recua para o Ultra se falhar.
- **Nível baixo nunca tira informação de jogo.**
- Trocar de nível não mexe em gosto (brilho, cor, câmera, acessibilidade). Mexeu num item, vira Personalizado.
- Ajuste de máquina não viaja pela conta. O do celular é separado.
- Automático cai rápido, sobe devagar, e no computador a resolução é a última a cair.
- Ordem do que rende: luz, sombra de contato, material, chão, geometria de perto, vegetação, atmosfera, filtro.
- **Nada troca ou aparece de repente:** tudo que muda por distância ou carga se dissolve.
- Luz não vaza, planta não flutua, fumaça recebe a luz do lugar, água usa uma onda só para desenho e física.

## 4. Arte

- Em jogo realista, objeto vem de asset escaneado ou modelado, nunca desenhado por código.
- Parede com história, sombra de contato, escala de gente, sem repetição à vista, com identidade de lugar.
- Origem, licença e hash por arquivo. Sem marca real, sem modelo tirado de outro jogo. Compra só com ok do dono.
- Uma peça aprovada antes de fazer as outras.

## 5. Movimento e câmera

- Movimento vem de captura ou de medida de vídeo real, nunca de fórmula.
- Pé não escorrega, corpo não atravessa corpo, pose é possível, roupa não estica.
- Física em passo fixo, desenho interpolado. Gráfico não muda física.
- Câmera é do jogador; só treme com motivo; tudo que treme ou pisca tem como reduzir.
- Teclado, mouse, controle e toque chamam a mesma ação.

## 6. Diversão

- Objetivo claro, primeiros 30 segundos jogáveis, começo vencível, toda ação com imagem, som e resultado.
- Fases que se abrem, medalha por fase, platina, ranking e progresso salvo. O que abriu não fecha.
- A derrota mostra o que faltou e o próximo passo. Pico e respiro.
- Ranking só com resultado conferido no servidor. Sala não altera ranking.
- Sem pagar para ganhar, energia, baú com espera, sorteio pago ou sequência que zera.
- Teste com robô que sabe, com jogador leigo e com bagunça aleatória. Depois, com gente.

## 7. Som

- Gravação real, variada, no lugar certo, junto com a imagem. Nunca mudo.
- Volumes separados. Pausa cala motor e ambiente. Tudo o que o som diz aparece na tela.

## 8. Celular e desempenho

- Seis tamanhos: 393×659, 375×553, 360×640, 844×390, 667×375, 768×1024. Área segura nos quatro lados.
- Tela de virar o aparelho quando o jogo é deitado. Perfil leve próprio.
- Memória fecha o jogo antes da lentidão: textura, som, cópia de pacote.
- Descubra se é processador ou placa antes de otimizar. Conte desenhos antes de mexer em pixel. Compile atrás da carga.
- Meça com a máquina quieta e informe p95 e pior 1%.
- Emulação não prova aparelho: diga sempre o que não foi visto.

## 9. Pronto

- Partida inteira, no nível mais alto e no mais baixo, olhando a 1 metro.
- Todo conserto tem teste que reprova sem ele.
- Save antigo preservado. Falha de leitura nunca grava por cima.
- Publicar pede ok do dono. "Juntado" não é "no ar": confira em produção.
- Tudo no git com remoto, inclusive arquivo de trabalho de arte e som.
- O que se aprendeu vai para `docs/CONHECIMENTO.md` no mesmo trabalho: decisão com data, medida, erro e conserto.
