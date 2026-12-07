---
title: Como anotar neste caderno
slug: como-anotar
domain: caderno
type: article
date: 2026-12-01
status: published
summary: Domínio, tipo, pastas e a ordem das seis seções. É o método, não uma nota de estudo.
---

## Contexto e problema

Os repositórios públicos guardam o programa ou a página pronta. O que eu preciso reler depois — qual era o problema, o que eu não podia ignorar, o que escolhi — se perde se ficar só na cabeça. Esta nota existe para esse retorno ter um lugar.

## Objetivo e restrições

Toda nota publicada declara um domínio e um tipo. Os domínios são `java`, `interfaces`, `dados` e `caderno`. Os tipos são `article`, `decision`, `experiment` e `runbook`. Esta aqui é `caderno` / `article`. Não publico estudo de um assunto que eu ainda não escrevi.

## Arquitetura e decisões

O texto-fonte mora em `conteudo/`, nas pastas `posts/`, `projects/` e `documents/`. O site estático é o que sai em `docs/`. Uma nota só entra no site quando está publicada e quando as seis seções aparecem nesta ordem, sem pular e sem trocar.

## Implementação e evidências

A ordem é: Contexto e problema, Objetivo e restrições, Arquitetura e decisões, Implementação e evidências, Operação e riscos, Resultado e próximos passos. Hoje o acervo tem esta nota e cinco cartões, um para cada repositório público. `documents/` não tem arquivo.

## Operação e riscos

O risco é tratar o formato como se fosse conteúdo: inventar uma nota de Java, de interface ou de dados que eu não escrevi. Outro risco é copiar a apresentação de outro caderno junto com a biografia de outra pessoa. Repositório sem código publicado não ganha cartão.

## Resultado e próximos passos

O caderno abre com esta nota, os cinco projetos e a seção de documentos vazia. A próxima nota só entra com um texto meu, num domínio real, com as mesmas seis seções.
