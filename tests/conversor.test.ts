import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisarTaxas, buscarUnidade, converter, ErroConversao, formatar,
  mesclarTaxas, TAXAS_EXEMPLO, UNIDADES,
} from "../src/conversor.ts";
import { linhasDemo, textoDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

const perto = (a: number, b: number, tol = 1e-9) =>
  assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);

test("comprimento: 1 milha é exatamente 1609,344 m", () => {
  perto(converter(1, "milha", "m").resultado, 1609.344);
  perto(converter(1, "milha", "km").resultado, 1.609344);
  perto(converter(1, "pol", "cm").resultado, 2.54);
  perto(converter(1, "pe", "pol").resultado, 12);
  perto(converter(1, "jarda", "pe").resultado, 3);
  perto(converter(1, "milha-nautica", "m").resultado, 1852);
});

test("temperatura afim: 100 °F, fervura, zero absoluto e o cruzamento -40", () => {
  perto(converter(100, "F", "C").resultado, 37.77777777777778);
  perto(converter(212, "°F", "°C").resultado, 100);
  perto(converter(0, "C", "K").resultado, 273.15);
  perto(converter(-40, "C", "F").resultado, -40);
  perto(converter(32, "fahrenheit", "celsius").resultado, 0);
});

test("dados: GiB não é GB (2³⁰ contra 10⁹)", () => {
  perto(converter(1, "GiB", "GB").resultado, 1.073741824);
  perto(converter(1, "GB", "GiB").resultado, 0.9313225746154785);
  perto(converter(1, "KiB", "B").resultado, 1024);
  perto(converter(1, "kB", "B").resultado, 1000);
  perto(converter(8, "bit", "B").resultado, 1);
  assert.ok(converter(1, "GiB", "B").resultado > converter(1, "GB", "B").resultado);
});

test("massa, área, volume, tempo e velocidade com fatores exatos", () => {
  perto(converter(1, "lb", "kg").resultado, 0.45359237);
  perto(converter(16, "oz", "lb").resultado, 1);
  perto(converter(2.5, "kg", "lb").resultado, 5.511556554621939);
  perto(converter(1, "acre", "m2").resultado, 4046.8564224);
  perto(converter(1, "ha", "m2").resultado, 10000);
  perto(converter(1, "galao", "L").resultado, 3.785411784);
  perto(converter(1, "m3", "L").resultado, 1000);
  perto(converter(1, "semana", "min").resultado, 10080);
  perto(converter(1, "ano", "dia").resultado, 365); // convenção declarada
  perto(converter(72, "km/h", "m/s").resultado, 20);
  perto(converter(1, "mph", "km/h").resultado, 1.609344);
  perto(converter(1, "no", "km/h").resultado, 1.852);
});

test("moeda só com taxa manual: exemplo redondo e taxa do usuário", () => {
  perto(converter(100, "USD", "BRL").resultado, 520); // 5,20 de exemplo
  perto(converter(520, "BRL", "EUR").resultado, 92.85714285714286);
  perto(converter(100, "USD", "BRL", { USD: 5.4 }).resultado, 540);
  perto(converter(100, "USD", "EUR", { USD: 5.4, EUR: 6 }).resultado, 90);
  // BRL é a base e não se edita, mesmo pedindo:
  assert.equal(mesclarTaxas({ BRL: 99 }).BRL, 1);
  assert.equal(TAXAS_EXEMPLO.USD, 5.2);
});

test("analisarTaxas aceita vírgula decimal e os dois separadores", () => {
  assert.deepEqual(analisarTaxas("USD=5,40,EUR=5,90"), { USD: 5.4, EUR: 5.9 });
  assert.deepEqual(analisarTaxas("USD:5.2; EUR:5.6"), { USD: 5.2, EUR: 5.6 });
  assert.throws(() => analisarTaxas("USD 5,40"), ErroConversao);
  assert.throws(() => analisarTaxas(""), ErroConversao);
});

test("erros honestos: categoria cruzada, desconhecida, taxa ruim", () => {
  assert.throws(() => converter(1, "km", "kg"), /não dá para converter/);
  assert.throws(() => converter(1, "parsec", "km"), /unidade desconhecida/);
  assert.throws(() => converter(Number.NaN, "km", "m"), /número finito/);
  assert.throws(() => converter(1, "USD", "BRL", { USD: 0 }), /positivo/);
  assert.throws(() => converter(1, "USD", "BRL", { XXX: 2 }), /moeda desconhecida/);
});

test("apelidos em português e símbolos resolvem", () => {
  assert.equal(buscarUnidade("Pés")?.id, "pe");
  assert.equal(buscarUnidade("°F")?.id, "F");
  assert.equal(buscarUnidade("galões")?.id, "galao");
  assert.equal(buscarUnidade("libra")?.id, "lb"); // massa, não a esterlina
  assert.equal(buscarUnidade("libra esterlina")?.id, "GBP");
  assert.equal(buscarUnidade("nós")?.id, "no");
  assert.equal(buscarUnidade("xyz"), null);
});

test("formatar em pt-BR: milhar com ponto, decimal com vírgula", () => {
  assert.equal(formatar(1609.344), "1.609,344");
  assert.equal(formatar(1.609344), "1,609344");
  assert.equal(formatar(10080), "10.080");
  assert.equal(formatar(0), "0");
  assert.equal(formatar(-40), "-40");
  assert.equal(formatar(37.7777777777), "37,77777778");
});

test("ida e volta devolve o valor em todas as categorias lineares", () => {
  for (const categoria of ["comprimento", "massa", "dados", "tempo",
                           "area", "volume", "velocidade", "moeda"] as const) {
    const lista = UNIDADES.filter((x) => x.categoria === categoria);
    const ida = converter(3.7, lista[0].id, lista[lista.length - 1].id);
    const volta = converter(ida.resultado, lista[lista.length - 1].id, lista[0].id);
    perto(volta.resultado, 3.7, 1e-9);
  }
});

test("demo determinística com os valores-âncora", () => {
  const a = textoDemo();
  assert.equal(a, textoDemo());
  for (const ancora of [
    "1 milha = 1,609344 km", "100 °F = 37,77777778 °C",
    "1 GiB = 1,073741824 GB", "1 GB = 0,9313225746 GiB",
    "72 km/h = 20 m/s", "100 US$ = 520 R$", "520 R$ = 92,85714286 €",
  ]) assert.ok(a.includes(ancora), `faltou ${ancora}`);
  assert.equal(linhasDemo().length, 13);
});

test("gráfico determinístico e com os fatores certos", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.includes("1 milha = 1.609,344 m"));
  assert.ok(svg.includes("1 mm = 0,001 m"));
  assert.ok(svg.startsWith("<svg"));
});
