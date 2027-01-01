"""Parametric, two-tone SVGs for small parts bins. All drawings have 32 units of height.

The board headers, strips, screw block and ring profiles adapt NopSCADlib by
Chris Palmer and contributors (GPL-3.0-or-later). See CONNECTORS.md for sources.
Dimensions are exaggerated to keep openings and pins visible at 180 dpi.
"""
from html import escape

def rect(x, y, w, h):
    return f'M{x:g} {y:g}h{w:g}v{h:g}h{-w:g}Z'

def hole(x, y, r):
    return f'M{x-r:g} {y:g}a{r:g} {r:g} 0 1 0 {2*r:g} 0a{r:g} {r:g} 0 1 0 {-2*r:g} 0Z'

def row(n, w, draw, margin=4):
    pitch = (w - 2*margin)/n
    return ''.join(draw(margin + (i+.5)*pitch, pitch) for i in range(n))

def pins(n, w, start, end=32):
    def pin(x, pitch):
        r = min(1.7, pitch*.24)
        return f'M{x-r:g} {start}H{x+r:g}V{end-1}l{-r:g} 1l{-r:g} -1Z'
    return row(n, w, pin, 1)

def header(family, n, angled):
    # The openings in the wall and the ratio of body to tail distinguish XH, PH and ZH.
    w = min(94, 14*n + 13)
    frame = rect(0, 0, w, 32) + rect(4, 4, w-8, 24)
    if family == 'xh':
        frame += rect(0, 23, 4, 5) + rect(w-4, 23, 4, 5) + rect(w/2-8, 28, 16, 4)
    elif family == 'ph':
        frame += rect(0, 16, 4, 6) + rect(w-4, 16, 4, 6) + rect(w/2-6, 28, 12, 4)
    def post(x, p):
        d = min(5 if family == 'xh' else 6, p*.55)
        return rect(x-d/2, 19-d/2, d, d)
    face = frame + row(n, w, post, 7)
    body = {'xh':22, 'ph':20, 'zh':18}[family]
    sw = min(60, 7*n+9)
    if angled:
        profile = rect(0, 0, sw, 19) + rect(0, 13, sw-5, 6) + pins(n, sw, 22)
        profile += rect(0, 19, sw, 3)
    else:
        profile = rect(0, 0, sw, body) + pins(n, sw, body)
    return (w, face), (sw, profile)

def picoblade(n):
    """Return the housing, straight header and right-angle header views.

    The 51021 and 53047 drawings show a single central friction lock for
    two or three positions, and two locks for four positions and above.
    """
    w = min(98, 12*n + 18)
    locks = [w/2] if n <= 3 else [11, w-11]
    sockets = rect(0, 5, w, 27)
    sockets += ''.join(rect(x-5, 0, 10, 5) for x in locks)
    sockets += row(n, w, lambda x,p:rect(x-p*.29, 12, p*.58, 12), 6)
    sleeve = 'M0 0H7V4H20L24 0H28V4H40V28H7V32H0Z' + rect(14, 11, 21, 6)

    face = rect(0, 0, w, 32) + rect(5, 5, w-10, 22)
    face += ''.join(rect(x-5, 0, 10, 5) for x in locks)
    face += row(n, w, lambda x,p:rect(x-min(3,p*.27), 15, min(6,p*.54), 6), 6)
    sw = min(84, 8*n+12)
    wall = rect(0, 0, sw, 21)
    wall += ''.join(rect(x*sw/w-3, 6, 6, 6) for x in locks)
    straight = wall + pins(n, sw, 21)
    angled = wall + rect(0, 14, sw-5, 7) + rect(0, 21, sw, 3) + pins(n, sw, 24)
    return (((w, sockets), (40, sleeve)),
            ((w, face), (sw, straight)),
            ((w, face), (sw, angled)))

def kk(n, angled):
    w = min(74, 7*n+4)
    side = 'M0 10H7V0H10V10H18V19H10V32H7V19H3V31H0Z'
    if angled:
        side = 'M0 0H19V3H7V8H20V11H7V19H4V32H1V11H0Z'
    wall = rect(0, 15, w, 8) + pins(n, w, 23)
    wall += row(n, w, lambda x,p: rect(x-min(1.6,p*.24), 1, min(3.2,p*.48), 6), 1)
    wall += rect(0, 7, w, 8) + rect(4, 10, w-8, 3)
    return (20 if angled else 18, side), (w, wall)

def sm_housing(n, male):
    """JST SM, identified by the metal contact. See JST's SM housing drawings."""
    if male:
        # SMR: the pin shroud carries the raised locking arm. Keep a
        # wide gap underneath so the lever is visible on 6 mm tape.
        w = min(98, 12*n + 6)
        face = rect(0, 6, w, 26) + rect(w/2-8, 0, 16, 6)
        def pin(x, pitch):
            d = min(9, pitch*.72)
            return rect(x-d/2, 10, d, 18) + rect(x-d*.21, 17, d*.42, 5)
        face += row(n, w, pin, 2)
        side = ('M0 11H8V2H32L36 0H42V6H14V11H21V13H48V30H21V32H0Z'
                + rect(18, 15, 4, 13) + rect(28, 19, 14, 5))
        return (w, face), (48, side)

    # SMP: side tabs in the mating face, splayed panel clips in the
    # second projection. Look down on the shell to see both clips.
    body = min(84, 10*n + 6)
    w = body + 12
    face = rect(6, 0, body, 32) + rect(0, 8, 6, 16) + rect(w-6, 8, 6, 16)
    def socket(x, pitch):
        d = min(8, pitch*.65)
        return rect(x-d/2, 8, d, 11) + rect(x-d*.4, 27, d*.8, 5)
    face += row(n, w, socket, 8)
    side = ('M10 0H34V18L39 12V6L44 10V14L34 25V32H10V25L0 14V10L5 6V12L10 18Z'
            + rect(14, 5, 16, 4) + rect(18, 24, 8, 5))
    return (w, face), (44, side)

def dupont_housing(n):
    """Single-row jumper shell, mating face and broad side with retaining tabs."""
    # Fit the 110-dot icon area of a standard 35 mm label. Whole-dot
    # pitches keep all channels identical after monochrome conversion.
    pitch = max(4, min(12, 42//n))
    slot = round(.75*pitch)
    margin = 2 if (pitch-slot)%2 == 0 else 1.5
    sw = pitch*n + 2*margin
    step = min(16 + 12//n, (110 - 8 - sw)//n)
    w = n*step
    h = max(18, step)
    def opening(x, p):
        # The four facets around the square hole are reduced to two
        # on narrow cells so the bevels and opening stay distinct.
        a, b = p/2, h/2
        d = p*.34 if step >= 14 else max(2, p*.44)
        cuts = rect(x-d/2, 16-.18*h, d, .36*h)
        for sign in (-1, 1):
            cuts += (f'M{x-.7*a:g} {16+sign*.8*b:g}h{1.4*a:g}'
                     f'l{-.34*a:g} {-sign*.26*b:g}h{-.72*a:g}Z')
            if step >= 14:
                cuts += (f'M{x+sign*.8*a:g} {16-.59*b:g}v{1.18*b:g}'
                         f'l{-sign*.26*a:g} {-.23*b:g}v{-.72*b:g}Z')
        return cuts
    face = rect(0, 16-h/2, w, h) + row(n, w, opening, 0)

    def window(x, _):
        # Leave a black tongue in the middle of each recessed window.
        gap = round(slot*.3)
        return (f'M{x-slot/2:g} 24V11h{slot}V24h{-gap}V16'
                f'h{2*gap-slot}V24Z')
    first = margin + pitch/2
    mark = min(4, first-1)
    side = rect(0, 0, sw, 32) + row(n, sw, window, margin)
    side += f'M{first:g} 2l{mark:g} 6h{-2*mark:g}Z'
    return (w, face), (sw, side)

def housing(n, kind, male=False):
    if kind == 'sm':
        return sm_housing(n, male)
    if kind == 'dupont':
        return dupont_housing(n)
    dual = kind == 'mf'
    cols = n//2 if dual else n
    w = min(94, (14 if dual else 13)*cols + 8)
    latch = min(18, w-8)
    face = rect(0, 5, w, 27) + rect((w-latch)/2, 0, latch, 5)
    def cell(x, p):
        d = min(9, p*.65)
        if dual:
            # Alternate square and keyed cavities. These are identification marks.
            def cavity(y, bevel):
                b = min(2, d/3) if bevel else 0
                return f'M{x-d/2:g} {y}h{d:g}v{8-b:g}l{-b:g} {b:g}h{-d+2*b:g}l{-b:g} {-b:g}Z'
            left = x < w/2
            cuts = cavity(9, left) + cavity(20, not left)
            if male:
                cuts += rect(x-1.6, 11, 3.2, 4) + rect(x-1.6, 22, 3.2, 4)
            return cuts
        return rect(x-d/2, 10, d, 11) + rect(x-d/3, 24, 2*d/3, 4)
    face += row(cols, w, cell, 2)
    if dual:
        if male:
            profile = 'M0 7H15V3H25V7H42V32H0Z' + rect(31, 12, 7, 15) + rect(5, 10, 3, 19)
        else:
            profile = 'M0 11H9V0H38V4H14V11H27V8H40V32H0Z' + rect(5, 16, 16, 4)
        sw = 42 if male else 40
    else:
        sw = {'xh':32, 'ph':36, 'zh':41, 'kk':34}[kind]
        profile = rect(0, 7, sw, 25) + rect(6, 13, sw-13, 6)
        profile += rect(6, 0, sw//2, 7)
    return (w, face), (sw, profile)

def contact(male, long=False):
    # Open conductor and insulation wings, retention lance and mating end.
    wings = 'M39 10H45V4H57V10H62V0H75V32H62V22H57V28H45V22H39Z'
    if male:
        end = 'M0 16L4 13H28V8H39V24H28V19H4Z'
    else:
        end = 'M0 6H21L32 1V6H39V26H0Z' + rect(5, 12, 19 if long else 13, 8)
    return ((75, end+wings+rect(48, 9, 5, 14)+rect(66, 6, 5, 20)),)

def xt(sixty, male):
    w = 57 if sixty else 63
    def shell(b):
        return f'M{b} {b}H{w-10-b//2}L{w-b} {10+b//2}V{22-b//2}L{w-10-b//2} {32-b}H{b}Z'
    face = shell(0)
    if male:
        face += shell(4) + hole(15, 16, 6) + hole(w-17, 16, 6)
        profile = 'M0 0H27V3H38V7H47V13H38V19H47V25H38V29H27V32H0Z'
    else:
        face += hole(15, 16, 8) + hole(w-17, 16, 8)
        profile = 'M0 4H18V0H38V7H47V13H38V19H47V25H38V32H18V28H0Z'
    if sixty:
        profile += rect(23, 7, 4, 18) + rect(30, 7, 4, 18)
    else:
        profile += rect(24, 6, 5, 20)
    return (w, face), (47, profile)

def xt30_2p2(male):
    """XT30 (2+2) mating face and profile, with the signal pair on the right.

    The keyed power cavity and the two signal contacts are enlarged for tape.
    The male profile follows the right-angle PCB header, the female the cable end.
    """
    if male:
        # Two solid power pins inside the shroud and two smaller signal pins.
        face = (rect(0, 0, 78, 32)
                + 'M4 4H46L52 10V22L46 28H4V4Z'
                + rect(25, 23, 6, 5)
                + hole(15, 16, 7) + hole(40, 16, 7)
                + rect(56, 4, 18, 24) + rect(62, 8, 6, 5) + rect(62, 19, 6, 5))
        side = 'M0 0H30V5H44V10H30V19H44V24H30V28H40V32H0Z'
        return (78, face), (44, side)
    # The cable half has two open sockets, a locating notch and a separate
    # two-position signal block. The notch faces the key on the male half.
    face = ('M0 0H25V6H32V0H50L58 8V24L50 32H0Z'
            + hole(15, 16, 9) + hole(42, 16, 9)
            + rect(62, 0, 20, 32) + rect(67, 4, 10, 9) + rect(67, 19, 10, 9))
    side = ('M0 0H39V5H52V10H39V17H52V22H39V32H0V25H25V21H0Z'
            + rect(0, 9, 24, 4))
    return (82, face), (52, side)

def strip(n, socket, rows):
    w = min(96, 7*n+2)
    if rows == 2:
        face = rect(0, 0, w, 32)
        for y in (6, 20):
            face += row(n, w, lambda x,p:rect(x-p*.28,y,p*.56,6), 1)
        if not socket:
            face += rect(3, 14, w-6, 3)
    if socket:
        profile = rect(0, 0, w, 7) + rect(0, 10, w, 15) + pins(n, w, 25)
        profile += row(n, w, lambda x,p:rect(x-p*.27,2,p*.54,3), 1)
    else:
        profile = rect(0, 16, w, 7) + pins(n, w, 23)
        profile += row(n, w, lambda x,p:rect(x-p*.23,0,p*.46,16), 1)
    if rows == 2:
        return (w, face), (w, profile)
    return ((w, profile),)

def block(n, lever=False):
    w = min(98, (17 if lever else 29)*n)
    def slot(x,p):
        if lever:
            return rect(x-p*.36, 3, p*.72, 19) + rect(x-p*.24, 6, p*.48, 13) + hole(x, 27, min(3,p*.24))
        r = min(12, p*.43)
        return (hole(x, 16, r) + hole(x, 16, r*.7) +
                f'M{x-r*.6:g} {16+r*.35:g}l{r*.95:g} {-r*.95:g}l{r*.25:g} {r*.25:g}l{-r*.95:g} {r*.95:g}Z')
    face = rect(0, 0, w, 32) + row(n, w, slot, 0)
    if lever:
        return ((w, face),)
    return (w, face), (32, rect(0,0,32,32) + rect(4,12,10,16) + rect(18,12,10,16))

def terminal(kind, size, male=False):
    barrel = 'M45 5H70V27H45V21H42V11H45Z'
    if kind in ('ring','fork'):
        r = 7+size*.5
        if kind == 'ring':
            end = 'M16 0L42 5V27L16 32A16 16 0 0 1 16 0Z' + hole(16, 16, r)
        else:
            end = f'M0 0H23L42 6V26L23 32H0V{16+r:g}H16a{r:g} {r:g} 0 0 0 0 {-2*r:g}H0Z'
    elif kind == 'blade':
        y = 6 - round(size)
        end = f'M0 {y+3}L3 {y}H33L42 9V23L33 {32-y}H3L0 {29-y}Z'
        end += hole(15,16,5) if male else rect(0,8,30,4)+rect(0,20,30,4)
        if y: end += rect(47,0,21,5)+rect(47,27,21,5)
    elif male:
        end = 'M13 5H28V0H36V10H42V22H36V32H28V27H13A11 11 0 0 1 13 5Z'
        end += rect(6,14,17,4)
    else:
        end = 'M0 0H31L42 9V23L31 32H0Z' + rect(0,12,26,8)
    return ((70, end+barrel),)

def svg(title, views):
    groups = []
    x = 0
    for name, (width, path) in zip(('top','side'), views):
        groups.append(f'<g id="{name}" data-box="{x} 0 {width} 32" transform="translate({x})">'
                      f'<path fill-rule="evenodd" d="{path}"/></g>')
        x += width+8
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {x-8} 32">'
            f'<title>{escape(title)}</title>{"".join(groups)}</svg>').encode()

def catalogue():
    """Only these keys are accepted by the print service. No client SVG is evaluated."""
    items = {}
    def add(key, text, views, *, mixed=False, **options):
        key = 'cx_'+family+'_'+key
        labels = [f'{v} {k.lower()}' if v.isdigit() else v for k,v in options.items()]
        name = ' · '.join([title, *labels])
        item = dict(family=family, title=title, name=name, text=text,
                    group=group, detail=detail, options=options)
        if mixed:
            item['mixed'] = True
        items[key] = item, svg(name, views)

    group = 'Wire to PCB'
    for family, title, pitch, default in [('xh','JST XH','2.50',2), ('ph','JST PH','2.00',3),
                                          ('zh','JST ZH','1.50',4), ('kk','Molex KK','2.54',4)]:
        detail = pitch+' mm pitch'
        code = family.upper()
        for n in dict.fromkeys([default, *range(2,13)]):
            for angled in (False, True):
                views = kk(n, angled) if family == 'kk' else header(family, n, angled)
                add(('angle_' if angled else 'header_')+str(n), f'{code} {n}P'+(' RA' if angled else ''),
                    views, Part='PCB header', Pins=str(n), Entry='Right angle' if angled else 'Straight')
            add('housing_'+str(n), f'{code} {n}P F', housing(n, family), Part='Housing · F', Pins=str(n))
        add('socket', f'{code} CR F', contact(False, family in ('xh','kk')), Part='Crimp · F')

    family, title, detail = 'mx', 'Molex PicoBlade', 'MX1.25 · 1.25 mm pitch'
    for n in range(2,16):
        socket, straight, angled = picoblade(n)
        code = f'MX1.25 {n}P'
        add(f'header_{n}', code+' M', straight, Part='PCB header', Pins=str(n), Entry='Straight')
        add(f'angle_{n}', code+' M RA', angled, Part='PCB header', Pins=str(n), Entry='Right angle')
        add(f'housing_{n}', code+' F', socket, Part='Housing · F', Pins=str(n))
    add('socket', 'MX1.25 CR F', contact(False), Part='Crimp · F')

    group = 'Cable pairs'
    for family, title, detail in [('mf','Micro-Fit 3.0','3.00 mm pitch · dual row'),
                                  ('sm','JST SM','2.50 mm pitch · wire to wire')]:
        code = 'MF3' if family == 'mf' else 'SM'
        counts = [4,2,*range(6,25,2)] if family == 'mf' else range(2,13)
        for male, suffix, sex in [(False,'F','Female'), (True,'M','Male')]:
            for n in counts:
                add(f'{suffix}_{n}', f'{code} {n}P {suffix}', housing(n, family, male),
                    Part='Housing', Contact=sex, Pins=str(n))
            add('crimp_'+suffix, f'{code} CR {suffix}', contact(male, family == 'mf'),
                Part='Crimp', Contact=sex)
    for family, variant, prefix in [('xt30','2-pin',''), ('xt30','2+2','2p2_'), ('xt60','2-pin','')]:
        title = family.upper()
        hybrid = variant == '2+2'
        detail = 'AMASS · 2 power + 2 signal' if hybrid else 'AMASS · two poles · solder cups'
        code = title + (' 2+2' if hybrid else '')
        fields = {'Variant':variant} if family == 'xt30' else {}
        male, female = (xt30_2p2(m) if hybrid else xt(family=='xt60',m) for m in (True,False))
        add(prefix+'M', code+' M', male, **fields, Contact='Male')
        add(prefix+'F', code+' F', female, **fields, Contact='Female')
        mixed = dict(fields, Contact='Mixed F/M')
        if hybrid:
            # The shrouded face shows all four pins clearly on 6 mm tape.
            # List it first for new designs. Keep the two-face key for saved jobs.
            add(prefix+'FM_face', code+' F/M', (male[0],), mixed=True, **mixed, Icon='Single face')
            mixed['Icon'] = 'Both faces'
        add(prefix+'FM', code+' F/M', (female[0],male[0]), mixed=True, **mixed)

    group = 'Wiring'
    family, title, detail = 'strip','Pin strip','2.54 mm header or socket'
    for rows in (1,2):
        for socket in (False,True):
            for n in (4,1,2,3,*range(5,13)):
                add(f'{rows}_{n}_'+('F' if socket else 'M'), f'{rows}×{n} '+('SKT' if socket else 'PIN'),
                    strip(n, socket, rows), Part='Socket · F' if socket else 'Header · M',
                    Rows=str(rows), **{'Pins per row':str(n)})
    family, title, detail = 'dupont','DuPont','2.54 mm jumper housing and contacts'
    for n in (3,1,2,*range(4,13)):
        add(str(n), f'DP {n}P', housing(n, family), Part='Housing', Pins=str(n))
    for male, sex in [(True,'M'),(False,'F')]:
        add('crimp_'+sex, 'DP CR '+sex, contact(male, True), Part='Crimp · '+sex)
    family, title, detail = 'block','Screw terminal','PCB terminal block'
    for n in range(2,9):
        for pitch in ('5.08','3.50'):
            add(pitch.replace('.','')+'_'+str(n),f'{pitch} {n}P',block(n),Pitch=pitch+' mm',Poles=str(n))
    family, title, detail = 'lever','Lever connector','Splicing connector'
    for n in (3,2,5):
        add(str(n),f'LEVER {n}P',block(n,True),Ports=str(n))

    group = 'Terminals'
    for family, title, detail in [('ring','Ring terminal','Closed eyelet'),
                                  ('fork','Fork terminal','U-shaped spade terminal')]:
        for stud in (3,4,5,6,8,10):
            add(str(stud),f'M{stud} '+family.upper(),terminal(family,stud),Stud=f'M{stud}')
    for family, title, detail, sizes in [('blade','Quick disconnect','Flat tab and receptacle',(6.3,4.8,2.8)),
                                         ('bullet','Bullet connector','Round pin and socket',(4,3.5,5.5))]:
        for male, sex in [(True,'Male'),(False,'Female')]:
            for size in sizes:
                add(sex[0]+str(size).replace('.',''),f'{size} '+sex[0],terminal(family,size,male),
                    Contact=sex,Size=f'{size} mm')
    return items
