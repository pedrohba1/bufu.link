---
title: Fazendo um MMORPG sandbox
slug: making_a_sandbox_mmorpg
date: "2026-08-01"
tags:
  - tech
  - softwawre
  - dev
  - mmoltrpg
language: pt
excerpt: Em algum lugar entre dwarf fortress e runescape
---

Eu sempre tentei construir jogos. Na verdade, meu interesse original em entrar na ciência da computação era, ingenuamente, fazer jogos. Mas geralmente é um baita sofrimento fazê-los, existem muitas camadas e refinar tudo isso pode tomar bastante tempo. assets de jogo, áudio e vídeo, lógica, questões de balanceamento... mas eu acho que vale a pena uma tentativa regular de fazê-lo.

Recentemente, eu fiz um único jogo, só para testar. É um jogo [sobre um coelho que fuma e bebe feito um desgraçado](https://gd.games/games/3a134d14-28bd-43f9-ac11-98709845766b). E é isso. Eu fiz a música, os assets (até certo ponto) e a montagem. Levou cerca de 2 dias. GDevelop é uma plataforma boa o suficiente para esses tipos de jogos pequenos.

Eu também gosto muito de jogar MMORPGs, mesmo que já tenham passado bem do auge. Antigamente era basicamente tudo o que eu jogava, e explorar os mundos e interagir neles era um enorme ralo de tempo para mim, no bom sentido. Tempo gasto se divertindo é tempo bem gasto. Eu guardo com carinho aqueles momentos em Runescape, World of Warcraft, Lineage II e muitos outros títulos menos conhecidos. Até fiz amigos nesses jogos com quem converso até hoje.

Eu também gostava muito do aspecto social dos MMORPGs. Dos que eu joguei, o Oldschool Runescape é o último que tem uma comunidade viva que ainda conversa dentro do jogo com frequência. Pela mesma razão, o Habbo hotel, mesmo não sendo um RPG, me deixou muito feliz quando eu jogava. O jogo era um pretexto para a sala de chat, e ele parecia muito bonito, o aspecto de pixel art dele continua bonito até hoje.

### E então, RPGs gerados proceduralmente

Quando comecei a universidade, joguei muito Dwarf Fortress, RimWorld e Caves of Qud. Fiquei bastante apegado a esse gênero, por causa da quantidade de interações possíveis. O próprio Dwarf Fortress simula o que acontece com sociedades, continentes, e até dedos individuais das mãos dos personagens. **E ele faz tudo isso em uma única thread principal, para rastrear desde o estado psicológico dos personagens até os dentes na boca deles**.

Eu queria tentar fazer esse tipo de jogo eu mesmo. Com muitos sistemas que interagem entre si. E também, como o modo Legends do Dwarf Fortress, poderia ter um aspecto de gameplay onde os jogadores podem simplesmente assistir o mundo se construir. Muito comportamento estranho se acumula no modo Legends, [por exemplo um demônio assumindo uma organização criminosa e passando os próximos cem anos obcecado por atletismo, só fazendo corridas a pé.](https://www.reddit.com/r/dwarffortress/comments/1e9yp4q/brief_report_of_how_in_love_im_with_this_game/). E tudo é registrado pelo jogo, então ele deixa um histórico do que levou àquelas peripécias. Qualquer modo que você jogue no Dwarf Fortress tem esses acontecimentos imprevisíveis, na verdade. Eu li uma ocasião em que alguém queria cruzar os dragões para fazer um exército. Depois de muito esforço para achar uma fêmea, o jogador notou que nenhum ovo estava sendo posto. Era pelo fato de que [o dragão macho era gay](https://www.reddit.com/r/dwarffortress/comments/1jtjo89/i_was_so_excited_to_finally_have_a_breeding_pair/).

### O que eu comecei a projetar

Primeiro de tudo, precisa de uma game engine. Eu quero que o jogo seja multiplayer, então ele precisa de um tick de servidor para sincronizar os jogadores. Acho que esse é o jeito mais simples, especialmente em um jogo 2D top-down. Cada ação deve disparar uma mudança de estado para o próximo estado. Atualmente não tenho certeza se quero que o jogo seja 2D isométrico como o Elin RPG ou simplesmente 2D top-down como Stardew Valley, então vou pular isso para depois.

Eu separei a game engine do servidor. Eles compartilham um `game-protocol` comum, para que as mensagens enviadas entre eles sejam consistentes, mas é só isso.

E na prática é um loop bem simples:

```rs
{
        let engine = Arc::clone(&engine);
        let hub = Arc::clone(&hub);
        thread::spawn(move || {
            let tick_interval = Duration::from_millis(game_engine::TICK_INTERVAL_MS);
            loop {
                thread::sleep(tick_interval);
                let mut engine = engine.lock().expect("engine lock");
                let events = engine.tick();
                if !events.is_empty() {
                    let msgs: Vec<String> = events
                        .iter()
                        .filter_map(|e| game_protocol::encode_server_envelope(e.clone()).ok())
                        .collect();
                    hub.lock().expect("hub lock").broadcast(&msgs);
                }
            }
        });
    }

```

A engine simplesmente continua coletando eventos e vai processar cada evento para o próximo até não sobrar nenhum para processar. Parece que, do lado do servidor, tudo pode ser feito desse jeito. Ou pelo menos eu espero que sim, pelo menos por enquanto.

### Funcionalidades pretendidas

Aqui está o que eu quero que ele seja:
- jogável no navegador para que qualquer um possa rapidamente fazer parte;
- pixelado para que eu possa desenhar os sprites;
- um monte de habilidades, sistemas e interações diferentes, e todas elas se integram umas às outras, como o que o Runescape faz com o seu mundo;
- multiplayer massivo, mas deve funcionar em "cenas" ou "salas";
- múltiplas interações estranhas e escondidas;
- cada ação deve ser registrada, para que seja possível ter um histórico do que está acontecendo. Eu quero isso para poder acompanhar tudo, como o que o Dwarf Fortress faz. Ele "registra" cada coisa importante que acontece no mundo.

### O que eu tenho até agora:

Eu construí uma cena básica, com itens, recursos, monstros e personagens dentro dela. O jogo roda em uma grade de tamanho fixo. Todas as iterações em uma grade não afetam a próxima grade, mas minha ideia é que as grades possam ser conectadas umas às outras para formar o jogo mais amplo.

As principais interações básicas do jogo: movimento (com pathfinding A*), combate, inventário. Interações como conversar, pegar itens, coletar recursos, inspecionar e examinar.

Eu também fiz esse carinha:

![default_character_iter_v0.1.1](/default_character_iter_v0.1.1.png)

Ele é 64x64, por isso ele é tão pequeno, ele vai ser maior no jogo de verdade.

É um longo caminho pela frente, isso provavelmente vai ser uma série.
