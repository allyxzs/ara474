// grafico.ts — SVG determinístico: quanto vale 1 de cada unidade de
// comprimento em metros, em escala logarítmica (do milímetro à milha
// náutica são mais de seis ordens de grandeza; em escala linear o
// milímetro nem apareceria). Gerado pelo próprio código, byte a byte
// igual em qualquer máquina — o CI confere com diff.

import { formatar, unidadesDaCategoria } from "./conversor.ts";

function esc(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function gerarGrafico(): string {
  const unidades = [...unidadesDaCategoria("comprimento")]
    .sort((a, b) => a.fator - b.fator);
  const largura = 820;
  const margemEsq = 150;
  const margemDir = 170;
  const topo = 92;
  const alturaLinha = 34;
  const altura = topo + unidades.length * alturaLinha + 56;
  const util = largura - margemEsq - margemDir;
  const minLog = -3; // 1 mm = 10^-3 m
  const maxLog = 3.3; // milha náutica ≈ 10^3,267 m
  const x = (fator: number) =>
    margemEsq + (Math.log10(fator) - minLog) / (maxLog - minLog) * util;

  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Quanto vale uma unidade de comprimento em metros, escala logarítmica">`,
    `<rect width="${largura}" height="${altura}" fill="#22392e"/>`,
    `<rect x="10" y="10" width="${largura - 20}" height="${altura - 20}" fill="none" stroke="#8a6b45" stroke-width="6"/>`,
    `<text x="${largura / 2}" y="44" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="24" fill="#f4ecd8">Quadro de giz — 1 unidade de comprimento, em metros</text>`,
    `<text x="${largura / 2}" y="68" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-style="italic" fill="#cfe0c8">escala logarítmica · ARA 474 Conversor Universal · fatores exatos</text>`,
  ];
  // Grade das potências de dez.
  for (let p = minLog; p <= 3; p++) {
    const gx = x(10 ** p).toFixed(1);
    partes.push(
      `<line x1="${gx}" y1="${topo - 8}" x2="${gx}" y2="${topo + unidades.length * alturaLinha}" stroke="#f4ecd8" stroke-opacity="0.18" stroke-dasharray="3 5"/>`,
      `<text x="${gx}" y="${topo + unidades.length * alturaLinha + 24}" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#cfe0c8">${formatar(10 ** p)} m</text>`,
    );
  }
  unidades.forEach((unidade, i) => {
    const y = topo + i * alturaLinha;
    const fim = x(unidade.fator);
    partes.push(
      `<text x="${margemEsq - 12}" y="${y + 16}" text-anchor="end" font-family="Georgia, serif" font-size="14" fill="#f4ecd8">${esc(unidade.nome)}</text>`,
      `<rect x="${margemEsq}" y="${y + 3}" width="${Math.max(2, fim - margemEsq).toFixed(1)}" height="14" rx="2" fill="#e8c96a" fill-opacity="0.85"/>`,
      `<circle cx="${fim.toFixed(1)}" cy="${y + 10}" r="3.5" fill="#f4ecd8"/>`,
      `<text x="${(fim + 10).toFixed(1)}" y="${y + 16}" font-family="Georgia, serif" font-size="13" fill="#f4ecd8">1 ${esc(unidade.simbolo)} = ${formatar(unidade.fator)} m</text>`,
    );
  });
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
