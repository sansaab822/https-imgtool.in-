import type { BlogArticle } from "./blog-types";

export const BLOG_POSTS_PART_1: BlogArticle[] = [
  {
    slug: "lossless-vs-lossy-compression-guide-2026",
    title: "Lossless vs. Lossy Compression: Why Saving a Screenshot as JPEG Usually Backfires",
    seoTitle: "Lossless vs. Lossy Image Compression — Measured Test Results | imgtool.in",
    seoDescription: "Real byte counts comparing PNG, MozJPEG, WebP, and AVIF on a daylight landscape photo, a studio portrait, a product shot, and a flat UI card.",
    category: "Optimization",
    publishedAt: "2026-02-14",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/compress-comparison.jpg",
    coverAlt: "Side-by-side split of the same stone bridge photo encoded at MozJPEG quality 82 (244 KB) and heavy quality 25 (62 KB)",
    summary: "Shrinking a sharp screenshot into a JPEG often leaves text fuzzy without saving much space. Here is what happened when I ran four real images through PNG, MozJPEG, WebP, and AVIF side by side.",
    keyTakeaways: [
      "Lossless PNG keeps every pixel identical, which makes flat UI cards tiny (34 KB in our test) while inflating a 1344 px daylight photo to 2.20 MB.",
      "Lossy MozJPEG Q82 cut that same daylight photo from 2.20 MB down to 244 KB — an 89% drop — with clean edges on stone masonry and pine needles.",
      "When a form demands 50 KB or less, crop dead space and reduce pixel dimensions before pushing quality below 70%."
    ],
    sections: [
      {
        heading: "Why 'Save 80% Instantly' Banners Tell You Very Little",
        paragraphs: [
          "Almost every image compressor online puts a big green badge on the homepage claiming up to 80% or 90% savings. That number is easy to manufacture. Start with a bloated 2.20 MB PNG copy of a photograph, re-encode it as a rough JPEG, and the percentage looks impressive — even if the sky turns blotchy.",
          "The better question is simpler: what kind of picture are you holding? Photographs full of fine leaf grain and soft light behave completely differently from screenshots, invoices, or flat brand marks."
        ],
        image: {
          src: "/images/showcase/compress-zoom-measured.jpg",
          alt: "Enlarged 320x320 crop of stone bridge masonry comparing MozJPEG quality 82 at 244 KB against quality 25 at 62 KB",
          caption: "Same 320 × 320 px section enlarged directly from our test encodes. At Q25 (right), 8×8 compression blocks break up the stone joints and water ripples."
        }
      },
      {
        heading: "Where Lossless Wins — and Where It Quietly Slows a Page Down",
        paragraphs: [
          "PNG compresses images by predicting each horizontal row of pixels from neighboring rows and feeding the differences into DEFLATE. Flat regions like white form backgrounds, crisp charts, and toolbars collapse down to almost nothing. In our test of a 1200 × 675 flat UI card, lossless PNG landed at just 34 KB, and lossless WebP pushed that further down to 15 KB — both mathematically exact.",
          "Now feed that exact same lossless encoder a natural outdoor photo. Camera grain, water reflections, and tree bark change slightly from every single pixel to the next. Nothing repeats cleanly. Our 1344 × 756 stone bridge photo ballooned to 2.20 MB as a PNG and still weighed 1.11 MB as lossless WebP, even though the visible picture looked identical to a 244 KB MozJPEG."
        ],
        bullets: [
          "Keep in lossless PNG or lossless WebP: app screenshots, black-ink signatures, invoices, charts, diagrams, and crisp logos.",
          "Switch off PNG for photos: portraits, passport pictures, outdoor travel shots, real-estate photos, and phone-camera scans of certificates."
        ]
      },
      {
        heading: "Real Byte Counts Across Four Test Images",
        paragraphs: [
          "I encoded four different images directly on disk using sharp (libvips with mozjpeg, libwebp, and libaom) — zero guesses, zero rounded marketing claims. One honest surprise worth pointing out: on the busy autumn foliage of our stone bridge photo, WebP at quality 85 actually came out slightly larger (294 KB) than MozJPEG at quality 82 (244 KB). On smoother studio skin and indoor shadows, WebP pulled way ahead, cutting our 1200 × 1600 portrait nearly in half compared with JPEG."
        ],
        table: {
          headers: ["Test Asset", "Lossless PNG", "MozJPEG (Q82/85)", "WebP (Q75–82)", "AVIF (Q50–60)"],
          rows: [
            ["Stone bridge photo (1344×756)", "2.20 MB", "244 KB (Q82)", "214 KB (Q75)", "183 KB (Q60)"],
            ["Ceramic vase indoor (1200 px)", "922 KB", "69 KB (Q82)", "46 KB (Q82)", "26 KB (Q50)"],
            ["Studio portrait (1200×1600)", "1.39 MB", "121 KB (Q85)", "63 KB (Q82)", "—"],
            ["Passport crop (413×531)", "188 KB", "18 KB (Q85)", "11 KB (Q82)", "—"],
            ["Flat UI card (1200×675)", "34 KB", "28 KB (Q82)", "15 KB (lossless)", "9 KB (Q60)"]
          ]
        }
      },
      {
        heading: "Resize First, Compress Second",
        paragraphs: [
          "A modern smartphone records 12 to 48 megapixels per shutter click. Trying to stuff 4000 × 3000 pixels into a 50 KB portal box forces the encoder to throw away huge chunks of color and structure inside every 8×8 tile, leaving faces looking smeared.",
          "Trim unnecessary background walls and drop the width closer to what the destination actually needs first. In our test above, moving the studio portrait from 1200 × 1600 down to the standard 413 × 531 exam size shrank the MozJPEG from 121 KB straight down to 18 KB — while keeping eyes, eyebrows, and collar fabric crisp."
        ],
        callout: {
          title: "Test it on your own files",
          body: "Open the Image Compressor in Exact Target KB mode to combine proportional resizing with an 8-pass binary quality search right in browser memory, with a live split-slider preview before you save."
        }
      }
    ],
    relatedToolSlugs: ["image-compressor", "compress-image-to-50kb", "png-to-webp", "image-resizer"]
  },
  {
    slug: "image-dpi-vs-ppi-print-resolution-guide",
    title: "Image DPI vs. PPI: Why Sharp Photos Still Fail '300 DPI Required' Portals",
    seoTitle: "300 DPI vs 72 DPI Explained — Fix Rejections Without Blurry Upscaling | imgtool.in",
    seoDescription: "Why standard browser tools silently reset photos back to 72 or 96 DPI, the exact math between pixels and inches, and how header patching fixes it cleanly.",
    category: "Formats & Web",
    publishedAt: "2026-03-02",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/dpi-print-resolution-diagram.jpg",
    coverAlt: "Comparison diagram showing sparse 72 DPI screen pixel density versus fine 300 DPI print density",
    summary: "Uploading a crystal-clear photo to a visa, journal, or PAN application only to hit a 'Must be 300 DPI' error is maddening. Usually the photo itself is fine — only a 4-byte file header is wrong.",
    keyTakeaways: [
      "Monitors ignore DPI completely. A 1200 × 1800 px photo looks identical on screen whether tagged 72 DPI or 300 DPI.",
      "Most online croppers and HTML5 Canvas exports strip the original density header back to 72 or 96 DPI.",
      "Patching the JFIF APP0 or PNG pHYs bytes sets authentic 200, 300, or 600 DPI metadata without re-compressing or blurring a single pixel."
    ],
    sections: [
      {
        heading: "Why Your Screen Ignores DPI While Upload Forms Reject It",
        paragraphs: [
          "Put two copies of the same 1200 × 1800 pixel JPEG side by side on a laptop monitor — one tagged 72 DPI, the other tagged 300 DPI. You will not see a single pixel of difference. Browsers care strictly about raw pixel width and height.",
          "DPI (dots per inch, or PPI when talking about pixels per inch) is just a print instruction tucked inside the file header. It tells Photoshop, Microsoft Word, or a lab printer how tightly to pack those pixels across physical paper. Unfortunately, many Indian portal validators and academic submission forms check that header number automatically before a human ever looks at your image."
        ]
      },
      {
        heading: "The Quiet Canvas Reset Bug on Free Cropping Sites",
        paragraphs: [
          "Take a genuine 300 DPI photo from a camera or studio, crop two millimeters off the edge using a typical browser editor, and check Windows File Explorer → Right-click → Properties → Details. More often than not, Horizontal and Vertical Resolution suddenly read 96 DPI or 72 DPI.",
          "That happens because a browser's built-in canvas export emits a minimal JPEG header with unset pixel-density units. Older validators on UTIITSL PAN uploads, university forms, and print vendors read bytes 14 through 17 in the JPEG FFE0 marker (or the PNG pHYs chunk) and immediately reject anything below 300 or 600."
        ],
        table: {
          headers: ["Print or Form Need", "Physical Size", "Header Tag", "Pixels Needed at That DPI"],
          rows: [
            ["Indian Passport / Schengen", "35 × 45 mm", "300 DPI", "413 × 531 px"],
            ["US Visa / Passport", "2 × 2 inches", "300 DPI", "600 × 600 px"],
            ["Protean (NSDL) PAN Photo", "3.5 × 2.5 cm", "300 DPI", "213 × 213 px"],
            ["UTIITSL PAN Signature", "4.5 × 2 cm", "600 DPI", "1063 × 472 px"],
            ["4×6 Photo Lab Sheet", "4 × 6 inches", "300 DPI", "1200 × 1800 px"],
            ["Full A4 Printout", "210 × 297 mm", "300 DPI", "2480 × 3508 px"]
          ]
        }
      },
      {
        heading: "Changing the Header Bytes vs. Artificially Enlarging Pixels",
        paragraphs: [
          "If your photo is genuinely tiny (say 150 × 200 px), changing its header to 300 DPI will still print blurry — there simply is not enough detail captured. Never confuse metadata with sharpness.",
          "On the other hand, when your image already has enough real pixels, re-saving it through a heavy photo editor just softens eyelashes and introduces another round of JPEG compression. Patching only the JFIF density bytes (or recomputing the PNG pHYs chunk with a valid CRC32 checksum) fixes Windows Properties and portal checks cleanly while leaving every pixel untouched."
        ],
        image: {
          src: "/images/showcase/passport-sheet-demo.jpg",
          alt: "Real 35x45mm studio portrait alongside a 300 DPI 4x6 inch eight-copy print sheet",
          caption: "Combining real pixel density (1800 × 1200 px for 4×6 in) with a genuine 300 DPI header keeps shop prints exact to the millimeter."
        }
      }
    ],
    relatedToolSlugs: ["image-dpi-converter", "pan-card-photo", "passport-size-photo", "aadhaar-card-print-setting-a4"]
  },
  {
    slug: "government-exam-photo-signature-specifications",
    title: "Why Indian Exam Portals Reject Valid Photos (and How to Pass on First Upload)",
    seoTitle: "Fix SSC, UPSC, IBPS, NEET & GATE Photo Upload Rejections | imgtool.in",
    seoDescription: "Troubleshoot real upload rejections on Indian recruitment portals: wrong magic bytes, KB floors, DPI headers, and dim indoor signature photos.",
    category: "Exam & ID Guides",
    publishedAt: "2026-03-18",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/portrait.jpg",
    coverAlt: "Evenly lit front-facing studio portrait against a clean off-white wall framed for official exam applications",
    summary: "Nothing drains patience faster than an exam deadline clock paired with a vague 'Invalid photograph' error. Three technical mistakes cause almost every failed upload.",
    keyTakeaways: [
      "Renaming sign.png to sign.jpg fails immediately — upload parsers inspect the file's binary magic bytes, not the extension.",
      "Compressing too aggressively trips hidden minimum KB floors (for instance, 18 KB failing a 20–50 KB bracket).",
      "Shoot signatures by a bright window with a dark gel pen, then lift grey shadows to clean pure white paper."
    ],
    sections: [
      {
        heading: "The Three Hidden Checks Behind Generic Error Messages",
        paragraphs: [
          "Most recruitment portals rarely explain why they refused a file. After testing common form validators, three exact technical checks cause the bulk of rejections.",
          "First is magic-byte verification. Plenty of applicants snap a phone screenshot, crop it, and manually rename photo.png to photo.jpg. Server validators peek at the opening bytes (FF D8 FF for a genuine JPEG versus 89 50 4E 47 for PNG) and bounce renamed files instantly.",
          "Second is minimum file size. When our own 413 × 531 studio portrait was saved at MozJPEG quality 85, it weighed just 18 KB — great under a 50 KB cap, yet 2 KB below a strict 20 KB floor! Raise quality gently to 90–94% whenever a form specifies a minimum bracket.",
          "Third is skewed aspect ratio. Squishing a wide selfie into a narrow vertical box stretches your face horizontally and triggers both automated checks and manual scrutiny."
        ]
      },
      {
        heading: "Common Baseline Specs (Always Check Your Official PDF First)",
        paragraphs: [
          "Commissions revise upload rules across hiring cycles — SSC, for example, introduced live webcam capture on several newer portals while older state boards still use classic JPG uploads. Treat the table below as a starting reference and confirm against your current notification brochure."
        ],
        table: {
          headers: ["Exam Body", "Photo Frame", "Photo KB Bracket", "Signature Rules"],
          rows: [
            ["SSC CGL / CHSL / GD", "3.5 × 4.5 cm (413×531 px)", "20 KB – 50 KB", "4 × 2 cm · 10 KB – 20 KB"],
            ["IBPS / SBI PO & Clerk", "200 × 230 px", "20 KB – 50 KB", "140 × 60 px · 10 KB – 20 KB"],
            ["UPSC CSE / CDS / NDA", "350×350 to 1000×1000 px", "20 KB – 300 KB", "20 KB – 300 KB"],
            ["NTA NEET / JEE", "Passport + 4×6 postcard", "10 KB – 200 KB", "Black ink on white · 4 – 30 KB"],
            ["GATE / JAM", "480 × 640 px", "5 KB – 200 KB", "160 × 560 px · 5 – 150 KB"]
          ]
        }
      },
      {
        heading: "Cleaning Up Dark Phone Photos of Signatures",
        paragraphs: [
          "Taking a picture of white notebook paper under an indoor tube light turns the background a dull beige-grey. Even if your signature is legible to you, automated ink-contrast checkers flag shadowed rectangles routinely.",
          "Sign on plain unruled printer paper with a bold black gel pen right next to natural daylight, hold the phone flat parallel to the page so lines do not trapezoid, and run it through Signature Cleaner on pure white JPG mode before trimming to the portal's KB window."
        ],
        image: {
          src: "/images/showcase/signature-cleanup-demo.jpg",
          alt: "Real raw smartphone signature photo with warm shadow compared beside the cleaned background-removed version",
          caption: "Lifting uneven paper shadows away from dark ink strokes locally in the browser."
        }
      }
    ],
    relatedToolSlugs: ["government-photo-resizer", "ssc-photo-date-adder", "signature-to-transparent-png", "compress-image-to-50kb"]
  },
  {
    slug: "how-to-remove-exif-metadata-and-protect-privacy",
    title: "What Hidden EXIF GPS Tags Reveal (and When Messaging Apps Actually Keep Them)",
    seoTitle: "Inspect & Remove EXIF GPS Coordinates From Photos Offline | imgtool.in",
    seoDescription: "See what latitude, device model, and pre-crop thumbnail data sit inside smartphone JPEGs — and how to strip them locally before sharing.",
    category: "Privacy & Security",
    publishedAt: "2026-04-04",
    updatedAt: "2026-12-20",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/blog/exif-gps-privacy-diagram.jpg",
    coverAlt: "Diagram illustrating removal of GPS coordinates, lens info, and timestamps from JPEG EXIF metadata",
    summary: "Posting a quick phone photo of a laptop or bicycle for sale can quietly include the exact latitude and longitude of your home driveway inside the file header.",
    keyTakeaways: [
      "Phone cameras embed GPS latitude and longitude accurate within a few meters inside the JPEG APP1 block.",
      "Regular WhatsApp gallery sends strip metadata, whereas 'Send as Document', email attachments, and cloud folders keep raw EXIF intact.",
      "Older editors occasionally leave the uncropped original image tucked inside the tiny embedded APP1 EXIF thumbnail."
    ],
    sections: [
      {
        heading: "What a Single Original Phone JPEG Actually Stores",
        paragraphs: [
          "Drop an unmodified outdoor photo from an iPhone or Android into an EXIF reader and scroll past the shutter speed and aperture numbers. Inside the APP1 Exif block you will often find GPSLatitude, GPSLongitude, altitude, exact capture timestamp (DateTimeOriginal), and the phone model string.",
          "Paste those latitude and longitude coordinates straight into a map app and the pin frequently drops within five meters of your front door, office window, or regular morning stop."
        ]
      },
      {
        heading: "Why 'WhatsApp Strips It Anyway' Is Only Half True",
        paragraphs: [
          "Most social networks and standard chat photo uploads re-compress images on their servers, which discards APP1 headers as a side effect. That builds a false habit.",
          "The moment someone asks you to 'send it as a Document so quality stays crisp' in WhatsApp or Telegram — or when you attach a file directly to Gmail, upload to a local forum, or drop a Drive link — raw bytes arrive unchanged. Every GPS coordinate and timestamp travels right along."
        ],
        table: {
          headers: ["Metadata Field", "Example Stored Value", "Privacy Exposure"],
          rows: [
            ["GPSLatitude / Longitude", "Exact decimal coordinates", "Can pinpoint home, parking spot, or school"],
            ["DateTimeOriginal", "2026:11:19 07:48:22", "Shows routine times you are at a location"],
            ["Make / Model / Lens", "Exact smartphone model", "Links anonymous uploads across sites"],
            ["Embedded APP1 Thumbnail", "Small 160 × 120 preview", "Can retain uncropped pixels after sloppy edits"]
          ]
        }
      },
      {
        heading: "Cleaning Metadata Locally Before You Share",
        paragraphs: [
          "Because HTML5 Canvas re-encodes visible pixels cleanly without copying APP1, XMP, or embedded thumbnail segments, running a photo through our EXIF Metadata Viewer and exporting a fresh copy clears every hidden block inside your browser memory.",
          "If sensitive details are actually visible inside the picture itself (a house number, email address, or card digits), pair metadata cleanup with a solid blackout box before sharing."
        ],
        image: {
          src: "/images/blog/client-side-ram-architecture.jpg",
          alt: "Flowchart showing traditional cloud upload servers versus local browser RAM processing",
          caption: "Cleaning metadata in local browser RAM avoids handing the unstripped original to an external server."
        }
      }
    ],
    relatedToolSlugs: ["image-metadata-viewer", "blur-face", "protect-image", "rename-image"]
  },
  {
    slug: "split-and-extract-pdf-pages-guide",
    title: "How to Split, Reorder, and Crop Multi-Page PDFs Without Losing Sharp Text",
    seoTitle: "Split, Merge & Crop PDF Pages Locally in Your Browser | imgtool.in",
    seoDescription: "Extract exact pages from bank statements or contracts with pdf-lib, trim A4 courier labels cleanly for thermal printers, and keep selectable text intact.",
    category: "PDF Workflows",
    publishedAt: "2026-04-16",
    updatedAt: "2026-12-20",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/docs.jpg",
    coverAlt: "Overhead daylight flatlay of neatly stacked white A4 paper sheets, steel ruler, black pen, and glasses on an oak desk",
    summary: "Uploading bank statements or lease agreements to an unknown server just to pull out two pages makes little sense when your browser can copy those pages structurally in milliseconds.",
    keyTakeaways: [
      "Structural splitting with pdf-lib keeps fonts selectable and vectors crisp instead of flattening pages into bulky bitmaps.",
      "Use visual PDF Crop to trim full A4 courier shipping labels cleanly down to thermal 4×6 sticker bounds.",
      "Check whether a document is a scanned photo PDF or native text PDF before running compression."
    ],
    sections: [
      {
        heading: "Why 'Print to PDF' Often Bloats or Blurs Pages",
        paragraphs: [
          "The reflex move when you only need pages 3 to 5 of a 40-page statement is pressing Ctrl+P and picking Save as PDF. Depending on browser version and printer drivers, that shortcut frequently flattens crisp vector tables into raster images, breaks copy-paste selection, or adds unexpected white margins.",
          "Structural splitting works directly on the PDF object tree. Using pdf-lib inside browser memory, extracting pages 3–5 copies the original font subsets, lines, and vector text straight into a fresh PDF container — sharper, lighter, and instant."
        ]
      },
      {
        heading: "Choosing the Right PDF Operation",
        paragraphs: [
          "Match your exact job to the tool so you avoid extra round-trips or swollen file sizes:"
        ],
        bullets: [
          "Extracting selected pages from a long contract: type ranges like 1, 4, 7-9 inside Split PDF after previewing thumbnails.",
          "Breaking a batch receipt packet into single files: choose Extract Every Page and download one clean ZIP.",
          "Trimming courier labels (Amazon, Flipkart, Meesho) down from A4 to 4×6 thermal stickers: open PDF Crop, draw the cut box once, and apply it across all pages.",
          "Removing an owner print restriction or known e-statement open password: use PDF Unlock with your legitimate password to save an editable working copy."
        ]
      },
      {
        heading: "A Quick Privacy Habit for Statements & IDs",
        paragraphs: [
          "Financial statements, salary slips, and e-Aadhaar PDFs contain almost everything needed for identity misuse. Keeping those operations inside local browser memory means no temporary copy sits inside a third-party cloud bucket or CDN log after you close the tab."
        ]
      }
    ],
    relatedToolSlugs: ["split-pdf", "pdf-crop", "merge-pdf", "pdf-password-remover"]
  },
  {
    slug: "how-to-watermark-multiple-images",
    title: "Protecting Proofs Without Ruining Photos: Diagonal Tiles vs. Corner Logos",
    seoTitle: "Batch Watermark Photos Cleanly Without Distracting Clutter | imgtool.in",
    seoDescription: "How to place clean semi-transparent text or logo watermarks across mixed portrait and landscape batches — plus dated ID-copy watermarking tips.",
    category: "Optimization",
    publishedAt: "2026-04-29",
    updatedAt: "2026-12-20",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/editorial/product.jpg",
    coverAlt: "Natural daylight ceramic vase with eucalyptus leaves on an oak table suitable for product proof watermarking",
    summary: "A giant opaque box stuck in the bottom-right corner distracts buyers and takes three seconds to crop off. Here is a cleaner two-tier approach for client proofs and ID verification scans.",
    keyTakeaways: [
      "Small corner marks work for public blog and social images where gentle attribution is enough.",
      "Light diagonal tiled text (around 15–22% opacity) protects unpaid client proofs and KYC copies without hiding visual clarity.",
      "Always scale watermark font size proportionally to image width so portrait and landscape folders match."
    ],
    sections: [
      {
        heading: "Why Bottom-Corner Badges Fail Against Cropping",
        paragraphs: [
          "Browse online marketplaces or wedding proof galleries and you still see heavy white rectangular logos sitting inside the lower margin. Paying clients hate how loud they look, while anyone copying the picture simply trims 8% off the bottom edge and ends up with a clean frame.",
          "Think of watermarking as two distinct jobs. On public marketing shots where sharing helps your brand, place a quiet logo mark inside a safe corner with gentle opacity. On unpaid client proofs or private ID scans, run a light diagonal pattern across the middle at roughly 15% to 22% opacity — polite to view, exhausting to strip."
        ]
      },
      {
        heading: "Smart Dated Watermarks on Aadhaar or PAN Copies",
        paragraphs: [
          "Whenever a landlord, hotel desk, or onboarding form asks for a scanned ID copy, stamping a crisp dated note across blank regions — for example, 'Copy for Flat Lease Verification — Dec 2026' — discourages reuse far better than leaving a spotless blank scan floating around someone's email inbox."
        ],
        bullets: [
          "Place the dated note across empty space or lightly along the card edge so your photo and required fields stay readable.",
          "Strip white backgrounds from signature or logo PNGs first so no rectangular halo hides the image beneath.",
          "Use percentage-based sizing on mixed camera folders containing both 1080×1920 vertical phone frames and 2400×1600 horizontal shots."
        ]
      },
      {
        heading: "Keep Original Clean Masters Separate",
        paragraphs: [
          "Never overwrite your original un-watermarked folder. Export stamped copies with a clean suffix inside a ZIP archive so you can re-export crisp clean finals the moment a client approves or prints."
        ]
      }
    ],
    relatedToolSlugs: ["batch-watermark-images", "add-text-to-image", "bg-remover", "rename-image"]
  },
  {
    slug: "jpg-vs-png-vs-webp-vs-avif-format-comparison",
    title: "JPG, PNG, WebP or AVIF: Which Format to Pick, Measured on Real Files",
    seoTitle: "JPG vs PNG vs WebP vs AVIF — Real Measured Guide | imgtool.in",
    seoDescription: "Actual disk-measured comparisons of PNG, MozJPEG, WebP, and AVIF across photographs and flat graphics, plus where WebP/AVIF still break older forms.",
    category: "Formats & Web",
    publishedAt: "2026-05-12",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/format-benchmark.jpg",
    coverAlt: "Measured bar chart showing PNG 2.20 MB, WebP Q75 214 KB, MozJPEG Q82 244 KB, and AVIF Q60 183 KB on the stone bridge test photo",
    summary: "Modern web formats save serious bandwidth on websites, yet handing a raw .avif file to a print kiosk or older form still ends in an error. Here are the measured numbers and practical rules.",
    keyTakeaways: [
      "On our 1344 × 756 stone bridge photo, AVIF Q60 led at 183 KB, WebP Q75 landed at 214 KB, MozJPEG Q82 hit 244 KB, and PNG sat at 2.20 MB.",
      "On a smooth ceramic product shot (1200 px), AVIF Q50 dropped to just 26 KB — under one-third the size of JPEG (69 KB).",
      "Keep JPG for exam portals, print kiosks, and email compatibility; save WebP or AVIF for fast websites."
    ],
    sections: [
      {
        heading: "Two Separate Jobs: Web Speed vs. Universal Compatibility",
        paragraphs: [
          "Every major browser decodes WebP and AVIF natively today, so publishing hero photos and blog images in modern formats is one of the easiest Core Web Vitals wins available.",
          "Step outside browsers, however — into hospital uploads, scholarship forms, CorelDRAW print shops, or older desktop software — and WebP or AVIF files regularly fail with vague format errors. Having two habits instead of one universal rule saves constant frustration: serve WebP/AVIF on websites, and keep clean JPG/PNG copies for forms and print."
        ]
      },
      {
        heading: "Side-by-Side Comparison Matrix",
        paragraphs: [
          "Every file size below comes from our actual sharp/libvips test set on disk rather than generalized textbook estimates."
        ],
        table: {
          headers: ["Property", "JPG (MozJPEG)", "PNG", "WebP", "AVIF"],
          rows: [
            ["Transparency (Alpha)", "No", "Yes (lossless)", "Yes (both)", "Yes (both)"],
            ["Gov / Bank Portal Support", "Universal", "Selective", "Often rejected", "Rarely accepted"],
            ["Stone bridge (1344×756)", "244 KB (Q82)", "2.20 MB", "214 KB (Q75)", "183 KB (Q60)"],
            ["Indoor ceramic (1200 px)", "69 KB (Q82)", "922 KB", "46 KB (Q82)", "26 KB (Q50)"],
            ["Flat UI card (1200×675)", "28 KB (Q82)", "34 KB", "15 KB (lossless)", "9 KB (Q60)"],
            ["Encode Speed in Browser", "Instant", "Fast", "Fast", "Slower (CPU heavy)"]
          ]
        }
      },
      {
        heading: "When Vector SVG Beats All Four Pixel Formats",
        paragraphs: [
          "Simple monochrome icons, crisp badges, and geometric company logos do not belong inside a fixed pixel grid. Tracing high-contrast flat marks into SVG paths keeps file sizes tiny and renders sharp edges equally well at 24 pixels in a browser tab or across a six-foot trade banner."
        ],
        image: {
          src: "/images/blog/format-comparison-guide.jpg",
          alt: "Overview chart comparing JPEG, PNG, WebP, and AVIF strengths across web delivery and transparency",
          caption: "Use JPG for universal portals, PNG for alpha graphics, WebP as the balanced web default, and AVIF when every kilobyte counts."
        }
      }
    ],
    relatedToolSlugs: ["image-converter", "webp-to-jpg", "avif-to-jpg", "vectorize-image"]
  },
  {
    slug: "how-to-compress-image-under-50kb-100kb-without-blur",
    title: "Kilobyte vs. Kibibyte: Why a 49.6 KB Photo Can Still Fail a '50 KB Max' Form",
    seoTitle: "Compress Photos Under 50KB & 100KB Without Blur (KB vs KiB Trap) | imgtool.in",
    seoDescription: "Why Windows shows 49.6 KB when servers reject files above 50,000 bytes, plus practical framing tips to keep portraits sharp below tight caps.",
    category: "Optimization",
    publishedAt: "2026-05-26",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/compress-zoom-measured.jpg",
    coverAlt: "Close-up masonry crop showing clean detail at higher quality versus visible JPEG blocks under heavy compression",
    summary: "Seeing '49.6 KB' inside Windows Explorer only to get rejected with 'File must be under 50 KB' is not a bug on your end. It comes down to 1,000 bytes versus 1,024 bytes.",
    keyTakeaways: [
      "Windows counts 1 KB as 1,024 bytes (really KiB), while many web upload scripts enforce 50,000 decimal bytes.",
      "Aim slightly below every hard limit: 46 KB for a 50 KB cap, 94 KB for 100 KB, and 17.5 KB for 20 KB.",
      "Plain walls and tighter head crops free up roughly a third of the file budget for sharp facial features."
    ],
    sections: [
      {
        heading: "The 50,000 vs. 51,200 Byte Counting Gap",
        paragraphs: [
          "Windows File Explorer labels a 50,800-byte photo as 49.6 KB because it divides by 1,024 (kibibytes). Meanwhile, plenty of portal scripts written in Java, PHP, or JavaScript check whether file size stays below 50 × 1,000 = 50,000 bytes.",
          "That quiet 1,200-byte difference trips up thousands of applicants every recruitment season. Always leave a 5% breathing cushion below any stated ceiling instead of aiming right at 49.9 KB."
        ]
      },
      {
        heading: "Three Quick Fixes Before Pushing Quality Down",
        paragraphs: [
          "Compression math hates clutter. Patterned curtains, brick walls, and oversized shoulders soak up bytes that should be spent keeping eyes and hair crisp."
        ],
        bullets: [
          "Crop closer to head and shoulders first (head roughly 65–75% of height on ID frames).",
          "Stand against a smooth light wall instead of textured wallpaper or foliage.",
          "Step pixel width down toward the display requirement before dropping JPEG quality under 72%. A crisp 413 × 531 portrait at 18–32 KB beats a blocky 3000 × 4000 file at quality 12 every time."
        ]
      },
      {
        heading: "Watch Out for Hidden Minimum Floors Too",
        paragraphs: [
          "In our own passport portrait benchmark, cropping to 413 × 531 px and saving at MozJPEG quality 85 produced an 18 KB file — crystal clear, yet slightly below portals requiring a 20 KB minimum. Check both ends of the rule (for example, 20 KB to 50 KB) and nudge quality up slightly when your photo lands too light."
        ],
        callout: {
          title: "Safe Target Cheatsheet",
          body: "20 KB cap → target 17.5 KB. 50 KB cap → target 46 KB. 100 KB cap → target 94 KB. If a form requires 20–50 KB, target 32–44 KB."
        }
      }
    ],
    relatedToolSlugs: ["compress-image-to-50kb", "compress-image-to-100kb", "crop-image", "bg-remover"]
  },
  {
    slug: "blur-vs-pixelate-vs-black-box-redaction-security",
    title: "Blur vs. Pixelate vs. Solid Blackout: Which Redaction Can Actually Be Reversed?",
    seoTitle: "Blur vs Pixelate vs Solid Black Box — Redaction Security Guide | imgtool.in",
    seoDescription: "A real three-panel test on a mock vehicle plate explaining why mild Gaussian blur and tiny mosaic grids leak guessable text, while solid blackout destroys pixels permanently.",
    category: "Privacy & Security",
    publishedAt: "2026-06-09",
    updatedAt: "2026-12-20",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Developer, imgtool.in",
    coverImage: "/images/showcase/redaction-demo.jpg",
    coverAlt: "Three-panel real crop comparison showing Gaussian blur, mosaic pixelate, and solid blackout box on a silver car mock license plate",
    summary: "Lightly blurring an ID digit, OTP, or license plate feels safe until you compare how much readable contrast stays behind. Solid flat blackout remains the only irreversible option.",
    keyTakeaways: [
      "Gaussian blur and fine pixelation preserve predictable tonal averages that match fixed-width fonts like ID digits and plates.",
      "Solid flat black rectangles (#000000 at 100% opacity) overwrite the underlying RGB pixels completely.",
      "Always pair redaction with EXIF stripping so no unedited thumbnail stays hidden inside the JPEG header."
    ],
    sections: [
      {
        heading: "Why 'De-Blurring' Works on Numbers and Short Text",
        paragraphs: [
          "You do not need magic software to read lightly censored numbers. Both Gaussian blur and small-block mosaic filters are predictable math applied to a grid. On standard uniform fonts — Aadhaar numbers, card digits, license plates, or printed emails — each blurred character leaves a subtly distinct brightness signature.",
          "Look closely at panel 1 of the test photo above. Even with Gaussian blur applied across our mock plate, the spacing and dark/light rhythm of the characters remain faintly visible. Attackers exploit that exact predictability by blurring candidate strings with matching settings and comparing pixel blocks until the closest match wins."
        ]
      },
      {
        heading: "Which Method Fits Which Real-World Photo",
        paragraphs: [
          "Match your censoring style to the real risk instead of reaching for mild blur by habit:"
        ],
        table: {
          headers: ["Method", "Can It Leak Data?", "Where It Makes Sense"],
          rows: [
            ["Gaussian Blur", "Yes on sharp digits, short text & logos", "Soft background privacy or casual social snapshots"],
            ["Mosaic Pixelation", "Risky with small blocks on known fonts", "Crowd faces or distant backgrounds at coarse block size"],
            ["Solid Flat Blackout (100% opaque)", "No — original RGB data overwritten", "Aadhaar/PAN numbers, OTPs, phone numbers, bank balances, addresses"]
          ]
        }
      },
      {
        heading: "Two Common Redaction Mistakes Beyond the Brush",
        paragraphs: [
          "First: translucent markers. Phone markup highlighters default below 100% opacity, meaning anyone bumping exposure and contrast in a basic viewer can read faint dark text straight through the 'black' swipe. Always use a true opaque flat rectangle.",
          "Second: leftover EXIF thumbnails. Some desktop photo editors crop or paint over the main frame while leaving the original unredacted mini-preview embedded inside the JPEG APP1 block. Re-exporting from a flattened HTML5 Canvas drops all APP1 metadata automatically."
        ],
        image: {
          src: "/images/blog/redaction-security-comparison.jpg",
          alt: "Technical comparison chart showing Gaussian blur, mosaic pixelate, and irreversible solid blackout masking guidelines",
          caption: "When publishing anything containing personal identifiers, confirm the redaction is 100% opaque and re-check the exported image before sending."
        }
      }
    ],
    relatedToolSlugs: ["blur-face", "protect-image", "image-metadata-viewer", "aadhaar-card-print-setting-a4"]
  }
];
