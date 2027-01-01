"""The preview, queue thumbnails and USB stream use the same print dots."""
import base64, glob, io, math, sys, struct
from functools import lru_cache
from pathlib import Path

ver=f'{sys.version_info.major}.{sys.version_info.minor}'
sys.path.extend(sorted(glob.glob(f'/nix/store/*-python{ver}-pillow-*/lib/python{ver}/site-packages'),reverse=True))
from PIL import Image, ImageDraw, ImageFont
from legacy import OLD_PARTS, old_symbol
import connectors
from vectors import register_svg, PAIRS, icon_svg, symbol, symbol_width

DOTS={4:24,6:32,9:50,12:70,18:112,24:128}
FONT='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
MARGIN=14

DRIVES=dict(allen='Hex socket',torx='Torx',security_torx='Security Torx',phil='Phillips',
            pozi='Pozidriv',square='Robertson',slotted='Slotted',external='External hex',
            flange_bolt='Flange bolt',plain='Plain')
PROFILES=dict(button='Button head',cap='Socket cap',flat='Countersunk',pan='Pan head',
              flange_pan='Flange pan',shoulder='Shoulder',bolt='Hex head',flange='Hex flange',
              cheese='Cheese head',set='Set screw',countersunk_wood='Countersunk wood screw',
              pan_wood='Pan wood screw',hex_wood='Hex wood screw',flange_hex_wood='Flange hex wood screw')
NUTS=dict(regular_nut='Hex',square_nut='Square',nyloc_nut='Nyloc',flange_nut='Flange',
          flange_nyloc_nut='Flange nyloc',dome_nut='Dome',jam_nut='Jam',wing_nut='Wing')
# Keep the former render keys valid for saved queue entries. Reloaded copies
# use the newer M3 projections while the original queued raster stays intact.
EARLY_SLOTS={'roll_in_t_nut':'offset_ball_nut','hammerhead_t_nut':'tapered_hammer_nut'}
# Solid insert profiles are still printable from previously saved batches.
EARLY_INSERTS={'straight':'straight_insert','flared':'flanged_insert'}
T_SLOTS=dict(offset_ball_nut='Roll-in ball',drop_in_t_nut='Drop-in',
             slide_in_t_nut='Slide-in',tapered_hammer_nut='Hammerhead')
WASHERS=dict(regular_washer='Flat',square_washer='Square',split_washer='Split lock',
             boat_washer='Boat',external_lock_washer='External lock',internal_lock_washer='Internal lock')
# Model name, suggested label and the dimensions shown on hover.
MOTION_GROUPS={
    'Bearings':{
        'bearing_f695':('F695 flanged bearing','F695','5 × 13 × 4 mm'),
        'bearing_625':('625 plain bearing','625','5 × 16 × 5 mm'),
        'bearing_mr85':('MR85 bearing','MR85','5 × 8 × 2.5 mm'),
        'bearing_608':('608 bearing','608','8 × 22 × 7 mm')},
    'Pulleys':{
        'pulley_16t_6':('GT2 16T pulley · 6 mm','16T×6','5 mm bore · 6 mm belt'),
        'pulley_20t_6':('GT2 20T pulley · 6 mm','20T×6','5 mm bore · 6 mm belt'),
        'pulley_20t_9':('GT2 20T pulley · 9 mm','20T×9','5 mm bore · 9 mm belt'),
        'pulley_80t_6':('GT2 80T pulley · 6 mm','80T×6','5 mm bore · 6 mm belt')},
    'Idlers':{
        'idler_20t_6':('GT2 20T idler · 6 mm','20T×6 IDL','5 mm bore · 6 mm belt'),
        'idler_20t_9':('GT2 20T idler · 9 mm','20T×9 IDL','5 mm bore · 9 mm belt'),
        'idler_smooth':('Smooth idler · 6 mm','PLAIN','4 mm bore · 6 mm belt'),
        'idler_pair_f695':('Paired F695 idler','2×F695','Two F695 bearings · flanges out')}}
MOTION={key:dict(group=group,name=name,text=txt,detail=detail)
        for group,entries in MOTION_GROUPS.items() for key,(name,txt,detail) in entries.items()}
CONNECTORS={}
for key,(item,source) in connectors.catalogue().items():
    register_svg(key,source)
    CONNECTORS[key]=item

PARTS=dict(screws=('Screws','Drive','Head profile',DRIVES,PROFILES),
           nuts=('Nuts','Nut type','',{**NUTS,**T_SLOTS},{}),
           washers=('Washers','Washer type','',WASHERS,{}),
           inserts=('Inserts','Top view','Side view',
                    {'heatset_nut.top':'Heat-set',**OLD_PARTS['inserts'][3]},
                    {'heatset_nut.side':'Center knurl','end_knurl.side':'End knurl',**{EARLY_INSERTS.get(k,k):v for k,v in OLD_PARTS['inserts'][4].items() if k!='heat'}}),
           motion=('Motion','Motion part','',{key:item['name'] for key,item in MOTION.items()},{}),
           connectors=('Connectors','Connector','',{key:item['name'] for key,item in CONNECTORS.items()},{}))
NAMES={k:v for row in PARTS.values() for opts in row[3:] for k,v in opts.items()}

def png(im):
    stream=io.BytesIO()
    im.save(stream,'PNG',dpi=(180,180))
    return 'data:image/png;base64,'+base64.b64encode(stream.getvalue()).decode('ascii')

@lru_cache(maxsize=1)
def catalogue():
    icons={key:icon_svg(key) for key in NAMES}
    return dict(icons=icons,parts=PARTS,oldParts=OLD_PARTS,paired=PAIRS,motion=MOTION,connectors=CONNECTORS,tSlots=list(T_SLOTS),earlierSlots=EARLY_SLOTS,earlierInserts=EARLY_INSERTS,layout=DEFAULTS,dots=DOTS)

def validate(d):
    if not isinstance(d,dict) or not isinstance(d.get('part'),str) or d['part'] not in PARTS: raise ValueError('Choose a hardware type.')
    part=d['part']
    art='v2' if d.get('legacy') is True else d.get('art','alch')
    if art not in ('v2','alch'):raise ValueError('Choose a valid icon set.')
    if art=='v2' and part not in OLD_PARTS:raise ValueError('Choose a valid hardware type.')
    options=(OLD_PARTS if art=='v2' else PARTS)[part]
    view=d.get('view','both')
    if view not in ('both','top','side'):raise ValueError('Choose a valid view.')
    for k,i in [('front',3),('side',4)]:
        if art=='alch' and isinstance(d.get(k),str):
            if part=='nuts' and k=='front' and d[k] in EARLY_SLOTS:continue
            if part=='inserts' and k=='side' and d[k] in EARLY_INSERTS:continue
        if d.get(k) is not None and (not isinstance(d[k],str) or d[k] not in options[i]): raise ValueError('Choose a valid icon.')
    if part=='connectors' and CONNECTORS.get(d.get('front'),{}).get('mixed'):view='both'
    if type(d.get('tape'))!=int or d['tape'] not in DOTS:raise ValueError('Choose a tape width.')
    if type(d.get('length'))!=int or not 26<=d['length']<=150:raise ValueError('Length must be 26 to 150 mm.')
    txt=d.get('text','')
    if not isinstance(txt,str) or len(txt)>60 or any(ord(c)<32 for c in txt):raise ValueError('Use one line of up to 60 characters.')
    if not (txt.strip() or d.get('front') or d.get('side')): raise ValueError('Enter text or choose an icon.')
    return dict(part=part,art=art,view=view,front=d.get('front'),side=d.get('side'),text=txt.strip(),length=d['length'],tape=d['tape'],
                layout=checked_layout(d.get('layout',{})),legacy=d.get('legacy') is True)

@lru_cache(maxsize=160)
def font(pt):return ImageFont.truetype(FONT,pt)
@lru_cache(maxsize=300)
def lettering(text,limit,h):
    if not text:return None
    low,high=7,round(h*38/32)
    result=None
    while low<=high:
        pt=(low+high)//2
        f=font(pt)
        x,y,X,Y=f.getbbox(text)
        if X-x>limit+5 or Y-y>h+3: high=pt-1;continue
        tile=Image.new('L',(X-x+4,Y-y+4),0)
        ImageDraw.Draw(tile).text((2-x,2-y),text,font=f,fill=255)
        tile=tile.point(lambda p:255 if p>=120 else 0,'1')
        rect=tile.getbbox()
        if not rect:raise ValueError('Text is empty or unsupported.')
        tile=tile.crop(rect)
        if tile.width>limit or tile.height>h: high=pt-1
        else: result=tile;low=pt+1
    if not result or result.height<6: raise ValueError('Text is too small. Shorten it or increase the label length.')
    return result

def legacy_render(d):
    # Only for queue entries saved before per-label formatting existed.
    width=round(d['length']*180/25.4)-2*MARGIN
    height=DOTS[d['tape']]
    # Keep both views balanced as labels get shorter or tape gets wider.
    keys=[key for key in (d['front'],d['side']) if key]
    factor=sum(1 if k==d['front'] else 46/32 for k in keys)
    factor+=.219*(len(keys)==2)+.313*bool(keys and d['text'])
    budget=width*(.49 if d['text'] and keys else 1)
    h=min(height,int(budget/factor)) if keys else height
    while True:
        glyphs=[old_symbol(key,h) for key in keys]
        gap=round(h*7/32) if len(keys)==2 else 0
        lead=round(h*10/32) if keys and d['text'] else 0
        available=width-sum(g.width for g in glyphs)-gap-lead
        if available>=0:break
        h-=1
    typeh=min(height,round(h*1.14)) if keys else height
    txt=lettering(d['text'],available,typeh)
    im=Image.new('1',(width,height),0)
    x=(available-(txt.width if txt else 0))//2
    for n,g in enumerate(glyphs):
        if n:x+=gap
        im.paste(g,(x,(height-h)//2));x+=g.width
    if txt:im.paste(txt,(x+lead,(height-txt.height)//2))
    return im

# Physical dimensions are rounded once to 180-dpi dots. A null height follows the tape.
DPM=180/25.4
DEFAULTS=dict(textHeight=None,iconHeight=None,endPad=2,edgePad=0,iconGap=None,textGap=1.4,
              horizontal='center',vertical='middle',face='auto',arrange='row')
FONTS={'standard':FONT,
       'narrow':'/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf',
       'condensed':'/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf'}

def checked_layout(raw):
    if not isinstance(raw,dict):raise ValueError('Invalid layout settings.')
    layout={**DEFAULTS,**raw}
    for key,lo,hi in [('textHeight',1,18.1),('iconHeight',1,18.1),('endPad',2,10),
                      ('edgePad',0,8),('iconGap',0,8),('textGap',0,8)]:
        val=layout[key]
        if val is None and key in ('textHeight','iconHeight','iconGap'):continue
        if type(val) not in (int,float) or not lo<=val<=hi:
            pretty={'endPad':'End padding','edgePad':'Vertical padding','iconGap':'Icon gap',
                    'textGap':'Text gap','textHeight':'Text height','iconHeight':'Icon height'}
            raise ValueError(f'{pretty[key]} must be between {lo} and {hi} mm.')
    for key,values in [('horizontal',('left','center','right')),('vertical',('top','middle','bottom')),
                       ('face',('auto',*FONTS)),('arrange',('row','stack'))]:
        if layout[key] not in values:raise ValueError('Invalid layout option.')
    return {k:layout[k] for k in DEFAULTS}

@lru_cache(maxsize=60)
def _master(text,face):
    """Render the font outlines at a fixed high resolution for precise ink height."""
    f=ImageFont.truetype(FONTS[face],192)
    x,y,X,Y=f.getbbox(text)
    layer=Image.new('L',(X-x+4,Y-y+4),0)
    ImageDraw.Draw(layer).text((2-x,2-y),text,font=f,fill=255)
    rect=layer.getbbox()
    if not rect:raise ValueError('Enter printable text.')
    return layer.crop(rect)

@lru_cache(maxsize=256)
def fit_text(text,requested,room,face):
    # Try a narrower face before reducing the requested height. Bound compression
    # to keep letters legible, with a tighter limit for standard and narrow.
    choices=list(FONTS) if face=='auto' else [face]
    best=None
    for name in choices:
        outline=_master(text,name)
        ratio=outline.width/outline.height
        min_scale=.78 if name=='condensed' else .91
        size=min(requested,int(room/(min_scale*ratio)))
        if best is None or size>best[0]:
            best=(size,name,ratio,outline)
        if size==requested:break
    size,name,ratio,outline=best
    if size<6:raise ValueError('Too little space for text. Reduce spacing or lengthen the label.')
    width=min(room,round(size*ratio))
    # Preserve the physical 6 mm proof exactly, including the font hinting.
    if name=='standard' and size==27:
        old=lettering(text,room,32)
        if old.height==size:return old,name
    gray=outline.resize((max(1,width),size),Image.Resampling.LANCZOS)
    bits=gray.point(lambda v:255 if v>=115 else 0,'1')
    box=bits.getbbox()
    if not box:raise ValueError('Try larger text.')
    return bits.crop(box),name

def compose(raw):
    d=validate(raw)
    if d.get('legacy'):
        return legacy_render(d),{}
    opts=d['layout']
    width=round(d['length']*DPM)-2*MARGIN
    height=DOTS[d['tape']]
    pad=max(0,round(opts['endPad']*DPM)-MARGIN)
    inset=round(opts['edgePad']*DPM)
    inner=width-2*pad
    high=height-2*inset
    if high<7:raise ValueError('Reduce vertical padding to leave at least 1 mm for ink.')
    text=d['text']
    keys=[key for key in (d['front'],d['side']) if key]
    old=d['art']=='v2'
    # Preserve the spacing in each paired SVG. The alternative controls
    # operate on the original contours either side of the inter-view gap.
    native=opts['arrange']=='row' and opts['iconGap'] is None
    if not old and native and d['front']=='heatset_nut.top' and d['side'] in ('heatset_nut.side','end_knurl.side'):
        keys=[d['side'].split('.')[0]]
    if not old and d['front'] in PAIRS:
        key=d['front']
        if d['view']!='both':
            keys=[key+'.'+d['view']]
        elif not native:
            keys=[key+'.top',key+'.side']
    stack=opts['arrange']=='stack' and len(keys)==2
    gap=round((1 if opts['iconGap'] is None else opts['iconGap'])*DPM) if len(keys)==2 else 0
    lead=round(opts['textGap']*DPM) if text and keys else 0
    icon_limit=(high-gap)//2 if stack else high
    def icon_width(size):
        if old:widths=[size if k==d['front'] else round(46*size/32) for k in keys]
        else:widths=[symbol_width(k,size) for k in keys]
        return max(widths) if stack else sum(widths)+gap
    icon_size=0
    auto=opts['iconHeight'] is None
    if keys:
        grid=CONNECTORS.get(d['front'],{}).get('grid',1)
        target=icon_limit if auto else round(opts['iconHeight']*DPM)
        icon_size=min(target,icon_limit)
        # Retain useful room for type on short labels without capping its height.
        budget=inner-lead
        if text:
            min_text=max(8,round(.8*len(text)*6))
            fraction=.39 if stack else .44
            if not old and d['part'] in ('nuts','inserts','motion','connectors') and not stack:
                fraction=.61 if len(text)<=3 else .50
            # Round the soft width limit up to a full grid unit so a single
            # dot of overflow doesn't shrink a 12-pin housing by a third.
            cap=math.ceil(round(inner*fraction)/grid)*grid
            budget=min(budget-min_text,cap) if auto else budget-min_text
        while icon_size>=7 and icon_width(icon_size)>budget:icon_size-=1
        if icon_size<7:raise ValueError('Too little space for icons. Reduce padding or gaps, or extend the label.')
        if auto and text:
            # Give type a little extra room when a wide tape has a short label.
            # A user-set text height gets priority over automatic icon size.
            desired=min(high,round(opts['textHeight']*DPM) if opts['textHeight'] else round(high*27/32))
            narrowest='condensed' if opts['face']=='auto' else opts['face']
            master=_master(text,narrowest)
            need=math.ceil(desired*master.width/master.height*(.78 if narrowest=='condensed' else .91))
            floor=14 if opts['textHeight'] else max(10,round(.78*min(38,icon_size)))
            floor=min(icon_size,math.ceil(floor/grid)*grid)
            while icon_size>floor and inner-icon_width(icon_size)-lead<need:
                icon_size-=1
        # Keep repeating cells on whole printer dots, as in the web renderer.
        if icon_size>=2*grid:
            icon_size-=icon_size%grid
    draw=old_symbol if old else symbol
    icons=[draw(key,icon_size) for key in keys]
    group_width=icon_width(icon_size) if icons else 0
    group_height=icon_size*2+gap if stack else icon_size
    txt=None
    face=None
    if text:
        target_text=round(high*27/32) if opts['textHeight'] is None else round(opts['textHeight']*DPM)
        txt,face=fit_text(text,min(target_text,high),inner-group_width-lead,opts['face'])
    ty=txt.height if txt else 0
    block_width=group_width+lead+(txt.width if txt else 0)
    block_height=max(group_height,ty)
    slack_x=inner-block_width
    slack_y=high-block_height
    if min(slack_x,slack_y)<0:raise ValueError('The design exceeds the print area.')
    x=pad+{'left':0,'center':slack_x//2,'right':slack_x}[opts['horizontal']]
    y=inset+{'top':0,'middle':slack_y//2,'bottom':slack_y}[opts['vertical']]
    im=Image.new('1',(width,height),0)
    ix,iy=x,y+(block_height-group_height)//2
    for glyph in icons:
        if stack:
            im.paste(glyph,(ix+(group_width-glyph.width)//2,iy))
            iy+=icon_size+gap
        else:
            im.paste(glyph,(ix,iy))
            ix+=glyph.width+gap
    if txt:im.paste(txt,(x+group_width+lead,y+(block_height-ty)//2))
    info=dict(textDots=ty,iconDots=icon_size,face=face,printable=height,
              textLimited=bool(text and ty<target_text-1),
              iconLimited=bool(keys and not auto and icon_size<target-1),
              left=x+MARGIN,top=y,contentWidth=block_width,contentHeight=block_height,
              freeX=slack_x,freeY=slack_y)
    return im,info

def render(raw):
    return compose(raw)[0]

def paper_height(tape):
    # Keep the original measured 6 mm proof at 42 rows.
    return 42 if tape==6 else round((3.5 if tape==4 else tape)*DPM)

def preview(d):
    im,metrics=compose(d)
    height=paper_height(d['tape'])
    paper=Image.new('1',(im.width+MARGIN*2,height),1)
    paper.paste(0,(MARGIN,(height-im.height)//2,MARGIN+im.width,(height-im.height)//2+im.height),im)
    return dict(src=png(paper),dots=im.height,width=paper.width,height=paper.height,metrics=metrics)

def encode(im,tape,first,last,hold):
    """PT-P710BT Raster Command Reference, parts 2, 4 and 5. One page."""
    if im.height!=DOTS[tape]:raise ValueError('Incorrect raster height.')
    data=bytearray()
    if first: data.extend(bytes(100)+b'\x1b@')
    data.extend(b'\x1bia\x01\x1bi!\x00')
    data.extend(b'\x1biz'+struct.pack('<BBBBIBB',4,0,tape,0,im.width,int(not first),0))
    data.extend(b'\x1biM\x40\x1biK'+bytes([0 if hold else 8]))
    data.extend(b'\x1bid'+struct.pack('<H',MARGIN)+b'M\x00')
    head=Image.new('1',(im.width,128),0)
    head.paste(im,(0,(128-im.height)//2))
    rows=head.transpose(Image.Transpose.TRANSPOSE).tobytes()
    for j in range(0,len(rows),16):data.extend(b'G\x10\x00'+rows[j:j+16])
    data.append(26 if last else 12)
    return bytes(data)
