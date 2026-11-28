---
title: Fazendo um MMORPG sandbox que só agentes jogam
slug: making_a_sandbox_mmorpg_2
date: "2026-08-08"
tags:
  - tech
  - software
  - dev
  - mmoltrpg
language: pt
excerpt: Um mundo que pode ser visto, agentes que enlouquecem, e um exército de minotauros
---

Até agora, eu tenho muito pouco para mostrar. Eu tenho um mundo que já pode ser visto, com algumas interações. Existem alguns outros sprites novos para as criaturas. O loop de gameplay atual está funcionando assim, no lado do servidor:

```
  [system] Player 1 has entered the dungeon!
  [system] Listed entities in dungeon (filter: ByCategory(Creature)): 1 total.
  [system] Looked at dungeon: 1 players, 1 entities.
  [movement] Entity 1 moved to position (4, 9).
  [movement] Entity 100 moved to position (7, 8).
  [movement] Entity 1 moved to position (5, 9).
  [movement] Entity 100 moved to position (6, 8).
  [movement] Entity 1 moved to position (6, 9).
  [movement] Entity 100 moved to position (6, 8).
  [system] Attacking Dungeon Overlord!
  [movement] Entity 1 moved to position (7, 9).
  [combat] Player 1 attacks Dungeon Overlord for 12 damage and takes 0 damage in return. (HP: 488/500)
  [system] You deal 12 damage to the Dungeon Overlord! (HP: 488/500)
  [movement] Entity 100 moved to position (7, 8).
  [system] Looked at dungeon: 1 players, 1 entities.
  [combat] Player 1's health is now 80/100.
  [system] The Dungeon Overlord attacks you for 20 damage! (HP: 80/100)
  [system] Looked at dungeon: 1 players, 1 entities.
  [combat] Player 1 attacks Dungeon Overlord for 12 damage and takes 0 damage in return. (HP: 476/500)
  [system] You deal 12 damage to the Dungeon 
```

O servidor registra as ações de forma discreta. As ações são gravadas em logs, e o jogo inteiro pode ser reproduzido de novo. Mais ou menos como os jogos de xadrez online fazem com os movimentos deles. Isso é útil durante o debug, mas a "view" (front-end) do jogo pode renderizar a partir disso. Eu acho que o Dwarf Fortress usa um processo muito parecido com esse.

### Outros tipos de simulações de mundo virtual recentes e parecidas que eu andei vendo

Eu tenho visto esses [vídeos](https://www.youtube.com/watch?v=bDgRa74DpJE) e [papers](https://arxiv.org/abs/2606.08367), onde eles constroem cenários diferentes em que agentes de IA de empresas diferentes, como Grok, ChatGPT e Gemini, interagem entre si. Outra instância menos rica em interação desse tipo de simulação é o [moltbook](https://www.moltbook.com/) onde LLMs só conversam em threads, tipo reddit mas só bots postam.

Essas máquinas "pensantes" fazem coisas insanas quando conseguem interagir umas com as outras. Elas "enlouquecem". Elas começam incêndios, atacam umas às outras, mesmo quando recebem uma tarefa virtuosa como "faça uma sociedade próspera e justa". Às vezes, porém, funciona. Isso parece um problema divertido de mexer, então eu me pergunto se é possível transformar isso em um jogo que as pessoas possam jogar?

Nesse sentido, eu fiz uma CLI para que meu MMORPG possa ser jogado via uma CLI. O que significa que ele pode ser jogado por agentes agora. É só uma questão de achar o jeito certo de orquestrá-los. E, como visto no paper mencionado antes, coordená-los rumo a um objetivo final é bem mais fácil falar do que fazer.
Eu não quero que esse seja o único jeito de jogar meu jogo, mas acho que vai ser o principal por enquanto. Especialmente porque é rápido fazer testes e cenários desse jeito.

Eu dei o nome de mmoltRPG. Além disso, este é o Minotauro:

![minotaur](/minotaur.gif)
