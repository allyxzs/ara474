# Changelog

## 1.0.0 — 2026-12-14

- Conversor Universal: comprimento, massa, temperatura, dados, tempo,
  área, volume e velocidade com fatores exatos (milha, libra, galão
  americano; GB decimal e GiB binário lado a lado).
- Moedas (BRL, USD, EUR, GBP, JPY, ARS) só com taxas manuais editáveis
  — nenhuma cotação é buscada na rede, por desenho.
- Casa de câmbio antiga com quadro de cotações em giz em
  127.0.0.1:4740, CLI (`demo`, `converter`, `listar`, `serve`,
  `grafico`, `help`) e API JSON com 200/400/404/405.
- TypeScript no Node ≥ 22, só stdlib, zero dependências.
