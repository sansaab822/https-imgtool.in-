import type { BlogArticle } from "./blog-types";

export const BLOG_POSTS_PART_2: BlogArticle[] = [
  {
    slug: "ssc-upsc-ibps-pan-card-photo-rules-complete-checklist",
    title: "SSC, UPSC, IBPS & PAN Photo Checklist: Framing, Lighting, and File Specs",
    seoTitle: "SSC, UPSC, IBPS & PAN Card Photo Checklist (Protean & UTIITSL) | imgtool.in",
    seoDescription: "Exact millimeter framing, 300/600 DPI PAN rules for Protean (NSDL) and UTIITSL, glasses glare pitfalls, and a pre-upload sanity checklist.",
    category: "Exam & ID Guides",
    publishedAt: "2026-06-22",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/passport-sheet-demo.jpg",
    coverAlt: "Clean studio portrait framed at 35x45mm 300 DPI alongside a tiled 4x6 print sheet",
    summary: "Applications rarely get rejected over complicated rules — it is usually flash glare on glasses, a slightly trimmed ear, a wrong DPI tag, or submitting an NSDL-sized file on UTIITSL.",
    keyTakeaways: [
      "Protean (NSDL) expects 213 × 213 px at 300 DPI under 30 KB; UTIITSL expects 600 DPI black-and-white scans for signatures.",
      "Stand three feet away from a plain wall in soft window daylight to avoid dark flash halos behind your ears.",
      "Confirm whether the specific exam brochure wants a plain portrait or a printed Name/Date strip before adding text."
    ],
    sections: [
      {
        heading: "Protean (NSDL) vs. UTIITSL: Do Not Mix the Two Presets",
        paragraphs: [
          "Applying for or updating a PAN card online sends you through either Protean (formerly NSDL) or UTIITSL, and their upload validators enforce slightly different density and dimension checks.",
          "Uploading a 200 DPI color signature onto UTIITSL often triggers immediate rejection, even when it looks perfectly legible on screen. Match the exact portal before exporting."
        ],
        table: {
          headers: ["Asset", "Protean (NSDL)", "UTIITSL", "Common Rejection Cause"],
          rows: [
            ["Photograph", "213 × 213 px · 300 DPI · <30 KB", "213 × 213 px · 300 DPI · <30 KB", "Online editors resetting DPI back to 72/96"],
            ["Signature", "1023 × 445 px (2×4.5 cm) · 200 DPI · <60 KB", "4.5 × 2 cm B&W · 600 DPI · <60 KB", "Faint blue ink or grey shadow on paper"]
          ]
        }
      },
      {
        heading: "Lighting & Framing Errors Human Reviewers Flag",
        paragraphs: [
          "Even when your file clears every automated byte check, manual scrutineers bounce photos with four recurring defects: heavy shadow directly behind the head from standing close to a wall with flash, white glare spots covering eyes inside eyeglasses, tilted shoulders or cropped ear tips, and dark patterned backgrounds.",
          "Here is the easiest phone setup that passes consistently: stand facing a bright window (never with the window behind you), step three feet forward from a plain matte white or cream wall, ask someone to hold the camera at eye level using 2× zoom so proportions look natural, and keep a relaxed closed-mouth expression. Remove spectacles briefly if indoor reflections bounce off the lenses."
        ],
        image: {
          src: "/images/editorial/portrait.jpg",
          alt: "Example front-facing studio portrait against a flat neutral wall with even natural lighting and both ears visible",
          caption: "Even frontal light, calm neutral wall, relaxed shoulders, and both ears clearly visible."
        }
      },
      {
        heading: "Two-Minute Sanity Check Before Clicking Submit",
        paragraphs: [
          "Open your final exported file directly in File Explorer or Preview before uploading. Confirm the extension is genuine .jpg (not renamed PNG), inspect file size in both bytes and KB, verify the DPI tag in Properties → Details if applying for PAN or a visa, and double-check the brochure before adding any Name/Date banner on exam portraits."
        ]
      }
    ],
    relatedToolSlugs: ["pan-card-photo", "government-photo-resizer", "ssc-photo-date-adder", "bg-remover"]
  },
  {
    slug: "heic-vs-jpg-iphone-photos-compatibility-guide",
    title: "iPhone .HEIC Photos Failing Uploads? How to Convert Safely Without Cloud Queues",
    seoTitle: "Why iPhone HEIC Files Fail Windows & Forms (+ Local JPG Fix) | imgtool.in",
    seoDescription: "Understand Apple HEIC/HEIF containers, why portals reject them, how to change the iPhone Camera setting, and how offline browser decoding works.",
    category: "Formats & Web",
    publishedAt: "2026-07-08",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/phone.jpg",
    coverAlt: "Person outdoors holding a smartphone in landscape mode photographing sunlit terracotta arches",
    summary: "iPhones capture crisp half-size photos in HEIC format — right until you plug into a Windows PC or try uploading a document snapshot to a college portal. Here is why it happens, how to switch future captures off, and how to convert existing batches locally without cloud queues.",
    keyTakeaways: [
      "HEIC wraps H.265/HEVC intra-frame compression plus portrait depth maps, saving roughly half the phone storage of standard JPEG.",
      "Outside Apple devices, many government, HR, and university portals reject .heic extensions immediately.",
      "Switching iOS Camera Formats to 'Most Compatible' fixes future photos automatically; use local WebAssembly conversion for folders you already shot.",
      "Always inspect metadata and orientation afterward—renaming photo.heic to photo.jpg never works because magic bytes stay incompatible."
    ],
    sections: [
      {
        heading: "Why Apple Left JPEG Behind (And Where It Still Breaks)",
        paragraphs: [
          "Starting with iOS 11, Apple adopted High Efficiency Image Container (.heic) to store 10-bit color ranges, Live Photo stills, burst sequences, and portrait depth maps inside dramatically smaller files. For everyday iPhone storage and iCloud backups, that trade-off works wonderfully—cutting a 4 MB camera roll photo roughly in half with cleaner gradient transitions.",
          "The friction only shows up the moment files leave Apple's ecosystem. Windows laptops frequently prompt for a paid codec store extension just to preview thumbnails, older Android receivers mis-handle shared attachments, and virtually every Indian exam portal, job board, and university form hardcodes an allowlist accepting .jpg and .png only."
        ],
        image: {
          src: "/images/blog/heic-to-jpg-compatibility.jpg",
          alt: "Flow diagram illustrating client-side conversion from iPhone HEIC photos to standard JPG for Windows, Android, and portals",
          caption: "Decoding HEIC directly inside browser RAM keeps private family photos off third-party conversion servers."
        },
        table: {
          headers: ["Property", "iPhone HEIC (.heic)", "Standard JPG (.jpg)"],
          rows: [
            ["Typical 12 MP Size", "1.4 – 2.2 MB", "2.5 – 4.2 MB (Q90–92)"],
            ["Windows / Linux Native Support", "Needs codec extension", "Built-in everywhere"],
            ["Exam & Passport Portals", "Almost always rejected", "Universally accepted"],
            ["Color Depth & HDR Metadata", "10-bit + depth map", "8-bit universal sRGB"]
          ]
        }
      },
      {
        heading: "Stop New Captures From Saving HEIC vs. Converting Old Batches",
        paragraphs: [
          "If you regularly upload phone photos onto office portals, WhatsApp Web, or Windows laptops, open iPhone Settings → Camera → Formats and switch from High Efficiency to Most Compatible. Every new photo saves directly as standard JPEG from then on (and video switches cleanly to universal H.264).",
          "For existing folders of AirDropped or iCloud-downloaded HEIC pictures, use our local HEIC to JPG converter. It runs a WebAssembly HEVC decoder directly in your browser tab, flattens Apple orientation flags permanently upright, and packages converted 92% sRGB JPEGs into one downloadable ZIP without uploading personal family albums anywhere. If you plan to edit or remove backgrounds afterward, choose HEIC to PNG first to avoid double-lossy compression."
        ],
        callout: {
          title: "Quick iPhone Safari & AirDrop note",
          body: "When uploading straight from Apple Photos inside Safari, iOS automatically transcodes HEIC to JPEG in most standard file pickers unless you explicitly tap Options → Current format. AirDrop and cloud drive sync often preserve the raw .heic container, which is why desktop transfers fail more often than phone uploads."
        }
      },
      {
        heading: "Converting HEIC Safely Before Submitting Exam or KYC Forms",
        paragraphs: [
          "Do not rename IMG_2041.heic manually to IMG_2041.jpg—its underlying binary container remains HEIF, so automated portals immediately bounce it with 'Invalid file format.' After converting genuinely to JPEG, if you still need strict 20–50 KB limits or 300 DPI headers, drop the new JPG straight into Exam & Visa File Compliance Checker to verify magic bytes, dimensions, and KB limits before submission."
        ]
      }
    ],
    relatedToolSlugs: ["heic-to-jpg", "heic-to-png", "image-converter", "exam-file-checker"]
  },
  {
    slug: "passport-photo-sizes-by-country-india-us-uk-schengen",
    title: "Passport & Visa Photo Sizes by Country: India, US, UK, Schengen, Canada & 4×6 Printing",
    seoTitle: "Passport Photo Size Chart: India, US, UK, Schengen & Canada | imgtool.in",
    seoDescription: "Exact millimeter cuts, 300 DPI pixel grids, and biometric head-height rules for Indian Passport/OCI, US DS-160, Schengen, UK, and Canada PR — plus 4x6 sheet printing.",
    category: "Exam & ID Guides",
    publishedAt: "2026-07-24",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/correct-cropping.webp",
    coverAlt: "Real passport portrait showing 2x2 inch dimensions and eye-height biometric framing lines",
    summary: "Consulates reject more passport photos for wrong head-to-frame height than background color. Here are the verified sizes — and how to fit 8 copies on one inexpensive 4×6 lab print.",
    keyTakeaways: [
      "Indian Passport/Schengen/UK use 35 × 45 mm (413 × 531 px at 300 DPI); US/Indian OCI use 2 × 2 inches (600 × 600 px).",
      "Canada PR uses a noticeably taller 50 × 70 mm frame (591 × 827 px at 300 DPI).",
      "Tile eight copies onto one calibrated 1800 × 1200 px (4×6 in) 300 DPI sheet and ask any print shop for 'Actual Size / No Border Crop'."
    ],
    sections: [
      {
        heading: "Biometric Dimensions at a Glance (300 DPI Equivalents)",
        paragraphs: [
          "Match both the outer cut size and the head-height rule before printing or uploading to an embassy portal. Always check your destination consulate's latest checklist right before submission, especially for eyeglasses and neutral background color."
        ],
        table: {
          headers: ["Destination", "Physical Size", "300 DPI Pixels", "Key Requirement"],
          rows: [
            ["India (Passport / Form)", "35 × 45 mm", "413 × 531 px", "Plain white backdrop · clear shoulders"],
            ["India OCI / Visa & US DS-160", "2 × 2 in (51 × 51 mm)", "600 × 600 px", "Eyes 56–69% up from bottom · white bg"],
            ["Schengen Visa (EU)", "35 × 45 mm", "413 × 531 px", "Head 32–36 mm chin to crown · neutral"],
            ["United Kingdom", "35 × 45 mm", "413 × 531 px", "Light grey or cream neutral backdrop"],
            ["Canada PR / Visa", "50 × 70 mm", "591 × 827 px", "Neutral expression · closed mouth"]
          ]
        }
      },
      {
        heading: "Why Tiling Onto a 4×6 Sheet Beats Paying Full Studio Rates",
        paragraphs: [
          "Once you have a sharp front-facing portrait taken at 2× zoom about five feet from a plain wall, you do not need expensive software to prepare a print sheet. Tiling eight spaced copies onto a calibrated 4×6 inch canvas (1800 × 1200 px at 300 DPI) costs roughly ₹10 at a neighborhood photo lab — just tell the operator to print 'Actual Size / Do Not Fit or Crop'."
        ],
        image: {
          src: "/images/showcase/passport-sheet-demo.jpg",
          alt: "Real 35x45mm studio portrait beside an eight-copy 4x6 inch 300 DPI print sheet layout",
          caption: "Subtle outer cut margins make scissor trimming straightforward without clipping ear clearance."
        }
      },
      {
        heading: "Checking Head Proportions Before Exporting",
        paragraphs: [
          "Most rejections happen because applicants crop too close (cutting hair volume or chin shadows) or stand too far away (leaving half the frame empty wall). Keep crown-to-chin spanning roughly 65% to 75% of the frame height, check that both ears remain symmetrically visible, and leave a crisp sliver of backdrop above the top of your hair."
        ]
      }
    ],
    relatedToolSlugs: ["passport-size-photo", "face-extractor", "bg-remover", "aadhaar-card-print-setting-a4"]
  },
  {
    slug: "how-client-side-browser-processing-protects-your-documents",
    title: "How to Check If an 'Offline' Tool Actually Uploads Your Files (15-Second Test)",
    seoTitle: "Verify Zero-Upload Browser Tools With DevTools & Airplane Mode | imgtool.in",
    seoDescription: "A plain-English explanation of client-side Canvas, WebAssembly, and WebCrypto processing — plus two quick tests that catch fake 'auto-deleted' upload sites.",
    category: "Privacy & Security",
    publishedAt: "2026-08-10",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/client-side-ram-architecture.jpg",
    coverAlt: "Comparison diagram showing files uploaded to remote cloud storage versus processed locally in browser RAM",
    summary: "Plenty of free utilities slap 'We delete files after 1 hour' on the footer while silently uploading full Aadhaar scans and bank PDFs over POST requests. Here is how to check in 15 seconds.",
    keyTakeaways: [
      "Server-side 'auto delete' still asks you to trust CDN caches, logs, backups, and cloud bucket permissions.",
      "Press F12 → Network → Fetch/XHR before dropping a test file to spot hidden multi-megabyte uploads.",
      "Even simpler: load the page, switch off Wi-Fi, and run the tool. True local utilities finish without blinking."
    ],
    sections: [
      {
        heading: "Why 'Deleted After One Hour' Still Means Someone Else Held Your Copy",
        paragraphs: [
          "When a traditional file converter shrinks an image or merges a bank statement, your browser uploads the raw file onto a remote server queue. Even well-intentioned teams deal with access logs, temporary disk folders, proxy buffers, and backup snapshots.",
          "For public memes or landscape wallpapers, that risk is tiny. For e-Aadhaar cards, salary slips, PAN scans, property agreements, and family portraits, avoiding the upload altogether is dramatically safer. Modern browsers already bundle fast 2D Canvas, WebAssembly codecs, PDF rendering, and hardware-accelerated WebCrypto AES-256 right inside device memory."
        ]
      },
      {
        heading: "Two Quick Tests Anyone Can Run (Including on imgtool.in)",
        paragraphs: [
          "Never take a green privacy badge at face value — test it directly:"
        ],
        bullets: [
          "DevTools Network check: Press F12, open the Network tab, filter by Fetch/XHR, and drop a large sample image or PDF into the tool. True local tools show zero outgoing POST upload payloads.",
          "Airplane-mode check: Open any page like /image-compressor or /merge-pdf, wait for it to finish loading, turn Wi-Fi completely off, then compress or merge files and download the output normally. Server-backed sites stall instantly."
        ]
      },
      {
        heading: "The One Exception to Know Honestly",
        paragraphs: [
          "First-time AI Background Removal downloads its neural segmentation model weights once from a CDN into your browser cache (just like downloading a web font or JS library). Your actual photograph is never sent anywhere — all mask inference runs locally on your own CPU/GPU inside the tab."
        ],
        image: {
          src: "/images/blog/exif-gps-privacy-diagram.jpg",
          alt: "Diagram showing EXIF metadata stripped directly on device with zero file transmission",
          caption: "Once code loads, file decoding, metadata cleaning, and PDF assembly stay inside local tab memory."
        }
      }
    ],
    relatedToolSlugs: ["protect-image", "image-metadata-viewer", "bg-remover", "merge-pdf"]
  },
  {
    slug: "social-media-image-sizes-guide-2026",
    title: "Social Media Image Sizes That Avoid Awkward Auto-Cropping (2026 Reference)",
    seoTitle: "Social Media Image Sizes: Instagram, YouTube, LinkedIn & WhatsApp | imgtool.in",
    seoDescription: "Exact pixel dimensions and safe aspect ratios for Instagram 4:5 posts, Reels/Shorts 9:16, YouTube 1280x720 thumbnails, and LinkedIn previews.",
    category: "Optimization",
    publishedAt: "2026-08-24",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/crop-aspect-demo.jpg",
    coverAlt: "Landscape photograph overlaid with 16:9 YouTube, 1:1 square, and 4:5 Instagram portrait crop frames",
    summary: "Uploading raw 4000 px phone shots directly into Instagram or LinkedIn invites aggressive server re-compression and clipped edges. Pre-sizing cleanly takes ten seconds — and keeps your captions, faces, and product logos intact across every feed.",
    keyTakeaways: [
      "Instagram tall feed posts perform cleanly at 4:5 (1080 × 1350 px); avoid extreme wide crops that shrink into narrow bands on phones.",
      "Keep critical faces and titles inside the central 1:1 square if a post may appear inside both grid previews and feeds.",
      "Export YouTube thumbnails at 1280 × 720 px in crisp JPG/PNG under 2 MB for legible small mobile text.",
      "Resize 4000 px camera files down to 1080–1280 px sRGB before uploading so platform encoders stop crushing fine details."
    ],
    sections: [
      {
        heading: "Practical Reference Dimensions Across Major Platforms",
        paragraphs: [
          "Exact pixel recommendations shift slightly every year as apps adjust profile grid layouts, mobile navigation bars, and share-card framing. Chasing odd decimal rules rarely helps—what actually prevents awkward auto-crops is exporting in the exact native aspect ratio of each slot at clean sharpness (1080 px to 1280 px across) inside the standard sRGB color profile.",
          "The reference table below covers the dimensions we test against most frequently for creators, small shops, educators, and bloggers publishing cross-platform campaigns."
        ],
        table: {
          headers: ["Placement", "Aspect Ratio", "Recommended Pixels", "Helpful Tip"],
          rows: [
            ["Instagram Feed (Tall)", "4 : 5", "1080 × 1350 px", "Maximizes screen presence without getting clipped"],
            ["Instagram Square / Carousel", "1 : 1", "1080 × 1080 px", "Predictable grid tile centering"],
            ["Reels / Shorts / Status", "9 : 16", "1080 × 1920 px", "Keep text out of bottom caption & right button strips"],
            ["YouTube Thumbnail", "16 : 9", "1280 × 720 px", "Stay under 2 MB; use high-contrast bold titles"],
            ["LinkedIn / Blog Share Card", "1.91 : 1", "1200 × 630 px", "Matches standard OpenGraph link previews"],
            ["X / Feed Landscape Graphic", "16 : 9", "1600 × 900 px", "Displays full width without side crop bars"],
            ["Profile Avatar", "1 : 1", "512 × 512 px", "Leave headroom for circular avatar masks"]
          ]
        }
      },
      {
        heading: "Safe Zones on Vertical 9:16 Reels, Shorts & WhatsApp Status",
        paragraphs: [
          "Vertical video covers and status posters fail more often from hidden UI overlays than wrong pixel ratios. On Instagram Reels and YouTube Shorts, the bottom 20 percent of a 1080 × 1920 canvas gets buried beneath the creator handle, audio ticker, and caption block, while the right-hand 140 pixels carry Like, Comment, Share, and Remix buttons.",
          "Keep headlines, discount codes, faces, and product calls to action inside a central safe box roughly 900 px wide by 1250 px tall. Leave generous sky or wall breathing room along the top 180 px where camera status bars and back buttons sit on notched phones."
        ]
      },
      {
        heading: "Why Pre-Sizing to 1080 px Beats Uploading Raw 12 MP Files",
        paragraphs: [
          "Hand a 6 MB, 4000 px camera file to Instagram or WhatsApp Status and the platform's automated scaler shrinks it aggressively under heavy time pressure — often leaving text edges fuzzy, red shirts blocky, and subtle sky gradients banded. WhatsApp in particular applies rapid JPEG chroma subsampling when forwarding oversized photos between groups.",
          "Resizing locally to 1080 px width first (using sRGB JPEG quality 86–90% for photography, or crisp PNG for quote cards and logo posters) hands the platform a file already matching its display pipeline. Server encoders re-touch far fewer pixels, preserving sharp lettering and natural skin tone. When exporting a portrait image containing both text overlays and crisp vector edges, check how a 1200×675 UI graphic behaved in our lab test: PNG held exact lossless edges at 45.5 KB while WebP lossless dropped to 25.1 KB—whereas high-quality JPEG actually bloated to 59.2 KB with faint halos around text."
        ]
      },
      {
        heading: "Color Profile & Dark-Mode Thumbnail Checks",
        paragraphs: [
          "Before posting brand posters or YouTube thumbnails, confirm two quick visual checks. First, convert wide-gamut Display P3 screenshots or camera RAW exports to standard sRGB—otherwise greens and skin tones can look washed out on older Android devices and Windows browsers. Second, glance at your thumbnail shrunk down to roughly 160 px wide (phone home-feed scale): if a title requires squinting at 160 px, drop three words and bump font weight rather than cramming smaller sentences onto the image."
        ]
      }
    ],
    relatedToolSlugs: ["crop-image", "image-resizer", "extract-frames-from-video", "add-text-to-image"]
  },
  {
    slug: "how-to-make-signature-transparent-digital-documents",
    title: "Making a Handwritten Signature Transparent Without Grey Paper Rectangles",
    seoTitle: "Turn a Phone Signature Photo Into a Clean Transparent PNG | imgtool.in",
    seoDescription: "Remove uneven indoor room shadows from blue or black ink signatures so they sit cleanly on Word Docs, PDFs, invoices, and exam forms.",
    category: "Exam & ID Guides",
    publishedAt: "2026-09-07",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/signature-cleanup-demo.jpg",
    coverAlt: "Side-by-side result converting a shadowed smartphone photo of a black-ink signature into a clean alpha transparent PNG",
    summary: "Dropping an ordinary phone photo of your signature onto a PDF leaves a patchy grey rectangle hiding printed lines underneath. Here is how adaptive paper lighting cleanup isolates just the ink — plus when to pick transparent PNG versus pure-white JPG or vector SVG.",
    keyTakeaways: [
      "Sign on blank unruled copy paper with a dark gel pen beside natural window light — skip overhead yellow bulbs.",
      "Adaptive shadow removal separates uneven indoor lighting corners far better than a single flat brightness cutoff.",
      "Transparent PNG drops the paper background to zero alpha for contracts, Word files, and invoices.",
      "Switch to pure white JPG output under 20 KB whenever submitting to government recruitment portals."
    ],
    sections: [
      {
        heading: "How to Capture the Cleanest Phone Photo Before Editing",
        paragraphs: [
          "Software cleanup works best when the raw snapshot separates ink from paper cleanly. Place one blank unruled A4 sheet flat near a bright daylight window rather than directly underneath a ceiling tube light—standing right under an overhead bulb drops your phone's shadow across half the signature.",
          "Sign slightly larger than you normally would using a dark black or deep navy gel pen (avoid thin pale ballpoints or shiny glitter ink). Hold your phone parallel to the paper roughly 20–25 cm away so perspective stays flat, tap to focus squarely on the ink strokes, and avoid using camera flash, which creates a bright hotspot in the center while turning outer corners murky grey."
        ]
      },
      {
        heading: "Why Simple 'Select White & Delete' Leaves Jagged Edges",
        paragraphs: [
          "Paper photographed indoors is never flat RGB (255, 255, 255). Look at the raw left half of the signature comparison above: the side near the window reads bright cool grey, while the opposite corner dips noticeably darker into warm beige shadow.",
          "A naive single-value magic wand either leaves dark islands clinging to shadowed corners or chews jagged holes out of thin cursive loops. Adaptive integral-image thresholding measures each pixel against its surrounding neighborhood brightness rather than a single global number, lifting the shaded corner cleanly up to pure white while preserving fine pen hairlines. Soft alpha feathering around stroke borders keeps curves smooth even when scaled slightly across a contract PDF."
        ]
      },
      {
        heading: "Choosing Transparent PNG vs. Pure-White Exam JPG vs. Vector SVG",
        paragraphs: [
          "Export format depends strictly on where you plan to paste or upload the signature:"
        ],
        bullets: [
          "PDF contracts, Word letters, offer acceptances, and invoices: choose Transparent PNG so the signature floats cleanly right over horizontal signature lines without covering printed wording underneath.",
          "SSC, IBPS, PAN, and university upload boxes: choose pure white (#FFFFFF) JPG. Older exam validators often paint transparent PNG pixels onto solid black backgrounds—turning your entire signature invisible—or reject PNG extensions outright.",
          "Company stamps, printed letterheads, and laser-engraved plaques: pass your cleaned signature through our SVG Vector export inside Signature Cleaner so edges remain mathematically sharp at any physical size."
        ],
        table: {
          headers: ["Destination", "Format", "Ink Color", "Typical Size Rule"],
          rows: [
            ["PDF / Word Agreement", "Transparent PNG", "Original Blue or Black", "Keep clean tight crop (~20–80 KB)"],
            ["IBPS / SBI Exam Form", "White-BG JPG", "Black Ink (preferred)", "140 × 60 px · 10–20 KB"],
            ["SSC CGL / CHSL Portal", "White-BG JPG", "Black or Dark Blue", "10–20 KB (avoid ruling lines)"],
            ["PAN Card (NSDL / UTIITSL)", "White-BG JPG", "Pure Black Ink", "Under 50–60 KB (200 / 600 DPI)"],
            ["High-Res Print Stamp", "Vector SVG", "Pure Black", "Infinitely scalable"]
          ]
        }
      },
      {
        heading: "Privacy Check: Never Upload Legal Signatures to Random Cloud Apps",
        paragraphs: [
          "Your handwritten signature is a biometric identifier attached to bank cheques, property deeds, rental agreements, and tax filings. Always clean, crop, and convert signature scans inside a client-side browser tool rather than uploading raw scans onto unknown cloud queues. If a portal rejects a crisp cleaned signature for being slightly below its 10 KB or 20 KB floor, run the finished JPG through Increase Image Size in KB to hit the exact requirement cleanly without muddying the ink."
        ]
      }
    ],
    relatedToolSlugs: ["signature-to-transparent-png", "increase-image-size-in-kb", "pan-card-photo", "vectorize-image"]
  },
  {
    slug: "reduce-pdf-file-size-without-losing-readability",
    title: "Shrinking Huge Scanned PDFs Under 1 MB Without Making Fine Print Blurry",
    seoTitle: "Compress Scanned PDFs Under 1 MB or 500 KB Cleanly | imgtool.in",
    seoDescription: "Why phone scanner apps create bloated 18 MB PDFs, the practical 150 DPI balance for sharp readable certificates, and when not to compress a vector PDF.",
    category: "PDF Workflows",
    publishedAt: "2026-09-21",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/laptop.jpg",
    coverAlt: "Minimalist silver laptop beside a white coffee cup and glass carafe on a sunlit wooden desk",
    summary: "Snapping six certificates in a phone scanner app routinely leaves you holding an 18 MB PDF that fails every portal limit. Balancing render DPI, grayscale conversion, and knowing when to skip raster compression altogether keeps small text razor sharp.",
    keyTakeaways: [
      "Phone-scanned PDFs are bloated because each page wraps a massive 12-megapixel camera bitmap inside a PDF page.",
      "Re-rendering A4 scan pages gently at 150 DPI (~1240 × 1754 px) with balanced JPEG keeps small marks and serial numbers legible.",
      "Converting monochrome marksheets or bank records to Grayscale strips unnecessary color channels for an extra 20–35% reduction.",
      "Do not raster-compress tiny native text PDFs exported straight from MS Word or Google Docs — they are already compact vectors."
    ],
    sections: [
      {
        heading: "What Actually Makes a Six-Page PDF Weigh 18 Megabytes",
        paragraphs: [
          "Open a multi-page certificate bundle shot with a smartphone camera and inspect its file weight. Almost none of that bloat comes from text—the PDF is simply wrapping six raw 4000 × 3000 px color camera photos side by side inside PDF page objects, often saved near maximum quality with zero downscaling.",
          "Readable A4 document viewing and laser printing rarely benefit from 4000 pixels across a single sheet. Stepping scanned pages down to roughly 1240 × 1754 px (150 DPI across 210 × 297 mm A4 paper) at 72–82% JPEG quality usually shrinks an 18 MB packet right below 1 MB while leaving rubber stamps, serial numbers, and small footnotes easy to inspect."
        ],
        table: {
          headers: ["Target Portal Limit", "Recommended Render DPI", "Color Mode", "Typical 5-Page Scan Size"],
          rows: [
            ["Email / General Sharing (<5 MB)", "150–180 DPI", "Color", "1.1 – 2.2 MB"],
            ["Job / University Upload (<1 MB)", "120–150 DPI", "Color or Grayscale", "450 – 850 KB"],
            ["Strict Govt Form (<300–500 KB)", "100–120 DPI", "Grayscale Document", "220 – 440 KB"],
            ["Single Certificate (<200 KB)", "110–130 DPI", "Grayscale / Color", "90 – 190 KB"]
          ]
        }
      },
      {
        heading: "Why Grayscale Mode Often Beats Lowering JPEG Quality",
        paragraphs: [
          "When hitting a tough target like 300 KB across a four-page marksheet packet, pushing JPEG quality all the way down to 30% causes smudged halos around digits and dates. A smarter trick is converting black-and-white printed paperwork to true Grayscale first while keeping quality comfortably around 65–75%.",
          "Removing red, green, and blue chroma variation cuts background paper noise (yellow desk lighting, slightly warm recycled paper) into clean smooth neutral grey. Text stays far sharper to human readers and verification officers even at noticeably smaller byte totals. Only keep Color active for passports, degree seals, and official embossed holograms where color carries meaning."
        ]
      },
      {
        heading: "When You Should Skip Raster PDF Compression Completely",
        paragraphs: [
          "Here is an honest limitation many PDF tools hide: if your file started life as a clean digital export from Microsoft Word, Google Docs, LaTeX, or an online banking portal and already weighs under 300 KB, skip raster PDF compression. Turning crisp mathematical vector fonts into flat image bitmaps can occasionally make the PDF LARGER than before, breaks crisp infinite zoom, and disables Ctrl+F text search and screen-reader accessibility.",
          "Before running any compressor, check whether you can highlight text with your mouse cursor inside the PDF. Highlightable tiny vector PDFs belong untouched—reserve Compress PDF specifically for heavy camera scans, WhatsApp-forwarded photo bundles, portfolio slide decks, and oversized application packets. For exact target brackets, our local Compress PDF Exact Target KB solver searches resolution and quality automatically right inside browser RAM so confidential bank and KYC records never touch a remote server."
        ]
      },
      {
        heading: "Pre-Upload Legibility Check",
        paragraphs: [
          "After compressing any marksheet, income certificate, or passport copy, zoom straight to 150 percent on the smallest printed number in the file—typically a registration serial code, date of birth, or branch IFSC. If every digit reads instantaneously without guessing whether a 3 is an 8, you are safe to submit."
        ]
      }
    ],
    relatedToolSlugs: ["compress-pdf", "jpg-to-pdf", "merge-pdf", "pdf-to-jpg"]
  },
  {
    slug: "favicon-and-app-icon-checklist-for-modern-websites",
    title: "The Practical 2026 Favicon Checklist: .ICO, SVG, Apple Touch & PWA Icons",
    seoTitle: "Favicon & App Icon Checklist: Multi-Size .ICO, 180px Apple & SVG | imgtool.in",
    seoDescription: "Why renaming favicon.png to favicon.ico fails parsers and Search snippets, plus the four minimal icon files and HTML head tags every site actually needs.",
    category: "Formats & Web",
    publishedAt: "2026-10-05",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/laptop.jpg",
    coverAlt: "Clean desk workspace with laptop near a sunlit window illustrating modern web development workflows",
    summary: "Renaming a 512 px PNG file to favicon.ico leaves blurry icons in desktop tabs and missing thumbnails in Google Search. Shipping four clean, properly sized assets covers every modern browser, iPhone, Android launcher, and crawler reliably.",
    keyTakeaways: [
      "Pack genuine 16 × 16, 32 × 32, and 48 × 48 pixel layers inside one real binary .ico file.",
      "Google Search specifically favors square favicons in multiples of 48 px (48×48, 96×96, 144×144, or crisp SVG) hosted at a stable crawlable URL.",
      "Always place the 180 × 180 Apple Touch icon on an opaque solid background — transparent corners turn black on iOS Home Screens.",
      "Add a clean SVG icon for razor-sharp scaling across Retina tabs and dark-mode support."
    ],
    sections: [
      {
        heading: "Why One Oversized PNG Renamed to .ico Breaks Tab Sharpness",
        paragraphs: [
          "A single site mark shows up in five completely different places: tiny 16×16 desktop browser tabs, 32×32 Windows taskbar pins, 48×48 Google mobile search result thumbnails, 180×180 rounded iPhone Home Screen tiles, and 192/512 px Android PWA install splash icons.",
          "Dropping a 512×512 PNG renamed manually as favicon.ico fools zero real binary parsers. Legacy crawlers inspect the ICONDIR magic header bytes (00 00 01 00), reject mismatched PNG headers, or downscale thin vector strokes crudely into unreadable mush at 16 pixels. Building a genuine multi-layer binary .ico containing individually sampled 16×16, 32×32, and 48×48 layers solves desktop tab clarity and search snippet indexing simultaneously."
        ],
        image: {
          src: "/images/blog/format-comparison-guide.jpg",
          alt: "Overview comparing raster PNG and web formats for crisp icons and web graphics",
          caption: "Keep icons lightweight, square, and high-contrast so they stay recognizable even at 16 × 16 px."
        }
      },
      {
        heading: "The Complete Four-Asset Checklist (Nothing Bloated)",
        paragraphs: [
          "You do not need thirty redundant legacy Windows Metro XML tiles anymore. Modern websites stay lean and bulletproof by shipping this minimal set inside the public root directory:"
        ],
        table: {
          headers: ["Filename", "Exact Size", "Background Rule", "Where Used"],
          rows: [
            ["favicon.ico", "16, 32 & 48 px multi-layer", "Transparent ok", "Legacy tabs, bookmarks & Google Search fallback"],
            ["favicon.svg", "Vector square (viewBox 0 0 64 64)", "Transparent ok", "Crisp Retina tabs & optional dark-mode CSS"],
            ["apple-touch-icon.png", "180 × 180 px PNG", "Solid opaque fill!", "iOS Safari Home Screen & iPad dock"],
            ["icon-192.png & icon-512.png", "192 / 512 px PNG", "Solid or padded maskable", "Android Chrome & manifest.json PWA install"]
          ]
        }
      },
      {
        heading: "Minimal Clean Head Snippet & Verification Traps",
        paragraphs: [
          "Place the generated assets directly inside your site's root folder (for Next.js, public/) and include these four standard tags inside the HTML document head:"
        ],
        bullets: [
          "link rel=\"icon\" href=\"/favicon.ico\" sizes=\"any\"",
          "link rel=\"icon\" type=\"image/svg+xml\" href=\"/favicon.svg\"",
          "link rel=\"apple-touch-icon\" href=\"/apple-touch-icon.png\"",
          "link rel=\"manifest\" href=\"/manifest.json\"",
          "Make sure robots.txt does NOT block /favicon.ico or icon PNGs—Googlebot-Image must be able to fetch your favicon URL consistently to show it beside your search title.",
          "Leave roughly 12–15% safe outer padding inside maskable 512×512 PWA icons so Android circular and squircle launchers never clip your lettermark corners.",
          "If your icon looks great on white tabs but disappears on dark browser chrome, add a subtle solid rounded-square backdrop or include a prefers-color-scheme: dark rule inside favicon.svg."
        ]
      },
      {
        heading: "How to Test Your Favicon After Deploying",
        paragraphs: [
          "Browsers cache favicons stubbornly across normal refreshes. After deploying updated assets, open your URL inside an Incognito window, verify /favicon.ico returns HTTP 200 with Content-Type image/x-icon, preview the 180 px icon against both pure white and pure black backgrounds, and confirm your manifest.json parses with zero console warnings in Chrome DevTools → Application → Manifest."
        ]
      }
    ],
    relatedToolSlugs: ["favicon-generator", "vectorize-image", "image-color-picker", "qr-code-generator"]
  },
  {
    slug: "aadhaar-pan-document-printing-a4-layout-guide",
    title: "Aadhaar Card Print Size on A4 (85.6 × 54 mm Exact Width & Height Guide)",
    seoTitle: "Aadhaar Card Print Size on A4 — Exact Width & Height (85.6×54 mm, 300 DPI) | imgtool.in",
    seoDescription: "Exact Aadhaar (Aadhar) card print size width and height in mm, cm, inches & 300 DPI pixels on A4 paper (210×297 mm) — plus local e-Aadhaar unlock, KYC mask & lamination tips.",
    category: "Exam & ID Guides",
    publishedAt: "2026-10-19",
    updatedAt: "2026-12-23",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/aadhaar-a4-print-layout.jpg",
    coverAlt: "Technical diagram showing exact 85.6 by 54 mm front and back ID card positioning with cut guides on an A4 sheet",
    summary: "Pasting an e-Aadhaar screenshot into MS Word almost always prints a stretched giant card that misses your laminating pouch. Exact ISO CR80 millimeter math—paired with 100% Actual Size printing—gets every Aadhaar, PAN, and Voter ID right on the first A4 sheet.",
    keyTakeaways: [
      "Standard wallet ID cards (Aadhaar PVC, PAN, Voter ID, debit cards) measure exactly 85.60 × 53.98 mm (3.37 × 2.13 inches, ISO/IEC 7810 ID-1 CR80).",
      "At 300 DPI print density, each side equals 1011 × 638 px inside a 2480 × 3508 px A4 sheet (210 × 297 mm).",
      "Always print with Scale set to 100% (Actual Size) — never 'Fit to Printable Area' or 'Shrink Oversized Pages'.",
      "Always mask the first 8 digits AND cover the QR code when printing shared KYC copies for hotels or brokers."
    ],
    sections: [
      {
        heading: "Exact Aadhaar (Aadhar) Card Print Dimensions — Table Reference",
        paragraphs: [
          "Whether you call it Aadhaar or Aadhar, every Indian PVC smart card, PAN card, Voter ID, and debit card shares the universal international CR80 wallet size (ISO/IEC 7810 ID-1). If you print with custom margins inside MS Word, LibreOffice, or Photoshop, enter these exact measurements directly:"
        ],
        table: {
          headers: ["Unit", "Card Width × Height", "Full A4 Sheet Size"],
          rows: [
            ["Millimeters (mm)", "85.6 × 54.0 mm", "210 × 297 mm"],
            ["Centimeters (cm)", "8.56 × 5.40 cm", "21.0 × 29.7 cm"],
            ["Inches (in)", "3.37 × 2.13 in", "8.27 × 11.69 in"],
            ["Pixels @ 300 DPI", "1011 × 638 px (each side)", "2480 × 3508 px"],
            ["Pixels @ 200 DPI", "674 × 425 px (each side)", "1654 × 2339 px"]
          ]
        }
      },
      {
        heading: "Why Screenshots Print Twice as Large in MS Word",
        paragraphs: [
          "Windows screenshots and browser PDF snapshots default to 96 DPI display metadata. Paste a high-resolution card crop straight into Word or Paint and the print engine guesses its physical width from pixels ÷ 96—routinely inflating a wallet-sized card across half the A4 page so it refuses to slide into standard 95 × 65 mm laminating pouches.",
          "Using a calibrated 300 DPI A4 canvas (2480 × 3508 px) locks both front and back cutouts straight to 85.6 × 54 mm (1011 × 638 px each) with faint corner crop marks so scissors land cleanly every time. It also lets you arrange 1, 2, or 4 identical card sets onto a single sheet to save photo paper at print shops."
        ]
      },
      {
        heading: "Complete Local Print Workflow (Zero Cloud Uploads)",
        paragraphs: [
          "Because e-Aadhaar PDFs contain your unmasked number, full home address, date of birth, and photograph, never upload them to remote PDF converters. Everything runs cleanly inside your browser tab in three steps:"
        ],
        bullets: [
          "Step 1 (Direct e-Aadhaar Unlock & Auto-Split): Open our Aadhaar Card A4 Print Setting tool and drop your password-locked e-Aadhaar PDF directly (password format: first four uppercase letters of your name + birth year, e.g. SAND1995). It unlocks and splits Front & Back strips automatically in RAM.",
          "Step 2 (Optional Masking & KYC Watermark): For hotel check-ins, SIM KYC, or brokers, toggle Mask First 8 Digits and add a subtle diagonal purpose watermark (for example, 'For SIM Verification Only — 23 Dec 2026'). Remember to cover the QR code manually if sharing a masked Aadhaar online!",
          "Step 3 (Print at Exact 100% Scale): Download your calibrated 300 DPI A4 sheet. In your printer dialog, pick Paper Size = A4 and Scale = 100% / Actual Size — turn OFF 'Fit to Page', which shrinks cards by 3–5%."
        ],
        image: {
          src: "/images/editorial/docs.jpg",
          alt: "Overhead flatlay of blank A4 paper sheets, ruler, glasses, and pen on an oak desk",
          caption: "Checking one printout against a physical ruler once confirms your printer driver kept 100% Actual Size scaling."
        }
      },
      {
        heading: "Troubleshooting Slightly Shrunk Cards & Blurry QR Codes",
        paragraphs: [
          "If your printed card measures 81–82 mm instead of 85.6 mm, your printer driver almost certainly shrunk the A4 page to respect non-printable ink margins. Open More Settings → Scale → Custom 100% in Chrome or select Actual Size inside Adobe Reader. Always print on matte or glossy photo paper at High Quality so the dense micro-QR code scans effortlessly with verification apps—and encrypt any backup ID scans stored on USB drives using our offline AES-256 Photo Locker."
        ]
      }
    ],
    relatedToolSlugs: ["aadhaar-card-print-setting-a4", "auto-id-redactor", "pdf-password-remover", "protect-image"]
  }
];
