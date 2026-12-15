import type { ToolGuideContent } from "./tool-guides-types";

export const UTILITY_TOOL_GUIDES: Record<string, ToolGuideContent> = {
  "image-metadata-viewer": {
    slug: "image-metadata-viewer",
    introParagraphs: [
      "Every photograph snapped on a modern smartphone quietly embeds far more than pixels: GPS latitude and longitude accurate to your living room, exact camera lens and serial details, shutter speed, ISO, and capture timestamps sit tucked inside hidden EXIF APP1 segments.",
      "The imgtool.in EXIF Metadata Viewer & Privacy Stripper inspects JPEG EXIF IFD0, Capture EXIF, and GPS tags right inside your browser—showing you exactly what personal footprints an image carries before you post it online, sell items on classifieds, or submit screenshots.",
      "With one click on 'Download Privacy-Clean Copy', the tool strips all embedded EXIF, GPS, XMP, and thumbnail segments completely and saves a clean file safely inside browser RAM."
    ],
    engineeringHeading: "Binary APP1 TIFF Tag Parsing & Zero-Upload EXIF Scrubbing",
    engineeringBody: [
      "Our pure TypeScript binary parser walks directly through JPEG `FFE1` (`Exif\\0\\0`) TIFF headers—supporting both Intel (`II` little-endian) and Motorola (`MM` big-endian) byte order—to decode Camera Make/Model, Exposure Time, Aperture, ISO, Date Taken, and signed GPS latitude/longitude coordinates.",
      "To scrub metadata safely, we offer two paths: Canvas re-encoding (which drops all APP1/APP13/COM metadata segments naturally) or clean JPEG binary segment scrubbing."
    ],
    steps: [
      { title: "Drop any smartphone or DSLR photo", detail: "Loads JPG/JPEG (plus PNG/WebP basic dimensions) locally." },
      { title: "Inspect Camera, Capture & GPS Tags", detail: "Spot immediately whether GPS coordinates or device names are exposed inside the file." },
      { title: "View location warning if GPS exists", detail: "See exact decimal latitude/longitude embedded in the photo." },
      { title: "Download Scrubbed Privacy-Safe Copy", detail: "Save a clean metadata-free JPG or PNG ready to share publicly." }
    ],
    specTable: {
      caption: "Common Hidden EXIF Tags & Privacy Risk Level",
      headers: ["Metadata Tag", "Example Value", "Privacy Sensitivity"],
      rows: [
        ["GPSLatitude / GPSLongitude", "28.613939, 77.209023", "Critical (Reveals exact home/office address)"],
        ["DateTimeOriginal", "2026:12:14 19:42:11", "Medium (Reveals exact routine timing)"],
        ["Make / Model / Lens", "Apple iPhone 15 Pro", "Low-Medium (Device fingerprinting)"],
        ["Software", "Adobe Photoshop / Snapseed", "Low (Editing history trace)"]
      ]
    },
    proTips: [
      "Always inspect and scrub EXIF GPS coordinates before posting classified listing photos (OLX, Facebook Marketplace, Quikr) taken inside your home.",
      "Social networks like Instagram strip EXIF automatically, whereas sending 'Document' attachments in WhatsApp, Telegram, or email preserves full GPS metadata!"
    ],
    limitations: [
      "Full binary EXIF IFD parsing targets `.jpg`/`.jpeg` camera originals; PNG/WebP files typically carry minimal or no EXIF IFD blocks."
    ],
    faqs: [
      { q: "Why didn't a WhatsApp photo show GPS metadata?", a: "Normal compressed gallery shares on WhatsApp strip EXIF automatically, whereas original camera photos or 'Send as Document' files retain full GPS and camera tags." },
      { q: "Does stripping EXIF reduce visual resolution?", a: "Pixel dimensions stay 100% identical; at 95% re-encode quality visual clarity stays virtually indistinguishable while GPS/EXIF vanishes completely." },
      { q: "Are my private photos uploaded anywhere to inspect EXIF?", a: "No! Binary byte inspection runs completely inside your browser tab." },
      { q: "Can I copy GPS coordinates from an old vacation photo?", a: "Yes, if GPS tags exist inside the JPEG, exact decimal coordinates appear cleanly for copying." },
      { q: "Should I also blur license plates or faces before sharing?", a: "Yes—metadata scrubbing removes invisible GPS tags, while Blur & Redact hides visible faces and ID numbers." }
    ]
  },
  "qr-code-generator": {
    slug: "qr-code-generator",
    introParagraphs: [
      "Static QR codes remain one of the fastest bridges between physical flyers, restaurant tables, business cards, Wi-Fi walls, and smartphones. Unfortunately, many 'free' QR generators lock high-res SVG downloads behind paywalls or stealthily route your QR through expiring tracking redirect links.",
      "The imgtool.in QR Code & UPI Generator creates direct, permanent, zero-tracking QR codes right inside your browser—supporting URLs, Plain Text, Instant Wi-Fi Auto-Join (`WIFI:T:WPA;...`), UPI Payment URIs (`upi://pay?pa=...`), and Contact vCards.",
      "Customize foreground/background contrast colors, error correction level (L/M/Q/H), optional center brand emblem overlay, and download both sharp vector `.svg` and crisp high-DPI `.png`."
    ],
    engineeringHeading: "Why Direct Static QR Payloads Never Expire & Error Correction Matters",
    engineeringBody: [
      "Dynamic cloud QR generators point your QR matrix at their short-link server, letting them disable your printed flyers unless you pay monthly subscriptions. Static QR codes encode the actual URL, Wi-Fi passphrase, or UPI ID directly inside the Reed-Solomon matrix—working permanently forever with zero middleman.",
      "Setting Error Correction to `H` (30% redundancy) lets you place a neat center logo badge safely while scanners still decode instantaneously."
    ],
    steps: [
      { title: "Select QR Payload Mode", detail: "Pick Website URL, Wi-Fi Network, UPI Payment, vCard Contact, or Plain Text." },
      { title: "Fill details & test structure", detail: "Preview updates instantaneously inside your browser." },
      { title: "Customize colors, size & optional logo", detail: "Keep dark foreground on light background for reliable scanning and optionally center a small logo." },
      { title: "Export Vector SVG or High-Res PNG", detail: "Download `.svg` for unlimited print scaling or 1024px `.png` for digital sharing." }
    ],
    specTable: {
      caption: "QR Code Error Correction Levels & Print Guidance",
      headers: ["Level", "Recovery Tolerance", "Best Use Case"],
      rows: [
        ["L (Low ~7%)", "Least dense modules", "Long URLs printed small without logos"],
        ["M (Medium ~15%)", "Balanced default", "Clean flyers, posters, menus, Wi-Fi cards"],
        ["Q (Quartile ~25%)", "Strong damage tolerance", "Outdoor stickers & packaging"],
        ["H (High ~30%)", "Maximum redundancy", "Required whenever embedding a center logo icon"]
      ]
    },
    proTips: [
      "Always maintain high contrast (dark ink on white or light pastel background); inverted light-on-dark QR codes fail on many older Android camera scanners.",
      "Test every printed QR code with two different phone cameras before sending 1,000 flyers to press!",
      "Always download `.svg` for graphic designers and printers so QR squares stay razor-sharp at billboard or business-card scale."
    ],
    limitations: [
      "When placing a center logo over the QR matrix, switch Error Correction to `H` (High) and keep logo coverage under 20% of QR area so Reed-Solomon parity recovers covered modules cleanly."
    ],
    faqs: [
      { q: "Will QR codes generated here ever expire?", a: "Never! They encode your URL, Wi-Fi, or UPI data directly without tracking links or paid subscriptions." },
      { q: "Is my Wi-Fi password or UPI ID sent to your server?", a: "No. QR matrix generation runs purely inside your browser." },
      { q: "How do I generate a UPI payment QR code for my shop or freelance invoice?", a: "Switch to UPI Mode, enter your VPA (`yourname@okaxis`), payee name, and optional fixed amount—any GPay, PhonePe, or Paytm scanner opens it immediately." },
      { q: "Should I export PNG or SVG for printing?", a: "Export SVG for print shops and Canva/Illustrator layouts; export 1024px PNG for WhatsApp, email, or quick office printers." },
      { q: "Why won't a low-contrast yellow-on-white QR scan well?", a: "QR readers rely on luminance contrast; stick to dark navy, black, or deep teal modules over bright white." }
    ]
  },
  "favicon-generator": {
    slug: "favicon-generator",
    introParagraphs: [
      "Launching a modern website or Progressive Web App requires far more than a lonely 16×16 `favicon.ico`. Chrome tabs, iOS Home Screen bookmarks (`apple-touch-icon` 180×180), Android PWA launchers (192×192 and 512×512), and Google Search result snippets all look for specific icon sizes and manifest links.",
      "The imgtool.in Favicon & App Icon Pack generator takes a single square logo or PNG/SVG mark and automatically produces a genuine multi-resolution `favicon.ico` (packing crisp 16×16, 32×32, and 48×48 PNG bitmaps inside one real binary `.ico`), `apple-touch-icon.png` (180×180), `icon-192.png`, `icon-512.png`, a ready-to-paste `site.webmanifest`, and exact `<head>` HTML tags—all packaged inside one instant ZIP archive."
    ],
    engineeringHeading: "True Multi-Resolution Binary .ICO Packing in Client-Side Memory",
    engineeringBody: [
      "Many web favicon tools simply rename a single PNG to `.ico`—which breaks legacy Windows shortcuts and browsers checking binary headers. Our custom TypeScript ICO encoder constructs authentic `ICONDIR` (`0, 1, count`) and `ICONDIRENTRY` headers packing three distinct resampled PNG streams (`16px`, `32px`, `48px`) into a valid Windows/Browser `.ico` container.",
      "You can also apply optional rounded-corner padding or background color right inside the tool so transparent logos shine cleanly on dark iOS/browser tabs."
    ],
    steps: [
      { title: "Upload your square logo or SVG icon", detail: "Ideally 512×512 px or SVG for razor-sharp downscaling." },
      { title: "Adjust optional padding & rounded card backdrop", detail: "Preview simultaneously across 16px Browser Tab, Apple Touch, and Android PWA previews." },
      { title: "Download Complete Favicon ZIP Bundle", detail: "Includes `favicon.ico`, PNG sizes (16/32/48/180/192/512), and `site.webmanifest`." },
      { title: "Copy HTML <head> snippet", detail: "Paste verified `<link>` tags directly into your Next.js, HTML, or WordPress `<head>`." }
    ],
    specTable: {
      caption: "Complete Modern Website & PWA Icon Checklist",
      headers: ["Filename", "Dimensions", "Platform Consumer"],
      rows: [
        ["favicon.ico", "16×16 + 32×32 + 48×48", "Desktop browsers, Google Search crawler, legacy shortcuts"],
        ["favicon-32x32.png", "32 × 32 px", "High-DPI browser tabs & bookmarks"],
        ["apple-touch-icon.png", "180 × 180 px", "iOS Safari Home Screen & pinned bookmarks"],
        ["android-chrome-192x192.png", "192 × 192 px", "Android PWA launcher & manifest"],
        ["android-chrome-512x512.png", "512 × 512 px", "PWA splash screens & install dialogs"]
      ]
    },
    proTips: [
      "Design icons bold and minimal—tiny intricate text becomes an unreadable smudge at 16×16 px inside crowded Chrome tabs.",
      "For Google Search snippets to show your favicon reliably, keep `favicon.ico` or a >=48×48px icon reachable at root `/` without `robots.txt` blocking."
    ],
    limitations: [
      "Starting from tiny 32×32 sources and scaling up to 512×512 looks blurry; start from a crisp 512×512 PNG or vector SVG whenever possible."
    ],
    faqs: [
      { q: "Is the generated favicon.ico a real multi-size ICO file?", a: "Yes! It packs 16×16, 32×32, and 48×48 icon layers inside an authentic binary ICO container." },
      { q: "Why do I need 180×180 and 512×512 PNGs too?", a: "Apple iOS Home Screen icons use 180×180 (`apple-touch-icon.png`), while Google/Android PWAs require 192×192 and 512×512 in `site.webmanifest`." },
      { q: "Can I add rounded corners or a colored square behind a dark transparent logo?", a: "Yes, toggle Backdrop Fill & Corner Radius so black logos remain crisp on dark browser themes." },
      { q: "Does this generate the HTML code for me to copy?", a: "Yes, copy-ready `<link>` tags and `site.webmanifest` JSON are both provided." },
      { q: "Are brand logos uploaded anywhere?", a: "No, all icon resampling and ZIP packaging execute locally in browser memory." }
    ]
  },
  "image-to-art": {
    slug: "image-to-art",
    introParagraphs: [
      "Turning a portrait, travel snapshot, or mascot into retro 8-bit Pixel Art, crisp Graphite Pencil Sketch outlines, Bold Pop-Art Poster blocks, or Newspaper Halftone Dot patterns adds creative personality to posters, social profiles, and game assets.",
      "The imgtool.in Image to Art Studio computes genuine pixel-shader algorithms right on HTML5 Canvas—with adjustable Block Size, Thresholds, Color Quantization Levels, and Dot Spacing so you control the exact artistic balance live.",
      "Everything renders instantaneously in local RAM without sending private photos to AI cloud queues."
    ],
    engineeringHeading: "Algorithmic Image Shaders: Sobel Edges, Quantization & Halftone",
    engineeringBody: [
      "Each artistic style runs a real mathematical Canvas filter rather than canned static overlays: Pencil Sketch runs grayscale luminance inversion + Sobel edge magnitude; Pixel Art computes true region color averaging across N×N grid blocks; Pop-Art Posterize quantizes RGB channels into discrete vivid color bands; and Comic Halftone samples block brightness to plot variable-radius ink dots."
    ],
    steps: [
      { title: "Upload any photo or illustration", detail: "Portraits with clear contrast and landmarks render cleanest." },
      { title: "Select Artistic Style", detail: "Switch between Pencil Sketch, 8-Bit Pixel Art, Pop-Art Posterize, and Newspaper Halftone." },
      { title: "Tune Intensity / Grid Size", detail: "Control pixel block size, edge contrast, or halftone dot density live." },
      { title: "Export high-res artwork", detail: "Download crisp PNG or JPG locally." }
    ],
    specTable: {
      caption: "Artistic Modes & Ideal Image Pairing",
      headers: ["Style Mode", "Visual Effect", "Best Source Subjects"],
      rows: [
        ["Graphite Pencil Sketch", "Clean edge contours on bright paper", "Architecture, faces, pets, line-art bases"],
        ["8-Bit Pixel Art", "Crisp mosaic grid blocks", "Avatars, game sprites, colorful icons"],
        ["Pop-Art Posterize", "Bold 3–6 level color bands", "High-contrast portraits & streetwear posters"],
        ["Comic Halftone Dots", "Classic print dot-matrix shading", "Retro flyers, zines, monochrome prints"]
      ]
    },
    proTips: [
      "Export Pixel Art and Halftone outputs as PNG rather than JPG so crisp square blocks and tiny ink dots don't blur.",
      "Crop tightly around your subject first using Crop Image so sketch lines highlight the face or building cleanly."
    ],
    limitations: [
      "Pure algorithmic filters reflect lighting from your input photo—muddy dark backlit photos look flatter in Pencil Sketch mode than well-lit shots."
    ],
    faqs: [
      { q: "Does Image to Art use remote AI servers or alter faces randomly?", a: "No! It runs deterministic mathematical Canvas shaders locally, staying 100% faithful to your photo's structure and completely private." },
      { q: "Which format is sharpest for Pixel Art exports?", a: "Choose PNG so hard pixel edges stay razor crisp with zero JPEG fuzz." },
      { q: "Can I control how blocky Pixel Art looks?", a: "Yes, use the Intensity / Block Size slider to range from fine 6px mosaics to chunky 32px retro grids." },
      { q: "Is there any watermark on generated art?", a: "Never—all artwork exports clean and unwatermarked." },
      { q: "Can I switch styles without re-uploading?", a: "Yes, switch across all four modes instantaneously on the same image." }
    ]
  },
  "3d-text-to-stl-generator": {
    slug: "3d-text-to-stl-generator",
    introParagraphs: [
      "Need custom embossed nameplates, 3D-printed keychains, toolbox labels, or tactile desk signs without fighting steep CAD software learning curves?",
      "The imgtool.in 3D Text to STL Generator rasterizes your text at crisp grid resolution using selectable typography, bold thickness, optional solid rectangular baseplate + keychain hole, and real-time 3D interactive preview—then compiles a watertight, manifold binary `.stl` triangle mesh ready directly for PrusaSlicer, Cura, Bambu Studio, or OrcaSlicer.",
      "Everything runs locally inside browser RAM with instant download."
    ],
    engineeringHeading: "Watertight Voxel-Heightfield Triangulation in Binary STL",
    engineeringBody: [
      "A common headache with naive text-to-STL converters is self-intersecting non-manifold font Beziers that crash 3D printer slicers. Our generator uses a clean heightfield-column surface triangulator: it samples your text mask + baseplate footprint at high resolution, generates clean top, bottom, and vertical perimeter walls with outward-facing right-hand normals, and packs a genuine 50-byte-per-triangle little-endian binary `.stl` file.",
      "This guarantees watertight geometry with zero flipped normals or open manifold seams."
    ],
    steps: [
      { title: "Type custom label or keychain text", detail: "Enter names, room tags, or brand words (short 1–14 char phrases print crisply)." },
      { title: "Configure Extrusion Height & Baseplate", detail: "Set letter height (mm), optional rectangular base plate, and keychain loop hole." },
      { title: "Inspect interactive 3D preview", detail: "Drag to rotate the live 3D projection and verify letter relief clarity." },
      { title: "Download Binary .STL", detail: "Drop straight into Cura, Bambu Studio, or PrusaSlicer and slice immediately." }
    ],
    specTable: {
      caption: "Recommended 3D Print Parameters for Text & Keychains",
      headers: ["Parameter", "Recommended Value", "Reason"],
      rows: [
        ["Base Plate Thickness", "2.0 – 3.0 mm", "Rigid, warp-free foundation for keychains"],
        ["Letter Extrusion Height", "2.0 – 3.5 mm above base", "Clean two-color filament pause / swap contrast"],
        ["Nozzle & Layer Height", "0.4 mm nozzle / 0.2 mm layers", "Crisp horizontal letter edges without tiny gaps"],
        ["Output Scale Units", "Millimeters (mm)", "Standard unit expected by all FDM/SLA slicers"]
      ]
    },
    proTips: [
      "Add a color filament swap pause right at the layer where letters rise above the baseplate for super crisp two-tone signage.",
      "Stick to bold sans-serif lettering so thin serifs don't print narrower than a 0.4 mm nozzle line."
    ],
    limitations: [
      "Heightfield mesh generation prioritizes rock-solid slicer printability over low-poly decorative bevels; check print wall thickness inside your slicer preview before printing tiny letters under 8 mm tall."
    ],
    faqs: [
      { q: "Are generated .stl files accepted by Cura, Bambu Studio, and PrusaSlicer?", a: "Yes! Every exported file uses standard binary STL geometry scaled in millimeters with consistent outward normals." },
      { q: "Can I add a solid base and keychain hole under floating letters?", a: "Yes, toggle Baseplate On and Keychain Hole On so disconnected characters stay joined together cleanly." },
      { q: "Are files uploaded anywhere to generate the 3D mesh?", a: "No, mesh triangulation happens inside your browser." },
      { q: "How many triangles does a typical nameplate create?", a: "Usually a compact watertight mesh well within rapid slicer import speeds." },
      { q: "Can I extrude an SVG logo instead of typed text?", a: "Yes! Use our SVG / Shape to 3D STL tool right next door." }
    ]
  },
  "svg-to-stl": {
    slug: "svg-to-stl",
    introParagraphs: [
      "Turning a clean 2D brand logo, geometric emblem, icon, or custom silhouette into a 3D-printable badge, cookie cutter stamp, or raised keychain usually requires installing Blender or Fusion 360 and repairing broken vector paths.",
      "The imgtool.in SVG / Shape to 3D STL converter parses `.svg` files or crisp monochrome PNG masks right in browser memory, renders a clean dark-vs-light extrusion silhouette with optional backing plate, previews the 3D object live, and exports a watertight millimeter-scaled binary `.stl` mesh ready for slicing.",
      "100% client-side execution keeps proprietary logos and hardware prototypes off external servers."
    ],
    engineeringHeading: "Raster-Mask Boundary Triangulation for Reliable 3D Slicing",
    engineeringBody: [
      "Raw internet SVG graphics frequently contain overlapping strokes, unclosed subpaths, and SVG transforms that break naive Bezier extruders. By rendering your SVG cleanly onto a calibrated high-density canvas mask first, thresholding dark foreground shapes cleanly, and building merged-run watertight heightfield prisms, every SVG—even complex multi-path icons—converts reliably into a solid printable `.stl`."
    ],
    steps: [
      { title: "Upload an .svg or high-contrast PNG silhouette", detail: "Black/dark foreground shapes extrude cleanly above light/transparent areas." },
      { title: "Set Extrusion Depth, Width & Baseplate", detail: "Pick physical target width in mm, relief depth, and optional backing plate." },
      { title: "Rotate & verify 3D Preview", detail: "Confirm raised foreground islands and optional Invert mode if cutting negative stamps." },
      { title: "Download Binary .STL", detail: "Open directly in Cura, PrusaSlicer, or Bambu Studio." }
    ],
    specTable: {
      caption: "Best Practices for Clean SVG-to-3D Extrusions",
      headers: ["Artwork Type", "Baseplate Setting", "Invert Tip"],
      rows: [
        ["Multi-piece Brand Logo / Badge", "Baseplate ON (2–3 mm)", "Keeps separated logo letters physically joined"],
        ["Single Connected Silhouette", "Baseplate Optional", "Clean standalone cutout or coaster"],
        ["Embossing Stamp / Clay Cutout", "Baseplate ON + Invert", "Or mirror horizontally before printing stamps"]
      ]
    },
    proTips: [
      "Turn on 'Include Solid Baseplate' whenever your logo has multiple floating parts (like dots over 'i' or separated text letters) so everything prints as one rigid badge.",
      "High-contrast solid black-and-white SVGs yield the crispest 3D relief walls."
    ],
    limitations: [
      "Photographic gradients convert based on luminance cutoff; use bold flat vector logos or silhouettes rather than multi-tone photos."
    ],
    faqs: [
      { q: "Can I convert a monochrome PNG logo instead of an SVG?", a: "Yes! Both `.svg` vectors and crisp high-contrast PNGs/JPGs extrude smoothly." },
      { q: "Why should I enable a baseplate for text logos?", a: "Without a solid backing plate, separated letters or icon islands print as loose disconnected pieces on the print bed." },
      { q: "Are proprietary company logos uploaded to your server?", a: "Never—triangulation runs purely inside your browser." },
      { q: "What units does the exported STL use?", a: "Standard millimeters (mm), matching desktop 3D slicers automatically." },
      { q: "What if the dark vs transparent regions extrude backwards?", a: "Toggle 'Invert Shape Mask' to flip raised vs recessed areas instantly." }
    ]
  },
};
