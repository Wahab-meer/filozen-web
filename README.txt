EASYTOOLS HUB — PROFESSIONAL V7 (CORE TOOL REPAIR)

Open index.html in a modern browser. An internet connection is required to load PDF-Lib, PDF.js, UTIF.js and heic2any from public CDNs when those features are used.

Available tools:
1. Image Compressor — browser canvas; JPG/JPEG, PNG, WebP, BMP, TIFF, and AVIF only where browser export is supported. Quality control is applied to lossy formats (JPG/WebP/AVIF); PNG, BMP and TIFF are lossless outputs and do not use the quality slider.
2. Image Resizer — custom width/height, aspect-ratio lock, output format selection, 12,000 px side limit and 50 MP output limit.
3. Image Format Converter — JPG/JPEG, PNG, WebP, BMP, TIFF, and conditional AVIF.
4. PDF Compressor — renders each page to an optimized JPEG and rebuilds a smaller PDF; selectable text, links, forms and accessibility structure are not preserved.
5. Merge PDF — combine multiple PDFs in selected order.
6. Split PDF — extract individual pages and ranges (for example 1-3,5,8).

Reliability improvements:
- Better file validation and visible progress/error messages.
- PDF library fallback CDN if the primary CDN is unavailable.
- Better handling/messages for encrypted, damaged or unsupported PDFs.
- File names and output extensions follow the selected format.
- BMP output is encoded locally; AVIF is shown only when browser export is detected.

Format notes:
- JPG and JPEG are the same format.
- GIF and SVG inputs depend on browser decoding support. TIFF export uses UTIF.js; HEIC/HEIF input uses heic2any. GIF, HEIC/HEIF and SVG are not offered as export formats.
- PDF compression uses page rasterization with Light, Balanced and Strong presets. It can shrink scanned/image-heavy PDFs, but it rasterizes text and does not preserve links, forms or accessibility structure. Keep the original PDF.
- The tools process files in the browser; no file upload server is used. PDF.js, PDF-Lib, UTIF.js and heic2any are downloaded from public CDNs only when needed.

Testing notes:
- JavaScript syntax validated with Node.js.
- Browser-dependent image decoding/export and PDF operations should be tested in the user's target browser/device with sample files.
