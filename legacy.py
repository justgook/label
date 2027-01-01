"""Match the artwork of previously queued designs, including their original print dots."""
import math
from functools import lru_cache
from PIL import Image, ImageDraw

FACES=dict(allen='Hex socket',torx='Torx',phil='Phillips',slotted='Slotted',pozi='Pozidriv',
          square='Square',external='External hex',plain='Plain')
HEADS=dict(button='Button head',cap='Socket cap',flat='Countersunk',pan='Pan head',
           cheese='Cheese head',bolt='Hex head',flange='Hex flange',set='Set screw')
OLD_PARTS=dict(screws=('Screws','Drive','Head profile',FACES,HEADS),
           nuts=('Nuts','Top view','Side view',dict(nut='Hex',squareNut='Square',roundNut='Round',lockNut='Flanged',wing='Wing'),
                 dict(regular='Standard',thin='Jam nut',locking='Locknut',nutFlange='Flange nut',dome='Cap nut',wingSide='Wing nut')),
           washers=('Washers','Top view','Side view',dict(washer='Flat',fender='Fender',split='Split lock',star='Toothed'),
                  dict(thinWasher='Flat',thickWasher='Thick',spring='Spring',cup='Cup')),
           inserts=('Inserts','Top view','Side view',dict(knurl='Knurled',roundNut='Round',nut='Hex',lockNut='Flanged'),
                    dict(heat='Heat set',straight='Straight',flared='Flanged',standoff='Standoff')))
@lru_cache(maxsize=256)
def old_symbol(key,h):
    """Monochrome workshop symbols in a 32-unit drawing grid."""
    size=h/32
    side=key in HEADS or key in OLD_PARTS['nuts'][4] or key in OLD_PARTS['washers'][4] or key in OLD_PARTS['inserts'][4]
    width=round((46 if side else 32)*size)
    im=Image.new('1',(width,h),0)
    # Use the same centre sampling as the validated M3 button-head print.
    if key in ['allen','button']:
        for y in range(h):
            v=abs((y+.5)/size-16)
            for x in range(width):
                u=(x+.5)/size-.5
                if key=='allen':
                    a=abs(u-15.5)
                    ink=a*a+v*v<=256 and not (a<10 and a+math.sqrt(3)*v<=20)
                else:
                    ink=(u<9.5 and (u>=7.5 or ((u-8)/8.5)**2+(v/16)**2<=1)) or (u>=9.5 and v<8 and u+v<=51)
                if ink: im.putpixel((x,y),255)
        return im
    draw=ImageDraw.Draw(im)
    def p(x,y):return round(x*size-.5),round(y*size-.5)
    def box(a,b,c,d,fill=255,r=0):
        draw.rounded_rectangle((round(a*size),round(b*size),round(c*size)-1,round(d*size)-1),fill=fill,radius=round(r*size))
    def poly(pts,fill=255):draw.polygon([p(*a) for a in pts],fill=fill)
    def circ(r,fill=255,x=16,y=16):
        draw.ellipse((round((x-r)*size),round((y-r)*size),round((x+r)*size)-1,round((y+r)*size)-1),fill=fill)
    def radial(n,rad,start=0,fill=255,cx=16):
        poly([(cx+math.cos(start+2*math.pi*j/n)*(rad(j) if callable(rad) else rad),
               16+math.sin(start+2*math.pi*j/n)*(rad(j) if callable(rad) else rad)) for j in range(n)],fill)
    if key in FACES:
        circ(16)
        if key=='torx':
            circ(8.7,0)
            for j in range(6):
                a=j*math.pi/3
                circ(3.55,0,16+8.5*math.sin(a),16+8.5*math.cos(a))
        elif key in ('phil','pozi'):
            if key=='pozi':
                for f in [1,-1]:
                    draw.line([p(6,16+f*10),p(26,16-f*10)],fill=0,width=round(2*size))
            box(5,13,27,19,0);box(13,5,19,27,0)
        elif key=='square':box(8,8,24,24,0)
        elif key=='slotted':box(3,13,29,19,0)
        elif key=='external':
            box(0,0,32,32,0);radial(6,16.3,-math.pi/2)
    elif key in HEADS:
        poly([(8,8),(44,8),(46,10),(46,22),(44,24),(8,24)])
        if key=='cap': box(0,0,16,32,r=2)
        elif key=='flat':poly([(0,0),(3,0),(13,9),(13,23),(3,32),(0,32)])
        elif key=='pan':box(0,0,17,32,r=8);box(8,0,13,32);box(13,0,19,8,0);box(13,24,19,32,0)
        elif key=='cheese': box(0,1,11,31)
        elif key in ('bolt','flange'):
            poly([(0,5),(3,2),(12,2),(12,30),(3,30),(0,27)])
            box(0,8,12,10,0);box(0,22,12,24,0)
            if key=='flange':box(12,0,16,32)
        elif key=='set':
            box(0,6,40,26);box(0,12,7,20,0)
            for x in range(10,40,6):draw.line([p(x,6),p(x-5,26)],0,round(size*2))
    elif not side:
        if key=='nut':radial(6,16.5,-math.pi/2)
        elif key=='squareNut':box(1,1,31,31,r=2)
        elif key=='wing':
            circ(10);poly([(0,4),(12,10),(12,22),(0,28)]);poly([(32,4),(20,10),(20,22),(32,28)])
        elif key=='lockNut':circ(16);radial(6,14,0,0);radial(6,11.4)
        elif key in ('star','knurl'):
            n=24 if key=='star' else 32
            radial(n,lambda j:16 if j%2 else (12 if key=='star' else 13.5))
        else:circ(16)
        circ({'washer':8,'split':9,'fender':5,'star':7,'knurl':8,'wing':5}.get(key,6.5),0)
        if key=='split':box(14,0,18,10,0)
    elif key in OLD_PARTS['nuts'][4]:
        top,bot={'thin':(10,22),'dome':(15,31),'locking':(10,30),'nutFlange':(3,24)}.get(key,(4,28))
        if key=='dome':circ(15,x=23,y=15)
        if key=='locking':box(6,1,40,14,r=7)
        if key=='nutFlange':box(0,24,46,30,r=2)
        if key=='wingSide':
            poly([(0,1),(8,1),(23,19),(38,1),(46,1),(42,17),(30,24),(16,24),(4,17)])
            box(13,16,33,31,r=2)
        else:
            box(2,top,44,bot,r=3);box(11,top,13,bot,0);box(33,top,35,bot,0)
    elif key=='thinWasher':box(0,13,46,19)
    elif key=='thickWasher':box(0,10,46,22)
    elif key=='cup':poly([(0,8),(6,8),(14,17),(32,17),(40,8),(46,8),(34,23),(12,23)])
    elif key=='spring':poly([(0,12),(46,6),(46,14),(0,20)]);poly([(0,22),(22,19),(22,26),(0,30)])
    else:
        box(7,1,39,31,r=2)
        if key=='standoff':box(14,1,17,31,0);box(29,1,32,31,0)
        else:
            if key=='heat':box(7,13,39,19,0);box(11,13,35,19)
            if key=='flared':box(0,0,46,6)
            for x in range(10,37,6):
                draw.line([p(x,2 if key!='flared' else 7),p(x+4,12)],0,round(size*2))
                draw.line([p(x+4,20),p(x,30)],0,round(size*2))
    return im

