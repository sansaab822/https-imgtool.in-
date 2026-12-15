import type { BlogArticle } from "./blog-types";

export const BLOG_POSTS_PART_2: BlogArticle[] = [
  {
    slug: "ssc-upsc-ibps-pan-card-photo-rules-complete-checklist",
    title: "SSC, UPSC, IBPS & PAN Card Photo Rules (2026): Complete Dimensions, DPI & Background Checklist",
    seoTitle: "SSC, UPSC, IBPS & PAN Card Photo & Signature Checklist (2026) | imgtool.in",
    seoDescription: "Updated 2026 checklist covering pixel size, DPI headers, KB brackets, and signature formatting for Protean NSDL, UTIITSL PAN, SSC, UPSC, and IBPS applications.",
    category: "Exam & ID Guides",
    publishedAt: "2026-08-14",
    updatedAt: "2026-12-11",
    readingMinutes: 8,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Save time before portal deadlines with one quick verified checklist covering PAN cards (NSDL & UTIITSL), SSC, UPSC, IBPS, and NEET—including hidden DPI header traps.",
    keyTakeaways: [
      "UTIITSL PAN specifically validates embedded binary 300 DPI (213×213 px photo under 30 KB) and 600 DPI (signature under 60 KB) JPEG headers.",
      "IBPS & SBI enforce tight 200×230 px photo dimensions inside 20–50 KB and 140×60 px signatures inside 10–20 KB.",
      "Always verify the current exam notification PDF for cycle-specific webcam capture vs. JPG upload changes."
    ],
    sections: [
      {
        heading: "Side-by-Side Portal Comparison Table",
        paragraphs: [
          "Keep this verified reference handy whenever scanning photos and signatures at home:"
        ],
        table: {
          headers: ["Application Portal", "Photo Pixels / Size", "DPI Header", "KB Range", "Signature Spec"],
          rows: [
            ["UTIITSL PAN", "213 × 213 px", "300 DPI", "< 30 KB", "600 DPI | 4.5×2 cm | < 60 KB"],
            ["Protean (NSDL) PAN", "3.5 × 2.5 cm (~197×276)", "200 DPI", "< 50 KB", "200 DPI | 2×4.5 cm | < 50 KB"],
            ["IBPS / SBI PO & Clerk", "200 × 230 px", "Any", "20 – 50 KB", "140 × 60 px | 10 – 20 KB"],
            ["SSC CGL / CHSL / GD", "3.5 × 4.5 cm", "Any", "20 – 50 KB", "4×2 cm | 10 – 20 KB"],
            ["UPSC Civil Services", "350×350 to 1000×1000 px", "Any", "20 – 300 KB", "350–1000 px | 20 – 300 KB"],
            ["NTA NEET / JEE Main", "Passport + 4×6 Postcard", "Any", "10 – 200 KB", "Black ink white paper | 4–30 KB"]
          ]
        }
      },
      {
        heading: "Common Causes of Application Rejection After Upload",
        paragraphs: [
          "Even after a portal accepts an upload technically, automated screening or manual verifiers reject photos showing glare across eyeglasses, cap/hood silhouettes, heavy selfie shadows behind ears, or faint grey pencil signatures. Shooting outdoors in shade against a light painted wall produces effortless clarity."
        ]
      },
      {
        heading: "Step-by-Step Verification Before Final Form Submission",
        paragraphs: [
          "Before clicking final lock on any recruitment application, inspect your prepared files locally against these four checks:"
        ],
        bullets: [
          "Verify Real JPEG Magic Header: Never manually rename a PNG or WebP extension to `.jpg`—always convert cleanly so portals inspecting file bytes accept it.",
          "Verify Both Minimum & Maximum KB Bounds: Banking exams (IBPS/SBI) reject files below 20 KB just as strictly as files above 50 KB.",
          "Verify Binary 300/600 DPI for PAN Cards: Use our PAN Card Photo tool or Image DPI Converter so Windows Details shows exact 300 DPI or 600 DPI tags.",
          "Confirm Latest Cycle Rules: Always double-check whether your exam cycle introduced live webcam capture alongside file uploads."
        ]
      }
    ],
    relatedToolSlugs: ["pan-card-photo", "government-photo-resizer", "ssc-photo-date-adder", "image-dpi-converter"]
  },
  {
    slug: "heic-vs-jpg-iphone-photos-compatibility-guide",
    title: "HEIC vs. JPG on iPhone: Why Apple Uses HEIC and How to Convert Without Losing Quality",
    seoTitle: "HEIC vs. JPG on iPhone — Compatibility & Safe Conversion Guide | imgtool.in",
    seoDescription: "Understand how Apple HEIC saves 50% iCloud space over JPG, why Windows and web forms reject .heic uploads, and how to convert locally in your browser.",
    category: "Formats & Web",
    publishedAt: "2026-08-28",
    updatedAt: "2026-12-01",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "iPhone photos save half your storage using HEIC—yet break instantly on government portals and Windows apps. Learn how HEIC compares to JPG and how to convert batches privately.",
    keyTakeaways: [
      "HEIC wraps HEVC video-grade compression into photos, routinely saving 40%–55% storage over JPG at higher 10-bit color depth.",
      "Windows PCs without HEVC codecs and virtually all Indian/global upload forms still reject `.heic` extensions.",
      "Converting locally inside browser memory avoids sending personal iCloud camera rolls to remote servers."
    ],
    sections: [
      {
        heading: "Why HEIC Beats JPG on Device Storage—Yet Fails Elsewhere",
        paragraphs: [
          "Introduced by Apple in iOS 11, HEIC stores 16-bit/10-bit color depth, depth maps, and burst frames efficiently inside roughly half the megabytes of an 8-bit JPEG. On an iPhone, it is strictly superior.",
          "Outside Apple's ecosystem, patent licensing for HEVC kept Windows, Firefox, Chrome, and web upload validators from supporting `.heic` natively out of the box—turning effortless iPhone shots into frustrating unsupported-file errors."
        ],
        table: {
          headers: ["Factor", "Apple HEIC (.heic)", "Standard JPG (.jpg)"],
          rows: [
            ["Storage Weight (12MP)", "~1.5 MB", "~3.1 MB"],
            ["Color Depth", "10-bit HDR capable", "8-bit sRGB"],
            ["Portal & Windows Acceptance", "Low / Codec required", "100% Universal"]
          ]
        }
      },
      {
        heading: "Setting iPhone Camera to Auto-Export vs. Local Conversion",
        paragraphs: [
          "If you permanently prefer JPGs across AirDrop and USB transfers, open Settings → Camera → Formats → 'Most Compatible'. Otherwise keep HEIC enabled to preserve iCloud space and convert only needed files privately using our HEIC to JPG tool."
        ]
      },
      {
        heading: "Troubleshooting HEIC Uploads Across Windows, Android & Portals",
        paragraphs: [
          "AirDrop to macOS or iCloud Web often translates HEIC automatically, whereas copying files directly over USB lightning/USB-C cables onto Windows 10/11 laptops leaves raw `.heic` containers behind. Keep these practical habits handy:"
        ],
        bullets: [
          "For Exam & Job Forms: Convert HEIC to JPG at 92% quality first, then resize/compress strictly under 50 KB or 100 KB.",
          "For Graphic Design & Background Removal: Convert HEIC directly to lossless PNG so double JPEG compression never softens hair or product edges.",
          "Check GPS Privacy Before Sharing: Raw iPhone HEIC captures embed GPS street coordinates; browser Canvas export strips GPS tags cleanly."
        ]
      }
    ],
    relatedToolSlugs: ["heic-to-jpg", "heic-to-png", "image-converter", "image-metadata-viewer"]
  },
  {
    slug: "passport-photo-sizes-by-country-india-us-uk-schengen",
    title: "Passport & Visa Photo Sizes by Country: India, USA, UK & Schengen Print Layout Guide",
    seoTitle: "Passport & Visa Photo Sizes by Country + Print Sheet Math | imgtool.in",
    seoDescription: "Exact millimeter, inch, and 300 DPI pixel specifications for India, US, UK, Schengen, and Japan passport/visa photos—plus how to print 8 copies on one 4×6 sheet.",
    category: "Exam & ID Guides",
    publishedAt: "2026-09-10",
    updatedAt: "2026-12-07",
    readingMinutes: 7,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Planning an international trip or passport renewal? Match exact head-height proportions, background tones, and 300 DPI 4×6 print sheets across India, US, UK, and Schengen standards.",
    keyTakeaways: [
      "India and Schengen visas use 35×45 mm (`413×531 px` at 300 DPI), whereas US passports and DS-160 use square 2×2 inch (`600×600 px`).",
      "Always remove eyeglasses—nearly all global passport agencies now reject eyewear frames and lens reflections.",
      "Packing 8 copies onto a standard 4×6 inch (`1800×1200 px`) photo print costs a fraction of studio fees."
    ],
    sections: [
      {
        heading: "Global Passport & Visa Size Reference",
        paragraphs: [
          "Mixing up 35×45 mm vertical framing with 2×2 inch square framing is the fastest way to get turned away at VFS or Passport Seva counters:"
        ],
        table: {
          headers: ["Country / Region", "Physical Size", "300 DPI Pixels", "Head Height Target"],
          rows: [
            ["India (Passport / OCI)", "35 × 45 mm (or 2×2 in Visa)", "413 × 531 px / 600 × 600 px", "70%–80% of frame"],
            ["United States (Passport / DS-160)", "2 × 2 inches (51 × 51 mm)", "600 × 600 px", "50%–69% (1 to 1⅜ in)"],
            ["United Kingdom", "35 × 45 mm", "413 × 531 px", "29 – 34 mm crown to chin"],
            ["Schengen Visa (Europe)", "35 × 45 mm", "413 × 531 px", "70%–80% of frame"],
            ["Japan Visa", "45 × 45 mm", "531 × 531 px", "32 – 36 mm"]
          ]
        }
      },
      {
        heading: "Printing Clean Lab-Accurate Sheets Without Resizing Distortion",
        paragraphs: [
          "When printing a 4×6 sheet (`1800 × 1200 px` at 300 DPI) at a local print kiosk or home photo printer, verify borderless 100% scale so the 35×45 mm frames don't shrink to 33×42 mm."
        ]
      },
      {
        heading: "Studio Lighting & Pose Rules That Prevent Counter Rejections",
        paragraphs: [
          "Getting dimensions right is half the equation—embassies and Passport Seva officers also inspect pose, lighting, and expression carefully:"
        ],
        bullets: [
          "Even Window Lighting: Face a bright window during daytime with a plain white or light cream wall 1–2 feet behind you so harsh shadows don't fall behind your ears.",
          "No Eyeglasses or Headphones: Almost every modern biometric passport standard forbids spectacles, tinted lenses, hats, and earpieces.",
          "Neutral Expression & Centered Eyes: Keep mouth closed, shoulders square to camera, and leave clean headroom above hair using our Passport Photo Maker's zoom and offset sliders."
        ]
      }
    ],
    relatedToolSlugs: ["passport-size-photo", "crop-image", "image-dpi-converter", "bg-remover"]
  },
  {
    slug: "how-client-side-browser-processing-protects-your-documents",
    title: "How Browser-Side Processing Protects Your Documents (Zero Cloud Upload Architecture)",
    seoTitle: "How Client-Side Browser Tools Protect Sensitive Documents | imgtool.in",
    seoDescription: "Understand the security difference between server-side upload tools and local HTML5 Canvas, WebAssembly, and pdf-lib browser processing on imgtool.in.",
    category: "Privacy & Security",
    publishedAt: "2026-09-25",
    updatedAt: "2026-12-12",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Why trust random remote servers with your Aadhaar card, bank statements, or signed contracts? Here is how modern web APIs run complete image and PDF processing strictly inside your device.",
    keyTakeaways: [
      "Cloud utility sites transmit your raw IDs and PDFs over HTTPS onto remote disks—even 'auto-delete after 1 hour' policies mean temporary third-party exposure.",
      "Client-side tools execute decoding, Canvas pixel transformation, and PDF assembly purely inside your browser tab's RAM using FileReader, Blob URLs, WebAssembly, and pdf-lib.",
      "You can verify zero uploads yourself inside Chrome DevTools → Network tab (zero image/PDF payloads leave your machine)."
    ],
    sections: [
      {
        heading: "Cloud Upload Tools vs. Local RAM Processing",
        paragraphs: [
          "When you drop an Aadhaar scan, passport photo, or confidential salary PDF into a traditional online converter, the browser wraps your file in `multipart/form-data` and uploads it across the internet to an external data center, where background queues inspect, store, process, and serve back a temporary link.",
          "By contrast, imgtool.in treats your browser itself as the entire compute engine. Once our lightweight UI JavaScript loads, dropping a file reads local bytes directly from your SSD/phone storage into volatile tab memory via `URL.createObjectURL` and `file.arrayBuffer()`. Nothing crosses the network."
        ],
        table: {
          headers: ["Security Dimension", "Traditional Cloud Upload Site", "imgtool.in Client-Side Studio"],
          rows: [
            ["Raw File Network Transmission", "Uploaded over internet to server", "0 bytes sent over network"],
            ["Temporary Server Disk Storage", "Stored minutes to 24 hours", "Never written to any remote disk"],
            ["Works Offline After Page Load", "No (server required)", "Yes (disconnect Wi-Fi & test!)"],
            ["Verifiable by User", "Trust marketing text only", "Inspect Network Tab live anytime"]
          ]
        }
      },
      {
        heading: "How to Verify Any Tool's Privacy Claim in 10 Seconds",
        paragraphs: [
          "Open your browser's Developer Tools (`F12`), switch to the Network tab, and run a compression or PDF merge. On genuine client-side tools like imgtool.in, zero `POST` requests carrying image or PDF bytes ever fire."
        ]
      },
      {
        heading: "Which Documents Should Never Touch Cloud Upload Converters",
        paragraphs: [
          "While resizing a public blog thumbnail on a remote server poses minimal risk, everyday household paperwork contains sensitive PII and financial keys that belong strictly on local compute:"
        ],
        bullets: [
          "Government Identity & KYC Files: Aadhaar cards, PAN cards, passports, driver's licences, and voter IDs.",
          "Financial & Banking Records: Unlocked salary slips, ITR filings, CIBIL reports, bank statements, and canceled cheque images.",
          "Medical, Legal & Signature Assets: Hospital diagnostic reports, signed employment agreements, and clean digital signature PNGs."
        ]
      }
    ],
    relatedToolSlugs: ["aadhaar-card-print-setting-a4", "blur-face", "merge-pdf", "image-metadata-viewer"]
  },
  {
    slug: "social-media-image-sizes-guide-2026",
    title: "Social Media Image Sizes & Safe Aspect Ratios (2026): Instagram, YouTube, LinkedIn & WhatsApp",
    seoTitle: "Social Media Image Sizes & Aspect Ratio Guide (2026) | imgtool.in",
    seoDescription: "Exact pixel dimensions and cropping rules for Instagram 4:5 portraits, Stories, YouTube 1280×720 thumbnails, LinkedIn banners, and OpenGraph cards in 2026.",
    category: "Formats & Web",
    publishedAt: "2026-10-08",
    updatedAt: "2026-12-10",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Stop social platforms from chopping headlines off your graphics or compressing blurry thumbnails. Match exact aspect ratios cleanly before posting.",
    keyTakeaways: [
      "Instagram 4:5 vertical posts (`1080 × 1350 px`) capture maximum mobile screen height without platform auto-cropping.",
      "YouTube thumbnails require `1280 × 720 px` (`16:9`) under 2 MB with readable bold text kept clear of the bottom-right timestamp corner.",
      "Export crisp circle avatars (`600 × 600 px`) so logos don't slice off corners inside round profile masks."
    ],
    sections: [
      {
        heading: "2026 Social Platform Pixel Cheatsheet",
        paragraphs: [
          "Pre-sizing graphics accurately prevents platform upload engines from awkwardly downscaling or hard-cropping your focal subject:"
        ],
        table: {
          headers: ["Platform & Placement", "Recommended Pixels", "Aspect Ratio", "Quick Tip"],
          rows: [
            ["Instagram Vertical Feed", "1080 × 1350 px", "4:5", "Maximizes mobile scroll visibility"],
            ["Instagram / Reels Cover", "1080 × 1920 px", "9:16", "Keep key titles inside center 1080×1350 zone"],
            ["YouTube Video Thumbnail", "1280 × 720 px", "16:9", "Keep text clear of bottom-right duration pill"],
            ["LinkedIn Personal Banner", "1584 × 396 px", "4:1", "Keep left corner free for avatar overlap"],
            ["WhatsApp / Blog OG Preview", "1200 × 630 px", "1.91:1", "Keep under 300 KB JPG/PNG for fast link cards"]
          ]
        }
      },
      {
        heading: "Safe Zones & Compression Rules Across Social Feeds",
        paragraphs: [
          "Matching container pixel dimensions is only step one—social networks also overlay UI chrome (profile avatars, heart buttons, video duration badges, and caption bars) and aggressively re-compress oversized uploads.",
          "For Instagram Reels covers (`1080 × 1920 px`), remember your profile grid shows a centered `1:1` or `4:5` crop of the same cover. Keep headlines and faces centered vertically inside the middle 1080×1350 zone so nothing slices off on your profile page."
        ],
        bullets: [
          "Avoid Uploading 12 MB PNGs: Most social apps re-encode giant PNG files harshly into muddy JPEGs; upload crisp 1080px–1920px JPGs at 88%–92% quality or clean PNGs under 1.5 MB.",
          "Prepare Circular Profile Logos: Test brand logos inside our Circle & Rounded Crop studio so corners never clip awkwardly inside circular avatars.",
          "Split Multi-Tile Panoramas Cleanly: Use Combine & Split Images in `1×3` or `3×3` grid mode to create seamless swipeable Instagram carousels."
        ]
      }
    ],
    relatedToolSlugs: ["image-resizer", "crop-image", "circle-crop-image", "combine-images"]
  },
  {
    slug: "how-to-make-signature-transparent-digital-documents",
    title: "How to Turn a Handwritten Paper Signature Into a Crisp Transparent PNG for Documents",
    seoTitle: "Make Signature Transparent PNG Online — Clean Ink Guide | imgtool.in",
    seoDescription: "Step-by-step guide to photographing a paper signature cleanly, removing gray paper shadows, and saving a transparent PNG or <20KB exam JPEG.",
    category: "Exam & ID Guides",
    publishedAt: "2026-10-21",
    updatedAt: "2026-12-08",
    readingMinutes: 5,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Drop messy white camera rectangles from digital contracts forever. Learn lighting and thresholding tricks to turn phone snapshots of pen signatures into vector-clean transparent PNGs.",
    keyTakeaways: [
      "Use black or dark blue gel pen on bright unruled white printer paper in indirect window daylight.",
      "Luminance cutoff thresholding erases off-white paper noise while smoothing ink edges cleanly into alpha transparency.",
      "Save Transparent PNG for Word/PDF contracts, or crisp White-BG JPEG (<20 KB) for government exam uploads."
    ],
    sections: [
      {
        heading: "Lighting Setup: 80% of Clean Signature Quality Starts Here",
        paragraphs: [
          "Taking a signature snap under a ceiling fan bulb creates a dark hand-and-phone shadow across half the paper. Place blank white printer paper near a bright window (without harsh direct sunbeams), sign boldly with black ink, and frame tight directly overhead."
        ]
      },
      {
        heading: "Transparent PNG vs. White-Background Exam JPG",
        paragraphs: [
          "Contract editors (Adobe Acrobat, Word, Google Docs) need a true transparent PNG so signature flourishes sit naturally over dotted lines without covering text underneath. Government portals (SSC, IBPS, PAN) prohibit PNGs and require flat solid-white JPEGs under 20–50 KB—our Signature Cleaner exports both cleanly in one click."
        ]
      },
      {
        heading: "Dialing Threshold & Auto-Trim Without Breaking Thin Loops",
        paragraphs: [
          "If your signature has light fountain pen ink or fine upstrokes, sliding the Paper Cutoff too low can punch breaks into loops. Start around `185` and nudge upward slowly until grey paper grain vanishes cleanly while curves stay unbroken:",
          "Finally, enable Auto-Trim Margins so giant empty margins around the paper strip automatically down to crisp 16px breathing room—preventing tiny signatures inside Word documents or oversized 140×60 exam frames."
        ],
        bullets: [
          "Classic Blue Ballpoint vs. Pure Black Ink: Switch Ink Mode to 'Pure Black Ink' for strict government uploads (SSC/UPSC/PAN often specify black ink on white paper).",
          "Insert Into Word / Docs: Drop the exported transparent PNG inline or set 'In Front of Text' so dotted signature lines remain visible directly underneath your strokes."
        ]
      }
    ],
    relatedToolSlugs: ["signature-to-transparent-png", "pan-card-photo", "government-photo-resizer", "bg-remover"]
  },
  {
    slug: "reduce-pdf-file-size-without-losing-readability",
    title: "How to Reduce Oversized Scanned PDFs Under 500KB or 2MB Without Ruining Text",
    seoTitle: "Compress Scanned PDFs Under 500KB or 2MB Readably | imgtool.in",
    seoDescription: "Why smartphone PDF scanners create bloated 20 MB files and how dropping oversized scan resolution cleanly down to 135 DPI shrinks PDFs by 85% while keeping text sharp.",
    category: "PDF Workflows",
    publishedAt: "2026-11-04",
    updatedAt: "2026-12-09",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "University portals and visa sites reject 15 MB mobile scanner PDFs fast. Learn how DPI resolution vs. JPEG compression shrinks multi-page PDFs readably without leaving documents blurry.",
    keyTakeaways: [
      "Raw mobile phone scanner PDFs routinely embed full 4000px camera bitmaps per page, hitting 3–5 MB per single sheet.",
      "Scaling A4 scans down to 120–150 DPI (~1000–1250 px wide) keeps 10pt printed fonts crisp while trimming per-page size below 120 KB.",
      "Splitting unnecessary annexure pages out before compressing cuts total file weight effortlessly."
    ],
    sections: [
      {
        heading: "Where PDF File Bloat Actually Hides",
        paragraphs: [
          "A 5-page pure text Word-exported PDF weighs under 80 KB. Yet scanning 5 printed pages on a phone camera easily produces 18 MB because each page holds a 12-megapixel raw photograph! By downsampling embedded page bitmaps to calibrated ~135 DPI and applying moderate JPEG quality, 90% of wasted sensor noise vanishes without sacrificing signature or roll-number readability."
        ],
        table: {
          headers: ["Target Upload Limit", "Recommended Strategy", "Expected Clarity"],
          rows: [
            ["Under 2 MB (5–10 pages)", "Balanced Compress (135 DPI, 68% quality)", "Crisp office readability"],
            ["Under 500 KB (2–4 pages)", "Split unneeded pages + Maximum Shrink (96–115 DPI)", "Readable printed forms & IDs"],
            ["Single Certificate (<200 KB)", "Crop desk margins first + 120 DPI Compress", "Sharp stamps & signatures"]
          ]
        }
      },
      {
        heading: "Three Extra Tricks When a 500KB Limit Still Feels Tight",
        paragraphs: [
          "If an academic or visa portal refuses a multi-page transcript for sitting at 580 KB, don't immediately degrade DPI into unreadable fuzz. Apply these structural trims first:"
        ],
        bullets: [
          "Drop Unused Pages in Split PDF: Remove instruction sheets, blank backsides, or duplicate cover letters before running compression.",
          "Trim Huge Desk Borders via PDF Crop: Camera scanner frames capturing wooden tables around A4 paper waste 20%–30% of pixel encoding budget.",
          "Convert Photos Before Merging: If assembling JPG scans from scratch, compress individual scans to ~90–120 KB via Image Compressor first, then bundle cleanly with JPG to PDF."
        ]
      }
    ],
    relatedToolSlugs: ["compress-pdf", "split-pdf", "pdf-crop", "jpg-to-pdf"]
  },
  {
    slug: "favicon-and-app-icon-checklist-for-modern-websites",
    title: "Complete Favicon & Web App Icon Checklist for Modern Websites (2026 Standards)",
    seoTitle: "Modern Favicon & PWA App Icon Checklist (ICO, Apple Touch, Manifest) | imgtool.in",
    seoDescription: "Everything needed for crisp Google Search icons, Chrome tabs, iOS bookmarks, and Android PWA launchers—without bloated legacy icon clutter.",
    category: "Formats & Web",
    publishedAt: "2026-11-19",
    updatedAt: "2026-12-11",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "You no longer need 28 redundant HTML icon tags from 2014. Follow this clean, minimal 2026 icon stack covering Google Search, SVG scaling, multi-res `.ico`, iOS Touch, and PWA manifests.",
    keyTakeaways: [
      "A clean modern stack only needs 4 assets: `favicon.ico` (16/32/48), `favicon.svg` (crisp vector), `apple-touch-icon.png` (180×180), plus 192 & 512 PWA manifest icons.",
      "Google Search requires favicons to be multiples of 48×48 px (or SVG) and reachable by Googlebot at root without `robots.txt` blocks.",
      "Keep logos bold and high-contrast—fine lines vanish completely at 16×16 px inside browser tab strips."
    ],
    sections: [
      {
        heading: "The Lean Modern Favicon Stack",
        paragraphs: [
          "Instead of cluttering `<head>` with dozens of outdated Windows 8 Metro tile metas, shipping four crisp standards-compliant assets handles every browser, iOS bookmark, Android launcher, and search snippet:"
        ],
        table: {
          headers: ["Asset", "Dimensions", "Purpose"],
          rows: [
            ["/favicon.ico", "16×16 + 32×32 + 48×48", "Universal legacy + Google Search fallback"],
            ["/favicon.svg", "Vector Scalable", "Sharp HiDPI modern desktop tabs (supports dark CSS)"],
            ["/apple-touch-icon.png", "180 × 180 px", "iOS Safari Home Screen & pinned bookmarks"],
            ["/icon-192.png & /icon-512.png", "192 / 512 px", "Android Chrome PWA install & splash screen"]
          ]
        }
      },
      {
        heading: "Google Search Favicon Guidelines & Common Display Mistakes",
        paragraphs: [
          "Many site owners notice their brand icon missing next to Google Search results for weeks due to simple technical oversights. Ensure your icon meets every search crawler check:"
        ],
        bullets: [
          "Minimum 48×48 Multiples: Google ignores tiny 16×16-only favicons for search snippets; pack 16, 32, and 48 inside `favicon.ico` or serve clean SVG/PNG at 48px+.",
          "Never Block in robots.txt: Keep `/favicon.ico`, `/favicon.svg`, and icon PNG paths crawlable by Googlebot-Image.",
          "Test Dark Browser Toolbars: If your logo uses pure dark navy or black strokes, add subtle 8% inner padding and a rounded bright backdrop pill inside our Favicon Generator so it never disappears on Chrome's dark tab strip."
        ]
      }
    ],
    relatedToolSlugs: ["favicon-generator", "circle-crop-image", "image-color-picker", "qr-code-generator"]
  },
  {
    slug: "aadhaar-pan-document-printing-a4-layout-guide",
    title: "How to Format Aadhaar, Voter ID & Front-Back ID Cards at Exact Wallet Size on A4",
    seoTitle: "Aadhaar & ID Card Front-Back A4 Print Guide (Exact CR80 Size) | imgtool.in",
    seoDescription: "Step-by-step privacy-first guide to unlocking personal e-Aadhaar PDFs locally, aligning front and back at exact 85.6×54mm CR80 dimensions on A4, and printing cleanly.",
    category: "Exam & ID Guides",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-14",
    readingMinutes: 6,
    author: "Sandeep Singh",
    authorRole: "Founder & Web Engineer, imgtool.in",
    summary: "Stop printing giant distorted ID scans that waste paper and won't fit wallets. Align front and back ID sides accurately at ISO CR80 proportions on a 300 DPI A4 sheet completely offline.",
    keyTakeaways: [
      "Standard wallet cards follow ISO CR80 dimensions (`85.60 × 53.98 mm`, or `1011 × 638 px` at 300 DPI).",
      "Printing via a saved A4 PDF at '100% Actual Size' prevents Windows/printer drivers from auto-shrinking card dimensions.",
      "Always unlock e-Aadhaar PDFs and mask sensitive digits locally in your browser rather than cyber-cafe or cloud upload sites."
    ],
    sections: [
      {
        heading: "Safe Offline Workflow From Encrypted e-Aadhaar PDF to Neat A4 Cutout",
        paragraphs: [
          "Downloading an official e-Aadhaar gives you a password-protected PDF spanning a large instruction page. Processing it through untrusted public PDF sites risks exposing your Aadhaar number and QR code. Instead, chain four local tools right inside your own browser session:"
        ],
        bullets: [
          "Step 1 — PDF Password Remover: Unlock your own e-Aadhaar locally using your 8-character PIN.",
          "Step 2 — PDF to JPG (3× Scale): Render the card page at razor-sharp 3× print clarity.",
          "Step 3 — Crop Image (or Optional Blur/Redact): Trim Front and Back halves neatly—and optionally mask the first 8 digits when printing masked photocopies.",
          "Step 4 — Aadhaar A4 Print Layout: Drop Front and Back sides onto exact 85.6×54 mm CR80 frames and print A4 at 100% scale."
        ]
      },
      {
        heading: "Printer Scale Tips & Masked Copy Safety",
        paragraphs: [
          "Two practical print details make the difference between a crisp wallet cutout and wasted glossy paper:"
        ],
        bullets: [
          "Disable 'Fit to Printable Area': Windows and Chrome print dialogs default to shrinking A4 pages by 3%–5% to match printer hardware margins. Always select 'Actual Size / Scale: 100%' when printing our exported A4 PDF.",
          "Use Side-by-Side Mode for Folding: Placing Front and Back horizontally side-by-side with dashed cut borders lets you fold down the center cleanly inside a standard lamination pouch.",
          "Keep Masked Copies Safely Redacted: If you need a masked photocopy for hotels or SIM verification, apply Solid Blackout in Blur & Redact across the first 8 Aadhaar digits before laying out the A4 print."
        ]
      }
    ],
    relatedToolSlugs: ["aadhaar-card-print-setting-a4", "pdf-password-remover", "pdf-to-jpg", "blur-face"]
  },
];
