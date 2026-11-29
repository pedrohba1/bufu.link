---
title: System design do news feed do Facebook
slug: system-design-facebook-news-feed
date: 2026-11-27
tags:
  - tech
  - system-design
language: pt
excerpt: Notas de um exercício em grupo de entrevista de system design, desenhando o feed de notícias do Facebook.
---

Nesse dia fizemos em grupo uma das questões de dificuldade média para entrevistas de emprego. Envolvia construir o feed de notícias do Facebook. Passamos em torno de uma hora para construir.

[Link do exercício](https://systemdesign.io/question/design-facebooks-news-feed).

**O resultado prático do exercício também está lá.**

### O que é o news feed do Facebook

É o que agrega as principais atualizações da tela do Facebook: amigos, páginas, grupos, etc.

**Vamos focar em listar posts de amigos primeiro.**

## Requisitos funcionais

1. Carregar posts ao abrir o news feed (quantos posts?);
2. Dar likes;
3. Comentar;
4. Mostrar o número de likes;
5. Listar comentários;
6. Mostrar o perfil do autor do post;
7. Filtros (ex.: por ordem, por relevância);
8. Save for later de posts;
9. Listar saved for later;
10. Compartilhar.

Bônus:

1. Denunciar perfis e então moderar.

## Requisitos não funcionais

1. Latência do first content load tem que ser rápida (menos que 500ms).

p95 = mediano bom para manutenção de latência. Dashboard, alertas.
p99 = esse 1% faltante, é o volume de requisição total que demora mais que os 99 restantes.
Por exemplo, dos 99 requests foram em torno de 50-60ms, mas vai ter um deles que vai ser 100000ms.
p99 seria a tolerância de que 1% dos requests apenas vai ser muito mais lento que os outros 99%.

2. **Autenticação e autorização**: para que os usuários possam receber e ler posts, e enviar posts, e que eles não sejam capazes também de enviar posts em nome de outros usuários;

3. High availability (99.99%).

### API design

```text
1. Carregar posts ao abrir o news feed;
   (quantos posts?)

   GET facebook/api/v1/posts
   query params:
       filter: date | relevancy | friends | pages | likes

   return body:
   {
   // status 200 header;
    text_content:
    user:
    image:
    ...blob
    ...metadata
   }

2. Dar likes;

   POST facebook/api/v1/posts
   query params: post_id

   return body:
   {
     // status: 200 no header
   }

3. Comentar;
   POST facebook/api/v1/comment
   query params: post_id

   return body:
   {
     // status: 200 no header
        text_content:
   }

4. Mostrar o número de likes;
   GET facebook/api/v1/likes_amount
   query params: post_id

   return body:
   {
        likes_amount:
   }

5. Listar comentários;
   GET facebook/api/v1/comments
   query params: post_id

   return body:
   {
   //status 200 no header
        comments:[
            text_content:
        ]
    }

6. Mostrar o perfil do autor do post;
   GET facebook/api/v1/user
   query params: post_id

   return body:
   {
        user_image:
        name:
   }

7. Filtros (e.g. por ordem, por relevância);
   Colocamos no carregar posts;

8. Save for later de posts;
   POST facebook/api/v1/save
   query params: post_id

   return body:
   {
     // status: 200 no header
   }

9. Listar save for later;
   GET facebook/api/v1/save
   query params: amount

   return body:
   {
   // status 200 header;
    text_content:
    user:
    image:
    ...blob
    ...metadata
   }

10. Compartilhar;
    POST facebook/api/v1/share
    query params: post_id

    return body:
    {
    // status 200 no header;
    }
```

### Arquitetura

Decidir se é API gateway ou load balancer, ou proxy.

Vertical e horizontal scaling, cache, CDN.

![Diagrama de arquitetura do news feed do Facebook](/facebook-news-feed-design.svg)
