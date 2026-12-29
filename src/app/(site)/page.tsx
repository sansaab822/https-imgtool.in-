import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Crop,
  Eraser,
  EyeOff,
  FileText,
  IdCard,
  Minimize2,
  MoveDiagonal2,
  Repeat,
} from "lucide-react";
import { BlogCoverArt } from "@/components/BlogCoverArt";
import { HomeQuickDrop } from "@/components/HomeQuickDrop";
import { JsonLd } from "@/components/JsonLd";
import { BLOG_ARTICLES } from "@/lib/blog";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "imgtool.in — Free Online Photo, ID & PDF Tools Without Uploading",
  description: SITE.description,
  alternates: {
    canonical: `${SITE.url}/`,
    languages: {
      en: `${SITE.url}/`,
      hi: `${SITE.url}/hi`,
      "x-default": `${SITE.url}/`,
    },
  },
  openGraph: {
    title: "imgtool.in — Free Photo, ID & PDF Tools Without Uploading",
    description: SITE.description,
    url: `${SITE.url}/`,
    siteName: SITE.name,
    type: "website",
    images: [{ url: "/og-home.png", width: 1200, height: 630, alt: "imgtool.in editorial desk" }],
  },
};

const CORE_TOOLS = [
  { href: "/image-compressor", label: "Compress", note: "Shrink or hit exact KB", icon: Minimize2 },
  { href: "/image-resizer", label: "Resize", note: "Pixels, % or print cm", icon: MoveDiagonal2 },
  { href: "/crop-image", label: "Crop", note: "Ratios & straighten", icon: Crop },
  { href: "/blur-face", label: "Blur & Redact", note: "Blur, pixelate, blackout", icon: EyeOff },
  { href: "/image-converter", label: "Convert", note: "HEIC, WebP, PNG, JPG", icon: Repeat },
  { href: "/bg-remover", label: "Remove BG", note: "On-device cutout", icon: Eraser },
  { href: "/passport-size-photo", label: "Passport & Exam", note: "300 DPI & A4 sheets", icon: IdCard },
  { href: "/merge-pdf", label: "PDF Tools", note: "Merge, split, compress", icon: FileText },
];

const DIRECTORY_COLUMNS = [
  {
    title: "Everyday Photo Editing",
    links: [
      { label: "Compress Image", href: "/image-compressor" },
      { label: "Compress to 50 KB", href: "/compress-image-to-50kb" },
      { label: "Compress to 100 KB", href: "/compress-image-to-100kb" },
      { label: "Increase Size in KB", href: "/increase-image-size-in-kb" },
      { label: "GIF Compressor", href: "/compress-gif" },
      { label: "Resize Image", href: "/image-resizer" },
      { label: "Crop & Straighten", href: "/crop-image" },
      { label: "Bulk Rename Images", href: "/rename-image" },
    ],
  },
  {
    title: "ID, Exam & Print Desk",
    links: [
      { label: "Passport Photo Sheet", href: "/passport-size-photo" },
      { label: "PAN Card Photo & Sign", href: "/pan-card-photo" },
      { label: "Govt Exam Photo Resizer", href: "/government-photo-resizer" },
      { label: "Aadhaar A4 Print Sheet", href: "/aadhaar-card-print-setting-a4" },
      { label: "Photo & Sign Joiner", href: "/photo-and-signature-joiner" },
      { label: "IBPS Declaration & Thumb", href: "/handwritten-declaration-resizer" },
      { label: "Exam File Checker", href: "/exam-file-checker" },
      { label: "Auto ID Redactor (OCR)", href: "/auto-id-redactor" },
      { label: "Signature PNG Cleaner", href: "/signature-to-transparent-png" },
      { label: "300 DPI Header Editor", href: "/image-dpi-converter" },
    ],
  },
  {
    title: "Format Converters",
    links: [
      { label: "HEIC to JPG", href: "/heic-to-jpg" },
      { label: "PNG to WebP", href: "/png-to-webp" },
      { label: "WebP to JPG", href: "/webp-to-jpg" },
      { label: "AVIF to JPG", href: "/avif-to-jpg" },
      { label: "PNG to JPG", href: "/png-to-jpg" },
      { label: "PNG to ICO", href: "/png-to-ico" },
      { label: "Vectorize Image to SVG", href: "/vectorize-image" },
    ],
  },
  {
    title: "PDF & Privacy Utilities",
    links: [
      { label: "Merge PDF Files", href: "/merge-pdf" },
      { label: "Sign PDF Locally", href: "/sign-pdf" },
      { label: "Split PDF Pages", href: "/split-pdf" },
      { label: "Compress PDF", href: "/compress-pdf" },
      { label: "EXIF & GPS Viewer", href: "/image-metadata-viewer" },
      { label: "AES-256 Photo Locker", href: "/protect-image" },
      { label: "QR Generator & Scanner", href: "/qr-code-generator" },
      { label: "QR Reader & Webcam", href: "/qr-code-reader" },
      { label: "PDF Table to Excel", href: "/pdf-to-excel" },
      { label: "हिंदी गाइड (Hindi Hub)", href: "/hi" },
      { label: "आधार A4 साइज (हिंदी)", href: "/hi/aadhaar-card-print-size-a4" },
    ],
  },
];

const HOME_FAQS = [
  {
    q: "Do my photos or Aadhaar scans ever get uploaded to a server?",
    a: "No. Every tool runs inside your browser tab using Canvas, WebAssembly, PDF.js, and pdf-lib. You can verify it yourself: open any tool page, disconnect Wi-Fi or turn on airplane mode, and keep processing files locally.",
  },
  {
    q: "Is there a watermark, sign-up wall, or daily file limit?",
    a: `Never. All ${TOOLS_REGISTRY.length} utilities are free to use without creating an account, and downloads have no watermarks or artificial countdown timers.`,
  },
  {
    q: "How does Blur differ from Solid Blackout when hiding ID details?",
    a: "Gaussian blur and light pixelation soften pixels while leaving shapes or character spacing partly guessable on short numbers like PAN or Aadhaar digits. Always choose the solid blackout box when permanently redacting confidential text.",
  },
  {
    q: "Why do resized photos lose their 300 DPI tag on most websites?",
    a: "Standard HTML5 Canvas exports write default 72 or 96 DPI headers. On imgtool.in, our DPI, PAN, and passport exporters patch the actual binary JPEG JFIF APP0 or PNG pHYs density bytes so Windows Properties and portal validators read true 300 or 600 DPI.",
  },
  {
    q: "How are the numbers and guides on the blog produced?",
    a: "Every compression ratio, format size table, and visual crop comparison is measured directly against real test files using standard encoders (mozjpeg, libwebp, libaom, lossless PNG) — never guessed or copied from marketing claims.",
  },
];

export default function HomePage() {
  const featuredGuides = BLOG_ARTICLES.slice(0, 6);

  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.url}/icon-512.png`,
    },
    sameAs: [SITE.socials.youtube, SITE.socials.facebook, SITE.socials.instagram],
    founder: {
      "@type": "Person",
      "@id": `${SITE.authorUrl}#person`,
      name: SITE.founder,
      url: SITE.authorUrl,
      image: `${SITE.url}${SITE.authorImage}`,
      sameAs: [SITE.socials.youtube, SITE.socials.facebook, SITE.socials.instagram],
    },
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.email,
      contactType: "customer support",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div>
      <JsonLd data={[webSiteSchema, orgSchema, faqSchema]} />

      {/* 1. Calm Editorial Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
              Free · Zero uploads · No account
            </p>

            <h1 className="font-editorial text-[42px] sm:text-[54px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-[1.06] tracking-[-0.02em]">
              Free online photo tools,{" "}
              <span className="italic font-normal text-[#0f6b56] dark:text-[#34d399]">
                without uploading a thing.
              </span>
            </h1>

            <p className="text-[16.5px] sm:text-[17.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.65] max-w-[52ch]">
              Your photos go nowhere. They open in your browser and stay there — from the first tweak to the final save.
              Compress under 50 KB, resize, crop, blur sensitive details, format passport sheets, or merge PDFs directly
              on your device.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/image-compressor"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171614] dark:bg-[#f5f3ef] text-white dark:text-[#121110] text-[14px] font-semibold hover:opacity-90 transition-opacity"
              >
                Compress an image <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/all-image-converters"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#d8d3ca] dark:border-[#3b3731] bg-white dark:bg-[#1b1a18] text-[14px] font-medium text-[#171614] dark:text-[#f5f3ef] hover:border-[#0f6b56] transition-colors"
              >
                All {TOOLS_REGISTRY.length} tools
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9] dark:bg-[#1b1a18]">
              <img
                src="/images/editorial/hero.jpg"
                alt="Minimalist oak desk with a mirrorless camera, printed portrait photos, steel ruler, and notebook in morning light"
                className="w-full aspect-[16/10] object-cover"
              />
            </figure>
            <p className="mt-2.5 text-[12px] text-[#6f6960] dark:text-[#9e968b] text-right">
              Built for everyday photos, exam forms, and confidential documents.
            </p>
          </div>
        </div>

        {/* Immediate Tactile Dropzone */}
        <div className="mt-8 sm:mt-10">
          <HomeQuickDrop />
        </div>
      </section>

      {/* 2. Essential 8 Tools Strip (clean, restrained — NOT a 59-card wall) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#6f6960] dark:text-[#9e968b]">
            Most used tools
          </h2>
          <Link
            href="/all-image-converters"
            className="text-[13.5px] font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline"
          >
            See all {TOOLS_REGISTRY.length} utilities →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CORE_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex items-center gap-3 p-3.5 rounded-xl border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18] hover:border-[#0f6b56] dark:hover:border-[#34d399] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-[#f2efe9] dark:bg-[#23211e] text-[#0f6b56] dark:text-[#34d399] flex items-center justify-center shrink-0 group-hover:bg-[#0f6b56] group-hover:text-white dark:group-hover:bg-[#34d399] dark:group-hover:text-[#121110] transition-colors">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#171614] dark:text-[#f5f3ef] truncate">{tool.label}</p>
                  <p className="text-[12px] text-[#6f6960] dark:text-[#9e968b] truncate">{tool.note}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Editorial Feature Showcases — real measured visuals */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-20 sm:space-y-24 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
        {/* Showcase 1: Real Compression */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
              <img
                src="/images/showcase/compress-comparison.jpg"
                alt="Real split comparison of the same stone bridge photo encoded at MozJPEG quality 82 (244 KB) versus heavy quality 25 (62 KB)"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </figure>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
              Compression
            </p>
            <h2 className="font-editorial text-3xl sm:text-[36px] font-semibold leading-[1.15] text-[#171614] dark:text-[#f5f3ef]">
              Smaller files without guessing at quality sliders.
            </h2>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
              Crushing a 12-megapixel camera frame down to 50 KB destroys detail when you only lower quality. Our
              compressor pairs gradual dimension scaling with an 8-pass binary search — so on the 1344 px stone bridge
              photo shown here, MozJPEG Q82 cuts a 2.20 MB PNG straight to <strong>244 KB</strong> while keeping stone
              edges clean.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-[14px] font-semibold">
              <Link href="/image-compressor" className="text-[#0f6b56] dark:text-[#34d399] hover:underline">
                Open Image Compressor →
              </Link>
              <Link href="/compress-image-to-50kb" className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4">
                Target 50 KB
              </Link>
            </div>
          </div>
        </div>

        {/* Showcase 2: Honest Redaction */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 order-2 lg:order-1">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b45309] dark:text-[#fbbf24]">
              Privacy &amp; Redaction
            </p>
            <h2 className="font-editorial text-3xl sm:text-[36px] font-semibold leading-[1.15] text-[#171614] dark:text-[#f5f3ef]">
              Blur faces casually. Black out IDs for real.
            </h2>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
              Most free photo editors treat blur as a security tool. It is not — light Gaussian blur leaves contrast
              clues behind on short numbers like plates or ID cards. Our editor gives you Gaussian blur, coarse mosaic
              pixelation, <strong>and</strong> an irreversible solid blackout box right inside your browser RAM.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-[14px] font-semibold">
              <Link href="/blur-face" className="text-[#0f6b56] dark:text-[#34d399] hover:underline">
                Open Blur &amp; Redact →
              </Link>
              <Link
                href="/blog/blur-vs-pixelate-vs-black-box-redaction-security"
                className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4"
              >
                Read the test
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
              <img
                src="/images/showcase/redaction-demo.jpg"
                alt="Three-panel comparison showing Gaussian blur, mosaic pixelate, and irreversible solid blackout on a vehicle mock plate"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </figure>
          </div>
        </div>

        {/* Showcase 3: Passport & Exam Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
              <img
                src="/images/showcase/passport-sheet-demo.jpg"
                alt="Single 35x45mm 300 DPI passport portrait alongside a print-ready 4x6 inch sheet with 8 tiled copies"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </figure>
          </div>
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
              Exam &amp; ID Desk
            </p>
            <h2 className="font-editorial text-3xl sm:text-[36px] font-semibold leading-[1.15] text-[#171614] dark:text-[#f5f3ef]">
              Passport sheets, PAN 300 DPI &amp; exam forms at home.
            </h2>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
              Stop uploading personal portraits, Aadhaar cards, and signatures to unknown servers. Crop 35×45 mm or
              2×2 inch frames, write real binary 300/600 DPI tags, lift grey shadows from paper signatures, and print 8
              copies on a single 4×6 lab sheet.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-[14px] font-semibold">
              <Link href="/passport-size-photo" className="text-[#0f6b56] dark:text-[#34d399] hover:underline">
                Passport Maker →
              </Link>
              <Link href="/pan-card-photo" className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4">
                PAN Card
              </Link>
              <Link href="/aadhaar-card-print-setting-a4" className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4">
                Aadhaar A4
              </Link>
              <Link href="/signature-to-transparent-png" className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4">
                Signature Cleaner
              </Link>
            </div>
          </div>
        </div>

        {/* Showcase 4: Measured Codec Benchmark */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 order-2 lg:order-1">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
              Format Benchmarks
            </p>
            <h2 className="font-editorial text-3xl sm:text-[36px] font-semibold leading-[1.15] text-[#171614] dark:text-[#f5f3ef]">
              Pick the right format using real byte sizes.
            </h2>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">
              We ran the exact same 1344×756 photograph through lossless PNG, MozJPEG, WebP, and AVIF directly on disk.
              Photos shrink by ~89–92% when leaving PNG, while flat UI screenshots reverse the result and stay smallest
              in lossless WebP or PNG.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-[14px] font-semibold">
              <Link href="/image-converter" className="text-[#0f6b56] dark:text-[#34d399] hover:underline">
                Convert Formats →
              </Link>
              <Link
                href="/blog/jpg-vs-png-vs-webp-vs-avif-format-comparison"
                className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#171614] underline decoration-[#d8d3ca] underline-offset-4"
              >
                Full benchmark article
              </Link>
            </div>
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-white dark:bg-[#1b1a18]">
              <img
                src="/images/showcase/format-benchmark.jpg"
                alt="Measured bar chart comparing PNG 2.20 MB, WebP Q75, MozJPEG Q82, and AVIF Q60 on the same stone bridge photograph"
                loading="lazy"
                className="w-full h-auto object-cover"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* 4. Compact Categorized Index Band (newspaper columns, NOT cards) */}
      <section className="border-y border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9] dark:bg-[#171614] py-14 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399] mb-1.5">
                Quick Index
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef]">
                Jump straight to a tool
              </h2>
            </div>
            <Link
              href="/all-image-converters"
              className="text-[14px] font-semibold text-[#171614] dark:text-[#f5f3ef] hover:text-[#0f6b56] dark:hover:text-[#34d399] inline-flex items-center gap-1"
            >
              Browse complete list ({TOOLS_REGISTRY.length}) <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {DIRECTORY_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#171614] dark:text-[#f5f3ef] pb-2.5 mb-3 border-b border-[#d8d3ca] dark:border-[#2f2c27]">
                  {col.title}
                </h3>
                <ul className="space-y-2.5 text-[14.5px]">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#0f6b56] dark:hover:text-[#34d399] transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. First-Person Creator Note & Privacy Proof */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <figure className="rounded-2xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] bg-[#f2efe9]">
              <img
                src="/images/editorial/docs.jpg"
                alt="Overhead flatlay of blank white A4 sheets, reading glasses, black pen, and steel ruler on an oak desk"
                loading="lazy"
                className="w-full aspect-[16/10] object-cover"
              />
            </figure>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399]">
              Why this exists
            </p>
            <h2 className="font-editorial text-3xl sm:text-[34px] font-semibold text-[#171614] dark:text-[#f5f3ef] leading-tight">
              No cloud queue, no retention policy to worry about.
            </h2>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.72]">
              I started imgtool.in after helping family resize a passport portrait, remove shadows behind a handwritten
              signature, and fit a PDF under a portal limit — and watching every top search result ask us to upload
              private ID files onto someone else&apos;s server first.
            </p>
            <p className="text-[15.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.72]">
              Your browser already has everything needed to resize, compress, crop, patch 300 DPI headers, decode HEIC,
              and assemble PDFs right in device RAM. Once a page loads, you can even switch off Wi-Fi and test that
              every file stays right on your machine.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px]">
              <Link href="/author/sandeep-singh" className="inline-flex items-center gap-2.5 group">
                <img
                  src={SITE.authorImage}
                  alt={SITE.founder}
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover border border-[#d8d3ca] dark:border-[#2f2c27]"
                />
                <span className="font-semibold text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56]">
                  — {SITE.founder}
                </span>
              </Link>
              <Link href="/author/sandeep-singh" className="text-[#0f6b56] dark:text-[#34d399] font-medium hover:underline">
                Author profile
              </Link>
              <Link href="/about" className="text-[#0f6b56] dark:text-[#34d399] font-medium hover:underline">
                About the project
              </Link>
              <Link href="/editorial-policy" className="text-[#0f6b56] dark:text-[#34d399] font-medium hover:underline">
                How we test
              </Link>
              <a
                href={SITE.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#4a4640] dark:text-[#cfc9bf] hover:text-[#0f6b56] font-medium"
              >
                YouTube
              </a>
              <Link href="/contact" className="text-[#0f6b56] dark:text-[#34d399] font-medium hover:underline">
                Send a note
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Editorial Blog & Guides */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 border-t border-[#e5e0d7] dark:border-[#2f2c27]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f6b56] dark:text-[#34d399] mb-1.5">
              From the blog
            </p>
            <h2 className="font-editorial text-3xl sm:text-[36px] font-semibold text-[#171614] dark:text-[#f5f3ef]">
              Guides backed by real files
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-[14px] font-semibold text-[#0f6b56] dark:text-[#34d399] hover:underline inline-flex items-center gap-1"
          >
            All {BLOG_ARTICLES.length} articles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
          {featuredGuides.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex flex-col">
              <div className="rounded-xl overflow-hidden border border-[#e5e0d7] dark:border-[#2f2c27] mb-3.5">
                <BlogCoverArt
                  category={post.category}
                  title={post.title}
                  coverImage={post.coverImage}
                  coverAlt={post.coverAlt}
                  compact
                />
              </div>
              <p className="text-[12px] text-[#6f6960] dark:text-[#9e968b] mb-1.5">
                <span className="font-semibold text-[#0f6b56] dark:text-[#34d399]">{post.category}</span>
                {" · "}
                {post.readingMinutes} min read
              </p>
              <h3 className="font-editorial text-[21px] font-semibold leading-snug text-[#171614] dark:text-[#f5f3ef] group-hover:text-[#0f6b56] dark:group-hover:text-[#34d399] transition-colors">
                {post.title}
              </h3>
              <p className="mt-2 text-[14px] text-[#57534e] dark:text-[#cfc9bf] line-clamp-3 leading-relaxed">
                {post.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Calm FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 pb-6">
        <h2 className="font-editorial text-3xl font-semibold text-[#171614] dark:text-[#f5f3ef] mb-6">
          Common questions
        </h2>
        <div className="divide-y divide-[#e5e0d7] dark:divide-[#2f2c27] border-y border-[#e5e0d7] dark:border-[#2f2c27]">
          {HOME_FAQS.map((faq, idx) => (
            <details key={idx} open={idx === 0} className="group py-4.5">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[15.5px] text-[#171614] dark:text-[#f5f3ef]">
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-[#6f6960] group-open:rotate-180 transition-transform shrink-0" />
              </summary>
              <p className="mt-2.5 text-[14.5px] text-[#4a4640] dark:text-[#cfc9bf] leading-[1.7]">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
