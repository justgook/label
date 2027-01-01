"""Catalogue checks for GitHub Actions and print-dot checks for local development."""
import unittest
import sys
from xml.etree import ElementTree
import labels
import vectors

class ConnectorTests(unittest.TestCase):
    def test_variants(self):
        seen = set()
        self.assertEqual(list(labels.PARTS)[5], 'connectors')
        for key, item in labels.CONNECTORS.items():
            combination = (item['family'], tuple(item['options'].items()))
            self.assertNotIn(combination, seen)
            seen.add(combination)
            design = dict(part='connectors', front=key, text=item['text'], length=35, tape=6)
            self.assertEqual(labels.validate(design)['front'], key)
            self.assertIn(key, labels.catalogue()['icons'])
            if key in vectors.PAIRS:
                for view in ('top', 'side'):
                    self.assertGreater(vectors.RATIOS[key+'.'+view], 0)
        self.assertTrue({'xh','ph','zh','sm','mf','xt30','xt60','fork','ring'} <= {f for f,_ in seen})

    def test_parameters(self):
        for family in ('xh','ph','zh','mx'):
            self.assertNotEqual(vectors.RATIOS[f'cx_{family}_header_2'], vectors.RATIOS[f'cx_{family}_header_4'])
            self.assertNotIn('Pins', labels.CONNECTORS[f'cx_{family}_socket']['options'])
        for family in ('xt30','xt60','mf_crimp','sm_crimp'):
            male, female = [f'cx_{family}_{sex}' for sex in 'MF']
            self.assertNotEqual(vectors.SOURCES[male].split(b'<path')[1:], vectors.SOURCES[female].split(b'<path')[1:])
        for key in ('cx_mf_F_3','cx_xt60_7','allen','<svg>'):
            with self.assertRaises(ValueError):
                labels.validate(dict(part='connectors', front=key, text='test', length=35, tape=6))

    def test_dupont_housings(self):
        for n in range(1,13):
            key = f'cx_dupont_{n}'
            self.assertEqual(labels.CONNECTORS[key]['text'], f'DP {n}P')
            self.assertNotIn(key, vectors.PAIRS)
            svg = ElementTree.fromstring(vectors.SOURCES[key])
            self.assertEqual(len(svg.findall('.//{*}path')), 1)
            self.assertEqual(svg.find('.//{*}path').get('d').count('M'), n+1)
            self.assertEqual(vectors.symbol_width(key, 32), 8+24*n)

    @unittest.skipUnless(sys.platform == 'darwin' and vectors.RESVG, 'Mac print renderer')
    def test_dupont_print_spacing(self):
        for n in range(1,13):
            key = f'cx_dupont_{n}'
            for tape in (6,12):
                with self.subTest(pins=n, tape=tape):
                    im, metrics = labels.compose(dict(part='connectors', front=key,
                        text=f'DP {n}P', length=35, tape=tape, view='side'))
                    # Even a draft saved with the old side view uses one face.
                    height = metrics['iconDots']
                    gap = height//4
                    self.assertEqual(height, 4*gap)
                    self.assertGreaterEqual(gap, 3)
                    left = metrics['left'] - labels.MARGIN
                    width = (3*n+1)*gap
                    icon = im.crop((left,0,left+width,im.height))
                    icon = icon.crop(icon.getbbox())
                    self.assertEqual(icon.size, (width,height))
                    solid = '1'*width
                    cut = '1'*gap + ('0'*(2*gap) + '1'*gap)*n
                    rows = [''.join('1' if icon.getpixel((x,y)) else '0' for x in range(width))
                            for y in range(height)]
                    self.assertEqual(rows, [solid]*gap + [cut]*(2*gap) + [solid]*gap)

    def test_jst_socket_faces(self):
        for n in range(2,13):
            for family in ('xh','ph','zh'):
                key = f'cx_{family}_housing_{n}'
                self.assertEqual(labels.CONNECTORS[key]['text'], f'{family.upper()} {n}P F')
                self.assertNotIn(key, vectors.PAIRS)
                svg = ElementTree.fromstring(vectors.SOURCES[key])
                paths = svg.findall('.//{*}path')
                self.assertEqual(len(paths), 1)
                self.assertEqual(paths[0].get('d').count('M'), 1 + 2*n)
                for header in ('header','angle'):
                    self.assertIn(f'cx_{family}_{header}_{n}', vectors.PAIRS)

    @unittest.skipUnless(vectors.RESVG, 'SVG renderer')
    def test_jst_face_matches_sm_without_wings(self):
        for n in range(2,13):
            sm = vectors.symbol(f'cx_sm_F_{n}.top', 32)
            center = sm.crop((6, 0, sm.width-6, 32))
            for family in ('xh','ph','zh'):
                face = vectors.symbol(f'cx_{family}_housing_{n}', 32)
                self.assertEqual(face.size, center.size)
                self.assertEqual(face.tobytes(), center.tobytes())

    def test_sm_housings(self):
        def path(key, view):
            return ElementTree.fromstring(vectors.SOURCES[key+'.'+view]).find('.//{*}path').get('d')

        for sex, contact in [('F','Female'), ('M','Male')]:
            profile = path(f'cx_sm_{sex}_2', 'side')
            self.assertNotEqual(profile, path(f'cx_mf_{sex}_2', 'side'))
            for n in range(2,13):
                key = f'cx_sm_{sex}_{n}'
                self.assertEqual(labels.CONNECTORS[key]['text'], f'SM {n}P {sex}')
                self.assertEqual(labels.CONNECTORS[key]['options']['Contact'], contact)
                self.assertEqual(path(key, 'side'), profile)
                # Body, two tabs or a single latch, and two details per contact.
                self.assertEqual(path(key, 'top').count('M'), 1 + (2 if sex=='F' else 1) + 2*n)

    @unittest.skipUnless(vectors.RESVG, 'SVG renderer')
    def test_sm_locking_features(self):
        # Check the small printed silhouettes as well as the SVG geometry.
        for height in (24,32):
            female = vectors.symbol('cx_sm_F_5.side', height)
            male = vectors.symbol('cx_sm_M_5.side', height)
            # A horizontal slice crosses two free clips with a body in between.
            y = height//3
            row = [bool(female.getpixel((x,y))) for x in range(female.width)]
            self.assertEqual(sum(a and not b for a,b in zip(row, [False]+row)), 3)
            # A vertical slice through the raised lever crosses air before the shell.
            x = male.width*2//3
            self.assertTrue(male.getpixel((x,height//8)))
            self.assertFalse(male.getpixel((x,height//4)))
            self.assertTrue(male.getpixel((x,height//2)))

    def test_picoblade(self):
        self.assertEqual(labels.CONNECTORS['cx_mx_housing_2']['text'], 'MX1.25 2P F')
        self.assertEqual(labels.CONNECTORS['cx_mx_header_2']['text'], 'MX1.25 2P M')
        for n in range(2,16):
            housing, header, angle = (f'cx_mx_{part}_{n}' for part in ('housing','header','angle'))
            for key in (housing, header, angle):
                self.assertIn(key, vectors.PAIRS)
                self.assertEqual(labels.CONNECTORS[key]['options']['Pins'], str(n))
            def path(key, view):
                return ElementTree.fromstring(vectors.SOURCES[key+'.'+view]).find('.//{*}path').get('d')
            self.assertEqual(path(header,'top'), path(angle,'top'))
            self.assertNotEqual(path(header,'side'), path(angle,'side'))
            self.assertNotEqual(path(housing,'top'), path(header,'top'))
            self.assertEqual(path(header,'top').count('M'), 2 + (1 if n <= 3 else 2) + n)

    def test_xt_mixed_faces(self):
        def paths(key):
            root = ElementTree.fromstring(vectors.SOURCES[key])
            return [p.get('d') for p in root.findall('.//{*}path')]

        # The editor picks the first matching design when changing contact.
        choices = [key for key, item in labels.CONNECTORS.items()
                   if item['family']=='xt30' and item['options']['Variant']=='2+2' and item.get('mixed')]
        self.assertEqual(choices, ['cx_xt30_2p2_FM_face', 'cx_xt30_2p2_FM'])
        single, pair = choices
        self.assertEqual(labels.CONNECTORS[single]['options'],
                         {'Variant':'2+2', 'Contact':'Mixed F/M', 'Icon':'Single face'})
        self.assertEqual(labels.CONNECTORS[pair]['options']['Icon'], 'Both faces')
        self.assertNotIn(single, vectors.PAIRS)
        self.assertEqual(paths(single), [paths('cx_xt30_2p2_M')[0]])
        for key in choices:
            self.assertEqual(labels.CONNECTORS[key]['text'], 'XT30 2+2 F/M')
        for sex in 'FM':
            self.assertNotEqual(paths('cx_xt30_2p2_'+sex)[0], paths('cx_xt30_'+sex)[0])
        for prefix in ('cx_xt30_', 'cx_xt30_2p2_', 'cx_xt60_'):
            key = prefix+'FM'
            self.assertTrue(labels.CONNECTORS[key]['mixed'])
            self.assertEqual(paths(key), [paths(prefix+sex)[0] for sex in 'FM'])
            design = dict(part='connectors', front=key, view='side', length=35, tape=6)
            self.assertEqual(labels.validate(design)['view'], 'both')
            self.assertEqual(labels.validate(dict(design, front=prefix+'F'))['view'], 'side')

    @unittest.skipUnless(sys.platform == 'darwin' and vectors.RESVG, 'Mac print renderer')
    def test_print_dots(self):
        for key, item in labels.CONNECTORS.items():
            with self.subTest(key=key):
                design = dict(part='connectors', front=key, text=item['text'], length=35, tape=6)
                im = labels.render(design)
                self.assertEqual(im.size, (220,32))
                self.assertTrue(im.getbbox())
                self.assertEqual(labels.encode(im,6,True,True,True)[-1], 26)

if __name__ == '__main__':
    unittest.main()
