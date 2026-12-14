#!/usr/bin/env python3
"""Gera assets/demo.gif e assets/print.png (820x460) a partir da saída
REAL de `bin/ara474 demo`: a casa de câmbio antiga com o quadro de giz
sendo escrito linha a linha. Requer Pillow (só para os assets)."""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
L, A = 820, 460
PAREDE = (43, 33, 24)
QUADRO = (34, 57, 46)
MADEIRA = (109, 79, 48)
MADEIRA_ESCURA = (74, 52, 30)
GIZ = (244, 236, 216)
GIZ_VERDE = (207, 224, 200)
OURO = (232, 201, 106)
VERMELHO = (122, 46, 42)
CREME = (233, 220, 192)

FONTES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
FONTES_B = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
FONTES_I = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Oblique.ttf",
]


def fonte(tamanho, caminhos=FONTES):
    for caminho in caminhos:
        if Path(caminho).exists():
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def linhas_da_demo():
    saida = subprocess.run(
        [str(RAIZ / "bin" / "ara474"), "demo"],
        capture_output=True, text=True, check=True, cwd=RAIZ,
    ).stdout
    contas = []
    for linha in saida.splitlines():
        if " = " in linha and linha.startswith("  "):
            contas.append(linha.strip())
    if len(contas) < 10:
        sys.exit(f"demo inesperada: {len(contas)} contas")
    return contas


def desenhar(contas, visiveis):
    img = Image.new("RGB", (L, A), PAREDE)
    d = ImageDraw.Draw(img)
    # Toldo listrado com babado.
    for i in range(0, L, 46):
        cor = VERMELHO if (i // 46) % 2 == 0 else CREME
        d.rectangle([i, 0, i + 46, 40], fill=cor)
        d.pieslice([i, 22, i + 46, 58], 0, 180, fill=cor)
    d.rectangle([0, 40, L, 46], fill=(93, 33, 29))
    # Placa pendurada.
    d.line([(250, 46), (262, 74)], fill=(20, 14, 8), width=3)
    d.line([(570, 46), (558, 74)], fill=(20, 14, 8), width=3)
    d.rounded_rectangle([205, 72, 615, 132], 6, fill=(61, 44, 28),
                        outline=(138, 107, 69), width=3)
    d.text((L // 2, 88), "C A S A   D E   C Â M B I O   ·   D E S D E   4 7 4",
           font=fonte(12, FONTES_B), fill=OURO, anchor="mm")
    d.text((L // 2, 112), "Conversor Universal", font=fonte(27), fill=GIZ, anchor="mm")
    # Quadro de giz com moldura.
    d.rectangle([70, 148, 750, 398], fill=MADEIRA, outline=MADEIRA_ESCURA, width=3)
    d.rectangle([84, 162, 736, 384], fill=QUADRO)
    # Poeira de giz apagado.
    for (x, y, r) in [(180, 210, 60), (640, 340, 70), (430, 190, 45)]:
        d.ellipse([x - r, y - r // 3, x + r, y + r // 3], fill=(44, 68, 56))
    d.text((L // 2, 180), "~ quadro do dia ~", font=fonte(17, FONTES_I),
           fill=GIZ, anchor="mm")
    # Contas em duas colunas, como escritas à mão no quadro.
    metade = (len(contas) + 1) // 2
    for i, conta in enumerate(contas[:visiveis]):
        coluna, linha = (0, i) if i < metade else (1, i - metade)
        x = 108 + coluna * 330
        y = 200 + linha * 23
        rotulo, _, resto = conta.partition("  ")
        # A demo alinha rótulo e conta; aqui mostramos só a conta, em giz.
        texto = conta.split("   ")[-1].strip() if "   " in conta else conta
        # Recorta o rótulo conhecido do começo, se sobrou.
        for prefixo in ("comprimento", "temperatura", "dados", "velocidade",
                        "massa", "área", "volume", "tempo", "moeda · taxa manual"):
            if texto.startswith(prefixo):
                texto = texto[len(prefixo):].strip()
        d.text((x, y), texto, font=fonte(16), fill=GIZ)
        d.line([(x, y + 21), (x + 300, y + 21)], fill=(90, 115, 100), width=1)
    d.text((L // 2, 372), "moeda só com taxa manual — nenhuma cotação é buscada",
           font=fonte(13, FONTES_I), fill=GIZ_VERDE, anchor="mm")
    # Balcão com pilhas de moedas e cédulas.
    d.rectangle([0, 408, L, A], fill=(90, 61, 34))
    d.rectangle([0, 400, L, 412], fill=(125, 90, 54))
    for x in range(0, L, 122):
        d.line([(x, 412), (x, A)], fill=(76, 51, 28), width=3)
    for (cx, pilha) in [(120, 3), (185, 2), (660, 2)]:
        for j in range(pilha):
            y = 402 - j * 8
            d.ellipse([cx - 30, y - 7, cx + 30, y + 7], fill=OURO,
                      outline=(168, 130, 47), width=2)
    d.text((120, 386), "474", font=fonte(12, FONTES_B), fill=(109, 85, 16), anchor="mm")
    d.rounded_rectangle([545, 382, 645, 400], 3, fill=(157, 185, 138),
                        outline=(95, 122, 76), width=2)
    d.text((595, 391), "R$", font=fonte(12, FONTES_B), fill=(64, 86, 58), anchor="mm")
    return img


def main():
    contas = linhas_da_demo()
    quadros = [desenhar(contas, n) for n in (0, 3, 6, 9, 11, len(contas), len(contas))]
    destino = RAIZ / "assets"
    destino.mkdir(exist_ok=True)
    quadros[-1].save(destino / "print.png")
    quadros[0].save(
        destino / "demo.gif", save_all=True, append_images=quadros[1:],
        duration=[500, 550, 550, 550, 550, 900, 1600], loop=0, optimize=True,
    )
    print(f"assets gerados: print.png e demo.gif ({len(quadros)} quadros, "
          f"{len(contas)} contas da demo real)")


if __name__ == "__main__":
    main()
