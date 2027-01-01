"""Cross-check the browser encoder against the Mac driver with no hardware attached."""
import base64
import itertools
import json
from pathlib import Path
import shutil
import subprocess
import unittest

import labels
from PIL import Image

class BrowserRaster(unittest.TestCase):
    @unittest.skipUnless(shutil.which('node'), 'Node.js required for browser tests')
    def test_browser_pages(self):
        cases, expected = [], []
        for tape, height in labels.DOTS.items():
            for width in (156,220,1035):
                # Asymmetric marks cover all head bits, edges and feed positions.
                ink = bytes(int((x*13+y*7)%29 < 11) for y in range(height) for x in range(width))
                mask = Image.frombytes('L',(width,height),ink).point(lambda n: 255 if n else 0,'1')
                for first,last,hold in itertools.product((False,True),repeat=3):
                    cases.append([tape,width,base64.b64encode(ink).decode(),first,last,hold])
                    page = labels.encode(mask,tape,first,last,hold)
                    expected.append(base64.b64encode(page).decode())
        script = """
        const usb=require('./dist/usb.js');
        const cases=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
        const outputs=cases.map(([tape,width,bits,...flags])=>{
          const ink=Buffer.from(bits,'base64');
          return Buffer.from(usb.encode({tape,width,ink},...flags)).toString('base64');
        });
        process.stdout.write(JSON.stringify(outputs));
        """
        raw = subprocess.check_output(['node','-e',script],input=json.dumps(cases),text=True,
                                      cwd=Path(__file__).parent)
        actual = json.loads(raw)
        self.assertEqual(len(actual),len(cases))
        for idx, (a,b) in enumerate(zip(actual,expected)):
            self.assertTrue(a == b, f'Different printer bytes for case {idx}')
