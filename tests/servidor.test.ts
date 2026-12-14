import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => servidor.close());

test("página é a casa de câmbio com quadro de giz editável", async () => {
  const resp = await fetch(base + "/");
  assert.equal(resp.status, 200);
  const html = await resp.text();
  assert.ok(html.includes("CASA DE CÂMBIO"));
  assert.ok(html.includes("quadro do dia"));
  assert.ok(html.includes('data-moeda="USD"'));
  assert.ok(html.includes("não são cotações reais"));
  assert.ok(!/https?:\/\/(?!127\.0\.0\.1)/.test(html), "sem recurso externo");
});

test("GET /api/converter converte e aceita taxas manuais", async () => {
  const r1 = await (await fetch(base + "/api/converter?valor=1&de=milha&para=km")).json();
  assert.equal(r1.resultado, 1.609344);
  assert.equal(r1.texto, "1 milha = 1,609344 km");
  const r2 = await (await fetch(
    base + "/api/converter?valor=100&de=USD&para=BRL&taxas=" +
    encodeURIComponent("USD=5,40"))).json();
  assert.equal(r2.resultado, 540);
  assert.match(r2.aviso, /taxas manuais/);
});

test("POST /api/converter com JSON e taxas do usuário", async () => {
  const resp = await fetch(base + "/api/converter", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ valor: 100, de: "F", para: "C" }),
  });
  assert.equal(resp.status, 200);
  const dados = await resp.json();
  assert.ok(Math.abs(dados.resultado - 37.77777777777778) < 1e-12);
});

test("400 para entrada ruim, 404 para rota, 405 para método", async () => {
  assert.equal((await fetch(base + "/api/converter?valor=1&de=km&para=kg")).status, 400);
  assert.equal((await fetch(base + "/api/converter?valor=abc&de=km&para=m")).status, 400);
  assert.equal((await fetch(base + "/api/unidades?categoria=xyz")).status, 400);
  assert.equal((await fetch(base + "/balcao-fechado")).status, 404);
  assert.equal((await fetch(base + "/api/saude", { method: "DELETE" })).status, 405);
  const jsonRuim = await fetch(base + "/api/converter", {
    method: "POST", headers: { "content-type": "application/json" }, body: "{ops",
  });
  assert.equal(jsonRuim.status, 400);
});

test("saúde e unidades declaram que não há rede nem cotação buscada", async () => {
  const saude = await (await fetch(base + "/api/saude")).json();
  assert.equal(saude.ok, true);
  assert.equal(saude.porta, 4740);
  assert.equal(saude.redeExterna, false);
  const moedas = await (await fetch(base + "/api/unidades?categoria=moeda")).json();
  assert.equal(moedas.unidades.length, 6);
  assert.equal(moedas.taxasExemplo.USD, 5.2);
  assert.match(moedas.aviso, /nenhuma cotação é buscada/);
});
