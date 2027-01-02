"""Traços que o jogo pode mexer no rosto e no corpo. Cada um vai de -1 a 1 e soma formas livres do MakeHuman.

Nome: (formas do lado positivo, formas do lado negativo). `{s}` vale para os dois lados do corpo.
"""
FEATURES = {
    # Rosto
    'jaw': (['chin/chin-width-incr'], ['chin/chin-width-decr']),
    'jawBone': (['chin/chin-bones-incr'], ['chin/chin-bones-decr']),
    'chin': (['chin/chin-prominent-incr'], ['chin/chin-prominent-decr']),
    'chinHeight': (['chin/chin-height-incr'], ['chin/chin-height-decr']),
    'chinCleft': (['chin/chin-cleft-incr'], ['chin/chin-cleft-decr']),
    'prognathism': (['chin/chin-prognathism-incr'], ['chin/chin-prognathism-decr']),
    'skull': (['head/head-square'], ['head/head-oval']),
    'roundness': (['head/head-round'], ['head/head-rectangular']),
    'taper': (['head/head-triangular'], ['head/head-invertedtriangular']),
    'diamond': (['head/head-diamond'], []),
    'headWidth': (['head/head-scale-horiz-incr'], ['head/head-scale-horiz-decr']),
    'headHeight': (['head/head-scale-vert-incr'], ['head/head-scale-vert-decr']),
    'headDepth': (['head/head-scale-depth-incr'], ['head/head-scale-depth-decr']),
    'cheeks': (['head/head-fat-incr'], ['head/head-fat-decr']),
    'age': (['head/head-age-incr'], ['head/head-age-decr']),
    'forehead': (['forehead/forehead-scale-vert-incr'], ['forehead/forehead-scale-vert-decr']),
    'foreheadSlope': (['forehead/forehead-trans-forward'], ['forehead/forehead-trans-backward']),
    'temples': (['forehead/forehead-temple-incr'], ['forehead/forehead-temple-decr']),
    'brow': (['eyebrows/eyebrows-angle-down'], ['eyebrows/eyebrows-angle-up']),
    'browHeight': (['eyebrows/eyebrows-trans-up'], ['eyebrows/eyebrows-trans-down']),
    'browRidge': (['eyebrows/eyebrows-trans-forward'], ['eyebrows/eyebrows-trans-backward']),
    'cheekbones': (['cheek/{s}-cheek-bones-incr'], ['cheek/{s}-cheek-bones-decr']),
    'cheekVolume': (['cheek/{s}-cheek-volume-incr'], ['cheek/{s}-cheek-volume-decr']),
    'eyeSize': (['eyes/{s}-eye-scale-incr'], ['eyes/{s}-eye-scale-decr']),
    'eyeSpacing': (['eyes/{s}-eye-trans-out'], ['eyes/{s}-eye-trans-in']),
    'eyeHeight': (['eyes/{s}-eye-trans-up'], ['eyes/{s}-eye-trans-down']),
    'eyeOpen': (['eyes/{s}-eye-height2-incr'], ['eyes/{s}-eye-height2-decr']),
    'eyeSlant': (['eyes/{s}-eye-corner2-up'], ['eyes/{s}-eye-corner2-down']),
    'eyeFold': (['eyes/{s}-eye-eyefold-down'], ['eyes/{s}-eye-eyefold-up']),
    'epicanthus': (['eyes/{s}-eye-epicanthus-in'], ['eyes/{s}-eye-epicanthus-out']),
    'eyeBags': (['eyes/{s}-eye-bag-incr'], ['eyes/{s}-eye-bag-decr']),
    'nose': (['nose/nose-scale-horiz-incr'], ['nose/nose-scale-horiz-decr']),
    'noseLength': (['nose/nose-scale-vert-incr'], ['nose/nose-scale-vert-decr']),
    'noseDepth': (['nose/nose-scale-depth-incr'], ['nose/nose-scale-depth-decr']),
    'noseVolume': (['nose/nose-volume-incr'], ['nose/nose-volume-decr']),
    'noseBridge': (['nose/nose-width1-incr'], ['nose/nose-width1-decr']),
    'noseMiddle': (['nose/nose-width2-incr'], ['nose/nose-width2-decr']),
    'nostrils': (['nose/nose-width3-incr'], ['nose/nose-width3-decr']),
    'noseFlare': (['nose/nose-flaring-incr'], ['nose/nose-flaring-decr']),
    'noseTip': (['nose/nose-point-up'], ['nose/nose-point-down']),
    'noseTipWidth': (['nose/nose-point-width-incr'], ['nose/nose-point-width-decr']),
    'noseHeight': (['nose/nose-trans-up'], ['nose/nose-trans-down']),
    'bridge': (['nose/nose-hump-incr'], ['nose/nose-hump-decr']),
    'mouth': (['mouth/mouth-scale-horiz-incr'], ['mouth/mouth-scale-horiz-decr']),
    'mouthHeight': (['mouth/mouth-trans-up'], ['mouth/mouth-trans-down']),
    'mouthDepth': (['mouth/mouth-trans-forward'], ['mouth/mouth-trans-backward']),
    'mouthAngle': (['mouth/mouth-angles-up'], ['mouth/mouth-angles-down']),
    'upperLip': (['mouth/mouth-upperlip-volume-incr', 'mouth/mouth-upperlip-height-incr'], ['mouth/mouth-upperlip-volume-decr', 'mouth/mouth-upperlip-height-decr']),
    'lowerLip': (['mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-lowerlip-height-incr'], ['mouth/mouth-lowerlip-volume-decr', 'mouth/mouth-lowerlip-height-decr']),
    'earSize': (['ears/{s}-ear-scale-incr'], ['ears/{s}-ear-scale-decr']),
    'earWing': (['ears/{s}-ear-wing-incr'], ['ears/{s}-ear-wing-decr']),
    # Orelha de lutador: inchada e fechada.
    'earCauliflower': (['ears/{s}-ear-shape-round', 'ears/{s}-ear-flap-decr', 'ears/{s}-ear-scale-vert-decr'], []),
    'neckThick': (['neck/neck-scale-horiz-incr', 'neck/neck-scale-depth-incr'], ['neck/neck-scale-horiz-decr', 'neck/neck-scale-depth-decr']),
    # Corpo
    'shoulders': (['measure/measure-shoulder-dist-incr'], ['measure/measure-shoulder-dist-decr']),
    'vShape': (['torso/torso-vshape-incr'], ['torso/torso-vshape-decr']),
    'chest': (['torso/torso-muscle-pectoral-incr'], ['torso/torso-muscle-pectoral-decr']),
    'lats': (['torso/torso-muscle-dorsi-incr'], ['torso/torso-muscle-dorsi-decr']),
    'belly': (['stomach/stomach-tone-decr'], ['stomach/stomach-tone-incr']),
    'waist': (['measure/measure-waist-circ-incr'], ['measure/measure-waist-circ-decr']),
    'arms': (['armslegs/{s}-upperarm-muscle-incr', 'armslegs/{s}-upperarm-shoulder-muscle-incr', 'armslegs/{s}-lowerarm-muscle-incr'],
             ['armslegs/{s}-upperarm-muscle-decr', 'armslegs/{s}-upperarm-shoulder-muscle-decr', 'armslegs/{s}-lowerarm-muscle-decr']),
    'armLength': (['measure/measure-upperarm-length-incr', 'measure/measure-lowerarm-length-incr'], ['measure/measure-upperarm-length-decr', 'measure/measure-lowerarm-length-decr']),
    'legs': (['armslegs/{s}-upperleg-muscle-incr', 'armslegs/{s}-lowerleg-muscle-incr'], ['armslegs/{s}-upperleg-muscle-decr', 'armslegs/{s}-lowerleg-muscle-decr']),
    'legLength': (['armslegs/upperlegs-height-incr', 'armslegs/lowerlegs-height-incr'], ['armslegs/upperlegs-height-decr', 'armslegs/lowerlegs-height-decr']),
}
ANCESTRY = ('african', 'asian', 'caucasian')


def variants_of(core, target, sex, head):
    """Corpo completo de cada traço, a partir do corpo médio. `head` diz quanto cada ponto é da cabeça."""
    def add(names):
        sides = [name.format(s=side) for name in names for side in ('lr' if '{s}' in name else 'l')]
        return core + sum(target(name) for name in sides)

    out = {}
    for name, (more, less) in FEATURES.items():
        for suffix, names in (('+', more), ('-', less)):
            if names:
                out[f'{name}{suffix}'] = add(names)
    third = sum(target(f'macrodetails/{race}-{sex}-young') for race in ANCESTRY) / 3
    for race in ANCESTRY:
        out[race] = core + (target(f'macrodetails/{race}-{sex}-young') - third) * head[:, None]
    return out
