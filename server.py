"""Labelbench. A loopback-only interface for the Brother PT-P710BT."""
import argparse, json, os, re, threading, time, urllib.request, subprocess
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from collections import OrderedDict
import labels, printer

ROOT=Path(__file__).resolve().parent/'dist'
files={'/':('index.html','text/html'),'/app.js':('app.js','text/javascript'),'/ui.css':('ui.css','text/css'),
       '/history.js':('history.js','text/javascript'),'/links.js':('links.js','text/javascript'),
       '/brand.svg':('brand.svg','image/svg+xml')}
usb=threading.Lock()
state=threading.RLock()
pending=None
history=OrderedDict()
device={'online':False}
held=False
def millimetres(width):return 3.5 if width==4 else width

def probe():
    global device
    if not usb.acquire(blocking=False):return
    try:
        with printer.connect() as cube:device=cube.status()
    except printer.DeviceError as exc:device={'online':False,'error':str(exc)}
    finally:usb.release()

def snapshot(job=None):
    with state:
        return dict(device=device,held=held,active=pending,job=history.get(job or pending))

def run_job(uid,pages,tape,hold):
    global pending,device,held
    attempted=False
    def update(**kw):
        with state:history[uid].update(**kw)
    try:
        with usb,printer.connect() as cube:
            device=cube.status()
            if tape!=device['tape']:
                raise ValueError(f"Load {millimetres(tape)} mm tape first. The Cube reports {millimetres(device['tape'])} mm.")
            for j,page in enumerate(pages):
                attempted=True
                cube.send(page)
                update(done=j+1)
            with state:held=hold
            update(status='success')
    except Exception as e:
        if isinstance(e,printer.DeviceError):device={'online':False,'error':str(e)}
        msg=str(e) if isinstance(e,(ValueError,printer.DeviceError)) else 'USB print failed.'
        if attempted:msg+=' Check the output before retrying. Some labels may have printed.'
        update(status='failed',error=msg)
    finally:
        with state:pending=None

def submit(payload):
    global pending
    uid=payload.get('id')
    if not isinstance(uid,str) or not re.fullmatch('[a-zA-Z0-9-]{12,64}',uid):raise ValueError('Missing print ID.')
    with state:
        if uid in history:return snapshot(uid)
        if pending:raise ValueError('Printer is busy with another job.')
    items=payload.get('items')
    hold=payload.get('hold')
    if type(hold)!=bool or not isinstance(items,list) or not 1<=len(items)<=99:raise ValueError('Choose 1–99 labels.')
    batch=[]
    for item in items:
        d=labels.validate(item)
        copies=item.get('copies',1)
        if type(copies)!=int or not 1<=copies<=99 or len(batch)+copies>99:raise ValueError('Use at most 99 labels per print job.')
        if batch and d['tape']!=batch[0]['tape']:raise ValueError('All labels must use the same tape width.')
        batch.extend([d]*copies)
    tape=batch[0]['tape']
    # Render the whole job before the first transfer. One job, one leader.
    pages=[labels.encode(labels.render(d),tape,j==0,j==len(batch)-1,hold) for j,d in enumerate(batch)]
    with state:
        if uid in history:return snapshot(uid)
        if pending:raise ValueError('Printer is busy with another job.')
        pending=uid
        history[uid]=dict(id=uid,status='printing',total=len(pages),done=0,hold=hold)
        if len(history)>128:history.popitem(last=False)
        threading.Thread(target=run_job,args=(uid,pages,tape,hold),daemon=False).start()
        return snapshot(uid)

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def handle_one_request(self):
        self.connection.settimeout(12)
        try:super().handle_one_request()
        except (BrokenPipeError,ConnectionResetError):pass
    def allowed(self):
        return self.headers.get('Host')==self.server.host and self.headers.get('Sec-Fetch-Site') not in ('cross-site','same-site')
    def send(self,data,code=200,mime='application/json'):
        if not isinstance(data,bytes):data=json.dumps(data).encode()
        self.send_response(code)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers();self.wfile.write(data)
    def do_GET(self):
        path=urlsplit(self.path).path
        if self.headers.get('Host')!=self.server.host:return self.send({},403)
        if path in files:
            name,mime=files[path]
            return self.send((ROOT/name).read_bytes(),mime=mime)
        if path=='/api/ping':return self.send(dict(app='Labelbench',version=1))
        if not self.allowed():return self.send({},403)
        if path=='/api/catalogue':return self.send(labels.catalogue())
        if path=='/api/state':
            if not pending:probe()
            return self.send(snapshot())
        if path.startswith('/api/job/'):return self.send(snapshot(path.split('/')[-1]))
        self.send({},404)
    def do_POST(self):
        global held
        if not self.allowed() or self.headers.get('Origin')!='http://'+self.server.host or self.headers.get_content_type()!='application/json':
            return self.send(dict(error='Open the local Labelbench page first.'),403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=100000:raise ValueError('Invalid request size.')
            payload=json.loads(self.rfile.read(n))
            if not isinstance(payload,dict):raise ValueError('Expected settings.')
            if self.path=='/api/preview':return self.send(labels.preview(payload))
            if self.path=='/api/print':return self.send(submit(payload))
            if self.path=='/api/released':
                with state:held=False
                return self.send(snapshot())
            self.send({},404)
        except (TypeError,ValueError,OverflowError) as e:self.send(dict(error=str(e)),400)
        except (BrokenPipeError,ConnectionResetError):pass
        except Exception as exc:
            print('Request error',repr(exc),flush=True)
            self.send(dict(error='Could not process this label. Check the settings.'),500)

def serve(port=7710,show=False):
    host=f'127.0.0.1:{port}'
    url='http://'+host+'/'
    try:server=ThreadingHTTPServer(('127.0.0.1',port),Handler)
    except OSError:
        with urllib.request.urlopen(url+'api/ping',timeout=2) as res:
            if json.load(res).get('app')!='Labelbench':raise RuntimeError('Port already in use')
        if show:subprocess.run(['/usr/bin/open',url],check=True)
        return
    server.host=host
    print('Labelbench running at '+url,flush=True)
    if show:subprocess.Popen(['/usr/bin/open',url])
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--open',action='store_true')
    serve(show=args.parse_args().open)
