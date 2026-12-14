// main.ts — CLI do ARA 474 Conversor Universal.
//
//   bin/ara474 demo                          quadro de giz da manhã
//   bin/ara474 converter 1 milha km          uma conta, na hora
//   bin/ara474 converter 100 USD BRL --taxas USD=5,40
//   bin/ara474 listar [categoria]            o que o quadro conhece
//   bin/ara474 serve [porta]                 casa de câmbio em 127.0.0.1:4740
//   bin/ara474 grafico [arquivo]             SVG determinístico
//   bin/ara474 help                          esta ajuda
//
// Tudo local: nenhuma medida sai da máquina e nenhuma cotação de
// moeda é buscada — taxa de câmbio aqui é escrita a giz pelo usuário.

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  CATEGORIAS, ErroConversao, analisarTaxas, converter, formatar, UNIDADES,
} from "./conversor.ts";
import type { Categoria } from "./conversor.ts";
import { textoDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 474 · Conversor Universal ${VERSAO}
Toda medida tem seu troco — escrito a giz, conferido à mão.

Conversor local de unidades (comprimento, massa, temperatura, dados,
tempo, área, volume, velocidade) e moedas com taxas MANUAIS editáveis.
Nenhuma cotação é buscada na rede; nada sai da sua máquina.

Uso:
  bin/ara474 demo                          quadro de giz da manhã (determinístico)
  bin/ara474 converter <valor> <de> <para> [--taxas USD=5,40,EUR=5,90]
                                           ex.: converter 1 milha km
                                                converter 100 F C
                                                converter 1 GiB GB
  bin/ara474 listar [categoria]            unidades conhecidas
  bin/ara474 serve [porta]                 casa de câmbio em 127.0.0.1:${PORTA_PADRAO}
  bin/ara474 grafico [arquivo]             SVG do quadro (stdout ou arquivo)
  bin/ara474 help                          esta ajuda
  bin/ara474 --version                     versão

Aceita apelidos em português e símbolos: milha, pé, libra, °F, km/h,
galão, semana… Valor com vírgula decimal também: converter 2,5 kg lb.
`;

function listar(categoriaTexto?: string): number {
  if (categoriaTexto && !(categoriaTexto in CATEGORIAS)) {
    console.error(`categoria desconhecida: "${categoriaTexto}"`);
    console.error(`categorias: ${Object.keys(CATEGORIAS).join(", ")}`);
    return 2;
  }
  for (const [id, cat] of Object.entries(CATEGORIAS)) {
    if (categoriaTexto && id !== categoriaTexto) continue;
    console.log(`\n${cat.rotulo} (base ${cat.base})`);
    for (const unidade of UNIDADES.filter((x) => x.categoria === (id as Categoria))) {
      const fator = id === "temperatura"
        ? "afim (°C/°F/K)"
        : `1 ${unidade.simbolo} = ${formatar(unidade.fator)} ${cat.base}` +
          (id === "moeda" ? "  ← taxa manual de exemplo" : "");
      console.log(`  ${unidade.id.padEnd(14)} ${unidade.nome.padEnd(26)} ${fator}`);
    }
  }
  console.log("\nMoedas: taxas manuais de exemplo, redondas — não são cotações reais.");
  return 0;
}

function comandoConverter(args: string[]): number {
  const posicionais: string[] = [];
  let taxas: Record<string, number> | null = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--taxas") {
      if (!args[i + 1]) throw new ErroConversao("--taxas pede algo como USD=5,40,EUR=5,90");
      taxas = analisarTaxas(args[++i]);
    } else if (args[i].startsWith("--taxas=")) {
      taxas = analisarTaxas(args[i].slice("--taxas=".length));
    } else {
      posicionais.push(args[i]);
    }
  }
  if (posicionais.length !== 3) {
    console.error("uso: bin/ara474 converter <valor> <de> <para> [--taxas USD=5,40]");
    return 2;
  }
  const valor = Number(posicionais[0].replace(",", "."));
  const r = converter(valor, posicionais[1], posicionais[2], taxas);
  console.log(r.texto);
  if (r.taxas) {
    console.log(
      `(taxa manual: 1 ${r.de.id} = R$ ${formatar(r.taxas[r.de.id])}; ` +
      `1 ${r.para.id} = R$ ${formatar(r.taxas[r.para.id])} — nada foi buscado na rede)`);
  }
  return 0;
}

export function main(argv: string[]): number {
  const [comando, ...resto] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
        console.log(`ara474-conversor-universal ${VERSAO}`);
        return 0;
      case "demo":
        process.stdout.write(textoDemo());
        return 0;
      case "converter":
        return comandoConverter(resto);
      case "listar":
        return listar(resto[0]);
      case "grafico": {
        const svg = gerarGrafico();
        if (resto[0]) {
          writeFileSync(resto[0], svg);
          console.log(`gráfico escrito em ${resto[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const porta = resto[0] ? Number(resto[0]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          console.error(`porta inválida: "${resto[0]}"`);
          return 2;
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: "${comando}"\n`);
        console.error(AJUDA);
        return 2;
    }
  } catch (erro) {
    if (erro instanceof ErroConversao) {
      console.error(`erro: ${erro.message}`);
      return 2;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
