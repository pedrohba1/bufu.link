---
tags:
  - tech
  - softwawre
  - dev
  - mmoltrpg
excerpt: Somewhere in between dwarf fortress and runescape
date: "2026-08-01"
title: Making the sandbox MMORPG that I always wanted
language: english
---
I've always tried building games. In fact, my original interest in getting into computer science was, naively, making games. It is usually a heavy pain making them though, there are many layers to it and refining it all can take a lot of time. game assets, audio and video, logic, balancing issues... but I think it is worth a regular attempt of making it.  

Recently, I have made a single game, just to try it out. It is a game [about a bunny that chain smokes and drinks](https://gd.games/games/3a134d14-28bd-43f9-ac11-98709845766b). And that is it. I made the music, the assets (to some extent) and the wiring. Took about 2 days. GDevelop is a good enough platform for these small kind of games. 

I also really enjoy playing MMORPGs, even though they are way past of their prime. Back in the day it was usually all that I played, and exploring the worlds and interacting in them was a huge time sink for me, in a good sense. Time spent having fun is good time spent. I cherish those moments in Runescape, World of Warcraft, Lineage II and many other less known titles. Even made friends in those games that I talk to to this day.

I also liked a lot the social aspect of MMORPGs. From the ones that I've played, Oldschool runescape is the last one that has an alive community that still talks in-game frequently. For this same reason, Habbo hotel, even not being an RPG, made me very happy when I played it. the game was a pretext for the chat room, and it looked really nice, the pixel art aspect of it looks good to this day.
### And then, procedural generated RPGs
When I started university I played lots of Dwarf Fortress, RimWorld and Caves of Qud. I grew quite fond of this genre, because of the amount of possible interactions. Dwarf Fortress itself simulates what happens to societies, continents, and singular fingers on hands of characters. **And it does it all on a single main thread, to track from psychological state of the characters to their teeth in their mouth**.

I wanted to give a try on making this kind of game myself. With lots of systems that interact with each other. And also, like Dwarf Fortress Legends mode, it could have a gameplay aspect where players can just watch world build itself. A lot of weird behavior builds up on Legends Mode,  [for example a demon taking over a criminal organisation and spending the next hundred years obsessed with athleticism, only doing foot races.](https://www.reddit.com/r/dwarffortress/comments/1e9yp4q/brief_report_of_how_in_love_im_with_this_game/). And it is all logged by the game, so it leaves a history of what led to those shenanigans. Any mode you play in dwarf fortress has such unpredictable happenings actually. I read one occasion that someone wanted to breed the dragons to make an army. After a lot of struggle to find a female, the player noticed that no eggs were being laid. It was due to the fact that [the male dragon was gay](https://www.reddit.com/r/dwarffortress/comments/1jtjo89/i_was_so_excited_to_finally_have_a_breeding_pair/). 

### What I started designing
First things first. it needs a game engine. I want the game to be multiplayer, so it needs a server tick to sync players. I think this is the simplest way, specially in a 2D top down game. Each action should trigger a state change to the next state. I'm currently not sure if I want the game to be Isometric 2D like Elin RPG or simply top down 2D like Stardew Valley, so I will skip this for later.

I separated the game engine from the server. They share a common `game-protocol`, so the messages sent between them are consistent, but that is all.

And in practice it is a very simple loop:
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

The engine just keeps collecting events and is going to process each event into the next until there is none to process. Seems like from the server side, it can all be done this way. Or at least I hope so, at least for now.  
### Intended features
Here is what I want for it to be like:
- playable in the browser so anyone can quickly be part of it;
-  Pixelated so I can draw  the sprites;
- a bunch of different skills, systems and interactions, and they all integrate into one another, like what Runescape does with it's world;
- massive multiplayer, but it should work in "scenes" or "rooms";
- multiple weird and hidden interactions;
- Each action should be logged, so it is possible to have an history of what is happening. I want this so I can keep track of it all, like what Dwarf Fortress does. It "logs" each important thing that happens in the world. 

### What I have so far:
I built a basic scene, with items, resources, monsters and characters inside it. The game runs in a grid of fixed size. All iterations in a grid do not affect the next grid, but my idea is that the grids can be connected into each other to form the wider game.

The main basic interactions for the game: movement, (with A* pathfinding), combat, inventory. Interactions like talking, picking items, gathering resources, inspect and examine. 

I also made this little guy:

![default_character_iter_v0.1.1](/default_character_iter_v0.1.1.png)

He is 64x64 that is why he is so small, he will be bigger in the actual game.

It is a long way to go, this will probably be a series. 
