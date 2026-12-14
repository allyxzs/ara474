// pagina.ts — a casa de câmbio antiga: toldo listrado, placa pendurada,
// quadro de cotações em giz com moldura de madeira, balcão no rodapé e
// moedas desenhadas à mão em SVG. CSS e JS embutidos, fontes do sistema,
// zero rede externa. O quadro de taxas é editável a giz: quem manda na
// cotação é você, porque o programa não busca cotação nenhuma.

import { CATEGORIAS, TAXAS_EXEMPLO, UNIDADES } from "./conversor.ts";
import { linhasDemo } from "./demo.ts";

function esc(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

export function pagina(): string {
  const dados = UNIDADES.map((x) => ({
    id: x.id, nome: x.nome, simbolo: x.simbolo, categoria: x.categoria,
  }));
  const categorias = Object.entries(CATEGORIAS)
    .map(([id, c]) => `<option value="${id}">${esc(c.rotulo)}</option>`).join("");
  const demo = linhasDemo().map(({ rotulo, resultado }) =>
    `<tr><td>${esc(rotulo)}</td><td class="conta">${esc(resultado.texto)}</td></tr>`,
  ).join("\n");
  const taxas = Object.entries(TAXAS_EXEMPLO)
    .filter(([c]) => c !== "BRL")
    .map(([codigo, valor]) => `
          <tr>
            <td class="moeda">${codigo}</td>
            <td>1 ${codigo} = R$</td>
            <td><input class="taxa" data-moeda="${codigo}" inputmode="decimal"
                 value="${String(valor).replace(".", ",")}" aria-label="Taxa manual de ${codigo} em reais"></td>
          </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 474 · Conversor Universal — casa de câmbio</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #2b2118; color: #f4ecd8;
         font-family: Georgia, "Times New Roman", serif; }
  /* Toldo listrado da fachada */
  .toldo { height: 54px;
    background: repeating-linear-gradient(90deg,
      #7a2e2a 0 46px, #e9dcc0 46px 92px);
    border-bottom: 6px solid #5d211d;
    box-shadow: 0 10px 18px rgba(0,0,0,.45); }
  .toldo::after { content: ""; display: block; height: 14px; margin-top: 40px;
    background: radial-gradient(circle at 23px -4px, transparent 20px, #5d211d 21px);
    background-size: 46px 14px; opacity: .55; }
  main { max-width: 920px; margin: 0 auto; padding: 8px 18px 0; }
  .placa { text-align: center; margin: 26px auto 4px; max-width: 620px;
    background: #3d2c1c; border: 3px solid #8a6b45; border-radius: 6px;
    padding: 14px 18px 12px; position: relative;
    box-shadow: 0 8px 20px rgba(0,0,0,.5); }
  .placa::before, .placa::after { content: ""; position: absolute; top: -34px;
    width: 3px; height: 34px; background: #17100a; }
  .placa::before { left: 70px; transform: rotate(7deg); }
  .placa::after { right: 70px; transform: rotate(-7deg); }
  .placa .casa { letter-spacing: .34em; font-size: 12px; color: #e8c96a; }
  h1 { margin: 4px 0 2px; font-size: clamp(28px, 5vw, 42px); font-weight: normal;
       color: #f7efdb; }
  .slogan { font-style: italic; color: #d9c9a3; margin: 0; }
  /* O quadro de giz */
  .quadro { margin: 30px 0 0; background:
      radial-gradient(ellipse at 22% 18%, rgba(255,255,255,.07), transparent 55%),
      radial-gradient(ellipse at 82% 88%, rgba(255,255,255,.05), transparent 50%),
      #22392e;
    border: 14px solid #6d4f30; outline: 3px solid #4a341e;
    border-radius: 4px; padding: 22px clamp(14px, 4vw, 36px) 26px;
    box-shadow: inset 0 0 60px rgba(0,0,0,.5), 0 14px 30px rgba(0,0,0,.55); }
  .quadro h2 { margin: 0 0 4px; font-weight: normal; font-size: 22px;
    color: #fdf6df; text-align: center; letter-spacing: .06em; }
  .quadro .risco { text-align: center; color: #cfe0c8; margin: 0 0 16px;
    font-style: italic; font-size: 14px; }
  .giz { color: #f4ecd8; text-shadow: 0 0 1px rgba(244,236,216,.6); }
  .form { display: grid; grid-template-columns: 1fr 1.2fr auto 1.2fr;
          gap: 10px; align-items: end; }
  label { display: block; font-size: 13px; letter-spacing: .08em;
          color: #cfe0c8; margin-bottom: 5px; text-transform: uppercase; }
  input, select { width: 100%; font: inherit; font-size: 19px; color: #fdf6df;
    background: rgba(0,0,0,.22); border: 2px dashed rgba(244,236,216,.55);
    border-radius: 4px; padding: 9px 10px; }
  input:focus, select:focus { outline: 2px solid #e8c96a; border-style: solid; }
  select option { color: #22392e; }
  #trocar { font: inherit; font-size: 24px; cursor: pointer; color: #22392e;
    background: #e8c96a; border: 2px solid #b3923e; border-radius: 50%;
    width: 48px; height: 48px; box-shadow: 0 3px 0 #8a6b1e; }
  #trocar:active { transform: translateY(2px); box-shadow: none; }
  .resultado { margin: 22px 0 4px; text-align: center; font-size: clamp(24px, 4.6vw, 38px);
    color: #fdf6df; border-top: 2px dashed rgba(244,236,216,.4);
    border-bottom: 2px dashed rgba(244,236,216,.4); padding: 14px 6px;
    min-height: 74px; }
  .resultado.erro { color: #f2b8a0; font-size: 19px; font-style: italic; }
  .duas { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; margin-top: 24px; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  td { padding: 5px 4px; border-bottom: 1px dotted rgba(244,236,216,.28);
       color: #e9e2cb; }
  td.conta { text-align: right; color: #fdf6df; white-space: nowrap; }
  td.moeda { color: #e8c96a; letter-spacing: .1em; }
  input.taxa { width: 92px; font-size: 16px; padding: 4px 7px; text-align: right; }
  h3 { font-weight: normal; color: #fdf6df; margin: 0 0 8px; font-size: 18px;
       letter-spacing: .05em; }
  .nota { font-size: 13.5px; font-style: italic; color: #cfe0c8; line-height: 1.55; }
  /* Balcão de madeira com moedas */
  .balcao { margin-top: 34px; height: 86px; position: relative;
    background: repeating-linear-gradient(90deg, #5a3d22 0 118px, #4c331c 118px 122px),
                linear-gradient(#6d4f30, #4a341e);
    border-top: 10px solid #7d5a36; box-shadow: 0 -6px 16px rgba(0,0,0,.4); }
  .balcao svg { position: absolute; top: -34px; }
  footer { text-align: center; padding: 16px 12px 26px; color: #b8a67f;
           font-size: 13.5px; font-style: italic; background: #2b2118; }
  code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .92em; }
  @media (max-width: 680px) {
    .form { grid-template-columns: 1fr 1fr; }
    #trocar { justify-self: center; }
    .duas { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<div class="toldo" aria-hidden="true"></div>
<main>
  <div class="placa">
    <div class="casa">CASA DE CÂMBIO · DESDE 474</div>
    <h1>Conversor Universal</h1>
    <p class="slogan">Toda medida tem seu troco — escrito a giz, conferido à mão.</p>
  </div>

  <section class="quadro" aria-label="Quadro de cotações e conversões">
    <h2>~ quadro do dia ~</h2>
    <p class="risco">comprimento · massa · temperatura · dados · tempo · área ·
       volume · velocidade · moeda com taxa manual</p>

    <div class="form">
      <div>
        <label for="categoria">Categoria</label>
        <select id="categoria">${categorias}</select>
      </div>
      <div>
        <label for="de">De</label>
        <select id="de"></select>
      </div>
      <button id="trocar" type="button" title="Trocar de ↔ para" aria-label="Trocar de e para">⇄</button>
      <div>
        <label for="para">Para</label>
        <select id="para"></select>
      </div>
      <div>
        <label for="valor">Valor</label>
        <input id="valor" inputmode="decimal" value="1">
      </div>
    </div>

    <p class="resultado giz" id="resultado" aria-live="polite">escrevendo a giz…</p>

    <div class="duas">
      <div>
        <h3>Cotações a giz (edite!)</h3>
        <table aria-label="Taxas manuais de moeda">${taxas}
        </table>
        <p class="nota">Taxas manuais de exemplo, redondas de propósito —
        <strong>não são cotações reais</strong> e nada é buscado na rede.
        Apague e escreva as suas; valem só nesta página.</p>
      </div>
      <div>
        <h3>Contas da manhã (demo)</h3>
        <table aria-label="Conversões da demonstração">
${demo}
        </table>
        <p class="nota">As mesmas contas de <code>bin/ara474 demo</code> —
        determinísticas, sem relógio e sem rede.</p>
      </div>
    </div>
  </section>
</main>
<div class="balcao" aria-hidden="true">
  <svg width="150" height="44" viewBox="0 0 150 44" style="left:6%">
    <g fill="#e8c96a" stroke="#a8822f" stroke-width="2">
      <ellipse cx="34" cy="36" rx="30" ry="7"/><ellipse cx="34" cy="29" rx="30" ry="7"/>
      <ellipse cx="34" cy="22" rx="30" ry="7"/><ellipse cx="98" cy="36" rx="26" ry="6"/>
      <ellipse cx="98" cy="30" rx="26" ry="6"/>
    </g>
    <text x="34" y="27" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#6d5510">474</text>
  </svg>
  <svg width="120" height="40" viewBox="0 0 120 40" style="right:7%">
    <rect x="6" y="22" width="104" height="14" rx="2" fill="#9db98a" stroke="#5f7a4c" stroke-width="2" transform="rotate(-4 58 29)"/>
    <rect x="10" y="12" width="104" height="14" rx="2" fill="#b7cba4" stroke="#5f7a4c" stroke-width="2" transform="rotate(3 62 19)"/>
    <text x="62" y="24" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#40563a">R$</text>
  </svg>
</div>
<footer>ARA 474 · roda só em 127.0.0.1:4740 · nenhuma medida, nenhum valor e
nenhuma taxa saem desta máquina.</footer>
<script>
"use strict";
const UNIDADES = ${JSON.stringify(dados)};
const $ = (id) => document.getElementById(id);
const padrao = { comprimento: ["milha", "km"], massa: ["kg", "lb"],
  temperatura: ["F", "C"], dados: ["GiB", "GB"], tempo: ["semana", "min"],
  area: ["acre", "m2"], volume: ["galao", "L"], velocidade: ["km/h", "m/s"],
  moeda: ["USD", "BRL"] };
function preencher() {
  const cat = $("categoria").value;
  const lista = UNIDADES.filter((u) => u.categoria === cat);
  for (const id of ["de", "para"]) {
    $(id).innerHTML = lista.map((u) =>
      '<option value="' + u.id + '">' + u.simbolo + " — " + u.nome + "</option>").join("");
  }
  const [de, para] = padrao[cat] || [lista[0].id, lista[1].id];
  $("de").value = de; $("para").value = para;
}
function taxas() {
  const t = {};
  document.querySelectorAll("input.taxa").forEach((el) => {
    t[el.dataset.moeda] = el.value.replace(",", ".");
  });
  return t;
}
let pedido = 0;
async function converter() {
  const meu = ++pedido;
  const valor = $("valor").value.trim().replace(",", ".");
  const caixa = $("resultado");
  if (!valor || Number.isNaN(Number(valor))) {
    caixa.textContent = "escreva um valor no quadro…";
    caixa.classList.add("erro"); return;
  }
  try {
    const resp = await fetch("/api/converter", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ valor: Number(valor), de: $("de").value,
        para: $("para").value, taxas: taxas() }),
    });
    const dados = await resp.json();
    if (meu !== pedido) return;
    caixa.classList.toggle("erro", !resp.ok);
    caixa.textContent = resp.ok ? dados.texto : (dados.erro || "não deu para converter");
  } catch (e) {
    if (meu === pedido) { caixa.classList.add("erro");
      caixa.textContent = "o balcão não respondeu — o servidor local caiu?"; }
  }
}
$("categoria").addEventListener("change", () => { preencher(); converter(); });
for (const id of ["de", "para", "valor"]) $(id).addEventListener("input", converter);
document.querySelectorAll("input.taxa").forEach((el) =>
  el.addEventListener("input", converter));
$("trocar").addEventListener("click", () => {
  const a = $("de").value; $("de").value = $("para").value; $("para").value = a;
  converter();
});
preencher(); converter();
</script>
</body>
</html>
`;
}
