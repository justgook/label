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
        for family in ('xh','ph','zh'):
            self.assertNotEqual(vectors.RATIOS[f'cx_{family}_header_2'], vectors.RATIOS[f'cx_{family}_header_4'])
            self.assertNotIn('Pins', labels.CONNECTORS[f'cx_{family}_socket']['options'])
        for family in ('xt30','xt60','mf_crimp','sm_crimp'):
            male, female = [f'cx_{family}_{sex}' for sex in 'MF']
            self.assertNotEqual(vectors.SOURCES[male].split(b'<path')[1:], vectors.SOURCES[female].split(b'<path')[1:])
        for key in ('cx_mf_F_3','cx_xt60_7','allen','<svg>'):
            with self.assertRaises(ValueError):
                labels.validate(dict(part='connectors', front=key, text='test', length=35, tape=6))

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
