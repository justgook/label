"""One USB owner at a time. Never resend a page after an ambiguous response."""
import ctypes as c
from ctypes.util import find_library
from contextlib import contextmanager
import glob, time

class DeviceError(Exception): pass

def library():
    files=sorted(glob.glob('/nix/store/*-libusb-1.*/lib/libusb-1.0.dylib'),reverse=True)
    for name in files+['/opt/homebrew/lib/libusb-1.0.dylib',find_library('usb-1.0')]:
        if not name:continue
        try:return c.CDLL(name)
        except OSError:pass
    raise DeviceError('Missing libusb on this Mac.')

lib=library()
p,i,b,w=c.c_void_p,c.c_int,c.c_ubyte,c.c_ushort
def fn(name,result,*args):
    method=getattr(lib,'libusb_'+name)
    method.argtypes,method.restype=args,result
    return method
error_name=fn('error_name',c.c_char_p,i)
init=fn('init',i,c.POINTER(p))
finish=fn('exit',None,p)
usbopen=fn('open_device_with_vid_pid',p,p,w,w)
close=fn('close',None,p)
claim=fn('claim_interface',i,p,i)
release=fn('release_interface',i,p,i)
transfer=fn('bulk_transfer',i,p,b,p,i,c.POINTER(i),c.c_uint)

def check(ret):
    if ret<0:
        msg={-3:'Allow USB access to this Mac, then reconnect.',-4:'Cube disconnected. Check the USB cable.',
             -6:'The Cube is busy. Close other label software and retry.',-7:'The Cube took too long to respond.'}
        raise DeviceError(msg.get(ret,'USB connection failed ('+error_name(ret).decode()+').'))

def examine(frame):
    if len(frame)!=32 or frame[:3]!=b'\x80\x20B': raise DeviceError('Unexpected printer reply.')
    for pos,bit,msg in [(8,1,'Insert a tape cassette.'),(8,2,'Replace the empty cassette.'),(8,4,'Check for a cutter jam.'),
            (8,8,'Charge the printer battery.'),(8,64,'Check the power adapter.'),(9,1,'Check the tape width.'),
            (9,16,'Close the cassette cover.'),(9,32,'Printer cooling down. Try again shortly.')]:
        if frame[pos]&bit: raise DeviceError(msg)
    if frame[8] or frame[9] or frame[18] in (2,4):raise DeviceError('Check the printer power light and tape.')
    return frame

@contextmanager
def connect():
    context=p()
    check(init(c.byref(context)))
    try:
        handle=usbopen(context,0x04f9,0x20af)
        if not handle:raise DeviceError('Turn on the PT-P710BT and connect its USB data cable.')
        try:
            check(claim(handle,0))
            try:yield Cube(handle)
            finally:release(handle,0)
        finally:close(handle)
    finally:finish(context)

colors={1:'White',2:'Other',3:'Clear',4:'Red',5:'Blue',6:'Yellow',7:'Green',8:'Black',9:'Clear',10:'Gold',
        32:'Matte white',33:'Matte clear',34:'Silver',35:'Gold',36:'Silver',65:'Yellow',98:'Blue'}
class Cube:
    def __init__(self,handle):self.handle=handle
    def write(self,data):
        n=i()
        check(transfer(self.handle,2,data,len(data),c.byref(n),12000))
        if n.value!=len(data):raise DeviceError('Incomplete USB transfer.')
    def read(self):
        n=i()
        buf=c.create_string_buffer(64)
        ret=transfer(self.handle,0x81,buf,len(buf),c.byref(n),1000)
        if ret==-7:return []
        check(ret)
        return [examine(buf.raw[j:min(j+32,n.value)]) for j in range(0,n.value,32)]
    def status(self):
        self.write(b'\x1biS')
        end=time.monotonic()+4
        while time.monotonic()<end:
            for frame in self.read():
                if frame[18]==0:
                    if frame[19]!=0:raise DeviceError('Printer is busy. Wait until it is idle.')
                    if frame[11] not in (1,3) or frame[24] in (240,241,255) or frame[10] not in (4,6,9,12,18,24):
                        raise DeviceError('Load a standard TZe label cassette for automatic cutting.')
                    ink,paper=colors.get(frame[25]),colors.get(frame[24])
                    colour=f'{ink} on {paper.lower()}' if ink and paper else 'TZe tape'
                    return dict(online=True,tape=frame[10],colour=colour)
        raise DeviceError('No status reply. Reconnect the printer and try again.')
    def send(self,page):
        self.write(page)
        complete=idle=False
        deadline=time.monotonic()+45
        while time.monotonic()<deadline:
            for frame in self.read():
                if frame[18]==1:complete=True
                if complete and frame[18]==6 and frame[19]==0:idle=True
            if complete and idle:return
        raise DeviceError('Print status uncertain. Check the tape before printing again.')
