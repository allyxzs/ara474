// conversor.ts — núcleo do ARA 474 Conversor Universal.
//
// Oito categorias físicas com fatores exatos (definições do SI e das
// unidades imperiais) e moedas com taxas MANUAIS: quem escreve no
// quadro de giz é você. Nenhuma cotação é buscada na rede — não há
// rede neste programa. Temperatura é afim (°C/°F/K), o resto é linear
// sobre uma unidade-base por categoria.

export type Categoria =
  | "comprimento" | "massa" | "temperatura" | "dados"
  | "tempo" | "area" | "volume" | "velocidade" | "moeda";

export interface Unidade {
  id: string;          // código canônico: "km", "lb", "GiB", "USD"…
  nome: string;        // "quilômetro"
  simbolo: string;     // "km"
  categoria: Categoria;
  /** Quanto vale 1 desta unidade na base da categoria (moeda: em BRL). */
  fator: number;
  apelidos: string[];
}

export const CATEGORIAS: Record<Categoria, { rotulo: string; base: string }> = {
  comprimento: { rotulo: "Comprimento", base: "m" },
  massa: { rotulo: "Massa", base: "kg" },
  temperatura: { rotulo: "Temperatura", base: "°C" },
  dados: { rotulo: "Dados", base: "B" },
  tempo: { rotulo: "Tempo", base: "s" },
  area: { rotulo: "Área", base: "m²" },
  volume: { rotulo: "Volume", base: "L" },
  velocidade: { rotulo: "Velocidade", base: "m/s" },
  moeda: { rotulo: "Moeda (taxa manual)", base: "BRL" },
};

function u(id: string, nome: string, simbolo: string, categoria: Categoria,
           fator: number, apelidos: string[] = []): Unidade {
  return { id, nome, simbolo, categoria, fator, apelidos };
}

export const UNIDADES: Unidade[] = [
  // Comprimento — base: metro. Milha/pé/polegada são exatos por definição.
  u("mm", "milímetro", "mm", "comprimento", 0.001, ["milimetro", "milimetros"]),
  u("cm", "centímetro", "cm", "comprimento", 0.01, ["centimetro", "centimetros"]),
  u("m", "metro", "m", "comprimento", 1, ["metro", "metros"]),
  u("km", "quilômetro", "km", "comprimento", 1000, ["quilometro", "quilometros", "quilômetros"]),
  u("pol", "polegada", "pol", "comprimento", 0.0254, ["polegada", "polegadas", "in", "inch", '"']),
  u("pe", "pé", "pé", "comprimento", 0.3048, ["pe", "pes", "pés", "ft", "foot", "feet"]),
  u("jarda", "jarda", "jarda", "comprimento", 0.9144, ["jardas", "yd", "yard"]),
  u("milha", "milha", "milha", "comprimento", 1609.344, ["milhas", "mi", "mile", "miles"]),
  u("milha-nautica", "milha náutica", "mn", "comprimento", 1852, ["milha nautica", "nmi"]),
  // Massa — base: quilograma. Libra e onça exatas (1959).
  u("mg", "miligrama", "mg", "massa", 0.000001, ["miligramas"]),
  u("g", "grama", "g", "massa", 0.001, ["grama", "gramas"]),
  u("kg", "quilograma", "kg", "massa", 1, ["quilo", "quilos", "quilograma", "quilogramas"]),
  u("t", "tonelada", "t", "massa", 1000, ["tonelada", "toneladas"]),
  u("oz", "onça", "oz", "massa", 0.028349523125, ["onca", "onças", "ounce"]),
  u("lb", "libra", "lb", "massa", 0.45359237, ["libra", "libras", "pound", "pounds"]),
  // Temperatura — afim, tratada à parte; fator é só marcador.
  u("C", "grau Celsius", "°C", "temperatura", 1, ["celsius", "°c", "graus celsius"]),
  u("F", "grau Fahrenheit", "°F", "temperatura", 1, ["fahrenheit", "°f", "graus fahrenheit"]),
  u("K", "kelvin", "K", "temperatura", 1, ["kelvin", "kelvins"]),
  // Dados — base: byte. Decimal (GB=10⁹) e binário (GiB=2³⁰) lado a lado,
  // porque confundir os dois é o erro clássico que este quadro evita.
  u("bit", "bit", "bit", "dados", 0.125, ["bits"]),
  u("B", "byte", "B", "dados", 1, ["byte", "bytes"]),
  u("kB", "quilobyte decimal", "kB", "dados", 1e3, ["kb"]),
  u("MB", "megabyte decimal", "MB", "dados", 1e6, ["mb"]),
  u("GB", "gigabyte decimal", "GB", "dados", 1e9, ["gb"]),
  u("TB", "terabyte decimal", "TB", "dados", 1e12, ["tb"]),
  u("KiB", "kibibyte", "KiB", "dados", 1024, ["kib"]),
  u("MiB", "mebibyte", "MiB", "dados", 1024 ** 2, ["mib"]),
  u("GiB", "gibibyte", "GiB", "dados", 1024 ** 3, ["gib"]),
  u("TiB", "tebibyte", "TiB", "dados", 1024 ** 4, ["tib"]),
  // Tempo — base: segundo. "Ano" aqui é convenção declarada: 365 dias.
  u("ms", "milissegundo", "ms", "tempo", 0.001, ["milissegundos"]),
  u("s", "segundo", "s", "tempo", 1, ["segundo", "segundos", "seg"]),
  u("min", "minuto", "min", "tempo", 60, ["minuto", "minutos"]),
  u("h", "hora", "h", "tempo", 3600, ["hora", "horas", "hr"]),
  u("dia", "dia", "dia", "tempo", 86400, ["dias"]),
  u("semana", "semana", "semana", "tempo", 604800, ["semanas"]),
  u("ano", "ano (365 dias)", "ano", "tempo", 31536000, ["anos"]),
  // Área — base: metro quadrado.
  u("cm2", "centímetro quadrado", "cm²", "area", 0.0001, ["cm²", "centimetro quadrado"]),
  u("m2", "metro quadrado", "m²", "area", 1, ["m²", "metro quadrado", "metros quadrados"]),
  u("ha", "hectare", "ha", "area", 10000, ["hectare", "hectares"]),
  u("km2", "quilômetro quadrado", "km²", "area", 1e6, ["km²", "quilometro quadrado"]),
  u("acre", "acre", "acre", "area", 4046.8564224, ["acres"]),
  u("pe2", "pé quadrado", "pé²", "area", 0.09290304, ["pe quadrado", "ft2", "sqft"]),
  // Volume — base: litro. Galão é o americano (3,785411784 L exatos).
  u("mL", "mililitro", "mL", "volume", 0.001, ["ml", "mililitros"]),
  u("L", "litro", "L", "volume", 1, ["l", "litro", "litros"]),
  u("m3", "metro cúbico", "m³", "volume", 1000, ["m³", "metro cubico"]),
  u("galao", "galão americano", "gal", "volume", 3.785411784, ["galão", "galoes", "galões", "gal", "gallon"]),
  u("xicara", "xícara americana", "xícara", "volume", 0.2365882365, ["xicara", "xícaras", "cup"]),
  // Velocidade — base: metro por segundo.
  u("m/s", "metro por segundo", "m/s", "velocidade", 1, ["mps"]),
  u("km/h", "quilômetro por hora", "km/h", "velocidade", 1 / 3.6, ["kmh", "kph"]),
  u("mph", "milha por hora", "mph", "velocidade", 0.44704, ["milha por hora"]),
  u("no", "nó", "nó", "velocidade", 1852 / 3600, ["nó", "nos", "nós", "knot", "knots", "kn"]),
  // Moedas — fator = quantos BRL vale 1 unidade, na taxa MANUAL de
  // exemplo abaixo. São números redondos de quadro de giz, NÃO cotações
  // reais: edite com --taxas, na página ou na API.
  u("BRL", "real", "R$", "moeda", 1, ["real", "reais", "r$"]),
  u("USD", "dólar americano", "US$", "moeda", 5.2, ["dolar", "dólar", "dolares", "us$"]),
  u("EUR", "euro", "€", "moeda", 5.6, ["euro", "euros", "€"]),
  u("GBP", "libra esterlina", "£", "moeda", 6.6, ["libra esterlina", "£"]),
  u("JPY", "iene", "¥", "moeda", 0.035, ["iene", "ienes", "¥"]),
  u("ARS", "peso argentino", "ARS", "moeda", 0.005, ["peso argentino"]),
];

/** Taxas manuais de exemplo (BRL por unidade) — redondas de propósito. */
export const TAXAS_EXEMPLO: Record<string, number> = Object.fromEntries(
  UNIDADES.filter((x) => x.categoria === "moeda").map((x) => [x.id, x.fator]),
);

function normalizar(texto: string): string {
  return texto.trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

const INDICE = new Map<string, Unidade>();
for (const unidade of UNIDADES) {
  INDICE.set(normalizar(unidade.id), unidade);
  INDICE.set(normalizar(unidade.simbolo), unidade);
  INDICE.set(normalizar(unidade.nome), unidade);
  for (const apelido of unidade.apelidos) INDICE.set(normalizar(apelido), unidade);
}
// "libra" sozinha é massa; a moeda pede "libra esterlina" ou GBP.
INDICE.set("libra", UNIDADES.find((x) => x.id === "lb")!);

export function buscarUnidade(texto: string): Unidade | null {
  if (typeof texto !== "string" || !texto.trim()) return null;
  return INDICE.get(normalizar(texto)) ?? null;
}

export function unidadesDaCategoria(categoria: Categoria): Unidade[] {
  return UNIDADES.filter((x) => x.categoria === categoria);
}

export interface Resultado {
  valor: number;
  de: Unidade;
  para: Unidade;
  resultado: number;
  categoria: Categoria;
  /** Taxa manual usada (só moeda): BRL por unidade de cada lado. */
  taxas?: Record<string, number>;
  texto: string;
}

export class ErroConversao extends Error {}

/** Valida e mescla taxas manuais sobre as de exemplo. BRL é sempre 1. */
export function mesclarTaxas(
  taxas?: Record<string, unknown> | null,
): Record<string, number> {
  const saida = { ...TAXAS_EXEMPLO };
  if (!taxas) return saida;
  for (const [codigoBruto, valorBruto] of Object.entries(taxas)) {
    const unidade = buscarUnidade(codigoBruto);
    if (!unidade || unidade.categoria !== "moeda") {
      throw new ErroConversao(`taxa para moeda desconhecida: "${codigoBruto}"`);
    }
    const valor = typeof valorBruto === "string"
      ? Number(valorBruto.replace(",", ".")) : Number(valorBruto);
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new ErroConversao(
        `taxa de ${unidade.id} precisa ser número positivo (veio "${String(valorBruto)}")`);
    }
    saida[unidade.id] = valor;
  }
  saida.BRL = 1; // a base do quadro não se edita
  return saida;
}

/** "USD=5,40,EUR:5.90" → { USD: 5.4, EUR: 5.9 } (aceita = ou : e vírgula decimal). */
export function analisarTaxas(texto: string): Record<string, number> {
  const taxas: Record<string, number> = {};
  for (const parte of texto.split(/[;]/)) {
    const limpa = parte.trim();
    if (!limpa) continue;
    // Separador entre pares é ";" ou "," seguida de código; a vírgula
    // decimal fica dentro do número (5,40). Quebramos com regex global.
    for (const m of limpa.matchAll(/([A-Za-z$€£¥]+)\s*[=:]\s*([0-9]+(?:[.,][0-9]+)?)/g)) {
      taxas[m[1].toUpperCase()] = Number(m[2].replace(",", "."));
    }
    if (!/[=:]/.test(limpa)) {
      throw new ErroConversao(`taxa malformada: "${limpa}" (use USD=5,40)`);
    }
  }
  if (Object.keys(taxas).length === 0) {
    throw new ErroConversao(`nenhuma taxa reconhecida em "${texto}" (use USD=5,40,EUR=5,90)`);
  }
  return taxas;
}

function paraCelsius(valor: number, de: string): number {
  if (de === "C") return valor;
  if (de === "F") return (valor - 32) * 5 / 9;
  return valor - 273.15; // K
}
function deCelsius(celsius: number, para: string): number {
  if (para === "C") return celsius;
  if (para === "F") return celsius * 9 / 5 + 32;
  return celsius + 273.15; // K
}

export function converter(
  valor: number,
  deTexto: string,
  paraTexto: string,
  taxasBrutas?: Record<string, unknown> | null,
): Resultado {
  if (typeof valor !== "number" || !Number.isFinite(valor)) {
    throw new ErroConversao(`valor precisa ser um número finito (veio "${String(valor)}")`);
  }
  const de = buscarUnidade(deTexto);
  if (!de) throw new ErroConversao(`unidade desconhecida: "${deTexto}" (veja "listar")`);
  const para = buscarUnidade(paraTexto);
  if (!para) throw new ErroConversao(`unidade desconhecida: "${paraTexto}" (veja "listar")`);
  if (de.categoria !== para.categoria) {
    throw new ErroConversao(
      `não dá para converter ${CATEGORIAS[de.categoria].rotulo.toLowerCase()} ` +
      `(${de.simbolo}) em ${CATEGORIAS[para.categoria].rotulo.toLowerCase()} (${para.simbolo})`);
  }
  let resultado: number;
  let taxas: Record<string, number> | undefined;
  if (de.categoria === "temperatura") {
    resultado = deCelsius(paraCelsius(valor, de.id), para.id);
  } else if (de.categoria === "moeda") {
    taxas = mesclarTaxas(taxasBrutas);
    resultado = valor * taxas[de.id] / taxas[para.id];
  } else {
    resultado = valor * de.fator / para.fator;
  }
  if (!Number.isFinite(resultado)) {
    throw new ErroConversao("resultado fora da faixa representável");
  }
  const r: Resultado = {
    valor, de, para, resultado, categoria: de.categoria,
    ...(taxas ? { taxas } : {}),
    texto: "",
  };
  r.texto = `${formatar(valor)} ${de.simbolo} = ${formatar(resultado)} ${para.simbolo}`;
  return r;
}

/**
 * Número em pt-BR para o quadro: vírgula decimal, ponto de milhar,
 * até 10 casas significativas sem zeros à toa. Ex.: 1609,344 · 37,77777778
 */
export function formatar(valor: number): string {
  if (!Number.isFinite(valor)) return String(valor);
  if (valor === 0) return "0";
  const absoluto = Math.abs(valor);
  let texto: string;
  if (absoluto >= 1e15 || absoluto < 1e-9) {
    texto = valor.toExponential(6).replace(/\.?0+e/, "e");
  } else {
    // 10 algarismos significativos, depois apara zeros.
    texto = String(Number(valor.toPrecision(10)));
    if (texto.includes("e")) texto = valor.toFixed(10).replace(/\.?0+$/, "");
  }
  const [inteiro, fracao] = texto.split(".");
  const sinal = inteiro.startsWith("-") ? "-" : "";
  const digitos = sinal ? inteiro.slice(1) : inteiro;
  const agrupado = digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return sinal + agrupado + (fracao ? "," + fracao : "");
}
