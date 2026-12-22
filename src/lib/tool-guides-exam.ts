import type { ToolGuideContent } from "./tool-guides-types";

export const EXAM_TOOL_GUIDES: Record<string, ToolGuideContent> = {
  "passport-size-photo": {
    slug: "passport-size-photo",
    introParagraphs: [
      "Paying studio markups every time you need fresh passport or visa prints—or fighting awkward cropping dimensions across India, US, Schengen, and UK portals—is unnecessary when your smartphone already has a high-resolution camera.",
      "The imgtool.in Passport Size Photo Maker formats single digital passport photos as well as ready-to-print A4 and 4×6 inch photo sheets with clean cutting lines. Choose official millimeter/inch country presets (India 35×45 mm, US 2×2 inch, UK 35×45 mm, Schengen Visa, Japan 45×45 mm), align head height inside subtle guide markers, and optionally swap or lighten studio backdrop tint.",
      "Every portrait remains in local browser RAM—ideal for family photos, children's passport prints, and official visa applications."
    ],
    engineeringHeading: "300 DPI Physical Print Math: Converting Millimeters to Exact Pixels",
    engineeringBody: [
      "Print shops expose paper at 300 Dots Per Inch (DPI). An Indian or Schengen 35 × 45 mm passport photograph equates to `(35 / 25.4) × 300 = 413 px` wide by `(45 / 25.4) × 300 = 531 px` tall, while a standard 4×6 inch photo sheet maps to `1200 × 1800 px` (or `1800 × 1200 px` landscape) and easily packs up to 8 passport photos cleanly with 2 mm cut margins.",
      "Our A4 sheet generator lays out crisp rows on a `2480 × 3508 px` 300 DPI canvas and embeds genuine 300 DPI JFIF/PNG resolution metadata so home inkjet printers and commercial photo labs print exact true-to-life millimeter sizes without accidental scaling."
    ],
    steps: [
      { title: "Select country & sheet size", detail: "Pick India 35×45 mm, US 2×2 inch, UK, or Schengen, plus Single Photo, 4×6 Sheet (8 photos), or A4 Sheet (30 photos)." },
      { title: "Upload your front-facing portrait", detail: "Stand against a plain light wall with even front lighting and no harsh shadows behind ears." },
      { title: "Frame head & shoulders inside guide", detail: "Pan and zoom gently so crown-to-chin occupies ~65–75% of frame height with eyes near the horizontal guide." },
      { title: "Download single photo or printable sheet", detail: "Export a crisp 300 DPI JPG or PNG sheet ready for instant lab printing." }
    ],
    specTable: {
      caption: "Official Passport & Visa Photo Dimensions by Region (300 DPI)",
      headers: ["Region / Document", "Physical Size", "300 DPI Pixels", "Recommended Background"],
      rows: [
        ["India Passport / Visa", "35 × 45 mm (or 2×2 in Visa)", "413 × 531 px", "Pure White / Off-White"],
        ["USA Passport & DS-160", "2 × 2 inches (51 × 51 mm)", "600 × 600 px", "Plain White"],
        ["UK / Schengen Europe", "35 × 45 mm", "413 × 531 px", "Light Grey / Cream"],
        ["4×6 Photo Lab Sheet", "101.6 × 152.4 mm", "1800 × 1200 px", "Holds 8 copies cleanly"],
        ["A4 Print Sheet", "210 × 297 mm", "2480 × 3508 px", "Holds up to 30 copies"]
      ]
    },
    proTips: [
      "Ask local photo labs to print your 4×6 inch sheet at '100% Actual Size / Borderless' so passport cutouts measure an exact 35×45 mm with zero edge shrink.",
      "Remove eyeglasses before taking the source photo—both Indian Passport Seva and US State Department rules prohibit glasses due to frame glare.",
      "Pair this tool with Background Remover if your home wall looks slightly cream or uneven."
    ],
    limitations: [
      "This studio handles precision geometric framing, 300 DPI sheet layout, and tinting. Ensure your original photo has neutral expression, both ears visible, and uniform lighting."
    ],
    faqs: [
      { q: "How many passport photos fit on one 4×6 inch print?", a: "Our 4×6 landscape sheet packs 8 standard 35×45 mm photos (or 6 standard 2×2 inch US photos) with clear cut borders." },
      { q: "Do local print shops print 4×6 sheets directly?", a: "Yes! Save the 4×6 sheet JPG onto a phone or USB drive—nearly every lab charges a tiny flat postcard print fee for all 8 copies." },
      { q: "Are 300 DPI tags actually written into the downloaded file?", a: "Yes, our binary JFIF/PNG writer embeds 300 DPI physical metadata directly into the output." },
      { q: "Can I download just one single digital photo for online visa portals?", a: "Yes, choose Single Photo Output to export one clean 600×600 or 413×531 digital file." },
      { q: "Are family and children's photos kept private?", a: "100%. Every crop, tint, and sheet composition runs inside your own browser tab." }
    ]
  },
  "pan-card-photo": {
    slug: "pan-card-photo",
    introParagraphs: [
      "Applying for a new PAN card or updating KYC through Protean (formerly NSDL e-Gov) or UTIITSL portals frequently stalls at the upload stage due to ultra-strict photo and signature rules. Uploading a standard 1080p selfie triggers errors for wrong pixel dimensions, invalid DPI headers, or oversized file weight.",
      "The imgtool.in PAN Card Photo & Signature Resizer gives you dedicated one-click tabs for both Protean (NSDL) and UTIITSL portals. For photos, it formats exact 3.5 × 2.5 cm (`213 × 213 px` for UTIITSL or `197 × 276 px` / `295 × 413 px` at 200–300 DPI) strictly under 30 KB or 50 KB; for signatures, it formats crisp black ink on white paper strictly under 60 KB.",
      "Crucially, unlike ordinary crop tools that leave default 72 DPI or 96 DPI headers, our exporter writes genuine 200 DPI or 300 DPI JFIF metadata directly into the JPEG binary stream."
    ],
    engineeringHeading: "Why Both Pixels AND JFIF Binary DPI Tags Matter for PAN Portals",
    engineeringBody: [
      "UTIITSL validates two independent conditions on upload: exact pixel count (`213 × 213 px` for photo, `4.5 × 2 cm` scaled for signature) AND the embedded JFIF `Xdensity / Ydensity` bytes inside the JPEG header (`300 DPI` for photo, `600 DPI` for signature). Protean (NSDL) similarly checks `200 DPI` (`3.5 × 2.5 cm`) strictly under 50 KB.",
      "HTML5 Canvas `toBlob('image/jpeg')` writes `96 DPI` or `72 DPI` by default, which causes portal checks to fail even when pixels look right. Our binary JFIF patcher overwrites bytes `11–15` of the `APP0` header immediately after compression, satisfying both file weight and DPI inspection cleanly."
    ],
    steps: [
      { title: "Pick Portal & Document Type", detail: "Select Protean (NSDL) Photo, UTIITSL Photo (213×213px 300 DPI), NSDL Signature, or UTIITSL Signature (600 DPI)." },
      { title: "Upload portrait or scanned signature", detail: "Load your front-facing headshot or clean dark-ink signature on white unruled paper." },
      { title: "Adjust framing & optional signature contrast", detail: "Center face framing or boost contrast on signature paper so faint pencil-grey shadows turn pure white." },
      { title: "Export ready-to-upload JPEG", detail: "Verify the green DPI + Pixel + KB validation summary and download immediately." }
    ],
    specTable: {
      caption: "Official Protean (NSDL) vs. UTIITSL PAN Card Upload Specs",
      headers: ["Portal & Asset", "Physical / Pixel Target", "Required DPI", "Max File Size"],
      rows: [
        ["UTIITSL Photograph", "213 × 213 px", "300 DPI", "Under 30 KB (JPEG)"],
        ["UTIITSL Signature", "4.5 × 2 cm (~1063 × 472 px or scaled)", "600 DPI", "Under 60 KB (JPEG)"],
        ["Protean (NSDL) Photo", "3.5 × 2.5 cm (~197 × 276 px)", "200 DPI", "Under 50 KB (JPEG)"],
        ["Protean (NSDL) Signature", "2 × 4.5 cm (~354 × 157 px)", "200 DPI", "Under 50 KB (JPEG)"]
      ]
    },
    proTips: [
      "Write your signature cleanly using black gel or ballpoint ink on bright unruled A4 printer paper in daylight before snapping a flat overhead photo.",
      "If your signature image has grey shadows, run it through Signature Cleaner first or turn on Auto Clean Ink inside the PAN Signature tab.",
      "Never rename a `.png` file extension to `.jpg` manually—always export genuine JPEG format."
    ],
    limitations: [
      "Always verify the specific PAN portal form prompt on your screen in case Protean/UTIITSL updates minor KB brackets for new e-KYC flows."
    ],
    faqs: [
      { q: "Does this tool actually set 300 DPI and 600 DPI inside the JPEG file?", a: "Yes! It writes true binary JFIF APP0 DPI density bytes directly into the JPEG header, which you can verify in Windows Properties → Details or our Image DPI Converter." },
      { q: "What is the exact UTIITSL photo pixel size?", a: "UTIITSL requires 213 × 213 pixels at 300 DPI in JPEG format strictly under 30 KB." },
      { q: "Why does NSDL ask for 3.5 × 2.5 cm at 200 DPI?", a: "At 200 DPI, 2.5 cm × 3.5 cm equals 197 × 276 pixels (portrait orientation), staying comfortably under the 50 KB ceiling." },
      { q: "Are my PAN photo and signature kept private?", a: "100% private. Zero files are uploaded anywhere—your browser performs cropping, ink cleanup, DPI tagging, and compression locally." },
      { q: "Can I use this for minor/correction PAN applications too?", a: "Yes, NSDL and UTIITSL use the exact same digital photo and signature specs for new cards, corrections, and reprints." }
    ]
  },
  "aadhaar-card-print-setting-a4": {
    slug: "aadhaar-card-print-setting-a4",
    introParagraphs: [
      "Printing a downloaded e-Aadhaar, Voter ID, Driving Licence, or Health Card at normal wallet-friendly PVC/CR80 card proportions—with crisp front and back alignment on an A4 sheet—is surprisingly tedious in Word or paint apps.",
      "The imgtool.in Aadhaar & ID Card A4 Print Layout tool lets you load cropped front and back images (or extract them straight from your unlocked e-Aadhaar via PDF to JPG), place them side-by-side or stacked at exact ISO CR80 card size (`85.6 × 53.98 mm`), add neat dashed scissor cut borders, and download a 300 DPI A4 PNG or printable A4 PDF.",
      "Because Aadhaar and national ID cards contain highly sensitive personal biometrics and QR data, this layout engine operates strictly offline in browser RAM."
    ],
    engineeringHeading: "Exact ISO/IEC 7810 ID-1 (CR80) Scaling on 300 DPI A4 Canvas",
    engineeringBody: [
      "Standard banking cards, PAN cards, and wallet-sized Aadhaar cutouts follow the ISO/IEC 7810 ID-1 specification: `85.60 mm × 53.98 mm` (approximately `3.37 × 2.125 inches`). On a 300 DPI A4 sheet (`210 × 297 mm` = `2480 × 3508 px`), each card measures exactly `1011 × 638 px`.",
      "Our tool supports Side-by-Side Horizontal placement (ideal for folding and laminating cleanly) or Dual Vertical placement, plus an optional 'Keep Masked / Blurred Tip' reminder and a one-click Print Sheet or PDF export."
    ],
    steps: [
      { title: "Prepare Front & Back ID images", detail: "If you have an encrypted e-Aadhaar PDF, unlock it locally with PDF Unlock and convert/crop the front and back card halves." },
      { title: "Upload Front and Back cards", detail: "Drop both card sides; optionally fine-tune brightness/contrast or apply a neat 1px cut border." },
      { title: "Choose Card Size & Sheet Arrangement", detail: "Select Standard CR80 (85.6×54 mm) or Slightly Larger Print (90×57 mm), plus Horizontal Fold or Vertical Stack." },
      { title: "Download 300 DPI A4 PNG or Print PDF", detail: "Save the high-res A4 sheet or trigger direct browser printing at 100% scale." }
    ],
    specTable: {
      caption: "ID Card Print Proportions on A4 Sheet (300 DPI)",
      headers: ["Preset Mode", "Physical Card Size", "Pixels Per Side (300 DPI)", "Best For"],
      rows: [
        ["Standard CR80 Wallet Size", "85.6 × 54 mm", "1011 × 638 px", "Standard lamination & wallet pouches"],
        ["Foldable Back-to-Back Pair", "85.6 × 54 mm side-by-side", "2022 × 638 px combined", "Single fold before laminating"],
        ["Enlarged Readable Print", "95 × 60 mm", "1122 × 709 px", "Photocopy submissions & senior citizens"]
      ]
    },
    proTips: [
      "Always print your saved A4 PDF at 'Actual Size / 100%' in printer settings—avoid 'Fit to Printable Area' which shrinks cards by ~4%.",
      "Need to hide your first 8 Aadhaar digits before submitting a rental or hotel photocopy? Mask them permanently in Blur & Redact first!",
      "Use Horizontal Side-by-Side with zero gap when you want to fold Front onto Back cleanly inside one lamination pouch."
    ],
    limitations: [
      "You must crop your Front and Back card edges cleanly beforehand (using Crop Image or PDF Crop) so the full CR80 box fills neatly without giant white borders."
    ],
    faqs: [
      { q: "Are my Aadhaar front and back photos uploaded anywhere?", a: "Never! Everything runs strictly inside your browser's local RAM; disconnecting Wi-Fi after loading still prints cleanly." },
      { q: "Can I use this for Voter ID, RC Book, or Ayushman cards too?", a: "Yes, any front-and-back ID card prints at exact wallet proportions on A4." },
      { q: "How do I extract the card from a password-protected e-Aadhaar PDF first?", a: "Use our local PDF Unlock tool with your 8-character Aadhaar password, then extract or crop the card page with PDF to JPG / Crop Image." },
      { q: "Should I download PNG or PDF for printing?", a: "PDF guarantees exact A4 page sizing across Windows, macOS, and print shop PCs without accidental image scaling." },
      { q: "Can I place two copies of the front/back pair on one A4 sheet?", a: "Yes, toggle 'Duplicate Pair (2 Sets on A4)' to print two complete front+back sets on a single sheet." }
    ]
  },
  "government-photo-resizer": {
    slug: "government-photo-resizer",
    introParagraphs: [
      "Every Indian government recruitment board enforces a slightly different combination of pixel dimensions, aspect ratios, minimum/maximum kilobyte ranges, and background clarity. Guessing numbers manually often triggers 'Invalid Photo Dimension' or 'File Size Must Be Between 20KB and 50KB' errors minutes before application deadlines.",
      "The imgtool.in Govt & Exam Photo Resizer unifies 20+ verified exam and ID presets inside a single privacy-first studio—covering SSC (CGL, CHSL, GD, MTS), UPSC CSE/CDS/NDA, IBPS & SBI PO/Clerk, NEET UG/PG, JEE Main, GATE, RRB NTPC/Group D, Police recruitments, Passport, and custom pixel/KB rules.",
      "You can crop tightly around your head and shoulders, optionally attach an SSC Name + Date of Photograph strip, tune exact minimum/maximum KB boundaries, and export compliant JPEGs strictly offline."
    ],
    engineeringHeading: "Solving Dual Constraints: Exact Pixels AND Strict Min–Max KB Brackets",
    engineeringBody: [
      "Many portals don't just cap maximum size—for instance, IBPS requires 200×230 px strictly between 20 KB and 50 KB. If a crisp low-detail portrait compresses down to 14 KB at 85% quality, the portal rejects it for being *too small*!",
      "Our dual-bound compressor tests JPEG quality upward up to 100% (and even switches to minimal chroma subsampling / gentle border clean padding when allowed) if output falls below the portal's minimum KB floor, while capping cleanly beneath the maximum KB ceiling."
    ],
    steps: [
      { title: "Select Exam / Portal Preset", detail: "Pick SSC, UPSC, IBPS, SBI, NEET, JEE, GATE, RRB, or enter custom Width × Height + Min/Max KB." },
      { title: "Upload Photo, Signature, or Thumb Print", detail: "Load JPG, PNG, WebP, or iPhone HEIC captures locally." },
      { title: "Adjust Crop Framing & Optional Date Strip", detail: "Center head-and-shoulders cleanly inside the exact target aspect ratio, or toggle Name + Date strip." },
      { title: "Export Verified Exam JPEG", detail: "Confirm pixel dimensions, DPI header, and exact KB sit right inside the green zone before saving." }
    ],
    specTable: {
      caption: "Popular Indian Exam Photo & Signature Dimension Cheat Sheet (Verify Official Notification)",
      headers: ["Exam / Portal", "Photo Dimensions", "Photo KB Limit", "Signature Dimensions & KB"],
      rows: [
        ["SSC (CGL / CHSL / GD / MTS)", "3.5 × 4.5 cm (~413×531 or 350×450 px)", "20 KB – 50 KB", "4.0 × 2.0 cm | 10 KB – 20 KB"],
        ["UPSC (CSE / NDA / CDS)", "350×350 to 1000×1000 px (3:4 / 1:1)", "20 KB – 300 KB", "350×350 to 1000×1000 | 20–300 KB"],
        ["IBPS / SBI (PO / Clerk)", "200 × 230 px", "20 KB – 50 KB", "140 × 60 px | 10 KB – 20 KB"],
        ["NEET UG / NTA JEE", "Passport + Postcard (4×6 in)", "10 KB – 200 KB", "Black ink white paper | 4 KB – 30 KB"],
        ["GATE / IIT JAM", "480 × 640 px (3.5×4.5 cm)", "5 KB – 200 KB", "80×280 to 160×560 px | 5–150 KB"],
        ["RRB Railway / Police", "320 × 240 / 35×45 mm", "20 KB – 70 KB", "140 × 60 px | 10 KB – 40 KB"]
      ]
    },
    proTips: [
      "Always cross-check the latest official notification PDF for your exam cycle—boards occasionally update SSC live-capture vs upload rules or UPSC pixel thresholds.",
      "Use clean unruled white paper and black pen for signatures, and run through Signature Cleaner first if lighting left grey shadows.",
      "Don't stretch a landscape selfie into 200×230 portrait—use center fill crop so faces stay natural."
    ],
    limitations: [
      "Preset rules are maintained carefully as helpful defaults; official exam portals remain the final authority if a board revises guidelines mid-year."
    ],
    faqs: [
      { q: "What if my resized 200×230 photo ends up under 20 KB and IBPS rejects it?", a: "Our solver pushes quality up toward 98% to raise byte weight above the 20 KB minimum while staying comfortably below 50 KB." },
      { q: "Can I enter custom width, height, and KB values for a state exam not listed?", a: "Yes! Choose 'Custom Exam Specification' at the top of the preset list to type any exact pixel dimensions and KB cap." },
      { q: "Does SSC require Name and Date on the photo?", a: "For notifications that mandate printed Name & DOP—or when you prefer clarity—you can toggle the Name & Date strip right inside this tool or our dedicated SSC Photo Date Adder." },
      { q: "Are student photos and signatures stored on your servers?", a: "No. Every crop and resize executes locally in browser memory." },
      { q: "Can I resize a signature to 140×60 pixels under 20 KB?", a: "Yes, switch to the IBPS/RRB Signature preset (140×60 px, 10–20 KB)." }
    ]
  },
  "ssc-photo-date-adder": {
    slug: "ssc-photo-date-adder",
    introParagraphs: [
      "Multiple SSC, Defence, Police, and State PSC notifications instruct candidates to print their full name and the Date of Photograph (DOP) on a crisp white strip along the bottom edge of their application photo—typically taken within three months of notification.",
      "Drawing text sloppily in phone gallery apps frequently causes misaligned boxes, blurry illegible dates, or bloated file sizes over 50 KB. Our SSC Photo Name & Date Adder cleanly appends a proportional solid white band at the bottom of your portrait, centers crisp sans-serif text in pure black, enforces standard 3.5 × 4.5 cm portrait proportions, and automatically compresses the finished photo into the safe 20 KB – 50 KB bracket.",
      "Zero server uploads—your portrait stays private in local browser RAM."
    ],
    engineeringHeading: "Legible Typography Scaling & Strict 20–50 KB Compression",
    engineeringBody: [
      "Simply overlaying text onto the bottom chest area of a shirt hurts contrast and can violate portal checks. Instead, our tool resizes and frames your portrait cleanly into standard `413 × 531 px` (or `350 × 450 px`) dimensions with a dedicated lower 16% high-contrast `#FFFFFF` strip and bold centered uppercase typography.",
      "After stamping your Name and Date, the built-in target compressor ensures final JPEG size lands cleanly between 25 KB and 48 KB."
    ],
    steps: [
      { title: "Upload your passport portrait", detail: "Choose a clear front-facing photo taken against a light plain backdrop." },
      { title: "Enter Name and Date of Photograph (DOP)", detail: "Type your name cleanly (or toggle Name On/Off if only Date is required) and pick the photo capture date." },
      { title: "Customize layout & date format", detail: "Choose DD-MM-YYYY or DD/MM/YYYY format, adjust strip thickness, and preview clarity." },
      { title: "Download 20–50 KB exam JPEG", detail: "Save the crisp stamped JPEG ready for SSC, Police, or Defence portals." }
    ],
    specTable: {
      caption: "SSC & State Exam Date-on-Photo Formatting Standards",
      headers: ["Parameter", "Recommended Value", "Reason"],
      rows: [
        ["Dimensions", "350 × 450 px or 413 × 531 px", "Matches 3.5 × 4.5 cm aspect ratio cleanly"],
        ["Strip Color", "Pure White (#FFFFFF)", "Maximum OCR & human verifier legibility"],
        ["Text Style", "Bold Black Uppercase Sans-Serif", "Stays readable even at 30 KB"],
        ["File Weight", "25 KB – 48 KB (JPEG)", "Safely inside typical 20–50 KB limit"]
      ]
    },
    proTips: [
      "Always check the latest official SSC notification first—some newer SSC cycles switched to live webcam capture or date-free upload, whereas Police/State forms still require DOP strips.",
      "Keep the Date of Photograph within 90 days prior to the application notification date as required by most boards.",
      "Do not check 'Include Name' if the specific form only asks for Date, and vice-versa—you can toggle either line independently."
    ],
    limitations: [
      "Ensure the bottom edge of your portrait doesn't place your chin too low before adding the white strip; use framing zoom/offset to leave breathing room."
    ],
    faqs: [
      { q: "Can I add only the Date without my Name?", a: "Yes! Leave the Name field blank or toggle Show Name off to print only the Date line centered in the strip." },
      { q: "Will the output automatically stay under 50 KB?", a: "Yes, target compression defaults to ~42 KB so it comfortably clears both 20 KB min and 50 KB max limits." },
      { q: "What date format is safest for Indian exam portals?", a: "DD-MM-YYYY (e.g., 10-12-2026) is universally recognized without month/day confusion." },
      { q: "Does it blur my portrait to squeeze under 50 KB?", a: "No. At 350×450 or 413×531 px, 42 KB retains ~85%+ JPEG quality—razor sharp for both face and date text." },
      { q: "Are candidate photos stored anywhere?", a: "Never. Everything runs offline inside your browser." }
    ]
  },
  "signature-to-transparent-png": {
    slug: "signature-to-transparent-png",
    introParagraphs: [
      "Snapping a phone photo of your signature on paper almost always captures gray camera shadows, warm tungsten yellow casts, or ruled notebook lines. Pasting that raw rectangle onto a PDF contract, Word offer letter, or digital application looks amateurish and messy.",
      "The imgtool.in Signature Cleaner & Transparent PNG Extractor turns any raw paper signature photo into a crisp, high-contrast digital ink stroke. Using adaptive luminance thresholding and ink-color remapping (Pure Black, Royal Blue Pen, or Original Ink), it eliminates off-white paper noise completely and trims transparent edges cleanly.",
      "Need a flat white-background JPEG under 20 KB for SSC, IBPS, or PAN uploads instead? Toggle White JPEG Mode right inside the same workspace."
    ],
    engineeringHeading: "Luminance Thresholding & Anti-Aliased Ink Alpha Mapping",
    engineeringBody: [
      "Hard binary black-and-white cutoffs make curved pen strokes look jagged and pixelated. Instead, our cleaner calculates perceptual luminance (`0.299R + 0.587G + 0.114B`) across every pixel, treats paper regions above your Paper Cutoff slider as transparent (`alpha = 0`), and smoothly ramps ink alpha across the edge boundary so cursive loops stay silky smooth.",
      "Enabling Auto-Trim Padding scans the bounding box of actual ink strokes and crops excess empty desk space, adding clean 16px transparent breathing room automatically."
    ],
    steps: [
      { title: "Take a photo of your signature on plain white paper", detail: "Sign with dark blue or black pen in bright even light and crop close." },
      { title: "Tune Paper Cutoff & Ink Darkness sliders", detail: "Slide Paper Cutoff until paper texture disappears while thin loops stay solid." },
      { title: "Select Ink Color & Auto-Trim", detail: "Keep Original Ink, enforce crisp Black Ink, or choose Classic Blue Ballpoint, with optional Auto-Trim." },
      { title: "Download Transparent PNG or Exam JPG", detail: "Save a transparent PNG for PDFs/Docs, or switch to White-Background JPG under 20 KB for exam portals." }
    ],
    specTable: {
      caption: "Digital Signature Export Modes",
      headers: ["Use Case", "Export Mode", "Ink Color", "Target Size"],
      rows: [
        ["Word / Google Docs / PDF Contracts", "Transparent PNG", "Black or Royal Blue", "Auto-trimmed natural px"],
        ["SSC / IBPS / RRB Exam Portals", "White-BG JPEG", "Pure Black on #FFFFFF", "10 KB – 20 KB (e.g. 140×60 px)"],
        ["PAN Card (NSDL / UTIITSL)", "White-BG JPEG", "Black Ink", "Under 50–60 KB (pair with PAN tool)"]
      ]
    },
    proTips: [
      "Always sign on blank unruled A4 printing paper rather than ruled notebook pages for the cleanest automatic cutout.",
      "Avoid standing directly between a ceiling bulb and the paper—cast shadows darken half the paper and narrow your threshold sweet spot.",
      "For official PDF agreements, Transparent PNG drops neatly over signature lines without hiding underlying border lines."
    ],
    limitations: [
      "Heavy shadows across half the page or dark blue ruled lines matching blue ink color cannot be separated purely by luminance; shoot in even daylight near a window."
    ],
    faqs: [
      { q: "How do I put my transparent signature onto a PDF?", a: "Export Transparent PNG here, then insert it directly as an image in Adobe Reader, LibreOffice, Google Docs, or Word without any white box covering text." },
      { q: "Can I use this for IBPS or SSC signature uploads?", a: "Yes! Switch Output Mode to White-Background JPG, enable optional target compression (15 KB), and upload cleanly." },
      { q: "Is it safe to clean my legal signature online here?", a: "Yes—your signature is never transmitted across the internet. Everything runs 100% locally inside your browser tab." },
      { q: "Why does my blue pen signature look faint?", a: "Switch Ink Mode to 'Pure Black Ink' and adjust Darkness slightly to give weak ballpoint scans dark ink density." },
      { q: "What does Auto-Trim Margin do?", a: "It detects the exact rectangle around your signature strokes and strips huge empty paper margins automatically." }
    ]
  },
  "image-dpi-converter": {
    slug: "image-dpi-converter",
    introParagraphs: [
      "Many printing presses, academic journal portals, book cover platforms, and government forms reject image uploads claiming 'Image must be 300 DPI' or '600 DPI required'—even when your photo already has crisp resolution!",
      "Most online 'DPI converters' either lie by re-saving your image on HTML5 Canvas (which actually strips DPI back down to browser default 72/96 DPI!) or silently stretch pixel dimensions into blurry giant files. The imgtool.in Image DPI / PPI Converter reads real binary JFIF `APP0` and PNG `pHYs` chunks, and writes genuine `72`, `150`, `200`, `300`, or `600` DPI metadata straight into your file header.",
      "You can keep original crisp pixels untouched (Metadata-Only Binary Patch) OR optionally resample physical print dimensions (e.g. 3.5 × 4.5 cm at 300 DPI) cleanly inside your browser."
    ],
    engineeringHeading: "How True Binary DPI Header Writing Differs From Fake Canvas Re-Saves",
    engineeringBody: [
      "JPEG files store physical print density inside the `FFE0` (`JFIF APP0`) segment at bytes 11–15 (`units = 1` for dots-per-inch, plus big-endian `Xdensity` and `Ydensity`). PNG files store pixels-per-meter inside a `pHYs` chunk (`Math.round(DPI / 0.0254)`) protected by a strict 32-bit CRC checksum.",
      "Browser `canvas.toBlob()` ignores DPI completely. Our binary patcher inspects your existing header, updates or injects valid JFIF/PNG DPI bytes with recalculated CRC32 checksums, and returns a genuinely compliant 300 DPI or 600 DPI file with zero JPEG re-compression generation loss!"
    ],
    steps: [
      { title: "Drop any JPG, PNG, or WebP image", detail: "Instant diagnostic reader inspects current pixels and embedded DPI header (JFIF APP0 or PNG pHYs)." },
      { title: "Pick Target DPI (200, 300, 600, or custom)", detail: "Tap common presets for PAN (300/600 DPI), print labs (300 DPI), or journals." },
      { title: "Choose Metadata-Only Patch vs. Print Resample", detail: "Keep original lossless quality via header-only patch (for JPG/PNG), or enter physical print inches/cm to resample pixels too." },
      { title: "Download & verify DPI", detail: "Verify the file's Windows Details / macOS Inspector shows exact 300 DPI or 600 DPI metadata." }
    ],
    specTable: {
      caption: "DPI Standards & Required Pixel Resolution Reference",
      headers: ["Target DPI", "Use Case", "4×6 Inch Print Pixels", "A4 Print Pixels"],
      rows: [
        ["72 – 96 DPI", "Screens, websites, UI graphics", "288 × 432 px", "595 × 842 px"],
        ["150 DPI", "Draft office flyers & posters", "600 × 900 px", "1240 × 1754 px"],
        ["200 DPI", "NSDL PAN / quick document portals", "800 × 1200 px", "1654 × 2339 px"],
        ["300 DPI", "Photo labs, magazines, UTIITSL PAN, print books", "1200 × 1800 px", "2480 × 3508 px"],
        ["600 DPI", "Line-art signatures & archival scanning", "2400 × 3600 px", "4960 × 7016 px"]
      ]
    },
    proTips: [
      "If your original photo is already 2000×3000 px and a portal rejects it for saying '96 DPI', choose 'Header-Only Metadata Patch to 300 DPI'—zero quality loss and instant compliance!",
      "If your file is an Apple HEIC or WebP, our tool cleanly converts it to JPG or PNG first before writing the binary 300 DPI header.",
      "Avoid stretching a tiny 300×300 px web thumbnail up to 3000×3000 px expecting sharper prints—always start from high-resolution originals."
    ],
    limitations: [
      "WebP files do not use a universally supported print DPI metadata header across Windows/macOS; convert WebP to JPG or PNG when submitting print DPI requirements."
    ],
    faqs: [
      { q: "Will Windows File Properties → Details show 300 DPI after downloading?", a: "Yes! Because we patch actual binary JFIF APP0 (for JPEG) and pHYs CRC32 (for PNG) segments, both Windows Explorer and macOS Preview read the exact new DPI." },
      { q: "Does changing DPI from 96 to 300 degrade JPEG quality?", a: "No! In Header-Only Mode we do not even re-encode pixel data—the exact image bytes stay intact with only the density header updated." },
      { q: "Can I convert a 72 DPI screenshot into 300 DPI?", a: "Yes. Keep in mind that if the screenshot is tiny (say 400 px wide), at 300 DPI its physical print width is 1.33 inches unless you also resample pixels." },
      { q: "Which DPI is best for UTIITSL PAN Card?", a: "UTIITSL expects 300 DPI for photos (213×213 px) and 600 DPI for signatures." },
      { q: "Is my file uploaded anywhere?", a: "No, binary byte inspection and patching run strictly inside your browser." }
    ]
  },
  "auto-id-redactor": {
    slug: "auto-id-redactor",
    introParagraphs: [
      "Sending an unmasked Aadhaar card, PAN card, cancelled cheque, or bank statement screenshot to a hotel desk, broker, or online marketplace exposes far more personal information than the verifier actually needs. Manually hunting down every printed phone number, email address, IFSC code, and 12-digit ID across a busy scan is slow—and zooming in with a phone marker pen often leaves translucent strokes that anyone can lighten back into readable text.",
      "The imgtool.in Auto ID Redactor combines on-device Tesseract.js optical character recognition (OCR) with strict pattern matching built for Indian and international documents. It runs inside your own browser tab to highlight candidate Aadhaar numbers, PAN cards, payment cards, phone numbers, email addresses, UPI IDs, and IFSC codes—then covers approved regions with irreversible solid black rectangles while automatically stripping EXIF and GPS tags on export.",
      "For Aadhaar KYC submissions, toggle Aadhaar KYC mode to black out only the first eight digits and leave the trailing four digits legible for verification, or uncheck it to conceal the entire twelve-digit sequence."
    ],
    engineeringHeading: "How On-Device OCR Word Boxes & Irreversible Masking Work",
    engineeringBody: [
      "When you click Auto-Detect IDs & Text, the page dynamically loads Tesseract.js version 7 (LSTM English engine) into browser memory, converts a moderately scaled working copy of your document to high-contrast grayscale, and extracts word-level bounding boxes alongside line grouping. Multi-word sliding windows stitch split tokens back together so formatted numbers like 1234 5678 9012, +91 98765 43210, and 16-digit card blocks are captured cleanly as complete rectangles.",
      "Because all pixel edits paint directly onto an HTML5 Canvas and re-encode fresh PNG or JPEG bytes via canvas.toBlob, the original RGB values underneath a Solid Blackout rectangle are permanently overwritten with pure #000000 pixels before download. No hidden PDF text layer, no editable SVG overlay, and no camera EXIF thumbnail survive in the exported image."
    ],
    steps: [
      { title: "Drop your document scan or photo", detail: "Open an Aadhaar photo, PAN card scan, invoice screenshot, or cheque copy. Nothing leaves your device." },
      { title: "Run local Auto-Detect scan", detail: "Click Auto-Detect IDs & Text. On the very first visit, your browser fetches the Tesseract English language pack once and caches it locally." },
      { title: "Review matches & switch Aadhaar mode", detail: "Toggle detected items on or off in the side list. Choose whether Aadhaar hides the first 8 digits only (KYC format) or all 12 digits." },
      { title: "Drag manual boxes over QR codes & faces", detail: "OCR reads text characters only. Drag manually across Aadhaar QR codes, barcodes, addresses, signatures, or photos that must also stay private." },
      { title: "Export PNG & verify at 100% zoom", detail: "Download your masked copy as sharp PNG (recommended) or JPG, then visually inspect every corner before sharing." }
    ],
    specTable: {
      caption: "Patterns Detected Automatically by Local OCR",
      headers: ["Category", "Typical Format Matched", "Default Redaction Advice"],
      rows: [
        ["Aadhaar Number", "12 digits (spaced 4-4-4 or continuous)", "Mask first 8 digits for KYC or full 12 for general sharing"],
        ["PAN Number", "5 letters + 4 digits + 1 letter (ABCDE1234F)", "Full solid blackout unless specifically requested"],
        ["Payment Cards", "13–19 digits (4-4-4-4 blocks or hyphenated)", "Full blackout; never send unmasked CVV or expiry"],
        ["Indian / Intl Phone", "10-digit mobile starting 6–9 or +91 prefixed", "Solid blackout on public listings and review screenshots"],
        ["Email & UPI ID", "Standard user@domain and user@bank handles", "Blackout handles exposing personal phone numbers"],
        ["IFSC Code", "4 letters + 0 + 6 alphanumeric characters", "Mask when publishing payout or refund receipts publicly"]
      ]
    },
    proTips: [
      "Always cover the printed QR code on an Aadhaar card manually before sharing a masked copy. An uncovered QR code still stores your complete unmasked demographic record and photo.",
      "Choose Solid Blackout over Coarse Pixelate for ID numbers and digits. Even strong mosaic blocks can sometimes hint at high-contrast character shapes across short 4-digit spans.",
      "If a scan came directly from an angled phone shot, straighten it first inside Rotate & Flip Image or enhance contrast in Image Enhancer so OCR reads sharper glyphs."
    ],
    limitations: [
      "The first time you run OCR on a browser, Tesseract.js downloads its English language model over the network once to cache locally (your document image itself is never uploaded).",
      "Optical character recognition can miss rotated text, dark shadows, reflective plastic card lamination glare, fancy cursive scripts, Devanagari or regional-script lines, and handwritten notes. Never treat automated detection as a substitute for a quick final eye check."
    ],
    faqs: [
      { q: "Does my Aadhaar or PAN photo get uploaded for OCR?", a: "No. Once the generic Tesseract.js English model loads into browser cache, every pixel of your ID image is scanned locally in browser RAM with zero server upload." },
      { q: "Why should I also cover the QR code on a masked Aadhaar?", a: "Aadhaar QR codes encode your full unmasked data (name, address, DOB, and photograph). Covering the printed 12 digits while leaving the QR readable defeats the purpose of masking." },
      { q: "Can someone remove the black box in Photoshop or brighten it?", a: "No. Solid Blackout paints pure opaque black pixels onto a flattened canvas export—there are no layers, transparency, or original pixels saved behind the rectangle." },
      { q: "Why did OCR miss one digit on a glossy PVC card?", a: "Flash glare or slight tilt often breaks a 4-digit block into letters like O instead of 0. Simply drag a manual blackout box directly over any missed area on the canvas." },
      { q: "Why does PNG look sharper than JPG for masked IDs?", a: "PNG is lossless and prevents JPEG compression ringing around sharp black blackout edges and small printed letters." }
    ]
  },
  "increase-image-size-in-kb": {
    slug: "increase-image-size-in-kb",
    introParagraphs: [
      "Government recruitment portals in India do not just enforce maximum upload sizes—they enforce strict minimum byte floors. It is remarkably common to scan a crisp black-ink signature or passport headshot, resize it accurately to 140 × 60 px or 200 × 230 px, and immediately hit an upload error demanding at least 10 KB or 20 KB while your clean file sits at 7.4 KB.",
      "The imgtool.in Increase Image Size in KB tool solves that exact bottleneck cleanly inside your browser. Instead of forcing you to paste random shapes or blow up pixel dimensions past portal limits, it tries maximum clean JPEG quality and your requested DPI header (200, 300, or 600 DPI) first—and when fixed exam pixel limits still cap natural file size below the portal floor, offers standards-compliant JPEG COM (comment segment) padding to hit your target KB accurately.",
      "Every file starts with genuine FF D8 FF JPEG headers, decodes flawlessly across Windows, macOS, Android, and server-side image libraries, and keeps your original portrait or signature crisp without unnecessary blurry upscaling."
    ],
    engineeringHeading: "Natural Quality Boost vs. Standards-Compliant JPEG COM Segments",
    engineeringBody: [
      "An official 200 × 230 px JPEG passport photo containing only 46,000 pixels naturally compresses to roughly 12–18 KB even near quality 98, because plain studio backdrops carry very little entropy. Forcing higher pixel dimensions would violate the portal's pixel check, leaving no natural way to cross a 20 KB floor using pixel data alone.",
      "ISO/IEC 10918-1 (the JPEG specification) explicitly defines marker 0xFF 0xFE (COM — Comment Segment) for harmless ASCII metadata blocks inside valid JPEG bitstreams. When Exact Target mode is active, our binary writer inserts properly length-framed comment segments right after the SOI marker so total disk size reaches your requested KB cleanly while every pixel, color channel, and dimension remains byte-accurate and unblurred."
    ],
    steps: [
      { title: "Upload your undersized JPG, PNG, or signature", detail: "Drop any small photo or scan (for example, an 8 KB signature or 13 KB passport headshot)." },
      { title: "Pick an exam preset or enter target KB", detail: "Click quick brackets such as SSC Photo (20–50 KB), IBPS Signature (10–20 KB), UPSC Photo, or type any custom KB target between 5 and 2000 KB." },
      { title: "Select Exact Target vs. Natural Pixels Only", detail: "Keep Exact Target enabled when pixel dimensions are fixed strictly by your portal; choose Natural Only if you prefer pure image data with optional upscaling." },
      { title: "Pick DPI header & download JPG", detail: "Set 200 DPI or 300 DPI if required (e.g., PAN/passport rules), verify the live KB readout, and save your compliant JPEG." }
    ],
    specTable: {
      caption: "Common Indian Exam Minimum-to-Maximum KB Brackets",
      headers: ["Portal / Document", "Typical Photo Floor & Cap", "Typical Signature Bracket", "Recommended Target"],
      rows: [
        ["SSC (CGL / CHSL / MTS)", "20 KB – 50 KB", "10 KB – 20 KB", "32 KB photo / 15 KB sign"],
        ["IBPS / SBI Banking", "20 KB – 50 KB (200×230 px)", "10 KB – 20 KB (140×60 px)", "30 KB photo / 15 KB sign"],
        ["UPSC Civil Services", "20 KB – 300 KB", "20 KB – 300 KB", "60 KB photo / 35 KB sign"],
        ["NEET / NTA Portals", "10 KB – 200 KB", "4 KB – 30 KB", "50 KB photo / 15 KB sign"],
        ["PAN (NSDL / UTIITSL)", "Under 30–50 KB (213×213 px)", "Under 50–60 KB", "25 KB photo / 22 KB sign"]
      ]
    },
    proTips: [
      "Aim near the comfortable middle of any portal bracket—around 30 KB for a 20–50 KB slot—so differences between decimal KB (1000 B) and binary KiB (1024 B) calculators never trigger an edge rejection.",
      "Always verify pixel dimensions stay locked to what the official notification asks for (leave Keep original pixel dimensions checked if you already sized pixels in Government Photo Resizer)."
    ],
    limitations: [
      "Increasing a JPEG's file size in KB does not add real optical detail or restore a blurry camera shot. Its sole purpose is matching strict byte-floor validation rules on sharp, properly sized documents.",
      "A tiny subset of custom web validators strip metadata segments before measuring file size. If a portal still reads the pre-padded byte count, uncheck Keep original dimensions and choose Natural Pixels Only to upscale cleanly within allowed dimension limits."
    ],
    faqs: [
      { q: "Will raising a photo from 9 KB to 30 KB make it clearer or sharper?", a: "No. Byte size and optical detail are separate concepts. Raising KB avoids automated 'file too small' rejection errors without worsening your existing clarity." },
      { q: "Are JPEG COM padded files safe and valid to open everywhere?", a: "Yes. Marker 0xFF 0xFE is part of the official JPEG standard. Windows Photos, macOS Preview, browsers, and PDF generators open padded files identically to regular JPEGs." },
      { q: "My photo is currently 95 KB and I typed 30 KB—will this tool shrink it too?", a: "Yes. If Q99 overshoots your target KB, the tool automatically binary-searches quality downward to land safely at or just under your target." },
      { q: "Does it keep exact 200×230 pixels for IBPS forms?", a: "Yes, as long as Keep original pixel dimensions remains checked." },
      { q: "Why pick 300 DPI inside the dropdown?", a: "Certain print and PAN forms check the JFIF APP0 resolution header. Writing 300 DPI directly ensures both file size and header metadata pass inspection." }
    ]
  },
  "photo-and-signature-joiner": {
    slug: "photo-and-signature-joiner",
    introParagraphs: [
      "Many state public service commissions, police recruitment boards, university admission portals, and regional job forms offer only a single upload field labeled Photo and Signature instead of two separate boxes. Trying to stitch both manually in MS Paint or a phone collage app routinely stretches your face out of proportion, leaves dark grey paper shadows around your signature, or blows right past the strict 50 KB or 100 KB cap.",
      "The imgtool.in Exam Photo & Signature Joiner merges a passport portrait and handwritten signature cleanly into one calibrated JPG right inside your browser. Choose Vertical Top/Bottom stacking or Side-by-Side framing, toggle automatic paper-shadow whitening for smartphone signature snaps, add an optional Name & Date of Photograph strip, patch a genuine 200 or 300 DPI JFIF header, and hit your exact maximum KB target automatically.",
      "Zero server uploads mean applicant portraits and legal signatures remain completely private on your own phone, laptop, or cyber-cafe workstation."
    ],
    engineeringHeading: "Head-Safe Cover Framing, Paper Whitening & Binary Target Sizing",
    engineeringBody: [
      "Standard center-crop math frequently slices off hairlines or foreheads when fitting a tall phone selfie into the top frame of a composite exam box. Our portrait placement biases vertical crop framing slightly upward (20% from the top edge) so crowns and both ears stay framed naturally while shoulders anchor the divider line.",
      "For the signature zone, our paper median estimator samples luminance across the scan, lifts uneven indoor shadow up to crisp #FFFFFF white, and darkens ink strokes smoothly before fitting the signature inside padded margins. After drawing optional dividers and borders, binary-search JPEG encoding and JFIF APP0 patching lock both byte size and DPI metadata simultaneously."
    ],
    steps: [
      { title: "Upload your passport photo & signature separately", detail: "Supports JPG, PNG, WebP, and iPhone HEIC captures directly from local storage." },
      { title: "Pick an exam preset or enter custom pixels", detail: "Select Standard Exam Vertical (350×550 px, 50 KB), High-Res (413×680 px, 95 KB), Side-by-Side (600×300 px), or type the exact pixels printed in your notification." },
      { title: "Fine-tune signature cleanup & optional Date/Name", detail: "Slide the Auto-Whiten threshold until yellow paper turns crisp white while pen strokes stay bold. Add Name/DOP text only if your brochure requires it." },
      { title: "Download compliant JPG & verify", detail: "Save the merged JPG and run it through Exam File Compliance Checker if you want a final pass/fail audit." }
    ],
    specTable: {
      caption: "Common Single-Slot Photo + Signature Composite Presets",
      headers: ["Layout Preset", "Pixels", "Target Cap", "DPI Header", "Typical Use"],
      rows: [
        ["Standard Exam Vertical", "350 × 550 px", "Under 50 KB", "200 DPI", "State PSC, police & university single-slot forms"],
        ["High-Res Vertical", "413 × 680 px", "Under 100 KB", "300 DPI", "Portals allowing larger legible composite cards"],
        ["Side-by-Side Horizontal", "600 × 300 px", "Under 50 KB", "200 DPI", "Wide horizontal upload fields"]
      ]
    },
    proTips: [
      "Keep the signature photographed on plain unruled white paper near daylight rather than ruled notebook pages so Auto-Whiten produces crisp ink with zero lines.",
      "Leave Max Size set slightly below the official cap—48 KB for a 50 KB limit—so decimal (1000 B) and binary (1024 B) KB checkers both accept it cleanly.",
      "Only fill the Name & Date strip when the official PDF brochure explicitly asks for DOP printed beneath the photograph."
    ],
    limitations: [
      "Some forms ask for specific exact pixel widths or heights not covered by presets; check your official recruitment notification PDF and type those exact pixel values manually before downloading."
    ],
    faqs: [
      { q: "Should photo and signature be stacked vertically or side by side?", a: "Most Indian single-slot portals expect vertical stacking (photo on top, signature directly underneath). Always confirm the sample diagram printed in your exam notification." },
      { q: "Does it clean the grey background of a phone signature automatically?", a: "Yes! Auto-Whiten lifts grey paper shadows to pure white while darkening ink strokes right inside the combined JPG." },
      { q: "Can I add my Name and Date of Photo (DOP) between the photo and signature?", a: "Yes, fill the optional Name and Date fields and a crisp centered strip renders automatically below the photo." },
      { q: "Are my photo and signature uploaded to any server?", a: "Never. Both images composite strictly inside local browser RAM." },
      { q: "Why does the file stay under 48 KB instead of 50.0 KB?", a: "Using a slight safety cushion guarantees portals calculating KB as 1000 bytes instead of 1024 bytes never reject your file for exceeding 50 KB." }
    ]
  },
  "handwritten-declaration-resizer": {
    slug: "handwritten-declaration-resizer",
    introParagraphs: [
      "Every banking exam cycle (IBPS PO, IBPS Clerk, IBPS RRB, SBI PO, and SBI Clerk), thousands of candidates run into last-minute upload rejections not because of their photograph, but because of the strict Handwritten Declaration (800 × 400 px, 50–100 KB, white unlined paper, black ink) and Left Thumb Impression (240 × 240 px, 20–50 KB) rules.",
      "The imgtool.in IBPS Declaration & Thumb Impression Studio gives you three calibrated one-click modes—Declaration, Left Thumb Impression, and Exam Signature—alongside the exact copyable IBPS/SBI declaration text template (with your live name preview), automatic paper-shadow removal, ink contrast boost, 90° rotation for sideways phone shots, and guaranteed bracket-compliant JPG export with 200 DPI headers.",
      "Because handwritten declarations and thumbprints are sensitive personal biometrics, everything executes strictly inside your browser tab without uploading a single byte."
    ],
    engineeringHeading: "Paper Shadow Cleanup, Safe Bracket Targeting & 200 DPI Metadata",
    engineeringBody: [
      "A handwritten declaration shot on bright white paper with a smartphone routinely turns out either 1.8 MB (too big) or—once resized down to 800×400 px and cleaned to pure white—only 32 KB (rejected by IBPS for falling below the 50 KB floor!). Our tool solves both directions automatically.",
      "First it rotates and scales your scan cleanly onto an exact 800×400 px (or 240×240 px) white canvas with safe padding, whitens uneven room shadow via percentile paper luminance estimation, then targets the comfortable middle of the official KB bracket using binary-search JPEG quality and standards-compliant JFIF COM segments if a ultra-clean bright scan dips under the minimum byte floor."
    ],
    steps: [
      { title: "Select Declaration, Thumb, or Signature mode", detail: "Switches exact pixel dimensions (800×400, 240×240, or 140×60), KB bounds, and 200 DPI preset automatically." },
      { title: "Copy exact declaration text if writing fresh", detail: "Type your name in Declaration mode to preview and double-check every word before writing in black ink on blank unlined white paper." },
      { title: "Upload scan & clean paper shadow", detail: "Drop your photo, rotate 90° if sideways, and tune the cleanup slider until the background reads pure white without thinning ink loops." },
      { title: "Check live Pass badge & download JPG", detail: "Confirm exact pixels, KB bracket, and 200 DPI header, then download ready for your banking application form." }
    ],
    specTable: {
      caption: "Standard IBPS / SBI Upload Specifications",
      headers: ["Document Type", "Exact Dimensions", "Allowed KB Range", "Format & Ink Rule"],
      rows: [
        ["Handwritten Declaration", "800 × 400 px (10 × 5 cm)", "50 KB – 100 KB", "JPG · Black ink on white paper (not ALL CAPS)"],
        ["Left Thumb Impression (LTI)", "240 × 240 px (3 × 3 cm)", "20 KB – 50 KB", "JPG · Black or blue ink · clear ridges"],
        ["Signature", "140 × 60 px", "10 KB – 20 KB", "JPG · Black ink (NOT block capitals)"]
      ]
    },
    proTips: [
      "Never write the handwritten declaration or signature in ALL CAPITAL LETTERS—IBPS and SBI explicitly reject block-capital declarations and signatures during document verification.",
      "Double-check the exact sentence printed in your current year's official IBPS/SBI PDF notification in case a word changed slightly from standard wording.",
      "For crisp thumbprints without smudges, press gently onto the ink pad once, blot off excess ink on scrap paper, then roll lightly onto blank unlined white paper."
    ],
    limitations: [
      "Automatic paper whitening works cleanly on unlined white paper photographed in even daylight; ruled blue-lined notebook sheets or smudged thumb blobs should be re-photographed on clean unlined paper first."
    ],
    faqs: [
      { q: "Why did IBPS reject my clean 800×400 declaration JPG?", a: "Most often it fell slightly under 50 KB after background whitening or exceeded 100 KB from camera noise. Our studio locks output safely right inside 50–100 KB automatically." },
      { q: "Can I use blue ink for the IBPS handwritten declaration?", a: "Official IBPS instructions require BLACK ink on white paper for the handwritten declaration. Left thumb impression allows black or blue ink." },
      { q: "Is it safe to clean my thumbprint scan online here?", a: "Yes. Your thumb impression and handwriting are biometric data and never leave your device—all canvas processing executes locally inside browser RAM." },
      { q: "What if my phone shot came out sideways?", a: "Click Rotate 90° right above the preview until text reads horizontally left to right." },
      { q: "Does it embed 200 DPI metadata?", a: "Yes, genuine JFIF APP0 200 DPI bytes are patched directly into the exported JPEG header." }
    ]
  },
  "exam-file-checker": {
    slug: "exam-file-checker",
    introParagraphs: [
      "Getting hit with a vague 'Invalid file format' or 'Image does not meet specifications' alert right before an exam deadline wastes precious time when you cannot even tell which exact rule failed. Was the file secretly a PNG renamed to .jpg? Did an editor strip the 300 DPI header back down to 96? Or is a decimal KB checker rejecting a 49.8 KiB file that reads 51.0 KB?",
      "The imgtool.in Exam & Visa File Compliance Checker inspects any photo, signature, declaration, or thumb impression locally in browser RAM against 11 official portal profiles—SSC, IBPS/SBI Photo/Signature/Declaration/Thumb, Protean (NSDL) PAN, UTIITSL PAN, UPSC, NEET, US DS-160/OCI, and Schengen/UK passports. It reads actual binary magic bytes, real pixel dimensions, decimal & binary KB weight, embedded JFIF/PNG DPI headers, and top-border brightness.",
      "Whenever a check fails, click 1-Click Auto-Fix & Download JPG to repair format, dimensions, DPI header, and KB bracket instantly on your own device without uploading private IDs anywhere."
    ],
    engineeringHeading: "True Magic-Byte Header Inspection & DPI Auditing",
    engineeringBody: [
      "File extensions lie easily: right-clicking a WebP or PNG download and renaming it to photo.jpg leaves broken magic bytes (52 49 46 46 or 89 50 4E 47) that server-side validators reject instantly. Our checker reads the first 12 raw binary bytes of your uploaded file directly via ArrayBuffer to confirm true JPEG (FF D8 FF), PNG, WebP, or GIF identity.",
      "It also runs our binary JFIF APP0 / PNG pHYs parser to expose missing or incorrect DPI tags, checks both binary KiB (1024 B) and decimal KB (1000 B) thresholds conservatively, and samples the top horizontal pixel band to warn when dark cluttered backgrounds risk manual rejection."
    ],
    steps: [
      { title: "Select your target exam or visa portal", detail: "Pick from SSC, IBPS, SBI, PAN (NSDL/UTIITSL), UPSC, NEET, US DS-160, or Schengen specs in the dropdown." },
      { title: "Drop your prepared photo or signature", detail: "Instant inspection prints exact magic bytes, pixels, KB weight, embedded DPI header, and border brightness." },
      { title: "Review Pass / Check / Fail table", detail: "Pinpoint the exact reason a form rejected your upload within seconds." },
      { title: "Click 1-Click Auto-Fix if any rule fails", detail: "Generates a clean JPEG cropped head-safe to exact pixels, padded or compressed into the safe KB bracket, with genuine DPI metadata patched." }
    ],
    specTable: {
      caption: "What the Local Compliance Checker Audits",
      headers: ["Inspection Check", "How We Measure It", "What Causes Silent Rejections"],
      rows: [
        ["Real File Format", "First 12 binary magic bytes", "Renamed .png / .webp / .heic masquerading as .jpg"],
        ["KB Min / Max Range", "Conservative 1024 B floor / 1000 B cap", "Boundary mismatch between binary KiB and decimal KB"],
        ["Pixel Dimensions", "Natural decoded width × height", "Wrong ratio or uncropped 4000×3000 camera shot"],
        ["Embedded DPI Header", "Binary JFIF APP0 / PNG pHYs read", "Canvas editors resetting 300/600 DPI back to 96"],
        ["Top Border Brightness", "Average luminance of upper backdrop", "Dark patterned wall behind head risking manual reject"]
      ]
    },
    proTips: [
      "Always run 1-Click Auto-Fix when a valid-looking photo keeps failing a portal error—fixing renamed PNG/WebP headers and missing DPI tags resolves the vast majority of stubborn upload bugs.",
      "Remember that automated pixel checks cannot judge glasses glare, hats, or facial expression; pair this check with a quick eye glance before final form submission."
    ],
    limitations: [
      "This checker inspects technical file specifications and backdrop brightness locally; it cannot detect biometric landmarks such as tilted eyes, spectacles reflection, or whether a signature uses block capitals.",
      "Always double-check your latest official exam notification PDF before applying, since boards periodically tweak exact KB caps between recruitment cycles."
    ],
    faqs: [
      { q: "Why does Windows say JPG while a portal rejects my file as invalid format?", a: "Often the file is actually a WebP, PNG, or HEIC whose extension was changed manually to .jpg. Our magic-byte check catches that immediately and Auto-Fix converts it into a genuine JPEG." },
      { q: "Does this validator upload my passport photo or signature?", a: "No. Binary inspection, DPI parsing, and Auto-Fix re-encoding execute strictly inside your browser tab." },
      { q: "What does a 'Check' warning on Top Border Brightness mean?", a: "It means the area behind the top of the head measured relatively dark (under 170/255). Many exam and passport portals expect a plain white or light neutral background." },
      { q: "Does Auto-Fix keep exact 200×230 px for IBPS forms?", a: "Yes! Every preset enforces its required pixel dimensions and exact KB/DPI window automatically." },
      { q: "Can I check UTIITSL 600 DPI PAN signatures here?", a: "Yes, select PAN Signature (UTIITSL 600 DPI) in the portal dropdown." }
    ]
  },
};
