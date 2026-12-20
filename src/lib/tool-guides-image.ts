import type { ToolGuideContent } from "./tool-guides-types";

export const IMAGE_TOOL_GUIDES: Record<string, ToolGuideContent> = {
  "image-compressor": {
    slug: "image-compressor",
    introParagraphs: [
      "Unoptimized smartphone photos and screenshots are the single largest contributor to slow page loads, bounced mobile sessions, and failed form uploads. A modern 12-megapixel phone shot routinely sits between 3.5 MB and 8 MB, yet most web pages and government portals expect images under 100 KB or even 50 KB.",
      "The imgtool.in Image Compressor shrinks JPG, PNG, and WebP files entirely inside your device memory. Instead of uploading private receipts, portraits, or product photography to a remote server queue, your browser decodes the image onto an offscreen HTML5 Canvas, strips redundant EXIF metadata, and re-encodes at the exact visual balance you choose.",
      "You can switch seamlessly between visual quality presets (Light, Balanced, Maximum Savings) and an Exact Target KB mode that automatically locates the highest quality level guaranteed to fit below your required kilobyte ceiling."
    ],
    engineeringHeading: "How Browser-Side Compression Balances Quality and File Weight",
    engineeringBody: [
      "In Quality Mode, imgtool.in drives the browser's native JPEG or WebP encoder with fine-grained quantization control while previewing byte deltas in real time. Because canvas re-encoding omits camera maker-notes, thumbnail blobs, and GPS EXIF headers by default, even a high-quality 90% export often drops 20% to 40% in weight immediately.",
      "In Exact Target KB Mode, a binary-search optimizer tests up to eight encoding passes per file to land tightly beneath your KB cap. If a massive 4000×3000 photograph cannot physically fit inside a 30 KB or 50 KB budget at full resolution without harsh blocking artifacts, the engine progressively scales dimensions down before re-running the quality search so faces and text stay clean and readable."
    ],
    steps: [
      { title: "Drop one or more photos", detail: "Select JPG, PNG, WebP, or iPhone HEIC files up to a full batch; nothing leaves your device." },
      { title: "Choose Quality or Exact KB mode", detail: "Pick a quality slider from 10% to 95% for web optimization, or type an exact target like 50 KB or 100 KB for strict portals." },
      { title: "Select output format", detail: "Keep the original format, convert heavy PNG screenshots to JPG, or switch to modern WebP for maximum web savings." },
      { title: "Inspect savings and export", detail: "Compare before/after sizes and visual clarity side-by-side, then download individual files or one combined ZIP archive." }
    ],
    specTable: {
      caption: "Recommended Compression Targets by Real-World Use Case",
      headers: ["Use Case", "Recommended Format", "Target Size", "Quality / Resolution Guidance"],
      rows: [
        ["Indian Govt & Exam Portals", "JPG", "20 KB – 50 KB", "Enable Target KB mode with auto-downscale"],
        ["Blog Hero & Product Cards", "WebP", "60 KB – 140 KB", "Quality 78–84%, max width 1400 px"],
        ["Email Attachments", "JPG", "150 KB – 400 KB", "Quality 80–85%, max width 1920 px"],
        ["UI Graphics & Screenshots", "PNG / Lossless WebP", "Under 150 KB", "Prefer WebP or convert solid photos to JPG"]
      ]
    },
    proTips: [
      "Always downsize oversized camera resolutions (e.g., 4000px down to 1200px) before pushing compression quality below 65%—pixel scaling preserves sharper edges than extreme JPEG quantization.",
      "Never save photographs with soft gradients as PNG; converting a photographic PNG to JPG or WebP typically shrinks file size by 70% to 88% with zero visible loss.",
      "Check crispness around eyes, signatures, and small text using the instant before/after preview before submitting official forms.",
      "Batch-process an entire folder of e-commerce product photos and export one clean ZIP archive without waiting on upload bandwidth."
    ],
    limitations: [
      "Lossless 8-bit palette PNG quantization is limited by browser Canvas PNG encoders, which always write 32-bit RGBA PNG streams. For photos that need dramatic byte reduction, choose JPG or WebP.",
      "Very large 30+ megapixel batches run inside your browser tab's RAM; processing 10–25 photos per batch keeps older mobile phones responsive."
    ],
    faqs: [
      { q: "Are my photos uploaded to imgtool.in servers during compression?", a: "No. Every compression pass executes locally inside your browser using HTML5 Canvas and Blob APIs. You can disconnect Wi-Fi after loading the page and compress photos completely offline." },
      { q: "Why didn't my PNG shrink much when kept in PNG format?", a: "Browser Canvas outputs lossless RGBA PNGs. If your PNG is a photograph or heavy screenshot without transparency needs, switching output format to JPG or WebP achieves 60%–85% smaller sizes." },
      { q: "How does Exact Target KB mode avoid blurry blocks?", a: "If minimum quality alone cannot squeeze a huge image under 50 KB, the compressor gently scales width and height down in clean steps and re-solves for the highest quality below your KB cap." },
      { q: "Does compression strip GPS location and camera metadata?", a: "Yes. Canvas re-encoding naturally discards EXIF GPS coordinates, device serial strings, and embedded camera thumbnails, improving both privacy and file size." },
      { q: "Is there any daily limit or watermark on compressed files?", a: "No. There are zero watermarks, zero daily file caps, and no account sign-up required." }
    ]
  },
  "compress-image-to-50kb": {
    slug: "compress-image-to-50kb",
    introParagraphs: [
      "Fifty kilobytes (50 KB) is the most common strict upper upload limit across Indian recruitment portals, college admissions, scholarship forms, and passport appointment systems. Uploading a 52 KB file causes an immediate portal validation error, while crushing a photo carelessly down to 12 KB often triggers rejection for blurriness.",
      "This pre-tuned 50 KB Compressor locks the target ceiling to 48 KB–50 KB and executes a smart binary search directly inside your browser. It finds the cleanest possible visual clarity that stays safely beneath 50 KB without forcing you to guess slider percentages.",
      "Because identity photographs and mark-sheet scans contain sensitive personal data, zero bytes are uploaded to remote servers—all resizing and JPEG optimization occurs exclusively in local browser RAM."
    ],
    engineeringHeading: "Why Smart Downscaling Beats Brute-Force Quality Reduction Under 50KB",
    engineeringBody: [
      "Trying to cram a 3000×4000 smartphone portrait into 50 KB at native pixel dimensions forces a JPEG encoder to drop quality below 15%, producing jagged 8×8 pixel blocks across facial features.",
      "Our 50 KB preset solves this mathematically: it tests quality between 96% and 20% first, and if the pixel count is simply too high for 50 KB, it steps dimensions down proportionally (for instance to ~600–900 px on the longest side) so the final JPEG still retains crisp facial edges at a healthy 65%–85% quality factor."
    ],
    steps: [
      { title: "Drop your portrait or document image", detail: "Supports JPG, PNG, WebP, and Apple HEIC straight from phone cameras." },
      { title: "Verify the 50 KB target ceiling", detail: "Default target is pre-set to 48 KB so portal rounding discrepancies never reject your file." },
      { title: "Toggle dimension auto-scaling", detail: "Leave auto-downscale enabled for sharp results on high-megapixel phone shots, or disable it to keep exact pixel width." },
      { title: "Verify clarity and download", detail: "Confirm the exact output KB badge turns green under 50 KB and download your ready-to-upload JPG." }
    ],
    specTable: {
      caption: "Portals Requiring Under-50KB Images & Safe Target Settings",
      headers: ["Portal / Form Type", "Allowed Range", "Recommended Target", "Best Pixel Width"],
      rows: [
        ["SSC CGL / CHSL / GD Photograph", "20 KB – 50 KB", "42 KB – 48 KB", "350–450 px tall"],
        ["IBPS / SBI Bank Exam Photo", "20 KB – 50 KB", "40 KB – 46 KB", "200×230 px"],
        ["UPSC / State PSC Photo", "20 KB – 50 KB (portal varies)", "45 KB", "350×350 to 550×550 px"],
        ["University & Job Application Forms", "Under 50 KB", "46 KB", "600 px max side"]
      ]
    },
    proTips: [
      "Set target to 47 KB rather than 50 KB when portals measure 1 KB as 1000 bytes instead of 1024 bytes.",
      "Crop tight head-and-shoulders framing before compressing—wasted wall background consumes precious kilobytes.",
      "If uploading a signature that must stay under 20 KB, change the target box to 18 KB or use our dedicated Signature Cleaner tool."
    ],
    limitations: [
      "Portals that mandate both exact pixel dimensions (such as 200×230 px) and a strict KB limit should use our Government Exam Photo Resizer so dimensions stay locked.",
      "Transparent PNGs cannot remain transparent in JPG format; transparent areas automatically flatten to clean white."
    ],
    faqs: [
      { q: "Why should I aim for 47 KB when the portal limit says 50 KB?", a: "Some servers calculate 50 KB as 50,000 bytes (decimal), whereas Windows/macOS report 50 × 1,024 = 51,200 bytes. Targeting 47 KB guarantees acceptance under both standards." },
      { q: "Will my photo look blurry at 50 KB?", a: "Not when dimensions are balanced sensibly. A 400×500 portrait at 45 KB normally keeps 80%+ JPEG quality and looks crisp." },
      { q: "Does this work for iPhone HEIC photos?", a: "Yes. HEIC images are decoded locally inside your browser and converted cleanly into under-50KB JPGs." },
      { q: "Is 50 KB safe for Aadhaar or PAN document uploads?", a: "Yes, and because everything happens locally in browser RAM, sensitive ID scans never touch any third-party cloud." },
      { q: "Can I compress 10 photos to 50 KB at once?", a: "Yes. Drop multiple photos together and download all under-50KB results inside a single ZIP file." }
    ]
  },
  "compress-image-to-100kb": {
    slug: "compress-image-to-100kb",
    introParagraphs: [
      "A 100 KB cap hits the sweet spot between crisp full-screen legibility and fast web transmission. Government portals for mark sheets, birth certificates, PAN supporting proofs, scholarship attachments, and corporate HR portals frequently set 100 KB as their ceiling.",
      "With imgtool.in's 100 KB Image Compressor, you skip manual trial-and-error exports. Drop your photo or scanned certificate, and the client-side optimizer automatically locks onto the highest visual fidelity possible below 100 KB.",
      "All pixels remain inside your local browser session—zero uploads, zero registration, and zero server retention."
    ],
    engineeringHeading: "Optimal Dimension & Quality Sweet Spot at 100KB",
    engineeringBody: [
      "At 100 KB, a standard JPEG easily carries 1,000 to 1,400 pixels on its longest edge at 75%–85% quality—plenty of detail to keep printed signatures, stamps, and 10-point text legible on certificate scans.",
      "If you switch the output format to WebP for blog posts or product galleries, 100 KB holds nearly 30% higher visual detail than standard baseline JPEG, helping boost Google Core Web Vitals Largest Contentful Paint (LCP)."
    ],
    steps: [
      { title: "Add photos or document scans", detail: "Drop one or multiple JPG, PNG, WebP, or HEIC images into the workspace." },
      { title: "Confirm 96–100 KB target", detail: "The tool defaults to 96 KB (safe below both 100,000 B and 102,400 B) and allows instant adjustment." },
      { title: "Choose JPG for portals or WebP for web", detail: "Keep JPG for maximum compatibility with government/banking upload forms; pick WebP for fast websites." },
      { title: "Preview & download", detail: "Verify text crispness on scans and save individual files or a batch ZIP." }
    ],
    specTable: {
      caption: "100KB Output Characteristics by Content Type",
      headers: ["Image Type", "Recommended Format", "Safe Max Resolution", "Typical Result Quality"],
      rows: [
        ["Document / Certificate Scan", "JPG", "1200–1600 px", "75%–82% (sharp legible text)"],
        ["Passport / Profile Portrait", "JPG", "800×1000 px", "88%–94% (studio crispness)"],
        ["Blog Article Feature Image", "WebP", "1200×675 px", "82%–88% (fast LCP)"],
        ["E-Commerce Product Photo", "WebP / JPG", "1000×1000 px", "80%–86%"]
      ]
    },
    proTips: [
      "For text-heavy scanned marksheets under 100 KB, crop out dark desk margins first so every kilobyte serves actual document text.",
      "Converting scanned PNGs to JPG almost always unlocks dramatic size reductions without sacrificing readability.",
      "Use WebP if you are optimizing hero or product images for a blog or Shopify/WordPress storefront under 100 KB."
    ],
    limitations: [
      "Multi-page documents should be compiled into a compressed PDF rather than squeezed into a single 100 KB image.",
      "Exact lossless PNG compression cannot shrink dense photography under 100 KB without shrinking dimensions aggressively."
    ],
    faqs: [
      { q: "Can a full A4 document scan stay readable at 100 KB?", a: "Yes. At ~1100–1400 px height and 75–80% JPEG quality, normal typed text and stamps remain cleanly legible under 100 KB." },
      { q: "Why does the tool default to 96 KB instead of 100 KB?", a: "Some validation scripts reject files above 100,000 bytes even though 100 KiB is 102,400 bytes. Aiming slightly under 97 KB prevents false rejections." },
      { q: "Are my uploaded documents private?", a: "Completely. Nothing is sent over the internet; your browser performs every compression calculation locally." },
      { q: "Can I adjust the limit from 100 KB to 200 KB?", a: "Yes, simply type 195 or 200 in the target KB input box at any time." },
      { q: "Will WebP work on Indian exam portals?", a: "Most government portals still require strict JPG/JPEG files. Keep JPG selected for official forms and use WebP for websites." }
    ]
  },
  "image-resizer": {
    slug: "image-resizer",
    introParagraphs: [
      "Changing an image's pixel dimensions cleanly requires choosing the right scaling mode for the job. Stretching a wide landscape photo into a square profile avatar distorts faces, while blind cropping slices away essential text.",
      "The imgtool.in Image Resizer lets you resize single images or entire folders by exact pixel width and height, by percentage scale (e.g., 50%), or using instant presets for Instagram, YouTube, LinkedIn, and WhatsApp—all running smoothly inside your browser.",
      "Choose between Fit (letterbox/contain without cutting edges), Fill (center cover crop without stretching), or Stretch (exact dimensions), with high-quality bicubic smoothing enabled."
    ],
    engineeringHeading: "Understanding Fit, Fill, and Stretch Resampling Modes",
    engineeringBody: [
      "When Lock Aspect Ratio is turned on, changing width automatically computes proportional height so zero distortion occurs. When you need exact rigid dimensions like 1280×720 or 1080×1080 from a non-matching photo, Fit vs. Fill controls how extra space or edges behave.",
      "Fit shrinks the entire source image inside your target box and pads remaining edges with a clean solid color (or transparent alpha in PNG/WebP). Fill scales proportionally until the target frame is completely covered and center-crops overflowing margins cleanly."
    ],
    steps: [
      { title: "Upload one or multiple images", detail: "Load JPG, PNG, WebP, AVIF, or HEIC images locally." },
      { title: "Pick pixels, percentage, or social preset", detail: "Type custom Width × Height, pick a percentage slider, or tap a social platform card." },
      { title: "Select Fit, Fill, or Stretch mode", detail: "Keep proportions locked or choose clean center-crop Fill for fixed frames." },
      { title: "Export individually or as ZIP", detail: "Select JPG, PNG, or WebP output quality and download immediately." }
    ],
    specTable: {
      caption: "Popular Web & Social Media Pixel Dimensions (2026 Standard)",
      headers: ["Platform / Placement", "Exact Pixels (W × H)", "Aspect Ratio", "Best Mode"],
      rows: [
        ["Instagram Feed Portrait", "1080 × 1350 px", "4:5", "Fill / Center Crop"],
        ["Instagram Square / Profile", "1080 × 1080 px", "1:1", "Fill / Center Crop"],
        ["YouTube Thumbnail", "1280 × 720 px", "16:9", "Fill or Fit"],
        ["LinkedIn Banner / Cover", "1584 × 396 px", "4:1", "Fill"],
        ["OpenGraph / Blog Social Card", "1200 × 630 px", "1.91:1", "Fill"]
      ]
    },
    proTips: [
      "Downscaling from high resolution to smaller pixels produces crisp results; avoid upscaling tiny 200px thumbnails to 2000px because new detail cannot be invented.",
      "Use Fill mode when preparing YouTube 1280×720 thumbnails from phone photos so black bars never appear.",
      "Combine resizing with WebP output to speed up your blog or storefront without changing layout ratios."
    ],
    limitations: [
      "Browser resampling uses smooth bilinear/bicubic Canvas filtering; for print DPI metadata adjustments without altering pixel counts, use our Image DPI Converter.",
      "Extreme upscaling (above 4000×4000 px) across large batches consumes significant device RAM on older mobile browsers."
    ],
    faqs: [
      { q: "What is the difference between Fit, Fill, and Stretch?", a: "Fit keeps 100% of your photo visible inside the target dimensions using background padding. Fill fills the entire box edge-to-edge by trimming overflow evenly. Stretch forces exact dimensions without preserving proportions." },
      { q: "Can I resize 20 product images to 1000px wide at once?", a: "Yes. Drop all 20 images, set Width to 1000 with Aspect Lock enabled, and download the entire resized set as one ZIP." },
      { q: "Does resizing reduce file size too?", a: "Yes, dramatically. Halving width and height cuts total pixel count by 75%, reducing KB weight automatically." },
      { q: "Are transparent PNG backgrounds preserved when resizing?", a: "Yes, as long as you select PNG or WebP as your output format." },
      { q: "Does my image get uploaded anywhere?", a: "Never. All canvas scaling happens inside your local browser." }
    ]
  },
  "crop-image": {
    slug: "crop-image",
    introParagraphs: [
      "Framing makes or breaks both photography and document scans. Cropping away messy desk margins from a certificate or tightening a portrait from 16:9 down to Instagram's high-engagement 4:5 frame immediately improves clarity and focus.",
      "Our interactive Crop Image studio gives you smooth drag-and-resize corner handles directly over your photo, alongside one-click aspect ratio presets (Freehand, 1:1 Square, 4:5 Portrait, 3:2 Classic, 16:9 Widescreen, and 35:45 Passport).",
      "Every crop executes pixel-accurately in your browser with live cropped output dimensions displayed before export."
    ],
    engineeringHeading: "Pixel-Accurate Canvas Cropping Without Re-Compression Bloat",
    engineeringBody: [
      "Even though the preview scales comfortably to fit your laptop or mobile screen, crop coordinates map back mathematically to the image's full naturalWidth and naturalHeight resolution.",
      "That means cropping a section of a 4000×3000 image extracts full-sharpness source pixels directly via `ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)` rather than screenshotting a downscaled preview."
    ],
    steps: [
      { title: "Load your image", detail: "Open JPG, PNG, WebP, AVIF, or HEIC directly in the interactive cropper." },
      { title: "Select Freehand or Aspect Ratio", detail: "Pick Free for unconstrained framing or lock ratios like 1:1, 4:5, 16:9, or 35:45." },
      { title: "Drag handles to position", detail: "Move the crop box or pull corner handles while watching exact live output pixel dimensions." },
      { title: "Export cleanly", detail: "Download the cropped image in PNG (lossless), JPG, or WebP format." }
    ],
    specTable: {
      caption: "Standard Aspect Ratios & Ideal Applications",
      headers: ["Ratio", "Orientation", "Best Use Cases"],
      rows: [
        ["Freehand", "Any", "Document scans, receipts, arbitrary trims"],
        ["1:1", "Square", "Avatars, product thumbnails, WhatsApp DP"],
        ["4:5", "Vertical", "Instagram portrait posts (maximum feed real estate)"],
        ["16:9", "Landscape", "YouTube thumbnails, slide decks, hero banners"],
        ["35:45 (7:9)", "Vertical ID", "Indian & Schengen passport photo framing"]
      ]
    },
    proTips: [
      "Switch to PNG export when cropping UI screenshots or text diagrams so crisp letter edges don't suffer JPEG halo compression.",
      "Use the 4:5 preset for mobile photography to keep vertical portraits clean and uncropped on social feeds.",
      "Need round avatars instead of rectangles? Switch directly to our Circle & Rounded Crop studio."
    ],
    limitations: [
      "Interactive cropper processes one image at a time for precision manual framing; for automated batch sizing use Image Resizer."
    ],
    faqs: [
      { q: "Does cropping reduce quality of the kept region?", a: "No. Pixels are extracted at 1:1 native source resolution. Choosing PNG preserves exact pixel values; JPG at 92%+ looks virtually indistinguishable." },
      { q: "Can I crop iPhone HEIC files directly?", a: "Yes, HEIC photos automatically decode inside your browser before entering the crop canvas." },
      { q: "How do I see the exact pixel width and height before downloading?", a: "Live output dimensions update directly below the crop canvas as you drag any corner." },
      { q: "Can I crop an image into a circle?", a: "Yes! Use our dedicated Circle & Rounded Crop tool for transparent circular PNG avatars." },
      { q: "Are cropped images saved on your server?", a: "No. Everything runs 100% locally in memory and disappears as soon as you close the tab." }
    ]
  },
  "circle-crop-image": {
    slug: "circle-crop-image",
    introParagraphs: [
      "Modern profiles, author bios, Slack workspaces, resumes, and app icons rely heavily on circular portraits and rounded-corner badges. Cutting a true transparent circle manually in desktop editors takes multiple layer masks.",
      "Our Circle & Rounded Crop studio crops any photo into a crisp circular avatar or rounded-square PNG with transparent outer corners, adjustable corner radius, optional colored ring border, and interactive subject centering.",
      "Because circular transparency requires an alpha channel, output defaults automatically to lossless PNG (or transparent WebP) directly inside your browser."
    ],
    engineeringHeading: "Anti-Aliased Canvas Clipping Paths & Alpha Transparency",
    engineeringBody: [
      "Using HTML5 Canvas `arc()` and `roundRect()` clipping paths produces smooth, anti-aliased curved edges rather than jagged stair-stepped pixels.",
      "The tool centers a square aspect region first, applies optional zoom and pan offsets so eyes and chin sit centered inside the circle, renders any optional border ring cleanly, and exports an alpha-transparent PNG ready for websites, Canva, Figma, or resumes."
    ],
    steps: [
      { title: "Upload your portrait or logo", detail: "Supports JPG, PNG, WebP, and HEIC images locally." },
      { title: "Switch Circle vs. Rounded Corners", detail: "Pick a pure 100% circle or customize corner roundness from 4% to 50%." },
      { title: "Zoom, pan & add optional border ring", detail: "Center your face inside the circular frame and optionally add a crisp white or brand-colored outline." },
      { title: "Download transparent PNG", detail: "Save a crisp alpha-transparent PNG or WebP ready for resumes and profiles." }
    ],
    specTable: {
      caption: "Ideal Circle Avatar Sizes Across Platforms",
      headers: ["Destination", "Recommended Output Size", "Format", "Border Tip"],
      rows: [
        ["Resume / CV Headshot", "600 × 600 px", "PNG", "2–4 px subtle slate or white border"],
        ["Author Bio / Blog Avatar", "400 × 400 px", "WebP / PNG", "No border needed (CSS handles frame)"],
        ["Team Page / Presentation Slide", "800 × 800 px", "PNG", "Optional crisp white ring for dark backgrounds"],
        ["App Badge / Sticker", "512 × 512 px", "PNG", "Transparent outer corners"]
      ]
    },
    proTips: [
      "Always keep PNG or WebP selected when exporting circles—JPEG does not support transparent corners and will fill corners solid.",
      "Use a slight 2–4% white or navy ring border when placing circular portraits on colorful PowerPoint slides or PDF resumes.",
      "Zoom in slightly so your shoulders and head fill 70%–80% of the circle for cleaner recognition at small thumbnail sizes."
    ],
    limitations: [
      "Output is square-framed around the circle; if you choose JPG format, transparent outer corners automatically fill white."
    ],
    faqs: [
      { q: "Why are the corners outside my circle checkered?", a: "The checkerboard pattern indicates true alpha transparency. When you place that PNG onto a website, resume, or dark slide, the background shows smoothly around the circle." },
      { q: "Can I add a colored ring border around my circle photo?", a: "Yes! Adjust the border thickness slider and pick any border color right in the sidebar." },
      { q: "What format preserves transparent round corners?", a: "Choose PNG (universal support everywhere) or WebP (smaller size for websites). Avoid JPG for transparent outputs." },
      { q: "Can I make rounded-square app icons instead of a full circle?", a: "Yes, switch to Rounded Rectangle mode and adjust the corner radius slider." },
      { q: "Is my portrait uploaded anywhere?", a: "No, processing occurs strictly inside your local browser memory." }
    ]
  },
  "rotate-image": {
    slug: "rotate-image",
    introParagraphs: [
      "Sideways document scans, upside-down phone snaps, and slightly crooked horizons happen constantly—especially when mobile camera EXIF orientation flags aren't honored by older portals.",
      "The imgtool.in Rotate & Flip studio gives you instant 90° left/right turns, 180° flips, horizontal and vertical mirroring, and precision 0.5° custom straightener rotation—all applied permanently to the output pixels rather than relying on fragile EXIF rotation tags.",
      "You can also batch-rotate multiple images at once and export them neatly in a ZIP archive."
    ],
    engineeringHeading: "Pixel-Level Rotation vs. Fragile EXIF Orientation Tags",
    engineeringBody: [
      "Many smartphones save photos sideways and attach a tiny EXIF Orientation header (`Orientation: 6`) expecting viewers to rotate on display. Upload portals that strip EXIF headers suddenly show those photos sideways.",
      "Our Rotate tool bakes the rotation directly into the pixel matrix on HTML5 Canvas. When rotating by custom angles like +2.5° to level a crooked scan or ocean horizon, it automatically computes expanded bounding-box geometry (or optional auto-crop) with crisp background fill."
    ],
    steps: [
      { title: "Drop one or multiple photos", detail: "Load sideways scans, selfies, or tilted landscapes locally." },
      { title: "Rotate or Mirror", detail: "Tap 90° Left/Right, Flip Horizontal/Vertical, or drag the custom degree straightener slider (-45° to +45°)." },
      { title: "Pick edge fill color", detail: "Choose transparent (PNG/WebP), white, or black padding for non-90° custom angles." },
      { title: "Export permanently fixed pixels", detail: "Download single files or a ZIP batch—no EXIF guesswork left." }
    ],
    specTable: {
      caption: "Common Orientation Fixes & Recommended Angles",
      headers: ["Problem", "Action", "Recommended Output"],
      rows: [
        ["Sideways scanned certificate", "Rotate 90° Left or Right", "JPG or PNG (pixels baked upright)"],
        ["Backwards selfie text on shirt", "Flip Horizontal (Mirror)", "JPG / PNG"],
        ["Tilted document or horizon", "Custom Angle (-10° to +10°)", "White fill + optional trim in Crop Image"],
        ["Upside-down ID capture", "Rotate 180°", "JPG"]
      ]
    },
    proTips: [
      "If a government portal displays your photo sideways even though it looks upright on your phone, running it through Rotate/Export fixes it permanently by baking pixel orientation.",
      "For tilted horizons or skewed ID scans, use small 1°–4° steps and follow up with Crop Image if you want to trim triangular corner padding."
    ],
    limitations: [
      "Rotating by arbitrary angles like 12° performs pixel interpolation; 90°/180°/270° and flips remain completely crisp."
    ],
    faqs: [
      { q: "Why did a portal flip my upright phone photo sideways?", a: "Phone cameras often store raw pixels sideways with an EXIF Orientation tag. When portals strip EXIF metadata, the photo flips. Saving through this tool bakes upright pixel order permanently." },
      { q: "What does Flip Horizontal do?", a: "It mirrors your photo left-to-right, useful for reversing front-camera mirror selfies so text reads normally." },
      { q: "Can I straighten a crooked photo by 2 or 3 degrees?", a: "Yes, use the Fine Straighten slider from -45° to +45° with 0.5° precision." },
      { q: "Can I batch-rotate multiple images together?", a: "Yes, drop multiple files, pick your rotation/flip preset, and export them all in one ZIP." },
      { q: "Are files uploaded to any cloud server?", a: "No, all Canvas transforms run locally in your browser." }
    ]
  },
  "blur-face": {
    slug: "blur-face",
    introParagraphs: [
      "Sharing a screenshot, street photo, or ID scan online often means accidentally exposing someone's face, license plate, Aadhaar number, phone number, or bank account digits.",
      "The imgtool.in Blur, Pixelate & Redact studio runs 100% locally in your browser so sensitive photos are censored before they ever touch the internet. Drag clean rectangular zones or paint freehand strokes using three privacy modes: Smooth Blur, Mosaic Pixelate, or Irreversible Solid Blackout.",
      "Even better, exporting your redacted image automatically removes hidden EXIF GPS location and device metadata."
    ],
    engineeringHeading: "Blur vs. Pixelate vs. Solid Blackout: Which Redaction Is Actually Safe?",
    engineeringBody: [
      "Security researchers have repeatedly demonstrated that weak Gaussian blur or coarse pixelation over printed text and numbers can sometimes be estimated or matched against known character widths if the text font is predictable.",
      "For casual face anonymization on travel shots, Mosaic Pixelate or Heavy Blur looks natural and hides identity well. However, when masking Aadhaar numbers, PAN digits, passwords, QR codes, or credit cards, always switch to Solid Blackout mode—it overwrites pixel RGB channels permanently with flat ink (`#000000`), leaving zero mathematical signal to reconstruct."
    ],
    steps: [
      { title: "Load your photo or screenshot", detail: "Open images locally—sensitive IDs never leave your device." },
      { title: "Pick Redaction Style & Intensity", detail: "Choose Solid Blackout (safest for text/IDs), Mosaic Pixelate, or Smooth Blur, and adjust intensity." },
      { title: "Drag boxes or paint strokes", detail: "Draw rectangles directly over faces, license plates, or numbers, with full Undo support." },
      { title: "Export clean privacy-safe image", detail: "Download PNG or JPG with all redacted regions permanently flattened and EXIF stripped." }
    ],
    specTable: {
      caption: "Choosing the Right Censor Mode by Risk Level",
      headers: ["Sensitive Content", "Recommended Mode", "Why"],
      rows: [
        ["Aadhaar / PAN / Bank Numbers", "Solid Blackout Box", "Zero mathematical recovery possible"],
        ["QR Codes / Barcodes", "Solid Blackout Box", "Even partial blurred QR modules can decode"],
        ["Bystander Faces / Plates", "Heavy Mosaic or Blur", "Clean aesthetic while hiding identity"],
        ["Confidential Email Screenshots", "Solid Blackout Box", "Flattens pixels cleanly without halo bleed"]
      ]
    },
    proTips: [
      "Never rely on light 4px blur for passwords, UPI IDs, or government ID numbers—always use Solid Blackout boxes for text/digits.",
      "Always export a flattened JPG/PNG rather than keeping reversible editor layers before sharing on WhatsApp or social media.",
      "Verify whether you masked both the QR code AND printed digits on ID cards."
    ],
    limitations: [
      "Once exported and downloaded, redacted regions are permanently baked into the output file and cannot be unblurred."
    ],
    faqs: [
      { q: "Why is Solid Blackout safer than blur for Aadhaar numbers or text?", a: "Blur blends neighboring pixels mathematically, whereas solid blackout overwrites pixels with flat color, making reverse reconstruction impossible." },
      { q: "Does this tool upload my unblurred photo before censoring it?", a: "No! Uploading sensitive IDs just to blur them defeats the purpose of privacy. Everything runs strictly in browser RAM." },
      { q: "Can I undo a mistake while blurring?", a: "Yes, click Undo Last Mask or Clear All Masks at any point before exporting." },
      { q: "Are GPS coordinates also removed when I export?", a: "Yes, re-encoding on Canvas strips embedded EXIF GPS and camera tags automatically." },
      { q: "Can I blur multiple regions on one screenshot?", a: "Yes, draw as many rectangles or strokes across the canvas as needed." }
    ]
  },
  "photo-filters": {
    slug: "photo-filters",
    introParagraphs: [
      "Giving a product shot cleaner contrast, turning a color portrait into timeless monochrome, warming up flat indoor lighting, or inverting graphics shouldn't require installing multi-gigabyte desktop software.",
      "Our Photo Filters & Color Lab offers instant real-time Canvas adjustments: Brightness, Contrast, Saturation, Sepia, Grayscale (Black & White), Hue Shift, Invert Colors, and Vignette—plus one-click curated looks.",
      "Adjust sliders smoothly with zero upload wait and export crisp JPG, PNG, or WebP outputs."
    ],
    engineeringHeading: "Real-Time Hardware-Accelerated Canvas Color Grading",
    engineeringBody: [
      "Adjustments run simultaneously through hardware-accelerated CSS/Canvas 2D filter pipelines and per-pixel radial vignette overlays, giving zero-lag feedback even on full-resolution camera captures.",
      "Clicking Reset immediately returns all channels to neutral (`100%` brightness/contrast/saturation), while preset chips combine calibrated ratios for classic B&W, Vintage Warmth, Crisp Punch, or High-Contrast Document modes."
    ],
    steps: [
      { title: "Open a photo locally", detail: "Supports JPG, PNG, WebP, and HEIC directly from your device." },
      { title: "Tap a preset or fine-tune sliders", detail: "Try Black & White, Sepia, Warm Film, Cool Tone, or tune Brightness/Contrast/Saturation individually." },
      { title: "Add subtle Vignette if desired", detail: "Darken outer edges gently to draw attention toward your central subject." },
      { title: "Export clean graded photo", detail: "Choose JPG, PNG, or WebP and download immediately." }
    ],
    specTable: {
      caption: "Curated Filter Presets & Their Color Profiles",
      headers: ["Preset Name", "Key Adjustment", "Ideal Subject"],
      rows: [
        ["Classic B&W", "Grayscale 100%, Contrast 115%", "Portraits, street photography, editorial"],
        ["Warm Vintage", "Sepia 35%, Saturation 110%, Brightness 104%", "Lifestyle, sunset, cafe photography"],
        ["Crisp Studio", "Contrast 118%, Saturation 112%, Brightness 104%", "Product listings & thumbnails"],
        ["High-Contrast Doc", "Grayscale 100%, Contrast 155%, Brightness 108%", "Receipts & printed notes"],
        ["Negative Invert", "Invert 100%", "Dark-mode diagrams & creative graphics"]
      ]
    },
    proTips: [
      "Keep Contrast boosts between 108% and 122% for natural portraits—pushing past 140% clips highlight skin details.",
      "Use High-Contrast Grayscale on crumpled receipt scans before attaching them to expense claims."
    ],
    limitations: [
      "Adjustments operate on 8-bit sRGB browser Canvas data rather than 14-bit camera RAW DNG curves."
    ],
    faqs: [
      { q: "Can I stack multiple filters like B&W plus Vignette?", a: "Yes, every slider and vignette control blends together live before export." },
      { q: "Does applying filters preserve transparent PNG backgrounds?", a: "Yes, exporting as PNG or WebP preserves original transparency while coloring foreground pixels." },
      { q: "How do I invert a white diagram to dark mode?", a: "Click the Invert preset (or drag Invert to 100%) and export as PNG." },
      { q: "Are my photos sent to an external AI server?", a: "No, all filtering executes inside your local browser GPU/Canvas pipeline." },
      { q: "Can I reset changes without re-uploading?", a: "Yes, click Reset Adjustments anytime to revert cleanly to the original pixels." }
    ]
  },
  "batch-watermark-images": {
    slug: "batch-watermark-images",
    introParagraphs: [
      "Photographers, real-estate agents, designers, and tutors frequently need to stamp copyright notices or logos across 10 to 50 preview images before sending proofs to clients or uploading listings online.",
      "The imgtool.in Batch Watermark Studio applies crisp custom text watermarks or transparent PNG brand logos across an entire batch of photos simultaneously—supporting Corner placement, Center stamp, or Full Diagonal Tiled patterns with adjustable opacity, rotation angle, scale, and margin padding.",
      "Your source photos never touch external servers, and finished files pack cleanly into a single ZIP download."
    ],
    engineeringHeading: "Proportional Scaling Across Mixed Image Resolutions",
    engineeringBody: [
      "A common flaw in basic watermark scripts is hardcoding a 24px font size—which looks gigantic on an 800px thumbnail and microscopic on a 4000px DSLR shot.",
      "Our studio scales watermark typography and logo overlays relative to each image's actual diagonal/width dimension, guaranteeing consistent visual weight whether your batch mixes portrait phone shots, wide landscapes, and square product cards."
    ],
    steps: [
      { title: "Select multiple photos", detail: "Drop an entire set of JPG, PNG, or WebP images locally." },
      { title: "Pick Text or Logo Watermark", detail: "Type your brand/copyright text (e.g. © YourBrand) or upload a transparent PNG logo." },
      { title: "Configure Layout, Angle & Opacity", detail: "Select Bottom-Right, Center, or Diagonal Tiled pattern and tweak opacity from 15% to 90%." },
      { title: "Batch process & download ZIP", detail: "Preview on your first image and download all watermarked files together." }
    ],
    specTable: {
      caption: "Watermark Strategy Recommendations",
      headers: ["Goal", "Pattern", "Recommended Opacity", "Color Tip"],
      rows: [
        ["Client Proof Protection", "Diagonal Tiled Grid", "20% – 30%", "White text with subtle shadow"],
        ["Subtle Brand Attribution", "Bottom-Right Corner", "55% – 75%", "High contrast white or logo mark"],
        ["Rental / Document Proof", "Center Large Diagonal", "28% – 40%", "Include date + recipient purpose (e.g. KYC Only)"]
      ]
    },
    proTips: [
      "When sharing Aadhaar or KYC scans with landlords or agents, stamp a diagonal watermark stating the exact purpose and date (e.g. 'For Rental Verification Only — Dec 2026').",
      "Use 25%–35% opacity tiled marks for client proofs so buyers can evaluate lighting while unauthorized reuse stays blocked."
    ],
    limitations: [
      "Extremely large batches (50+ 24MP images) should be split into batches of 15–20 on mobile devices to avoid browser memory pressure."
    ],
    faqs: [
      { q: "Can I use my own transparent PNG logo as the watermark?", a: "Yes! Switch from Text Mode to Image/Logo Mode and select any PNG logo from your device." },
      { q: "Does the watermark stay the same proportional size on differently sized photos?", a: "Yes. Size scales proportionally with each photo's dimensions rather than fixed pixels." },
      { q: "Can I tile a repeated watermark diagonally across the whole image?", a: "Yes, select the Tiled Grid layout mode and adjust tile angle and spacing." },
      { q: "Are my unwatermarked originals uploaded anywhere?", a: "Never. Both your source images and your watermark logo stay exclusively in browser RAM." },
      { q: "How do I download all watermarked images easily?", a: "Click Download All as ZIP once batch rendering finishes." }
    ]
  },
  "bg-remover": {
    slug: "bg-remover",
    introParagraphs: [
      "Studio product shots, logos, stamped signatures, and ID photos frequently come wrapped in white, off-white, or solid studio backdrops that block clean layering on websites, resumes, or e-commerce listings.",
      "The imgtool.in Background & White-BG Remover strips uniform, white, or edge-connected backgrounds locally in seconds. Choose between Edge-Connected Flood Fill (protects white shirts or white eyes inside a portrait!) and Global Color Keying (great for clearing enclosed spaces inside letters like 'O', 'A', and 'e' on logos).",
      "Fine-tune Color Tolerance and Edge Feathering live on a checkerboard canvas, then export transparent PNG or replace the backdrop with crisp Passport Blue, White, or any custom hex color."
    ],
    engineeringHeading: "Edge-Connected Flood Fill vs. Global Chroma Keying",
    engineeringBody: [
      "Deleting every bright white pixel globally across a portrait accidentally punches transparent holes through a person's white collar or sclera. That is why Flood Fill mode starts strictly along the outer border (and optional user-clicked sample points) and stops at contrasting foreground boundaries.",
      "Conversely, when cleaning logos, icons, or black-ink signatures, enclosed loops inside letters aren't connected to the outer border—so Global Color Distance mode with soft Euclidean alpha feathering clears every white pocket cleanly at once."
    ],
    steps: [
      { title: "Load your image or click backdrop sample", detail: "Open a product photo, portrait, or logo and optionally click the background color you want removed." },
      { title: "Select Flood Fill or Global Key mode", detail: "Pick Flood Fill for portraits/products with light interiors, or Global Key for logos and text graphics." },
      { title: "Tune Tolerance & Edge Feathering", detail: "Adjust color tolerance until shadows clear smoothly without eating into foreground details." },
      { title: "Export PNG or swap background color", detail: "Keep transparent checkerboard alpha as PNG, or fill behind the cutout with Passport White, Blue, or custom color." }
    ],
    specTable: {
      caption: "Best Mode Selection by Image Type",
      headers: ["Image Type", "Best Mode", "Recommended Tolerance", "Feather"],
      rows: [
        ["Logo / Icon on White", "Global Key", "25 – 45", "1–2 px"],
        ["Product on Studio Backdrop", "Edge Flood Fill + Click Sample", "22 – 38", "2 px"],
        ["Passport Photo Background Swap", "Edge Flood Fill", "20 – 35", "2 px + Solid Fill"],
        ["Handwritten Signature", "Use Signature Cleaner tool", "Adaptive Threshold", "Crisp ink output"]
      ]
    },
    proTips: [
      "Click directly on the background in the preview canvas to target off-white grey shadows or colored studio curtains accurately.",
      "Keep PNG selected when you need true transparency; switching to JPG lets you instantly swap the backdrop to solid blue or white for ID forms."
    ],
    limitations: [
      "Color-key and flood-fill removal excels on solid, light, or studio backdrops. Busy outdoor scenes with hair flying against multi-colored foliage cannot be segmented cleanly by pure color distance alone."
    ],
    faqs: [
      { q: "Why did my white shirt disappear too?", a: "Switch from Global Key to Edge-Connected Flood Fill mode so removal stops at the outline of your shoulders and does not eat interior white pixels." },
      { q: "How do I remove the white circle inside letters like 'O' and 'B' in a logo?", a: "Choose Global Key mode, or click directly inside the trapped background pockets to seed flood removal." },
      { q: "Can I replace a cluttered background with solid white for a passport photo?", a: "Yes, after removing the uniform studio backdrop, pick White under Replacement Background and export." },
      { q: "Does this require uploading photos to a cloud AI?", a: "No, all pixel masking happens instantaneously inside your browser." },
      { q: "What format keeps the background invisible?", a: "Export as PNG (or WebP) to preserve alpha transparency." }
    ]
  },
  "image-enhancer": {
    slug: "image-enhancer",
    introParagraphs: [
      "Slightly soft webcam portraits, underexposed document photos, and washed-out whiteboard snapshots often just need crisp edge sharpening, dynamic tone balancing, and subtle vibrance—not heavy AI hallucinations that distort text or facial likeness.",
      "The imgtool.in Image Clarity & Sharpen studio applies deterministic 3×3 convolution sharpening, contrast normalization, shadow lift, and micro-vibrance cleanly on HTML5 Canvas.",
      "Compare Original vs. Enhanced pixels side-by-side before exporting crisp PNG or high-quality JPG files."
    ],
    engineeringHeading: "Deterministic Convolution Sharpening vs. Generative Upscaling",
    engineeringBody: [
      "Generative AI upscalers invent synthetic textures, which frequently corrupt numbers on mark sheets, license plates, or ID documents. Deterministic unsharp-mask convolution enhances existing local contrast transitions along edges without fabricating characters.",
      "Paired with gentle contrast expansion (stretching dull gray shadows toward true black and muddy whites toward pure white), printed scans become significantly easier to read and print."
    ],
    steps: [
      { title: "Load your soft photo or scan", detail: "Select any JPG, PNG, WebP, or HEIC image locally." },
      { title: "Adjust Clarity, Sharpen & Tone", detail: "Dial up Edge Sharpness for blurry text, Auto-Levels Contrast for washed-out scans, and Vibrance for dull colors." },
      { title: "Preview Original vs. Enhanced", detail: "Inspect sharpness carefully without introducing harsh noise halos." },
      { title: "Download enhanced image", detail: "Save as crisp PNG or high-quality JPG." }
    ],
    specTable: {
      caption: "Recommended Enhancement Settings by Scenario",
      headers: ["Scenario", "Sharpness", "Contrast Boost", "Vibrance"],
      rows: [
        ["Soft Printed Document Scan", "35% – 55%", "+18% – +30%", "0% (neutral)"],
        ["Flat Indoor Portrait", "15% – 25%", "+8% – +15%", "+12%"],
        ["Dull Product Photography", "25% – 40%", "+12% – +20%", "+15%"],
        ["Whiteboard / Slide Capture", "45% – 65%", "+25% – +35%", "+10%"]
      ]
    },
    proTips: [
      "Keep Sharpness under 50% on portraits to avoid amplifying skin grain or JPEG compression artifacts.",
      "For text documents meant for printing, boost Contrast and follow up with 300 DPI conversion if required."
    ],
    limitations: [
      "Convolution sharpening enhances existing edge detail; severely motion-blurred photos lacking underlying edge gradients cannot be magically refocused."
    ],
    faqs: [
      { q: "Does this tool alter faces or invent fake text like AI upscalers?", a: "No. It uses mathematical unsharp-mask convolution and tone curves so every pixel stays faithful to your real document or portrait." },
      { q: "How much sharpness is too much?", a: "If bright white halos appear around dark letters or hairlines, dial Sharpness back down by 15–20%." },
      { q: "Can I enhance blurry ID scans safely?", a: "Yes, everything runs locally in your browser without transmitting IDs anywhere." },
      { q: "Can I adjust brightness and contrast together?", a: "Yes, use Clarity/Contrast, Shadow Lift, and Vibrance sliders independently." },
      { q: "Does it work offline?", a: "Once loaded in your browser, image enhancement runs completely offline." }
    ]
  },
  "combine-images": {
    slug: "combine-images",
    introParagraphs: [
      "Whether you are stitching a before-and-after comparison, joining front and back scans of a document onto one single upload, or slicing a wide photo into clean Instagram 3×3 tiles, managing layouts shouldn't require opening a full design suite.",
      "The imgtool.in Combine & Split studio packs two tightly related layouts into one clean workspace: Combine Mode (horizontal side-by-side or vertical stack with gap spacing, uniform scaling, and custom border padding) and Split Grid Mode (slice any image into exact rows × columns and download all tiles in a ZIP).",
      "All image composition renders at crisp native resolution inside your browser."
    ],
    engineeringHeading: "Normalized Canvas Scaling & Zero-Overlap Grid Slicing",
    engineeringBody: [
      "When combining photos of mismatched resolutions (such as a 1200×800 front scan and a 1600×1000 back scan), Normalize Sizing automatically scales images to match heights (in horizontal mode) or widths (in vertical mode) so borders align cleanly.",
      "In Split Mode, pixel dimensions divide cleanly across your chosen Row × Column grid (`2×2`, `3×3`, `1×3`, or custom), generating numbered ZIP tiles ready to upload sequentially."
    ],
    steps: [
      { title: "Choose Combine or Split Grid mode", detail: "Select Merge Mode to stitch multiple photos, or Split Mode to slice one photo into tiles." },
      { title: "Load your images", detail: "Add 2+ images in Merge mode and reorder them up/down, or load 1 banner/photo in Split mode." },
      { title: "Customize direction, gap & padding", detail: "Pick Horizontal or Vertical layout, gap spacing, and background frame color—or set Rows × Columns for splitting." },
      { title: "Export PNG/JPG or ZIP tiles", detail: "Download your stitched image immediately or export sliced tiles inside one ZIP archive." }
    ],
    specTable: {
      caption: "Common Combine & Split Layouts",
      headers: ["Task", "Mode & Settings", "Best Output Format"],
      rows: [
        ["Front + Back ID in 1 File", "Combine Vertical, 24px gap, White BG", "JPG (or PDF via JPG to PDF)"],
        ["Before / After Comparison", "Combine Horizontal, Match Height, 12px gap", "JPG / PNG"],
        ["Instagram 3×3 Panorama Grid", "Split Grid: 3 Rows × 3 Columns", "ZIP of 9 PNG/JPG tiles"],
        ["3-Slide Carousel Panorama", "Split Grid: 1 Row × 3 Columns", "ZIP of 3 JPG tiles"]
      ]
    },
    proTips: [
      "Need an official CR80 credit-card-scaled A4 printout for Aadhaar or Voter ID? Use our dedicated Aadhaar A4 Print Sheet tool for exact millimeter sizing.",
      "Enable Match Dimensions when merging phone screenshots of slightly different widths so one card doesn't jut out awkwardly."
    ],
    limitations: [
      "Very tall vertical stitches exceeding 12,000 pixels can hit mobile browser maximum canvas texture limits; keep web strips sensibly scaled."
    ],
    faqs: [
      { q: "How do I combine front and back photos of a document into one image?", a: "Upload both images in Combine Mode, choose Vertical layout, enable Match Width, add a 20px white gap, and export as JPG." },
      { q: "Can I reorder images after selecting them?", a: "Yes, use the Move Up / Move Down buttons beside each image thumbnail." },
      { q: "How does Instagram Grid Split work?", a: "Switch to Split Grid Mode, upload a square or wide image, pick 3×3 or 1×3, and download all numbered tiles in a ZIP." },
      { q: "Does stitching reduce image quality?", a: "Matching dimensions preserves full sharpness of the clean scaled canvas; pick PNG for screenshots or JPG 92% for photos." },
      { q: "Are combined photos kept private?", a: "Yes, zero uploads occur; everything runs locally on Canvas." }
    ]
  },
  "image-color-picker": {
    slug: "image-color-picker",
    introParagraphs: [
      "Designers, frontend developers, and brand managers often need exact HEX, RGB, or HSL codes directly from a client logo, UI screenshot, or photograph—plus quick verification that text and background colors meet accessibility contrast standards.",
      "The imgtool.in Image Color Picker & Palette Extractor lets you hover and click any pixel with an interactive magnified loupe, copy formatted CSS values in one click, and automatically extract the image's top dominant brand palette using k-means / quantized color clustering.",
      "A built-in WCAG 2.1 Contrast Checker compares any two picked swatches immediately for AA and AAA legibility."
    ],
    engineeringHeading: "Pixel Sampling & Quantized Dominant Palette Extraction",
    engineeringBody: [
      "Clicking anywhere on the preview canvas converts display coordinates cleanly into full-resolution `getImageData(x, y, 1, 1)` RGBA bytes, displaying exact HEX (`#2563EB`), RGB (`rgb(37, 99, 235)`), and HSL values.",
      "Separately, a quantized histogram sampler scans downsampled pixels across the entire photo, merges near-identical shades, and ranks the 6 most visually distinct dominant colors—ideal for building cohesive CSS design tokens."
    ],
    steps: [
      { title: "Load a logo, UI mockup, or photo", detail: "Supports PNG, JPG, WebP, SVG, and HEIC locally." },
      { title: "Click anywhere to sample pixels", detail: "Inspect exact pixel HEX, RGB, and HSL values with magnified precision." },
      { title: "Explore Dominant Brand Palette", detail: "Copy any of the 6 auto-extracted theme swatches immediately." },
      { title: "Test WCAG Contrast Ratio", detail: "Assign Foreground and Background picks to verify AA (4.5:1) or AAA (7:1) readability." }
    ],
    specTable: {
      caption: "WCAG 2.1 Text Contrast Benchmarks",
      headers: ["Compliance Tier", "Normal Text Ratio", "Large Text (18pt+) Ratio", "Target Use"],
      rows: [
        ["WCAG AA (Minimum)", "≥ 4.5 : 1", "≥ 3.0 : 1", "Standard web body text & buttons"],
        ["WCAG AAA (Enhanced)", "≥ 7.0 : 1", "≥ 4.5 : 1", "High-accessibility docs & legal portals"],
        ["Below 3.0 : 1", "Fails", "Fails", "Avoid for readable labels or form text"]
      ]
    },
    proTips: [
      "Always sample solid interior areas of logos rather than anti-aliased edges, where edge pixels blend half-way into the background color.",
      "Check button text contrast right inside the WCAG box before finalizing QR code or favicon brand palettes."
    ],
    limitations: [
      "Transparent pixels with 0% alpha read as black `(0, 0, 0, 0)` in raw RGBA buffers; click non-transparent foreground regions for true colors."
    ],
    faqs: [
      { q: "How accurate are the sampled HEX and RGB values?", a: "They are read directly from raw pixel `ImageData` bytes at full decoded resolution." },
      { q: "How does the Dominant Palette Extractor work?", a: "It buckets pixel colors in perceptual RGB space and picks distinct dominant clusters rather than six nearly identical shades of grey." },
      { q: "Can I check if white text works on a brand color extracted from my logo?", a: "Yes, use the built-in WCAG Contrast Checker to measure exact contrast ratios." },
      { q: "Does it support SVG or WebP logos?", a: "Yes, any browser-decodable SVG, PNG, WebP, JPG, or HEIC works smoothly." },
      { q: "Are uploaded mockups private?", a: "Yes, zero network upload occurs." }
    ]
  },
  "face-extractor": {
    slug: "face-extractor",
    introParagraphs: [
      "Pulling individual headshots out of team group photos, wedding albums, or staff directories by hand in a standard crop tool usually turns into ten minutes of repetitive framing.",
      "The imgtool.in Face Extractor looks for human faces locally using Chrome/Edge's hardware-accelerated Shape Detection API (falling back cleanly to an intelligent portrait head-box heuristic on browsers without Shape Detection) and lets you pad headroom symmetrically before exporting square JPGs or circular transparent PNG avatars.",
      "Everything stays strictly in your tab memory — private family pictures and school portraits never touch any external recognition server."
    ],
    engineeringHeading: "On-Device Face Bounding Box Expansion & Alpha Circle Clipping",
    engineeringBody: [
      "Raw face detectors return tight chin-to-forehead bounding coordinates, which would chop off hairlines and collars if saved as-is. Applying a configurable percentage margin expands the square symmetrically around the face center before clamping neatly to image boundaries.",
      "When Circle Transparent PNG mode is active, an HTML5 Canvas path arc mask clips exterior corners cleanly to zero-alpha PNG transparency so avatars sit neatly on dark or light card backgrounds."
    ],
    steps: [
      { title: "Select Square JPG or Circle PNG shape", detail: "Pick Square for ID/directory thumbnails or Circle PNG for sleek chat and Slack profile badges." },
      { title: "Tune Head Margin Padding", detail: "Increase to 40–55% to include shoulders cleanly, or drop near 20% for tight headshot badges." },
      { title: "Drop a portrait or group photo", detail: "Faces are detected in local browser memory with zero network roundtrips." },
      { title: "Save individually or as one ZIP", detail: "Export individual face tiles or bundle multi-person crops into a single ZIP file." }
    ],
    specTable: {
      caption: "Face Crop Output Modes & Best Uses",
      headers: ["Output Shape", "File Format", "Best Destination"],
      rows: [
        ["Square (25–35% pad)", "JPG", "Company staff grids, LinkedIn portraits, student ID prep"],
        ["Square (45–55% pad)", "JPG", "Head-and-shoulders framing ready for Passport resizing"],
        ["Circle Clip (35% pad)", "Transparent PNG", "Slack, Discord, GitHub, email signatures & testimonials"]
      ]
    },
    proTips: [
      "Need strict biometric millimeter framing (India 35x45mm or US 2x2 inch)? Extract the rough upper body here first, then drop into Passport Size Photo Maker for eye-line placement.",
      "For best automated detection across 5+ people in a group shot, start from an original camera file rather than a tiny compressed thumbnail."
    ],
    limitations: [
      "Automated multi-face bounding relies on the browser's `window.FaceDetector` capability (enabled on Chrome desktop/Android with platform hardware support; Firefox/Safari fall back to centered single-portrait heuristics where Crop Image offers full manual control)."
    ],
    faqs: [
      { q: "Does face detection send my photos to an AI cloud server?", a: "Never. Detection executes inside your browser tab using device-local APIs." },
      { q: "Why did Firefox or Safari crop one centered portrait instead of four group faces?", a: "Mozilla Firefox and Apple Safari do not yet expose Chromium's Shape Detection API, so our fallback cleanly centers a primary portrait region." },
      { q: "How do I include shoulders instead of just a tight chin-to-forehead square?", a: "Raise the Head Margin Padding slider to 45% or 55% before dropping your photo." },
      { q: "Can I extract faces with transparent rounded backgrounds?", a: "Yes — pick Circle Transparent PNG before dropping the photo and every corner renders cleanly transparent." },
      { q: "What resolution are exported headshots?", a: "Crops pull directly from native photo resolution up to the original pixels around each detected region." }
    ]
  },
  "add-text-to-image": {
    slug: "add-text-to-image",
    introParagraphs: [
      "Most quick phone annotations require opening heavy design suites or fighting tiny pinch-zoom mobile keyboards just to stamp a clean date note, tutorial step badge, or YouTube thumbnail callout over a screenshot.",
      "The imgtool.in Add Text & Callout Studio lets you stack multiple independent text layers on any photo, click directly on the canvas preview to move the active caption, dial in solid rounded badge backgrounds or crisp dark outlines, and rotate stamps diagonally before saving at native pixel resolution.",
      "Zero watermarks, zero font subscription gates, and private offline rendering right on your device."
    ],
    engineeringHeading: "DPI-Proportional Typography Scaling & Multi-Layer Canvas Compositing",
    engineeringBody: [
      "A common frustration with web text tools is tiny unreadable 24px type on a 4000px camera image versus gigantic overflow on a 600px screenshot. Our canvas renderer normalizes font size proportionally to `imageWidth / 900`, keeping visual proportions predictable across both screenshots and DSLR originals.",
      "Rounded pill backgrounds measure multi-line metrics via `ctx.measureText()` dynamically so padding hugs text lines symmetrically regardless of rotation angle."
    ],
    steps: [
      { title: "Drop any screenshot or camera photo", detail: "Supports PNG, JPG, WebP, and HEIC directly from local folders." },
      { title: "Click on the image to place Layer 1", detail: "Tap anywhere on the preview canvas to center the active text box cleanly." },
      { title: "Style typography, badge fill & outline", detail: "Pick Modern Sans, Editorial Serif, Impact, or Monospace alongside badge pills and stroke borders." },
      { title: "Add extra layers & export PNG/JPG/WebP", detail: "Stack multiple callouts and save crisp lossless PNG or optimized web JPG/WebP." }
    ],
    specTable: {
      caption: "Typography Styles Included & Best Applications",
      headers: ["Font Style", "Badge & Stroke Setup", "Ideal Scenario"],
      rows: [
        ["Modern Sans + Dark Pill", "White ink on Slate #0F172A pill", "Product feature callouts & UI documentation"],
        ["Bold Impact + 6px Black Outline", "Badge OFF, White ink + Black stroke", "Eye-catching thumbnails and bold reaction captions"],
        ["Editorial Serif", "Minimal dark navy on white backdrop", "Event invitations, quote cards & portfolio covers"],
        ["Typewriter Mono", "Subtle tinted badge ON", "Developer changelog timestamps & figure labels"]
      ]
    },
    proTips: [
      "For razor-sharp small caption text on UI screenshots, always pick PNG output instead of JPG to avoid JPEG mosquito blur around sharp font stems.",
      "Click Add inside the layer panel to stamp both a title badge near the top edge and a source credit at the bottom corner."
    ],
    limitations: [
      "Multi-line text blocks align symmetrically centered inside their pill box; for legal tiled full-photo copyright watermarks across 50 files at once, use Batch Watermark Studio."
    ],
    faqs: [
      { q: "Does the exported photo keep original resolution?", a: "Yes! Preview scales nicely to fit your screen while Export writes onto a full native-resolution canvas." },
      { q: "How do I move text quickly without squinting at coordinate boxes?", a: "Simply select a layer and click directly on the spot in the canvas preview where you want that label centered." },
      { q: "Can I add a solid pill background behind white text on busy photos?", a: "Yes — toggle Badge Fill on and pick any dark or brand color pill." },
      { q: "Are system fonts used reliably across Windows, Mac, and mobile?", a: "Yes, every font choice maps to crisp cross-platform stacks rendered directly on HTML5 Canvas." },
      { q: "Does imgtool.in add any watermark to exported images?", a: "Zero watermarks ever." }
    ]
  },
  "meme-generator": {
    slug: "meme-generator",
    introParagraphs: [
      "Online meme builders routinely plaster ugly corner watermarks across your punchline unless you pay monthly fees, or compress sharp reaction screenshots down to blurry thumbnails.",
      "The imgtool.in Meme & Caption Generator supports both Classic Top/Bottom Impact text with crisp auto-wrapped black outlines AND Modern White-Header Bar social formatting—adjusting layout padding dynamically so long two-line punchlines never clip awkwardly off the edge.",
      "Export full-resolution crisp PNG or JPG memes in one click without accounts or site logos stamped in the corner."
    ],
    engineeringHeading: "Word-Wrapped Outline Stroke & White-Header Extension",
    engineeringBody: [
      "Traditional meme text requires drawing wide `lineJoin = 'round'` stroke paths underneath white fill lettering so type remains legible against bright skies and dark interiors alike.",
      "When you switch to Modern White-Header Bar mode, our generator dynamically extends canvas height at the top edge by calculating exact wrapped header lines first, leaving your underlying photo uncropped and unobscured."
    ],
    steps: [
      { title: "Drop your meme template or reaction screenshot", detail: "Loads crisp full-resolution templates privately inside your tab." },
      { title: "Pick Classic Impact or White-Header Bar", detail: "Classic stamps top/bottom uppercase Impact strokes; White-Header renders crisp top editorial commentary." },
      { title: "Adjust font scale & fill", detail: "Scale typography size comfortably for one-liners or multi-line jokes." },
      { title: "Download watermark-free PNG or JPG", detail: "Save immediately ready for WhatsApp groups, X, Instagram, or Reddit." }
    ],
    specTable: {
      caption: "Classic vs Modern White-Header Meme Modes",
      headers: ["Template Style", "Text Placement", "Best Use Case"],
      rows: [
        ["Classic Top / Bottom Impact", "Overlaid top & bottom edges with black stroke", "Two-part punchline reaction formats & nostalgia templates"],
        ["Modern White-Header Bar", "Solid white extension bar above intact photo", "Tweet-style commentary, product humor & LinkedIn carousels"]
      ]
    },
    proTips: [
      "Use Modern White-Header Bar whenever important faces or subtitles sit near the top edge of a film still so nothing gets covered up.",
      "Export as JPG for instant chat sharing speed or PNG when sharing crisp comic screenshots with text bubbles."
    ],
    limitations: [
      "Built for static image exports (`PNG`/`JPG`); if starting from a short video clip or animated GIF, grab the sharpest frame via Extract Video Frames or Split GIF first."
    ],
    faqs: [
      { q: "Is any watermark stamped onto my meme?", a: "No. Unlike many ad-heavy meme sites, imgtool.in exports completely clean images." },
      { q: "Can I make white-top bar Instagram/Twitter style memes?", a: "Yes — pick Modern White-Bar Mode and the tool expands a clean white header automatically above the photo without covering subjects." },
      { q: "Are my personal inside-joke photos uploaded?", a: "Never; everything renders right in your browser canvas." },
      { q: "What happens if I type a very long caption?", a: "Long captions word-wrap cleanly onto multiple lines inside the safe width margins." },
      { q: "Does classic Impact text stay readable on bright backgrounds?", a: "Yes, thick round-joined black stroke outlines frame white Impact glyphs clearly against white snow or clouds." }
    ]
  },
  "split-gif": {
    slug: "split-gif",
    introParagraphs: [
      "Extracting one funny expression, UI interaction step, or clean artwork frame out of an animated `.gif` often fails when naive splitters forget GIF frame disposal rules—leaving trailing ghost artifacts or blank transparent chunks on later frames.",
      "The imgtool.in Animated GIF Splitter decodes binary LZW GIF streams directly in browser memory via `gifuct-js`, respects frame-by-frame disposal methods (`dispose 2` clear-to-bg and delta patches), renders full composite PNG frames along with exact millisecond delays, and bundles the whole sequence into one ZIP file.",
      "Inspect any individual frame cleanly or extract an entire sticker sheet completely offline."
    ],
    engineeringHeading: "True LZW Frame Patching & GIF Disposal Compositing",
    engineeringBody: [
      "Most animated GIFs save bandwidth by writing only the tiny rectangular sub-region that changed between frames #14 and #15, rather than storing full frames every step. Simply converting each raw GIF block directly gives glitchy broken cutouts.",
      "Our composite player maintains a clean full-size backing buffer alongside a previous-frame snapshot so partial delta patches, transparent pixels, and disposal flags composite accurately into full-dimension crisp PNG files."
    ],
    steps: [
      { title: "Drop any animated .gif file", detail: "Decodes binary GIF header, global color palette, and frame disposal directives locally." },
      { title: "Browse decoded frames & millisecond timing", detail: "Inspect every rendered PNG frame alongside its playback duration (ms)." },
      { title: "Download individual frames or full ZIP", detail: "Save one still image in PNG or bundle every frame sequentially in a ZIP archive." }
    ],
    specTable: {
      caption: "GIF Frame Properties Decoded",
      headers: ["Property", "Handled Automatically", "Output Result"],
      rows: [
        ["Delta Sub-Frame Offsets (`left`, `top`)", "Composited over backing canvas", "Clean full-width PNG per frame"],
        ["Disposal Code 2 (Restore Background)", "Clears previous patch bounding box cleanly", "Zero ghosting trails on moving stickers"],
        ["Frame Delay Timing", "Extracted in milliseconds (`ms`)", "Displayed under every decoded frame"]
      ]
    },
    proTips: [
      "Need to place several extracted frames side-by-side in a tutorial strip? Download the ZIP, drop chosen PNGs into Combine & Split Images, and arrange horizontally!",
      "Want to vectorize a crisp flat sticker frame from a GIF? Save the single PNG frame and drop it into Image to SVG Vectorizer."
    ],
    limitations: [
      "Huge 300+ frame HD GIF captures occupy considerable tab memory during lossless PNG creation; allow a few seconds for ZIP compression on long captures."
    ],
    faqs: [
      { q: "Why did another GIF splitter leave glitched blocks around moving objects?", a: "Because optimized GIFs store partial delta patches. imgtool.in composites every patch strictly in sequence with proper disposal rules so every frame is intact." },
      { q: "Are exported frames PNG or JPG?", a: "Lossless PNG, preserving sharp pixel graphics and transparent GIF sticker regions cleanly." },
      { q: "Can I extract just frame #8 without downloading all 60 frames?", a: "Yes — click the download button directly underneath any individual frame." },
      { q: "Do I have to upload my GIF anywhere?", a: "No, `gifuct-js` binary parsing executes inside your browser tab." },
      { q: "Does it show frame duration in milliseconds?", a: "Yes, each frame card notes its original GIF delay timing." }
    ]
  },
  "extract-frames-from-video": {
    slug: "extract-frames-from-video",
    introParagraphs: [
      "Uploading a 150 MB smartphone `.mp4` clip to an online converter just to grab three high-resolution YouTube thumbnail stills wastes data, time, and privacy—when your browser's own hardware video decoder can seek through local MP4, MOV, and WebM files straight off your hard drive without transmitting one megabyte.",
      "The imgtool.in Video Frame Extractor loads local video files directly via blob ObjectURLs, lets you pause/scrub down to exact moments to capture crisp full-resolution PNG/JPG stills, or click Auto-Burst Interval Capture to extract evenly spaced frames across the whole clip into a clean ZIP archive."
    ],
    engineeringHeading: "Zero-Upload HTMLVideoElement Hardware Seeking & Seek-Verified Captures",
    engineeringBody: [
      "During Auto-Burst sequential capture, simply reading frames immediately after assigning `video.currentTime` can grab stale frames while keyframes finish decoding. Our extractor awaits the native `seeked` event strictly on every timestamp step before copying pixels cleanly at `video.videoWidth x video.videoHeight`.",
      "Because nothing uploads over the network, decoding a 4K iPhone clip or private family video starts almost instantaneously."
    ],
    steps: [
      { title: "Select MP4, WebM, or MOV video locally", detail: "Opens directly from local storage without any server upload wait." },
      { title: "Scrub manually or configure Auto-Burst", detail: "Pause at a hero expression for Capture Current Frame, or pick interval count (e.g. 12 stills)." },
      { title: "Choose PNG or JPG capture quality", detail: "Pick crisp lossless PNG for editing/design or lightweight JPG for blog posts." },
      { title: "Download stills or ZIP sequence", detail: "Save picked keyframes individually or archive the full burst inside a single ZIP." }
    ],
    specTable: {
      caption: "Browser Codec Compatibility for Local Frame Extraction",
      headers: ["Video Container / Codec", "Browser Playback Support", "Capture Resolution"],
      rows: [
        ["MP4 (H.264 / AVC)", "Supported across Chrome, Edge, Firefox, Safari", "Full native video resolution (up to 4K)"],
        ["WebM (VP8 / VP9)", "Chrome, Edge, Firefox (modern Safari)", "Full native resolution"],
        ["MOV (iPhone H.264)", "Best on Chrome/Safari; HEVC depends on OS codec", "Native pixel stream"]
      ]
    },
    proTips: [
      "After capturing the best YouTube thumbnail pose here, polish facial sharpness with Image Clarity & Sharpen and add punchy title graphics inside Add Text Studio.",
      "Pause just before movement peak and tap your arrow controls cleanly so motion blur stays minimal."
    ],
    limitations: [
      "Browser capture supports only codecs playable by your OS/browser (e.g., proprietary ProRes `.mov` or exotic `.mkv` audio/video tracks may fail to decode cleanly in Chromium)."
    ],
    faqs: [
      { q: "Are 500 MB MP4 videos safe to open here on limited mobile data?", a: "Yes — opening a local file reads zero internet data because browsers read the video stream directly off disk via a local ObjectURL." },
      { q: "What pixel resolution are captured frames?", a: "Frames extract strictly at the video's native `videoWidth x videoHeight` (1920x1080 for 1080p, 3840x2160 for 4K)." },
      { q: "How many stills can Auto-Burst extract safely?", a: "Extracting 6 to 30 stills runs fast and fits comfortably inside ZIP RAM without choking mobile browsers." },
      { q: "Can I save lossless PNGs for design thumbnails?", a: "Yes, toggle format between PNG and JPG before capturing." },
      { q: "Why did an iPhone HEVC clip show a black screen on Windows Chrome?", a: "Windows Chrome sometimes lacks proprietary H.265/HEVC decoders unless Microsoft's HEVC extension is installed; re-save H.264 'Most Compatible' or run on Edge/Safari." }
    ]
  },
  "slideshow-maker": {
    slug: "slideshow-maker",
    introParagraphs: [
      "Putting 8 product shots, event memories, or real-estate listing photos into a clean vertical Reels slideshow or horizontal 16:9 presentation video normally forces people into mobile apps packed with forced closing logo cards and subscription lockups.",
      "The imgtool.in Photo Slideshow Video Maker sequences your uploaded photos cleanly in order, applies smooth alpha crossfade transitions between slides, supports 16:9 Widescreen, 9:16 Reels/Shorts, and 1:1 Square framing, and compiles real WebM video live inside your browser using HTML5 Canvas + `MediaRecorder`.",
      "Export cleanly with zero watermarks and complete client-side privacy."
    ],
    engineeringHeading: "Real-Time Canvas Crossfade Compositor & MediaRecorder Stream Encoding",
    engineeringBody: [
      "Rather than uploading photos to a cloud FFmpeg queue, our studio drives an offscreen canvas at 30 frames per second, painting centered cover-fitted slides and blending smooth crossfade alpha overlays during transition windows.",
      "A local `canvas.captureStream(30)` feed streams frames straight into the browser's VP9/VP8 `MediaRecorder` hardware pipeline, generating a clean downloadable `.webm` movie right in memory."
    ],
    steps: [
      { title: "Add 2 or more ordered photos", detail: "Drop event pics, product catalogs, or slides; use arrows to rearrange sequence." },
      { title: "Choose Video Aspect Ratio & Timing", detail: "Pick 16:9 (1280x720), 9:16 Vertical Reels (720x1280), or 1:1 Square (800x800), plus seconds per slide." },
      { title: "Click Generate Slideshow Video", detail: "Wait briefly as frames compile smoothly across transitions in real time." },
      { title: "Preview & Download WebM", detail: "Play back inside the page player and download cleanly without any watermark." }
    ],
    specTable: {
      caption: "Slideshow Output Presets",
      headers: ["Aspect Ratio", "Export Dimensions", "Best Social Destination"],
      rows: [
        ["16:9 Landscape", "1280 × 720 HD", "YouTube tutorials, portfolio presentations, websites"],
        ["9:16 Vertical", "720 × 1280 Portrait", "Instagram Reels, YouTube Shorts, WhatsApp Status"],
        ["1:1 Square", "800 × 800 Square", "Instagram feed posts, LinkedIn product carousels"]
      ]
    },
    proTips: [
      "Keep all photos roughly similar orientation (landscape for 16:9, vertical for 9:16) or crop tightly first so automatic center cover-fit doesn't trim foreheads.",
      "Use 2.5 to 3.5 seconds per slide with smooth crossfade for comfortable viewer reading pace."
    ],
    limitations: [
      "Rendering runs in real time (`totalSlides × secondsPerSlide`) inside the active foreground tab so `MediaRecorder` captures smooth 30 fps frame cadence—avoid minimizing the browser tab until rendering finishes.",
      "Output is browser-native `.webm` (VP8/VP9), supported natively across Android, Chrome, Edge, YouTube, and modern desktop players."
    ],
    faqs: [
      { q: "Why must I keep the tab open for a few seconds while generating?", a: "`canvas.captureStream` records real-time canvas frames at 30 fps; browser background throttling slows timer cadence if you switch away mid-export." },
      { q: "Does imgtool.in add an ending logo or corner badge?", a: "Never — your video plays cleanly edge to edge with zero watermarks." },
      { q: "Are personal event photos uploaded to render the video?", a: "No. Encoding uses your device's built-in browser `MediaRecorder` completely locally." },
      { q: "Can I make vertical Instagram Reels or WhatsApp Status videos?", a: "Yes! Select the 9:16 Vertical preset before clicking Render." },
      { q: "Can I reorder slides before exporting?", a: "Yes, use the arrow controls beside the uploaded gallery thumbnails." }
    ]
  },
  "compress-gif": {
    slug: "compress-gif",
    introParagraphs: [
      "Animated GIFs are notoriously heavy because the format dates back to 1987 and stores uncompressed-quality LZW palette frames instead of modern inter-frame video prediction. A short five-second screen recording or reaction clip frequently swells to 8 MB or 15 MB, causing slow blog pages, rejected Discord or Slack uploads, and sluggish WhatsApp forwarding.",
      "The imgtool.in GIF Compressor decodes every frame delta accurately right inside your browser using gifuct-js and rebuilds a compact binary GIF using gifenc. Instead of hiding behind a single vague quality slider, it puts the three levers that actually govern GIF file size directly in front of you: output width scaling, frame-rate skipping with timing preservation, and PnnQuant color palette reduction from 256 down to 16 colors.",
      "Because decoding and re-encoding run locally in browser memory, confidential product walkthroughs, internal bug-report recordings, and personal clips never travel across any remote server."
    ],
    engineeringHeading: "How Frame Compositing, Timing Sums & Palette Quantization Work",
    engineeringBody: [
      "Many animated GIFs optimize earlier frames using partial rectangular delta patches combined with disposal code 2 (clear previous patch to transparent or background). A naive encoder that resizes raw patches independently leaves severe trailing artifacts and ghost boxes. Our decoder first renders every frame in sequence onto a full backing canvas so each snapshot holds clean composite pixels before resizing.",
      "When you choose Half FPS or 1/3 FPS, skipped frame durations are mathematically added to the surviving predecessor frame rather than dropped. A three-second GIF plays for the exact same three seconds, just with fewer distinct frames to encode. Lowering the color palette from 256 colors to 64 or 32 switches from rgb565 to fast rgb444 quantization inside gifenc, clustering flat interface tones aggressively so LZW dictionary compression achieves far longer byte runs."
    ],
    steps: [
      { title: "Drop your heavy .gif file", detail: "Select any animated GIF from disk or paste from clipboard. The decoder displays original byte weight, dimensions, and exact frame count immediately." },
      { title: "Start by trimming width first", detail: "Reducing width from 100% down to 75% or 60% trims total pixel area exponentially (a 70% width produces 49% of the pixel area) with minimal perceived sharpness loss on mobile screens." },
      { title: "Drop redundant frames if motion is gentle", detail: "Screen recordings captured at 25–30 fps rarely need every frame. Selecting Half FPS typically slashes another 35–45% while preserving exact total playback duration." },
      { title: "Tighten palette colors & compare side by side", detail: "Pick 64 colors for crisp UI tutorials, dashboards, or memes, or 128–256 colors for smooth gradients and live-action video clips. Watch the live side-by-side preview before saving." }
    ],
    specTable: {
      caption: "Practical GIF Compression Settings by Content Type",
      headers: ["GIF Content Type", "Recommended Width", "Frame Skip", "Color Palette", "Visual Trade-Off"],
      rows: [
        ["Software / UI Bug Screencast", "60–75%", "Half FPS", "32–64 colors", "Text remains crisp; largest byte drop"],
        ["Meme / Reaction Video Clip", "65–80%", "Half FPS", "64–128 colors", "Smooth motion with mild skin banding"],
        ["Simple Flat Logo / Icon Loop", "80–100%", "All FPS", "16–32 colors", "Virtually lossless flat edges"],
        ["High-Motion Cinema Scene", "50–65%", "1/3 FPS", "128 colors", "Noticeably softer cadence but hits chat caps"]
      ]
    },
    proTips: [
      "Adjust width before slashing colors to 16. Oversized 1200 px GIFs waste far more kilobytes on pixel volume than on extra palette entries.",
      "If your original clip came from an already ultra-optimized GIF using LZW inter-frame transparency, the initial re-encode at 100% width and 256 colors can temporarily come out larger than the source. Lower width to 75% or switch to Half FPS to beat the original cleanly.",
      "Need to extract one crisp still thumbnail instead of animating the clip? Pair this tool with Split Animated GIF into Frames to download individual lossless PNGs."
    ],
    limitations: [
      "gifenc encodes opaque RGB palettes without temporal dithering, which excels on UI recordings, charts, memes, and flat illustrations, whereas photographic sunset gradients may show visible color banding below 64 colors.",
      "Very long clips (over 250 HD frames) consume noticeable browser RAM during decoding and can take 10–25 seconds to re-quantize locally. On older mobile phones, resize or shorten the clip first."
    ],
    faqs: [
      { q: "Does lowering the frame rate make my GIF play in fast-forward?", a: "No. Every time a frame is skipped, its millisecond delay is added onto the preceding kept frame, so the total loop duration stays strictly identical to the original animation." },
      { q: "Why did 256 colors at 100% width occasionally produce a bigger file?", a: "Already-compressed GIFs often rely on tiny rectangular delta bounding boxes across frames. When re-encoded as full resized frames without delta stripping, pixel count can outweigh LZW savings until you reduce width, skip frames, or lower palette colors." },
      { q: "Are animated GIFs uploaded to compress them?", a: "Never. Both gifuct-js binary decoding and gifenc LZW encoding execute completely inside your browser tab with zero server transmission." },
      { q: "Should I use GIF or WebP/MP4 for a fast website blog?", a: "For modern websites, short muted MP4 or WebM video files routinely deliver 5 to 10 times smaller byte sizes than GIF at much smoother color depth. Use GIF mainly for chat apps, legacy email clients, GitHub README files, and documentation embeds that require universal inline autoplay." },
      { q: "What palette size looks best for software screenshots?", a: "Start at 64 colors. Most interface screens use fewer than 40 dominant colors across backgrounds, buttons, and typography, so 64 keeps fonts legible while cutting LZW entropy steeply." }
    ]
  },
};
