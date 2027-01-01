# Connector drawings

Choose **Connectors**, pick a family, then choose the part and size. The controls only show options for that part. A four-position JST XH header suggests **XH 4P**. Switching to its housing suggests **XH 4P F**. You can edit either text independently. Hover over the drawing or focus it with Tab to read its name.

- **M** means a male pin or tab. **F** means a female socket or receptacle. This refers to the metal contact. The plastic shell can look like the opposite gender.
- **JST SM** uses socket housings with two panel clips (SMP, **F**) and pin housings with a raised locking lever (SMR, **M**). The second drawing shows the female shell from above to make both wings visible, and the male shell from the side to show the lever.
- **JST XH, PH and ZH** female housings share the SM socket face without its side wings. Each pin has one opening and a notch below it. The label text identifies the series. PCB headers keep both views so you can distinguish straight and right-angle pins.
- **DuPont** housings (**DP 1P** through **DP 12P**) show a single black face with one square opening per pin. The border and the gaps between openings are equally wide.
- **CR** marks a loose crimp contact. **RA** means right angle. **MF3** abbreviates Micro-Fit 3.0.
- **MX1.25** identifies PicoBlade-style 1.25 mm parts. Choose **Molex PicoBlade** for a housing, a straight or right-angle PCB header, or a loose socket contact.
- **Face** and **Side** select one projection on a paired design. Use **Both** for the pair. A loose contact or lug has one silhouette.
- For **XT30**, choose **2-pin** or **2+2** under **Variant**. The 2+2 version has two power contacts and two smaller signal contacts.
- If you store both halves together, choose **Mixed F/M** under **Contact** for XT30 or XT60. For XT30 2+2, **Single face** shows the four pins at a larger size and keeps **XT30 2+2 F/M** as the text. Choose **Both faces** to show the socket and pin faces together. Standard XT30 and XT60 mixed labels always show both faces.
- Ring and fork terminals use the stud size. The U-shaped fork is also called an open spade. The adjacent quick disconnect uses the width of the blade. Bullet connectors use the contact diameter.

These are simplified identification marks for bins. The projections scale independently, and fine openings and pins are enlarged for narrow tape. Pin counts indicate the label options, not a manufacturer's complete ordering guide. Check the original drawings for dimensions, keying and mating parts.

## Sources

The [SVG generator](connectors.py) adapts the following NopSCADlib models by Chris Palmer and contributors. The adapted generator and its derived artwork are available under the [GPL version 3 or later](LICENSES/GPL-3.0.txt). The parametric outlines follow simplified projections of the original models.

- [Pin headers](https://github.com/nophead/NopSCADlib/blob/master/vitamins/pin_headers.scad) and [pin geometry](https://github.com/nophead/NopSCADlib/blob/master/vitamins/pin_header.scad) for JST XH, PH and ZH headers, pin strips and sockets
- [PCB components](https://github.com/nophead/NopSCADlib/blob/master/vitamins/pcb.scad) for the Molex KK header
- [Green terminal](https://github.com/nophead/NopSCADlib/blob/master/vitamins/green_terminal.scad) for the screw terminal block
- [Ring terminals](https://github.com/nophead/NopSCADlib/blob/master/vitamins/ring_terminal.scad) for the eyelet and barrel profile

The other silhouettes are new schematic drawings. The following references informed the family names, contact styles and shapes. Manufacturer drawings are not embedded.

- JST [XH](https://www.jst-mfg.com/product/pdf/eng/eXH.pdf), [PH](https://www.jst-mfg.com/product/pdf/eng/ePH.pdf), [ZH](https://www.jst-mfg.com/product/pdf/eng/eZH.pdf) and [SM](https://www.jst-mfg.com/product/pdf/eng/eSM.pdf) housings and crimp contacts
- HandsOn Technology [single-row DuPont housing drawing, page 2](https://handsontec.com/dataspecs/connector/Dupont%20Connector%20Kit.pdf#page=2) for the single row of square openings
- [Molex Micro-Fit 3.0 family index](https://www.molex.com/content/dam/molex/molex-dot-com/products/automated/en-us/salesdrawingpdf/430/43045/430450201_sd.pdf?inline=) for the dual-row housings and 43030 and 43031 contacts
- Molex PicoBlade [51021 housing](https://www.molex.com/content/dam/molex/molex-dot-com/products/automated/en-us/salesdrawingpdf/510/51021/510210500_sd.pdf), [53047 header](https://www.molex.com/content/dam/molex/molex-dot-com/products/automated/en-us/salesdrawingpdf/530/53047/530470260_sd.pdf) and [connector system](https://www.molex.com/content/dam/molex/molex-dot-com/en_us/pdf/datasheets/987651-3691.pdf) for the pin layout, lock windows and contact types
- [KiCad AMASS index](https://kicad.github.io/footprints/Connector_AMASS), [XT30U](https://www.rotorama.com/assets/docs/bae76e5fdfd79e5ff9e41b743533a9f2/47768-1/amass-xt30u-konektor-manual-en.pdf) and [XT60](https://www.tme.eu/Document/2d152ced3b7a446066e6c419d84bb460/XT60%20SPEC.pdf) drawings
- AMASS [XT30 (2+2)-F cable socket](https://www.china-amass.com/public/upload/20240608/620cb74a2ec5ac9f10e5a10cba8aa3e8.pdf) and [XT30PW (2+2)-M right-angle header](https://www.china-amass.com/public/upload/20240608/de5851c8aab643bce61911b73c16e601.pdf) for the 2+2 contact layout and profiles
- TE Connectivity [ring and spade terminals](https://www.te.com/en/products/terminals-splices/ring-terminals-and-spade-terminals.html) and [quick disconnects](https://www.te.com/en/product-735160.html)

## Editing

Each variant has a stable key, its suggested text, an ordered set of controls and one or two SVG paths. The print service accepts catalogued keys only. Reuse an existing key only for the same part and settings so old queues still print correctly. To inspect a vector without installing a CAD package, run the following in the project folder.

```sh
python3 -c 'import connectors, sys; sys.stdout.buffer.write(connectors.catalogue()["cx_mf_F_4"][1])' > micro-fit.svg
```
