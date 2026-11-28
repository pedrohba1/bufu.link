---
title: "Em Favor do Domínio Próprio na Internet"
slug: in-favor-of-self-domain-on-internet
date: "2026-03-08"
tags:
  - thoughts
language: pt
excerpt: "saudosismo de uma era que eu mal vivi e mais um nerd dizendo pra todo mundo que estão usando a internet do jeito errado"
---

> Neste post, eu falo sobre o jeito certo de usar a internet. Sim, todo mundo e a mãe de todo mundo, literalmente, está usando errado, e eu sei o jeito certo ([É DO MEU JEITO OU NADA](https://www.youtube.com/watch?v=Dn8vzTsnPps&list=RDDn8vzTsnPps&start_radio=1)). Também, sobre como voltar pro jeito certo, e talvez por que a gente não consegue voltar.

Existiam 2 grandes eras que hoje estão mais ou menos bem definidas: web 1.0 e web 2.0. A primeira começando em 1990 e terminando em 2004, quando a web 2.0 começou a ganhar tração.

Desde a Web 2.0, os usuários começaram aos poucos a perder a "propriedade" dos seus dados para plataformas recém-criadas, que introduziram as redes sociais. Muita gente ainda manteve seus próprios sites, mas foi ficando cada vez menos comum as pessoas self-hospedarem seus sites. **Era mais conveniente simplesmente usar algum site como facebook ou twitter para compartilhar e conectar ideias**, apesar de não serem tão customizáveis quanto os sites antigos. Acabou virando o padrão esperado também, era intuitivo o bastante para usar e ganhar tração.

Em troca da auto-soberania dos sites próprios, ganhamos a comodidade de postar em redes sociais. Nós fomos [de senhores de terras para nos tornarmos servos da internet](https://landchad.net/). E as coisas meio que foram ladeira abaixo a partir daí, porque se a gente não é dono das nossas plataformas, acabamos tendo esse tipo de problema:
- Ser forçado a assistir propagandas estranhas de coisas que não precisamos;
- Vigilância em massa quando essas empresas de redes sociais usam nossos dados para coisas obscuras, [como o que foi vazado pelo Snowden, com o PRISM](https://europe.unc.edu/wp-content/uploads/sites/314/2016/11/Brief_NSA_Leaks_Transatlantic_Relations_2014.pdf);
- Algoritmos que moldam o conteúdo, criados para te deixar [viciado](https://www.nirandfar.com/hooked/) na plataforma, para te manter consumindo;
- uma pegada digital insana deixada toda em um único lugar que é difícil de apagar e que pode ser abusada não só pelas empresas que a detêm, mas por golpistas e esquisitos online contra nós;

**Em algum momento, algumas formas de self-hosting foram destruídas pelo spam, não pela conveniência**. por exemplo: emails. Não é só por causa da conveniência que as pessoas pararam de criar e hospedar seus próprios servidores de email; elas foram, na verdade, proibidas de fazê-lo por provedores de internet que adicionaram muitas barreiras para prevenir spam, que, por definição, destruíram a capacidade de self-hospedar se o seu sistema não tivesse uma boa reputação.
Ainda é possível self-hospedar emails, mas dependendo de relays para enviá-los, ou apenas encaminhando-os. De qualquer forma, ambos dependem de alguma forma de infraestrutura, que é meio que necessária para contrabalancear o fardo operacional causado pelo spam. E agora custa mais uma assinatura mensal em vez de hardware, talvez desde 2003, quando IPs residenciais começaram a ser desconfiados para hospedar seus próprios servidores de email, causando falhas que os hobistas começaram a notar por volta dessa época.

O email é particularmente preocupante para mim (e para a maioria das pessoas, acredito) porque contém fluxos tão sensíveis de texto e documentos. **Nós sendo até proibidos de realmente possuir e usar servidores de email self-hospedados de verdade e existindo uma vigilância em escala industrial em volta disso é muito combustível para teoria da conspiração, mais do que eu consigo lidar sem ficar pensando nisso e criar minha própria paranoia**

### Que tentativas existem de voltar?
As pessoas vêm tentando voltar. É o clássico ciclo de "acabou" e "estamos de volta". [Existem dezenas de vídeos e posts de pessoas ansiando pelos bons e "velhos" tempos](https://www.fromjason.xyz/p/notebook/where-have-all-the-websites-gone/).
Algumas pessoas acham que acabou, e que devíamos simplesmente adaptar as redes sociais para que sejam mais "apropriáveis". Foi o que aconteceu com quem foi para [formas de Rede Social Federada](https://www.fromjason.xyz/p/notebook/where-have-all-the-websites-gone/), como o Mastodon, e mais recentemente o [NOSTR](https://nostr.com/). Eu também tentei isso, com o meu www.social.bufu.link.

Ou, a gente pode simplesmente hospedar sites de novo, e se acompanhar através de feeds RSS. Eu gosto disso, mas perde as discussões em grupo, meio que.

### Por que eu acho que não vamos voltar (acabou mesmo)
Muita burocracia. Os nerds tornaram tudo difícil demais, com mais de uma centena de opções para escolher. Qualquer pessoa procurando um jeito de fazer isso vai achar milhões deles, ficar sobrecarregada, e voltar a rolar o TikTok. Mas não é só culpa dos nerds, essas empresas de redes sociais tinham times de psicólogos engenheirando suas plataformas para nos manter lá.

Além disso, os algoritmos das redes sociais **são bem bons em curadoria de conteúdo hoje em dia**: a cada duas semanas eu reinstalo um daqueles apps de rede social (instagram) e, logo depois de me fisgar com mulheres absurdamente bonitas, ele me mostra uns canais bem úteis e interessantes que eu sigo, e talvez alguns que eu nem sigo mas que o mecanismo de curadoria (algoritmo) me mostrou porque achou que eu ia gostar.

**O meu problema com o instagram é que ele não me permite consumir o conteúdo dele fora do seu jardim murado**. Então eu não consigo colocar os perfis que eu gosto dentro de feeds RSS e consumir de lá, como você ainda consegue fazer no youtube apesar dessa funcionalidade estar escondida. **Isso é um problema porque muitos criadores de conteúdo bons não se dão ao trabalho de hospedar todo o conteúdo deles em outras plataformas**, então se eu não uso o instagram, por exemplo, eu posso ser filtrado de um canal específico que tem sido uma fonte de insights para mim.

Eu imagino que essas plataformas de rede social vão ficar mais agressivas com a muralha delas daqui pra frente, conforme as margens de lucro diminuírem. E aí ou você se revolta contra isso e vira um andarilho da internet ou continua sendo um servo tendo suas refeições de pensamento escolhidas pelos senhores da tecnologia.

Eu também imagino que, conforme os outros protocolos ganharem mais tração, como o Activity Pub (que move as redes sociais federadas) e o NOSTR, eles vão acabar tendo os mesmos problemas que os emails tiveram: muito spam. E aí, vai haver necessidade de autoridade e centralização de novo, para deixar tudo minimamente usável. Meu pensamento é que isso ainda não aconteceu porque ainda não é conhecido.

Além disso, a falta de incentivo financeiro é um motivo de a gente talvez não voltar. O que eu quero dizer é: as grandes plataformas de rede social conseguem monetizar o conteúdo delas e as pessoas conseguem uma parte da monetização produzindo conteúdo lá também. Pessoas que self-hospedam coisas ganham o quê com isso? Raramente um café de doação. Então, os incentivos financeiros empurram a narrativa das redes sociais das big techs.

### Motivos de que estamos de volta

Bons sites ainda existem, e a maioria das pessoas interessantes que escrevem artigos e fazem vídeos mantêm todas as suas coisas disponíveis no máximo de formas de distribuição possível: todas as plataformas de rede social e sites de verdade. Se as pessoas seguirem esse caminho, as pessoas que se revoltam contra as redes sociais conseguem encontrá-las e acompanhá-las com feeds RSS, que podem ser, e geralmente são, completamente independentes das redes sociais. Então, **apesar de estarem postados nas redes sociais, muitas vezes você não precisa de rede social para assistir ao conteúdo**, especialmente quando está postado no youtube (pelo menos por enquanto).

Redes sociais federadas, como o Mastodon e seus equivalentes interconectados, já estão boas o suficiente agora. Eu gosto bastante, consigo fazer conexões com outras pessoas esquisitas que estão até em outras redes sociais. Acho isso bem legal.

Existe um aspecto de "fadiga de IA" também em movimento. Tem slop demais na internet agora. Sites pessoais parecem mais humanos. Normalmente IAs não xingam, e normalmente não têm opiniões polêmicas. E as pessoas em sites pessoais têm muitas opiniões polêmicas e fortes. O que é revigorante, mas também revoltante quando eu não concordo com as opiniões polêmicas delas!

Outra coisa que é bem nova e controversa e que me dá uma estranha sensação de "estamos de volta", é que novas formas de monetização estão sendo testadas, o que significa que pode haver um incentivo financeiro ou um jeito de gastar mais fácil para "pagar por dados e conteúdo" fora das redes sociais. É obviamente controverso porque geralmente queremos ler na internet de graça. Mas eu acho que é necessário porque eu quero consumir conteúdo bom e não ser o produto enquanto sou o usuário.
De qualquer forma, essa coisa nova é a exploração do [antigo protocolo 402](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/402) de "pagamento exigido" que nunca decolou, e agora [algumas empresas de criptomoeda estão rebatizando-o para x402](https://docs-cdp-coinbase-com.translate.goog/x402/welcome?_x_tr_sl=en&_x_tr_tl=pt&_x_tr_hl=pt&_x_tr_pto=tc) como uma tentativa de reviver essa visão.

Outro motivo de estarmos de volta? Se a internet realmente virar só slop e ficar tão chata e insuportável, talvez a gente volte pras ruas e toque na grama. E volte pros terceiros espaços, lan houses, e tenha comunidades de verdade em vez de rolar o celular numa tarde de sábado ou maratonar a mesma repetição de uma série pela terceira vez na semana.

#### Concluindo
Eu estou genuinamente animado com o futuro e quero tocar mais na grama.
