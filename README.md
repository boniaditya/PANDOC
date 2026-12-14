<div align="center">
  <img src="extension/assets/pandoc-128.png" width="96" height="96" alt="Magick Pandoc logo">
  <h1>Magick Pandoc</h1>
  <p><strong>Convert documents, images, and PDFs offline in your browser.</strong></p>
  <p>
    <a href="https://github.com/boniaditya/PANDOC/raw/refs/heads/main/magick-pandoc-app.zip"><img src="https://img.shields.io/badge/Download-Start%20here-1764D1?style=for-the-badge" alt="Download Magick Pandoc app package"></a>
    <a href="#install"><img src="https://img.shields.io/badge/Read-Installation%20guide-245B5B?style=for-the-badge" alt="Read the installation guide"></a>
  </p>
  <p>Version 40.0 · About 38 MiB total · No account required</p>
</div>

## What you can do

- **Convert documents.** Work with Markdown, Word, HTML, EPUB, and more using Pandoc. Drop in a file or paste text, then search for the format you need.
- **Export PDFs.** Create PDFs on your device with the bundled Typst engine and fonts.
- **Convert images.** Choose from 15 ImageMagick output formats, including PNG, JPEG, WebP, GIF, AVIF, and TIFF.
- **Reuse past conversions.** Search document history by filename or format, download a saved result, or use a supported result as the next input.

## See it in action

| Document Convert | Image Convert |
| --- | --- |
| ![Document Convert with searchable format selectors](document-convert.jpg) | ![Image Convert with the format icon strip](image-convert.jpg) |

## Downloads

Download all three ZIPs and extract them into **the same folder**. Merge the `extension` folders when prompted. The engines are bundled, so the app can run offline.

| Download | Contents |
| --- | --- |
| [App and browser interface](https://github.com/boniaditya/PANDOC/raw/refs/heads/main/magick-pandoc-app.zip) | Interface, Chromium manifest, and local web launcher |
| [Document engine](https://github.com/boniaditya/PANDOC/raw/refs/heads/main/magick-pandoc-document-engine.zip) | Pandoc |
| [Image and PDF engines](https://github.com/boniaditya/PANDOC/raw/refs/heads/main/magick-pandoc-image-pdf-engines.zip) | ImageMagick, Typst, and PDF fonts |

## Install

1. Extract all three downloads as described above.
2. Open the extensions manager for your desktop browser and enable **Developer mode**.
3. Choose **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Open **Magick Pandoc** from the extensions menu.

| Desktop browser | Extensions page |
| --- | --- |
| Chrome | `chrome://extensions` |
| Microsoft Edge | `edge://extensions` |
| Brave | `brave://extensions` |
| Opera and Opera GX | `opera://extensions` |
| Vivaldi | `vivaldi://extensions` |
| Yandex Browser | `browser://extensions` |

The download is a Chromium Manifest V3 build, tested in Chrome. This package targets desktop browsers.

### Run in another desktop browser

Use the local web launcher when your browser cannot install the Chromium extension. Install Python 3, open a terminal in the extracted folder, and run `python3 offline-web/run.py` on macOS or Linux, or `py offline-web\run.py` on Windows. Open the address printed in the terminal. The launcher serves the app on your computer, while conversion runs in the browser.

The web build was tested in Chrome with external requests blocked. There are no native Firefox or Safari extension downloads for this release.

## Privacy

Files and pasted text are processed on your device. Document conversion history and preferences stay in the browser. Read the [privacy policy](PRIVACY.md) for details.

## Credits

Magick Pandoc uses [Pandoc](https://pandoc.org/), [ImageMagick WebAssembly](https://github.com/dlemstra/magick-wasm), and [Typst](https://typst.app/). The logo adapts [Albert Krewinkel’s Pandoc icon](https://pandoc.org/pandoc-icon.svg) under [CC BY-SA 4.0](extension/assets/LICENSE), with a star inspired by the [ImageMagick wand favicon](https://imagemagick.org/image/wand.png).
