"""One local SVG source for each hardware drawing, at any tape width."""
import base64, glob, io, shutil, subprocess
from functools import lru_cache
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image, ImageOps

ROOT=Path(__file__).with_name('artwork')
ET.register_namespace('', 'http://www.w3.org/2000/svg')
RESVG=shutil.which('resvg') or next(iter(sorted(glob.glob('/nix/store/*-resvg-*/bin/resvg'),
                                             key=lambda f:Path(f).parts[-3].split('-')[-1],reverse=True)),None)
KEYS={'set-screw':'set','button-head':'button','socket-cap':'cap','countersunk':'flat','hex-head':'bolt',
      'hex-flange':'flange','round-insert':'roundNut','heat-set-insert':'heatset_nut','phillips':'phil',
      'pozidriv':'pozi','robertson':'square','external-hex':'external','hex-socket':'allen'}
SOURCES={}
RATIOS={}
PAIRS=[]

def register(key,svg):
    x,y,w,h=map(float,ET.fromstring(svg).attrib['viewBox'].replace(',',' ').split())
    if not w>0 or not h>0:raise ValueError(f'Check the SVG viewBox for {key}.')
    SOURCES[key]=svg
    RATIOS[key]=w/h

def load(file):
    key=KEYS.get(file.stem,file.stem.replace('-','_'))
    register_svg(key,file.read_bytes())

def register_svg(key,source):
    register(key,source)
    doc=ET.fromstring(source)
    if {el.get('id') for el in doc if 'data-box' in el.attrib} >= {'top','side'}:
        PAIRS.append(key)
        # Keep each projection independently scalable for single / stacked views.
        # The original document supplies the native side-by-side spacing.
        for view in ('top','side'):
            root=ET.fromstring(source)
            for el in list(root):
                if el.get('id')==view:root.set('viewBox',el.attrib['data-box'])
                elif el.get('id') in ('top','side'):root.remove(el)
            register(key+'.'+view,ET.tostring(root,encoding='utf-8'))

for file in sorted(ROOT.glob('*/*.svg')):load(file)
register('lockNut',SOURCES['flange_nut.top'])
register('nut',SOURCES['regular_nut.top'])

def icon_svg(key):
    return 'data:image/svg+xml;base64,'+base64.b64encode(SOURCES[key]).decode('ascii')

def symbol_width(key,height):
    return max(1,round(height*RATIOS[key]))

@lru_cache(maxsize=256)
def symbol(key,h):
    """Render from the vector master at the requested size before 1-bit conversion."""
    if not RESVG:raise ValueError('Install resvg, then reopen Labelbench to render SVG artwork.')
    w=symbol_width(key,h)
    scale=8 if h<=50 else 4
    try:
        result=subprocess.run([RESVG,'--skip-system-fonts','--background','white',
                               '--resources-dir',str(ROOT),'--height',str(h*scale),'-','-c'],
                              input=SOURCES[key],capture_output=True,check=True,timeout=4)
        with Image.open(io.BytesIO(result.stdout)) as rgba:
            ink=ImageOps.invert(rgba.convert('L')).resize((w,h),Image.Resampling.LANCZOS)
    except (OSError,subprocess.SubprocessError) as e:
        raise ValueError(f'Could not render the {key} SVG.') from e
    mask=ink.point(lambda v:255 if v>=128 else 0,'1')
    if not mask.getbbox():raise ValueError('Icon is too small. Increase its height.')
    return mask
