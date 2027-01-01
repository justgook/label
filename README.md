# Labelbench

Design labels for Gridfinity bins with editable SVG artwork and a Brother PT-P710BT.

**[Open Labelbench](https://justgook.github.io/label/)** in desktop Chrome or Edge for direct printing over USB. The browser edition handles design, preview, printing and export without installing a server or Brother software.

## Print directly from the browser

1. Turn on the PT-P710BT and plug it into the computer with a USB data cable.
2. Click **Connect USB** and select the Brother PT-P710BT in the browser chooser. The app reads the tape status without feeding tape. Confirm the tape width, then check the preview.
3. Choose **Print now** or **Add to queue** and **Print queue**. Keep the tab open until the Cube reports completion. **Hold last label** works with both buttons.
4. Use **Refresh USB status** after changing the tape. **Disconnect** returns to export mode. Revoke USB permission in your browser’s site settings if needed.

[WebUSB](https://developer.chrome.com/docs/capabilities/usb) requires a supported browser and a secure page. Use the hosted HTTPS page or localhost. The chooser filters for Brother USB ID `04f9:20af`. The app claims the interface only while reading status or sending a job. If another tab, app or system driver has claimed the interface, wait for that job to finish or close the competing app. If a job is interrupted, check the tape and remove any completed copies from the queue before retrying.

Labelbench sends the preview dots directly to the Cube. The editor keeps drafts and queues in this browser. The browser and Mac queues are separate. Browser text can vary slightly with the fonts available on your device.

## Share or bookmark a design

Choose **Copy link** above the preview, or copy the browser address. Each valid preview updates the address in place. Back skips individual edits. A link opens the design in the editor, including hidden icon choices, text, dimensions and advanced layout. You can paste another link into the same tab while the Cube is connected.

- [XH 4P F](https://justgook.github.io/label/#label=cx_xh_housing_4) uses the catalogue text. Change the final `4` to `3` for the three-pin icon and text.
- [M3x10 button head](https://justgook.github.io/label/#label=allen&side=button&text=M3x10) uses the default 35 × 6 mm size. Append `&length=38&tape=9` for a 38 × 9 mm label.

The design follows `#` in the URL. Anyone with the link can read the label text. Opening it starts with one copy and leaves the queue, print history and printer settings alone. Your saved draft stays in place until you edit the shared design. Nothing prints automatically. **Copy link** in the Mac app uses the public editor address so the link works on other devices.

## Reprint from history

Open **History** in the header to search completed jobs by label text or part. The newest jobs appear first. Each preview shows the original design, dimensions and copy count.

- **Reprint 1** sends one copy immediately, preserving the editor and queue. Connect the Cube with the matching tape first. The current **Hold last label** setting applies.
- Select a preview to load the design in the editor and change its settings or number of copies.
- **+** adds one copy to the queue. **Queue all** appends the full job in its original order with the original copy counts. Review the queue and choose **Print queue** when ready.

The browser keeps up to 100 recent jobs, fewer for large batches or limited storage. WebUSB reuses the saved preview dots. The optional Mac app renders from the saved settings and keeps a separate history. History starts with the first successful print on this version. Downloads, failed jobs and partial prints are excluded. Use the bin icon to remove a job or **Clear history** to remove all jobs. Clearing site data also removes history.

## Other ways to use the editor

**Download PNG** saves a 180 dpi label. **Download sheet** exports the queue with its copy counts. Each label keeps its own length. The gray areas separate the labels.

The [optional Mac app](#local-setup) supports browsers without WebUSB. In export mode, choose **Open in local app** or **Open queue in local app**. The design travels in a URL fragment. The Mac asks for confirmation before replacing a draft or adding to a queue. Check the Mac preview before printing.

## Mac editor

Open [Labelbench](http://127.0.0.1:7710/) on your Mac. If the page is unavailable, double-click **Open Labelbench.command** in Finder. Leave its Terminal window open while working. To stop a server you launched this way, wait for the queue to finish and press Control-C in that window.

## Print a bin label

1. Switch on the PT-P710BT and plug it into the Mac over USB. Use the refresh button next to the printer name after changing the tape.
2. Start with **M3x10**, **Hex socket** and **Button head**. At 35 mm long, the label fits a 37–38 mm shelf. The preview shows the same dots sent to the printer. On-screen size varies with the window.
3. Choose a hardware family and select a drawing. Hover over an icon or use Tab to see its name. Each tab remembers its own choices. Use the switches to hide the artwork for plain text. **Reset** restores the original screw design and length while keeping your tape width and queue.
4. Choose **Print now** for just the current design. Use **Add to queue** to save the design and number of copies. Select a queued thumbnail to reuse its design, adjust quantities with the plus and minus buttons, or remove a row with the bin icon.

## Hardware artwork

- **Screws** start with a hex socket and button head. Choose one head profile from the **Machine** or **Wood** row. Machine includes the set screw. Wood contains the pointed profiles. External hex and flange drives select a matching profile automatically. Choosing a hex profile updates the drive too.
- **Nuts** show both views by default where available. Select **Top** or **Side** to use just one. Wing nuts have one silhouette. Under **T-slot nuts**, choose Roll-in ball for the long post-install nut with an off-center hole. Some suppliers call this a drop-in spring-ball nut. Hammerhead shows the tapered panel nut with a centered hole. Drop-in and Slide-in are shown as separate shapes. Choose by shape when suppliers use different names.
- **Washers** use a single drawing. The six types include flat, square, split, boat and both internal and external lock washers.
- **Inserts** show the top and side views on separate rows, each with its own switch. The original heat-set pair is selected by default. Choose **End knurl** for two angled bands flanking a smooth central section. Choose **Center knurl** to return to the original ALCH profile. Selecting a profile suggests a matching top view. You can override it.
- **Motion** has three groups of four parts. Bearings include F695, 625, MR85 and 608. GT2 pulleys include 16T, 20T and 80T. Idlers include toothed, smooth and paired F695 designs. Hover or tab through the icons for dimensions. Choose **Both**, **Top** or **Side**. Each part remembers its own label text. **20T×9** means 20 teeth for a 9 mm belt. **IDL** marks an idler. Keep the tooth count in the text, especially for fine teeth on narrow tape.
- **[Connectors](CONNECTORS.md)** includes JST and Molex headers, housings and loose contacts, XT30 and XT60 pairs, pin strips, jumper connectors, screw blocks, lever connectors and crimp terminals. Adjust the part, pin count, contact or size to update the drawing and suggested text.

The [artwork folder](artwork/) contains the editable SVG masters. The picker displays SVGs. Labelbench scales the source vectors to the requested dimensions before creating the final black and white print dots. The preview and USB output use the same dots. Previously queued labels retain the old artwork. Loading one into the editor selects its closest current equivalent.

The 34 outlines from [ALCH’s ModuBOX generator](https://label.alch.shop/) have been saved as SVG paths, with the original component spacing preserved. The extra jam nut uses a thinner version of the hex nut profile. The button, cheese and set screw profiles, plain drive and standoff are local additions. The second heat-set profile repositions the original ALCH knurl paths on the ends and widens the smooth band in the middle. Straight and Flanged reuse the same knurl paths. Straight has a constant diameter. Flanged adds a raised collar on the left.

The [Motion SVGs](artwork/motion/) adapt the [bearing](https://github.com/nophead/NopSCADlib/blob/master/vitamins/ball_bearings.scad) and [pulley](https://github.com/nophead/NopSCADlib/blob/master/vitamins/pulleys.scad) models in NopSCADlib by Chris Palmer and contributors, under [GPL v3 or later](https://www.gnu.org/licenses/gpl-3.0.html). The end views expose the bearing races and belt teeth for one-color printing. The 625 omits the flange and the 20T idler for a 6 mm belt uses a 5 mm bore.

### T-slot artwork sources

- The [Voron 2.4 assembly manual](https://github.com/VoronDesign/Voron-2/tree/Voron2.4/Manual) distinguishes the post-install roll-in nut from the hammerhead used for panel mounting.
- The [Gridfinity Parts Bin Label Generator](https://github.com/countspongebob/gridfinity-labels-open/blob/main/metric.scad) by countspongebob supplies the slide-in, drop-in and earlier hammerhead illustrations. Labelbench projects the v115 OpenSCAD icons into editable SVG groups. These three illustrations are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- The roll-in and hammerhead icons use top and end projections of the M3 hammer nut and spring-ball T-nut in [NopSCADlib](https://github.com/nophead/NopSCADlib/blob/master/vitamins/nut.scad) by Chris Palmer, 2018, [GPL v3 or later](https://www.gnu.org/licenses/gpl-3.0.html). The spring-ball projection uses [20-series body proportions](https://www.hta3d.com/en/m3-roll-in-t-nut-with-spring-loaded-ball-for-european-20-series-profiles-6-mm-slot-1) and the hole offset is estimated from the reference bin photo. The opening is enlarged slightly to show up on 6 mm tape. The previous icons remain available to queued jobs. Enter the actual thread size in Label text.

To edit a drawing later, keep its filename and a tight SVG viewBox. For paired designs, keep the top and side groups and their data-box bounds. Use black on a transparent background. Restart the server and reload the page to pick up saved edits.

## Advanced layout

Select **Advanced** beside Label settings. Changes appear in the preview and are stored with each queued design. Select **Reset layout** to restore automatic sizing without changing the text, hardware, length or tape.

- **Text height** and **Icon height** accept millimetres. Drag either slider or enter a value. Click **Auto** next to a height to follow the selected tape again. The preview reports the fitted text height, rounded to the nearest 0.1 mm.
- **Auto fit** chooses between Arial Bold, Arial Narrow and DIN Condensed to keep text readable on short labels. If the lettering would still overflow, the editor fits it to the available space. Try stacking the two icons, making them smaller or lengthening the label.
- **End padding** includes the approximately 2 mm feed at each end. **Top & bottom** adds padding inside the printable band. Icon and text gaps are independent. An empty icon gap uses the original spacing of paired artwork or 1 mm for separate views.
- **Horizontal** and **Vertical** position the entire group within the remaining space. To shift a design that already fills that space, make the text or icons smaller.

The preview uses actual 180 dpi print dots. For a 35 mm M3x10 label with the two default icons, automatic lettering is about 3.8 mm high on 6 mm tape, 5.9 mm on 9 mm tape and 8.3 mm on 12 mm tape. Wider tapes can still be limited by label length. Choose a different tape to preview it, then use the refresh button to return to the installed width.

## Save tape

**Print queue** groups up to 99 labels of the same tape width into one job. Each label is cut separately. A new job can use about 25 mm of blank leader tape. Grouping labels avoids repeated leaders within a batch.

**Hold last label** applies to both print buttons. Turn it on before printing to leave the last label in the printer. The next print releases it. Turn it off before your final print, or quickly press the Cube’s power button twice to feed and cut the held label. Release the label before changing the cassette. The hold notice is based on the last job sent by Labelbench. Dismiss it after a manual cut.

If a print stops unexpectedly, check what came out before retrying. The queue stays intact after a failed job so you can remove copies already printed. No failed print is retried automatically.

## Local setup

On macOS, install Python 3, Pillow, resvg and libusb. The print renderer uses Arial Bold, Arial Narrow Bold and DIN Condensed Bold from the macOS Supplemental fonts folder. If using Homebrew, a fresh checkout can be started with the following commands.

```sh
git clone --branch release https://github.com/justgook/label.git
cd label
brew install python resvg libusb
python3 -m venv .venv
.venv/bin/python -m pip install Pillow
.venv/bin/python -B server.py --open
```

Labelbench listens on 127.0.0.1 only. The draft, queue and hold preference are saved in the current browser on this Mac. Use the same browser and address to see them again. A new window in another browser starts with a separate queue. No sign-in or Brother software is needed.

This version uses the Mac’s existing Python 3, Pillow, resvg, libusb and Arial Bold. It targets the Brother PT-P710BT over USB with standard 3.5, 6, 9, 12, 18 and 24 mm TZe tapes. The earlier 6 mm button-head design was verified on the printer. The SVG artwork, other widths and multi-label behavior were checked in software.

See the [Brother Raster Command Reference](https://download.brother.com/welcome/docp100064/cv_pte550wp750wp710bt_eng_raster_102.pdf) and [Brother’s feed and cut instructions](https://support.brother.com/g/b/sp/faqend.aspx?c=as_ot+&faqid=faqp00010402_003&lang=en&prod=p710bteas).


## GitHub Pages

[Publish Labelbench](.github/workflows/pages.yml) runs catalogue tests and builds the site on pull requests. Pushes to `release` also deploy `_site/` to GitHub Pages. The web build contains the editor, a static SVG catalogue, a browser renderer and the WebUSB driver. The optional Python USB server stays local.

To reproduce the web build with Python and Pillow, run `python3 build_site.py` and then `python3 -m http.server 8000 --bind 127.0.0.1 --directory _site`. Open [the test site](http://127.0.0.1:8000/). Run `python3 -m unittest -v` for catalogue checks. On a Mac with resvg installed the tests also render each connector at 35 × 6 mm without accessing a printer.


After building the site, run `node --test test_webusb.cjs test_history.cjs test_links.cjs` to check design links, USB status, printing, error and disconnection handling, history and reprints. With Node installed, `python3 -m unittest -v` also compares browser and Python printer bytes across all six tape widths, several label lengths and every first, last and hold combination. These tests do not operate physical hardware.
