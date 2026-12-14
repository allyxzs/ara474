import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara474");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { encoding: "utf-8", cwd: raiz });
}
function rodarFalha(...args: string[]): { status: number; saida: string } {
  try {
    rodar(...args);
    assert.fail("devia ter falhado");
  } catch (erro) {
    const e = erro as { status: number; stdout: Buffer; stderr: Buffer };
    return { status: e.status, saida: String(e.stdout) + String(e.stderr) };
  }
}

test("demo pela CLI é determinística e traz as âncoras", () => {
  const a = rodar("demo");
  assert.equal(a, rodar("demo"));
  assert.ok(a.includes("1 milha = 1,609344 km"));
  assert.ok(a.includes("100 US$ = 520 R$"));
});

test("converter pela CLI: vírgula decimal, apelido e --taxas", () => {
  assert.ok(rodar("converter", "2,5", "kg", "lb").includes("2,5 kg = 5,511556555 lb"));
  assert.ok(rodar("converter", "100", "USD", "BRL", "--taxas", "USD=5,40")
    .includes("100 US$ = 540 R$"));
  assert.ok(rodar("converter", "1", "GiB", "GB").includes("1,073741824"));
});

test("listar, help, versão e gráfico", () => {
  assert.ok(rodar("listar", "dados").includes("GiB"));
  assert.ok(rodar("help").includes("taxas MANUAIS"));
  assert.ok(rodar("--version").includes("1.0.0"));
  const svg = rodar("grafico");
  assert.ok(svg.includes("1 milha = 1.609,344 m"));
});

test("erros de uso saem com código 2 e explicação", () => {
  assert.equal(rodarFalha("converter", "1", "km").status, 2);
  assert.equal(rodarFalha("converter", "1", "km", "kg").status, 2);
  assert.equal(rodarFalha("listar", "xyz").status, 2);
  assert.equal(rodarFalha("voar").status, 2);
});
