import type { BlogArticle } from "./blog-types";

export const BLOG_POSTS_PART_2: BlogArticle[] = [
  {
    slug: "ssc-upsc-ibps-pan-card-photo-rules-complete-checklist",
    title: "SSC, UPSC, IBPS & PAN Photo Checklist: Framing, Lighting, and Size Sanity Check",
    seoTitle: "SSC, UPSC, IBPS & PAN Card Photo Checklist (NSDL/UTIITSL) | imgtool.in",
    seoDescription: "Exact millimeter proportions, NSDL 213x213 300 DPI rules, UTIITSL 600 DPI signatures, glasses glare pitfalls, and SSC date-strip guidance.",
    category: "Exam & ID Guides",
    publishedAt: "2026-06-22",
    updatedAt: "2026-12-15",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/tools/passport-photo-example.png",
    coverAlt: "Official 35x45mm biometric head proportion and studio background layout",
    summary: "Every year candidates get application notices for glazed spectacles, cropped ear tips, or missing 300 DPI metadata on PAN forms. Walk through this 2-minute checklist before hitting Submit.",
    keyTakeaways: [
      "Protean (NSDL) e-PAN enforces strict `213 x 213 px`, `300 DPI`, under `30 KB` photo bounds; UTIITSL asks for `600 DPI` black-ink signatures.",
      "Avoid studio flash glare across eyeglasses; removing glasses altogether avoids automated AI glare flags on visa and exam portals.",
      "Wait to add Date-of-Photo captions until verifying whether the specific notice requires plain unmarked portraits or dated labels."
    ],
    sections: [
      {
        heading: "Protean (NSDL) vs. UTIITSL PAN Card Differences",
        paragraphs: [
          "Applying for a PAN card online routes applicants through one of two distinct portals, Protean (formerly NSDL) or UTIITSL, and their validation engines refuse each other's presets.",
          "Protean asks for a square `3.5 x 2.5 cm` / `213 x 213 px` (`300 DPI`) portrait JPEG strictly beneath `30 KB`, paired with a `2 x 4.5 cm` (`1023 x 445 px`) signature under `60 KB`. UTIITSL similarly checks `213 x 213 px` at `300 DPI` on photos while demanding high-density `600 DPI` monochrome black-and-white scanning on signatures under `60 KB`."
        ],
        table: {
          headers: ["Portal Asset", "NSDL (Protean)", "UTIITSL Spec", "Critical Trap"],
          rows: [
            ["Applicant Photograph", "213 x 213 px | 300 DPI | <30 KB", "213 x 213 px | 300 DPI | <30 KB", "Re-saving elsewhere wipes 300 DPI tag"],
            ["Applicant Signature", "1023 x 445 px (2x4.5cm) | 200 DPI | <60 KB", "4.5 x 2 cm B&W | 600 DPI | <60 KB", "Blue pen / gray paper gets flagged on UTIITSL"]
          ]
        }
      },
      {
        heading: "Studio Framing Mistakes That Trigger Manual Rejection",
        paragraphs: [
          "Even when file size and resolution pass automated script checks, human scrutinizers reject photos containing three visual defects: heavy shadow halos directly behind ears (caused by standing inches in front of a living room wall with flash), thick sunglasses or mirror reflection across spectacles, and slanted head posture.",
          "Take the source shot three feet away from a plain matte white wall in balanced frontal window light, crop cleanly so head and neck take ~70% of vertical frame height, and fix dull background tones cleanly using AI Background Remover switched onto pure `#FFFFFF` white."
        ],
        image: {
          src: "/images/blog/resize-govt-exam-forms.webp",
          alt: "Aligning face framing and clean studio white backdrop for exam portals",
          caption: "Centered ear-to-ear framing against flat white illumination avoids automated rejection flags."
        }
      }
    ],
    relatedToolSlugs: ["pan-card-photo", "government-photo-resizer", "ssc-photo-date-adder", "bg-remover"]
  },
  {
    slug: "heic-vs-jpg-iphone-photos-compatibility-guide",
    title: "iPhone .HEIC Photos Failing Uploads? How Client-Side Decoding Converts Apple Files Safely",
    seoTitle: "Why iPhone HEIC Photos Fail Windows & Forms (+ Clean JPG Fix) | imgtool.in",
    seoDescription: "Understand Apple HEIF/HEIC container benefits, display P3 colorspace shifts, and instant offline HEIC to JPG conversion inside Chrome or Firefox.",
    category: "Formats & Web",
    publishedAt: "2026-07-08",
    updatedAt: "2026-12-09",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/heic-to-jpg-compatibility.jpg",
    coverAlt: "iPhone HEIC photo compatibility bridge into standard JPG for Windows and portals",
    summary: "iPhones save sharp half-size photos using HEIF compression, until you plug the cable into Windows or try uploading a mark sheet photo to a college portal.",
    sections: [
      {
        heading: "Why Apple Swapped JPEG for HEIC",
        paragraphs: [
          "Introduced in iOS 11, Apple's High Efficiency Image Container (`.heic`) wraps modern H.265/HEVC intra-frame compression alongside 10-bit Display P3 color depth and iOS portrait depth maps. A 12-megapixel camera frame shrinks roughly 45% smaller than a classic 8-bit JPEG while retaining richer shadow gradations.",
          "The problem sits entirely outside Apple's garden. Microsoft Windows doesn't preview `.heic` thumbnails cleanly without third-party store codecs, and almost every HR, university, and tax upload portal drops an 'Unsupported File Extension' alert immediately."
        ],
        image: {
          src: "/images/blog/ImageConvert.webp",
          alt: "Local browser conversion pipeline transforming HEIC streams cleanly into standard JPG",
          caption: "Converting iPhone HEIC captures cleanly into crisp 92% sRGB JPEGs without remote storage."
        }
      },
      {
        heading: "Fixing Future Captures Directly on iPhone vs. Batch Converting Existing Folders",
        paragraphs: [
          "On your iPhone itself, opening Settings -> Camera -> Formats -> Most Compatible forces every new shutter click into standard `.jpg` right on the phone (at slightly larger iCloud storage cost). For hundreds of photos already sitting in Downloads or AirDrop folders, `imgtool.in`'s HEIC to JPG Converter uses an in-browser WebAssembly HEVC decoder (`heic2any`) so private family pictures never upload across the internet."
        ],
        callout: {
          title: "Tip for iPhone Safari Users",
          body: "When picking photos from iOS Photos inside mobile Safari, iOS often converts HEIC to JPEG automatically unless you specifically pick 'Actual Size / Current Format' from Options at the bottom of the iOS photo picker."
        }
      }
    ],
    relatedToolSlugs: ["heic-to-jpg", "heic-to-png", "image-converter", "compress-image-to-50kb"]
  },
  {
    slug: "passport-photo-sizes-by-country-india-us-uk-schengen",
    title: "Global Passport & Visa Photo Specs: India, US, UK, Schengen, Canada & DIY 4x6 Printing",
    seoTitle: "Passport Photo Size Chart by Country (India, US, UK, Schengen) | imgtool.in",
    seoDescription: "Exact millimeter, inch, and 300 DPI pixel tables for Indian Passport/OCI, US 2x2 DS-160, Schengen Visa, UK, and Canada PR—plus ₹10 4x6 lab printing.",
    category: "Exam & ID Guides",
    publishedAt: "2026-07-24",
    updatedAt: "2026-12-14",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/correct-cropping.webp",
    coverAlt: "Biometric head alignment lines for clean passport photo cropping",
    summary: "Printing 8 copies of a passport sheet costs ₹10 at a neighborhood photo lab if you tile them onto a proper 4x6 inch 300 DPI canvas beforehand. Here are the global biometric specs.",
    sections: [
      {
        heading: "Biometric Specs by Country (300 DPI Equivalent)",
        paragraphs: [
          "International consulates reject photos more often for wrong head-to-frame height percentages than background color. Use the reference dimensions below when framing faces:"
        ],
        table: {
          headers: ["Destination", "Physical Cut Size", "300 DPI Pixel Grid", "Key Biometric Mandate"],
          rows: [
            ["India (Passport / Visa)", "2x2 in (OCI/Visa) / 35x45 mm", "600x600 / 413x531 px", "Pure white background; 70% face coverage"],
            ["United States (DS-160)", "2 x 2 inches (51 x 51 mm)", "600 x 600 px (up to 1200)", "Eye line 56–69% from bottom edge; plain white"],
            ["Schengen Visa (EU)", "35 x 45 mm", "413 x 531 px", "Head length 32–36 mm (chin to crown)"],
            ["United Kingdom", "35 x 45 mm", "413 x 531 px", "Plain light grey or cream neutral backdrop"],
            ["Canada PR / Visa", "50 x 70 mm", "591 x 827 px", "Neutral expression; mouth closed; clean shoulders"]
          ]
        },
        image: {
          src: "/images/tools/passport-photo-example.png",
          alt: "Tiled multi-copy passport print sheet arranged on 4x6 inch paper",
          caption: "Tiling spaced 35x45mm cutouts evenly across a calibrated 300 DPI 4x6 or A4 photo sheet."
        }
      },
      {
        heading: "Saving Money With Exact 4x6 & A4 Lab Sheets",
        paragraphs: [
          "Shoot against an evenly lit white bedroom wall using your phone's rear camera at 2x zoom (stepping back five feet eliminates nose wide-angle distortion). Trim with Face Extractor or our interactive Passport Photo Maker, switch background cleanup if needed, and export a 1200 x 1800 px `4x6` sheet holding eight razor-sharp cuts ready to print at any glossy kiosk for standard photo-print pricing."
        ]
      }
    ],
    relatedToolSlugs: ["passport-size-photo", "face-extractor", "bg-remover", "aadhaar-card-print-setting-a4"]
  },
  {
    slug: "how-client-side-browser-processing-protects-your-documents",
    title: "Inside Zero-Upload Architecture: Verifying Whether an Online Tool Actually Keeps Files Local",
    seoTitle: "How Browser-Side Processing Works (Network Tab Verification Guide) | imgtool.in",
    seoDescription: "Don't trust 'We delete files after 1 hour' claims blindly. Learn how DevTools Network tabs and Airplane Mode prove genuine local Canvas/WASM compute.",
    category: "Privacy & Security",
    publishedAt: "2026-08-10",
    updatedAt: "2026-12-12",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/client-side-ram-architecture.jpg",
    coverAlt: "Architectural diagram showing local HTML5 Canvas, PDF.js, and WebCrypto processing without backend uploads",
    summary: "Every third web utility claims '100% secure automatic deletion', yet a quick peek in Chrome DevTools reveals multi-megabyte POST uploads firing behind the spinner.",
    sections: [
      {
        heading: "Why 'Auto-Deleted After 1 Hour' Isn't Good Enough for Identity Scans",
        paragraphs: [
          "Traditional server-side PDF mergers and background removers upload your Aadhaar PDF, medical report, or salary slip into temporary cloud buckets (`S3` or `tmp`) across shared infrastructure. You take a complete stranger's word that access logs, CDN proxies, backup snapshots, or crash dumps don't retain fragments.",
          "Modern browsers already include hardware-accelerated 2D Canvas, WebGL/WebGPU (`Three.js`), `window.crypto.subtle` AES-256 cryptography, and WebAssembly engines capable of decoding PDFs, MP4 video frames, and AI segmentation models directly inside your laptop or phone RAM."
        ]
      },
      {
        heading: "The 15-Second Verification Test Anyone Can Run",
        paragraphs: [
          "Never believe a privacy badge blindly on imgtool.in or anywhere else—verify it directly in two ways:"
        ],
        bullets: [
          "DevTools Network Audit: Open `F12` -> Network tab -> filter by `Fetch/XHR` -> drop a 15 MB PDF or selfie into any tool. On true client-side utilities like imgtool.in, zero file upload `POST` requests leave your tab.",
          "Physical Airplane Test: Load `/image-compressor` or `/protect-image` cleanly, turn Wi-Fi completely OFF, then process files and download outputs normally. Cloud queues stall immediately; browser-native tools finish instantly."
        ],
        image: {
          src: "/images/blog/exif-gps-privacy-diagram.jpg",
          alt: "Verifying local privacy with zero network file transmission",
          caption: "Testing network isolation ensures GPS tags, ID cards, and private documents stay strictly in tab memory."
        }
      }
    ],
    relatedToolSlugs: ["protect-image", "image-metadata-viewer", "bg-remover", "merge-pdf"]
  },
  {
    slug: "social-media-image-sizes-guide-2026",
    title: "Aspect Ratios That Don't Get Cropped: Practical 2026 Dimensions for Instagram, YouTube & LinkedIn",
    seoTitle: "Social Media Image & Video Thumbnail Sizes Checklist (2026) | imgtool.in",
    seoDescription: "Exact feed ratios, WhatsApp link previews, YouTube 16:9 thumbnails, Reels 9:16 frames, and preventing heavy social platform re-compression.",
    category: "Optimization",
    publishedAt: "2026-08-24",
    updatedAt: "2026-12-11",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/hero-background.webp",
    coverAlt: "Clean multi-ratio layout workspace for resizing social banners and video stills",
    summary: "Instagram crunches oversized 4000px images clumsily, often blurring crisp product text. Uploading exact target widths keeps compression clean on their end.",
    sections: [
      {
        heading: "Platform Reference Table (Current Safe Margins)",
        paragraphs: [
          "Match your export ratio cleanly before hitting Publish so platform thumbnails don't slice heads off in profile grids:"
        ],
        table: {
          headers: ["Platform Slot", "Ratio", "Pixel Sweet Spot", "Best Workflow Tool"],
          rows: [
            ["Instagram Tall Feed Post", "4 : 5", "1080 x 1350 px", "Crop Image (4:5) + Resize"],
            ["Reels / Shorts / WhatsApp Status", "9 : 16", "1080 x 1920 px", "Slideshow Maker (9:16) / Crop"],
            ["YouTube Video Thumbnail", "16 : 9", "1280 x 720 px", "Extract Video Frames + Add Text"],
            ["LinkedIn Article / Link Share", "1.91 : 1", "1200 x 628 px", "Resize / Add Text Callout"],
            ["Profile Avatar Circle", "1 : 1", "512 x 512 px", "Face Extractor / Circle Crop"]
          ]
        },
        image: {
          src: "/images/tools/image-resizer-example.png",
          alt: "Resizing and aspect-fitting photos cleanly onto social canvas sizes",
          caption: "Exporting exact 1080px / 1280px widths avoids harsh server-side downscaling on Instagram and X."
        }
      },
      {
        heading: "Why Exporting 1080px Sharp Beats Dumping Raw 4000px Camera Files",
        paragraphs: [
          "Upload a giant 7 MB camera photo directly into Instagram or WhatsApp Status and their aggressive server scaler clamps down hard, leaving muddy text around captions. Pre-sizing to clean `1080 px` width in sRGB JPG (`85–90%`) or PNG (for bold text quotes via Meme Generator / Add Text) hands their pipeline minimal work so final sharpness shines through cleanly."
        ]
      }
    ],
    relatedToolSlugs: ["crop-image", "slideshow-maker", "extract-frames-from-video", "add-text-to-image"]
  },
  {
    slug: "how-to-make-signature-transparent-digital-documents",
    title: "Making Handwritten Signatures Transparent Without Ugly White Paper Rectangles",
    seoTitle: "Clean Phone Signature Photos Into Transparent PNGs | imgtool.in",
    seoDescription: "Lift dull smartphone paper shadows away from handwritten blue or black ink signatures to sign Word Docs, invoices, and PDFs cleanly.",
    category: "Exam & ID Guides",
    publishedAt: "2026-09-07",
    updatedAt: "2026-12-13",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/signature-transparent-cleanup.jpg",
    coverAlt: "Converting a grey paper smartphone signature photo into crisp isolated transparent ink",
    summary: "Pasting an ordinary phone photo of your signature over a Word or PDF contract leaves an embarrassing pale grey box covering up printed text beneath.",
    keyTakeaways: [
      "Sign with medium-bold black or blue gel ink on blank copy paper beside indirect daylight.",
      "Transparent PNG strips bright paper to zero alpha so signatures float seamlessly over horizontal signature lines.",
      "Keep pure-white `#FFFFFF` JPG mode under 20 KB whenever submitting to government recruitment portals instead."
    ],
    sections: [
      {
        heading: "How Luminance Thresholding Isolates Ink Strokes Smoothly",
        paragraphs: [
          "Why does setting a simple magic-wand tolerance break thin signature loops? Paper lighting isn't perfectly flat white: corners drop toward RGB `(195, 192, 184)` while center highlights sit at `(240, 239, 235)`. A hard cutoff wipes paper on the left while leaving ugly grey islands near the right edge or turning smooth pen curves jagged.",
          "Signature Cleaner evaluates perceived brightness across every pixel smoothly, fading background paper down to pure `alpha = 0` transparency while ramping edge ink softly so strokes look naturally inked onto contracts. You can also flip faded gel pen lines into uniform dark pure black or royal blue ink—and vectorize clean transparent stamps further with Image to SVG Vector Tracer."
        ],
        image: {
          src: "/images/tools/bg-remover-example.png",
          alt: "Clean foreground isolation showing transparent checkerboard backing",
          caption: "Soft edge alpha feathering keeps pen serifs natural when layered over grey or cream contract paper."
        }
      }
    ],
    relatedToolSlugs: ["signature-to-transparent-png", "vectorize-image", "pan-card-photo", "bg-remover"]
  },
  {
    slug: "reduce-pdf-file-size-without-losing-readability",
    title: "Shrinking Bloated 18 MB Scanned PDFs Under 1 MB Without Turning Small Print Blurry",
    seoTitle: "How to Compress Scanned PDFs Cleanly Under 1MB / 500KB | imgtool.in",
    seoDescription: "Understand why phone scanner apps generate giant multi-megabyte PDFs and balance page resolution DPI against JPEG compression cleanly.",
    category: "PDF Workflows",
    publishedAt: "2026-09-21",
    updatedAt: "2026-12-10",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/tools/merge-pdf-example.png",
    coverAlt: "Optimizing and compiling lightweight clean PDF pages locally",
    summary: "Snapping six pages of certificates on a phone scanner app routinely turns into a sluggish 24 MB PDF rejected by every university and job portal.",
    sections: [
      {
        heading: "Why Phone-Scanned PDFs Eat So Much Space",
        paragraphs: [
          "Open an 18 MB six-page mark-sheet PDF built with a mobile phone camera. Under the hood, there isn't compact text inside at all—there are six raw uncompressed 4000 x 3000 pixel color bitmaps (`12 megapixels` each!) packed side by side.",
          "Readable A4 text never requires 4000 pixels across. Rendering scanned pages gently onto `150 DPI` (`~1240 x 1754 px`) canvases at `75%`–`82%` balanced JPEG drops that identical six-page PDF straight from `18 MB` under `850 KB` while small footnote numbers stay legible."
        ],
        image: {
          src: "/images/tools/image-to-pdf-example.png",
          alt: "Sizing and optimizing scanned certificate pages neatly inside PDF containers",
          caption: "Pre-sizing page photos smoothly onto A4 canvases keeps multi-page document weight crisp and compact."
        }
      },
      {
        heading: "When Compress PDF Re-Rasterizes vs. Staying Structural",
        paragraphs: [
          "If your source PDF already consists of tiny native selectable computer fonts (e.g., an MS Word Save-As-PDF measuring 180 KB), avoid blind raster re-compression! Re-rendering tiny vector text onto canvas pixels can actually bloat crisp vector PDFs slightly. Use Compress PDF specifically on bloated camera/scanner documents, large portfolio decks, and certificate packs exceeding upload limits."
        ]
      }
    ],
    relatedToolSlugs: ["compress-pdf", "jpg-to-pdf", "merge-pdf", "pdf-to-jpg"]
  },
  {
    slug: "favicon-and-app-icon-checklist-for-modern-websites",
    title: "The Practical 2026 Favicon Checklist: Binary Multi-Size .ICO, Apple Touch, PWA & SVG",
    seoTitle: "Favicon Checklist 2026: Real .ICO, Apple 180px & PWA Manifest | imgtool.in",
    seoDescription: "Why renaming a single 512px PNG to .ico fails Google Search snippets, plus the 4 icon assets and exact HTML head links every site needs.",
    category: "Formats & Web",
    publishedAt: "2026-10-05",
    updatedAt: "2026-12-12",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/fav.webp",
    coverAlt: "Multi-size website favicon, Apple touch icon, and PWA manifest asset suite",
    summary: "Renaming favicon.png to favicon.ico breaks legacy parsers and blurry downscaled 512px bookmarks look muddy in Google Search. Ship the exact 4 icon files cleanly.",
    sections: [
      {
        heading: "Why One Renamed PNG Hurts Tab Crispness",
        paragraphs: [
          "Modern sites display brand marks across wildly different sizes: crisp 16x16 desktop tab badges, 48x48 Google Search mobile snippet thumbnails, 180x180 rounded iPhone Home Screen tiles (`apple-touch-icon`), and 192/512px Android PWA splash badges.",
          "Packing `16px`, `32px`, and `48px` cleanly inside one genuine `ICONDIR` binary `.ico` container alongside separate `180px` Apple Touch PNG (on solid opaque backdrop—iOS turns transparent gaps ugly black!) and vector SVG gives every crawler and OS a native crisp mark."
        ],
        image: {
          src: "/images/blog/format-comparison-guide.jpg",
          alt: "Selecting crisp vector and PNG formats for icons across desktop and mobile",
          caption: "Pairing true multi-size binary ICO icons with clean 180px/512px PNGs avoids blurry downscaling."
        }
      },
      {
        heading: "Minimum Verified HTML <head> Snippet",
        paragraphs: [
          "Drop the generated ZIP bundle from Favicon & App Icon Pack straight into your public folder and include these four lines cleanly inside `<head>`:"
        ],
        bullets: [
          "<link rel=\"icon\" href=\"/favicon.ico\" sizes=\"any\" />",
          "<link rel=\"icon\" type=\"image/svg+xml\" href=\"/favicon.svg\" />",
          "<link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\" />",
          "<link rel=\"manifest\" href=\"/manifest.json\" />"
        ]
      }
    ],
    relatedToolSlugs: ["favicon-generator", "vectorize-image", "image-color-picker", "qr-code-generator"]
  },
  {
    slug: "aadhaar-pan-document-printing-a4-layout-guide",
    title: "Printing Front & Back IDs to Exact Credit-Card Size on One A4 Sheet (Zero Guesswork)",
    seoTitle: "Aadhaar, PAN & Voter ID Exact CR80 Print Layout on A4 | imgtool.in",
    seoDescription: "Format crisp 85.6 x 54 mm Aadhaar and ID front/back printouts cleanly at 300 DPI onto an A4 sheet without stretching or leaking PDFs online.",
    category: "Exam & ID Guides",
    publishedAt: "2026-10-19",
    updatedAt: "2026-12-15",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/aadhaar-a4-print-layout.jpg",
    coverAlt: "Exact 85.6x54mm CR80 front and back ID card positioning on a 300 DPI A4 sheet",
    summary: "Printing an e-Aadhaar front and back cutout inside MS Word routinely stretches cards huge across half the page. Here is how CR80 millimeter sizing locks onto 300 DPI A4 paper.",
    sections: [
      {
        heading: "Why 'Pasting Screenshots in Word' Prints Giant Stretched Cards",
        paragraphs: [
          "Standard smart IDs—including Aadhaar PVC, PAN, Voter ID, and debit cards—measure **85.60 x 53.98 mm** (ISO/IEC 7810 ID-1 CR80 standard). At `300 DPI`, those millimeters map cleanly to **1011 x 638 pixels**.",
          "Pasting an e-Aadhaar screenshot taken on a 1440p monitor directly into Word causes Windows default `96 DPI` scaling to print an absurdly bloated half-page card that never fits inside laminating pouches."
        ],
        image: {
          src: "/images/tools/pdf-crop-example.png",
          alt: "Extracting clean cropped card portions from e-Aadhaar PDF sheets",
          caption: "Cropping front and back card bounds neatly before tiling onto a calibrated A4 300 DPI print layout."
        }
      },
      {
        heading: "One-Minute Safe Workflow: Unlock -> Print at Actual Size",
        paragraphs: [
          "1. Downloaded a password-locked e-Aadhaar PDF? Strip the print password locally with PDF Unlock using your own UIDAI 8-character password (first 4 uppercase name letters + birth year) or extract high-res pages inside PDF to JPG.",
          "2. Drop both Front and Back crops into Aadhaar A4 Print Layout, which places them cleanly side-by-side at calibrated CR80 millimeter size across a `2480 x 3508 px` (`300 DPI`) A4 page.",
          "3. When hitting Ctrl+P on your printer dialog, pick Paper = A4 and Scale = 100% ('Actual Size', NOT Fit to Printable Area). Or lock confidential scans afterward with our offline AES-256 Locker before backing them onto thumb drives."
        ]
      }
    ],
    relatedToolSlugs: ["aadhaar-card-print-setting-a4", "pdf-password-remover", "pdf-to-jpg", "protect-image"]
  }
];
