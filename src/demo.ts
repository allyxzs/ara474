// demo.ts — o quadro de giz da manhã: conversões fixas, determinísticas
// em qualquer máquina (nenhum relógio, nenhuma rede, nenhuma cotação
// buscada). As taxas de moeda são as manuais de exemplo, redondas.

import { converter, TAXAS_EXEMPLO } from "./conversor.ts";
import type { Resultado } from "./conversor.ts";

export interface LinhaDemo {
  rotulo: string;
  resultado: Resultado;
}

export function linhasDemo(): LinhaDemo[] {
  const pares: Array<[string, number, string, string]> = [
    ["comprimento", 1, "milha", "km"],
    ["comprimento", 1, "milha", "m"],
    ["temperatura", 100, "F", "C"],
    ["temperatura", 0, "C", "K"],
    ["dados", 1, "GiB", "GB"],
    ["dados", 1, "GB", "GiB"],
    ["velocidade", 72, "km/h", "m/s"],
    ["massa", 2.5, "kg", "lb"],
    ["área", 1, "acre", "m2"],
    ["volume", 1, "galao", "L"],
    ["tempo", 1, "semana", "min"],
    ["moeda · taxa manual", 100, "USD", "BRL"],
    ["moeda · taxa manual", 520, "BRL", "EUR"],
  ];
  return pares.map(([rotulo, valor, de, para]) => ({
    rotulo, resultado: converter(valor, de, para),
  }));
}

export function textoDemo(): string {
  const linhas = linhasDemo();
  const saida: string[] = [
    "ARA 474 · Conversor Universal — quadro de giz da casa de câmbio",
    "Toda medida tem seu troco. Moedas só com taxa manual (sem rede).",
    "",
  ];
  for (const { rotulo, resultado } of linhas) {
    saida.push(`  ${rotulo.padEnd(22)} ${resultado.texto}`);
  }
  saida.push(
    "",
    `Taxas manuais de exemplo (BRL por unidade): ` +
      Object.entries(TAXAS_EXEMPLO)
        .filter(([c]) => c !== "BRL")
        .map(([c, v]) => `${c} ${String(v).replace(".", ",")}`).join(" · "),
    "São números redondos de quadro, não cotações reais — edite com",
    "--taxas USD=5,40,EUR=5,90, na página ou na API. Nada sai da máquina.",
  );
  return saida.join("\n") + "\n";
}
