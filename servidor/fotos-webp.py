#!/usr/bin/env python3
"""Crea junto a cada foto.jpg una copia ligera foto.jpg.webp (la usa la Action «Subir web a IONOS»).

Uso: python3 servidor/fotos-webp.py CARPETA [CARPETA...]
Norma de la marca: ninguna foto lleva negro ni blanco puros, tampoco al comprimir.
"""
import io
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps


def convierte(foto: Path) -> tuple[int, int]:
    antes = foto.stat().st_size
    with Image.open(foto) as im:
        original = np.asarray(ImageOps.exif_transpose(im).convert("RGB"))
    calidad, margen = 78, 0
    while True:
        pixeles = np.clip(original, margen, 255 - margen) if margen else original
        b = io.BytesIO()
        Image.fromarray(pixeles).save(b, "WEBP", quality=calidad, method=6)
        fuera = np.asarray(Image.open(b).convert("RGB"))
        puros = (fuera.max(2) == 0).any() or (fuera.min(2) == 255).any()
        if puros and margen < 24:
            margen += 4
        elif b.tell() >= antes and calidad > 40:
            calidad -= 10
        else:
            break
    if puros:
        raise SystemExit(f"{foto}: quedan píxeles negros o blancos puros")
    Path(f"{foto}.webp").write_bytes(b.getvalue())
    return antes, b.tell()


if __name__ == "__main__":
    fotos = sorted(f for c in sys.argv[1:] for f in Path(c).rglob("*") if f.suffix.lower() in (".jpg", ".jpeg"))
    with ThreadPoolExecutor() as hilos:
        pesos = list(hilos.map(convierte, fotos))
    a, d = (sum(p[i] for p in pesos) / 1048576 for i in (0, 1))
    print(f"{len(fotos)} fotos: {a:.1f} MB en JPG, {d:.1f} MB en WebP")
