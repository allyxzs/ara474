// servidor.ts — a casa de câmbio aberta só para a própria rua:
// escuta exclusivamente em 127.0.0.1:4740, stdlib do Node, sem rede
// externa. API JSON com 200/400/404/405 honestos.

import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import {
  CATEGORIAS, ErroConversao, analisarTaxas, converter, mesclarTaxas, UNIDADES,
} from "./conversor.ts";
import type { Categoria } from "./conversor.ts";
import { pagina } from "./pagina.ts";

export const PORTA_PADRAO = 4740;
const LIMITE_CORPO = 64 * 1024;

function json(res: ServerResponse, status: number, corpo: unknown): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(texto),
    "cache-control": "no-store",
  });
  res.end(texto);
}

function resumoUnidade(x: (typeof UNIDADES)[number]) {
  return { id: x.id, nome: x.nome, simbolo: x.simbolo, categoria: x.categoria };
}

function responderConversao(
  res: ServerResponse,
  valor: unknown,
  de: unknown,
  para: unknown,
  taxas: Record<string, unknown> | null,
): void {
  try {
    const numero = typeof valor === "string"
      ? Number(valor.replace(",", ".")) : Number(valor);
    if (typeof de !== "string" || typeof para !== "string" || !de || !para) {
      throw new ErroConversao('informe "de" e "para" (ex.: de=milha&para=km)');
    }
    const r = converter(numero, de, para, taxas);
    json(res, 200, {
      valor: r.valor, de: resumoUnidade(r.de), para: resumoUnidade(r.para),
      resultado: r.resultado, categoria: r.categoria, texto: r.texto,
      ...(r.taxas ? { taxas: r.taxas, aviso: "taxas manuais; nenhuma cotação foi buscada na rede" } : {}),
    });
  } catch (erro) {
    if (erro instanceof ErroConversao) json(res, 400, { erro: erro.message });
    else json(res, 500, { erro: "erro interno do balcão" });
  }
}

async function lerCorpo(req: IncomingMessage): Promise<string> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > LIMITE_CORPO) throw new ErroConversao("corpo grande demais (limite 64 KiB)");
    partes.push(parte as Buffer);
  }
  return Buffer.concat(partes).toString("utf-8");
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const caminho = url.pathname;
      const metodo = req.method ?? "GET";

      if (caminho === "/") {
        if (metodo !== "GET") return json(res, 405, { erro: "método não permitido aqui" });
        const html = pagina();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }

      if (caminho === "/api/saude") {
        if (metodo !== "GET") return json(res, 405, { erro: "use GET em /api/saude" });
        return json(res, 200, {
          ok: true, servico: "ara474-conversor-universal",
          porta: PORTA_PADRAO, redeExterna: false,
          categorias: Object.keys(CATEGORIAS),
        });
      }

      if (caminho === "/api/unidades") {
        if (metodo !== "GET") return json(res, 405, { erro: "use GET em /api/unidades" });
        const categoria = url.searchParams.get("categoria");
        if (categoria && !(categoria in CATEGORIAS)) {
          return json(res, 400, {
            erro: `categoria desconhecida: "${categoria}"`,
            categorias: Object.keys(CATEGORIAS),
          });
        }
        const lista = UNIDADES
          .filter((x) => !categoria || x.categoria === (categoria as Categoria))
          .map(resumoUnidade);
        return json(res, 200, {
          unidades: lista,
          ...(categoria === "moeda" || !categoria
            ? { taxasExemplo: mesclarTaxas(null),
                aviso: "taxas manuais de exemplo; nenhuma cotação é buscada na rede" }
            : {}),
        });
      }

      if (caminho === "/api/converter") {
        if (metodo === "GET") {
          const taxasTexto = url.searchParams.get("taxas");
          let taxas: Record<string, unknown> | null = null;
          if (taxasTexto) {
            try { taxas = analisarTaxas(taxasTexto); }
            catch (erro) {
              return json(res, 400, { erro: (erro as Error).message });
            }
          }
          return responderConversao(res,
            url.searchParams.get("valor") ?? "",
            url.searchParams.get("de"), url.searchParams.get("para"), taxas);
        }
        if (metodo === "POST") {
          let corpo: Record<string, unknown>;
          try {
            corpo = JSON.parse(await lerCorpo(req)) as Record<string, unknown>;
          } catch (erro) {
            const msg = erro instanceof ErroConversao
              ? erro.message : "JSON inválido no corpo";
            return json(res, 400, { erro: msg });
          }
          const taxas = (corpo.taxas && typeof corpo.taxas === "object")
            ? corpo.taxas as Record<string, unknown> : null;
          return responderConversao(res, corpo.valor, corpo.de, corpo.para, taxas);
        }
        return json(res, 405, { erro: "use GET ou POST em /api/converter" });
      }

      return json(res, 404, {
        erro: `balcão não encontrado: ${caminho}`,
        rotas: ["/", "/api/saude", "/api/unidades", "/api/converter"],
      });
    } catch {
      return json(res, 500, { erro: "erro interno do balcão" });
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 474 · Conversor Universal — casa de câmbio aberta em http://127.0.0.1:${porta}/`);
    console.log("Só nesta máquina. Moedas com taxa manual; nenhuma cotação é buscada.");
  });
  return servidor;
}
