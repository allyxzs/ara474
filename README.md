# ARA 474 · Conversor Universal

![Demonstração do ARA 474 Conversor Universal: o quadro de giz da casa de câmbio sendo escrito conta a conta](assets/demo.gif)

![Logo do ARA 474 Conversor Universal](assets/logo.svg)

**Toda medida tem seu troco — escrito a giz, conferido à mão.**

O Conversor Universal é uma casa de câmbio antiga que mora na sua
máquina: toldo listrado, placa pendurada, quadro de cotações em giz e
balcão de madeira. No quadro, oito categorias de unidades com fatores
exatos — comprimento, massa, temperatura, dados, tempo, área, volume
e velocidade — e moedas com **taxas manuais editáveis**. Quem escreve
a cotação a giz é você: o programa **não busca cotação nenhuma na
rede**, não tem conta, não manda valor nenhum para a nuvem. As taxas
que vêm de exemplo são números redondos de quadro (USD 5,20, EUR
5,60…), declaradamente **não são cotações reais**.

Faz parte da família ARA 4xx, ferramentas de dev locais e privadas:
cada número é um agente especialista que roda na sua máquina, sem
mandar dado nenhum para fora.

![Print da casa de câmbio com as contas da demo no quadro de giz](assets/print.png)

![Gráfico: quanto vale 1 unidade de comprimento em metros, em escala logarítmica](assets/grafico.svg)

## O quadro da manhã (demo)

`bin/ara474 demo` escreve as mesmas 13 contas em qualquer máquina —
sem relógio, sem rede, sem sorteio. Valores reais da saída:

| Conta | Resultado |
| --- | --- |
| 1 milha | **1,609344 km** (1.609,344 m) |
| 100 °F | **37,77777778 °C** |
| 0 °C | **273,15 K** |
| 1 GiB | **1,073741824 GB** |
| 1 GB | **0,9313225746 GiB** |
| 72 km/h | **20 m/s** |
| 2,5 kg | **5,511556555 lb** |
| 1 acre | **4.046,856422 m²** |
| 1 galão americano | **3,785411784 L** |
| 1 semana | **10.080 min** |
| 100 US$ (taxa manual 5,20) | **520 R$** |
| 520 R$ (taxa manual EUR 5,60) | **92,85714286 €** |

Repare no par GiB/GB: o quadro mostra os dois lados do erro clássico.
GB é decimal (10⁹ bytes, o do fabricante do disco) e GiB é binário
(2³⁰ bytes, o que o sistema operacional conta) — 1 GiB é 7,37% maior
que 1 GB, e é por isso que o disco "encolhe" ao plugar.

## O que o quadro conhece

| Categoria | Base | Unidades |
| --- | --- | --- |
| Comprimento | m | mm, cm, m, km, polegada, pé, jarda, milha, milha náutica |
| Massa | kg | mg, g, kg, tonelada, onça, libra |
| Temperatura | °C | °C, °F, K (conversão afim, não só fator) |
| Dados | B | bit, B, kB/MB/GB/TB decimais, KiB/MiB/GiB/TiB binários |
| Tempo | s | ms, s, min, h, dia, semana, ano (365 dias, convenção declarada) |
| Área | m² | cm², m², hectare, km², acre, pé² |
| Volume | L | mL, L, m³, galão americano, xícara americana |
| Velocidade | m/s | m/s, km/h, mph, nó |
| Moeda (taxa manual) | BRL | BRL, USD, EUR, GBP, JPY, ARS |

Fatores exatos por definição onde a definição é exata: milha =
1.609,344 m, polegada = 2,54 cm, libra = 0,45359237 kg, galão
americano = 3,785411784 L, milha náutica = 1.852 m. Apelidos em
português e símbolos funcionam: `pés`, `galões`, `°F`, `km/h`, `nós`.
Detalhe de balcão: `libra` sozinha é massa; a moeda pede
`libra esterlina` ou `GBP`.

## Como rodar

Requer Node ≥ 22 (o TypeScript roda com o *type stripping* nativo —
sem build, sem `npm install`, zero dependências; só a stdlib).

```sh
chmod +x bin/ara474        # se o download perdeu o bit executável
./bin/ara474 demo
./bin/ara474 converter 1 milha km
# 1 milha = 1,609344 km
./bin/ara474 converter 100 F C
# 100 °F = 37,77777778 °C
./bin/ara474 converter 2,5 kg lb
# 2,5 kg = 5,511556555 lb
./bin/ara474 converter 100 USD BRL --taxas USD=5,40,EUR=5,90
# 100 US$ = 540 R$
# (taxa manual: 1 USD = R$ 5,4; 1 BRL = R$ 1 — nada foi buscado na rede)
./bin/ara474 listar dados
./bin/ara474 grafico > assets/grafico.svg
./bin/ara474 help
```

Ou pelo Makefile: `make test`, `make demo`, `make serve`,
`make grafico`, `make check` (testes + gráfico conferido byte a byte).

## A casa de câmbio (web) e a API

```sh
./bin/ara474 serve         # http://127.0.0.1:4740/ — só nesta máquina
```

A página é o objeto inteiro: toldo, placa, quadro de giz com moldura
de madeira, balcão com pilhas de moedas e cédulas — tudo CSS/SVG
desenhado à mão, fontes do sistema, nenhum recurso externo. Nela dá
para converter qualquer categoria e **apagar e reescrever as taxas a
giz**; as taxas valem só naquela página e somem ao fechar.

API JSON (200/400/404/405 honestos):

```sh
curl 'http://127.0.0.1:4740/api/converter?valor=1&de=milha&para=km'
# {"valor":1,"de":{...},"para":{...},"resultado":1.609344,
#  "categoria":"comprimento","texto":"1 milha = 1,609344 km"}

curl 'http://127.0.0.1:4740/api/converter?valor=100&de=USD&para=BRL&taxas=USD=5,40'
# ... "resultado":540, "taxas":{...},
# "aviso":"taxas manuais; nenhuma cotação foi buscada na rede"

curl -X POST http://127.0.0.1:4740/api/converter \
  -H 'content-type: application/json' \
  -d '{"valor":100,"de":"USD","para":"EUR","taxas":{"USD":5.4,"EUR":6}}'
# ... "resultado":90 ...

curl 'http://127.0.0.1:4740/api/unidades?categoria=moeda'
curl 'http://127.0.0.1:4740/api/saude'
```

Converter quilômetro em quilograma, unidade desconhecida ou taxa
zero/negativa responde **400** com a explicação em português; rota
desconhecida, **404**; método errado, **405**.

## Testes

```sh
node --test tests/*.test.ts   # ou: make test
```

21 testes reais em três arquivos: conversões conferidas contra os
fatores exatos (milha, 100 °F, −40 °C = −40 °F, GiB contra GB,
acre, galão, nó), moeda com taxa manual e com taxa do usuário,
`analisarTaxas` com vírgula decimal, ida-e-volta em todas as
categorias, demo e gráfico determinísticos, CLI de ponta a ponta e o
servidor com 200/400/404/405. O CI (`.github/workflows/ci.yml`,
ubuntu-24.04, Node 22) roda os testes, a demo e confere o
`assets/grafico.svg` byte a byte com `diff`.

Os assets visuais são gerados da saída real da demo:
`python3 tools/gerar_assets.py` (Pillow) desenha a casa de câmbio e
escreve as contas do `bin/ara474 demo` no quadro, gerando
`assets/demo.gif` e `assets/print.png` em 820×460.

## Estrutura

```
bin/ara474               lançador (sh → node src/main.ts)
src/conversor.ts         unidades, fatores exatos, taxas manuais, formatação pt-BR
src/demo.ts              as 13 contas determinísticas do quadro da manhã
src/grafico.ts           SVG logarítmico do comprimento (determinístico)
src/pagina.ts            a casa de câmbio: toldo, placa, quadro de giz, balcão
src/servidor.ts          HTTP só em 127.0.0.1:4740 + API JSON
src/main.ts              CLI: demo, converter, listar, serve, grafico, help
tests/                   conversor, servidor e CLI (node:test)
exemplo/taxas-manuais.txt  as taxas de exemplo, para editar
tools/gerar_assets.py    demo.gif e print.png a partir da demo real (Pillow)
assets/                  logo.svg, demo.gif, print.png, grafico.svg
```

## Limitações honestas

- **Moeda não é cotação.** As taxas de exemplo são redondas e
  fictícias; o programa nunca busca câmbio na rede, por desenho.
  Para converter de verdade, escreva a sua taxa — e confira a fonte
  dela você mesmo.
- **Ano = 365 dias** e **xícara/galão americanos**: convenções
  declaradas no quadro, não verdades universais. Galão imperial
  (4,54609 L) não está na lista.
- A exibição arredonda para 10 algarismos significativos em pt-BR
  (1 TiB aparece como 1.099.511.628.000 B); o cálculo interno usa o
  `double` completo e a API devolve o número sem arredondar.
- Sem unidades compostas arbitrárias (`kg/m³`, `kWh`…): o quadro
  conhece as 56 unidades listadas, e só elas.
- Temperatura abaixo do zero absoluto não é barrada: −500 °C converte
  para kelvin negativo, porque o quadro faz a conta que você pediu.
- A página guarda as taxas só na memória da aba; fechar apaga o giz.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
