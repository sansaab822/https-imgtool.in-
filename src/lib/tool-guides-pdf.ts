import type { ToolGuideContent } from "./tool-guides-types";

export const PDF_TOOL_GUIDES: Record<string, ToolGuideContent> = {
  "merge-pdf": {
    slug: "merge-pdf",
    introParagraphs: [
      "Job applications, scholarship packs, bank KYC submissions, and tax filings regularly ask for one single combined PDF containing your resume, mark sheets, ID proof, and certificates in exact sequence. Sending confidential paperwork through cloud PDF mergers means entrusting personal documents to unknown third-party servers.",
      "The imgtool.in Merge PDF studio combines unlimited PDFs right inside your browser using `pdf-lib`. Inspect exact page counts per uploaded document, drag or reorder files up and down into the exact sequence required, and compile a unified PDF document locally in seconds.",
      "All original vector fonts, crisp text selectability, hyperlinks, and image sharpness stay intact with zero re-rasterization."
    ],
    engineeringHeading: "Lossless PDF Page-Tree Merging via Client-Side pdf-lib",
    engineeringBody: [
      "Unlike print-to-PDF workarounds that turn sharp typed text into fuzzy screenshots, `pdf-lib` operates directly on the PDF object graph (`PDFDocument.copyPages`).",
      "Each source page's underlying content stream, embedded fonts, vector paths, and raster images transfer directly into the combined document's page tree without re-encoding—keeping file sizes lean and text 100% searchable."
    ],
    steps: [
      { title: "Add 2 or more PDF files", detail: "Select certificates, mark sheets, statements, or reports locally; see page counts instantly." },
      { title: "Arrange exact sequence", detail: "Move PDFs up or down to control which document starts on Page 1." },
      { title: "Click Merge PDF", detail: "Client-side `pdf-lib` combines page trees in milliseconds." },
      { title: "Download merged PDF", detail: "Save one clean combined PDF ready for upload or printing." }
    ],
    specTable: {
      caption: "PDF Merge Capabilities & Integrity Guarantees",
      headers: ["Property", "Behavior in imgtool.in Merge PDF"],
      rows: [
        ["Text Selectability & Search", "100% preserved (no rasterization)"],
        ["Page Orientation Mix", "Supports Portrait + Landscape pages cleanly"],
        ["Privacy Model", "Zero uploads; runs entirely in browser RAM"],
        ["Watermark Added", "None"]
      ]
    },
    proTips: [
      "Need to combine a JPG photo/ID scan with an existing PDF? Convert the JPG cleanly with JPG to PDF first, then merge both here.",
      "If any input PDF is password-locked (such as e-Aadhaar or bank statements), unlock it locally using PDF Password Remover before merging.",
      "If the merged PDF exceeds portal size limits (like 2 MB), run the final merged PDF through our Compress PDF tool."
    ],
    limitations: [
      "Encrypted PDFs requiring an owner/user open password must be unlocked before `pdf-lib` can copy their pages."
    ],
    faqs: [
      { q: "Does merging PDFs reduce text crispness or image resolution?", a: "No. Pages are copied structurally at native vector and image resolution." },
      { q: "Are my confidential tax or KYC PDFs uploaded to imgtool.in?", a: "Never. Merging executes strictly in your own browser tab." },
      { q: "Can I reorder files after adding them?", a: "Yes, move any document up, down, or remove it cleanly before clicking Merge." },
      { q: "What if one PDF has 10 pages and another has 2 pages?", a: "All pages combine cleanly in order (12 pages total). To drop unwanted pages afterward, open Split PDF." },
      { q: "Is there a page or file limit?", a: "There is no artificial cap—only your browser tab's memory limit (hundreds of typical document pages merge smoothly)." }
    ]
  },
  "split-pdf": {
    slug: "split-pdf",
    introParagraphs: [
      "Extracting a single tax certificate out of a 40-page bank packet, removing blank trailing pages from a contract, or splitting every page of a scanned report into standalone PDFs shouldn't require uploading private files online.",
      "The imgtool.in Split & Extract PDF Pages studio renders crisp local visual page thumbnails right in your browser using Mozilla PDF.js so you can visually click pages to keep or delete—or type flexible page ranges like `1-3, 5, 8-10`.",
      "Choose between Extract Selected Pages (as one clean PDF) or Split Every Page into Individual PDFs packaged inside a single ZIP archive."
    ],
    engineeringHeading: "Visual PDF.js Rendering Paired With Structural pdf-lib Extraction",
    engineeringBody: [
      "Visual page thumbnails render locally through a dedicated Web Worker (`pdf.worker.min.mjs`), letting you verify page contents accurately without guessing page numbers.",
      "Once you confirm your selection or range, `pdf-lib` copies only those exact selected page indices directly from the original binary stream—preserving crisp vector fonts, bookmarks structure, and exact formatting."
    ],
    steps: [
      { title: "Open any PDF document locally", detail: "Instant page thumbnails render inside your browser tab." },
      { title: "Select pages visually or type ranges", detail: "Click thumbnails to toggle pages, or type ranges such as `1-2, 4, 7-9`." },
      { title: "Choose Extract Mode vs. Split All Mode", detail: "Create one focused PDF from selected pages OR export every selected page as a separate PDF in a ZIP." },
      { title: "Download clean output", detail: "Save extracted PDF or ZIP archive instantly." }
    ],
    specTable: {
      caption: "Flexible Page Extraction Syntax Examples",
      headers: ["Input Range", "Pages Included", "Common Scenario"],
      rows: [
        ["1", "Only Page 1", "Extract cover sheet or single certificate"],
        ["2-5", "Pages 2, 3, 4, 5", "Extract multi-page chapter or annexure"],
        ["1, 3, 5-7", "Pages 1, 3, 5, 6, 7", "Skip blank or irrelevant inner pages"],
        ["Split All Pages", "Separate 1-page PDFs in ZIP", "Distribute individual invoices or payslips"]
      ]
    },
    proTips: [
      "Click thumbnail cards directly to toggle unwanted pages out—much faster than typing long numeric lists.",
      "Use Split Every Page → ZIP when dividing a multi-student PDF or monthly invoice batch into separate individual files."
    ],
    limitations: [
      "Password-protected PDFs must be unlocked first using our PDF Password Remover before thumbnails can render."
    ],
    faqs: [
      { q: "Can I use this to delete specific unwanted pages from a PDF?", a: "Yes! Select all pages except the ones you want deleted (or click 'Select All' then uncheck unwanted pages) and click Extract Selected into One PDF." },
      { q: "Does splitting hurt vector text quality?", a: "No, structural page copying keeps 100% original text sharpness and selectable fonts." },
      { q: "How do I split a 10-page PDF into 10 separate files?", a: "Click 'Split Selected Pages as Separate Files (ZIP)' to get 10 cleanly numbered single-page PDFs inside one ZIP." },
      { q: "Are my private PDFs uploaded to a server?", a: "No, both thumbnail previews and extraction execute inside your browser." },
      { q: "Does it work on mobile browsers too?", a: "Yes, visual thumbnails scale responsively for touch screens." }
    ]
  },
  "pdf-crop": {
    slug: "pdf-crop",
    introParagraphs: [
      "E-commerce shipping labels from Amazon/Flipkart/Meesho, downloaded e-tickets, and scanned receipts routinely print surrounded by giant wasted A4 white margins—forcing manual cutting or wasting thermal label stickers.",
      "The imgtool.in Visual PDF Margin Cropper renders your PDF page clearly on screen, overlays draggable/adjustable Top, Right, Bottom, and Left trim handles, and modifies the native PDF `CropBox` & `MediaBox` cleanly across either the current page or all pages at once.",
      "Because it updates PDF bounding geometry rather than converting text to blurry images, shipping barcodes, QR codes, and tiny invoice text remain razor-sharp."
    ],
    engineeringHeading: "Precision PDF CropBox & MediaBox Trimming Without Rasterization",
    engineeringBody: [
      "Every PDF page defines geometric display boundaries (`MediaBox` and `CropBox`) measured in PostScript points (`1 inch = 72 pt`).",
      "When you adjust crop percentages or drag box handles over the PDF.js preview, `pdf-lib` recalculates exact point coordinates relative to each page's existing box and applies `page.setCropBox(x, y, width, height)` & `page.setMediaBox(...)`. Barcodes and vector fonts retain infinite mathematical sharpness when printed on thermal 4×6 label printers."
    ],
    steps: [
      { title: "Upload your PDF file", detail: "Loads multi-page invoices, shipping labels, or slides locally." },
      { title: "Switch pages & adjust trim margins", detail: "Drag crop handles visually or tweak Top / Bottom / Left / Right trim sliders." },
      { title: "Choose Apply to All Pages or Current Page", detail: "Crop uniform multi-page shipping label batches in a single step." },
      { title: "Export cropped vector PDF", detail: "Download clean margin-free PDF ready for thermal or A4 printing." }
    ],
    specTable: {
      caption: "Common PDF Cropping Workflows",
      headers: ["Document Type", "Scope Setting", "Benefit"],
      rows: [
        ["E-Commerce Thermal Labels", "Apply to All Pages", "Fits 4×6 label printers cleanly without shrinking barcodes"],
        ["Academic Slides / Handouts", "Apply to All Pages", "Removes giant empty margins for comfortable tablet reading"],
        ["e-Aadhaar / ID Top Strip", "Current Page Only", "Isolates card area cleanly before printing"]
      ]
    },
    proTips: [
      "For Flipkart, Amazon, or Meesho shipping labels, preview Page 1, trim away the invoice footer below the label, and choose 'Apply to All Pages' to crop 50 labels simultaneously.",
      "Double-check the second page thumbnail if different pages in a document have mixed portrait/landscape layouts."
    ],
    limitations: [
      "PDF `CropBox` hides outer graphics cleanly for display and printing; if a document contains strictly confidential hidden margin notes that must be destroyed permanently, redact or export as raster images."
    ],
    faqs: [
      { q: "Will barcodes stay sharp enough to scan after cropping?", a: "Yes! Cropping edits vector page geometry (`CropBox` / `MediaBox`) rather than blurring pixels." },
      { q: "Can I crop 20 shipping labels inside one PDF at the same time?", a: "Yes, select 'Apply Crop to All Pages' and every page crops cleanly in one export." },
      { q: "Can I preview different pages before exporting?", a: "Yes, step through pages with Previous / Next Page controls right above the canvas." },
      { q: "Are invoices and customer addresses uploaded anywhere?", a: "Never—your shipping labels and customer names stay 100% inside your browser." },
      { q: "Why didn't an external viewer show my crop once before?", a: "Some tools only update `CropBox` without `MediaBox`. Our exporter updates both consistently so Chrome, Adobe Reader, and thermal drivers honor the exact cut." }
    ]
  },
  "jpg-to-pdf": {
    slug: "jpg-to-pdf",
    introParagraphs: [
      "Submitting multiple assignment pages, expense receipts, KYC proofs, or ID photos as ten separate JPG attachments looks disorganized and often violates portal rules demanding a single PDF document.",
      "The imgtool.in JPG to PDF Converter lets you drop multiple JPG (or PNG/WebP/HEIC) files, drag/reorder pages into exact reading order, select standard A4, US Letter, or Auto-Fit image sizing, pick Portrait or Landscape orientation, add clean margins, and generate a compact, crisp PDF right in browser RAM.",
      "Nothing ever uploads to any external server—critical when compiling bank statements, medical reports, or property deeds."
    ],
    engineeringHeading: "Smart Page Fitting & Native JPEG Stream Embedding",
    engineeringBody: [
      "Instead of inflating small JPEGs into giant uncompressed bitmaps, `pdf-lib` embeds valid baseline JPEG streams directly inside PDF image objects (`embedJpg`), keeping your output PDF remarkably compact.",
      "When you choose A4 (`595.28 × 841.89 pt`) or US Letter, each image scales proportionally inside safe printable margins (`0pt`, `20pt`, or `40pt`) without distortion or cropped edges."
    ],
    steps: [
      { title: "Add one or multiple photos/scans", detail: "Select JPG, PNG, WebP, or iPhone HEIC files in any order." },
      { title: "Reorder pages up or down", detail: "Verify Page 1 through Page N appear in clean reading sequence." },
      { title: "Pick Page Size, Orientation & Margin", detail: "Choose A4 (standard in India/global), US Letter, or Fit to Exact Image Dimensions." },
      { title: "Build & download PDF", detail: "Generate and download your single multi-page PDF locally." }
    ],
    specTable: {
      caption: "Page Layout Options Explained",
      headers: ["Page Preset", "Dimensions", "Best For"],
      rows: [
        ["A4 (Standard)", "210 × 297 mm", "Academic forms, government PDFs, office printing"],
        ["US Letter", "8.5 × 11 inches", "North American resumes & portals"],
        ["Fit to Image", "Exact image aspect", "Zero white margins; photo albums & digital brochures"]
      ]
    },
    proTips: [
      "If your phone photos weigh 5 MB each, run them through Image Compressor (100–200 KB) or turn on Auto-Optimize inside JPG to PDF so a 10-page document stays well under portal 2 MB upload limits.",
      "Keep 'Auto Orientation' or 'Portrait A4' selected when scanning standard vertical notebook or certificate pages."
    ],
    limitations: [
      "Browser `pdf-lib` creates image-embedded PDFs; if you need searchable OCR text inside scanned photos, run OCR software separately."
    ],
    faqs: [
      { q: "Can I mix PNG and JPG scans inside the same PDF?", a: "Yes! Even HEIC and WebP images are cleanly handled alongside JPGs." },
      { q: "Can I change the page sequence before downloading?", a: "Yes, reorder thumbnails freely with Move Up / Move Down buttons." },
      { q: "How do I keep the final PDF file size under 1 MB or 2 MB?", a: "Select 'Optimize Large Photos for Compact PDF' in settings to gently cap oversized 4000px phone dimensions cleanly." },
      { q: "Are my personal scans stored on your servers?", a: "No, zero network transfers take place during PDF compilation." },
      { q: "Is there any page limit or watermark?", a: "None—unlimited pages and zero watermarks." }
    ]
  },
  "png-to-pdf": {
    slug: "png-to-pdf",
    introParagraphs: [
      "High-contrast software screenshots, Figma mockups, transparent certificate stamps, academic charts, and crisp text diagrams saved as PNG lose noticeable sharpness when routed through JPEG-first PDF workflows. Lossy 8x8 cosine transforms surround thin black letters and table rules with distracting mosquito noise and muddy grey ringing.",
      "The imgtool.in PNG to PDF Converter embeds lossless PNG image streams cleanly inside crisp A4, US Letter, or exact-fit PDF documents right in your browser tab. Reorder pages effortlessly, set printable white margins or edge-to-edge scaling, and build multi-page PDF decks without uploading financial dashboards, software bug reports, or private certificates to any remote server.",
      "Unlike desktop print-to-PDF drivers that silently resample colors or lock pages into rigid letter borders, this converter respects native pixel dimensions and lets you verify page ordering cleanly before saving."
    ],
    engineeringHeading: "Lossless Flate PNG Embedding Inside PDF Object Streams",
    engineeringBody: [
      "Client-side pdf-lib embeds PNG streams natively via embedPng using lossless Flate (zlib) compression with full alpha channel integrity preserved. Transparent regions composite cleanly against pure white PDF paper backgrounds so logos and transparent signature overlays never turn black inside Adobe Reader or Chrome.",
      "Because zero lossy quantization occurs during embedding, thin 1 px UI borders, QR modules, spreadsheet gridlines, and crisp source-code screenshots stay bit-for-bit faithful even when viewed at 200 percent zoom on high-DPI displays."
    ],
    steps: [
      { title: "Select PNG screenshots, diagrams, or scans", detail: "Drop one or multiple PNG files (mixed JPG, WebP, or HEIC images are also accepted cleanly inside the same batch)." },
      { title: "Arrange reading order visually", detail: "Use Move Up and Move Down controls to place title pages, invoices, or appendix screenshots in exact sequence." },
      { title: "Choose A4, US Letter, or Fit to Image", detail: "Pick standard A4 (210 × 297 mm) for printing and government submissions, or Fit to Image for wide 16:9 presentation slides without white bars." },
      { title: "Export lossless PDF locally", detail: "Generate and download a sharp, watermark-free PDF straight from browser memory." }
    ],
    specTable: {
      caption: "PNG to PDF vs. JPG to PDF Practical Selection",
      headers: ["Content Type", "Best Source", "Reason"],
      rows: [
        ["Software UI & Invoices", "PNG to PDF", "Sharp fonts & borders without JPEG compression ringing"],
        ["QR Certificates & Charts", "PNG to PDF", "Clean module edges keep scanners reliable"],
        ["Camera Photos & Receipts", "JPG to PDF", "Much smaller file weight for photographic gradients"]
      ]
    },
    proTips: [
      "Pick Fit to Image when compiling wide 16:9 software screenshots or Figma presentation frames so tall A4 whitespace bars do not squeeze your diagrams tiny.",
      "If combining 15 high-resolution screenshots pushes a multi-page PDF over an email attachment limit, compress photographic pages to JPG first or pass the finished PDF through Compress PDF.",
      "Always keep original transparent signature PNGs cleanly white-backed inside PDFs before printing official agreement forms."
    ],
    limitations: [
      "Lossless PNG embedding preserves exact quality, which yields substantially larger PDF sizes on camera photographs than JPEG embedding—switch photographic pages to JPG to PDF when file weight matters.",
      "Embedded PNG images remain raster pixels rather than selectable text; if you need searchable PDF text layers, run dedicated OCR software after export."
    ],
    faqs: [
      { q: "Are transparent areas in PNG turned black in the PDF?", a: "No. Alpha channels composite smoothly onto crisp white PDF pages so transparent icons and signatures display cleanly." },
      { q: "Can I mix JPGs along with PNGs in one PDF?", a: "Yes, mixed JPG, PNG, WebP, and HEIC batches compile cleanly into a single document." },
      { q: "Does text inside PNG screenshots stay razor crisp?", a: "Yes, zero lossy JPEG blur or edge ringing is introduced during lossless Flate embedding." },
      { q: "Are confidential screenshots uploaded to a server?", a: "Never—compilation runs strictly locally in browser memory using pdf-lib." },
      { q: "Can I reorder pages before downloading?", a: "Yes, use the reorder controls in the uploaded file queue before exporting." }
    ]
  },
  "webp-to-pdf": {
    slug: "webp-to-pdf",
    introParagraphs: [
      "Saving online order receipts, documentation diagrams, reference plates, or e-commerce graphics from modern browsers routinely drops .webp files into your Downloads folder. Unfortunately, built-in desktop print-to-PDF menus, older Microsoft Word releases, and traditional PDF mergers still refuse to accept raw WebP files.",
      "The imgtool.in WebP to PDF Converter decodes modern .webp images automatically inside your browser RAM and compiles them into clean, printable A4, US Letter, or exact-fit PDF documents—handling transparency safely onto crisp white paper with zero server transfers.",
      "Combine single receipts or multi-page WebP reference packs in exact reading order, preview margins, and export standards-compliant PDFs ready for Adobe Reader, Chrome, and office printers."
    ],
    engineeringHeading: "Automatic Canvas Normalization From WebP to ISO 32000 PDF Streams",
    engineeringBody: [
      "Standard PDF specifications (ISO 32000) natively embed DCTDecode (JPEG) and FlateDecode (PNG/bitmap) image streams—they do not recognize raw VP8 or VP8L WebP payloads. Instead of forcing you through a separate converter first, our tool decodes each WebP frame through your browser's native image engine onto an in-memory Canvas, composites any alpha transparency cleanly onto solid #FFFFFF white, and writes valid PDF image objects directly via pdf-lib.",
      "Because conversion runs strictly inside your local browser tab, banking confirmations, medical invoices, and private receipts downloaded in WebP format never leave your computer."
    ],
    steps: [
      { title: "Drop one or more .webp images", detail: "Load web captures, receipts, or graphic plates straight from Downloads (mixed JPG and PNG files work alongside WebP too)." },
      { title: "Arrange sequence & page layout", detail: "Move pages up or down, then choose A4, US Letter, or Fit to Image sizing plus optional safe print margins." },
      { title: "Choose quality balance & compile", detail: "Browser memory handles WebP decoding and PDF object assembly smoothly in seconds." },
      { title: "Download printable PDF", detail: "Save immediately and open cleanly inside Adobe Acrobat, Preview, Chrome, or Android PDF viewers." }
    ],
    specTable: {
      caption: "WebP to PDF Encoding & Layout Options",
      headers: ["Quality / Layout Choice", "PDF Stream Used", "Best For"],
      rows: [
        ["Balanced Compact (Default)", "High-quality JPEG stream", "Web articles, receipts, multi-page image packs"],
        ["Sharp Lossless Graphics", "Lossless PNG stream", "UI diagrams, crisp text & line charts"],
        ["Fit to Image Page Size", "Matches source ratio", "Wide infographics & screenshots without white bars"]
      ]
    },
    proTips: [
      "Select lossless PNG embedding whenever your WebP sources contain crisp black text tables, code blocks, or thin chart borders so edges stay halo-free.",
      "Prefer Fit to Image for tall scrolling infographics or wide desktop charts so scaling onto narrow portrait A4 paper does not shrink labels past readability.",
      "If you need standalone editable images instead of a PDF document, hop straight to WebP to JPG or WebP to PNG."
    ],
    limitations: [
      "Animated .webp loops embed only their initial static frame into the generated PDF page, because standard printable PDFs represent fixed static sheets."
    ],
    faqs: [
      { q: "Why don't built-in Windows or Mac tools let me merge WebP into PDF directly?", a: "Core PDF standards predate Google's WebP format and expect JPEG or Flate bitmap streams—our converter handles that translation invisibly in RAM." },
      { q: "Are transparent WebP graphics supported cleanly?", a: "Yes, transparent edges composite smoothly over crisp white PDF paper instead of filling solid black." },
      { q: "Can I combine 10 WebP images into a single multi-page PDF?", a: "Yes, drop the whole batch together and reorder sequence before clicking export." },
      { q: "Is anything uploaded to an external server?", a: "No, zero server uploads occur—even in Airplane Mode once loaded." },
      { q: "Will my PDF open in Adobe Reader and government portals?", a: "Yes, output conforms cleanly to standard PDF specifications." }
    ]
  },
  "pdf-to-jpg": {
    slug: "pdf-to-jpg",
    introParagraphs: [
      "Whether you need to drop a PDF slide onto Instagram, insert a single certificate image into a portal that forbids `.pdf` uploads, or grab high-resolution visual proofs from a brochure, turning PDF pages into crisp JPGs shouldn't risk leaking private files.",
      "The imgtool.in PDF to JPG Extractor renders every PDF page inside your browser using Mozilla PDF.js at selectable resolution scales (`1×` Screen 72 DPI, `2×` Crisp HD ~150 DPI, `3×` Print-Sharp ~216–300 DPI). Preview every rendered page live and download individual JPGs or one organized ZIP bundle.",
      "All parsing and rendering execute strictly on your device—even offline."
    ],
    engineeringHeading: "Local Web-Worker Rasterization at Custom DPI Scales",
    engineeringBody: [
      "PDF pages contain vector curves, TrueType fonts, and layered transparencies described mathematically. Our dedicated `pdf.worker.min.mjs` interpreter paints each page onto a scaled high-DPI Canvas (`viewport({ scale })`), converting vector geometry cleanly into sharp JPEG pixels without rough stair-stepped edges.",
      "Choosing `2×` or `3×` scale produces crystal-clear typography readable even when zoomed in on mobile screens."
    ],
    steps: [
      { title: "Select a PDF file locally", detail: "Opens confidential statements, certificates, or brochures in RAM." },
      { title: "Choose Render Scale & JPG Quality", detail: "Select 1.5× (web), 2× (HD documents), or 3× (print clarity) and adjust JPEG quality." },
      { title: "Render & inspect page thumbnails", detail: "Preview every extracted page directly in the gallery grid." },
      { title: "Download individual JPGs or All-in-One ZIP", detail: "Save one needed page or export all pages cleanly." }
    ],
    specTable: {
      caption: "PDF Scale Factor vs. Typical A4 Output Dimensions",
      headers: ["Scale Preset", "Approx. A4 Pixel Size", "Approx. Effective DPI", "Recommended Use"],
      rows: [
        ["1× Standard", "595 × 842 px", "72 DPI", "Quick lightweight previews"],
        ["2× Crisp HD (Default)", "1190 × 1684 px", "144 DPI", "Portals, slides, WhatsApp & readable docs"],
        ["3× Ultra Sharp", "1785 × 2526 px", "216 DPI", "Printing, Aadhaar card cropping & archival"]
      ]
    },
    proTips: [
      "If you plan to crop out an Aadhaar or ID card from an unlocked PDF for printing, pick `3× Ultra Sharp` so micro-text and QR codes stay crisp.",
      "Need sharp crisp diagrams or transparent/text-only pages without JPEG compression ringing? Switch to PDF to PNG instead."
    ],
    limitations: [
      "Very long PDFs (50+ pages) at `3×` scale consume significant browser memory; render focused pages or use `2×` scale for huge manuals."
    ],
    faqs: [
      { q: "Are confidential PDFs uploaded to convert pages to JPG?", a: "Never. PDF.js decodes and renders every page directly in your browser tab." },
      { q: "Which scale should I pick for clear readable text?", a: "2× HD works great for screens and web forms; 3× Ultra Sharp is best for tight zooming and printing." },
      { q: "Can I extract just one page instead of downloading everything?", a: "Yes! Each rendered page card has its own individual Download button alongside 'Download All as ZIP'." },
      { q: "How do I handle a password-protected PDF?", a: "Unlock it first in our local PDF Password Remover, or enter the password if prompted." },
      { q: "Can I extract lossless PNG instead of JPG?", a: "Yes, switch format to PNG or use our dedicated PDF to PNG tool." }
    ]
  },
  "pdf-to-png": {
    slug: "pdf-to-png",
    introParagraphs: [
      "When extracting architectural blueprints, financial spreadsheets, vector charts, academic equations, or dense legal clauses from a PDF, JPEG compression creates visible fuzzy halos around thin lines and small serif fonts. Converting PDF pages directly to lossless PNG keeps every glyph stem, dotted grid, and barcode module razor sharp.",
      "The imgtool.in PDF to PNG Extractor renders PDF pages locally inside your browser using Mozilla PDF.js at selectable 1×, 2×, or 3× resolution scale and exports pure lossless PNG files—individually or bundled cleanly in one ZIP archive.",
      "Because rendering happens purely on your own CPU and canvas memory, confidential engineering drawings, board decks, tax schedules, and signed contracts never travel across any remote network."
    ],
    engineeringHeading: "Zero-Artifact Vector-to-PNG Rasterization via Local PDF.js",
    engineeringBody: [
      "PDF pages store mathematical Bezier paths, TrueType glyphs, and crisp vector strokes that scale infinitely inside a PDF viewer. Our local Web Worker interprets each page onto a scaled high-DPI canvas viewport and writes lossless DEFLATE (zlib) PNG output without applying 8×8 cosine lossy quantization.",
      "Because pure flat white backgrounds and sharp black lettering compress efficiently under lossless dictionary coding, text-heavy invoice or blueprint PDF pages routinely look dramatically cleaner in PNG—and occasionally even produce smaller byte totals than high-quality JPEGs on crisp monochrome line art."
    ],
    steps: [
      { title: "Open your PDF locally", detail: "Load reports, schematics, certificates, or invoices directly inside browser memory (zero upload wait)." },
      { title: "Pick Render Scale (1×, 2×, or 3×)", detail: "Choose 2× (~144 DPI) for sharp screens and slides, or 3× (~216 DPI) for fine architectural footnotes and print layouts." },
      { title: "Preview rendered PNG pages", detail: "Inspect every converted page thumbnail live before downloading." },
      { title: "Download individual PNGs or Batch ZIP", detail: "Save just Page 3 on its own, or bundle the entire sequence neatly inside one ZIP archive." }
    ],
    specTable: {
      caption: "PDF to PNG vs. PDF to JPG Selection Guide",
      headers: ["PDF Content", "Best Output", "Reason"],
      rows: [
        ["Charts, Floor Plans, Code, Invoices", "PNG", "Crisp vector lines without JPEG fuzz around text"],
        ["QR Certificates & Barcode Labels", "PNG", "Clean square modules keep scanners effortless"],
        ["Photo Brochures & Magazines", "JPG", "Much smaller file weight on photographic spreads"]
      ]
    },
    proTips: [
      "Use 3× PNG whenever extracting CAD schematics, floor plans, or QR certificates headed into slide decks or technical docs.",
      "Need to extract a single page cleanly AND then redact a private ID or phone number? Export 3× PNG here and drop it straight into Auto ID Redactor for irreversible solid blackout.",
      "If output PNGs feel too heavy for embedding on a blog page, pass them through PNG to WebP afterward—our lab test cut a crisp 45.5 KB graphic down to 25.1 KB losslessly in WebP."
    ],
    limitations: [
      "Multi-page photographic brochures exported at 3× PNG create large files (several megabytes per page) because camera grain resists lossless DEFLATE coding; switch to PDF to JPG for photo booklets."
    ],
    faqs: [
      { q: "Why do text and diagrams look sharper in PNG than JPG?", a: "PNG uses lossless compression, avoiding the mosquito-noise artifacts JPEG leaves around sharp black letters on white paper." },
      { q: "Are my PDFs uploaded anywhere?", a: "No—Mozilla PDF.js executes locally inside your browser tab." },
      { q: "Can I extract just Page 3 as PNG?", a: "Yes, click the individual Download PNG button directly underneath Page 3 after rendering." },
      { q: "Does it preserve page background color?", a: "Standard PDF white paper renders crisp white so pages appear reliably across dark and light viewers." },
      { q: "Can I extract all 15 pages at once?", a: "Yes, click Download All as ZIP once rendering finishes." }
    ]
  },
  "compress-pdf": {
    slug: "compress-pdf",
    introParagraphs: [
      "Smartphone scanner apps routinely assemble 5–10 page document packets into massive 12 MB to 35 MB PDFs—far above the strict 1 MB, 2 MB, or 500 KB limits enforced by university admissions, visa portals, and recruitment uploads.",
      "The imgtool.in Compress PDF studio shrinks bloated scanned PDFs directly inside your browser by rendering pages at calibrated print-readable DPI (`100–180 DPI`) and optimizing embedded page compression—showing exact original vs. compressed size savings before download.",
      "Crucially, bank statements, medical history, and degree certificates stay strictly inside local browser RAM without ever passing through cloud compression queues."
    ],
    engineeringHeading: "Balancing Page DPI Resolution and JPEG Quality for Readable Compact PDFs",
    engineeringBody: [
      "PDF file bloat almost always comes from uncompressed or giant 3000×4000 px phone camera images embedded inside each page. Re-sampling embedded pages cleanly to `120–150 DPI` (about `1000–1250 px` wide for A4) paired with calibrated `60%–75%` JPEG compression routinely trims a 15 MB PDF down below 1.2 MB while keeping 10pt printed text legible.",
      "Note that because this client-side engine rasterizes pages to control byte bloat reliably, purely vector/clickable hyperlinks inside text PDFs become clean flattened printable pages—making it ideal for scanned uploads and portals."
    ],
    steps: [
      { title: "Drop your oversized PDF file", detail: "Inspect page count and original megabyte weight immediately." },
      { title: "Pick Compression Preset", detail: "Choose Extreme (portal <500KB target), Balanced (sharp & compact), or High Clarity (180 DPI)." },
      { title: "Run local browser optimization", detail: "Watch page-by-page progress without uploading anything." },
      { title: "Verify savings & download", detail: "Compare original vs. optimized MB/KB size and save immediately." }
    ],
    specTable: {
      caption: "PDF Compression Presets & Expected File Sizes (Per A4 Page)",
      headers: ["Preset", "Target DPI Scale", "JPEG Quality", "Typical Per-Page Weight"],
      rows: [
        ["Maximum Shrink", "~96 DPI", "52%", "45 KB – 90 KB / page"],
        ["Balanced Portal (Recommended)", "~135 DPI", "68%", "85 KB – 160 KB / page"],
        ["High Clarity Archive", "~180 DPI", "80%", "160 KB – 300 KB / page"]
      ]
    },
    proTips: [
      "Always inspect your compressed PDF in browser preview before uploading to an official portal to verify signature ink and roll numbers remain sharp.",
      "If you only need 3 specific pages out of a 12-page PDF, remove unnecessary pages in Split PDF first to save another 75% effortlessly."
    ],
    limitations: [
      "Client-side image downsampling converts pages into flattened compressed raster PDF pages (selectable text becomes an image), which is ideal for scanned mark sheets and ID proofs but not meant for editing Word-exported text later."
    ],
    faqs: [
      { q: "Are my confidential scanned certificates uploaded during compression?", a: "No. Page rendering and JPEG re-encoding run exclusively inside your browser tab." },
      { q: "How small can a 10 MB scanned PDF get?", a: "Typically 600 KB to 1.8 MB under Balanced Mode, depending on page count and photo density." },
      { q: "Will small text remain readable after shrinking?", a: "Balanced (135 DPI) keeps standard A4 forms and certificates crisp and legible." },
      { q: "What if my PDF has 10 pages and I only need Pages 1–4 under 1 MB?", a: "Split out Pages 1–4 using Split PDF first, then compress the remaining 4 pages." },
      { q: "Can it compress a password-locked PDF?", a: "Unlock the PDF first via PDF Password Remover before compressing." }
    ]
  },
  "pdf-to-excel": {
    slug: "pdf-to-excel",
    introParagraphs: [
      "Copying invoice line items, bank transaction tables, or catalog pricing out of a PDF row by row into spreadsheets wastes hours and introduces manual typos. Sending confidential financial statements to unknown cloud extractors exposes sensitive numbers.",
      "The imgtool.in PDF Table to Excel / CSV extractor parses real text positions (`x`, `y` coordinates) straight from text-based PDFs via local PDF.js, clusters items intelligently into structured rows and columns, displays an editable preview table right on screen, and exports genuine `.xlsx` workbooks or clean `.csv` files.",
      "Zero server uploads—financial reports and receipts stay completely private inside your browser."
    ],
    engineeringHeading: "Coordinate-Based Row & Column Clustering From PDF Text Streams",
    engineeringBody: [
      "Unlike HTML tables, PDF files do not store explicit `<tr>` or `<td>` tags—they simply paint positioned text fragments at `(x, y)` coordinates across the page. Our extractor collects every text token per page, sorts vertically with an adjustable Y-line tolerance (`±3–6 pt`) to reconstruct horizontal rows, and splits cells using horizontal column gap thresholds.",
      "Once structured, our pure-TypeScript OOXML generator packages your extracted sheet into a clean, standards-compliant `.xlsx` workbook via JSZip with zero external server calls."
    ],
    steps: [
      { title: "Upload a text-based PDF", detail: "Works on digital bank statements, invoices, reports, and data tables." },
      { title: "Adjust Row / Column Tolerance if needed", detail: "Tune grouping thresholds cleanly if multi-line cells need tighter merging." },
      { title: "Review live Spreadsheet Preview", detail: "Verify extracted columns and switch pages right inside the table viewer." },
      { title: "Export genuine .xlsx or .csv", detail: "Download an Excel-ready `.xlsx` file or universal `.csv` immediately." }
    ],
    specTable: {
      caption: "PDF Types Supported for Coordinate Table Extraction",
      headers: ["PDF Source Type", "Extraction Accuracy", "Notes"],
      rows: [
        ["Digitally Generated PDFs (Bank / SaaS / Billing)", "High (90%+ clean columns)", "Contains embedded selectable text coordinates"],
        ["Clean Multi-Column Reports", "High", "Adjust column gap slider for tight numeric tables"],
        ["Flat Camera Scans / Photos of Paper", "Not supported without OCR", "No selectable text stream exists inside pure images"]
      ]
    },
    proTips: [
      "Test whether your PDF contains selectable text by highlighting a line with your mouse—if text selects cleanly, PDF to Excel extracts rows accurately.",
      "Use Row Tolerance sliders when PDF cells have slight vertical offset (like currency symbols or superscripts)."
    ],
    limitations: [
      "Scanned image-only PDFs (camera photos of paper tables) lack embedded PDF text streams and require OCR rather than coordinate parsing."
    ],
    faqs: [
      { q: "Does the downloaded .xlsx file open directly in Microsoft Excel and Google Sheets?", a: "Yes! It constructs a valid OpenXML `.xlsx` spreadsheet package as well as plain `.csv`." },
      { q: "Are my confidential bank statements or invoices uploaded anywhere?", a: "Never. Text parsing and `.xlsx` generation execute 100% locally in browser memory." },
      { q: "Why did an old scanned PDF show zero extracted rows?", a: "Scanned paper photos contain flat pixels with no embedded digital text. Only digitally generated PDFs with selectable text can be parsed without OCR." },
      { q: "Can I extract tables across multiple pages?", a: "Yes, all pages parse sequentially with page separators or combined sheet output." },
      { q: "Is CSV export available too?", a: "Yes, download either `.xlsx` or `.csv` in one click." }
    ]
  },
  "pdf-password-remover": {
    slug: "pdf-password-remover",
    introParagraphs: [
      "Indian e-Aadhaar PDFs, salary slips, credit card statements, and CIBIL reports arrive locked with annoying recurring passwords (such as your name letters plus birth year). Typing that password every single time you print or view your own archive gets frustrating fast.",
      "The imgtool.in PDF Unlock & Clean Copy studio lets you open **your own authorized password-protected PDF** locally by supplying its known password, render or re-assemble a clean unlocked copy inside browser RAM, and save a permanent password-free PDF for personal printing and filing.",
      "Because you enter an actual document password (like your Aadhaar PIN or DOB), keeping this step 100% client-side with zero network transmission is essential for security."
    ],
    engineeringHeading: "Authorized Client-Side Decryption & Clean PDF Re-Serialization",
    engineeringBody: [
      "This utility is designed strictly for legitimate owners who already possess the document's valid password and want convenience for printing or merging—it does NOT crack, brute-force, or bypass unknown encryption.",
      "When you supply the valid password locally, PDF.js authenticates and renders each page cleanly inside browser memory (or `pdf-lib` clears owner-restriction print/copy flags when unencrypted-open PDFs carry permission restrictions) and saves a fresh unlocked PDF document onto your device."
    ],
    steps: [
      { title: "Select your password-protected PDF", detail: "Drop your e-Aadhaar, bank statement, or salary slip locally." },
      { title: "Enter the known PDF password", detail: "Type your valid password (for example, first 4 letters of name in CAPS + birth year for e-Aadhaar)." },
      { title: "Choose Output Clarity (2× / 3× Print)", detail: "Preview unlocked pages cleanly right inside your browser." },
      { title: "Download Unlocked PDF", detail: "Save a clean password-free PDF ready for printing or Aadhaar A4 layout." }
    ],
    specTable: {
      caption: "Common Personal PDF Unlock Formats (Authorized Owner Use)",
      headers: ["Document", "Typical Password Hint", "Recommended Scale"],
      rows: [
        ["e-Aadhaar (UIDAI)", "First 4 letters of Name (CAPS) + Year of Birth (8 chars)", "3× Print Clarity"],
        ["e-PAN (NSDL / UTIITSL)", "Full Date of Birth (DDMMYYYY)", "3× Print Clarity"],
        ["Bank / Card Statements", "Customer ID / Name + DOB per bank format", "2× HD Reading"]
      ]
    },
    proTips: [
      "After unlocking an e-Aadhaar PDF here, open it in PDF to JPG (at 3×) or PDF Crop to prep crisp CR80 cards in our Aadhaar A4 Print Layout tool.",
      "Keep unlocked copies stored safely inside encrypted device folders rather than public shared drives."
    ],
    limitations: [
      "Only works when you enter the legitimate valid open password (or for owner-restricted PDFs that open without a user password). Does not crack unknown passwords."
    ],
    faqs: [
      { q: "Is my PDF password or Aadhaar number ever sent over the internet?", a: "Never! Password verification and PDF generation run strictly inside your browser's RAM." },
      { q: "Can this unlock a PDF if I forgot the password?", a: "No. Standard AES/RC4 PDF encryption cannot be bypassed without the legitimate password." },
      { q: "Will an unlocked e-Aadhaar PDF still print sharply?", a: "Yes, choosing 3× render clarity preserves crisp QR codes, portrait detail, and micro-text for A4 card printing." },
      { q: "What if my PDF opens normally without a password prompt, yet blocks printing or merging?", a: "Owner-permission flags (`ignoreEncryption`) are stripped cleanly so your unlocked PDF merges and prints without restriction." },
      { q: "Does it work on phone browsers?", a: "Yes, works seamlessly on Android Chrome, iOS Safari, and desktop browsers." }
    ]
  },
  "sign-pdf": {
    slug: "sign-pdf",
    introParagraphs: [
      "Signing a job offer letter, apartment rental agreement, vendor invoice, or school consent form should not force you to print paper, hunt down a scanner, or upload a confidential legal PDF to a cloud e-signature app that demands an account after two documents.",
      "The imgtool.in Sign PDF tool lets you place your handwritten signature, initials, or date stamp directly onto any PDF page inside local browser memory. Create your signature in three flexible ways—draw smoothly with a mouse or finger, type a clean italic serif signature, or snap a phone photo of your real ink signature on paper and let our shadow cleaner turn the paper background completely transparent.",
      "Because rendering uses Mozilla PDF.js and saving embeds PNG image objects structurally via pdf-lib, existing vector text, fonts, and hyperlinks remain crisp and searchable, with zero uploads, zero signup walls, and zero watermarks."
    ],
    engineeringHeading: "Local PDF.js Coordinate Mapping & Structural pdf-lib Embedding",
    engineeringBody: [
      "Web browsers position draggable DOM overlays from the top-left corner of the page, while the PDF coordinate system (ISO 32000) measures from the bottom-left corner in PostScript points (72 pt per inch). Our exporter converts every placed signature's normalized ratio directly onto exact bottom-left PDF coordinates so placement matches your preview cleanly across A4, US Letter, and custom-sized pages.",
      "Rather than flattening the whole contract into fuzzy JPEG screenshots, pdf-lib embeds only the transparent PNG signature layer and crisp Helvetica Bold date text right on top of the untouched original PDF page stream—preserving text selectability, legal legibility, and lean file weight."
    ],
    steps: [
      { title: "Open any unlocked PDF locally", detail: "Drop your offer letter, rental agreement, invoice, or form. Password-protected PDFs can be unlocked locally first using PDF Unlock." },
      { title: "Create your signature (Draw, Type, or Photo)", detail: "Pick ink color, then draw on the pad, type your name, or upload a phone photo of real ink on paper for automatic transparent background extraction." },
      { title: "Place, drag & scale onto any page", detail: "Switch pages with the arrows, click Place on Page, drag the signature box onto the signature line, adjust scale width, and add a Date or Initials stamp if needed." },
      { title: "Download your signed PDF", detail: "Export immediately with zero signup, zero watermark, and zero server storage." }
    ],
    specTable: {
      caption: "Visual Signature vs. Cryptographic Digital Signature (DSC)",
      headers: ["Signature Type", "What It Proves", "Best Used For"],
      rows: [
        ["Visual Handwritten Sign (This Tool)", "Clean visual ink signature on PDF pages", "Offer letters, rental drafts, vendor invoices, HR forms, consent slips"],
        ["Aadhaar eSign / Class 3 DSC", "PKI cryptographic identity certificate", "GST/MCA filings, court affidavits, tender submissions requiring token verification"]
      ]
    },
    proTips: [
      "When photographing your real signature on paper, hold the phone near a bright window without flash so the automatic transparency cleaner isolates smooth dark ink without grey smudges.",
      "Always inspect your downloaded signed PDF inside a separate viewer (Adobe Reader or Chrome) at 100% zoom before emailing it out."
    ],
    limitations: [
      "This tool adds a clean visual ink image signature—it does NOT apply a cryptographic X.509 / Aadhaar eSign / USB DSC token certificate. Check with your counterparty if a regulatory portal explicitly demands a verified digital certificate.",
      "Locked PDFs displaying an open password prompt must be unlocked inside PDF Unlock before signing."
    ],
    faqs: [
      { q: "Are my confidential offer letters or contracts uploaded to a server?", a: "Never. Both PDF rendering and signature embedding run completely inside your browser tab's RAM." },
      { q: "Is there any daily document cap or sign-up wall?", a: "No. Sign as many documents as you need with zero accounts and zero branding watermarks." },
      { q: "Can I use a real ink signature photographed on my phone?", a: "Yes! Switch to the Photo tab inside Sign PDF and our paper-shadow cleaner automatically turns white paper transparent so only clean ink appears on the line." },
      { q: "Does signing keep text searchable inside the PDF?", a: "Yes. pdf-lib embeds the signature image over original PDF vectors without rasterizing body text." },
      { q: "Is a visual PDF signature legally valid?", a: "For everyday business agreements, offer acceptances, and vendor approvals, visual e-signatures are widely accepted; statutory filings (such as GST, ROC/MCA, or certain property deeds) may require Aadhaar eSign or a USB Class-3 DSC." }
    ]
  },
};
