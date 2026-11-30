---
title: Design de um sistema de alerta de preços (Amazon ou ações)
slug: system-design-price-alert
date: 2026-11-29
tags:
  - tech
  - system-design
language: pt
excerpt: Notas de um exercício de entrevista de system design, desenhando um sistema de alerta de preços para Amazon e ações.
---

[Link do exercício](https://systemdesign.io/question/design-a-price-alert-system-for-amazon-or-stock-prices).

**Indagações importantes:**

- How will you scrape the data, if there is no API?
- What constitutes a price alert? Are there any rules a user can add - rule based alerts?
- How to you maintain the scraped data even if the html changes

## Requisito funcional

**Lembrete: requisitos funcionais estão relacionados com atores do sistema**

- O usuário marca uma stock ou múltiplas para receber alertas delas;
- Usuário pode editar o tipo de alerta;
- Usuário pode adicionar regras para os tipos de alerta: volume, preço exato, preço limite, crescimento de preço.... etc;
- Usuário pode ver e listar os seus alertas criados;
- O usuário recebe o alerta (de alguma forma, email? push?);

## Requisito não funcional

Se esse sistema for pra high frequency trading:
Eu colocaria que a latência tem que ser p99 &lt; 50 ms.

Se esse sistema for pra uso leigo, de gente que acompanha o mercado pra uso de "sardinha":
- Eu colocaria a latência como p50 &lt; 10s

Isso também depende do número de usuários;

**tem que ter high availability (99.99% de uptime), mas:**

Tem que ter um jeito de se o sistema morrer por algum motivo, alertas que não dispararam por causa do tempo que ficou offline, voltam.
OU SEJA, tem que ter Fail recovery.

(todo sistema vai ter alguma forma de autenticação, então vamos ignorar isso)

## API design

```text
//- O usuário marca uma stock ou múltiplas para receber alertas delas;
  POST stockpricer.com/api/v1
// - Usuário pode adicionar regras para os tipos de alerta: volume, preço exato, preço limite, crescimento de preço.... etc;
  body {
    stock_ticker: [APPLE, AMZ, ALPH];
    rule: "timeframe"
    type "price",
    frequency: 1d // 24h, 10s, 1s
  }

  POST stockpricer.com/api/v1

  body {
    stock_ticker: [APPLE, AMZ, ALPH];
    rule: "timeframe"
    type: "volume"
    frequency: 1d // 24h, 10s, 1s
  }

  POST stockpricer.com/api/v1

  body {
    stock_ticker: [APPLE, AMZ, ALPH];
    rule: "target";
    type: "price";
    target: [100,200,300....];
  }

Responses possíveis:

  return body{
    200 // on header
  }

  em caso de erro: {
    status:400 (bad request)
    msg: "frequency too fast"
  }

- Usuário pode editar o tipo de alerta;

  PUT stockpricer.com/api/v1/:alert_id

  body {
    stock_ticker: [APPLE, AMZ, ALPH];
    rule: "target";
    type: "price";
    target: [100,200,300....];
  }

- Usuário pode ver e listar os seus alertas criados;
  GET stockpricer.com/api/v1/
  {
    [
        ticker,
        rule,
        type,
        target,
        frequency;
    ]
  }
```

## Diagrama de arquitetura

<div data-excalidraw-src="/price-alert-system-design.excalidraw"></div>

**Ler sobre o CAP Theorem (Brewer's Theorem) pra gente ter uma ideia do que se sacrifica e ganha com as decisões de arquitetura.**
