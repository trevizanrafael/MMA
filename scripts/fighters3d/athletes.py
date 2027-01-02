"""Aparência de cada atleta do top 15 do UFC, campeões incluídos.

As proporções do rosto vêm de `faces.json`. Aqui ficam cabelo, barba, físico e tatuagens, descritos à mão.
Comprimentos de pelo em centímetros. Tatuagens: ver `ink.py`.
"""
from contenders_heavy import CONTENDERS_HEAVY
from contenders_light import CONTENDERS_LIGHT
from contenders_middle import CONTENDERS_MIDDLE
from contenders_women import CONTENDERS_WOMEN
from looks_heavy import HEAVY
from looks_light import LIGHT
from looks_middle import MIDDLE
from looks_women import WOMEN

ATHLETES = HEAVY | MIDDLE | LIGHT | WOMEN | CONTENDERS_HEAVY | CONTENDERS_MIDDLE | CONTENDERS_LIGHT | CONTENDERS_WOMEN
