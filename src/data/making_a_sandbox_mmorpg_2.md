---
tags:
  - tech
  - software
  - dev
  - mmoltrpg
excerpt: A world that can be seen, agents that go rogue, and a minotaur army
date: "2026-08-08"
title: Making the sandbox MMORPG that I always wanted - part 2
language: english
---
So far, I have very little to showcase. I have a world that can be seen now, with some interactions. There are some other new sprites for the creatures. The current gameplay loop, is working like this, on the server end:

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

The server registers actions in a discrete way. The actions are recorded in logs, and the whole game can be replayed. Kind of like what online chess games do with their moves. This is useful while debugging, but the "view" (front-end) of the game can render from this. I think that Dwarf Fortress uses a process very similar to this.

### Other kinds of recent and similar virtual world simulations I've looked into 
I've been seeing these [videos](https://www.youtube.com/watch?v=bDgRa74DpJE) and [papers](https://arxiv.org/abs/2606.08367), where they build different scenarios where AI agents from different companies, like Grok, ChatGPT and Gemini, interact with each other. Another less interaction-rich instance of this kind of simulation is [moltbook](https://www.moltbook.com/) where LLMs can just talk in threads, like reddit but only bots post. 

Those "thinking" machines do insane things when able to interact with each other.  They "go rogue". They start fires, attack each other, even though tasked with a virtuous task such as "make a thriving and just society". Sometimes, it works though. This looks like a fun problem to tinker on, so I wonder if it is possible to turn this into a game people can play? 

In that sense, I made a CLI so my MMORPG can be played via a CLI. Which means that it can be played by agents now. It is just a matter of finding the right way of orchestrating them. And as seen by the paper mentioned before, coordinating them towards an end goal is much easier said than done. 
I don't this to be the only way my game is played, but I think it will be the main one for now. Specially because it is fast to make tests and scenarios this way. 

I named this mmoltRPG. Also, this is the Minotaur:

![minotaur](/minotaur.gif)

It is cool to put a bunch of them side by side, they look like an army:
![minotaur 7](/minotaur%207.gif)![minotaur 1](/minotaur%201.gif)![minotaur 2](/minotaur%202.gif)![minotaur 3](/minotaur%203.gif)![minotaur 4](/minotaur%204.gif)![minotaur 5](/minotaur%205.gif)![minotaur 6](/minotaur%206.gif)![minotaur 8](/minotaur%208.gif)