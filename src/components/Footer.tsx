import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="3" y="4" width="18" height="15" rx="3" />
                  <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
                  <path d="M5 17l5-5 4 4 3-3 4 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="text-lg font-extrabold text-white">
                imgtool<span className="text-blue-400">.in</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Built independently in India by {SITE.founder} with one core engineering rule: sensitive photos, ID cards,
              and PDFs should execute directly inside your browser&apos;s RAM — never uploaded to remote storage buckets.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/70 border border-emerald-800/70 text-emerald-300 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Zero Cloud Uploads · Works Offline After Load</span>
            </div>
            <div className="pt-1 flex items-center gap-2 text-xs text-slate-400">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <a href={`mailto:${SITE.email}`} className="hover:text-white transition-colors">
                {SITE.email}
              </a>
            </div>
          </div>

          {/* Column 2: Image Studio */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Image Studio</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li><Link href="/image-compressor" className="hover:text-white transition-colors">Image Compressor</Link></li>
              <li><Link href="/compress-image-to-50kb" className="hover:text-white transition-colors">Compress to 50KB</Link></li>
              <li><Link href="/image-resizer" className="hover:text-white transition-colors">Image Resizer</Link></li>
              <li><Link href="/crop-image" className="hover:text-white transition-colors">Visual Crop Image</Link></li>
              <li><Link href="/circle-crop-image" className="hover:text-white transition-colors">Circle & Rounded Crop</Link></li>
              <li><Link href="/blur-face" className="hover:text-white transition-colors">Blur & Redact Faces</Link></li>
              <li><Link href="/bg-remover" className="hover:text-white transition-colors">AI Background Remover</Link></li>
              <li><Link href="/vectorize-image" className="hover:text-white transition-colors">Vectorize Image to SVG</Link></li>
              <li><Link href="/face-extractor" className="hover:text-white transition-colors">Face Portrait Extractor</Link></li>
              <li><Link href="/batch-watermark-images" className="hover:text-white transition-colors">Batch Watermark</Link></li>
            </ul>
          </div>

          {/* Column 3: Exam, ID & PDF */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Exam, ID & PDF</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li><Link href="/passport-size-photo" className="hover:text-white transition-colors">Passport Photo Maker</Link></li>
              <li><Link href="/pan-card-photo" className="hover:text-white transition-colors">PAN Card Photo & Sign</Link></li>
              <li><Link href="/aadhaar-card-print-setting-a4" className="hover:text-white transition-colors">Aadhaar A4 Print Sheet</Link></li>
              <li><Link href="/government-photo-resizer" className="hover:text-white transition-colors">Govt Exam Photo Resizer</Link></li>
              <li><Link href="/signature-to-transparent-png" className="hover:text-white transition-colors">Signature PNG Cleaner</Link></li>
              <li><Link href="/image-dpi-converter" className="hover:text-white transition-colors">300 DPI Header Editor</Link></li>
              <li><Link href="/merge-pdf" className="hover:text-white transition-colors">Merge PDF Files</Link></li>
              <li><Link href="/split-pdf" className="hover:text-white transition-colors">Split & Extract PDF</Link></li>
              <li><Link href="/compress-pdf" className="hover:text-white transition-colors">Compress PDF Size</Link></li>
            </ul>
          </div>

          {/* Column 4: Converters, Guides & Legal */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Guides & Trust</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li><Link href="/all-image-converters" className="hover:text-white transition-colors">All {TOOLS_REGISTRY.length} Tools &amp; Converters</Link></li>
              <li><Link href="/protect-image" className="hover:text-white transition-colors">AES-256 Photo Locker</Link></li>
              <li><Link href="/qr-code-reader" className="hover:text-white transition-colors">QR Code Scanner</Link></li>
              <li><Link href="/heic-to-jpg" className="hover:text-white transition-colors">HEIC to JPG Converter</Link></li>
              <li><Link href="/image-metadata-viewer" className="hover:text-white transition-colors">EXIF & GPS Privacy Check</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Editorial Blog (18 Guides)</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About imgtool.in</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-white transition-colors">Editorial & Testing Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact & Feedback</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {SITE.copyrightYear} {SITE.domain} — Built in India by {SITE.founder}. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-slate-300 transition-colors">Sitemap</Link>
            <Link href="/privacy-policy" className="hover:text-slate-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">Terms</Link>
            <Link href="/contact" className="hover:text-slate-300 transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
