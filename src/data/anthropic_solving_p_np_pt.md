---
title: Aparentemente a Anthropic está tentando resolver P vs NP agora (ou uma pequena parte disso, para começar)
slug: anthropic-solving-p-np
date: 2026-11-27
tags:
  - math
  - ai-rant
  - computer-science
language: pt
excerpt: A Anthropic formalizou o Último Teorema de Fermat em Lean, deu uma investida na hipótese de Riemann e, aparentemente, provou VP != VNP agora
---

Recentemente, a Anthropic vem estampando as manchetes dentro da comunidade de matemática. Eles [formalizaram o Último Teorema de Fermat em Lean recentemente](https://www.anthropic.com/research/formalizing-fermats-last-theorem?referrer_id=58b9a18a-3cfc-49bd-a7dd-e61b09080b39), o que é bem legal. Mas isso já tinha sido provado em 1995 por outro matemático; tudo o que o Claude fez foi descrever a prova em uma linguagem, chamada Lean, que foi construída justamente para isso.

No dia 10 de agosto, eles tentaram o desafio de resolver a hipótese de Riemann. Você sabe o que é a hipótese de Riemann? Eu acabei de ler o que é. Ela diz: "todo zero não trivial da função zeta de Riemann está sobre a reta vertical com parte real $1/2$. Um zero é uma entrada que faz a função dar zero." Eu não sei nem por onde começar, então vamos entender isso em [outro artigo](/articles/riemann-hypothesis) aqui nos meus escritos.

Agora, parece que a Anthropic está tentando resolver P = NP. Na verdade, não exatamente, eu fiz clickbait no título deste post. Eles estão tentando [provar VP vs VNP, e acabaram de submeter uma prova verificada por máquina alegando VP != VNP](https://github.com/anthropics/formal-math/blob/main/vp-vnp/README.md), o que é bem diferente. Mas muita gente está confundindo isso com a mesma coisa que resolver P vs NP. A pergunta VP vs VNP é "um polinômio construído somando sobre uma quantidade exponencial de escolhas sempre tem uma receita aritmética curta?" e a pergunta P vs NP é "se você consegue checar uma solução em tempo polinomial, você também consegue checar se a solução existe em tempo polinomial?"

### O que é VP vs VNP, mais especificamente?

Vamos por um exemplo concreto. Calcular o permanente de uma matriz é um problema VNP. VNP-completo, na verdade. Ou seja, calcular o permanente é tão difícil quanto qualquer outro problema da classe VNP. De novo: se você calcular o permanente com um atalho de tamanho polinomial, de qualquer tabela n x n, você teria um atalho para todos os problemas em VNP.

Que informação o permanente de uma matriz dá? Vamos entender neste exemplo abaixo:

Digamos que precisamos organizar três partidas. Cada jogador vai enfrentar um oponente. Esta tabela abaixo mostra quantos mapas existem para cada par jogador-oponente.

| Mapas disponíveis | Oponente 1 | Oponente 2 | Oponente 3 |
| ----------------- | ---------: | ---------: | ---------: |
| Jogador 1         |          1 |          2 |          3 |
| Jogador 2         |          4 |          5 |          6 |
| Jogador 3         |          7 |          8 |          9 |

De quantas maneiras conseguimos montar o evento inteiro, escolhendo os oponentes e os mapas?

Primeiro, fixa um emparelhamento. Digamos que o Jogador 1 enfrenta o Oponente 1, o Jogador 2 enfrenta o Oponente 2 e o Jogador 3 enfrenta o Oponente 3. A primeira partida tem 1 escolha de mapa, a segunda tem 5, e para cada uma dessas escolhas a terceira tem 9. Isso dá $1\times5\times9=45$ montagens para esse emparelhamento.

Faça isso para os seis emparelhamentos:

| Oponentes dos Jogadores 1, 2 e 3 | Escolhas de mapa por partida | Montagens |
| --------------------------------- | ----------------------------: | --------: |
| 1, 2, 3                           |               $1\times5\times9$ |        45 |
| 1, 3, 2                           |               $1\times6\times8$ |        48 |
| 2, 1, 3                           |               $2\times4\times9$ |        72 |
| 2, 3, 1                           |               $2\times6\times7$ |        84 |
| 3, 1, 2                           |               $3\times4\times8$ |        96 |
| 3, 2, 1                           |               $3\times5\times7$ |       105 |

O que isso significa é que cada linha descreve um emparelhamento diferente, e a coluna final é a quantidade de montagens distintas para aquele emparelhamento.
Então, para a primeira linha, por exemplo, emparelhar o jogador 1 para jogar contra os oponentes 1, 2 e 3 dá 45 montagens possíveis de escolhas de mapa. Por exemplo, nomeando os mapas: A, B1 até B5, e C1 até C9, poderíamos ter a montagem AB1C1 até AB5C9. Então 45 montagens de mapa para aquele emparelhamento jogador-oponente.

Quando você soma tudo, obtém:

$$
45+48+72+84+96+105=\boxed{450}.
$$

o que dá o permanente de 450. Ou seja, há 450 maneiras de emparelhar todo mundo e escolher um mapa para cada partida.

#### Existe um atalho para calcular o permanente dessa matriz 3x3 específica?

Na verdade existe:
Um jeito fácil de organizar o cálculo é agrupar os termos pelo **oponente do Jogador 1**. Uma vez que você fixa essa partida, só existem duas maneiras de emparelhar os jogadores restantes.

| Jogador 1 enfrenta | Cálculo                  | Montagens |
| ------------------ | ------------------------ | --------: |
| Oponente 1         | $1(5\cdot9+6\cdot8)$     |        93 |
| Oponente 2         | $2(4\cdot9+6\cdot7)$     |       156 |
| Oponente 3         | $3(4\cdot8+5\cdot7)$     |       201 |

O atalho de fato economiza algumas operações:

$$
a\cdot5\cdot9+a\cdot6\cdot8 \quad\longrightarrow\quad a(5\cdot9+6\cdot8).
$$

O lado esquerdo usa **quatro multiplicações**. O lado direito usa **três**. Para uma tabela $3\times3$ geral, fazer isso para os três grupos corta o total de **17 operações aritméticas para 14**.

Mas se você aplicar a mesma receita a uma tabela $n\times n$, você obtém $n$ tabelas menores para resolver. Cada uma delas te dá $n-1$ tabelas menores, e assim por diante. A ramificação continua crescendo fatorialmente. **Nós economizamos três operações no tamanho 3. Um atalho de tamanho polinomial teria que manter o total abaixo de algo como $Cn^k$, com o mesmo $C$ e $k$ fixos para todo tamanho. É esse atalho que eles estão procurando no problema VP vs VNP.**

Com três jogadores, só tivemos seis emparelhamentos para percorrer. Com quatro, são 24. Com dez, são mais de 3,6 milhões. A receita que acabamos de usar percorre todos os $n!$ emparelhamentos, então o custo dela cresce mais rápido que qualquer polinômio em $n$.

**Conseguimos obter exatamente a mesma resposta usando só, digamos, $O(n^3)$ ou $O(n^{10})$ adições e multiplicações?** O expoente pode ser qualquer número fixo. A receita tem que funcionar para tabelas arbitrárias, com quaisquer números nas células.

### O que a prova da Anthropic realmente alega?

Obtivemos **450** para o nosso evento de três partidas, e agrupar os termos economizou três operações. Agora imagine fazer isso para torneios cada vez maiores. Alguma reorganização esperta conseguiria manter o número de adições e multiplicações abaixo de, digamos, $Cn^3$? E $Cn^{10}$?

A prova gerada pelo Claude, da Anthropic, alega que **todo expoente fixo eventualmente fica insuficiente**. Mais precisamente, para $n$ suficientemente grande, até o menor circuito aritmético que calcula o permanente de uma matriz $n\times n$ arbitrária sobre os números reais precisa de mais que $Cn^k$ portas, para quaisquer $C$ e $k$ fixos. Então você ainda consegue achar atalhos como o que usamos para as nossas três partidas. A alegação é que nenhum atalho escala polinomialmente para o problema geral.

Então, sobre aquele título. **$P$ vs. $NP$ continua em aberto.** Provar P vs NP é um bicho completamente diferente de VP vs VNP. Acho que, para resumir, fica assim: provar VP vs VNP é como subir até o segundo acampamento do Monte Everest. Provar P vs NP é como subir até a Lua. Talvez eu esteja errado sobre isso, mas vamos ver com o tempo.

A pergunta que o Claude respondeu em VP vs VNP era sobre os limites dos circuitos aritméticos. No problema de Fermat, o Claude traduziu uma prova conhecida para Lean. Eu não sou matemático, mas dando uma olhada rápida nessas provas, parece que ainda não as tínhamos simplesmente porque elas eram um enorme "trabalho braçal" de esforço intelectual. Nesse caso, acho que é uma coisa boa termos IA para isso, eu acho?
